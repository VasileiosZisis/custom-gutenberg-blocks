import { describe, expect, it } from 'vitest';
import { normalizeLinkUrl } from '../../src/shared/link-url';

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
		'/two words',
		undefined,
	] )( 'rejects an unsupported or malformed destination %s', ( input ) =>
		expect( normalizeLinkUrl( input ) ).toBe( '' )
	);
} );
