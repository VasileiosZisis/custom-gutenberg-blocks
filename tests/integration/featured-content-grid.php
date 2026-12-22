<?php
/**
 * Featured Content Grid integration coverage for a disposable WordPress site.
 *
 * @package VZ_Blocks
 */

defined( 'WP_CLI' ) && WP_CLI || exit;

require_once ABSPATH . 'wp-admin/includes/user.php';

( static function (): void {
	$assertions = 0;
	$assert     = static function ( bool $condition, string $message ) use ( &$assertions ): void {
		if ( ! $condition ) {
			throw new RuntimeException( $message );
		}
		++$assertions;
	};

	$block_name = 'vz-blocks/featured-content-grid';
	$registry   = WP_Block_Type_Registry::get_instance();

	foreach ( array( 'call-to-action', 'feature-card', 'dynamic-posts-grid', 'featured-content-grid' ) as $slug ) {
		$assert( $registry->is_registered( 'vz-blocks/' . $slug ), 'Missing registered block: ' . $slug );
	}

	$block = $registry->get_registered( $block_name );
	$assert( 3 === $block->api_version && $block->is_dynamic() && false === $block->supports['html'], 'Unexpected block registration metadata.' );
	$editor_script = wp_scripts()->registered[ $block->editor_script_handles[0] ] ?? null;
	$assert( 'custom-gutenberg-blocks' === ( $editor_script->textdomain ?? null ) && empty( $block->view_script_handles ), 'Editor translations are missing or frontend JavaScript registered.' );
	$schema = array(
		'sectionHeading'     => array( 'string', 'Latest insights' ),
		'sectionDescription' => array( 'string', '' ),
		'categoryId'         => array( 'integer', 0 ),
		'postsPerPage'       => array( 'integer', 3 ),
		'order'              => array( 'string', 'desc' ),
		'featuredMode'       => array( 'string', 'auto' ),
		'featuredPostId'     => array( 'integer', 0 ),
		'layout'             => array( 'string', 'featured' ),
		'cardDetails'        => array( 'string', 'detailed' ),
	);
	$defaults = VZ_Blocks\get_featured_grid_settings( array() );
	foreach ( $schema as $key => list( $type, $default ) ) {
		$assert( array( 'type' => $type, 'default' => $default ) === $block->attributes[ $key ] && $defaults[ $key ] === $default, 'Incorrect metadata or PHP default for ' . $key );
	}

	$invalid = VZ_Blocks\get_featured_grid_settings(
		array(
			'sectionHeading'     => array(),
			'sectionDescription' => false,
			'categoryId'         => -3,
			'postsPerPage'       => '5',
			'order'              => 'DESC',
			'featuredMode'       => 'other',
			'featuredPostId'     => -1,
			'layout'             => 'other',
			'cardDetails'        => 'other',
		)
	);
	$assert( $invalid === array_replace( $defaults, array( 'categoryId' => null ) ), 'Invalid settings did not use their safe defaults.' );
	foreach ( array( 0, 4, 6, 8, 999, 5.0, null ) as $count ) {
		$assert( 3 === VZ_Blocks\get_featured_grid_settings( array( 'postsPerPage' => $count ) )['postsPerPage'], 'An unsupported article count was accepted.' );
	}
	$unicode = '雪🌿';
	$text    = VZ_Blocks\get_featured_grid_settings(
		array(
			'sectionHeading'     => str_repeat( $unicode, 61 ),
			'sectionDescription' => str_repeat( $unicode, 151 ),
		)
	);
	$assert( str_repeat( $unicode, 60 ) === $text['sectionHeading'] && str_repeat( $unicode, 150 ) === $text['sectionDescription'], 'Unicode text was truncated at the wrong boundary.' );
	$assert( 'Latest insights' === VZ_Blocks\get_featured_grid_settings( array( 'sectionHeading' => "\xFF" ) )['sectionHeading'], 'Invalid UTF-8 did not fall back.' );
	$unexpected = array(
		'categoryId'         => (object) array( 'id' => 1 ),
		'featuredPostId'     => array( 1 ),
		'order'              => true,
		'layout'             => array( 'grid' ),
		'sectionDescription' => "\xFE",
		'obsolete'           => 'ignored',
	);
	$expected   = array_replace( $defaults, array( 'categoryId' => null ) );
	$normalized = VZ_Blocks\get_featured_grid_settings( $unexpected );
	ksort( $expected );
	ksort( $normalized );
	$assert( $expected === $normalized, 'Unexpected attribute types or obsolete keys escaped normalization.' );
	$valid = array(
		'order'          => 'asc',
		'featuredMode'   => 'manual',
		'featuredPostId' => PHP_INT_MAX,
		'layout'         => 'grid',
		'cardDetails'    => 'compact',
	);
	$assert( $valid + $defaults === VZ_Blocks\get_featured_grid_settings( $valid ), 'The valid settings and positive ID must survive normalization.' );

	$fixture_posts = array();
	$fixture_terms = array();
	$fixture_users = array();
	$attachment    = 0;
	$was_sticky    = get_option( 'sticky_posts', array() );
	$previous_user = get_current_user_id();

	$term = static function ( string $name, int $parent = 0 ) use ( &$fixture_terms ): int {
		$result = wp_insert_term( $name, 'category', array( 'parent' => $parent ) );
		if ( is_wp_error( $result ) ) {
			throw new RuntimeException( $result->get_error_message() );
		}
		$fixture_terms[] = $result['term_id'];
		return $result['term_id'];
	};

	$add_post = static function ( array $data ) use ( &$fixture_posts ): int {
		$id = wp_insert_post(
			wp_slash(
				$data + array(
					'post_type'   => 'post',
					'post_status' => 'publish',
					'post_date'   => '2024-12-01 10:00:00',
				)
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			throw new RuntimeException( $id->get_error_message() );
		}
		$fixture_posts[] = $id;
		return $id;
	};

	$markup = static function ( array $attributes = array() ) use ( $block_name ): string {
		$serialized = $attributes ? ' ' . serialize_block_attributes( $attributes ) : '';
		return '<!-- wp:' . $block_name . $serialized . ' /-->';
	};
	$render = static fn ( array $attributes = array() ): string => do_blocks( $markup( $attributes ) );

	$xpath = static function ( string $html ): DOMXPath {
		$document = new DOMDocument();
		$document->loadHTML( '<!doctype html><meta charset="utf-8">' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );
		return new DOMXPath( $document );
	};

	$card_links = static function ( string $html ) use ( $xpath ): array {
		$links = array();
		foreach ( $xpath( $html )->query( '//article//a' ) as $link ) {
			$links[] = $link->getAttribute( 'href' );
		}
		return $links;
	};

	$links_for = static fn ( array $ids ): array => array_map( 'get_permalink', $ids );
	register_post_type( 'vz_featured_fixture', array( 'public' => true ) );

	try {
		$alternate = $term( 'Stage 5B alternate label' );
		$category  = $term( 'Stage 5B parent' );
		$child     = $term( 'Stage 5B child', $category );
		$empty     = $term( 'Stage 5B empty' );
		$deleted   = $term( 'Stage 5B deleted' );
		wp_delete_term( $deleted, 'category' );

		$entries = array();
		for ( $index = 1; $index <= 8; ++$index ) {
			$entries[] = $add_post(
				array(
					'post_title'    => 'Article ' . $index,
					'post_date'     => sprintf( '2024-12-%02d 10:00:00', 7 === $index ? 6 : $index ),
					'post_category' => array( $category ),
				)
			);
		}
		list( $oldest, $second, $third, $fourth, $fifth, $tie_low, $tie_high, $latest ) = $entries;
		wp_update_post(
			wp_slash(
				array(
					'ID'           => $latest,
					'post_title'   => 'Field & "quoted" 雪',
					'post_excerpt' => 'Authored <strong>summary</strong> ' . str_repeat( '雪', 230 ) . '<script>excerpt-marker</script>',
				)
			)
		);
		wp_set_post_categories( $latest, array( $category, $alternate ) );
		stick_post( $oldest );

		$restricted = array();
		foreach (
			array(
				'draft'     => array( 'post_status' => 'draft' ),
				'pending'   => array( 'post_status' => 'pending' ),
				'private'   => array( 'post_status' => 'private' ),
				'future'    => array(
					'post_status' => 'future',
					'post_date'   => '2099-12-09 10:00:00',
				),
				'trashed'   => array( 'post_status' => 'trash' ),
				'protected' => array( 'post_password' => 'fixture-only' ),
				'page'      => array( 'post_type' => 'page' ),
				'media'     => array(
					'post_type'      => 'attachment',
					'post_mime_type' => 'image/jpeg',
				),
				'custom'    => array( 'post_type' => 'vz_featured_fixture' ),
				'child'     => array( 'post_category' => array( $child ) ),
			) as $label => $data
		) {
			$restricted[ $label ] = $add_post(
				$data + array(
					'post_title'    => 'Excluded fixture ' . $label,
					'post_category' => array( $category ),
					'post_date'     => '2024-12-09 10:00:00',
				)
			);
		}

		$removed = $add_post( array( 'post_title' => 'Removed fixture' ) );
		wp_delete_post( $removed, true );
		$settings = array( 'categoryId' => $category );
		$queryset = array( $latest, $tie_high, $tie_low, $fifth, $fourth, $third, $second, $oldest );

		$content_queries = array();
		$watch_queries   = static function ( WP_Query $query ) use ( &$content_queries ): void {
			$content_queries[] = $query;
		};
		$main            = $GLOBALS['wp_query'];
		$prior_main      = $main->posts;
		$prior_post      = $GLOBALS['post'] ?? null;
		add_action( 'pre_get_posts', $watch_queries );
		try {
			$html = $render( $settings + array( 'featuredMode' => 'manual', 'featuredPostId' => $tie_low ) );
		} finally {
			remove_action( 'pre_get_posts', $watch_queries );
		}
		$assert( 1 === count( $content_queries ), 'A valid manual-featured render must make one content WP_Query.' );
		$query = $content_queries[0];
		$assert( 'post' === $query->get( 'post_type' ) && 'publish' === $query->get( 'post_status' ) && false === $query->get( 'has_password' ), 'Eligibility is missing from the query arguments.' );
		$assert( 3 === $query->get( 'posts_per_page' ) && true === $query->get( 'no_found_rows' ) && 0 === $query->found_posts, 'The query was unbounded or requested pagination totals.' );
		$assert( $query->get( 'ignore_sticky_posts' ) && $query->get( 'update_post_meta_cache' ) && $query->get( 'update_post_term_cache' ), 'Sticky promotion or the default cache settings changed.' );
		$assert( array( $category ) === $query->get( 'category__in' ) && array( 'date' => 'DESC', 'ID' => 'DESC' ) === $query->get( 'orderby' ), 'Query category membership or ordering differs from the specification.' );
		$assert( $main === $GLOBALS['wp_query'] && $prior_main === $main->posts && $prior_post === ( $GLOBALS['post'] ?? null ), 'Rendering changed global query or post state.' );
		$assert( $links_for( array( $tie_low, $latest, $tie_high ) ) === $card_links( $html ), 'Manual selection, duplicate prevention, or supporting order failed.' );

		foreach ( array( 3, 5, 7 ) as $count ) {
			$options = $settings + array( 'postsPerPage' => $count );
			$html    = $render( $options );
			$assert( $links_for( array_slice( $queryset, 0, $count ) ) === $card_links( $html ), 'Newest-first ordering, eligibility, or article limit failed.' );
			$assert( $links_for( array_slice( array_reverse( $queryset ), 0, $count ) ) === $card_links( $render( $options + array( 'order' => 'asc' ) ) ), 'Oldest-first or equal-date ordering failed.' );
			$layout = $xpath( $html );
			$assert( 3 === $layout->query( '//div[@class="vz-featured-grid__primary"]/article' )->length && $count - 3 === $layout->query( '//div[@class="vz-featured-grid__cards"]/article' )->length, 'Incorrect primary and secondary layout grouping.' );
			$assert( 1 === $layout->query( '//p[@class="vz-featured-grid__indicator"]' )->length, 'Automatic featured indicator missing or duplicated.' );
			foreach ( array(
				'asc'  => array_reverse( $queryset ),
				'desc' => $queryset,
			) as $order => $ordered ) {
				$bounded  = array_slice( $ordered, 0, $count );
				$selected = array_pop( $bounded );
				array_unshift( $bounded, $selected );
				$manual = $options + array(
					'order'          => $order,
					'featuredMode'   => 'manual',
					'featuredPostId' => $selected,
				);
				$assert( $links_for( $bounded ) === $card_links( $render( $manual ) ), 'Manual promotion changed membership, duplicated a card, or changed the other cards’ order.' );
			}
		}

		$assert( $links_for( array_slice( $queryset, 0, 3 ) ) === $card_links( $render( $settings + array( 'postsPerPage' => 4 ) ) ), 'Unsupported count failed to fall back during rendering.' );
		$grid = $render( $settings + array( 'layout' => 'grid', 'featuredMode' => 'manual', 'featuredPostId' => $tie_low ) );
		$assert( $links_for( array_slice( $queryset, 0, 3 ) ) === $card_links( $grid ) && ! str_contains( $grid, 'vz-featured-grid__indicator' ), 'Uniform layout reordered cards or displayed a featured marker.' );

		foreach ( array( $removed, $oldest, $restricted['draft'], $restricted['private'], $restricted['protected'], $restricted['child'] ) as $unavailable ) {
			$assert( $links_for( array_slice( $queryset, 0, 3 ) ) === $card_links( $render( $settings + array( 'featuredMode' => 'manual', 'featuredPostId' => $unavailable ) ) ), 'An unavailable manual selection did not fall back.' );
		}
		$selection = $settings + array( 'featuredMode' => 'manual', 'featuredPostId' => $tie_low );
		wp_update_post( array( 'ID' => $tie_low, 'post_status' => 'draft' ) );
		$assert( get_permalink( $latest ) === $card_links( $render( $selection ) )[0], 'Drafting a selected article did not trigger fallback.' );
		wp_update_post( array( 'ID' => $tie_low, 'post_status' => 'publish' ) );
		$assert( get_permalink( $tie_low ) === $card_links( $render( $selection ) )[0], 'A restored eligible manual selection was not featured again.' );

		$content_queries = array();
		add_action( 'pre_get_posts', $watch_queries );
		try {
			foreach ( array( $deleted, -1, null, false, '0', 'invalid', array(), 1.5, PHP_INT_MAX ) as $invalid_category ) {
				$assert( '' === trim( $render( array( 'categoryId' => $invalid_category ) ) ), 'An invalid stored category widened the public query.' );
			}
		} finally {
			remove_action( 'pre_get_posts', $watch_queries );
		}
		$assert( array() === $content_queries, 'An invalid category should not run a content query.' );
		$assert( '' === trim( $render( array( 'categoryId' => $empty ) ) ), 'A valid category with no posts rendered public markup.' );
		// Isolate the ordering assertion from ordinary posts left by prior editor runs.
		$limit_to_fixtures = static function ( WP_Query $query ) use ( $fixture_posts ): void {
			$query->set( 'post__in', $fixture_posts );
		};
		add_action( 'pre_get_posts', $limit_to_fixtures );
		try {
			$unfiltered = $card_links( $render() );
			$assert( $unfiltered === $card_links( $render( array( 'categoryId' => 0 ) ) ), 'Omitted category and explicit zero differ.' );
		} finally {
			remove_action( 'pre_get_posts', $limit_to_fixtures );
		}
		$assert( in_array( get_permalink( $restricted['child'] ), $unfiltered, true ), 'Unfiltered render excluded a published post outside the parent category.' );

		$partial = $render( array( 'categoryId' => $alternate ) );
		$assert( array( get_permalink( $latest ) ) === $card_links( $partial ) && ! str_contains( $partial, 'vz-featured-grid__cards' ), 'One article should render without an empty second group.' );
		wp_set_post_categories( $fifth, array( $category, $alternate ) );
		$two = $render( array( 'categoryId' => $alternate, 'postsPerPage' => 7 ) );
		$assert( $links_for( array( $latest, $fifth ) ) === $card_links( $two ) && ! str_contains( $two, 'vz-featured-grid__cards' ), 'Two articles should render without placeholders or an empty group.' );
		wp_set_post_categories( $third, array( $category, $alternate ) );
		wp_set_post_categories( $second, array( $category, $alternate ) );
		$assert( $links_for( array( $latest, $fifth, $third, $second ) ) === $card_links( $render( array( 'categoryId' => $alternate, 'postsPerPage' => 5 ) ) ), 'Four available articles rendered incorrectly.' );
		wp_set_post_categories( $fourth, array( $category, $alternate ) );
		wp_set_post_categories( $oldest, array( $category, $alternate ) );
		$assert( $links_for( array( $latest, $fifth, $fourth, $third, $second, $oldest ) ) === $card_links( $render( array( 'categoryId' => $alternate, 'postsPerPage' => 7 ) ) ), 'Six available articles rendered incorrectly.' );
		$assert( 'Stage 5B alternate label' === VZ_Blocks\get_featured_grid_category_label( get_post( $latest ), 0 ), 'The lowest term ID was not used for an unfiltered label.' );
		$assert( str_contains( $render( $settings ), '>Stage 5B parent</p>' ), 'The active category was not used as the label.' );

		$attachment = wp_insert_attachment(
			array(
				'post_title'     => 'Fixture image',
				'post_status'    => 'inherit',
				'post_mime_type' => 'image/jpeg',
			),
			'2024/12/stage-5b-fixture.jpg',
			$latest,
			true
		);
		$assert( is_int( $attachment ), 'Could not create attachment metadata fixture.' );
		wp_update_attachment_metadata(
			$attachment,
			array(
				'file'   => '2024/12/stage-5b-fixture.jpg',
				'width'  => 800,
				'height' => 400,
				'sizes'  => array(
					'medium' => array(
						'file'      => 'stage-5b-fixture-400x200.jpg',
						'width'     => 400,
						'height'    => 200,
						'mime-type' => 'image/jpeg',
					),
				),
			)
		);
		update_post_meta( $attachment, '_wp_attachment_image_alt', 'Stored alt & caption' );
		update_post_meta( $latest, '_thumbnail_id', $attachment );
		update_post_meta( $tie_high, '_thumbnail_id', $latest );
		$detailed = $xpath( $render( $settings ) );
		$image    = $detailed->query( '//article/img' )->item( 0 );
		$assert( 1 === $detailed->query( '//article/img' )->length && 'Stored alt & caption' === $image->getAttribute( 'alt' ), 'Image rendering did not omit missing/invalid images or preserve stored alt.' );
		$assert( $image->hasAttribute( 'srcset' ) && $image->hasAttribute( 'sizes' ), 'Responsive attachment markup is missing.' );
		delete_post_meta( $attachment, '_wp_attachment_image_alt' );
		$assert( '' === $xpath( $render( $settings ) )->query( '//article/img' )->item( 0 )->getAttribute( 'alt' ), 'Blank attachment alt was replaced with invented text.' );
		$assert( 3 === $detailed->query( '//time[@datetime]' )->length, 'The detailed preset must show semantic dates.' );
		$excerpt = $detailed->query( '//p[@class="vz-featured-grid__excerpt"]' );
		$assert( 1 === $excerpt->length && str_starts_with( $excerpt->item( 0 )->textContent, 'Authored summary' ) && 220 === mb_strlen( $excerpt->item( 0 )->textContent, 'UTF-8' ), 'Authored excerpts were not plain, bounded, and optional.' );
		$assert( 0 === $detailed->query( '//article//script | //article//strong' )->length && ! str_contains( $excerpt->item( 0 )->textContent, 'excerpt-marker' ), 'Excerpt markup or script content leaked.' );
		$links = $detailed->query( '//article//a' );
		$assert( 3 === $links->length && 0 === $detailed->query( '//article//h3/a | //article//a/img' )->length, 'Each card must expose just one article navigation link.' );
		foreach ( $links as $link ) {
			$heading = $link->parentNode->getElementsByTagName( 'h3' )->item( 0 );
			$assert( 'Read article' === $link->textContent && 'Read article: ' . $heading->textContent === $link->getAttribute( 'aria-label' ), 'Accessible navigation labels must identify the article.' );
		}
		$compact = $xpath( $render( $settings + array( 'cardDetails' => 'compact' ) ) );
		$assert( 0 === $compact->query( '//time | //p[@class="vz-featured-grid__excerpt"]' )->length && 1 === $compact->query( '//article/img' )->length && 3 === $compact->query( '//article//a' )->length, 'The compact preset did not preserve images and links while omitting dates and excerpts.' );
		$assert( 3 === $compact->query( '//article//p[@class="vz-featured-grid__category"]' )->length, 'The compact preset omitted category labels.' );

		$fallback_category = $term( 'Stage 5D excerpt fixtures' );
		$callback_calls    = 0;
		$callback          = static function () use ( &$callback_calls ): string {
			++$callback_calls;
			return 'Unexpected callback output.';
		};
		add_shortcode( 'vz_excerpt_probe', $callback );
		register_block_type( 'vz-blocks/excerpt-probe', array( 'render_callback' => $callback ) );
		add_filter( 'the_content', $callback );

		try {
			$authored = $add_post(
				array(
					'post_title'    => 'Excerpt precedence',
					'post_category' => array( $fallback_category ),
					'post_excerpt'  => '<strong>Authored &amp; preferred.</strong>',
					'post_content'  => '<p>Automatic text should not replace this.</p>',
				)
			);
			$fallback = $add_post(
				array(
					'post_title'    => 'Safe fallback',
					'post_category' => array( $fallback_category ),
					'post_excerpt'  => '<p>&nbsp;</p>',
					'post_content'  => '<!-- wp:group --><div><!-- wp:paragraph --><p>Plan &amp; prepare. 🌿</p><!-- /wp:paragraph --></div><!-- /wp:group -->'
						. '<p>Classic <em>prose</em>.</p><script>hidden script</script><style>hidden style</style><iframe>hidden frame</iframe>'
						. '[vz_excerpt_probe]hidden shortcode body[/vz_excerpt_probe] [inactive_shortcode key="value"]'
						. '<!-- wp:vz-blocks/excerpt-probe --><p>hidden dynamic prose</p><!-- /wp:vz-blocks/excerpt-probe -->'
						. '<!-- wp:block {"ref":123456} /--><!-- wp:embed --><p>https://example.test/hidden-embed</p><!-- /wp:embed -->'
						. '<p>https://example.test/classic-embed</p>',
				)
			);
			$empty_prose = $add_post(
				array(
					'post_title'    => 'No extractable prose',
					'post_category' => array( $fallback_category ),
					'post_content'  => '<!-- wp:block {"ref":123456} /--><!-- wp:shortcode -->[vz_excerpt_probe]<!-- /wp:shortcode --><script>script only</script>',
				)
			);
			$assert( 'Authored & preferred.' === VZ_Blocks\get_featured_grid_excerpt( get_post( $authored ) ), 'Authored excerpt lost precedence or retained markup.' );
			$assert( 'Plan & prepare. 🌿 Classic prose.' === VZ_Blocks\get_featured_grid_excerpt( get_post( $fallback ) ), 'Automatic excerpt retained unsuitable content or dropped ordinary prose.' );
			$assert( '' === VZ_Blocks\get_featured_grid_excerpt( get_post( $empty_prose ) ), 'An article without safe prose yielded an excerpt.' );
			$prose               = clone get_post( $empty_prose );
			$prose->post_excerpt = " \n\t ";
			$prose->post_content = '<p>Résumé&nbsp;🌿 e&#769;.</p>&lt;style&gt;omit style&lt;/style&gt;'
				. '[outer]omit outer [inner]omit inner[/inner][/outer]'
				. '<!-- wp:unknown/prose --><p>omit unknown block</p><!-- /wp:unknown/prose -->'
				. '<!-- wp:paragraph <p>incomplete delimiter</p>';
			$assert( "Résumé 🌿 e\u{0301}." === VZ_Blocks\get_featured_grid_excerpt( $prose ), 'Unexpected encoded markup, unsupported prose, or nested shortcode text survived cleanup.' );
			$prose->post_content = '<p>Start here.</p>' . str_repeat( '<!-- wp:group --><div>', 12 ) . '<!-- wp:paragraph --><p>Too deep.</p><!-- /wp:paragraph -->' . str_repeat( '</div><!-- /wp:group -->', 12 );
			$assert( 'Start here.' === VZ_Blocks\get_featured_grid_excerpt( $prose ), 'The block traversal exceeded its depth limit.' );
			$prose->post_content = str_repeat( ' ', 32000 ) . '<p>Outside the scan limit.</p>';
			$assert( '' === VZ_Blocks\get_featured_grid_excerpt( $prose ), 'The excerpt scanned past its source limit.' );
			$long_text = VZ_Blocks\get_featured_grid_excerpt_text( str_repeat( '🌿', 221 ) );
			$assert( 220 === mb_strlen( $long_text, 'UTF-8' ) && 1 === preg_match( '//u', $long_text ), 'Automatic excerpt broke the Unicode character limit.' );
			$content_queries = array();
			$http_calls      = 0;
			$prevent_http    = static function () use ( &$http_calls ): WP_Error {
				++$http_calls;
				return new WP_Error( 'fixture_external_request' );
			};
			add_action( 'pre_get_posts', $watch_queries );
			add_filter( 'pre_http_request', $prevent_http );
			try {
				$fallback_settings = array( 'categoryId' => $fallback_category );
				$fallback_html     = $render( $fallback_settings );
			} finally {
				remove_filter( 'pre_http_request', $prevent_http );
				remove_action( 'pre_get_posts', $watch_queries );
			}
			$assert( 1 === count( $content_queries ) && 0 === $callback_calls, 'Fallback executed a content callback or introduced another content query.' );
			$assert( 0 === $http_calls, 'Excerpt rendering attempted an external HTTP request.' );
			$assert( 2 === $xpath( $fallback_html )->query( '//p[@class="vz-featured-grid__excerpt"]' )->length, 'Detailed cards missed safe excerpts or emitted an empty excerpt.' );
			$assert( ! str_contains( $render( $fallback_settings + array( 'cardDetails' => 'compact' ) ), 'vz-featured-grid__excerpt' ) && 0 === $callback_calls, 'Compact rendering exposed fallback prose or ran a callback.' );

			$quote_category = $term( 'Cited quote excerpts' );
			$quote_content  = '<!-- wp:quote -->'
				. '<blockquote class="wp-block-quote"><!-- wp:paragraph --><p>Sustainable growth begins with a clear strategy.</p><!-- /wp:paragraph -->'
				. '<cite>Nexora editorial team.</cite></blockquote><!-- /wp:quote -->';
			$quote          = $add_post(
				array(
					'post_title'    => 'Cited quote',
					'post_category' => array( $quote_category ),
					'post_content'  => $quote_content,
				)
			);
			$quote_settings = array( 'categoryId' => $quote_category );
			$quote_excerpt  = $xpath( $render( $quote_settings ) )->query( '//p[@class="vz-featured-grid__excerpt"]' )->item( 0 );
			$assert( 'Sustainable growth begins with a clear strategy. Nexora editorial team.' === ( $quote_excerpt->textContent ?? '' ), 'The saved Quote must render its paragraph before its citation.' );
			$assert( ! str_contains( $render( $quote_settings + array( 'cardDetails' => 'compact' ) ), 'vz-featured-grid__excerpt' ), 'Compact rendering exposed the cited Quote excerpt.' );

			$long_quote               = clone get_post( $quote );
			$long_quote->post_content = str_replace( 'Nexora editorial team.', str_repeat( 'Long citation segment. ', 15 ), $quote_content );
			$truncated                = VZ_Blocks\get_featured_grid_excerpt( $long_quote );
			$assert( str_starts_with( $truncated, 'Sustainable growth begins with a clear strategy. Long citation' ) && str_ends_with( $truncated, '…' ) && mb_strlen( $truncated, 'UTF-8' ) <= 220, 'A long citation must be truncated after the quotation.' );
		} finally {
			remove_filter( 'the_content', $callback );
			remove_shortcode( 'vz_excerpt_probe' );
			unregister_block_type( 'vz-blocks/excerpt-probe' );
		}

		wp_update_post( array( 'ID' => $tie_high, 'post_title' => '', 'post_content' => 'Article body.' ) );
		// Classic themes can supply a title before the plugin's fallback runs.
		$empty_title = static fn ( string $title, int $id ): string => $tie_high === $id ? '' : $title;
		add_filter( 'the_title', $empty_title, PHP_INT_MAX, 2 );
		try {
			$without_heading = $xpath( $render( $settings + array( 'sectionHeading' => '' ) ) );
		} finally {
			remove_filter( 'the_title', $empty_title, PHP_INT_MAX );
		}
		$assert( 0 === $without_heading->query( '//header' )->length && 3 === $without_heading->query( '//article//h2' )->length, 'The empty heading produced an empty header or skipped a heading level.' );
		$assert( 1 === $without_heading->query( '//article//h2[text()="Untitled post"]' )->length, 'An empty title lacks its translated fallback.' );
		$malicious = $xpath(
			$render(
				$settings + array(
					'sectionHeading'     => '<script>heading-marker</script>Research & <b>notes</b>',
					'sectionDescription' => '<img src=x onerror=alert(1)>Text &amp; details',
				)
			)
		);
		$assert( 'Research & notes' === $malicious->query( '//header/h2' )->item( 0 )->textContent && 'Text & details' === $malicious->query( '//header/p' )->item( 0 )->textContent, 'Authored heading and description were not preserved as safe text.' );
		$assert( 0 === $malicious->query( '//header//script | //header//img | //header//b' )->length, 'Editor-controlled HTML reached the header.' );
		$description_only = $xpath( $render( $settings + array( 'sectionHeading' => '', 'sectionDescription' => 'Description only' ) ) );
		$assert( 1 === $description_only->query( '//header/p' )->length && 0 === $description_only->query( '//header/h2' )->length, 'Description-only rendering added an empty heading.' );
		$bad_link = static fn ( string $url, WP_Post $entry ): string => $entry->ID === $latest ? 'javascript:alert(1)' : $url;
		add_filter( 'post_link', $bad_link, 10, 2 );
		try {
			$assert( 2 === count( $card_links( $render( $settings ) ) ), 'An invalid permalink emitted an anchor.' );
		} finally {
			remove_filter( 'post_link', $bad_link, 10 );
		}
		$content_queries = array();
		add_action( 'pre_get_posts', $watch_queries );
		try {
			$multiple = $xpath(
				do_blocks(
					$markup( $settings ) . $markup(
						array(
							'categoryId'   => $alternate,
							'layout'       => 'grid',
							'postsPerPage' => 5,
						)
					)
				)
			);
		} finally {
			remove_action( 'pre_get_posts', $watch_queries );
		}
		$assert( 2 === $multiple->query( '//section' )->length && 8 === $multiple->query( '//article' )->length, 'Multiple block instances did not keep independent settings.' );
		$assert( array( 3, 5 ) === array_map( static fn ( WP_Query $query ): int => $query->get( 'posts_per_page' ), $content_queries ), 'Each instance must use one independently bounded query.' );
		$assert( $main === $GLOBALS['wp_query'] && $prior_main === $main->posts && $prior_post === ( $GLOBALS['post'] ?? null ), 'Multiple instances changed global query or post state.' );

		$updates     = $term( 'Stage 5E dynamic updates' );
		$article     = $add_post(
			array(
				'post_title'    => 'Original report',
				'post_category' => array( $updates ),
			)
		);
		$update_host = $add_post(
			array(
				'post_type'    => 'page',
				'post_title'   => 'Dynamic fixture host',
				'post_content' => $markup( array( 'categoryId' => $updates ) ),
			)
		);
		$host_state  = static function () use ( $update_host ): array {
			$stored = get_post( $update_host );
			return array( hash( 'sha256', $stored->post_content ), $stored->post_modified_gmt );
		};
		$state       = $host_state();
		$render_host = static fn (): string => do_blocks( get_post( $update_host )->post_content );
		$assert( $links_for( array( $article ) ) === $card_links( $render_host() ), 'The saved host did not render its initial article.' );
		$new_article = $add_post(
			array(
				'post_title'    => 'New report',
				'post_category' => array( $updates ),
				'post_status'   => 'draft',
			)
		);
		wp_update_post(
			array(
				'ID'          => $new_article,
				'post_status' => 'publish',
			)
		);
		$assert( $links_for( array( $new_article, $article ) ) === $card_links( $render_host() ), 'A newly published article did not take its deterministic position.' );
		wp_update_post(
			array(
				'ID'           => $new_article,
				'post_title'   => 'Updated report',
				'post_excerpt' => 'Updated summary.',
			)
		);
		set_post_thumbnail( $new_article, $attachment );
		$updated = $xpath( $render_host() );
		$assert( 1 === $updated->query( '//article//h3[text()="Updated report"]' )->length && 1 === $updated->query( '//article//p[text()="Updated summary."]' )->length && 1 === $updated->query( '//article/img' )->length, 'An article title, excerpt, or image edit was not visible on the saved host.' );
		wp_set_post_categories( $new_article, array( $alternate ) );
		$assert( $links_for( array( $article ) ) === $card_links( $render_host() ), 'Reassigning the category did not remove the article.' );
		wp_update_post(
			array(
				'ID'          => $article,
				'post_status' => 'draft',
			)
		);
		$assert( '' === trim( $render_host() ) && $state === $host_state(), 'Unpublishing did not empty the block or the host was inadvertently changed.' );

		foreach ( array( 'author', 'subscriber' ) as $user_role ) {
			$user_id = wp_insert_user(
				array(
					'user_login' => 'vz-stage-5b-' . $user_role . '-' . wp_generate_password( 8, false ),
					'user_pass'  => wp_generate_password(),
					'role'       => $user_role,
				)
			);
			$assert( is_int( $user_id ), 'Could not create a preview permission fixture user.' );
			$fixture_users[ $user_role ] = $user_id;
		}
		$host = $add_post( array( 'post_title' => 'Preview host', 'post_status' => 'draft', 'post_author' => $fixture_users['author'] ) );

		$preview = static function ( array $attributes, bool $opt_in = true, string $context = 'edit' ) use ( $host, $block_name ): WP_REST_Response {
			$request = new WP_REST_Request( 'POST', '/wp/v2/block-renderer/' . $block_name );
			$query   = array( 'context' => $context, 'post_id' => $host );
			if ( $opt_in ) {
				$query['vz_featured_grid_editor_preview'] = '1';
			}
			$request->set_query_params( $query );
			$request->set_header( 'Content-Type', 'application/json' );
			$request->set_body( wp_json_encode( array( 'attributes' => $attributes ) ) );
			return rest_do_request( $request );
		};
		$rendered_preview = static function ( WP_REST_Response $response ) use ( $assert ): string {
			$data = $response->get_data();
			$assert( 200 === $response->get_status() && is_string( $data['rendered'] ?? null ), 'Expected a successful block renderer response containing HTML.' );
			return $data['rendered'];
		};
		wp_set_current_user( 0 );
		$assert( 401 === $preview( $settings )->get_status(), 'An anonymous request reached the authenticated preview.' );
		wp_set_current_user( $fixture_users['subscriber'] );
		$assert( 403 === $preview( $settings )->get_status(), 'A subscriber was allowed to preview another user’s post.' );
		wp_set_current_user( $fixture_users['author'] );
		$assert( 400 === $preview( array( 'categoryId' => '0' ) )->get_status(), 'Core coercion widened a malformed JSON category to all posts.' );
		$preview_html  = $rendered_preview( $preview( $selection ) );
		$preview_dom   = $xpath( $preview_html );
		$candidate_dom = $preview_dom->query( '//*[@data-vz-featured-grid-candidates]' );
		$candidates    = json_decode( $candidate_dom->item( 0 )->getAttribute( 'data-vz-featured-grid-candidates' ), true, 512, JSON_THROW_ON_ERROR );
		$assert( 1 === $candidate_dom->length && $candidate_dom->item( 0 )->hasAttribute( 'hidden' ), 'Expected one inert candidate element.' );
		$assert( $links_for( array_column( $candidates, 'id' ) ) === $card_links( $grid ), 'Core candidate IDs must match the public query order.' );
		$assert( array( 'id', 'title' ) === array_keys( $candidates[0] ) && str_contains( $candidates[0]['title'], '&' ) && str_contains( $candidates[0]['title'], '雪' ), 'The candidate contract must carry only IDs and safely serialized display titles.' );
		$assert( $candidates[0]['title'] === $xpath( $render( $settings ) )->query( '//article//h3' )->item( 0 )->textContent, 'The candidate title did not round-trip to the displayed title.' );
		$assert( 3 === $preview_dom->query( '//article' )->length && 0 === $preview_dom->query( '//article//a' )->length, 'Core preview lacked cards or contained interactive titles.' );
		$assert( 3 === $preview_dom->query( '//article//span[@class="vz-featured-grid__link" and text()="Read article" and not(@tabindex)]' )->length, 'The preview must display a nonfocusable read article treatment.' );
		$assert( 1 === $preview_dom->query( '//*[@data-vz-featured-grid-preview="articles"]' )->length && 0 === $preview_dom->query( '//header' )->length, 'Editor preview must expose only the marked article region beside the candidates.' );
		$assert( $candidates[2]['title'] === trim( $preview_dom->query( '//article//h3' )->item( 0 )->textContent ), 'Featured selection reordered the candidate contract or failed to reorder the preview cards.' );
		$grid_preview = $rendered_preview( $preview( $selection + array( 'layout' => 'grid', 'cardDetails' => 'compact' ) ) );
		$assert( $candidate_dom->item( 0 )->getAttribute( 'data-vz-featured-grid-candidates' ) === $xpath( $grid_preview )->query( '//*[@data-vz-featured-grid-candidates]' )->item( 0 )->getAttribute( 'data-vz-featured-grid-candidates' ), 'Candidate metadata changed with layout or preset.' );
		$empty_preview = $rendered_preview( $preview( array( 'categoryId' => $empty ) ) );
		$assert( str_contains( $empty_preview, 'data-vz-featured-grid-candidates="[]"' ) && ! str_contains( $empty_preview, '<article' ), 'Empty preview did not send an empty candidate array.' );
		$assert( ! str_contains( $render( $settings + array( 'vz_featured_grid_editor_preview' => '1' ) ), 'data-vz-featured-grid-candidates' ), 'Stored attributes enabled preview context.' );
		$assert( ! str_contains( $rendered_preview( $preview( $settings, false ) ), 'data-vz-featured-grid-candidates' ), 'Unmarked Core render leaked candidate metadata.' );
		$view_response = $preview( $settings, true, 'view' );
		$view_data     = $view_response->get_data();
		$assert( 400 === $view_response->get_status() && is_array( $view_data ) && 'rest_invalid_param' === ( $view_data['code'] ?? null ) && ! array_key_exists( 'rendered', $view_data ), 'Core must reject view context without a rendered field.' );
		$public = $render( $settings );
		$assert( 3 === count( $card_links( $public ) ) && ! str_contains( $public, 'data-vz-featured-grid-candidates' ), 'Preview context leaked into a later public render.' );
		$assert( ! str_contains( $public, 'data-vz-featured-grid-preview' ) && 1 === $xpath( $public )->query( '//header/h2[text()="Latest insights"]' )->length, 'Editor-only markup changed the public header or wrapper.' );
	} finally {
		wp_set_current_user( $previous_user );
		update_option( 'sticky_posts', $was_sticky );
		if ( is_int( $attachment ) && $attachment > 0 ) {
			wp_delete_attachment( $attachment, true );
		}
		foreach ( $fixture_posts as $id ) {
			wp_delete_post( $id, true );
		}
		foreach ( $fixture_terms as $id ) {
			wp_delete_term( $id, 'category' );
		}
		foreach ( $fixture_users as $id ) {
			wp_delete_user( $id );
		}
		unregister_post_type( 'vz_featured_fixture' );
	}

	WP_CLI::success( sprintf( 'Featured Content Grid passed %d integration assertions.', $assertions ) );
} )();
