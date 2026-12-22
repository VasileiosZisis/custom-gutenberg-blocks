import { expect, test } from '@playwright/test';

const blockName = 'vz-blocks/featured-content-grid';
const previewEndpoint = '/wp/v2/block-renderer/' + blockName;

function isRestRoute( url, path ) {
	return ( url.searchParams.get( 'rest_route' ) || url.pathname ).endsWith(
		path
	);
}

async function openEditor( page, path ) {
	await page.goto( path );
	await page.waitForFunction(
		() =>
			typeof window.wp?.data
				?.select( 'core/preferences' )
				?.get( 'core/edit-post', 'welcomeGuide' ) === 'boolean'
	);
	if (
		await page.evaluate( () =>
			window.wp.data
				.select( 'core/preferences' )
				.get( 'core/edit-post', 'welcomeGuide' )
		)
	) {
		await page
			.getByRole( 'dialog', { name: /welcome/i } )
			.getByRole( 'button', { name: /close/i } )
			.click();
	}
	await expect(
		page.getByRole( 'button', { name: 'Block Inserter', exact: true } )
	).toBeVisible();
}

async function loginAndOpen( page ) {
	await page.goto( '/wp-login.php' );
	const username = page.locator( '#user_login' );
	await expect( username ).toBeFocused();
	await username.fill( process.env.WP_USER || 'admin' );
	await page
		.locator( '#user_pass' )
		.fill( process.env.WP_PASSWORD || 'password' );
	await page.locator( '#wp-submit' ).click();
	await expect( page ).toHaveURL( /\/wp-admin\// );
	// Core can open the starter pattern dialog before or after the inserter is ready.
	await page.addLocatorHandler(
		page.getByRole( 'dialog', { name: 'Choose a pattern' } ),
		async ( patterns ) => {
			await patterns
				.getByRole( 'button', { name: 'Close', exact: true } )
				.click();
		},
		{ times: 1 }
	);
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );
}

async function canvas( page ) {
	await page
		.locator( 'iframe[name="editor-canvas"], .editor-styles-wrapper' )
		.first()
		.waitFor();
	return ( await page.locator( 'iframe[name="editor-canvas"]' ).count() )
		? page.frameLocator( 'iframe[name="editor-canvas"]' )
		: page;
}

async function insertFeaturedGrid( page ) {
	const inserter = page.getByRole( 'button', {
		name: 'Block Inserter',
		exact: true,
	} );
	await inserter.click();
	await page
		.getByRole( 'searchbox', { name: 'Search' } )
		.fill( 'Featured Content Grid' );
	await page
		.getByRole( 'listbox', { name: 'Blocks', exact: true } )
		.getByRole( 'option', { name: 'Featured Content Grid' } )
		.click();
	if ( ( await inserter.getAttribute( 'aria-expanded' ) ) === 'true' ) {
		await inserter.click();
	}
	await showInspector( page );
}

async function showInspector( page ) {
	const settings = page.getByRole( 'button', {
		name: 'Settings',
		exact: true,
	} );
	if ( ( await settings.getAttribute( 'aria-expanded' ) ) === 'false' ) {
		await settings.click();
	}
	const tab = page.getByRole( 'tab', { name: 'Block', exact: true } );
	if ( await tab.isVisible() ) {
		await tab.click();
	}
}

async function getBlocks( page ) {
	return page.evaluate( () =>
		window.wp.data
			.select( 'core/block-editor' )
			.getBlocks()
			.map( ( { clientId, attributes, isValid, name } ) => ( {
				clientId,
				attributes,
				isValid,
				name,
			} ) )
	);
}

async function updateGrid( page, index, attributes ) {
	await page.evaluate(
		( { target, values } ) => {
			const { data } = window.wp;
			const block = data.select( 'core/block-editor' ).getBlocks()[
				target
			];
			data.dispatch( 'core/block-editor' ).updateBlockAttributes(
				block.clientId,
				values
			);
		},
		{ target: index, values: attributes }
	);
}

