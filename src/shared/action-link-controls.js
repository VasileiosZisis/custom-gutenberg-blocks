// WordPress 6.8 exposes its native link picker under this export.
// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
import { __experimentalLinkControl as LinkControl } from '@wordpress/block-editor';
import { Button, PanelBody, Popover, TextControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { normalizeLinkUrl } from './link-url';

export default function ActionLinkControls( { attributes, setAttributes } ) {
	const { linkLabel, linkUrl } = attributes;
	const [ isEditing, setIsEditing ] = useState( false );
	const [ anchor, setAnchor ] = useState( null );
	const [ invalid, setInvalid ] = useState( false );

	return (
		<PanelBody title={ __( 'Link', 'custom-gutenberg-blocks' ) }>
			<TextControl
				label={ __( 'Link text', 'custom-gutenberg-blocks' ) }
				value={ linkLabel }
				onChange={ ( value ) => setAttributes( { linkLabel: value } ) }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			<Button
				ref={ setAnchor }
				variant="secondary"
				aria-expanded={ isEditing }
				onClick={ () => setIsEditing( ! isEditing ) }
			>
				{ linkUrl
					? __( 'Edit destination', 'custom-gutenberg-blocks' )
					: __( 'Set destination', 'custom-gutenberg-blocks' ) }
			</Button>
			{ linkUrl && (
				<p className="vz-blocks-link-destination">{ linkUrl }</p>
			) }
			{ invalid && (
				<p role="alert">
					{ __(
						'Enter a valid web address, site path, or section link.',
						'custom-gutenberg-blocks'
					) }
				</p>
			) }
			{ isEditing && (
				<Popover
					anchor={ anchor }
					placement="bottom-end"
					onClose={ () => setIsEditing( false ) }
					aria-label={ __(
						'Link destination',
						'custom-gutenberg-blocks'
					) }
				>
					<LinkControl
						value={ { url: linkUrl } }
						settings={ [] }
						onChange={ ( { url } ) => {
							const normalized = normalizeLinkUrl( url );
							if ( url && ! normalized ) {
								setInvalid( true );
								setIsEditing( false );
								return;
							}

							setAttributes( { linkUrl: normalized } );
							setInvalid( false );
							setIsEditing( false );
						} }
						onRemove={ () => {
							setAttributes( { linkUrl: '' } );
							setInvalid( false );
							setIsEditing( false );
						} }
					/>
				</Popover>
			) }
		</PanelBody>
	);
}
