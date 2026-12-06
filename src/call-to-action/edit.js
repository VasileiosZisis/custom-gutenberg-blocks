import {
	AlignmentToolbar,
	BlockControls,
	InspectorControls,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import ActionLinkControls from '../shared/action-link-controls';
import { normalizeLinkUrl } from '../shared/link-url';

export default function Edit( { attributes, setAttributes } ) {
	const { heading, body, linkLabel, linkUrl, textAlignment } = attributes;
	const alignment = [ 'left', 'center', 'right' ].includes( textAlignment )
		? textAlignment
		: undefined;
	const blockProps = useBlockProps( {
		style: { textAlign: alignment },
	} );

	return (
		<>
			<BlockControls group="block">
				<AlignmentToolbar
					value={ alignment }
					onChange={ ( value ) =>
						setAttributes( { textAlignment: value } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Content', 'custom-gutenberg-blocks' ) }>
					<p>
						{ __(
							'The headline is a level 2 heading. Place the call to action beneath the page title or as a new section.',
							'custom-gutenberg-blocks'
						) }
					</p>
				</PanelBody>
				<ActionLinkControls { ...{ attributes, setAttributes } } />
			</InspectorControls>
			<div { ...blockProps }>
				<RichText
					tagName="h2"
					className="vz-cta__heading"
					allowedFormats={ [] }
					value={ heading }
					onChange={ ( value ) =>
						setAttributes( { heading: value } )
					}
					placeholder={ __(
						'Write a headline…',
						'custom-gutenberg-blocks'
					) }
					aria-label={ __(
						'Call to action headline',
						'custom-gutenberg-blocks'
					) }
				/>
				<RichText
					tagName="p"
					className="vz-cta__body"
					allowedFormats={ [ 'core/bold', 'core/italic' ] }
					value={ body }
					onChange={ ( value ) => setAttributes( { body: value } ) }
					placeholder={ __(
						'Add supporting text…',
						'custom-gutenberg-blocks'
					) }
					aria-label={ __(
						'Call to action supporting text',
						'custom-gutenberg-blocks'
					) }
				/>
				{ linkLabel.trim() && normalizeLinkUrl( linkUrl ) && (
					<span className="vz-cta__link">{ linkLabel.trim() }</span>
				) }
			</div>
		</>
	);
}
