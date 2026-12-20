import { Notice, Spinner } from '@wordpress/components';
import { RawHTML } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

export default function Preview( { status, html, retry } ) {
	const pending = status === 'loading' || status === 'refreshing';
	let message = '';
	if ( status === 'loading' ) {
		message = __( 'Loading article preview…', 'custom-gutenberg-blocks' );
	} else if ( status === 'refreshing' ) {
		message = __(
			'Refreshing article preview…',
			'custom-gutenberg-blocks'
		);
	} else if ( status === 'empty' ) {
		message = __(
			'No eligible articles match these settings.',
			'custom-gutenberg-blocks'
		);
	}

	return (
		<>
			<div className="vz-featured-grid-preview-status" role="status">
				{ pending && <Spinner /> }
				{ message }
			</div>
			{ status === 'error' && (
				<Notice
					status="error"
					isDismissible={ false }
					actions={ [
						{
							label: __(
								'Retry preview',
								'custom-gutenberg-blocks'
							),
							onClick: retry,
						},
					] }
				>
					{ html
						? __(
								'The article preview could not be updated. The previous preview is still shown.',
								'custom-gutenberg-blocks'
							)
						: __(
								'The article preview could not be loaded.',
								'custom-gutenberg-blocks'
							) }
				</Notice>
			) }
			<div
				aria-busy={ pending }
				className="vz-featured-grid-editor-preview"
			>
				{ html && <RawHTML>{ html }</RawHTML> }
			</div>
		</>
	);
}
