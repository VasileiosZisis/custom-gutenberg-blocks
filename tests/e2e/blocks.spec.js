import { expect, test } from '@playwright/test';

async function openEditor( page, path ) {
	await page.goto( path );
	const welcome = page.getByRole( 'dialog', { name: /welcome/i } );
	if ( await welcome.isVisible() ) {
		await welcome.getByRole( 'button', { name: /close/i } ).click();
	}
	await page.waitForFunction( () =>
		window.wp?.data?.select( 'core/block-editor' )?.getBlockOrder()
	);
}

async function editorCanvas( page ) {
	await page
		.locator( 'iframe[name="editor-canvas"], .editor-styles-wrapper' )
		.first()
		.waitFor();
	if ( await page.locator( 'iframe[name="editor-canvas"]' ).count() ) {
		return page.frameLocator( 'iframe[name="editor-canvas"]' );
	}
	return page;
}

async function insertBlock( page, name ) {
	const inserter = page.getByRole( 'button', {
		name: 'Block Inserter',
		exact: true,
	} );
	await inserter.click();
	await page.getByRole( 'searchbox', { name: 'Search' } ).fill( name );
	await page
		.getByRole( 'listbox', { name: 'Blocks', exact: true } )
		.getByRole( 'option', { name } )
		.click();
	if ( ( await inserter.getAttribute( 'aria-expanded' ) ) === 'true' ) {
		await inserter.click();
	}
}

