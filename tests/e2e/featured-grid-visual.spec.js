import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const block = '.wp-block-vz-blocks-featured-content-grid.vz-featured-grid';
const cases = [
	{ key: 'featured-3', count: 3 },
	{ key: 'featured-5', count: 5 },
	{ key: 'featured-7', count: 7 },
	{ key: 'featured-1', term: 1, count: 7 },
	{ key: 'featured-2', term: 2, count: 7 },
	{ key: 'featured-4', term: 4, count: 7 },
	{ key: 'featured-0', term: 0, count: 3 },
	{ key: 'grid-3', layout: 'grid', count: 3, preset: 'compact' },
	{ key: 'grid-5', layout: 'grid', count: 5 },
	{ key: 'grid-7', layout: 'grid', count: 7 },
	{ key: 'grid-1', layout: 'grid', term: 1, count: 7, preset: 'compact' },
];

test( 'featured grid visual layout follows the measured container and keeps navigation accessible', async ( {
	page,
	browser,
	browserName,
}, testInfo ) => {
	await page.goto( '/wp-login.php' );
	const username = page.locator( '#user_login' );
	await expect( username ).toBeFocused();
	await username.fill( process.env.WP_USER || 'admin' );
	await page
		.locator( '#user_pass' )
		.fill( process.env.WP_PASSWORD || 'password' );
	await page.locator( '#wp-submit' ).click();
	await expect( page ).toHaveURL( /\/wp-admin\// );
	await page.goto( '/wp-admin/post-new.php' );
	await page.waitForFunction(
		() => typeof window.wp?.apiFetch === 'function'
	);

	const fixture = await page.evaluate( async ( options ) => {
		const { apiFetch } = window.wp;
		const unique = Date.now();
		const create = ( endpoint, data ) =>
			apiFetch( { path: '/wp/v2/' + endpoint, method: 'POST', data } );
		const image = document.createElement( 'canvas' );
		image.width = 480;
		image.height = 270;
		const drawing = image.getContext( '2d' );
		drawing.fillStyle = '#246b57';
		drawing.fillRect( 0, 0, image.width, image.height );
		const imageFile = await new Promise( ( resolve ) =>
			image.toBlob( resolve )
		);
		const form = new FormData();
		form.append( 'file', imageFile, 'visual-fixture-' + unique + '.png' );
		form.append( 'alt_text', 'Editorial fixture image' );
		const media = await apiFetch( {
			path: '/wp/v2/media',
			method: 'POST',
			body: form,
		} );
		const terms = new Map();
		for ( const size of [ 0, 1, 2, 4, 7 ] ) {
			const term = await create( 'categories', {
				name: 'Visual fixture ' + unique + ' ' + size,
			} );
			terms.set( size, term.id );
		}
		const posts = [];
		for ( let index = 1; index <= 7; index++ ) {
			const categories = [ 1, 2, 4, 7 ]
				.filter( ( size ) => index <= size )
				.map( ( size ) => terms.get( size ) );
			const post = await create( 'posts', {
				title:
					index === 1
						? 'Long unbroken ' + 'Strategy'.repeat( 25 )
						: 'Visual Article ' + index,
				content:
					index === 6
						? '<!-- wp:paragraph --><p>Useful original stored prose for the fallback.</p><!-- /wp:paragraph -->'
						: '<!-- wp:image /-->',
				excerpt:
					index % 2
						? 'An authored planning summary with a clear next step.'
						: '',
				status: 'publish',
				date: '2025-02-0' + index + 'T12:00:00',
				categories,
				featured_media: index >= 5 ? media.id : 0,
			} );
			posts.push( post.id );
		}
		const markup = options
			.map( ( { key, term, count, layout, preset } ) => {
				const attributes = {
					categoryId: terms.get( term ?? 7 ),
					postsPerPage: count,
					sectionHeading: key,
					layout: layout || 'featured',
					cardDetails: preset || 'detailed',
				};
				return (
					'<!-- wp:group {"className":"stage-5d-sizing ' +
					key +
					'","layout":{"type":"default"}} -->' +
					'<div class="wp-block-group stage-5d-sizing ' +
					key +
					'"><!-- wp:vz-blocks/featured-content-grid ' +
					JSON.stringify( attributes ) +
					' /--></div><!-- /wp:group -->'
				);
			} )
			.join( '\n\n' );
		const host = await create( 'pages', {
			title: 'Featured grid visual fixture',
			content: markup,
			status: 'publish',
		} );
		return {
			host: host.id,
			link: host.link,
			posts,
			categories: [ ...terms.values() ],
			media: media.id,
		};
	}, cases );

	const publicContext = await browser.newContext( {
		viewport: { width: 1440, height: 1000 },
	} );
	try {
		const frontend = await publicContext.newPage();
		await frontend.goto( fixture.link );
		await expect( frontend.locator( block ) ).toHaveCount( 10 );
		await expect( frontend.locator( '.featured-0 ' + block ) ).toHaveCount(
			0
		);
		const widthFixture = await frontend.addStyleTag( {
			content: `
			.stage-5d-sizing {
				inline-size: var(--stage-5d-width, 100%) !important;
				max-inline-size: none !important;
				margin-inline: 0 !important;
				position: relative;
				inset-inline-start: 50%;
				transform: translateX(-50%);
			}
			.stage-5d-sizing > .wp-block-group__inner-container,
			.stage-5d-sizing .vz-featured-grid {
				inline-size: 100% !important;
				max-inline-size: none !important;
				margin-inline: 0 !important;
			}
		`,
		} );

		for ( const width of [ 599, 600, 899, 900, 1040, 1160 ] ) {
			await frontend.evaluate( ( size ) => {
				document.documentElement.style.setProperty(
					'--stage-5d-width',
					size + 'px'
				);
			}, width );
			const measurements = await frontend
				.locator( '.stage-5d-sizing ' + block )
				.evaluateAll( ( elements ) =>
					elements.map( ( element ) => {
						const cards = [
							...element.querySelectorAll( 'article' ),
						];
						const primary = element.querySelector(
							'.vz-featured-grid__primary'
						);
						const isUniform =
							element.classList.contains( 'is-layout-grid' );
						const list = isUniform
							? element.querySelector(
									'.vz-featured-grid__cards'
								)
							: primary;
						const tracks = window
							.getComputedStyle( list )
							.gridTemplateColumns.split( ' ' )
							.map( parseFloat );
						const box = ( node ) => {
							const bounds = node.getBoundingClientRect();
							return {
								x: bounds.x,
								y: bounds.y,
								right: bounds.right,
								bottom: bounds.bottom,
								width: bounds.width,
							};
						};
						return {
							key: element.querySelector( 'header h2' )
								.textContent,
							width: box( element ).width,
							tracks,
							cards: cards.map( box ),
							featured: cards.filter( ( card ) =>
								card.classList.contains( 'is-featured' )
							).length,
							overflow: cards.some(
								( card ) =>
									card.scrollWidth > card.clientWidth + 1
							),
							secondary:
								primary?.nextElementSibling?.querySelectorAll(
									'article'
								).length || 0,
							images: cards.flatMap( ( card ) => {
								const image = card.querySelector( 'img' );
								if ( ! image ) {
									return [];
								}
								const imageBounds =
									image.getBoundingClientRect();
								const metadata = card.querySelector(
									'.vz-featured-grid__meta'
								);
								const body = card.querySelector(
									'.vz-featured-grid__body'
								);
								const style = window.getComputedStyle( card );
								const photoStyle =
									window.getComputedStyle( image );
								return [
									{
										horizontal:
											card.parentElement === primary &&
											! card.classList.contains(
												'is-featured'
											),
										height: imageBounds.height,
										aspectRatio: photoStyle.aspectRatio,
										objectFit: photoStyle.objectFit,
										alignment:
											metadata.getBoundingClientRect()
												.top - imageBounds.top,
										gap:
											body.getBoundingClientRect().left -
											imageBounds.right,
										padding: parseFloat( style.paddingTop ),
										radius: parseFloat(
											window.getComputedStyle( image )
												.borderTopLeftRadius
										),
										width: imageBounds.width,
										textWidth: box( body ).width,
									},
								];
							} ),
						};
					} )
				);
			for ( const entry of measurements ) {
				const definition = cases.find(
					( item ) => item.key === entry.key
				);
				const articleCount = definition.term ?? definition.count;
				const isUniform = definition.layout === 'grid';
				expect( entry.width ).toBeCloseTo( width, 0 );
				const wideTracks = isUniform && width >= 900 ? 3 : 2;
				expect( entry.tracks ).toHaveLength(
					width < 600 ? 1 : wideTracks
				);
				expect( entry.cards ).toHaveLength( articleCount );
				expect( entry.featured ).toBe( isUniform ? 0 : 1 );
				expect( entry.secondary ).toBe(
					isUniform ? 0 : Math.max( 0, articleCount - 3 )
				);
				expect( entry.overflow ).toBe( false );
				expect( entry.images ).toHaveLength(
					Math.min(
						articleCount,
						Math.max( 0, ( definition.term ?? 7 ) - 4 )
					)
				);
				for ( const photo of entry.images ) {
					const horizontal = width >= 900 && photo.horizontal;
					const ratio = horizontal ? 4 / 3 : 16 / 9;
					expect( photo.aspectRatio ).toBe(
						horizontal ? '4 / 3' : '16 / 9'
					);
					expect( photo.objectFit ).toBe( 'cover' );
					// Engines round each dimension of the replaced image independently.
					expect(
						Math.abs( photo.height - photo.width / ratio )
					).toBeLessThanOrEqual( 1.5 );
					if ( horizontal ) {
						expect( photo.alignment ).toBeCloseTo( 0, 0 );
						expect( photo.gap ).toBeCloseTo( 16, 0 );
						expect( photo.padding ).toBe( 24 );
						expect( photo.radius ).toBe( 8 );
						expect( photo.textWidth ).toBeGreaterThanOrEqual( 175 );
						const share =
							photo.width /
							( photo.width + photo.textWidth + photo.gap );
						expect( share ).toBeGreaterThan( 0.349 );
						expect( share ).toBeLessThan( 0.381 );
					}
				}
				for ( const [ index, card ] of entry.cards.entries() ) {
					for ( const other of entry.cards.slice( index + 1 ) ) {
						expect(
							card.right <= other.x + 1 ||
								other.right <= card.x + 1 ||
								card.bottom <= other.y + 1 ||
								other.bottom <= card.y + 1
						).toBe( true );
					}
				}
				if ( ! isUniform && articleCount === 1 ) {
					expect( entry.cards[ 0 ].width ).toBeCloseTo( width, 0 );
				}
				if ( ! isUniform && articleCount >= 2 && width >= 900 ) {
					expect(
						entry.tracks[ 0 ] /
							( entry.tracks[ 0 ] + entry.tracks[ 1 ] )
					).toBeCloseTo( 0.6, 2 );
					expect( entry.cards[ 1 ].x ).toBeGreaterThan(
						entry.cards[ 0 ].x
					);
				}
				if ( isUniform && width >= 900 ) {
					expect( entry.cards[ 0 ].width ).toBeCloseTo(
						entry.tracks[ 0 ],
						0
					);
					if ( articleCount === 7 ) {
						expect( entry.cards[ 6 ].x ).toBeCloseTo(
							entry.cards[ 0 ].x,
							0
						);
					}
				}
			}
		}
		const scan = async ( targets, name ) => {
			const builder = new AxeBuilder( { page: frontend } );
			for ( const target of targets ) {
				builder.include( target );
			}
			const { violations } = await builder.analyze();
			await testInfo.attach( name, {
				body: JSON.stringify( violations ),
				contentType: 'application/json',
			} );
			expect( violations ).toEqual( [] );
		};
		await scan(
			[ '.featured-3 ' + block, '.grid-3 ' + block, '.grid-5 ' + block ],
			'desktop-axe'
		);

		await widthFixture.evaluate( ( element ) => element.remove() );
		await frontend.setViewportSize( { width: 320, height: 900 } );
		await frontend.evaluate( () =>
			document.documentElement.style.removeProperty( '--stage-5d-width' )
		);
		const mobile = await frontend
			.locator( '.featured-3 ' + block )
			.evaluate( ( element ) => ( {
				viewport: document.documentElement.clientWidth,
				page: document.documentElement.scrollWidth,
				container: element.getBoundingClientRect().width,
				tracks: window
					.getComputedStyle(
						element.querySelector( '.vz-featured-grid__primary' )
					)
					.gridTemplateColumns.split( ' ' ).length,
			} ) );
		expect( mobile.viewport ).toBe( 320 );
		expect( mobile.page ).toBe( 320 );
		expect( mobile.container ).toBeGreaterThan( 160 );
		expect( mobile.container ).toBeLessThanOrEqual( 320 );
		expect( mobile.tracks ).toBe( 1 );
		await scan(
			[ '.featured-3 ' + block, '.grid-3 ' + block ],
			'mobile-axe'
		);
		await expect(
			frontend.locator( '.featured-7 ' + block ).getByRole( 'heading', {
				name: /^Long unbroken Strategy/,
			} )
		).toBeVisible();

		const detailed = frontend.locator( '.featured-3 ' + block );
		const compact = frontend.locator( '.grid-3 ' + block );
		await expect(
			detailed.getByText(
				'Useful original stored prose for the fallback.'
			)
		).toHaveCount( 1 );
		await expect(
			detailed.locator( '.vz-featured-grid__excerpt' )
		).toHaveCount( 3 );
		await expect(
			compact.locator( 'time, .vz-featured-grid__excerpt' )
		).toHaveCount( 0 );
		await expect(
			compact
				.locator( 'article' )
				.getByRole( 'link', { name: /^Read article:/ } )
		).toHaveCount( 3 );
		await expect( detailed.locator( 'article a' ) ).toHaveCount( 3 );
		const articleLinks = detailed.getByRole( 'link', {
			name: /^Read article:/,
		} );
		expect(
			await articleLinks.evaluateAll( ( links ) =>
				links.map( ( link ) => link.tabIndex )
			)
		).toEqual( [ 0, 0, 0 ] );
		if ( browserName === 'webkit' && process.platform === 'win32' ) {
			// Confirmed on plain native anchors in this engine and OS combination.
			testInfo.annotations.push( {
				type: 'coverage limitation',
				description:
					'Windows Playwright WebKit skips native links with Tab and Alt+Tab. Sequential link focus is covered in Chromium and Firefox.',
			} );
			await articleLinks.nth( 1 ).focus();
			await expect( articleLinks.nth( 1 ) ).toBeFocused();
		} else {
			await articleLinks.nth( 0 ).focus();
			await frontend.keyboard.press(
				browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
			);
			await expect( articleLinks.nth( 1 ) ).toBeFocused();
			expect(
				await articleLinks
					.nth( 1 )
					.evaluate(
						( link ) => window.getComputedStyle( link ).outlineStyle
					)
			).toBe( 'solid' );
		}
		const spacing = await frontend.addStyleTag( {
			content: `
			html { font-size: 125% !important; }
			.vz-featured-grid * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
			.vz-featured-grid p { margin-block-end: 2em !important; }
		`,
		} );
		await expect( articleLinks ).toHaveCount( 3 );
		expect(
			await detailed.evaluate( ( el ) => {
				return (
					el.scrollWidth <= el.clientWidth + 1 &&
					[ ...el.querySelectorAll( 'article' ) ].every( ( card ) => {
						return (
							card.scrollWidth <= card.clientWidth + 1 &&
							[ ...card.querySelectorAll( 'p, h3, a' ) ].every(
								( text ) =>
									text.scrollHeight <= text.clientHeight + 1
							)
						);
					} )
				);
			} )
		).toBe( true );
		await spacing.evaluate( ( style ) => style.remove() );
		await frontend.emulateMedia( {
			reducedMotion: 'reduce',
			forcedColors: 'active',
		} );
		await articleLinks.first().focus();
		await expect( articleLinks.first() ).toBeFocused();
		expect(
			await articleLinks
				.first()
				.evaluate(
					( link ) => window.getComputedStyle( link ).outlineStyle
				)
		).toBe( 'solid' );
		await testInfo.attach( 'mobile-widths', {
			body: JSON.stringify( mobile ),
			contentType: 'application/json',
		} );

		await page.goto(
			'/wp-admin/post.php?post=' + fixture.host + '&action=edit'
		);
		await page
			.locator( 'iframe[name="editor-canvas"], .editor-styles-wrapper' )
			.first()
			.waitFor();
		const iframe = page.locator( 'iframe[name="editor-canvas"]' );
		if ( process.env.WP_CLASSIC_THEME !== 'true' ) {
			await expect( iframe ).toHaveCount( 1 );
		}
		const editor = ( await iframe.count() )
			? page.frameLocator( 'iframe[name="editor-canvas"]' )
			: page;
		const preview = editor.locator(
			'.featured-3 .vz-featured-grid-editor-preview'
		);
		await expect( preview.locator( 'article' ) ).toHaveCount( 3 );
		await expect( preview.locator( 'article a' ) ).toHaveCount( 0 );
		await expect(
			preview.locator( 'article span.vz-featured-grid__link' )
		).toHaveCount( 3 );
		const editorTarget = '.featured-3 .vz-featured-grid-editor-preview';
		const { violations: previewViolations } = await new AxeBuilder( {
			page,
		} )
			.include(
				( await iframe.count() )
					? [ 'iframe[name="editor-canvas"]', editorTarget ]
					: editorTarget
			)
			.analyze();
		await testInfo.attach( 'editor-axe', {
			body: JSON.stringify( previewViolations ),
			contentType: 'application/json',
		} );
		expect( previewViolations ).toEqual( [] );
		await expect(
			editor
				.locator( '.featured-3' )
				.getByRole( 'textbox', { name: 'Section heading' } )
		).toHaveValue( 'featured-3' );
		expect(
			await preview
				.locator( block )
				.evaluate(
					( element ) =>
						window.getComputedStyle( element ).containerName
				)
		).toBe( 'vz-featured-grid' );
	} finally {
		await publicContext.close();
		await page.evaluate( async ( records ) => {
			const remove = ( path ) =>
				window.wp.apiFetch( {
					path: '/wp/v2/' + path + '?force=true',
					method: 'DELETE',
				} );
			await Promise.all( [
				remove( 'pages/' + records.host ),
				...records.posts.map( ( id ) => remove( 'posts/' + id ) ),
			] );
			await remove( 'media/' + records.media );
			await Promise.all(
				records.categories.map( ( id ) => remove( 'categories/' + id ) )
			);
		}, fixture );
	}
} );
