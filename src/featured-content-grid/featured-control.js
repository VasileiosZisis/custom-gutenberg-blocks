import { RadioControl, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function FeaturedControl( {
	attributes,
	setAttributes,
	candidates,
} ) {
	const { featuredMode, featuredPostId, layout } = attributes;

	if ( layout === 'grid' ) {
		return (
			<p>
				{ __(
					'Featured selection is inactive in the uniform grid. Your selection is kept.',
					'custom-gutenberg-blocks'
				) }
			</p>
		);
	}

	const currentChoice = candidates?.some(
		( { id } ) => id === featuredPostId
	);
	const pending = candidates === null;
	const unavailable = ! pending && featuredPostId > 0 && ! currentChoice;
	let optionLabel = __( 'Choose an article', 'custom-gutenberg-blocks' );
	if ( pending ) {
		optionLabel = __(
			'Waiting for eligible articles',
			'custom-gutenberg-blocks'
		);
	} else if ( unavailable ) {
		optionLabel = __( 'Unavailable article', 'custom-gutenberg-blocks' );
	} else if ( ! candidates.length ) {
		optionLabel = __( 'No eligible articles', 'custom-gutenberg-blocks' );
	}

	const options = [
		{
			label: optionLabel,
			value: String( currentChoice ? 0 : featuredPostId ),
			disabled: true,
		},
		...( candidates || [] ).map( ( { id, title } ) => ( {
			label: title,
			value: String( id ),
		} ) ),
	];

	return (
		<>
			<RadioControl
				label={ __( 'Featured selection', 'custom-gutenberg-blocks' ) }
				selected={ featuredMode }
				options={ [
					{
						label: __(
							'Automatic selection',
							'custom-gutenberg-blocks'
						),
						value: 'auto',
					},
					{
						label: __(
							'Manual selection',
							'custom-gutenberg-blocks'
						),
						value: 'manual',
					},
				] }
				help={
					featuredMode === 'auto'
						? __(
								'The first eligible article in the selected sort order becomes featured.',
								'custom-gutenberg-blocks'
							)
						: __(
								'Choose an article from the current eligible results.',
								'custom-gutenberg-blocks'
							)
				}
				onChange={ ( value ) =>
					setAttributes( { featuredMode: value } )
				}
			/>
			{ featuredMode === 'manual' && (
				<>
					<SelectControl
						label={ __(
							'Eligible article',
							'custom-gutenberg-blocks'
						) }
						value={ String( featuredPostId ) }
						options={ options }
						disabled={ ! candidates?.length }
						onChange={ ( value ) => {
							const id = Number( value );
							if (
								candidates?.some(
									( candidate ) => candidate.id === id
								)
							) {
								setAttributes( { featuredPostId: id } );
							}
						} }
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
					<p
						className="vz-featured-grid-control-status"
						role="status"
					>
						{ pending &&
							__(
								'Waiting for the preview to confirm eligible articles.',
								'custom-gutenberg-blocks'
							) }
						{ unavailable &&
							__(
								'The saved article is unavailable. The first eligible article will be featured when results are available.',
								'custom-gutenberg-blocks'
							) }
					</p>
				</>
			) }
		</>
	);
}
