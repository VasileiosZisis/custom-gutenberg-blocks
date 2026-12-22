// eslint-disable-next-line import/no-extraneous-dependencies -- This is a WordPress runtime external.
import apiFetch from '@wordpress/api-fetch';
import { useLayoutEffect, useRef, useState } from '@wordpress/element';
import { parsePreviewResponse } from './preview-response';
import {
	getPreviewIdentity,
	getPreviewRequest,
	schedulePreviewRequest,
} from './preview-request';

export default function useFeaturedGridPreview( postId, attributes ) {
	const { queryKey, requestKey } = getPreviewIdentity( postId, attributes );
	const hostId = Number.isSafeInteger( postId ) && postId > 0 ? postId : null;
	const [ attempt, setAttempt ] = useState( 0 );
	const [ result, setResult ] = useState( null );
	const [ settled, setSettled ] = useState( null );
	const previous = useRef( null );

	// Layout cleanup invalidates the previous generation as soon as the new
	// settings commit, before any passive effect or debounce can run.
	useLayoutEffect( () => {
		if ( ! hostId ) {
			return undefined;
		}
		const immediate =
			previous.current?.hostId !== hostId ||
			previous.current?.attempt !== attempt;
		previous.current = { hostId, attempt };
		setSettled( null );
		const requested = JSON.parse( requestKey );

		return schedulePreviewRequest( {
			delay: immediate ? 0 : 300,
			request: async ( signal ) => {
				const response = await apiFetch( {
					...getPreviewRequest( hostId, requested ),
					signal,
				} );
				return parsePreviewResponse( response, requested.postsPerPage );
			},
			onSuccess: ( next ) => {
				setResult( { ...next, queryKey, hostId } );
				setSettled( { hostId, requestKey, attempt, error: false } );
			},
			onError: () => {
				setSettled( { hostId, requestKey, attempt, error: true } );
			},
		} );
	}, [ attempt, hostId, queryKey, requestKey ] );

	const visible = hostId && result?.hostId === hostId ? result : null;
	const current =
		hostId &&
		settled?.hostId === hostId &&
		settled.requestKey === requestKey &&
		settled.attempt === attempt;

	let status = visible ? 'refreshing' : 'loading';
	if ( current && settled.error ) {
		status = 'error';
	} else if ( current ) {
		status = visible.candidates.length ? 'success' : 'empty';
	}

	return {
		status,
		html: visible?.html || '',
		candidates: visible?.queryKey === queryKey ? visible.candidates : null,
		retry: () => setAttempt( ( latest ) => latest + 1 ),
	};
}
