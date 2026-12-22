import { Notice, Spinner } from '@wordpress/components';
import { RawHTML, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

export default function Preview( { status, html, retry } ) {
	const previewStatus = useRef( null );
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
			<div
				ref={ previewStatus }
				className="vz-featured-grid-preview-status"
				role="status"
				tabIndex={ -1 }
				aria-label={ __(
					'Article preview status',
					'custom-gutenberg-blocks'
				) }
			>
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
							onClick: () => {
								// The error action unmounts while retrying.
								previewStatus.current.focus();
								retry();
							},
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
