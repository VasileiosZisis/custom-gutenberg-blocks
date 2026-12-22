<?php
/**
 * Query and presentation preparation for Featured Content Grid.
 *
 * @package VZ_Blocks
 */

namespace VZ_Blocks;

defined( 'ABSPATH' ) || exit;

/**
 * Normalize the grid's independently stored attributes.
 *
 * @param array $attributes Raw block attributes.
 * @return array Normalized settings. A null category denotes an invalid selection.
 */
function get_featured_grid_settings( array $attributes ): array {
	$defaults = array(
		'sectionHeading'     => __( 'Latest insights', 'custom-gutenberg-blocks' ),
		'sectionDescription' => '',
		'categoryId'         => 0,
		'postsPerPage'       => 3,
		'order'              => 'desc',
		'featuredMode'       => 'auto',
		'featuredPostId'     => 0,
		'layout'             => 'featured',
		'cardDetails'        => 'detailed',
	);
	$settings = $attributes + $defaults;

	$text_limits = array(
		'sectionHeading'     => 120,
		'sectionDescription' => 300,
	);

	foreach ( $text_limits as $key => $limit ) {
		$settings[ $key ] = is_string( $settings[ $key ] ) && 1 === preg_match( '//u', $settings[ $key ] )
			? wp_html_excerpt( $settings[ $key ], $limit )
			: $defaults[ $key ];
	}

	$choices = array(
		'postsPerPage' => array( 3, 5, 7 ),
		'order'        => array( 'asc', 'desc' ),
		'featuredMode' => array( 'auto', 'manual' ),
		'layout'       => array( 'featured', 'grid' ),
		'cardDetails'  => array( 'compact', 'detailed' ),
	);

	foreach ( $choices as $key => $allowed ) {
		if ( ! in_array( $settings[ $key ], $allowed, true ) ) {
			$settings[ $key ] = $defaults[ $key ];
		}
	}

	$settings['categoryId']     = is_int( $settings['categoryId'] ) && $settings['categoryId'] >= 0 ? $settings['categoryId'] : null;
	$settings['featuredPostId'] = is_int( $settings['featuredPostId'] ) && $settings['featuredPostId'] >= 0 ? $settings['featuredPostId'] : 0;

	return array_intersect_key( $settings, $defaults );
}

/**
 * Resolve the category. Zero is unfiltered and null means no query is allowed.
 *
 * @param int|null $category_id Normalized category selection.
 * @return \WP_Term|int|null Resolved category, zero, or null.
 */
function get_featured_grid_category( ?int $category_id ): \WP_Term|int|null {
	if ( null === $category_id || 0 === $category_id ) {
		return $category_id;
	}

	$category = get_term( $category_id, 'category' );
	return $category instanceof \WP_Term ? $category : null;
}

/**
 * Build the secondary query from normalized settings and a resolved category.
 *
 * @param array        $settings Normalized block settings.
 * @param \WP_Term|int $category Resolved category or zero.
 * @return array Query arguments.
 */
function get_featured_grid_query_args( array $settings, \WP_Term|int $category ): array {
	$order = 'asc' === $settings['order'] ? 'ASC' : 'DESC';
	$args  = array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'has_password'        => false,
		'posts_per_page'      => $settings['postsPerPage'],
		'orderby'             => array(
			'date' => $order,
			'ID'   => $order,
		),
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	);

	if ( $category instanceof \WP_Term ) {
		$args['category__in'] = array( $category->term_id );
	}

	return $args;
}

/**
 * Retrieve the bounded, ordered set without setting up any global post data.
 *
 * @param array             $settings Normalized block settings.
 * @param \WP_Term|int|null $category Resolved category, zero, or invalid category.
 * @return \WP_Post[] Ordered eligible posts.
 */
function get_featured_grid_posts( array $settings, \WP_Term|int|null $category ): array {
	if ( null === $category ) {
		return array();
	}

	$query    = new \WP_Query( get_featured_grid_query_args( $settings, $category ) );
	$eligible = array();

	foreach ( $query->posts as $entry ) {
		if ( $entry instanceof \WP_Post && 'post' === $entry->post_type && 'publish' === $entry->post_status && '' === $entry->post_password
			&& ( 0 === $category || has_category( $category->term_id, $entry ) )
		) {
			$eligible[ $entry->ID ] = $entry;
		}
	}

	return array_slice( $eligible, 0, $settings['postsPerPage'] );
}

/**
 * Group the same result set for either layout without altering its query order.
 *
 * @param \WP_Post[] $entries  Ordered eligible posts.
 * @param array      $settings Normalized block settings.
 * @return array Nonempty groups keyed by their layout role.
 */