async function seedArticles( page ) {
	return page.evaluate( async () => {
		const { apiFetch, data } = window.wp;
		const host = data.select( 'core/editor' ).getCurrentPostId();
		const create = ( endpoint, values ) =>
			apiFetch( {
				path: '/wp/v2/' + endpoint,
				method: 'POST',
				data: values,
			} );
		const main = await create( 'categories', {
			name: 'Field reports ' + host,
		} );
		const alternate = await create( 'categories', {
			name: 'North & South ' + host,
		} );
		const empty = await create( 'categories', {
			name: 'Empty category ' + host,
		} );
		const posts = [];
		for ( let index = 1; index <= 6; index++ ) {
			posts.push(
				await create( 'posts', {
					title: 'Editor fixture ' + host + ' article ' + index,
					excerpt: 'Authored preview excerpt ' + index,
					categories: [ index === 6 ? alternate.id : main.id ],
					status: 'publish',
					date: '2025-01-0' + index + 'T12:00:00',
				} )
			);
		}
		return {
			host,
			main: main.id,
			alternate: alternate.id,
			empty: empty.id,
			posts: posts.map( ( { id, title } ) => ( {
				id,
				title: title.rendered,
			} ) ),
		};
	} );
}

async function cleanFixtures( page, fixture ) {
	await page.evaluate( async ( { main, alternate, empty, posts, host } ) => {
		const remove = ( path ) =>
			window.wp.apiFetch( {
				path: '/wp/v2/' + path + '?force=true',
				method: 'DELETE',
			} );
		await Promise.all( [
			...posts.map( ( { id } ) => remove( 'posts/' + id ) ),
			remove( 'pages/' + host ),
		] );
		await Promise.all( [
			remove( 'categories/' + main ),
			remove( 'categories/' + alternate ),
			remove( 'categories/' + empty ),
		] );
	}, fixture );
}

