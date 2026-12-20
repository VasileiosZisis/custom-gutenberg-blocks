import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	getCategoryRequest,
	readCategoryPages,
} from '../../src/featured-content-grid/category-data';
import {
	getPreviewIdentity,
	getPreviewRequest,
	schedulePreviewRequest,
} from '../../src/featured-content-grid/preview-request';
import {
	parseCandidates,
	parsePreviewResponse,
} from '../../src/featured-content-grid/preview-response';
import { limitSectionText } from '../../src/featured-content-grid/section-text';

const settings = {
	categoryId: 0,
	postsPerPage: 3,
	order: 'desc',
	layout: 'featured',
	cardDetails: 'detailed',
	featuredMode: 'auto',
	featuredPostId: 0,
	sectionHeading: 'Latest insights',
	sectionDescription: '',
};

describe( 'Featured Content Grid response payload', () => {
	it( 'preserves candidate order and title characters', () => {
		const candidates = [
			{ id: 8, title: 'Field & "quoted" 雪' },
			{ id: 2, title: 'Second article' },
		];
		expect( parseCandidates( JSON.stringify( candidates ), 3 ) ).toEqual(
			candidates
		);
	} );

	it( 'accepts an empty candidate array', () => {
		expect( parseCandidates( '[]', 3 ) ).toEqual( [] );
	} );

	it.each( [ null, 2, 'html', {}, { rendered: [] } ] )(
		'rejects an invalid response shape (%j)',
		( response ) => {
			expect( () => parsePreviewResponse( response, 3 ) ).toThrow(
				'Invalid block renderer response.'
			);
		}
	);

	it( 'distinguishes malformed JSON from a decoded non-array', () => {
		expect( () => parseCandidates( '[', 3 ) ).toThrow(
			'Invalid candidate JSON.'
		);
		expect( () => parseCandidates( '{}', 3 ) ).toThrow(
			'Invalid candidate list.'
		);
	} );

	it.each( [ 0, -1, 1.5, '1', null, Number.MAX_SAFE_INTEGER + 1 ] )(
		'rejects a malformed candidate ID (%j)',
		( id ) => {
			expect( () =>
				parseCandidates(
					JSON.stringify( [ { id, title: 'Title' } ] ),
					3
				)
			).toThrow( 'Invalid preview candidate.' );
		}
	);

	it.each( [ null, 8, {}, [] ] )(
		'rejects a malformed title (%j)',
		( title ) => {
			expect( () =>
				parseCandidates( JSON.stringify( [ { id: 1, title } ] ), 3 )
			).toThrow( 'Invalid preview candidate.' );
		}
	);

	it( 'rejects duplicate IDs, not duplicate titles', () => {
		expect( () =>
			parseCandidates(
				'[{"id":2,"title":"Same"},{"id":2,"title":"Same"}]',
				3
			)
		).toThrow( 'Duplicate preview candidate ID.' );
		expect(
			parseCandidates(
				'[{"id":2,"title":"Same"},{"id":3,"title":"Same"}]',
				3
			)
		).toHaveLength( 2 );
	} );

	it.each( [ null, {}, { id: 8 }, { title: 'Title' } ] )(
		'rejects a candidate with missing required fields (%j)',
		( candidate ) => {
			expect( () =>
				parseCandidates( JSON.stringify( [ candidate ] ), 3 )
			).toThrow( 'Invalid preview candidate.' );
		}
	);

	it( 'enforces the requested limit and the seven-article maximum', () => {
		const records = Array.from( { length: 8 }, ( _, index ) => ( {
			id: index + 1,
			title: 'Title',
		} ) );
		expect( () =>
			parseCandidates( JSON.stringify( records.slice( 0, 4 ) ), 3 )
		).toThrow( 'Too many preview candidates.' );
		expect( () => parseCandidates( JSON.stringify( records ), 7 ) ).toThrow(
			'Too many preview candidates.'
		);
		expect( () =>
			parseCandidates( JSON.stringify( records ), 99 )
		).toThrow( 'Too many preview candidates.' );
	} );
} );

