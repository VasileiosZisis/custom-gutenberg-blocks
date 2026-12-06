import { RichText, useBlockProps } from '@wordpress/block-editor';
import { normalizeLinkUrl } from '../shared/link-url';
import { getCardPresentation } from './presentation';

export default function save( { attributes } ) {
	const { heading, body, mediaAlt, linkLabel, linkUrl } = attributes;
	const { className, headingTag, imageUrl, dimensions } =
		getCardPresentation( attributes );
	const href = normalizeLinkUrl( linkUrl );
	const label = linkLabel.trim();
	const hasLink = href && label;
	const hasText = heading || body || hasLink;
	const blockProps = useBlockProps.save( { className } );

	return (
		<div { ...blockProps }>
			{ ( imageUrl || hasText ) && (
				<div className="vz-feature-card__layout">
					{ imageUrl && (
						<img
							className="vz-feature-card__image"
							src={ imageUrl }
							alt={ mediaAlt }
							{ ...dimensions }
						/>
					) }
					{ hasText && (
						<div className="vz-feature-card__content">
							{ heading && (
								<RichText.Content
									tagName={ headingTag }
									className="vz-feature-card__heading"
									value={ heading }
								/>
							) }
							{ body && (
								<RichText.Content
									tagName="p"
									className="vz-feature-card__body"
									value={ body }
								/>
							) }
							{ hasLink && (
								<a
									className="vz-feature-card__link"
									href={ href }
								>
									{ label }
								</a>
							) }
						</div>
					) }
				</div>
			) }
		</div>
	);
}
