<?php
/**
 * Featured Content Grid template.
 *
 * @package VZ_Blocks
 *
 * @var \WP_Block $block Current block instance.
 */

namespace VZ_Blocks;

defined( 'ABSPATH' ) || exit;

// Core can replace malformed stored attributes with metadata defaults before rendering.
$settings   = get_featured_grid_settings( $block->parsed_block['attrs'] ?? array() );
$category   = get_featured_grid_category( $settings['categoryId'] );
$entries    = get_featured_grid_posts( $settings, $category );
$is_preview = true === ( $block->context['vz-blocks/featured-grid-editor-preview'] ?? false );
$titles     = array_combine( array_column( $entries, 'ID' ), array_map( __NAMESPACE__ . '\\get_featured_grid_title', $entries ) );

if ( $is_preview ) {
	$candidates = array();
	foreach ( $entries as $entry ) {
		$candidates[] = array(
			'id'    => $entry->ID,
			'title' => $titles[ $entry->ID ],
		);
	}
	printf( '<div hidden data-vz-featured-grid-candidates="%s"></div>', esc_attr( wp_json_encode( $candidates, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ) );
}

if ( ! $entries ) {
	return;
}

$groups    = get_featured_grid_groups( $entries, $settings );
$has_title = '' !== $settings['sectionHeading'];
$wrapper   = $has_title ? 'section' : 'div';
$heading   = $has_title ? 'h3' : 'h2';
$detailed  = 'detailed' === $settings['cardDetails'];

$wrapper_attributes = array( 'class' => 'vz-featured-grid is-layout-' . $settings['layout'] . ' is-details-' . $settings['cardDetails'] );

if ( $is_preview ) {
	$wrapper_attributes['data-vz-featured-grid-preview'] = 'articles';
}

$image_tags = array(
	'img' => array_fill_keys(
		array( 'alt', 'class', 'decoding', 'fetchpriority', 'height', 'loading', 'sizes', 'src', 'srcset', 'width' ),
		true
	),
);
?>
<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WordPress escapes the wrapper attributes. ?>
<<?php echo esc_html( $wrapper ); ?> <?php echo get_block_wrapper_attributes( $wrapper_attributes ); ?>>
	<?php if ( ! $is_preview && ( $has_title || '' !== $settings['sectionDescription'] ) ) : ?>
		<header class="vz-featured-grid__header">
			<?php if ( $has_title ) : ?>
				<h2><?php echo esc_html( $settings['sectionHeading'] ); ?></h2>
			<?php endif; ?>
			<?php if ( '' !== $settings['sectionDescription'] ) : ?>
				<p><?php echo esc_html( $settings['sectionDescription'] ); ?></p>
			<?php endif; ?>
		</header>
	<?php endif; ?>
	<?php foreach ( $groups as $group_role => $cards ) : ?>
		<div class="vz-featured-grid__<?php echo esc_attr( $group_role ); ?>">
			<?php foreach ( $cards as $index => $entry ) : ?>
				<?php
				$featured    = 'primary' === $group_role && 0 === $index;
				$entry_title = $titles[ $entry->ID ];
				$label       = get_featured_grid_category_label( $entry, $category );
				$url         = get_featured_grid_http_url( get_permalink( $entry ) );
				$excerpt     = $detailed ? get_featured_grid_excerpt( $entry ) : '';
				$date        = $detailed ? get_post_datetime( $entry ) : false;
				?>
				<article class="vz-featured-grid__card<?php echo $featured ? ' is-featured' : ''; ?>">
					<?php echo wp_kses( get_featured_grid_image( $entry ), $image_tags ); ?>
					<div class="vz-featured-grid__body">
						<?php if ( $featured ) : ?>
							<p class="vz-featured-grid__indicator"><?php esc_html_e( 'Featured', 'custom-gutenberg-blocks' ); ?></p>
						<?php endif; ?>
						<?php if ( '' !== $label || $date ) : ?>
							<div class="vz-featured-grid__meta">
								<?php if ( '' !== $label ) : ?>
									<p class="vz-featured-grid__category"><?php echo esc_html( $label ); ?></p>
								<?php endif; ?>
								<?php if ( $date ) : ?>
									<time datetime="<?php echo esc_attr( $date->format( DATE_W3C ) ); ?>"><?php echo esc_html( get_the_date( '', $entry ) ); ?></time>
								<?php endif; ?>
							</div>
						<?php endif; ?>
						<<?php echo esc_html( $heading ); ?> class="vz-featured-grid__title"><?php echo esc_html( $entry_title ); ?></<?php echo esc_html( $heading ); ?>>
						<?php if ( '' !== $excerpt ) : ?>
							<p class="vz-featured-grid__excerpt"><?php echo esc_html( $excerpt ); ?></p>
						<?php endif; ?>
						<?php if ( '' !== $url && $is_preview ) : ?>
							<span class="vz-featured-grid__link"><?php esc_html_e( 'Read article', 'custom-gutenberg-blocks' ); ?></span>
						<?php elseif ( '' !== $url ) : ?>
							<?php
							$link_label = __( 'Read article', 'custom-gutenberg-blocks' );
							/* translators: %1$s: visible link label, %2$s: article title. */
							$link_name = sprintf( __( '%1$s: %2$s', 'custom-gutenberg-blocks' ), $link_label, $entry_title );
							?>
							<a class="vz-featured-grid__link" href="<?php echo esc_url( $url ); ?>" aria-label="<?php echo esc_attr( $link_name ); ?>"><?php echo esc_html( $link_label ); ?></a>
						<?php endif; ?>
					</div>
				</article>
			<?php endforeach; ?>
		</div>
	<?php endforeach; ?>
</<?php echo esc_html( $wrapper ); ?>>