test( 'featured grid editor saves all settings and matches the public render', async ( {
	page,
	browser,
} ) => {
	await loginAndOpen( page );
	const fixture = await seedArticles( page );
	try {
		await insertFeaturedGrid( page );
		const surface = await canvas( page );
		const grid = surface
			.locator( '[data-block].wp-block-vz-blocks-featured-content-grid' )
			.first();
		const heading = grid.getByRole( 'textbox', {
			name: 'Section heading',
		} );
		const description = grid.getByRole( 'textbox', {
			name: 'Section description',
		} );
		const preview = grid.locator( '.vz-featured-grid-editor-preview' );
		const category = page.getByLabel( 'Category', { exact: true } );
		const featured = page.getByLabel( 'Eligible article', { exact: true } );
		const main = String( fixture.main );
		const alternate = String( fixture.alternate );
		const chosen = fixture.posts[ 2 ];

		await expect( heading ).toHaveValue( 'Latest insights' );
		await expect( description ).toHaveValue( '' );
		await expect( preview.locator( 'article' ) ).toHaveCount( 3 );
		expect( ( await getBlocks( page ) )[ 0 ].attributes ).toMatchObject( {
			categoryId: 0,
			postsPerPage: 3,
			order: 'desc',
			featuredMode: 'auto',
			featuredPostId: 0,
			layout: 'featured',
			cardDetails: 'detailed',
		} );
		await expect(
			preview.locator(
				'header, [data-vz-featured-grid-candidates], article a'
			)
		).toHaveCount( 0 );
		const editorURL = page.url();
		await preview.locator( 'article' ).first().click();
		await expect( page ).toHaveURL( editorURL );

		await heading.fill( '🌿'.repeat( 121 ) );
		await expect( heading ).toHaveValue( '🌿'.repeat( 120 ) );
		await description.fill( '雪'.repeat( 301 ) );
		await expect( description ).toHaveValue( '雪'.repeat( 300 ) );
		await heading.fill( '' );
		await expect( preview.locator( 'article h2' ) ).toHaveCount( 3 );
		await expect( heading ).toBeFocused();
		await expect( heading ).toHaveValue( '' );
		await description.fill( '' );
		await expect( description ).toHaveValue( '' );
		await heading.fill( 'Editor notes & insights' );
		await description.fill( 'Plain text & field observations.' );
		await expect( preview.locator( 'article h3' ) ).toHaveCount( 3 );
		await expect( description ).toBeFocused();

		await category.selectOption( main );
		await page
			.getByLabel( 'Article count', { exact: true } )
			.selectOption( '5' );
		await page
			.getByLabel( 'Sort order', { exact: true } )
			.selectOption( 'asc' );
		await page.getByRole( 'radio', { name: 'Manual selection' } ).check();
		await expect( preview.locator( 'article' ) ).toHaveCount( 5 );
		await expect( featured ).toHaveValue( '0' );
		expect(
			( await getBlocks( page ) )[ 0 ].attributes.featuredPostId
		).toBe( 0 );
		await featured.selectOption( String( chosen.id ) );
		await expect( preview.locator( 'article.is-featured h3' ) ).toHaveText(
			chosen.title
		);
		await category.selectOption( alternate );
		await expect( featured ).toBeDisabled();
		await expect( featured.locator( 'option:checked' ) ).toHaveText(
			'Unavailable article'
		);
		await expect(
			page.getByText( 'The saved article is unavailable.', {
				exact: false,
			} )
		).toBeVisible();
		expect(
			( await getBlocks( page ) )[ 0 ].attributes.featuredPostId
		).toBe( chosen.id );
		await expect( preview.locator( 'article.is-featured h3' ) ).toHaveText(
			fixture.posts[ 5 ].title
		);
		await category.selectOption( main );
		await expect( featured ).toBeEnabled();
		await expect( featured ).toHaveValue( String( chosen.id ) );
		await expect( preview.locator( 'article.is-featured h3' ) ).toHaveText(
			chosen.title
		);

		const layout = page.getByLabel( 'Layout', { exact: true } );
		await layout.selectOption( 'grid' );
		await expect(
			page.getByText( /Featured selection is inactive/ )
		).toBeVisible();
		await expect( featured ).toBeHidden();
		await expect( preview.locator( 'article.is-featured' ) ).toHaveCount(
			0
		);
		expect( ( await getBlocks( page ) )[ 0 ].attributes ).toMatchObject( {
			featuredMode: 'manual',
			featuredPostId: chosen.id,
			layout: 'grid',
		} );
		await layout.selectOption( 'featured' );
		await expect( featured ).toHaveValue( String( chosen.id ) );
		await expect( preview.locator( 'article.is-featured h3' ) ).toHaveText(
			chosen.title
		);
		const details = page.getByLabel( 'Card details', { exact: true } );
		await expect( preview.locator( 'time' ) ).toHaveCount( 5 );
		await details.selectOption( 'compact' );
		await expect( featured ).toBeEnabled();
		await expect(
			preview.locator( 'time, .vz-featured-grid__excerpt' )
		).toHaveCount( 0 );

		const saved = await page.evaluate( async () => {
			const { data } = window.wp;
			await data.dispatch( 'core/editor' ).editPost( {
				status: 'publish',
				title: 'Featured grid editor fixture',
			} );
			await data.dispatch( 'core/editor' ).savePost();
			const { id, status, link } = data
				.select( 'core/editor' )
				.getCurrentPost();
			return { id, status, link };
		} );
		expect( saved.status ).toBe( 'publish' );
		await openEditor(
			page,
			'/wp-admin/post.php?post=' + saved.id + '&action=edit'
		);
		await expect(
			( await canvas( page ) ).locator( 'article.is-featured h3' )
		).toHaveText( chosen.title );
		const [ reopened ] = await getBlocks( page );
		expect( reopened.isValid ).toBe( true );
		expect( reopened.name ).toBe( blockName );
		expect( reopened.attributes ).toMatchObject( {
			sectionHeading: 'Editor notes & insights',
			sectionDescription: 'Plain text & field observations.',
			categoryId: fixture.main,
			postsPerPage: 5,
			order: 'asc',
			featuredMode: 'manual',
			featuredPostId: chosen.id,
			layout: 'featured',
			cardDetails: 'compact',
		} );

		const publicPage = await browser.newPage();
		try {
			await publicPage.goto( saved.link );
			const frontend = publicPage.locator(
				'.wp-block-vz-blocks-featured-content-grid'
			);
			await expect(
				frontend.getByRole( 'heading', {
					name: 'Editor notes & insights',
				} )
			).toHaveCount( 1 );
			await expect(
				frontend.getByText( 'Plain text & field observations.' )
			).toBeVisible();
			await expect(
				frontend.locator( 'article.is-featured' ).getByRole( 'link', {
					name: 'Read article: ' + chosen.title,
				} )
			).toHaveText( 'Read article' );
			await expect( frontend.locator( 'article a' ) ).toHaveCount( 5 );
			await expect(
				frontend.locator(
					'time, [data-vz-featured-grid-preview], [data-vz-featured-grid-candidates]'
				)
			).toHaveCount( 0 );
		} finally {
			await publicPage.close();
		}
	} finally {
		await cleanFixtures( page, fixture );
	}
} );

