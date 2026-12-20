import { PlainText, useBlockProps } from '@wordpress/block-editor';
// eslint-disable-next-line import/no-extraneous-dependencies -- This is a WordPress runtime external.
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import Inspector from './inspector';
import Preview from './preview';
import { limitSectionText } from './section-text';
import useFeaturedGridPreview from './use-featured-grid-preview';

export default function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps();
	const postId = useSelect(
		( select ) => select( 'core/editor' )?.getCurrentPostId(),
		[]
	);
	const preview = useFeaturedGridPreview( postId, attributes );
	const { sectionHeading, sectionDescription } = attributes;
	const displayedHeading =
		sectionHeading === metadata.attributes.sectionHeading.default
			? __( 'Latest insights', 'custom-gutenberg-blocks' )
			: sectionHeading;

	return (
		<>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
				candidates={ preview.candidates }
			/>
			<div { ...blockProps }>
				<div className="vz-featured-grid-editor-header">
					<PlainText
						className="vz-featured-grid-editor-heading"
						aria-label={ __(
							'Section heading',
							'custom-gutenberg-blocks'
						) }
						placeholder={ __(
							'Add a section heading…',
							'custom-gutenberg-blocks'
						) }
						value={ displayedHeading }
						onChange={ ( value ) =>
							setAttributes( {
								sectionHeading: limitSectionText(
									value.replace( /[\r\n]+/g, ' ' ),
									120
								),
							} )
						}
					/>
					<PlainText
						className="vz-featured-grid-editor-description"
						aria-label={ __(
							'Section description',
							'custom-gutenberg-blocks'
						) }
						placeholder={ __(
							'Add a section description…',
							'custom-gutenberg-blocks'
						) }
						value={ sectionDescription }
						onChange={ ( value ) =>
							setAttributes( {
								sectionDescription: limitSectionText(
									value,
									300
								),
							} )
						}
					/>
				</div>
				<Preview { ...preview } />
			</div>
		</>
	);
}
