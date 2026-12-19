<?php
/**
 * Import or roll back the Project 15 demo on its dedicated local wp-env site.
 * Run only with WP-CLI. This file is outside the production package.
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit;
}

$site_host = wp_parse_url( home_url(), PHP_URL_HOST );
if ( 'local' !== wp_get_environment_type() || ! in_array( $site_host, array( 'localhost', '127.0.0.1' ), true ) || ! defined( 'NEXORA_PROJECT_15' ) || true !== NEXORA_PROJECT_15 ) {
	WP_CLI::error( 'Use the dedicated local Project 15 configuration.' );
}
if ( 'twentytwentyfive' !== get_stylesheet() || ! WP_Block_Type_Registry::get_instance()->is_registered( 'vz-blocks/call-to-action' ) ) {
	WP_CLI::error( 'Activate Twenty Twenty-Five and Custom Gutenberg Blocks first.' );
}

$mode           = $args[0] ?? 'apply';
$backup_key     = 'nexora_project_15_backup';
$backup         = get_option( $backup_key );
$template_slug  = 'nexora-services';
$ownership_key  = '_nexora_project_15';
$css_pattern    = '~/\* BEGIN Project 15 Nexora \*/.*?/\* END Project 15 Nexora \*/~s';
$current_css    = wp_get_custom_css();

function nexora_require_success( $result ) {
	if ( is_wp_error( $result ) ) {
		WP_CLI::error( $result->get_error_message() );
	}
	return $result;
}

if ( 'rollback' === $mode ) {
	if ( ! $backup ) {
		WP_CLI::error( 'No Project 15 backup is present.' );
	}
	$page = get_post( $backup['page_id'] );
	if ( ! $page || 'page' !== $page->post_type || ! get_post_meta( $page->ID, $ownership_key, true ) ) {
		WP_CLI::error( 'The backed-up demo page could not be identified.' );
	}
	if ( isset( $backup['installed_hash'] ) && hash( 'sha256', $page->post_content ) !== $backup['installed_hash'] ) {
		WP_CLI::error( 'The demo page has been edited since setup. Save those changes before restoring it.' );
	}
	nexora_require_success(
		wp_update_post(
			wp_slash(
				array(
					'ID'           => $page->ID,
					'post_content' => $backup['content'],
					'post_status'  => $backup['status'],
				)
			),
			true
		)
	);
	if ( $backup['template'] ) {
		update_post_meta( $page->ID, '_wp_page_template', $backup['template'] );
	} else {
		delete_post_meta( $page->ID, '_wp_page_template' );
	}
	nexora_require_success( wp_update_custom_css_post( preg_replace( $css_pattern, '', $current_css ) ) );
	if ( 'Nexora' === get_option( 'blogname' ) ) {
		update_option( 'blogname', $backup['site_title'] );
	}
	unset( $backup['installed_hash'] );
	update_option( $backup_key, $backup, false );
	WP_CLI::success( "Restored page {$page->ID} and removed the scoped CSS. Import-owned media and templates remain available for reuse." );
	return;
}
if ( 'apply' !== $mode ) {
	WP_CLI::error( 'Use apply or rollback.' );
}

$pages = get_posts(
	array(
		'post_type'      => 'page',
		'post_status'    => array_keys( get_post_stati() ),
		'post_name__in'  => array( 'our-services', 'our-services__trashed' ),
		'posts_per_page' => 2,
	)
);
$page  = $pages[0] ?? null;
if ( $page ) {
	$is_original = 1 === count( $pages ) && 'Our Services' === $page->post_title && 'publish' === $page->post_status
		&& 'd64c4c26cd594e68f7497a7a0010f7499809e2d3edfa0cc9fcea1a55c60de469' === hash( 'sha256', trim( str_replace( "\r\n", "\n", $page->post_content ) ) );
	$is_owned    = 1 === count( $pages ) && $backup && (int) $backup['page_id'] === $page->ID
		&& 'our-services' === $page->post_name && 'Our Services' === $page->post_title && get_post_meta( $page->ID, $ownership_key, true );
	if ( ! $is_original && ! $is_owned ) {
		WP_CLI::error( 'The our-services slug is occupied by a page outside the known Project 15 fixture.' );
	}
	if ( $is_owned && isset( $backup['installed_hash'] ) && $backup['installed_hash'] !== hash( 'sha256', $page->post_content ) ) {
		WP_CLI::error( 'The Nexora page was edited since setup. Save those changes before importing again.' );
	}
} elseif ( $backup ) {
	WP_CLI::error( 'The original demo page is missing. Restore it before applying setup again.' );
}

$fixtures = array(
	$template_slug  => array( 'wp_template', '', 'Nexora Services', 'nexora-template.html' ),
	'nexora-header' => array( 'wp_template_part', 'header', 'Nexora Header', 'nexora-header.html' ),
	'nexora-footer' => array( 'wp_template_part', 'footer', 'Nexora Footer', 'nexora-footer.html' ),
);
foreach ( $fixtures as $slug => list( $type, , , $file ) ) {
	$template = get_block_template( get_stylesheet() . '//' . $slug, $type );
	if ( $template && ! get_post_meta( $template->wp_id, $ownership_key, true ) ) {
		WP_CLI::error( "Template slug already used outside the demo: {$slug}." );
	}
	if ( ! is_readable( __DIR__ . '/' . $file ) ) {
		WP_CLI::error( "Missing template fixture: {$file}." );
	}
}

