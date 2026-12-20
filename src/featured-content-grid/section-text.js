export function limitSectionText( value, limit ) {
	return Array.from( value ).slice( 0, limit ).join( '' );
}
