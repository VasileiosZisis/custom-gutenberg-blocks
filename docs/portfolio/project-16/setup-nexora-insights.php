<?php
/**
 * Import the fictional Nexora Insights fixture through WP-CLI.
 *
 * @package VZ_Blocks
 */

namespace VZ_Blocks\Nexora_Insights_Demo;

use WP_CLI;

defined( 'WP_CLI' ) && WP_CLI || exit;

const OWNER = '_nexora_project_16';
const PAGE_SLUG = 'insights';
const TEMPLATE_SLUG = 'nexora-insights';
const HEADER_SLUG = 'nexora-insights-header';
const FOOTER_SLUG = 'nexora-insights-footer';
const CSS_START = '/* BEGIN Nexora Project 16 */';
const CSS_END = '/* END Nexora Project 16 */';

$host = wp_parse_url( home_url(), PHP_URL_HOST );
if ( 'local' !== wp_get_environment_type() || ! in_array( $host, array( 'localhost', '127.0.0.1', '::1' ), true ) || ! defined( 'NEXORA_PROJECT_16' ) || true !== NEXORA_PROJECT_16 ) {
	WP_CLI::error( 'Use the dedicated loopback WordPress environment with NEXORA_PROJECT_16 explicitly enabled.' );
}

$command = $args[0] ?? 'status';
if ( ! in_array( $command, array( 'apply', 'status', 'publish-update', 'restore', 'cleanup' ), true ) ) {
	WP_CLI::error( 'Expected apply, status, publish-update, restore, or cleanup.' );
}

/**
 * Stop on a failed native WordPress write or lookup.
 *
 * @param mixed $result Operation result.
 * @return mixed Valid result.
 */
function require_success( $result ) {
	if ( is_wp_error( $result ) ) {
		throw new \RuntimeException( $result->get_error_message() );
	}
	if ( ! $result ) {
		throw new \RuntimeException( 'A fixture operation returned no result.' );
	}
	return $result;
}

function fixture_file( string $name ): string {
	$path = __DIR__ . '/' . $name;
	if ( ! is_readable( $path ) ) {
		throw new \RuntimeException( 'Missing fixture file: ' . $name );
	}
	return file_get_contents( $path );
}

function owned_post( string $type, string $slug ): ?\WP_Post {
	$found = get_posts(
		array(
			'post_type'      => $type,
			'post_status'    => array_keys( get_post_stati() ),
			'posts_per_page' => 2,
			'meta_key'       => OWNER,
			'meta_value'     => $slug,
		)
	);

	if ( count( $found ) > 1 ) {
		throw new \RuntimeException( 'Duplicate owned fixture: ' . $slug );
	}
	if ( $found ) {
		return $found[0];
	}
	if ( get_page_by_path( $slug, OBJECT, array( $type ) ) ) {
		throw new \RuntimeException( 'A non-fixture record already uses: ' . $slug );
	}
	return null;
}

function upsert_fixture( string $type, string $slug, array $new_values ): int {
	$existing = owned_post( $type, $slug );
	if ( $existing ) {
		return $existing->ID;
	}
	return require_success(
		wp_insert_post(
			wp_slash(
				$new_values + array(
					'post_type'   => $type,
					'post_name'   => $slug,
					'post_status' => 'draft',
					'meta_input'  => array( OWNER => $slug ),
				)
			),
			true
		)
	);
}

function update_status( \WP_Post $record, string $status ): void {
	if ( $record->post_status === $status ) {
		return;
	}
	if ( 'trash' === $record->post_status ) {
		throw new \RuntimeException( 'Restore the owned fixture from Trash before applying: ' . $record->post_name );
	}
	// The fictional dates are fixed. Core can otherwise schedule future-dated posts.
	$publish_dated_fixture = static function ( array $data, array $parameters ) use ( $record, $status ): array {
		if ( 'publish' === $status && 'future' === $data['post_status'] && $record->ID === (int) ( $parameters['ID'] ?? 0 ) ) {
			$data['post_status'] = 'publish';
		}
		return $data;
	};
	add_filter( 'wp_insert_post_data', $publish_dated_fixture, 10, 2 );
	try {
		require_success(
			wp_update_post(
				array(
					'ID'            => $record->ID,
					'post_status'   => $status,
					'post_date'     => $record->post_date,
					'post_date_gmt' => get_gmt_from_date( $record->post_date ),
				),
				true
			)
		);
	} finally {
		remove_filter( 'wp_insert_post_data', $publish_dated_fixture, 10 );
	}
}

