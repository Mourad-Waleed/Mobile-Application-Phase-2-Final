import { useCallback, useEffect, useRef, useState } from 'react';
import { getCurrentCoordinates } from '../services/locationService';
import { diag } from '../utils/diag';
import { createError, ERROR_CODES } from '../utils/errors';

export default function useUserLocation() {
  const [state, setState] = useState({ location: null, locating: false, error: null });
  const mounted = useRef(true);
  const inFlight = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const locate = useCallback(async () => {
    diag('H1 locate() called', { inFlight: inFlight.current });
    if (inFlight.current) return false;
    inFlight.current = true;
    setState((previous) => ({ ...previous, locating: true, error: null }));

    let result;
    try {
      result = await getCurrentCoordinates();
      diag('H2 service returned', { hasError: Boolean(result?.error), code: result?.error?.code ?? null });
    } catch {
      result = { data: null, error: createError(ERROR_CODES.LOCATION_UNAVAILABLE) };
    }
    inFlight.current = false;

    if (!mounted.current) return false;
    if (result.error) {
      setState((previous) => ({ ...previous, locating: false, error: result.error }));
      return false;
    }
    setState({ location: result.data, locating: false, error: null });
    return true;
  }, []);

  const clearError = useCallback(() => {
    setState((previous) => ({ ...previous, error: null }));
  }, []);

  return { ...state, locate, clearError };
}