test( 'featured grid supports native undo, redo, duplication and removal', async ( {
	page,
} ) => {
	await loginAndOpen( page );
	const fixture = await seedArticles( page );
	const exceptions = [];
	page.on( 'pageerror', ( error ) => exceptions.push( error.message ) );
	try {
		await insertFeaturedGrid( page );
		const surface = await canvas( page );
		const grid = surface
			.locator( '[data-block].wp-block-vz-blocks-featured-content-grid' )
			.first();
		const preview = grid.locator( '.vz-featured-grid-editor-preview' );
		const articles = preview.locator( 'article' );
		const firstTitle = articles.first().locator( 'h3' );
		const category = page.getByLabel( 'Category', { exact: true } );
		const count = page.getByLabel( 'Article count', { exact: true } );
		const order = page.getByLabel( 'Sort order', { exact: true } );
		const layout = page.getByLabel( 'Layout', { exact: true } );
		const preset = page.getByLabel( 'Card details', { exact: true } );
		const chosen = fixture.posts[ 2 ];
		const undo = page.getByRole( 'button', { name: 'Undo', exact: true } );
		const redo = page.getByRole( 'button', { name: 'Redo', exact: true } );
		const checkChange = async (
			key,
			before,
			after,
			change,
			checkPreview
		) => {
			const read = async () =>
				( await getBlocks( page ) )[ 0 ].attributes[ key ];
			await change();
			await expect.poll( read ).toBe( after );
			await checkPreview( after );
			await undo.click();
			await expect.poll( read ).toBe( before );
			await checkPreview( before );
			await redo.click();
			await expect.poll( read ).toBe( after );
			await checkPreview( after );
		};

		// Core can group consecutive changes to the same control in one history entry.
		await checkChange(
			'categoryId',
			0,
			fixture.main,
			() => category.selectOption( String( fixture.main ) ),
			async ( term ) => {
				await expect( category ).toHaveValue( String( term ) );
				if ( term ) {
					await expect( firstTitle ).toHaveText(
						fixture.posts[ 4 ].title
					);
				} else {
					await expect( articles ).toHaveCount( 3 );
				}
			}
		);
		await checkChange(
			'postsPerPage',
			3,
			5,
			() => count.selectOption( '5' ),
			( size ) => expect( articles ).toHaveCount( size )
		);
		await checkChange(
			'order',
			'desc',
			'asc',
			() => order.selectOption( 'asc' ),
			( sort ) =>
				expect( firstTitle ).toHaveText(
					fixture.posts[ sort === 'asc' ? 0 : 4 ].title
				)
		);
		await page.getByRole( 'radio', { name: 'Manual selection' } ).check();
		const featured = page.getByLabel( 'Eligible article', { exact: true } );
		await expect( featured ).toBeEnabled();
		await checkChange(
			'featuredPostId',
			0,
			chosen.id,
			() => featured.selectOption( String( chosen.id ) ),
			async ( id ) => {
				await expect( featured ).toHaveValue( String( id ) );
				await expect( firstTitle ).toHaveText(
					id ? chosen.title : fixture.posts[ 0 ].title
				);
			}
		);
		await checkChange(
			'layout',
			'featured',
			'grid',
			() => layout.selectOption( 'grid' ),
			async ( value ) => {
				await expect(
					preview.locator( '.is-layout-' + value )
				).toHaveCount( 1 );
				if ( value === 'featured' ) {
					await expect( featured ).toHaveValue( String( chosen.id ) );
				}
			}
		);
		await checkChange(
			'cardDetails',
			'detailed',
			'compact',
			() => preset.selectOption( 'compact' ),
			( value ) =>
				expect( preview.locator( 'time' ) ).toHaveCount(
					value === 'compact' ? 0 : 5
				)
		);
		const heading = grid.getByRole( 'textbox', {
			name: 'Section heading',
		} );
		await checkChange(
			'sectionHeading',
			'Latest insights',
			'',
			() => heading.fill( '' ),
			async ( value ) => {
				await expect( heading ).toHaveValue( value );
				await expect(
					articles.first().locator( value ? 'h3' : 'h2' )
				).toHaveCount( 1 );
			}
		);

		await page.evaluate( () => {
			const storeName = 'core/block-editor';
			const { data } = window.wp;
			const [ original ] = data.select( storeName ).getBlocks();
			data.dispatch( storeName ).duplicateBlocks( [ original.clientId ] );
		} );
		await expect
			.poll( async () => ( await getBlocks( page ) ).length )
			.toBe( 2 );
		const [ original, duplicate ] = await getBlocks( page );
		expect( duplicate.attributes ).toEqual( original.attributes );
		await updateGrid( page, 1, { layout: 'featured', postsPerPage: 3 } );
		await expect( articles ).toHaveCount( 5 );
		const copy = surface
			.locator( '[data-block].wp-block-vz-blocks-featured-content-grid' )
			.nth( 1 );
		await expect( copy.locator( 'article' ) ).toHaveCount( 3 );
		await expect( copy.locator( 'article.is-featured h2' ) ).toHaveText(
			chosen.title
		);
		await page.evaluate(
			( id ) =>
				window.wp.data
					.dispatch( 'core/block-editor' )
					.removeBlocks( [ id ] ),
			duplicate.clientId
		);
		await expect( copy ).toHaveCount( 0 );
		await expect( articles ).toHaveCount( 5 );
		expect( exceptions ).toEqual( [] );
	} finally {
		await cleanFixtures( page, fixture );
	}
} );

