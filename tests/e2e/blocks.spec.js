import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

async function openEditor( page, path ) {
	await page.goto( path );
	await page.waitForFunction(
		() =>
			typeof window.wp?.data
				?.select( 'core/preferences' )
				?.get( 'core/edit-post', 'welcomeGuide' ) === 'boolean'
	);
	const showWelcome = await page.evaluate( () =>
		window.wp.data
			.select( 'core/preferences' )
			.get( 'core/edit-post', 'welcomeGuide' )
	);
	if ( showWelcome ) {
		await page
			.getByRole( 'dialog', { name: /welcome/i } )
			.getByRole( 'button', { name: /close/i } )
			.click();
	}
	await page
		.getByRole( 'button', { name: 'Block Inserter', exact: true } )
		.waitFor();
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
	const username = page.locator( '#user_login' );
	await expect( username ).toBeFocused();
	await username.fill( process.env.WP_USER || 'admin' );
	await page
		.locator( '#user_pass' )
		.fill( process.env.WP_PASSWORD || 'password' );
	await page.locator( '#wp-submit' ).click();
	await expect( page ).toHaveURL( /\/wp-admin\// );
}

async function exerciseLinkPicker( page, label, href ) {
	const linkText = page.getByRole( 'textbox', { name: 'Link text' } );
	const setDestination = page.getByRole( 'button', {
		name: 'Set destination',
	} );
	const editDestination = page.getByRole( 'button', {
		name: 'Edit destination',
	} );
	const destination = page.getByPlaceholder( 'Search or type URL' );
	await linkText.fill( label );
	await page.keyboard.press( 'Tab' );
	await expect( setDestination ).toBeFocused();
	await page.keyboard.press( 'Enter' );
	await expect( destination ).toBeFocused();
	await page.keyboard.press( 'Escape' );
	await expect( destination ).toBeHidden();
	await expect( setDestination ).toBeFocused();

	await page.keyboard.press( 'Enter' );
	await destination.fill( 'mailto:fixture@example.test' );
	await destination.press( 'Enter' );
	await expect(
		page.getByText(
			'Enter a valid web address, site path, or section link.'
		)
	).toBeVisible();
	await expect( setDestination ).toBeFocused();

	await page.keyboard.press( 'Enter' );
	await destination.fill( href );
	await destination.press( 'Enter' );
	await expect( editDestination ).toBeFocused();
	await page.keyboard.press( 'Enter' );
	await page.getByRole( 'button', { name: 'Remove link' } ).press( 'Enter' );
	await expect( setDestination ).toBeFocused();
	await expect( page.locator( '.vz-blocks-link-destination' ) ).toHaveCount(
		0
	);

	await page.keyboard.press( 'Enter' );
	await destination.fill( href );
	await destination.press( 'Enter' );
	await expect( editDestination ).toBeFocused();
}

test( 'native blocks insert, save, reopen, and render on the frontend', async ( {
	page,
	context,
	browser,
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
	const preview = editor.locator( '.vz-grid-preview' );
	const previewTitle = preview.getByRole( 'heading', { level: 3 } ).first();
	await expect( preview.getByRole( 'list' ) ).toBeVisible();
	await expect( previewTitle ).toHaveText( /\S/ );
	await expect( preview.getByRole( 'link' ) ).toHaveCount( 0 );
	await expect( preview.locator( '[href]' ) ).toHaveCount( 0 );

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
		data.dispatch( 'core/block-editor' ).duplicateBlocks(
			[ cta.clientId, card.clientId, grid.clientId ],
			false
		);
		const copied = blockEditor
			.getBlocks()
			.filter(
				( block ) =>
					! [ cta.clientId, card.clientId, grid.clientId ].includes(
						block.clientId
					)
			);
		update( copied[ 0 ].clientId, {
			heading: 'Make a separate choice',
			linkLabel: 'Read the checklist',
			style: undefined,
		} );
		update( copied[ 1 ].clientId, {
			heading: 'Edit a separate card',
			headingLevel: 3,
			tone: 'neutral',
			style: undefined,
		} );
		update( copied[ 2 ].clientId, { postsPerPage: 1, columns: 1 } );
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
	await expect( reloaded.locator( '.vz-cta__heading' ) ).toHaveText( [
		'Make the next step clear',
		'Make a separate choice',
	] );
	await expect(
		reloaded.locator( 'h4.vz-feature-card__heading' )
	).toHaveText( 'Build with native blocks' );
	await expect(
		reloaded.locator( 'h3.vz-feature-card__heading' )
	).toHaveText( 'Edit a separate card' );
	await expect(
		reloaded.locator( '.vz-posts-grid__item' ).first()
	).toBeVisible();
	const blocks = await reopenedPage.evaluate( () =>
		window.wp.data.select( 'core/block-editor' ).getBlocks()
	);
	expect( blocks ).toHaveLength( 6 );
	expect( blocks.every( ( block ) => block.isValid ) ).toBe( true );

	await reopenedPage.screenshot( {
		path: testInfo.outputPath( 'editor.png' ),
	} );
	const publicContext = await browser.newContext( {
		viewport: page.viewportSize(),
	} );
	const frontend = await publicContext.newPage();
	frontend.on( 'pageerror', ( error ) =>
		browserErrors.push( error.message )
	);
	await frontend.goto( saved.link );
	await expect(
		frontend.getByRole( 'link', { name: 'Explore the guide' } )
	).toHaveAttribute( 'href', '#field-guide' );
	await expect(
		frontend.getByRole( 'link', { name: 'Read the checklist' } )
	).toBeVisible();
	await expect(
		frontend.locator( '.wp-block-vz-blocks-call-to-action' ).first()
	).toHaveCSS( 'text-align', 'center' );
	await expect(
		frontend.locator( '.wp-block-vz-blocks-feature-card' ).first()
	).toHaveCSS( 'border-top-left-radius', '24px' );
	await expect(
		frontend.locator( '.vz-posts-grid__item' ).first()
	).toBeVisible();
	await expect( frontend.locator( '.vz-posts-grid time' ) ).toHaveCount( 0 );
	await expect(
		frontend.locator( '.is-columns-2 .vz-posts-grid__item' )
	).toHaveCount( 2 );
	await expect(
		frontend.locator( '.is-columns-1 .vz-posts-grid__item' )
	).toHaveCount( 1 );
	await expect(
		frontend.locator( 'script[src*="custom-gutenberg-blocks/build"]' )
	).toHaveCount( 0 );
	await frontend.screenshot( {
		path: testInfo.outputPath( 'frontend.png' ),
		fullPage: true,
	} );
	const { violations } = await new AxeBuilder( { page: frontend } )
		.include( '.wp-block-vz-blocks-call-to-action' )
		.include( '.wp-block-vz-blocks-feature-card' )
		.include( '.vz-posts-grid' )
		.withTags( [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa' ] )
		.analyze();
	expect( violations ).toEqual( [] );

	const title = 'New grid entry ' + Date.now();
	const newSource = frontend.locator( '.vz-posts-grid' ).getByRole( 'link', {
		name: title,
		exact: true,
	} );
	await expect( newSource ).toHaveCount( 0 );
	const publishedSource = await page.evaluate(
		( postTitle ) =>
			window.wp.apiFetch( {
				path: '/wp/v2/posts',
				method: 'POST',
				data: { title: postTitle, status: 'publish' },
			} ),
		title
	);
	await frontend.reload();
	await expect( newSource ).toHaveCount( 2 );
	await expect( newSource.first() ).toHaveAttribute(
		'href',
		publishedSource.link
	);
	await expect( newSource.last() ).toHaveAttribute(
		'href',
		publishedSource.link
	);
	await newSource.first().focus();
	await expect( newSource.first() ).toBeFocused();
	expect(
		await newSource.first().evaluate( ( link ) => link.tabIndex )
	).toBe( 0 );

	await frontend.setViewportSize( { width: 320, height: 900 } );
	await expect(
		frontend.locator( '.is-columns-2 .vz-posts-grid__items' )
	).toHaveCSS( 'grid-template-columns', /^[\d.]+px$/ );
	expect(
		await frontend.evaluate(
			() =>
				document.documentElement.scrollWidth <=
				document.documentElement.clientWidth
		)
	).toBe( true );
	expect( browserErrors ).toEqual( [] );
	await publicContext.close();
} );

test( 'native link and Media Library controls retain their values', async ( {
	page,
} ) => {
	const aliasWarnings = [];
	page.on( 'console', ( message ) => {
		if (
			message
				.text()
				.includes( 'wp.blockEditor.__experimentalLinkControl' )
		) {
			aliasWarnings.push( message.text() );
		}
	} );
	await login( page );
	await openEditor( page, '/wp-admin/post-new.php' );
	const [ media, replacement ] = await page.evaluate( async () => {
		const png =
			'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6VEAAAAASUVORK5CYII=';
		const image = await ( await fetch( png ) ).blob();
		const upload = ( filename, alt ) => {
			const form = new FormData();
			form.append( 'file', image, filename + '.png' );
			form.append( 'alt_text', alt );
			return window.wp.apiFetch( {
				path: '/wp/v2/media',
				method: 'POST',
				body: form,
			} );
		};
		return Promise.all( [
			upload( 'vz-feature-fixture', 'Sample fixture' ),
			upload( 'vz-feature-replacement', 'Replacement fixture' ),
		] );
	} );

	await insertBlock( page, 'Call to Action' );
	const editor = await editorCanvas( page );
	await editor.locator( '.vz-cta__heading' ).fill( 'Sample call to action' );
	await exerciseLinkPicker( page, 'Read the guide', '#overview' );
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
	const alt = page.getByRole( 'textbox', { name: 'Alternative text' } );
	await alt.fill( 'Updated image description' );
	await expect(
		editor.getByRole( 'img', { name: 'Updated image description' } )
	).toBeVisible();
	await page.keyboard.press( 'Tab' );
	await expect(
		page.getByRole( 'button', { name: 'Replace image' } )
	).toBeFocused();
	await page.keyboard.press( 'Enter' );
	await library.getByRole( 'tab', { name: 'Media Library' } ).click();
	await library
		.locator( '[data-id="' + replacement.id + '"].attachment' )
		.click();
	await library
		.getByRole( 'button', { name: 'Select', exact: true } )
		.click();
	await expect(
		editor.getByRole( 'img', { name: 'Replacement fixture' } )
	).toBeVisible();
	await alt.fill( '' );
	await expect( editor.locator( '.vz-feature-card__image' ) ).toHaveAttribute(
		'alt',
		''
	);
	await exerciseLinkPicker( page, 'Read the feature', '#feature' );
	// Twenty Twenty-One leaves the native border-radius controls disabled.
	const testRadiusControl = process.env.WP_CLASSIC_THEME !== 'true';
	if ( testRadiusControl ) {
		await page.getByRole( 'tab', { name: 'Styles', exact: true } ).click();
		await page.getByRole( 'button', { name: 'Border options' } ).click();
		const borderMenu = page.getByRole( 'menu', { name: 'Border options' } );
		await borderMenu
			.getByRole( 'menuitemcheckbox', { name: 'Show Radius' } )
			.click();
		await page.keyboard.press( 'Escape' );
		const radius = page.getByRole( 'spinbutton', {
			name: 'Border radius',
		} );
		await radius.fill( '24' );
		await radius.press( 'Tab' );
		await expect(
			editor.locator( '.wp-block-vz-blocks-feature-card' )
		).toHaveCSS( 'border-top-left-radius', '24px' );
	}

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
	await expect( reopened.locator( '.vz-feature-card__link' ) ).toHaveText(
		'Read the feature'
	);
	if ( testRadiusControl ) {
		await expect(
			reopened.locator( '.wp-block-vz-blocks-feature-card' )
		).toHaveCSS( 'border-top-left-radius', '24px' );
	}
	expect(
		await page.evaluate( () =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.map( ( block ) => block.attributes.linkUrl )
		)
	).toEqual( [ '#overview', '#feature' ] );
	expect( aliasWarnings ).toEqual( [] );
	await expect(
		reopened.locator( '.vz-feature-card__image' )
	).toHaveAttribute( 'src', replacement.source_url );
	await expect(
		reopened.locator( '.vz-feature-card__image' )
	).toHaveAttribute( 'alt', '' );
	expect(
		await page.evaluate( () =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.every( ( block ) => block.isValid )
		)
	).toBe( true );
} );

test( 'grid preview announces loading, empty, and error states through WordPress', async ( {
	page,
} ) => {
	await login( page );
	await openEditor( page, '/wp-admin/post-new.php' );
	let respond;
	const loading = new Promise( ( resolve ) => {
		respond = resolve;
	} );
	let failing = false;
	await page.route(
		( url ) =>
			( url.searchParams.get( 'rest_route' ) || url.pathname ).includes(
				'/block-renderer/vz-blocks/dynamic-posts-grid'
			),
		async ( route ) => {
			await loading;
			if ( failing ) {
				await route.fulfill( {
					status: 500,
					json: {
						code: 'qa_preview_error',
						message: 'QA preview error',
					},
				} );
			} else {
				await route.fulfill( { json: { rendered: '' } } );
			}
		}
	);
	try {
		await page.evaluate( () => {
			const { blocks, data } = window.wp;
			data.dispatch( 'core/block-editor' ).insertBlock(
				blocks.createBlock( 'vz-blocks/dynamic-posts-grid' )
			);
		} );
		const announcements = page.locator( '#a11y-speak-polite' );
		await expect( announcements ).toContainText( 'Loading preview' );
		respond();
		await expect( announcements ).toContainText(
			'No published posts match this source.'
		);
		failing = true;
		await page
			.getByRole( 'checkbox', { name: 'Show publication dates' } )
			.uncheck();
		await expect( announcements ).toContainText( 'Preview unavailable.' );
	} finally {
		respond();
	}
} );

test( 'grid preview keeps the final settings when an earlier render is delayed', async ( {
	page,
	context,
} ) => {
	await login( page );
	await openEditor( page, '/wp-admin/post-new.php' );
	await insertBlock( page, 'Dynamic Posts Grid' );
	const editor = await editorCanvas( page );
	const preview = editor.locator( '.vz-grid-preview' );
	await expect(
		preview.getByRole( 'heading', { level: 3 } ).first()
	).toBeVisible();

	const renderer = ( url ) =>
		( url.searchParams.get( 'rest_route' ) || url.pathname ).includes(
			'/block-renderer/vz-blocks/dynamic-posts-grid'
		);
	let releaseEarlier;
	const earlier = new Promise( ( resolve ) => {
		releaseEarlier = resolve;
	} );
	await page.route(
		( url ) =>
			renderer( url ) &&
			url.searchParams.get( 'attributes[headingLevel]' ) === '4',
		async ( route ) => {
			const response = await route.fetch();
			await earlier;
			await route.fulfill( { response } );
		}
	);
	const wasRequested = page.waitForRequest(
		( request ) => {
			const url = new URL( request.url() );
			return (
				renderer( url ) &&
				url.searchParams.get( 'attributes[headingLevel]' ) === '4'
			);
		},
		{ timeout: 10_000 }
	);
	const level = page.getByLabel( 'Card heading level' );
	try {
		await level.selectOption( '4' );
		await wasRequested;
		await level.selectOption( '5' );
		await expect(
			preview.getByRole( 'heading', { level: 5 } ).first()
		).toBeVisible();
	} finally {
		releaseEarlier();
		await page.unrouteAll( { behavior: 'wait' } );
	}
	const heading = preview.getByRole( 'heading', { level: 5 } ).first();
	await expect( heading ).toBeVisible();
	await expect(
		preview.locator( '.vz-posts-grid__heading:is(h3, h4)' )
	).toHaveCount( 0 );

	// Keep pointer checks on the unsaved fixture. Native middle-button
	// behavior can change the editor selection on some platforms.
	const title = heading.locator( 'span, a' ).first();
	await title.click();
	await page.keyboard.press( 'Tab' );
	await expect( preview.locator( ':focus' ) ).toHaveCount( 0 );
	const editorUrl = page.url();
	const newTab = context
		.waitForEvent( 'page', { timeout: 1000 } )
		.catch( () => null );
	await title.click( { button: 'middle' } );
	expect( await newTab ).toBeNull();
	await expect( page ).toHaveURL( editorUrl );
} );
