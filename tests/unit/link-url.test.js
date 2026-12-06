import { describe, expect, it } from 'vitest';
import { normalizeLinkUrl } from '../../src/shared/link-url';
import { getImageUrl } from '../../src/feature-card/presentation';

describe( 'normalizeLinkUrl', () => {
	it.each( [
		[ ' https://example.com/learn ', 'https://example.com/learn' ],
		[ 'http://example.test/a?b=c#d', 'http://example.test/a?b=c#d' ],
		[ '/my%20page', '/my%20page' ],
		[ '#overview', '#overview' ],
	] )( 'preserves an allowed destination %s', ( input, expected ) => {
		expect( normalizeLinkUrl( input ) ).toBe( expected );
		expect( normalizeLinkUrl( expected ) ).toBe( expected );
	} );

	it.each( [
		'',
		'other/path',
		'//example.com',
		'/\\example.com',
		'https:///bad',
		'https://',
		'https://user@example.com',
		'mailto:a@example.com',
		'javascript:unsupported',
		'/two words',
		undefined,
	] )( 'rejects an unsupported or malformed destination %s', ( input ) =>
		expect( normalizeLinkUrl( input ) ).toBe( '' )
	);
} );

describe( 'Feature Card media URLs', () => {
	it( 'accepts absolute and root-relative image URLs', () => {
		expect( getImageUrl( 'https://example.test/image.webp' ) ).toBe(
			'https://example.test/image.webp'
		);
		expect( getImageUrl( '/images/field%20guide.webp' ) ).toBe(
			'/images/field%20guide.webp'
		);
	} );

	it.each( [
		'#leaf',
		'//example.test/image.webp',
		'data:image/png,invalid',
		'javascript:unsupported',
	] )( 'rejects unsupported image source %s', ( source ) =>
		expect( getImageUrl( source ) ).toBe( '' )
	);
} );