describe( 'Featured Content Grid request identity', () => {
	it.each( [
		[ 'categoryId', 12 ],
		[ 'postsPerPage', 5 ],
		[ 'order', 'asc' ],
	] )( 'invalidates eligibility when %s changes', ( key, value ) => {
		const base = getPreviewIdentity( 42, settings );
		const changed = getPreviewIdentity( 42, {
			...settings,
			[ key ]: value,
		} );
		expect( changed.queryKey ).not.toBe( base.queryKey );
		expect( changed.requestKey ).not.toBe( base.requestKey );
	} );

	it.each( [
		[ 'layout', 'grid' ],
		[ 'cardDetails', 'compact' ],
		[ 'featuredMode', 'manual' ],
		[ 'featuredPostId', 20 ],
		[ 'sectionHeading', '' ],
	] )(
		'keeps eligibility current when %s changes the preview',
		( key, value ) => {
			const base = getPreviewIdentity( 42, settings );
			const changed = getPreviewIdentity( 42, {
				...settings,
				[ key ]: value,
			} );
			expect( changed.queryKey ).toBe( base.queryKey );
			expect( changed.requestKey ).not.toBe( base.requestKey );
		}
	);

	it( 'ignores inline copy and object identity but includes the host in eligibility', () => {
		const base = getPreviewIdentity( 42, settings );
		expect(
			getPreviewIdentity( 42, {
				...settings,
				sectionHeading: 'Different',
				sectionDescription: 'Description',
			} )
		).toEqual( base );
		expect( getPreviewIdentity( 43, settings ).queryKey ).not.toBe(
			base.queryKey
		);
	} );

	it( 'uses an authenticated Core route with integer JSON settings', () => {
		const posted = getPreviewRequest( 42, {
			categoryId: 21,
			postsPerPage: 5,
		} );
		expect( posted ).toEqual( {
			path: '/wp/v2/block-renderer/vz-blocks/featured-content-grid?context=edit&post_id=42&vz_featured_grid_editor_preview=1',
			method: 'POST',
			data: { attributes: { categoryId: 21, postsPerPage: 5 } },
		} );
	} );

	it( 'keeps the host and stored manual selection when requesting a uniform preview', () => {
		const attributes = {
			...settings,
			layout: 'grid',
			featuredMode: 'manual',
			featuredPostId: 31,
		};
		const first = getPreviewRequest( 901, attributes );
		const second = getPreviewRequest( 902, attributes );
		const parameters = new URLSearchParams( first.path.split( '?' )[ 1 ] );
		expect( parameters.get( 'post_id' ) ).toBe( '901' );
		expect( second.path ).toContain( 'post_id=902' );
		expect( first.data.attributes ).toEqual( attributes );
		expect( second.data ).toEqual( first.data );
	} );
} );

describe( 'Featured Content Grid request scheduling', () => {
	beforeEach( () => vi.useFakeTimers() );
	afterEach( () => vi.useRealTimers() );

	it( 'starts immediately and commits one response containing markup and candidates', async () => {
		const result = {
			html: '<article></article>',
			candidates: [ { id: 1, title: 'Article' } ],
		};
		const request = vi.fn().mockResolvedValue( result );
		const onSuccess = vi.fn();
		const cancel = schedulePreviewRequest( {
			delay: 0,
			request,
			onSuccess,
			onError: vi.fn(),
		} );
		expect( request ).toHaveBeenCalledTimes( 1 );
		await Promise.resolve();
		expect( onSuccess ).toHaveBeenCalledExactlyOnceWith( result );
		cancel();
	} );

	it.each( [ 'success', 'failure' ] )(
		'ignores an obsolete %s during the replacement debounce even if the request ignores abort',
		async ( obsoleteOutcome ) => {
			const previous = Promise.withResolvers();
			const onSuccess = vi.fn();
			const onError = vi.fn();
			const oldRequest = vi.fn().mockReturnValue( previous.promise );
			const disposeOld = schedulePreviewRequest( {
				delay: 0,
				request: oldRequest,
				onSuccess,
				onError,
			} );
			disposeOld();
			expect( oldRequest.mock.calls[ 0 ][ 0 ].aborted ).toBe( true );

			const latestRequest = vi.fn().mockResolvedValue( 'latest' );
			const disposeLatest = schedulePreviewRequest( {
				delay: 300,
				request: latestRequest,
				onSuccess,
				onError,
			} );
			if ( obsoleteOutcome === 'success' ) {
				previous.resolve( 'previous' );
			} else {
				previous.reject( new Error( 'previous' ) );
			}
			await vi.advanceTimersByTimeAsync( 299 );
			expect( latestRequest ).not.toHaveBeenCalled();
			expect( onSuccess ).not.toHaveBeenCalled();
			expect( onError ).not.toHaveBeenCalled();
			await vi.advanceTimersByTimeAsync( 1 );
			expect( onSuccess ).toHaveBeenCalledExactlyOnceWith( 'latest' );
			disposeLatest();
		}
	);

	it( 'clears scheduled work on unmount or supersession and isolates another block', async () => {
		const abandonedRequest = vi.fn();
		const otherSuccess = vi.fn();
		const dispose = schedulePreviewRequest( {
			delay: 300,
			request: abandonedRequest,
			onSuccess: vi.fn(),
			onError: vi.fn(),
		} );
		const disposeOther = schedulePreviewRequest( {
			delay: 300,
			request: async () => 'other',
			onSuccess: otherSuccess,
			onError: vi.fn(),
		} );
		dispose();
		await vi.advanceTimersByTimeAsync( 300 );
		expect( abandonedRequest ).not.toHaveBeenCalled();
		expect( otherSuccess ).toHaveBeenCalledExactlyOnceWith( 'other' );
		disposeOther();
	} );

	it( 'reports a current failure and lets a new generation retry immediately', async () => {
		const onError = vi.fn();
		const onSuccess = vi.fn();
		const error = new Error( 'current' );
		const dispose = schedulePreviewRequest( {
			delay: 0,
			request: vi.fn().mockRejectedValue( error ),
			onSuccess,
			onError,
		} );
		await Promise.resolve();
		expect( onError ).toHaveBeenCalledExactlyOnceWith( error );
		dispose();
		const disposeRetry = schedulePreviewRequest( {
			delay: 0,
			request: vi.fn().mockResolvedValue( 'retried' ),
			onSuccess,
			onError,
		} );
		await Promise.resolve();
		expect( onSuccess ).toHaveBeenCalledExactlyOnceWith( 'retried' );
		disposeRetry();
	} );
} );