function ensure_category( string $key, string $name ): int {
	$slug = 'nexora-insights-' . $key;
	$term = get_term_by( 'slug', $slug, 'category' );
	if ( $term ) {
		if ( $slug !== get_term_meta( $term->term_id, OWNER, true ) ) {
			throw new \RuntimeException( 'A non-fixture category already uses: ' . $slug );
		}
		return $term->term_id;
	}
	$result = require_success( wp_insert_term( $name, 'category', array( 'slug' => $slug ) ) );
	require_success( update_term_meta( $result['term_id'], OWNER, $slug ) );
	return $result['term_id'];
}

function ensure_image( array $article ): int {
	$slug     = 'nexora-insights-image-' . $article['key'];
	$existing = owned_post( 'attachment', $slug );
	if ( $existing ) {
		return $existing->ID;
	}

	$file = $article['key'] . '.jpg';
	$path = __DIR__ . '/assets/' . $file;
	if ( ! is_readable( $path ) ) {
		throw new \RuntimeException( 'Missing local demo image: ' . $file );
	}
	$temporary = require_success( wp_tempnam( $file ) );
	try {
		require_success( copy( $path, $temporary ) );
		$id = require_success(
			media_handle_sideload(
				array(
					'name'     => $file,
					'tmp_name' => $temporary,
				),
				0,
				null,
				array(
					'post_name'  => $slug,
					'post_title' => $article['alt'],
					'meta_input' => array( OWNER => $slug ),
				)
			)
		);
		update_post_meta( $id, '_wp_attachment_image_alt', $article['alt'] );
		return $id;
	} finally {
		if ( is_file( $temporary ) ) {
			wp_delete_file( $temporary );
		}
	}
}

function ensure_article( array $article, array $categories ): int {
	$slug = 'nexora-insights-' . $article['key'];
	$date = $article['date'] . ' 12:00:00';
	$body = implode(
		"\n\n",
		array_map(
			static fn ( string $paragraph ): string => '<!-- wp:paragraph --><p>' . esc_html( $paragraph ) . '</p><!-- /wp:paragraph -->',
			$article['body']
		)
	);
	$id = upsert_fixture(
		'post',
		$slug,
		array(
			'post_title'    => $article['title'],
			'post_content'  => $body,
			'post_excerpt'  => $article['excerpt'],
			'post_date'     => $date,
			'post_date_gmt' => get_gmt_from_date( $date ),
			'post_category' => array( $categories[ $article['category'] ] ),
		)
	);
	if ( ! get_post_thumbnail_id( $id ) ) {
		set_post_thumbnail( $id, ensure_image( $article ) );
		if ( ! get_post_thumbnail_id( $id ) ) {
			throw new \RuntimeException( 'The fixture featured image could not be attached: ' . $slug );
		}
	}
	return $id;
}

function update_fixture_css( bool $enabled ): void {
	$current = wp_get_custom_css();
	$pattern = '~' . preg_quote( CSS_START, '~' ) . '.*?' . preg_quote( CSS_END, '~' ) . '~s';
	$owned   = preg_match_all( $pattern, $current );
	if ( $owned > 1 || ( 0 === $owned && ( str_contains( $current, CSS_START ) || str_contains( $current, CSS_END ) ) ) ) {
		throw new \RuntimeException( 'The fixture CSS boundary is ambiguous.' );
	}
	if ( $enabled && 0 === $owned ) {
		$css = CSS_START . "\n" . trim( fixture_file( 'nexora.css' ) ) . "\n" . CSS_END;
		require_success( wp_update_custom_css_post( $current . ( '' === $current ? '' : "\n\n" ) . $css ) );
	} elseif ( ! $enabled && 1 === $owned ) {
		require_success( wp_update_custom_css_post( preg_replace( $pattern, '', $current ) ) );
	}
}

