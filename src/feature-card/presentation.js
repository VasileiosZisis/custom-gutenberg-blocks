import { normalizeLinkUrl } from '../shared/link-url';

export function getImageUrl( value ) {
	const url = normalizeLinkUrl( value );
	return url.startsWith( '#' ) ? '' : url;
}

export function getCardPresentation( attributes ) {
	const {
		headingLevel,
		imagePosition,
		tone,
		mediaUrl,
		mediaWidth,
		mediaHeight,
	} = attributes;
	const headingTag =
		'h' + ( [ 2, 3, 4, 5, 6 ].includes( headingLevel ) ? headingLevel : 3 );
	const imageUrl = getImageUrl( mediaUrl );
	const className = [
		imagePosition === 'start' && 'is-image-start',
		tone === 'accent' && 'is-tone-accent',
		imageUrl && 'has-image',
	]
		.filter( Boolean )
		.join( ' ' );
	const hasDimensions =
		Number.isInteger( mediaWidth ) &&
		mediaWidth > 0 &&
		Number.isInteger( mediaHeight ) &&
		mediaHeight > 0;

	return {
		className,
		headingTag,
		imageUrl,
		dimensions: hasDimensions
			? { width: mediaWidth, height: mediaHeight }
			: {},
	};
}