describe( 'Featured Content Grid category retrieval', () => {
	const firstPage = Array.from( { length: 100 }, ( _, index ) => ( {
		id: index + 1,
		name: 'Category ' + index,
	} ) );

	it( 'requests bounded standard category pages including categories without posts', () => {
		expect( getCategoryRequest( 4 ) ).toEqual( [
			'taxonomy',
			'category',
			{
				context: 'view',
				per_page: 100,
				offset: 300,
				hide_empty: false,
				orderby: 'id',
				order: 'asc',
				_fields: 'id,name',
			},
		] );
	} );

	it( 'does not treat a partially loaded or failed category list as complete', () => {
		const store = {
			getEntityRecords: ( kind, name, query ) =>
				query.offset === 0 ? firstPage : null,
			hasFinishedResolution: ( selector, [ , , query ] ) =>
				query.offset === 0,
			getResolutionError: () => false,
		};
		expect( readCategoryPages( store ) ).toEqual( [
			'loading',
			2,
			...firstPage,
		] );
		expect(
			readCategoryPages( { ...store, hasFinishedResolution: () => true } )
		).toEqual( [ 'error', 2, ...firstPage ] );
	} );

	it( 'joins resolved pages and deduplicates terms by ID', () => {
		const second = { id: 101, name: 'Other' };
		const store = {
			getEntityRecords: ( kind, name, query ) =>
				query.offset === 0 ? firstPage : [ firstPage[ 0 ], second ],
			hasFinishedResolution: () => true,
			getResolutionError: () => false,
		};
		expect( readCategoryPages( store ) ).toEqual( [
			'success',
			null,
			...firstPage,
			second,
		] );
	} );

	it( 'handles an exact page boundary and detects a server that repeats a full page', () => {
		const store = {
			getEntityRecords: ( kind, name, query ) =>
				query.offset === 0 ? firstPage : [],
			hasFinishedResolution: () => true,
			getResolutionError: () => false,
		};
		expect( readCategoryPages( store ) ).toEqual( [
			'success',
			null,
			...firstPage,
		] );
		expect(
			readCategoryPages( { ...store, getEntityRecords: () => firstPage } )
		).toEqual( [ 'error', 2, ...firstPage ] );
	} );
} );

it( 'preserves plain text and truncates on Unicode code-point boundaries', () => {
	expect( limitSectionText( 'a🌿b', 2 ) ).toBe( 'a🌿' );
	expect( limitSectionText( '<b>literal</b>', 120 ) ).toBe(
		'<b>literal</b>'
	);
	expect( limitSectionText( '', 300 ) ).toBe( '' );
} );