async function login( page ) {
	await page.goto( '/wp-login.php' );
	await page.locator( '#user_login' ).fill( process.env.WP_USER || 'admin' );
	await page
		.locator( '#user_pass' )
		.fill( process.env.WP_PASSWORD || 'password' );
	await page.locator( '#wp-submit' ).click();
	await expect( page ).toHaveURL( /\/wp-admin\// );
}

test( 'native blocks insert, save, reopen, and render on the frontend', async ( {
	page,
	context,
}, testInfo ) => {
	const browserErrors = [];
	page.on( 'pageerror', ( error ) => browserErrors.push( error.message ) );

	await login( page );
	await openEditor( page, '/wp-admin/post-new.php' );

	await insertBlock( page, 'Call to Action' );
	const editor = await editorCanvas( page );
	await editor
		.locator( '.vz-cta__heading' )
		.fill( 'Make the next step clear' );
	await editor
		.locator( '.vz-cta__body' )
		.fill(
			'A practical field guide for creating useful, accessible WordPress pages.'
		);

	await insertBlock( page, 'Feature Card' );
	await editor
		.locator( '.vz-feature-card__heading' )
		.fill( 'Build with native blocks' );
	await editor
		.locator( '.vz-feature-card__body' )
		.fill(
			'Reusable layouts make it easier to tell a consistent story across the site.'
		);

	await insertBlock( page, 'Dynamic Posts Grid' );
	await expect(
		editor.locator( '.vz-posts-grid__item' ).first()
	).toBeVisible();

	const source = page.getByLabel( 'Content source' );
	await page.evaluate( () => {
		const { data } = window.wp;
		const grid = data.select( 'core/block-editor' ).getSelectedBlock();
		data.dispatch( 'core/block-editor' ).updateBlockAttributes(
			grid.clientId,
			{ postType: 'vz_removed_source' }
		);
	} );
	await expect( source ).toHaveValue( 'vz_removed_source' );
	await expect(
		editor.getByText( 'This content source is unavailable.', {
			exact: false,
		} )
	).toBeVisible();
	await source.selectOption( 'post' );
	await page
		.getByRole( 'checkbox', { name: 'Show publication dates' } )
		.uncheck();
	await expect(
		editor.locator( '.vz-posts-grid__item' ).first()
	).toBeVisible();
	await expect( editor.locator( '.vz-posts-grid time' ) ).toHaveCount( 0 );

	const saved = await page.evaluate( async () => {
		const { data } = window.wp;
		const blockEditor = data.select( 'core/block-editor' );
		const update =
			data.dispatch( 'core/block-editor' ).updateBlockAttributes;
		const cta = blockEditor
			.getBlocks()
			.find( ( block ) => block.name === 'vz-blocks/call-to-action' );
		const card = blockEditor
			.getBlocks()
			.find( ( block ) => block.name === 'vz-blocks/feature-card' );
		const grid = blockEditor
			.getBlocks()
			.find( ( block ) => block.name === 'vz-blocks/dynamic-posts-grid' );

		update( cta.clientId, {
			linkLabel: 'Explore the guide',
			linkUrl: '#field-guide',
			textAlignment: 'center',
			style: { color: { background: '#132d48', text: '#ffffff' } },
		} );
		update( card.clientId, {
			headingLevel: 4,
			imagePosition: 'start',
			tone: 'accent',
			style: {
				color: { background: '#eef7f7' },
				border: { radius: '24px' },
			},
		} );
		update( grid.clientId, {
			postsPerPage: 2,
			columns: 2,
			showImage: false,
			showDate: false,
		} );
		await data.dispatch( 'core/editor' ).editPost( {
			status: 'publish',
			title: 'Field guide to native blocks',
		} );
		await data.dispatch( 'core/editor' ).savePost();
		const current = data.select( 'core/editor' ).getCurrentPost();
		return { id: current.id, link: current.link, status: current.status };
	} );

	expect( saved.status ).toBe( 'publish' );
	const reopenedPage = await context.newPage();
	reopenedPage.on( 'pageerror', ( error ) =>
		browserErrors.push( error.message )
	);
	await openEditor(
		reopenedPage,
		'/wp-admin/post.php?post=' + saved.id + '&action=edit'
	);
	const reloaded = await editorCanvas( reopenedPage );
	await expect( reloaded.locator( '.vz-cta__heading' ) ).toHaveText(
		'Make the next step clear'
	);
	await expect(
		reloaded.locator( 'h4.vz-feature-card__heading' )
	).toHaveText( 'Build with native blocks' );
	await expect(
		reloaded.locator( '.vz-posts-grid__item' ).first()
	).toBeVisible();
	const blocks = await reopenedPage.evaluate( () =>
		window.wp.data.select( 'core/block-editor' ).getBlocks()
	);
	expect( blocks ).toHaveLength( 3 );
	expect( blocks.every( ( block ) => block.isValid ) ).toBe( true );

	await reopenedPage.screenshot( {
		path: testInfo.outputPath( 'editor.png' ),
	} );
	const frontend = await context.newPage();
	frontend.on( 'pageerror', ( error ) =>
		browserErrors.push( error.message )
	);
	await frontend.goto( saved.link );
	await expect(
		frontend.getByRole( 'link', { name: 'Explore the guide' } )
	).toHaveAttribute( 'href', '#field-guide' );
	await expect(
		frontend.locator( '.wp-block-vz-blocks-call-to-action' )
	).toHaveCSS( 'text-align', 'center' );
	await expect(
		frontend.locator( '.wp-block-vz-blocks-feature-card' )
	).toHaveCSS( 'border-top-left-radius', '24px' );
	await expect(
		frontend.locator( '.vz-posts-grid__item' ).first()
	).toBeVisible();
	await expect( frontend.locator( '.vz-posts-grid time' ) ).toHaveCount( 0 );
	await expect(
		frontend.locator( 'script[src*="custom-gutenberg-blocks/build"]' )
	).toHaveCount( 0 );
	await frontend.screenshot( {
		path: testInfo.outputPath( 'frontend.png' ),
		fullPage: true,
	} );
	expect( browserErrors ).toEqual( [] );
} );

test( 'native link and Media Library controls retain their values', async ( {
	page,
} ) => {
	await login( page );
	await openEditor( page, '/wp-admin/post-new.php' );
	const media = await page.evaluate( async () => {
		const png =
			'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6VEAAAAASUVORK5CYII=';
		const form = new FormData();
		form.append(
			'file',
			await ( await fetch( png ) ).blob(),
			'vz-feature-fixture.png'
		);
		form.append( 'alt_text', 'Sample fixture' );
		return window.wp.apiFetch( {
			path: '/wp/v2/media',
			method: 'POST',
			body: form,
		} );
	} );

	await insertBlock( page, 'Call to Action' );
	const editor = await editorCanvas( page );
	await editor.locator( '.vz-cta__heading' ).fill( 'Sample call to action' );
	await page
		.getByRole( 'textbox', { name: 'Link text' } )
		.fill( 'Read the guide' );
	await page.getByRole( 'button', { name: 'Set destination' } ).click();
	const destination = page.getByPlaceholder( 'Search or type URL' );
	await destination.fill( '#overview' );
	await destination.press( 'Enter' );
	await expect( editor.locator( '.vz-cta__link' ) ).toHaveText(
		'Read the guide'
	);

	await insertBlock( page, 'Feature Card' );
	await editor
		.locator( '.vz-feature-card__heading' )
		.fill( 'Illustrated feature' );
	await editor
		.getByRole( 'button', { name: 'Add image', exact: true } )
		.click();
	const library = page.locator( '.media-modal' );
	await library.getByRole( 'tab', { name: 'Media Library' } ).click();
	await library.locator( '[data-id="' + media.id + '"].attachment' ).click();
	await library
		.getByRole( 'button', { name: 'Select', exact: true } )
		.click();
	await expect( editor.locator( '.vz-feature-card__image' ) ).toHaveAttribute(
		'alt',
		'Sample fixture'
	);
	await page
		.getByRole( 'textbox', { name: 'Alternative text' } )
		.fill( 'Updated image description' );

	const id = await page.evaluate( async () => {
		const { data } = window.wp;
		await data
			.dispatch( 'core/editor' )
			.editPost( { title: 'Link and media controls' } );
		await data.dispatch( 'core/editor' ).savePost();
		return data.select( 'core/editor' ).getCurrentPostId();
	} );
	await openEditor( page, '/wp-admin/post.php?post=' + id + '&action=edit' );
	const reopened = await editorCanvas( page );
	await expect( reopened.locator( '.vz-cta__link' ) ).toHaveText(
		'Read the guide'
	);
	await expect(
		reopened.locator( '.vz-feature-card__image' )
	).toHaveAttribute( 'alt', 'Updated image description' );
	expect(
		await page.evaluate( () =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.every( ( block ) => block.isValid )
		)
	).toBe( true );
} );
