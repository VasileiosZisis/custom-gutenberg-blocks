const candidateMarker = '[data-vz-featured-grid-candidates]';
const articleRegion = '[data-vz-featured-grid-preview="articles"]';
const previewTags = new Set( [
	'ARTICLE',
	'DIV',
	'H2',
	'H3',
	'IMG',
	'P',
	'SECTION',
	'SPAN',
	'TIME',
] );
const imageAttributes = new Set( [
	'alt',
	'decoding',
	'fetchpriority',
	'height',
	'loading',
	'sizes',
	'src',
	'srcset',
	'width',
] );

export function parseCandidates( encoded, limit ) {
	let decoded;
	try {
		decoded = JSON.parse( encoded );
	} catch {
		throw new Error( 'Invalid candidate JSON.' );
	}

	if ( ! Array.isArray( decoded ) ) {
		throw new Error( 'Invalid candidate list.' );
	}
	const resultLimit = [ 3, 5, 7 ].includes( limit ) ? limit : 3;
	if ( decoded.length > resultLimit ) {
		throw new Error( 'Too many preview candidates.' );
	}

	const seen = new Set();
	return decoded.map( ( candidate ) => {
		if (
			! Number.isSafeInteger( candidate?.id ) ||
			candidate.id <= 0 ||
			typeof candidate.title !== 'string'
		) {
			throw new Error( 'Invalid preview candidate.' );
		}
		if ( seen.has( candidate.id ) ) {
			throw new Error( 'Duplicate preview candidate ID.' );
		}
		seen.add( candidate.id );
		return { id: candidate.id, title: candidate.title };
	} );
}

export function parsePreviewResponse( response, limit ) {
	if (
		! response ||
		typeof response !== 'object' ||
		typeof response.rendered !== 'string'
	) {
		throw new Error( 'Invalid block renderer response.' );
	}

	const template = document.createElement( 'template' );
	template.innerHTML = response.rendered;
	const { content } = template;
	const markers = content.querySelectorAll( candidateMarker );

	if ( ! markers.length ) {
		throw new Error( 'Missing preview candidate marker.' );
	}
	if ( markers.length > 1 ) {
		throw new Error( 'Duplicate preview candidate marker.' );
	}

	const marker = markers[ 0 ];
	if (
		marker.parentNode !== content ||
		marker.tagName !== 'DIV' ||
		! marker.hasAttribute( 'hidden' ) ||
		marker.childNodes.length
	) {
		throw new Error( 'Invalid preview candidate marker.' );
	}
	const candidates = parseCandidates(
		marker.getAttribute( 'data-vz-featured-grid-candidates' ),
		limit
	);
	marker.remove();

	if ( candidates.length === 0 && ! template.innerHTML.trim() ) {
		return { candidates, html: '' };
	}

	const region = content.firstElementChild;
	if (
		content.children.length !== 1 ||
		! region.matches( articleRegion ) ||
		region.querySelectorAll( 'article' ).length !== candidates.length ||
		! candidates.length
	) {
		throw new Error( 'Invalid article preview region.' );
	}

	for ( const element of [ region, ...region.querySelectorAll( '*' ) ] ) {
		const { tagName } = element;
		if ( ! previewTags.has( tagName ) ) {
			throw new Error( 'Unexpected element in article preview.' );
		}
		for ( const { name, value } of [ ...element.attributes ] ) {
			const safeImageAttribute =
				tagName === 'IMG' &&
				imageAttributes.has( name ) &&
				( name !== 'src' || /^https?:\/\//i.test( value ) );
			if (
				name !== 'class' &&
				! ( tagName === 'TIME' && name === 'datetime' ) &&
				! safeImageAttribute
			) {
				element.removeAttribute( name );
			}
		}
	}

	return { candidates, html: region.outerHTML };
}
