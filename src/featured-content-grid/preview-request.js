export function getPreviewIdentity( postId, attributes ) {
	const { categoryId, postsPerPage, order } = attributes;
	const query = { categoryId, postsPerPage, order };

	return {
		queryKey: JSON.stringify( [ postId, query ] ),
		requestKey: JSON.stringify( {
			...query,
			layout: attributes.layout,
			cardDetails: attributes.cardDetails,
			featuredMode: attributes.featuredMode,
			featuredPostId: attributes.featuredPostId,
			// Only heading presence affects the article region's semantic levels.
			sectionHeading: attributes.sectionHeading.trim() ? undefined : '',
		} ),
	};
}

export function getPreviewRequest( postId, attributes ) {
	const parameters = new URLSearchParams( {
		context: 'edit',
		post_id: String( postId ),
		vz_featured_grid_editor_preview: '1',
	} );

	return {
		path:
			'/wp/v2/block-renderer/vz-blocks/featured-content-grid?' +
			parameters,
		method: 'POST',
		data: { attributes },
	};
}

// Each schedule owns an identity, including while its timer is pending.
export function schedulePreviewRequest( {
	delay,
	request,
	onSuccess,
	onError,
} ) {
	const controller = new AbortController();
	let current = true;
	const run = async () => {
		let result;
		try {
			result = await request( controller.signal );
		} catch ( error ) {
			if ( current ) {
				onError( error );
			}
			return;
		}
		if ( current ) {
			onSuccess( result );
		}
	};

	const timer = delay ? setTimeout( run, delay ) : null;
	if ( ! delay ) {
		run();
	}

	return () => {
		current = false;
		clearTimeout( timer );
		controller.abort();
	};
}