test( 'featured grid editor resolves paginated categories without broadening saved selections', async ( {
	page,
} ) => {
	await loginAndOpen( page );
	const fixture = await seedArticles( page );
	const deletedId = await page.evaluate( async ( host ) => {
		const { apiFetch } = window.wp;
		const term = await apiFetch( {
			path: '/wp/v2/categories',
			method: 'POST',
			data: { name: 'Deleted category ' + host },
		} );
		await apiFetch( {
			path: '/wp/v2/categories/' + term.id + '?force=true',
			method: 'DELETE',
		} );
		return term.id;
	}, fixture.host );
	const releaseError = Promise.withResolvers();
	let secondPageRequests = 0;
	await page.route(
		( url ) =>
			isRestRoute( url, '/wp/v2/categories' ) &&
			url.searchParams.get( 'per_page' ) === '100',
		async ( route ) => {
			const query = new URL( route.request().url() ).searchParams;
			expect( query.get( 'context' ) ).toBe( 'view' );
			expect( query.get( 'hide_empty' ) ).toBe( 'false' );
			if ( query.get( 'offset' ) === '0' ) {
				const records = Array.from( { length: 100 }, ( _, index ) => ( {
					id: 1000 + index,
					name: 'Category ' + index,
				} ) );
				await route.fulfill( {
					json: records,
					headers: { 'X-WP-Total': '103', 'X-WP-TotalPages': '2' },
				} );
				return;
			}
			expect( query.get( 'offset' ) ).toBe( '100' );
			secondPageRequests++;
			if ( secondPageRequests === 1 ) {
				await releaseError.promise;
				await route.fulfill( {
					status: 503,
					json: {
						code: 'fixture_categories',
						message: 'Fixture category error.',
					},
				} );
				return;
			}
			await route.fulfill( {
				json: [
					{ id: fixture.alternate, name: 'Coast &amp; hills' },
					{ id: 3001, name: 'Coast &amp; hills' },
					{
						id: fixture.empty,
						name: 'Empty category ' + fixture.host,
					},
				],
				headers: { 'X-WP-Total': '103', 'X-WP-TotalPages': '2' },
			} );
		}
	);
	try {
		await insertFeaturedGrid( page );
		await expect.poll( () => secondPageRequests ).toBe( 1 );
		await updateGrid( page, 0, { categoryId: fixture.alternate } );
		const category = page.getByLabel( 'Category', { exact: true } );
		const preview = ( await canvas( page ) ).locator(
			'.vz-featured-grid-editor-preview'
		);
		await expect( category.locator( 'option:checked' ) ).toHaveText(
			'Saved category'
		);
		await expect( preview.locator( 'article h3' ) ).toHaveText( [
			fixture.posts[ 5 ].title,
		] );
		await expect(
			page.getByText( /The selected category is unavailable/ )
		).toHaveCount( 0 );
		releaseError.resolve();
		await expect(
			page.getByText(
				'Categories could not be loaded. Your selection has been kept.'
			)
		).toBeVisible();
		await expect( category ).toHaveValue( String( fixture.alternate ) );
		await page.getByRole( 'button', { name: 'Retry categories' } ).click();
		await expect( category.locator( 'option:checked' ) ).toHaveText(
			'Coast & hills (ID ' + fixture.alternate + ')'
		);
		await expect( category.locator( 'option[value="3001"]' ) ).toHaveText(
			'Coast & hills (ID 3001)'
		);
		await category.selectOption( String( fixture.empty ) );
		await expect( preview.locator( 'article' ) ).toHaveCount( 0 );
		await expect(
			page.getByText( /The selected category is unavailable/ )
		).toHaveCount( 0 );

		// The catalog reports the accessible terms. This stored ID is absent after both pages resolve.
		await updateGrid( page, 0, { categoryId: deletedId } );
		await expect( category.locator( 'option:checked' ) ).toHaveText(
			'Unavailable category'
		);
		await expect(
			page.getByText( /The selected category is unavailable/ )
		).toBeVisible();
		await expect(
			( await canvas( page ) ).getByText(
				'No eligible articles match these settings.'
			)
		).toBeVisible();
		expect( ( await getBlocks( page ) )[ 0 ].attributes.categoryId ).toBe(
			deletedId
		);
		await category.selectOption( '0' );
		expect( ( await getBlocks( page ) )[ 0 ].attributes.categoryId ).toBe(
			0
		);
		await expect( preview.locator( 'article' ) ).toHaveCount( 3 );
	} finally {
		releaseError.resolve();
		await cleanFixtures( page, fixture );
	}
} );