function apply_fixture( array $articles ): void {
	if ( ! \WP_Block_Type_Registry::get_instance()->is_registered( 'vz-blocks/featured-content-grid' ) ) {
		throw new \RuntimeException( 'Activate the built Custom Gutenberg Blocks plugin before applying the fixture.' );
	}

	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';

	$categories = array(
		'strategy'   => ensure_category( 'strategy', 'Business Strategy' ),
		'operations' => ensure_category( 'operations', 'Operations' ),
		'technology' => ensure_category( 'technology', 'Technology' ),
	);
	foreach ( $articles as $article ) {
		$record = get_post( ensure_article( $article, $categories ) );
		if ( 'insights-into-action' !== $article['key'] ) {
			update_status( $record, 'publish' );
		}
	}

	$templates = array(
		array( 'wp_template_part', HEADER_SLUG, 'Nexora Insights Header', 'nexora-header.html', 'header' ),
		array( 'wp_template_part', FOOTER_SLUG, 'Nexora Insights Footer', 'nexora-footer.html', 'footer' ),
		array( 'wp_template', TEMPLATE_SLUG, 'Nexora Insights', 'nexora-template.html', '' ),
	);
	foreach ( $templates as list( $type, $slug, $title, $filename, $area ) ) {
		$template = upsert_fixture(
			$type,
			$slug,
			array(
				'post_title'   => $title,
				'post_content' => fixture_file( $filename ),
				'post_status'  => 'publish',
			)
		);
		require_success( wp_set_object_terms( $template, get_stylesheet(), 'wp_theme' ) );
		if ( $area ) {
			require_success( wp_set_object_terms( $template, $area, 'wp_template_part_area' ) );
		}
	}

	$page_id = upsert_fixture(
		'page',
		PAGE_SLUG,
		array(
			'post_title'   => 'Insights & Resources',
			'post_content' => fixture_file( 'insights.blocks.html' ),
		)
	);
	update_post_meta( $page_id, '_wp_page_template', TEMPLATE_SLUG );
	update_fixture_css( true );
	update_status( get_post( $page_id ), 'publish' );
}

function report_fixture( array $articles ): void {
	$page   = owned_post( 'page', PAGE_SLUG );
	$status = array(
		'page' => $page ? array(
			'id'           => $page->ID,
			'url'          => get_permalink( $page ),
			'status'       => $page->post_status,
			'modified_gmt' => $page->post_modified_gmt,
			'content_hash' => hash( 'sha256', $page->post_content ),
		) : null,
	);
	foreach ( $articles as $article ) {
		$record = owned_post( 'post', 'nexora-insights-' . $article['key'] );
		$status['articles'][ $article['key'] ] = $record ? array(
			'id'     => $record->ID,
			'status' => $record->post_status,
			'date'   => $record->post_date,
			'image'  => get_post_thumbnail_id( $record ),
		) : null;
	}
	WP_CLI::line( wp_json_encode( $status, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ) );
}

try {
	if ( 'twentytwentyfive' !== get_stylesheet() ) {
		throw new \RuntimeException( 'Activate Twenty Twenty-Five on the dedicated Nexora Insights site.' );
	}
	$articles = json_decode( fixture_file( 'articles.json' ), true, 512, JSON_THROW_ON_ERROR );
	if ( 'apply' === $command ) {
		apply_fixture( $articles );
	} elseif ( 'publish-update' === $command || 'restore' === $command ) {
		$update = require_success( owned_post( 'post', 'nexora-insights-insights-into-action' ) );
		update_status( $update, 'publish-update' === $command ? 'publish' : 'draft' );
	} elseif ( 'cleanup' === $command ) {
		foreach ( $articles as $article ) {
			$record = owned_post( 'post', 'nexora-insights-' . $article['key'] );
			if ( $record && in_array( $record->post_status, array( 'publish', 'future' ), true ) ) {
				update_status( $record, 'draft' );
			}
		}
		$page = owned_post( 'page', PAGE_SLUG );
		if ( $page && 'publish' === $page->post_status ) {
			update_status( $page, 'draft' );
		}
		update_fixture_css( false );
	}
	report_fixture( $articles );
} catch ( \Throwable $exception ) {
	WP_CLI::error( $exception->getMessage() );
}
