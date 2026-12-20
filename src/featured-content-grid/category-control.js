import { Button, SelectControl } from '@wordpress/components';
// WordPress supplies these externals through the generated editor dependencies.
// eslint-disable-next-line import/no-unresolved -- Core Data is loaded by WordPress.
import { store as coreStore } from '@wordpress/core-data';
// eslint-disable-next-line import/no-extraneous-dependencies -- This is a WordPress runtime external.
import { useDispatch, useSelect } from '@wordpress/data';
// eslint-disable-next-line import/no-extraneous-dependencies -- This is a WordPress runtime external.
import { decodeEntities } from '@wordpress/html-entities';
import { __, sprintf } from '@wordpress/i18n';
import { getCategoryRequest, readCategoryPages } from './category-data';

export default function CategoryControl( { categoryId, onChange } ) {
	const [ status, page, ...terms ] = useSelect(
		( select ) => readCategoryPages( select( coreStore ) ),
		[]
	);
	const { invalidateResolution } = useDispatch( coreStore );
	const names = new Map();
	const categories = terms.map( ( { id, name } ) => {
		const label = decodeEntities( name );
		names.set( label, ( names.get( label ) || 0 ) + 1 );
		return { id, label };
	} );
	categories.sort(
		( left, right ) =>
			left.label.localeCompare( right.label ) || left.id - right.id
	);

	const unresolved =
		categoryId > 0 && ! categories.some( ( { id } ) => id === categoryId );
	const options = [
		{
			value: '0',
			label: __( 'All categories', 'custom-gutenberg-blocks' ),
		},
	];

	if ( unresolved ) {
		options.push( {
			value: String( categoryId ),
			label:
				status === 'success'
					? __( 'Unavailable category', 'custom-gutenberg-blocks' )
					: __( 'Saved category', 'custom-gutenberg-blocks' ),
			disabled: true,
		} );
	}

	for ( const { id, label } of categories ) {
		options.push( {
			value: String( id ),
			label:
				names.get( label ) > 1
					? sprintf(
							/* translators: %1$s: category name, %2$d: category ID. */
							__( '%1$s (ID %2$d)', 'custom-gutenberg-blocks' ),
							label,
							id
						)
					: label,
		} );
	}

	let message = '';
	if ( status === 'loading' ) {
		message = __( 'Loading categories…', 'custom-gutenberg-blocks' );
	} else if ( status === 'error' ) {
		message = __(
			'Categories could not be loaded. Your selection has been kept.',
			'custom-gutenberg-blocks'
		);
	} else if ( unresolved ) {
		message = __(
			'The selected category is unavailable. Choose another category or All categories.',
			'custom-gutenberg-blocks'
		);
	}

	return (
		<>
			<SelectControl
				label={ __( 'Category', 'custom-gutenberg-blocks' ) }
				value={ String( categoryId ) }
				options={ options }
				onChange={ ( value ) => {
					if (
						options.some(
							( option ) =>
								option.value === value && ! option.disabled
						)
					) {
						onChange( Number( value ) );
					}
				} }
				__next40pxDefaultSize
				__nextHasNoMarginBottom
			/>
			<p className="vz-featured-grid-control-status" role="status">
				{ message }
			</p>
			{ status === 'error' && (
				<Button
					variant="secondary"
					onClick={ () =>
						invalidateResolution(
							'getEntityRecords',
							getCategoryRequest( page )
						)
					}
				>
					{ __( 'Retry categories', 'custom-gutenberg-blocks' ) }
				</Button>
			) }
		</>
	);
}