test( 'featured grid keyboard retry preserves focus during recovery', async ( {
	page,
} ) => {
	await loginAndOpen( page );
	const fixture = await seedArticles( page );
	let respond;
	await page.route(
		( url ) => isRestRoute( url, previewEndpoint ),
		( route ) => ( respond ? respond( route ) : route.continue() )
	);

	try {
		await insertFeaturedGrid( page );
		const surface = await canvas( page );
		const grid = surface.locator(
			'[data-block].wp-block-vz-blocks-featured-content-grid'
		);
		const preview = grid.locator( '.vz-featured-grid-editor-preview' );
		const status = grid.getByRole( 'status', {
			name: 'Article preview status',
		} );
		const retry = grid.getByRole( 'button', { name: 'Retry preview' } );
		const description = grid.getByRole( 'textbox', {
			name: 'Section description',
		} );
		const errorResponse = ( route ) =>
			route.fulfill( { status: 503, json: { message: 'Unavailable' } } );

		await expect( preview.locator( 'article' ) ).toHaveCount( 3 );
		async function failAndReachRetry( postsPerPage ) {
			respond = errorResponse;
			await updateGrid( page, 0, { postsPerPage } );
			await expect( retry ).toBeVisible();
			await description.click();
			await page.keyboard.press( 'Tab' );
			await expect( retry ).toBeFocused();
		}

		async function retryWhilePending( nextResponse, check ) {
			const pending = Promise.withResolvers();
			const releaseResponse = Promise.withResolvers();
			respond = async ( route ) => {
				pending.resolve();
				await releaseResponse.promise;
				await nextResponse( route );
			};
			try {
				await page.keyboard.press( 'Enter' );
				await pending.promise;
				await expect( status ).toBeFocused();
				await expect( status ).toContainText(
					'Refreshing article preview'
				);
				await check?.();
			} finally {
				releaseResponse.resolve();
			}
		}

		await failAndReachRetry( 5 );
		await retryWhilePending( ( route ) => route.continue() );
		await expect( preview.locator( 'article' ) ).toHaveCount( 5 );
		await expect( status ).toBeFocused();
		await page.keyboard.press( 'Shift+Tab' );
		await expect( description ).toBeFocused();

		await failAndReachRetry( 7 );
		await retryWhilePending( errorResponse );
		await expect( retry ).toBeVisible();
		await expect( status ).toBeFocused();
		await page.keyboard.press( 'Tab' );
		await expect( retry ).toBeFocused();

		await retryWhilePending(
			( route ) => route.continue(),
			async () => {
				await page.keyboard.press( 'Shift+Tab' );
				await expect( description ).toBeFocused();
			}
		);
		await expect( preview.locator( 'article' ) ).toHaveCount( 7 );
		await expect( description ).toBeFocused();
	} finally {
		respond = undefined;
		await cleanFixtures( page, fixture );
	}
} );

