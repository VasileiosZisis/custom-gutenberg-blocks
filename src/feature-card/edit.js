import {
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import ActionLinkControls from '../shared/action-link-controls';
import { normalizeLinkUrl } from '../shared/link-url';
import { getCardPresentation, getImageUrl } from './presentation';

const EMPTY_IMAGE = {
	mediaId: 0,
	mediaUrl: '',
	mediaAlt: '',
	mediaWidth: 0,
	mediaHeight: 0,
};

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const {
		heading,
		body,
		headingLevel,
		mediaId,
		mediaAlt,
		imagePosition,
		tone,
		linkLabel,
		linkUrl,
	} = attributes;
	const { className, headingTag, imageUrl, dimensions } =
		getCardPresentation( attributes );
	const blockProps = useBlockProps( { className } );

	function selectImage( media ) {
		const source = media.sizes?.large ?? media;
		const mediaUrl = getImageUrl( source.url );

		if ( mediaUrl ) {
			setAttributes( {
				mediaId: media.id,
				mediaUrl,
				mediaAlt: media.alt ?? '',
				mediaWidth: Number( source.width ) || 0,
				mediaHeight: Number( source.height ) || 0,
			} );
		}
	}

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __(
						'Layout and appearance',
						'custom-gutenberg-blocks'
					) }
				>
					<SelectControl
						label={ __(
							'Heading level',
							'custom-gutenberg-blocks'
						) }
						value={ headingLevel }
						options={ [ 2, 3, 4, 5, 6 ].map( ( level ) => ( {
							value: level,
							label: sprintf(
								/* translators: %d is the heading level. */
								__( 'Heading %d', 'custom-gutenberg-blocks' ),
								level
							),
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( { headingLevel: Number( value ) } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __(
							'Image position',
							'custom-gutenberg-blocks'
						) }
						value={ imagePosition }
						options={ [
							{
								label: __(
									'Above text',
									'custom-gutenberg-blocks'
								),
								value: 'top',
							},
							{
								label: __(
									'Beside text',
									'custom-gutenberg-blocks'
								),
								value: 'start',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { imagePosition: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Accent', 'custom-gutenberg-blocks' ) }
						value={ tone }
						options={ [
							{
								label: __(
									'Neutral',
									'custom-gutenberg-blocks'
								),
								value: 'neutral',
							},
							{
								label: __( 'Teal', 'custom-gutenberg-blocks' ),
								value: 'accent',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { tone: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				{ imageUrl && (
					<PanelBody
						title={ __( 'Image', 'custom-gutenberg-blocks' ) }
					>
						<TextControl
							label={ __(
								'Alternative text',
								'custom-gutenberg-blocks'
							) }
							help={ __(
								'Describe the image, or leave this blank if it is decorative.',
								'custom-gutenberg-blocks'
							) }
							value={ mediaAlt }
							onChange={ ( value ) =>
								setAttributes( { mediaAlt: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<MediaUploadCheck>
							<div className="vz-feature-card-media-controls">
								<MediaUpload
									allowedTypes={ [ 'image' ] }
									value={ mediaId }
									onSelect={ selectImage }
									render={ ( { open } ) => (
										<Button
											variant="secondary"
											onClick={ open }
										>
											{ __(
												'Replace image',
												'custom-gutenberg-blocks'
											) }
										</Button>
									) }
								/>
								<Button
									variant="tertiary"
									isDestructive
									onClick={ () =>
										setAttributes( EMPTY_IMAGE )
									}
								>
									{ __(
										'Remove image',
										'custom-gutenberg-blocks'
									) }
								</Button>
							</div>
						</MediaUploadCheck>
					</PanelBody>
				) }
				<ActionLinkControls { ...{ attributes, setAttributes } } />
			</InspectorControls>
			<div { ...blockProps }>
				<div className="vz-feature-card__layout">
					{ imageUrl && (
						<img
							className="vz-feature-card__image"
							src={ imageUrl }
							alt={ mediaAlt }
							{ ...dimensions }
						/>
					) }
					<div className="vz-feature-card__content">
						{ ! imageUrl && isSelected && (
							<MediaUploadCheck>
								<MediaUpload
									allowedTypes={ [ 'image' ] }
									onSelect={ selectImage }
									render={ ( { open } ) => (
										<Button
											variant="secondary"
											onClick={ open }
										>
											{ __(
												'Add image',
												'custom-gutenberg-blocks'
											) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
						) }
						<RichText
							tagName={ headingTag }
							className="vz-feature-card__heading"
							allowedFormats={ [] }
							value={ heading }
							onChange={ ( value ) =>
								setAttributes( { heading: value } )
							}
							placeholder={ __(
								'Name your feature…',
								'custom-gutenberg-blocks'
							) }
							aria-label={ __(
								'Feature heading',
								'custom-gutenberg-blocks'
							) }
						/>
						<RichText
							tagName="p"
							className="vz-feature-card__body"
							allowedFormats={ [ 'core/bold', 'core/italic' ] }
							value={ body }
							onChange={ ( value ) =>
								setAttributes( { body: value } )
							}
							placeholder={ __(
								'Explain what it offers…',
								'custom-gutenberg-blocks'
							) }
							aria-label={ __(
								'Feature description',
								'custom-gutenberg-blocks'
							) }
						/>
						{ normalizeLinkUrl( linkUrl ) && linkLabel.trim() && (
							<span className="vz-feature-card__link">
								{ linkLabel.trim() }
							</span>
						) }
					</div>
				</div>
			</div>
		</>
	);
}
