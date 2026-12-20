<?php
/**
 * Plugin Name: Custom Gutenberg Blocks
 * Description: Native blocks for calls to action, feature cards, and curated post grids.
 * Version: 0.1.0
 * Requires at least: 6.8
 * Requires PHP: 8.3
 * Author: Vasilis Zisis
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/old-licenses/gpl-2.0.html
 * Text Domain: custom-gutenberg-blocks
 * Domain Path: /languages
 *
 * @package VZ_Blocks
 */

namespace VZ_Blocks;

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/includes/posts-grid.php';
require_once __DIR__ . '/includes/featured-content-grid.php';

/**
 * Register the built block collection and its translations.
 */
function register_blocks(): void {
	load_plugin_textdomain( 'custom-gutenberg-blocks', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );

	$build    = __DIR__ . '/build';
	$manifest = $build . '/blocks-manifest.php';

	if ( ! is_readable( $manifest ) ) {
		add_action( 'admin_notices', __NAMESPACE__ . '\missing_build_notice' );
		return;
	}

	wp_register_block_types_from_metadata_collection( $build, $manifest );

	foreach ( array( 'call-to-action', 'feature-card', 'dynamic-posts-grid', 'featured-content-grid' ) as $slug ) {
		$type = \WP_Block_Type_Registry::get_instance()->get_registered( 'vz-blocks/' . $slug );
		foreach ( $type->editor_script_handles ?? array() as $handle ) {
			wp_set_script_translations( $handle, 'custom-gutenberg-blocks', __DIR__ . '/languages' );
		}
	}
}
add_action( 'init', __NAMESPACE__ . '\register_blocks' );

/**
 * Explain how to prepare a source checkout.
 */
function missing_build_notice(): void {
	if ( ! current_user_can( 'activate_plugins' ) ) {
		return;
	}

	printf(
		'<div class="notice notice-warning"><p>%s</p></div>',
		esc_html__( 'Custom Gutenberg Blocks assets are missing. Run npm ci and npm run build in the plugin directory, or install the packaged ZIP.', 'custom-gutenberg-blocks' )
	);
}
