import { useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

export default function Edit() {
	const blockProps = useBlockProps();

	return (
		<div { ...blockProps }>
			<p className="vz-featured-grid-placeholder">
				{ __(
					'Featured Content Grid displays published posts on the site.',
					'custom-gutenberg-blocks'
				) }
			</p>
		</div>
	);
}
