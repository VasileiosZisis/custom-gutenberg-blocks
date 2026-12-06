/**
 * Validate a link without rewriting relative paths or percent escapes.
 *
 * @param {string} value Authored destination.
 * @return {string} Safe destination or an empty string.
 */
export function normalizeLinkUrl( value ) {
	const url = typeof value === 'string' ? value.trim() : '';

	if ( ! url || /[\s\p{Cc}\\]/u.test( url ) ) {
		return '';
	}

	if ( url.startsWith( '#' ) || /^\/(?!\/)/.test( url ) ) {
		return url;
	}

	if ( ! /^https?:\/\/[^/]/i.test( url ) ) {
		return '';
	}

	try {
		const parsed = new URL( url );
		return parsed.hostname && ! parsed.username && ! parsed.password
			? url
			: '';
	} catch {
		return '';
	}
}
