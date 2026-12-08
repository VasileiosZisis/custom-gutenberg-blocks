<?php
/**
 * Dynamic Posts Grid template.
 *
 * @package VZ_Blocks
 *
 * @var array $attributes Block attributes.
 * @var \WP_Block $block Current block instance.
 */

namespace VZ_Blocks;

defined( 'ABSPATH' ) || exit;

$settings   = get_grid_settings( $attributes );
$grid_posts = get_grid_posts( $settings );

if ( ! $grid_posts ) {
	return;
}

$heading    = 'h' . $settings['headingLevel'];
$is_preview = ! empty( $block->context['vz-blocks/grid-editor-preview'] );

$image_tags = array(
	'img' => array_fill_keys(
		array(
			'alt',
			'class',
			'decoding',
			'fetchpriority',
			'height',
			'loading',
			'sizes',
			'src',
			'srcset',
			'width',
		),
		true
	),
);
?>
<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WordPress escapes the wrapper attributes. ?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => 'vz-posts-grid is-columns-' . $settings['columns'] ) ); ?>>
	<ul class="vz-posts-grid__items" role="list">
		<?php foreach ( $grid_posts as $entry ) : ?>
			<?php
			$entry_title = wp_strip_all_tags( get_the_title( $entry ), true );
			$entry_title = '' === $entry_title ? __( 'Untitled post', 'custom-gutenberg-blocks' ) : $entry_title;
			$entry_url   = $is_preview ? '' : esc_url( get_permalink( $entry ), null, 'db' );
			$excerpt     = $settings['showExcerpt'] ? wp_strip_all_tags( $entry->post_excerpt, true ) : '';
			?>
			<li class="vz-posts-grid__item">
				<?php
				if ( $settings['showImage'] ) {
					echo wp_kses(
						get_the_post_thumbnail( $entry, 'medium_large', array( 'class' => 'vz-posts-grid__image' ) ),
						$image_tags
					);
				}
				?>
				<div class="vz-posts-grid__content">
					<<?php echo esc_html( $heading ); ?> class="vz-posts-grid__heading">
						<?php if ( $is_preview ) : ?>
							<span class="vz-posts-grid__preview-title"><?php echo esc_html( $entry_title ); ?></span>
						<?php elseif ( '' !== $entry_url ) : ?>
							<a href="<?php echo esc_url( $entry_url ); ?>"><?php echo esc_html( $entry_title ); ?></a>
						<?php else : ?>
							<?php echo esc_html( $entry_title ); ?>
						<?php endif; ?>
					</<?php echo esc_html( $heading ); ?>>
					<?php if ( $settings['showDate'] ) : ?>
						<time class="vz-posts-grid__date" datetime="<?php echo esc_attr( get_post_time( DATE_W3C, false, $entry ) ); ?>">
							<?php echo esc_html( get_the_date( '', $entry ) ); ?>
						</time>
					<?php endif; ?>
					<?php if ( '' !== $excerpt ) : ?>
						<p class="vz-posts-grid__excerpt"><?php echo esc_html( $excerpt ); ?></p>
					<?php endif; ?>
				</div>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