function get_featured_grid_groups( array $entries, array $settings ): array {
	if ( ! $entries ) {
		return array();
	}

	if ( 'grid' === $settings['layout'] ) {
		return array( 'cards' => $entries );
	}

	$featured_index = 'manual' === $settings['featuredMode']
		? array_search( $settings['featuredPostId'], array_column( $entries, 'ID' ), true )
		: false;
	$featured       = array_splice( $entries, false === $featured_index ? 0 : $featured_index, 1 );
	$supporting     = array_splice( $entries, 0, 2 );
	$groups         = array( 'primary' => array_merge( $featured, $supporting ) );

	if ( $entries ) {
		$groups['cards'] = $entries;
	}

	return $groups;
}

/**
 * Get the plain display title used by both cards and preview candidates.
 *
 * @param \WP_Post $entry Eligible post.
 * @return string Display title.
 */
function get_featured_grid_title( \WP_Post $entry ): string {
	$title = trim( html_entity_decode( wp_strip_all_tags( get_the_title( $entry ), true ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );
	return '' === $title ? __( 'Untitled post', 'custom-gutenberg-blocks' ) : $title;
}

/**
 * Collect stored prose without rendering a block or resolving references.
 *
 * @param array $blocks Parsed blocks.
 * @param int   $depth  Current nesting depth.
 * @return string Stored HTML fragments from supported blocks.
 */
function get_featured_grid_prose( array $blocks, int $depth = 0 ): string {
	if ( $depth >= 12 ) {
		return '';
	}

	$fragments = array();
	foreach ( $blocks as $parsed ) {
		if ( in_array( $parsed['blockName'], array( null, 'core/freeform', 'core/paragraph', 'core/heading', 'core/list', 'core/list-item', 'core/quote', 'core/pullquote', 'core/group', 'core/columns', 'core/column' ), true ) ) {
			$child_index = 0;
			foreach ( $parsed['innerContent'] as $fragment ) {
				$fragments[] = is_string( $fragment )
					? $fragment
					: get_featured_grid_prose( array( $parsed['innerBlocks'][ $child_index++ ] ), $depth + 1 );
			}
		}
	}

	return implode( "\n", $fragments );
}

/**
 * Turn a bounded excerpt source into plain editorial text.
 *
 * @param string $html Stored authored excerpt or prose.
 * @return string Plain text, or an empty string when there is no useful text.
 */
function get_featured_grid_excerpt_text( string $html ): string {
	$html = html_entity_decode( $html, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$html = preg_replace( '~<(script|style|iframe|object|video|audio|svg|template|noscript)\b[^>]*>.*?(?:</\1\s*>|\z)~is', '', $html ) ?? '';
	$html = preg_replace( '~</(?:p|div|li|h[1-6]|blockquote)\s*>|<br\b[^>]*>~i', "\n", $html ) ?? '';
	$text = wp_strip_all_tags( $html );

	// Match stored shortcode syntax, including tags whose plugin is inactive.
	if ( preg_match_all( '@\[/?([^<>&/\[\]=\s]+)@', $text, $tags ) ) {
		$pattern = get_shortcode_regex( array_unique( $tags[1] ) );
		$text    = preg_replace( '/' . $pattern . '/s', ' ', $text ) ?? '';
		$text    = preg_replace( '~\[\[?/?[^\[\]\s]+(?:\s+[^\[\]]*)?\]\]?~', ' ', $text ) ?? '';
	}

	// A bare URL on its own line can be a classic editor embed.
	$text = preg_replace( '~^\h*https?://\S+\h*$~mi', '', $text ) ?? '';
	$text = trim( preg_replace( '/[\p{Z}\s]+/u', ' ', $text ) ?? '' );

	if ( ! preg_match( '/[\p{L}\p{N}\p{So}]/u', $text ) ) {
		return '';
	}
	if ( mb_strlen( $text, 'UTF-8' ) <= 220 ) {
		return $text;
	}

	$prefix = mb_substr( $text, 0, 219, 'UTF-8' );
	// Prefer a nearby word break without discarding most of a long word or CJK run.
	$prefix = preg_replace( '/(?<=\S)\s+\S{1,20}$/u', '', $prefix ) ?? $prefix;
	return rtrim( $prefix ) . '…';
}

/**
 * Prefer authored excerpts and fall back to bounded, unrendered stored prose.
 *
 * @param \WP_Post $entry Eligible article already read by the grid query.
 * @return string Plain-text excerpt.
 */
function get_featured_grid_excerpt( \WP_Post $entry ): string {
	$excerpt = get_featured_grid_excerpt_text( mb_substr( wp_check_invalid_utf8( $entry->post_excerpt ), 0, 32000, 'UTF-8' ) );
	if ( '' !== $excerpt ) {
		return $excerpt;
	}

	$content = mb_substr( wp_check_invalid_utf8( $entry->post_content ), 0, 32000, 'UTF-8' );
	$parser  = new \WP_Block_Parser();

	return get_featured_grid_excerpt_text( get_featured_grid_prose( $parser->parse( $content ) ) );
}

/**
 * Prefer the active filter, then the attached category with the lowest term ID.
 *
 * @param \WP_Post     $entry    Eligible post.
 * @param \WP_Term|int $category Resolved category or zero.
 * @return string Category label.
 */
function get_featured_grid_category_label( \WP_Post $entry, \WP_Term|int $category ): string {
	if ( $category instanceof \WP_Term ) {
		return $category->name;
	}

	$terms = get_the_terms( $entry, 'category' );
	if ( ! is_array( $terms ) || ! $terms ) {
		return '';
	}

	usort( $terms, static fn ( \WP_Term $left, \WP_Term $right ): int => $left->term_id <=> $right->term_id );
	return $terms[0]->name;
}

/**
 * Accept a usable HTTP or HTTPS URL from a WordPress permalink or attachment.
 *
 * @param string|false $url WordPress-generated URL.
 * @return string URL to escape at output, or an empty string.
 */
function get_featured_grid_http_url( string|false $url ): string {
	if ( ! $url ) {
		return '';
	}

	$parts = wp_parse_url( $url );
	if ( empty( $parts['host'] ) || ! in_array( strtolower( $parts['scheme'] ?? '' ), array( 'http', 'https' ), true ) ) {
		return '';
	}

	return esc_url_raw( $url, array( 'http', 'https' ) );
}

/**
 * Produce responsive image markup only when Core returns a usable image source.
 *
 * @param \WP_Post $entry Eligible post.
 * @return string Image markup to allowlist at output.
 */
function get_featured_grid_image( \WP_Post $entry ): string {
	$image_id = get_post_thumbnail_id( $entry );
	if ( ! $image_id || ! wp_attachment_is_image( $image_id ) ) {
		return '';
	}

	$image = wp_get_attachment_image( $image_id, 'medium_large', false, array( 'class' => 'vz-featured-grid__image' ) );
	$tag   = new \WP_HTML_Tag_Processor( $image );

	if ( ! $tag->next_tag( 'IMG' ) ) {
		return '';
	}

	$source = $tag->get_attribute( 'src' );
	return is_string( $source ) && '' !== get_featured_grid_http_url( $source ) ? $image : '';
}

/**
 * Scope preview context to an opted-in Core route after its permission check.
 *
 * @param mixed            $result  Existing dispatch result.
 * @param \WP_REST_Request $request Matched REST request.
 * @param string           $route   Matched route pattern.
 * @param array            $handler Matched route handler.
 * @return mixed REST dispatch result.
 */
function render_featured_grid_editor_preview( $result, \WP_REST_Request $request, string $route, array $handler ) {
	if ( null !== $result || '/wp/v2/block-renderer/vz-blocks/featured-content-grid' !== $request->get_route() ) {
		return $result;
	}

	if ( $request->is_json_content_type() ) {
		// Core coerces numeric strings to integers. A JSON category must be an actual integer.
		$payload        = json_decode( $request->get_body(), true );
		$raw_attributes = (array) ( $payload['attributes'] ?? array() );
		if ( array_key_exists( 'categoryId', $raw_attributes ) && ! is_int( $raw_attributes['categoryId'] ) ) {
			return new \WP_Error(
				'vz_featured_grid_invalid_category',
				__( 'The category ID must be an integer.', 'custom-gutenberg-blocks' ),
				array( 'status' => 400 )
			);
		}
	}

	if ( 'edit' !== $request->get_param( 'context' ) || '1' !== ( $request->get_query_params()['vz_featured_grid_editor_preview'] ?? '' ) ) {
		return $result;
	}

	$mark_preview = static function ( array $context, array $parsed_block ): array {
		if ( 'vz-blocks/featured-content-grid' === $parsed_block['blockName'] ) {
			$context['vz-blocks/featured-grid-editor-preview'] = true;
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
add_filter( 'rest_dispatch_request', __NAMESPACE__ . '\\render_featured_grid_editor_preview', PHP_INT_MAX, 4 );
