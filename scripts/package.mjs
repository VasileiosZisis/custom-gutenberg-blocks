import { mkdir, readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import AdmZip from 'adm-zip';

const root = fileURLToPath( new URL( '../', import.meta.url ) );
const slug = 'custom-gutenberg-blocks';
const bootstrap = slug + '.php';
const { version } = JSON.parse(
	await readFile( join( root, 'package.json' ), 'utf8' )
);
const phpHeader = await readFile( join( root, bootstrap ), 'utf8' );
const readme = await readFile( join( root, 'readme.txt' ), 'utf8' );
const phpVersion = phpHeader.match( /^\s*\*\s*Version:\s*(\S+)/m )?.[ 1 ];
const stableTag = readme.match( /^Stable tag:\s*(\S+)/m )?.[ 1 ];

if ( phpVersion !== version || stableTag !== version ) {
	throw new Error(
		'The ZIP version, plugin header, and readme stable tag must match.'
	);
}

const runtimeFiles = new Set( [
	bootstrap,
	'includes/posts-grid.php',
	'includes/featured-content-grid.php',
	'readme.txt',
	'LICENSE',
	'build/blocks-manifest.php',
] );
const source = join( root, 'src' );
const blockDirs = [
	'call-to-action',
	'dynamic-posts-grid',
	'feature-card',
	'featured-content-grid',
];

for ( const block of blockDirs ) {
	const dir = join( root, 'build', block );
	const path = join( dir, 'block.json' );
	const metadata = JSON.parse( await readFile( path, 'utf8' ) );
	const sourceMetadata = JSON.parse(
		await readFile( join( source, block, 'block.json' ), 'utf8' )
	);

	if (
		metadata.name !== 'vz-blocks/' + block ||
		metadata.version !== version ||
		metadata.apiVersion !== 3 ||
		! isDeepStrictEqual( sourceMetadata, metadata )
	) {
		throw new Error( 'Unexpected metadata for ' + block );
	}

	runtimeFiles.add( relative( root, path ) );

	for ( const asset of [
		metadata.editorScript,
		metadata.editorStyle,
		metadata.style,
		metadata.render,
	].filter( Boolean ) ) {
		const assetPath = resolve( dir, asset.replace( /^file:/, '' ) );
		if ( ! asset.startsWith( 'file:./' ) || dirname( assetPath ) !== dir ) {
			throw new Error( 'Unexpected path in block metadata: ' + asset );
		}
		runtimeFiles.add( relative( root, assetPath ) );
	}

	runtimeFiles.add( relative( root, join( dir, 'index.asset.php' ) ) );
	for ( const file of await readdir( dir ) ) {
		if (
			/^(?:style-index|index)-rtl\.css$|\.js\.LICENSE\.txt$/.test( file )
		) {
			runtimeFiles.add( relative( root, join( dir, file ) ) );
		}
	}
}

const translations = join( root, 'languages' );
if ( await stat( translations ).catch( () => null ) ) {
	for ( const file of await readdir( translations ) ) {
		if ( /\.(?:mo|json|pot)$/.test( file ) ) {
			runtimeFiles.add( join( 'languages', file ) );
		}
	}
}

const zip = new AdmZip();
for ( const file of [ ...runtimeFiles ].sort() ) {
	zip.addFile(
		slug + '/' + file.replaceAll( '\\', '/' ),
		await readFile( join( root, file ) )
	);
}

const archive = join( root, 'dist', slug + '-' + version + '.zip' );
await mkdir( dirname( archive ), { recursive: true } );
zip.writeZip( archive );

const entries = new AdmZip( archive ).getEntries();
if (
	entries.length !== runtimeFiles.size ||
	entries.some( ( entry ) => ! entry.entryName.startsWith( slug + '/' ) )
) {
	throw new Error( 'Unexpected ZIP contents.' );
}

process.stdout.write(
	'Created ' +
		relative( root, archive ) +
		' with ' +
		entries.length +
		' files.\n'
);
