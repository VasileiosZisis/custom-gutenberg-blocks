import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import CategoryControl from './category-control';
import FeaturedControl from './featured-control';

export default function Inspector( { attributes, setAttributes, candidates } ) {
	return (
		<InspectorControls>
			<PanelBody
				title={ __( 'Content settings', 'custom-gutenberg-blocks' ) }
			>
				<CategoryControl
					categoryId={ attributes.categoryId }
					onChange={ ( categoryId ) =>
						setAttributes( { categoryId } )
					}
				/>
				<SelectControl
					label={ __( 'Article count', 'custom-gutenberg-blocks' ) }
					value={ String( attributes.postsPerPage ) }
					options={ [
						{
							label: __(
								'3 articles',
								'custom-gutenberg-blocks'
							),
							value: '3',
						},
						{
							label: __(
								'5 articles',
								'custom-gutenberg-blocks'
							),
							value: '5',
						},
						{
							label: __(
								'7 articles',
								'custom-gutenberg-blocks'
							),
							value: '7',
						},
					] }
					onChange={ ( value ) =>
						setAttributes( { postsPerPage: Number( value ) } )
					}
					__next40pxDefaultSize
					__nextHasNoMarginBottom
				/>
				<SelectControl
					label={ __( 'Sort order', 'custom-gutenberg-blocks' ) }
					value={ attributes.order }
					options={ [
						{
							label: __(
								'Newest first',
								'custom-gutenberg-blocks'
							),
							value: 'desc',
						},
						{
							label: __(
								'Oldest first',
								'custom-gutenberg-blocks'
							),
							value: 'asc',
						},
					] }
					onChange={ ( order ) => setAttributes( { order } ) }
					__next40pxDefaultSize
					__nextHasNoMarginBottom
				/>
			</PanelBody>
			<PanelBody
				title={ __( 'Featured article', 'custom-gutenberg-blocks' ) }
			>
				<FeaturedControl
					attributes={ attributes }
					setAttributes={ setAttributes }
					candidates={ candidates }
				/>
			</PanelBody>
			<PanelBody title={ __( 'Appearance', 'custom-gutenberg-blocks' ) }>
				<SelectControl
					label={ __( 'Layout', 'custom-gutenberg-blocks' ) }
					value={ attributes.layout }
					options={ [
						{
							label: __(
								'Featured editorial',
								'custom-gutenberg-blocks'
							),
							value: 'featured',
						},
						{
							label: __(
								'Uniform grid',
								'custom-gutenberg-blocks'
							),
							value: 'grid',
						},
					] }
					onChange={ ( layout ) => setAttributes( { layout } ) }
					__next40pxDefaultSize
					__nextHasNoMarginBottom
				/>
				<SelectControl
					label={ __( 'Card details', 'custom-gutenberg-blocks' ) }
					value={ attributes.cardDetails }
					options={ [
						{
							label: __( 'Compact', 'custom-gutenberg-blocks' ),
							value: 'compact',
						},
						{
							label: __( 'Detailed', 'custom-gutenberg-blocks' ),
							value: 'detailed',
						},
					] }
					help={
						attributes.cardDetails === 'compact'
							? __(
									'Shows the featured image when available, category, title, and Read article link.',
									'custom-gutenberg-blocks'
								)
							: __(
									'Also shows the publication date and a short excerpt when available.',
									'custom-gutenberg-blocks'
								)
					}
					onChange={ ( cardDetails ) =>
						setAttributes( { cardDetails } )
					}
					__next40pxDefaultSize
					__nextHasNoMarginBottom
				/>
			</PanelBody>
		</InspectorControls>
	);
}
