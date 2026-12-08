<?php
/**
 * Integration coverage run by wp eval-file on a disposable WordPress site.
 *
 * @package VZ_Blocks
 */

defined( 'WP_CLI' ) && WP_CLI || exit;

( static function (): void {
	$assert = static function ( bool $condition, string $message ): void {
		if ( ! $condition ) {
			throw new RuntimeException( $message );
		}
	};

	foreach ( array( 'call-to-action', 'feature-card', 'dynamic-posts-grid' ) as $slug ) {
		$assert( WP_Block_Type_Registry::get_instance()->is_registered( 'vz-blocks/' . $slug ), 'Missing registered block: ' . $slug );
	}

	$types = array(
		'vz_grid_test'   => array( 'public' => true, 'show_in_rest' => false ),
		'vz_grid_hidden' => array( 'public' => true, 'publicly_queryable' => false ),
		'vz_grid_private' => array( 'public' => false ),
	);

	foreach ( $types as $slug => $args ) {
		register_post_type( $slug, $args );
	}

	$entries = array();
	$add     = static function ( array $data ) use ( &$entries ): int {
		$id = wp_insert_post(
			$data + array(
				'post_type'   => 'vz_grid_test',
				'post_status' => 'publish',
				'post_date'   => '2024-01-02 12:00:00',
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			throw new RuntimeException( $id->get_error_message() );
		}
		$entries[] = $id;
		return $id;
	};

	$render = static function ( array $settings = array() ): string {
		return do_blocks(
			'<!-- wp:vz-blocks/dynamic-posts-grid ' . wp_json_encode( $settings + array( 'postType' => 'vz_grid_test' ) ) . ' /-->'
		);
	};

	try {
		$first = $add( array( 'post_title' => 'Field guide & notes', 'post_excerpt' => 'Short <strong>field notes</strong>.' ) );
		$second = $add( array( 'post_title' => 'Trail report' ) );
		$add( array( 'post_title' => 'Protected fixture', 'post_password' => 'fixture-only' ) );
		foreach ( array( 'private', 'draft', 'pending', 'trash', 'future' ) as $status ) {
			$add(
				array(
					'post_title'  => 'Restricted fixture ' . $status,
					'post_status' => $status,
					'post_date'   => 'future' === $status ? '2090-01-01 01:00:00' : '2024-01-03 12:00:00',
				)
			);
		}

		$global_post_before = $GLOBALS['post'] ?? null;
		$main_query_before  = $GLOBALS['wp_query'];
		$main_posts_before  = $main_query_before->posts;
		$html = $render( array( 'columns' => 999, 'showExcerpt' => true, 'headingLevel' => 4 ) );
		$assert( str_contains( $html, 'is-columns-4' ), 'Columns were not bounded.' );
		$assert( str_contains( $html, '<h4 ' ), 'Heading level was not rendered.' );
		$decoded = html_entity_decode( $html, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		$assert( str_contains( $decoded, 'Field guide & notes' ) && str_contains( $decoded, 'Trail report' ), 'Eligible non-REST posts are missing.' );
		$assert( ! str_contains( $html, 'Field guide & notes' ), 'Title output was not escaped.' );
		$assert( str_contains( $html, 'Short field notes.' ), 'The authored excerpt was not rendered as plain text.' );
		$assert( str_contains( $html, '<time ' ), 'Expected a semantic publication date.' );
		$assert( ! str_contains( $html, 'Restricted fixture' ) && ! str_contains( $html, 'Protected fixture' ), 'Restricted posts leaked into the public grid.' );
		$assert( strpos( $html, 'Trail report' ) < strpos( $html, 'Field guide' ), 'Date tie was not sorted by descending post ID.' );
		$assert( $global_post_before === ( $GLOBALS['post'] ?? null ), 'Rendering changed the global post.' );
		$assert( $main_query_before === $GLOBALS['wp_query'] && $main_posts_before === $GLOBALS['wp_query']->posts, 'Rendering changed the main query.' );

		$preview = new WP_REST_Request( 'GET', '/wp/v2/block-renderer/vz-blocks/dynamic-posts-grid' );
		$preview->set_query_params(
			array(
				'context'                => 'edit',
				'vz_grid_editor_preview' => '1',
				'attributes'             => array(
					'postType'    => 'vz_grid_test',
					'showExcerpt' => true,
				),
			)
		);
		$previous_user = get_current_user_id();

		try {
			wp_set_current_user( 0 );
			$assert( 401 === rest_do_request( $preview )->get_status(), 'An anonymous request reached the authenticated renderer.' );
			$host = $add(
				array(
					'post_type'    => 'post',
					'post_title'   => 'Public grid REST fixture',
					'post_content' => '<!-- wp:vz-blocks/dynamic-posts-grid {"postType":"vz_grid_test"} /-->',
				)
			);
			$public = new WP_REST_Request( 'GET', '/wp/v2/posts/' . $host );
			$public->set_query_params( array( 'vz_grid_editor_preview' => '1' ) );
			$public_response = rest_do_request( $public );
			$public_html     = $public_response->get_data()['content']['rendered'] ?? '';
			$assert( 200 === $public_response->get_status() && str_contains( $public_html, '<a href="' . esc_url( get_permalink( $second ) ) . '">Trail report</a>' ), 'Public REST post content lost its real grid links.' );

			$admin_ids = get_users( array( 'role' => 'administrator', 'fields' => 'ID', 'number' => 1 ) );
			$assert( ! empty( $admin_ids ), 'The disposable site has no administrator fixture.' );
			wp_set_current_user( $admin_ids[0] );
			$response     = rest_do_request( $preview );
			$preview_html = $response->get_data()['rendered'] ?? '';
			$assert( 200 === $response->get_status(), 'Authenticated Core preview failed for an eligible non-REST type.' );
			$assert( str_contains( $preview_html, '<span class="vz-posts-grid__preview-title">Trail report</span>' ), 'Editor preview omitted a readable post title.' );
			$assert( str_contains( $preview_html, '<ul ' ) && str_contains( $preview_html, '<h3 ' ), 'Editor preview lost list or heading semantics.' );
			$assert( ! str_contains( $preview_html, '<a ' ) && ! str_contains( $preview_html, 'href=' ), 'Editor preview exposed a post link.' );
			$assert( ! str_contains( $preview_html, 'Restricted fixture' ) && ! str_contains( $preview_html, 'Protected fixture' ), 'Authenticated preview exposed posts excluded on the frontend.' );

			$params = $preview->get_query_params();
			unset( $params['vz_grid_editor_preview'] );
			$preview->set_query_params( $params );
			$other_render = rest_do_request( $preview )->get_data()['rendered'] ?? '';
			$assert( str_contains( $other_render, '<a href="' . esc_url( get_permalink( $second ) ) . '">Trail report</a>' ), 'Core renders without the editor opt-in lost their links.' );
			$assert( str_contains( $render(), '<a href="' . esc_url( get_permalink( $second ) ) . '">Trail report</a>' ), 'Preview context leaked into subsequent public rendering.' );
		} finally {
			wp_set_current_user( $previous_user );
		}

		$html = $render( array( 'orderBy' => 'title', 'order' => 'asc', 'postsPerPage' => 1, 'showDate' => false ) );
		$assert( str_contains( $html, 'Field guide' ) && ! str_contains( $html, 'Trail report' ) && ! str_contains( $html, '<time ' ), 'Count, title sort, or date toggle failed.' );
		$assert( '' === trim( $render( array( 'postType' => 'vz_grid_hidden' ) ) ), 'Non-queryable types must render empty.' );
		$assert( '' === trim( $render( array( 'postType' => 'vz_grid_private' ) ) ), 'Private types must render empty.' );
		$assert( '' === trim( $render( array( 'postType' => 'page' ) ) ), 'Pages must render empty.' );
		$assert( '' === trim( $render( array( 'postType' => 'vz_grid_missing' ) ) ), 'Unregistered types must render empty.' );

		$settings = VZ_Blocks\get_grid_settings( array( 'columns' => '2', 'showImage' => 'false', 'showExcerpt' => 'true', 'postsPerPage' => -5 ) );
		$assert( 3 === $settings['columns'] && true === $settings['showImage'] && false === $settings['showExcerpt'] && 1 === $settings['postsPerPage'], 'Malformed attributes were not normalized.' );

		for ( $i = 1; $i <= 13; $i++ ) {
			$add( array( 'post_title' => 'Bounded fixture ' . $i ) );
		}
		$assert( 12 === substr_count( $render( array( 'postsPerPage' => 500 ) ), 'class="vz-posts-grid__item"' ), 'The grid exceeded its 12-post bound.' );

		wp_update_post( array( 'ID' => $first, 'post_status' => 'draft' ) );
		$assert( ! str_contains( $render( array( 'orderBy' => 'title' ) ), 'Field guide' ), 'The grid did not refresh after unpublishing.' );
		$assert( get_post( $second ) instanceof WP_Post, 'The fixture is missing.' );
		WP_CLI::success( 'Registration, grid rendering, ordering, limits, public visibility, authenticated REST preview, and invalid sources verified.' );
	} finally {
		foreach ( $entries as $id ) {
			wp_delete_post( $id, true );
		}
		foreach ( array_keys( $types ) as $slug ) {
			unregister_post_type( $slug );
		}
	}
} )();
