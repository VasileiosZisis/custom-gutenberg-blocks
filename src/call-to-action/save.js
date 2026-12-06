import { RichText, useBlockProps } from '@wordpress/block-editor';
import { normalizeLinkUrl } from '../shared/link-url';

export default function save( { attributes } ) {
	const { heading, body, linkLabel, linkUrl, textAlignment } = attributes;
	const href = normalizeLinkUrl( linkUrl );
	const label = linkLabel.trim();
	const alignment = [ 'left', 'center', 'right' ].includes( textAlignment )
		? textAlignment
		: undefined;

	return (
		<div { ...useBlockProps.save( { style: { textAlign: alignment } } ) }>
			{ heading && (
				<RichText.Content
					tagName="h2"
					className="vz-cta__heading"
					value={ heading }
				/>
			) }
			{ body && (
				<RichText.Content
					tagName="p"
					className="vz-cta__body"
					value={ body }
				/>
			) }
			{ href && label && (
				<a className="vz-cta__link" href={ href }>
					{ label }
				</a>
			) }
		</div>
	);
}