$content = file_get_contents( __DIR__ . '/our-services.blocks.html' );
$css     = trim( file_get_contents( __DIR__ . '/nexora.css' ) );
$photos  = array(
	'nexora-hero'     => 'A sunlit modern office atrium with glass walls and an open staircase',
	'nexora-approach' => 'Colleagues reviewing plans together at a meeting table',
);
foreach ( $photos as $slug => $alt ) {
	if ( ! is_readable( __DIR__ . "/assets/{$slug}.jpg" ) || 1 !== substr_count( $content, "/nexora-media/{$slug}.jpg" ) ) {
		WP_CLI::error( "Missing or ambiguous photo fixture: {$slug}." );
	}
}

if ( ! $page ) {
	$page = get_post(
		nexora_require_success(
			wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'draft', 'post_title' => 'Our Services', 'post_name' => 'our-services' ), true )
		)
	);
}
if ( ! $backup ) {
	$backup = array(
		'page_id'    => $page->ID,
		'content'    => $page->post_content,
		'status'     => $page->post_status,
		'template'   => get_page_template_slug( $page ),
		'site_title' => get_option( 'blogname' ),
	);
	add_option( $backup_key, $backup, '', false );
}
update_post_meta( $page->ID, $ownership_key, true );

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/media.php';

foreach ( $photos as $slug => $alt ) {
	$attachments = get_posts(
		array(
			'post_type'   => 'attachment',
			'post_status' => 'inherit',
			'meta_key'    => $ownership_key,
			'meta_value'  => $slug,
			'numberposts' => 1,
		)
	);
	$id = $attachments ? $attachments[0]->ID : 0;
	if ( ! $id ) {
		$source = __DIR__ . "/assets/{$slug}.jpg";
		$temp   = wp_tempnam( $source );
		if ( ! $temp || ! copy( $source, $temp ) ) {
			WP_CLI::error( "Could not stage photo: {$slug}." );
		}
		$upload = media_handle_sideload( array( 'name' => "{$slug}.jpg", 'tmp_name' => $temp ), $page->ID );
		if ( is_wp_error( $upload ) ) {
			wp_delete_file( $temp );
		}
		$id = nexora_require_success( $upload );
		update_post_meta( $id, $ownership_key, $slug );
		update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	}
	$url = wp_get_attachment_url( $id );
	if ( ! $url || ! is_file( get_attached_file( $id ) ) ) {
		WP_CLI::error( "The owned Media Library image is unavailable: {$slug}." );
	}
	$content = str_replace( "/nexora-media/{$slug}.jpg", esc_url_raw( $url ), $content );
	$content = str_replace( 'src="' . esc_url_raw( $url ) . '"', 'src="' . esc_url_raw( $url ) . '" class="wp-image-' . $id . '"', $content );
	$content = str_replace( '"className":"' . ( 'nexora-hero' === $slug ? 'nexora-hero-image' : 'nexora-approach-image' ) . '"', '"id":' . $id . ',"className":"' . ( 'nexora-hero' === $slug ? 'nexora-hero-image' : 'nexora-approach-image' ) . '"', $content );
}

foreach ( $fixtures as $slug => list( $type, $area, $title, $file ) ) {
	$existing = get_block_template( get_stylesheet() . '//' . $slug, $type );
	$template = array(
		'post_type'    => $type,
		'post_name'    => $slug,
		'post_title'   => $title,
		'post_status'  => 'publish',
		'post_content' => file_get_contents( __DIR__ . '/' . $file ),
	);
	if ( $existing ) {
		$template['ID'] = $existing->wp_id;
	}
	$id = nexora_require_success( wp_insert_post( wp_slash( $template ), true ) );
	update_post_meta( $id, $ownership_key, true );
	nexora_require_success( wp_set_object_terms( $id, get_stylesheet(), 'wp_theme' ) );
	if ( $area ) {
		nexora_require_success( wp_set_object_terms( $id, $area, 'wp_template_part_area' ) );
	}
}

$other_css = rtrim( preg_replace( $css_pattern, '', $current_css ) );
nexora_require_success( wp_update_custom_css_post( ( $other_css ? $other_css . "\n\n" : '' ) . $css ) );
update_option( 'blogname', 'Nexora' );
update_post_meta( $page->ID, '_wp_page_template', $template_slug );
nexora_require_success(
	wp_update_post(
		wp_slash( array( 'ID' => $page->ID, 'post_name' => 'our-services', 'post_status' => 'publish', 'post_content' => $content ) ),
		true
	)
);
$backup['installed_hash'] = hash( 'sha256', get_post( $page->ID )->post_content );
update_option( $backup_key, $backup, false );
WP_CLI::success( "Nexora page {$page->ID} published at " . get_permalink( $page->ID ) );