test( 'featured grid editor rejects stale and invalid previews and keeps instances independent', async ( {
	page,
} ) => {
	await loginAndOpen( page );
	const fixture = await seedArticles( page );
	const held = Promise.withResolvers();
	const release = Promise.withResolvers();
	let interceptOld = false;
	let responseOverride;
	let disconnectPreview = false;
	let pendingRetry;
	await page.route(
		( url ) => isRestRoute( url, previewEndpoint ),
		async ( route ) => {
			const { attributes } = route.request().postDataJSON();
			if (
				interceptOld &&
				attributes.order === 'asc' &&
				attributes.postsPerPage === 3
			) {
				interceptOld = false;
				const response = await route.fetch();
				held.resolve();
				await release.promise;
				await route.fulfill( { response } );
				return;
			}
			if ( pendingRetry && attributes.postsPerPage === 7 ) {
				await pendingRetry.promise;
			}
			if ( responseOverride && attributes.postsPerPage === 7 ) {
				const json = responseOverride;
				responseOverride = undefined;
				await route.fulfill( { json } );
				return;
			}
			if ( disconnectPreview && attributes.postsPerPage === 7 ) {
				disconnectPreview = false;
				await route.abort( 'internetdisconnected' );
				return;
			}
			await route.continue();
		}
	);
	try {
		await insertFeaturedGrid( page );
		const surface = await canvas( page );
		const grids = surface.locator(
			'[data-block].wp-block-vz-blocks-featured-content-grid'
		);
		const first = grids
			.nth( 0 )
			.locator( '.vz-featured-grid-editor-preview' );
		const second = grids
			.nth( 1 )
			.locator( '.vz-featured-grid-editor-preview' );
		await expect( first.locator( 'article' ) ).toHaveCount( 3 );
		await insertFeaturedGrid( page );
		await expect( second.locator( 'article' ) ).toHaveCount( 3 );
		await updateGrid( page, 0, { categoryId: fixture.main } );
		await expect( first.locator( 'article.is-featured h3' ) ).toHaveText(
			fixture.posts[ 4 ].title
		);
		await grids
			.nth( 0 )
			.getByRole( 'textbox', { name: 'Section heading' } )
			.click();
		await showInspector( page );
		const count = page.getByLabel( 'Article count', { exact: true } );
		const sort = page.getByLabel( 'Sort order', { exact: true } );
		await page.getByRole( 'radio', { name: 'Manual selection' } ).check();
		const featured = page.getByLabel( 'Eligible article', { exact: true } );
		await expect( featured ).toBeEnabled();
		interceptOld = true;
		await sort.selectOption( 'asc' );
		await held.promise;
		await expect(
			grids.nth( 0 ).getByText( 'Refreshing article preview…' )
		).toBeVisible();
		await expect( featured ).toBeDisabled();
		await count.selectOption( '5' );
		// While the replacement is still debouncing, release the older response.
		release.resolve();
		await expect( first.locator( 'article' ) ).toHaveCount( 5 );
		await expect( first.locator( 'article.is-featured h3' ) ).toHaveText(
			fixture.posts[ 0 ].title
		);
		await expect( featured ).toBeEnabled();
		await expect( second.locator( 'article' ) ).toHaveCount( 3 );
		await expect(
			second.locator( 'article.is-featured h3' )
		).not.toHaveText( fixture.posts[ 0 ].title );

		const marker =
			'<div hidden data-vz-featured-grid-candidates="[]"></div>';
		responseOverride = { rendered: marker + marker };
		await count.selectOption( '7' );
		await expect(
			grids.nth( 0 ).getByText( /previous preview is still shown/ )
		).toBeVisible();
		await expect( first.locator( 'article' ) ).toHaveCount( 5 );
		await expect( featured ).toBeDisabled();
		expect( ( await getBlocks( page ) )[ 0 ].attributes.postsPerPage ).toBe(
			7
		);
		await grids
			.nth( 0 )
			.getByRole( 'textbox', { name: 'Section description' } )
			.fill( 'Editable during a preview error.' );
		expect(
			( await getBlocks( page ) )[ 0 ].attributes.sectionDescription
		).toBe( 'Editable during a preview error.' );
		const saved = await page.evaluate( async () => {
			const { apiFetch, data } = window.wp;
			const editor = data.dispatch( 'core/editor' );
			await editor.editPost( { title: 'Preview error draft' } );
			await editor.savePost();
			const id = data.select( 'core/editor' ).getCurrentPostId();
			return apiFetch( { path: '/wp/v2/pages/' + id + '?context=edit' } );
		} );
		expect( saved.status ).toBe( 'draft' );
		expect( saved.content.raw ).toContain(
			'Editable during a preview error.'
		);
		expect( saved.content.raw ).toContain( '"postsPerPage":7' );
		const retry = grids
			.nth( 0 )
			.getByRole( 'button', { name: 'Retry preview' } );
		async function retryAndExpectError() {
			// Hold the response until the pending state replaces the old notice.
			pendingRetry = Promise.withResolvers();
			try {
				await retry.click();
				await expect( retry ).toHaveCount( 0 );
			} finally {
				pendingRetry.resolve();
				pendingRetry = undefined;
			}
			await expect( retry ).toBeVisible();
		}

		disconnectPreview = true;
		const disconnected = page.waitForEvent(
			'requestfailed',
			( request ) =>
				isRestRoute( new URL( request.url() ), previewEndpoint ) &&
				request.postDataJSON().attributes.postsPerPage === 7
		);
		await retryAndExpectError();
		await disconnected;
		await expect( first.locator( 'article' ) ).toHaveCount( 5 );
		responseOverride = {
			rendered: '<section><article>Contract absent</article></section>',
		};
		await retryAndExpectError();
		const retried = page.waitForResponse(
			( response ) =>
				isRestRoute( new URL( response.url() ), previewEndpoint ) &&
				response.request().postDataJSON().attributes.postsPerPage === 7
		);
		await grids
			.nth( 0 )
			.getByRole( 'button', { name: 'Retry preview' } )
			.click();
		await retried;
		await expect(
			grids.nth( 0 ).getByRole( 'button', { name: 'Retry preview' } )
		).toHaveCount( 0 );
		await expect( featured ).toBeEnabled();
		await expect( first.locator( 'article' ) ).toHaveCount( 5 );
		await expect( first.locator( 'article.is-featured h3' ) ).toHaveText(
			fixture.posts[ 0 ].title
		);
		expect( ( await getBlocks( page ) )[ 1 ].attributes ).toMatchObject( {
			categoryId: 0,
			postsPerPage: 3,
			order: 'desc',
		} );
	} finally {
		release.resolve();
		await cleanFixtures( page, fixture );
	}
} );
