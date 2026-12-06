import { speak } from '@wordpress/a11y';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	PanelBody,
	Placeholder,
	RangeControl,
	SelectControl,
	Spinner,
	ToggleControl,
} from '@wordpress/components';
import { useEffect, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';

function PreviewMessage( { children, isLoading = false } ) {
	useEffect( () => {
		// Core can briefly show the empty placeholder before starting a request.
		const timer = setTimeout( () => speak( children ), 100 );
		return () => clearTimeout( timer );
	}, [ children ] );

	return (
		<Placeholder
			label={ __( 'Dynamic Posts Grid', 'custom-gutenberg-blocks' ) }
		>
			<div className="vz-grid-preview__message">
				{ isLoading && <Spinner /> }
				{ children }
			</div>
		</Placeholder>
	);
}

function EmptyPreview() {
	return (
		<PreviewMessage>
			{ __(
				'No published posts match this source.',
				'custom-gutenberg-blocks'
			) }
		</PreviewMessage>
	);
}

function LoadingPreview() {
	return (
		<PreviewMessage isLoading>
			{ __( 'Loading preview…', 'custom-gutenberg-blocks' ) }
		</PreviewMessage>
	);
}

function ErrorPreview() {
	return (
		<PreviewMessage>
			{ __(
				'Preview unavailable. Save your changes and check the published page, or reload the editor to try again.',
				'custom-gutenberg-blocks'
			) }
		</PreviewMessage>
	);
}

export default function Edit( { attributes, setAttributes } ) {
	const {
		postType,
		postsPerPage,
		columns,
		orderBy,
		order,
		headingLevel,
		showImage,
		showDate,
		showExcerpt,
	} = attributes;
	const settingsKey = JSON.stringify( {
		postType,
		postsPerPage,
		columns,
		orderBy,
		order,
		headingLevel,
		showImage,
		showDate,
		showExcerpt,
	} );
	const [ previewKey, setPreviewKey ] = useState( settingsKey );

	useEffect( () => {
		// Start each Core render with settled settings so pending responses
		// from an earlier selection cannot replace its result.
		const timer = setTimeout( () => setPreviewKey( settingsKey ), 300 );
		return () => clearTimeout( timer );
	}, [ settingsKey ] );

	const postTypes = window.vzBlocksPostsGrid ?? [
		{ label: __( 'Posts', 'custom-gutenberg-blocks' ), value: 'post' },
	];
	const isAvailable = postTypes.some(
		( option ) => option.value === postType
	);
	const options = isAvailable
		? postTypes
		: [
				{
					label: sprintf(
						/* translators: %s is the slug of the unavailable post type. */
						__(
							'Unavailable source (%s)',
							'custom-gutenberg-blocks'
						),
						postType
					),
					value: postType,
				},
				...postTypes,
			];
	const blockProps = useBlockProps();

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Query', 'custom-gutenberg-blocks' ) }>
					<SelectControl
						label={ __(
							'Content source',
							'custom-gutenberg-blocks'
						) }
						value={ postType }
						options={ options }
						onChange={ ( value ) =>
							setAttributes( { postType: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __(
							'Number of posts',
							'custom-gutenberg-blocks'
						) }
						value={ postsPerPage }
						min={ 1 }
						max={ 12 }
						onChange={ ( value ) =>
							setAttributes( { postsPerPage: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Sort by', 'custom-gutenberg-blocks' ) }
						value={ orderBy }
						options={ [
							{
								label: __(
									'Publication date',
									'custom-gutenberg-blocks'
								),
								value: 'date',
							},
							{
								label: __( 'Title', 'custom-gutenberg-blocks' ),
								value: 'title',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { orderBy: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __(
							'Sort direction',
							'custom-gutenberg-blocks'
						) }
						value={ order }
						options={ [
							{
								label: __(
									'Descending',
									'custom-gutenberg-blocks'
								),
								value: 'desc',
							},
							{
								label: __(
									'Ascending',
									'custom-gutenberg-blocks'
								),
								value: 'asc',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { order: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody title={ __( 'Display', 'custom-gutenberg-blocks' ) }>
					<RangeControl
						label={ __(
							'Maximum columns',
							'custom-gutenberg-blocks'
						) }
						value={ columns }
						min={ 1 }
						max={ 4 }
						onChange={ ( value ) =>
							setAttributes( { columns: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __(
							'Card heading level',
							'custom-gutenberg-blocks'
						) }
						value={ headingLevel }
						options={ [ 2, 3, 4, 5, 6 ].map( ( level ) => ( {
							value: level,
							label: sprintf(
								/* translators: %d is the heading level. */
								__( 'Heading %d', 'custom-gutenberg-blocks' ),
								level
							),
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( { headingLevel: Number( value ) } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Show featured images',
							'custom-gutenberg-blocks'
						) }
						checked={ showImage }
						onChange={ ( value ) =>
							setAttributes( { showImage: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Show publication dates',
							'custom-gutenberg-blocks'
						) }
						checked={ showDate }
						onChange={ ( value ) =>
							setAttributes( { showDate: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Show authored excerpts',
							'custom-gutenberg-blocks'
						) }
						checked={ showExcerpt }
						onChange={ ( value ) =>
							setAttributes( { showExcerpt: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ isAvailable ? (
					<div
						className="vz-grid-preview"
						onClickCapture={ ( event ) => {
							if ( event.target.closest( 'a' ) ) {
								event.preventDefault();
							}
						} }
					>
						{ settingsKey === previewKey ? (
							<ServerSideRender
								key={ previewKey }
								block={ metadata.name }
								attributes={ JSON.parse( previewKey ) }
								EmptyResponsePlaceholder={ EmptyPreview }
								LoadingResponsePlaceholder={ LoadingPreview }
								ErrorResponsePlaceholder={ ErrorPreview }
							/>
						) : (
							<LoadingPreview />
						) }
					</div>
				) : (
					<PreviewMessage>
						{ __(
							'This content source is unavailable. Select another source in the Query settings.',
							'custom-gutenberg-blocks'
						) }
					</PreviewMessage>
				) }
			</div>
		</>
	);
}
