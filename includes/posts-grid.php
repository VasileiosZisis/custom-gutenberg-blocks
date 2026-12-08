<?php
/**
 * Post type discovery and public queries for Dynamic Posts Grid.
 *
 * @package VZ_Blocks
 */

namespace VZ_Blocks;

defined( 'ABSPATH' ) || exit;

/**
 * Check whether a post type can be selected in the grid.
 *
 * @param \WP_Post_Type $type Registered post type.
 */
function is_grid_post_type( \WP_Post_Type $type ): bool {
	return $type->public && is_post_type_viewable( $type )
		&& ( 'post' === $type->name || ( ! $type->_builtin && $type->publicly_queryable ) );
}

/**
 * Expose eligible post types to the grid editor script.
 */
function enqueue_grid_post_types(): void {
	$block  = \WP_Block_Type_Registry::get_instance()->get_registered( 'vz-blocks/dynamic-posts-grid' );
	$handle = $block->editor_script_handles[0] ?? '';

	if ( '' === $handle ) {
		return;
	}

	$options = array();

	foreach ( get_post_types( array( 'public' => true ), 'objects' ) as $type ) {
		if ( is_grid_post_type( $type ) ) {
			$options[] = array(
				'value' => $type->name,
				'label' => $type->labels->name,
			);
		}
	}

	$options_json = wp_json_encode( $options, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT );

	if ( false !== $options_json ) {
		wp_add_inline_script( $handle, 'window.vzBlocksPostsGrid = ' . $options_json . ';', 'before' );
	}
}
add_action( 'enqueue_block_editor_assets', __NAMESPACE__ . '\enqueue_grid_post_types' );

/**
 * Give the opted-in Core editor render a noninteractive block context.
 *
 * This filter runs after Core has checked the renderer's permissions.
 *
 * @param mixed            $result  Existing dispatch result, or null.
 * @param \WP_REST_Request $request Matched REST request.
 * @param string           $route   Matched route pattern.
 * @param array            $handler Matched route handler.
 * @return mixed REST dispatch result.
 */
function render_grid_editor_preview( $result, \WP_REST_Request $request, string $route, array $handler ) {
	if ( null !== $result || '/wp/v2/block-renderer/vz-blocks/dynamic-posts-grid' !== $request->get_route()
		|| 'edit' !== $request->get_param( 'context' ) || '1' !== $request->get_param( 'vz_grid_editor_preview' )
	) {
		return $result;
	}

	$mark_preview = static function ( array $context, array $parsed_block ): array {
		if ( 'vz-blocks/dynamic-posts-grid' === $parsed_block['blockName'] ) {
			$context['vz-blocks/grid-editor-preview'] = true;
		}

		return $context;
	};

	add_filter( 'render_block_context', $mark_preview, 10, 2 );
	try {
		return call_user_func( $handler['callback'], $request );
	} finally {
		remove_filter( 'render_block_context', $mark_preview, 10 );
	}
}
add_filter( 'rest_dispatch_request', __NAMESPACE__ . '\render_grid_editor_preview', PHP_INT_MAX, 4 );

/**
 * Normalize block values before using them in a query or markup.
 *
 * @param array $attributes Stored block attributes.
 * @return array Normalized grid settings.
 */
function get_grid_settings( array $attributes ): array {
	$settings = wp_parse_args(
		$attributes,
		array(
			'postType'     => 'post',
			'postsPerPage' => 6,
			'columns'      => 3,
			'orderBy'      => 'date',
			'order'        => 'desc',
			'headingLevel' => 3,
			'showImage'    => true,
			'showDate'     => true,
			'showExcerpt'  => false,
		)
	);

	$settings['postType']     = is_string( $settings['postType'] ) ? $settings['postType'] : 'post';
	$settings['postsPerPage'] = is_int( $settings['postsPerPage'] ) ? min( 12, max( 1, $settings['postsPerPage'] ) ) : 6;
	$settings['columns']      = is_int( $settings['columns'] ) ? min( 4, max( 1, $settings['columns'] ) ) : 3;
	$settings['orderBy']      = 'title' === $settings['orderBy'] ? 'title' : 'date';
	$settings['order']        = 'asc' === $settings['order'] ? 'ASC' : 'DESC';
	$settings['headingLevel'] = in_array( $settings['headingLevel'], array( 2, 3, 4, 5, 6 ), true ) ? $settings['headingLevel'] : 3;
	$settings['showImage']    = is_bool( $settings['showImage'] ) ? $settings['showImage'] : true;
	$settings['showDate']     = is_bool( $settings['showDate'] ) ? $settings['showDate'] : true;
	$settings['showExcerpt']  = true === $settings['showExcerpt'];

	return $settings;
}

/**
 * Retrieve published, password-free posts without changing the global post.
 *
 * @param array $settings Normalized grid settings.
 * @return \WP_Post[] Eligible posts.
 */
function get_grid_posts( array $settings ): array {
	$type = get_post_type_object( $settings['postType'] );

	if ( ! $type || ! is_grid_post_type( $type ) ) {
		return array();
	}

	$query = new \WP_Query(
		array(
			'post_type'              => $type->name,
			'post_status'            => 'publish',
			'has_password'           => false,
			'posts_per_page'         => $settings['postsPerPage'],
			'orderby'                => array(
				$settings['orderBy'] => $settings['order'],
				'ID'                 => $settings['order'],
			),
			'ignore_sticky_posts'    => true,
			'no_found_rows'          => true,
			'update_post_meta_cache' => $settings['showImage'],
			'update_post_term_cache' => false,
		)
	);

	$posts = array_filter(
		$query->posts,
		static function ( $entry ) use ( $type ): bool {
			return $entry instanceof \WP_Post && $type->name === $entry->post_type
				&& 'publish' === $entry->post_status && '' === $entry->post_password;
		}
	);

	return array_slice( $posts, 0, $settings['postsPerPage'] );
}
