const CATEGORY_PAGE_SIZE = 100;

export function getCategoryRequest( page ) {
	return [
		'taxonomy',
		'category',
		{
			context: 'view',
			per_page: CATEGORY_PAGE_SIZE,
			offset: ( page - 1 ) * CATEGORY_PAGE_SIZE,
			hide_empty: false,
			orderby: 'id',
			order: 'asc',
			_fields: 'id,name',
		},
	];
}

export function readCategoryPages( store ) {
	const records = new Map();

	for ( let page = 1; ; page++ ) {
		const args = getCategoryRequest( page );
		const terms = store.getEntityRecords( ...args );
		if ( ! store.hasFinishedResolution( 'getEntityRecords', args ) ) {
			return [ 'loading', page, ...records.values() ];
		}
		if (
			store.getResolutionError( 'getEntityRecords', args ) ||
			! Array.isArray( terms )
		) {
			return [ 'error', page, ...records.values() ];
		}
		const previousCount = records.size;
		for ( const term of terms ) {
			records.set( term.id, term );
		}
		// WordPress 6.8 Core Data does not retain taxonomy pagination headers.
		if ( terms.length < CATEGORY_PAGE_SIZE ) {
			return [ 'success', null, ...records.values() ];
		}
		if ( records.size === previousCount ) {
			return [ 'error', page, ...records.values() ];
		}
	}
}
