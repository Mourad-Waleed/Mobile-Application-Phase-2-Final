import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useAsyncData from '../hooks/useAsyncData';
import useDebouncedValue from '../hooks/useDebouncedValue';
import useUserLocation from '../hooks/useUserLocation';
import { fetchCuisines, fetchRestaurants } from '../repositories/restaurantRepository';
import { openAppSettings } from '../services/deviceSettings';
import { hasLocationPermission } from '../services/locationService';
import { isGoogleMapsConfigured, loadMapsModule } from '../services/mapsConfig';
import { ERROR_CODES, isRetryable } from '../utils/errors';
import { diag, round2 } from '../utils/diag';
import { getDistanceLabel, groupByLocation, withDistances } from '../utils/geo';
import {
  MAX_SEARCH_LENGTH,
  normalizeSearchQuery,
  validateSearchQuery,
} from '../utils/validation';

const SEARCH_DEBOUNCE_MS = 300;
const EMPTY_MAP = { groups: [], withoutCoordinates: [] };

export default function useBrowseRestaurantsViewModel({ initialCuisine = null, navigation = {} } = {}) {
  const { onBack, onProviderPress } = navigation;

  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState(initialCuisine);

  const queryError = validateSearchQuery(query);
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);
  const lastValidQuery = useRef('');
  if (!validateSearchQuery(debouncedQuery)) {
    lastValidQuery.current = normalizeSearchQuery(debouncedQuery);
  }
  const activeQuery = lastValidQuery.current;

  const { data: cuisineData } = useAsyncData(() => fetchCuisines(), []);
  const cuisines = cuisineData ?? [];

  const { data: results, error: latestError, loading, reload, isFor } = useAsyncData(
    () => fetchRestaurants({ query: activeQuery, cuisine }),
    [activeQuery, cuisine]
  );

  const resultIsCurrent = isFor(activeQuery, cuisine);
  const error = resultIsCurrent ? latestError : null;

  const { location, locating, error: locationError, locate, clearError } = useUserLocation();
  const [nearest, setNearest] = useState(false);

  const displayed = useMemo(
    () => (results && nearest && location ? withDistances(results, location) : results),
    [results, nearest, location]
  );

  const handleNearestPress = async () => {
    diag('2 handleNearestPress entered', { locating, nearest });
    if (locating) return;
    if (nearest) {
      setNearest(false);
      clearError();
      return;
    }
    const located = await locate();
    diag('3 locate() resolved in screen', { located });
    if (located) {
      setNearest(true);
    }
  };

  useEffect(() => {
    diag('R state', {
      nearest,
      locating,
      hasLocation: Boolean(location),
      user: location && { lat: round2(location.latitude), lng: round2(location.longitude) },
      locationError: locationError?.code ?? null,
      results: results?.length ?? null,
      firstThree: displayed?.slice(0, 3).map((p) => [p.providerId, p.distanceKm === undefined ? 'no-distanceKm' : round2(p.distanceKm)]),
    });
  }, [nearest, locating, location, locationError, results, displayed]);

  const [view, setView] = useState('list');
  const [selectedGroupKey, setSelectedGroupKey] = useState(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    if (view !== 'map') return undefined;
    let active = true;
    Promise.resolve()
      .then(() => hasLocationPermission())
      .then((granted) => active && setPermissionGranted(Boolean(granted)))
      .catch(() => active && setPermissionGranted(false));
    return () => {
      active = false;
    };
  }, [view, location]);

  const mapsModule = loadMapsModule();
  const mapAvailable = isGoogleMapsConfigured() && Boolean(mapsModule);

  const { groups: rawGroups, withoutCoordinates } = useMemo(
    () => (view === 'map' && displayed ? groupByLocation(displayed) : EMPTY_MAP),
    [view, displayed]
  );
  const mapGroups = useMemo(
    () =>
      rawGroups.map((group) => ({
        key: group.key,
        coordinate: group.coordinate,
        title: group.providers.map((restaurant) => restaurant.name).join(', '),
        isApproximate: group.providers.some((restaurant) => restaurant.locationSource === 'demo-district'),
        restaurants: group.providers.map((restaurant) => ({
          restaurant,
          distanceLabel: getDistanceLabel(restaurant),
        })),
      })),
    [rawGroups]
  );
  const selectedGroup = mapGroups.find((group) => group.key === selectedGroupKey) ?? null;

  useEffect(() => {
    if (selectedGroupKey !== null && !selectedGroup) setSelectedGroupKey(null);
  }, [selectedGroupKey, selectedGroup]);

  const setViewMode = useCallback((mode) => setView(mode === 'map' ? 'map' : 'list'), []);

  const clearFilters = () => {
    setQuery('');
    setCuisine(null);
  };

  const status = error ? 'error' : results ? 'ready' : 'loading';
  const count = results?.length ?? 0;

  const locationAction = !locationError
    ? null
    : locationError.code === ERROR_CODES.LOCATION_PERMISSION_BLOCKED
      ? 'openSettings'
      : isRetryable(locationError)
        ? 'retry'
        : null;

  return {
    state: {
      query,
      queryError,
      maxQueryLength: MAX_SEARCH_LENGTH,
      cuisine,
      cuisines,
      hasFilters: query.trim().length > 0 || cuisine !== null,

      status,
      error,
      canRetry: Boolean(error) && isRetryable(error),
      count,
      isRefreshing: Boolean(results) && (loading || !resultIsCurrent),
      rows: (displayed ?? []).map((restaurant) => ({
        restaurant,
        distanceLabel: getDistanceLabel(restaurant),
      })),

      nearest,
      locating,
      locationError,
      locationAction,

      viewMode: view,
      showMap: view === 'map' && count > 0,
      map: {
        available: mapAvailable,
        mapsModule: mapAvailable ? mapsModule : null,
        groups: mapGroups,
        unmappedRestaurants: withoutCoordinates.map((restaurant) => restaurant.name),
        selectedGroup,
        hasApproximateLocations: mapGroups.some((group) => group.isApproximate),
        userLocation: location,
        showUserLocation: permissionGranted || Boolean(location),
      },
    },
    actions: {
      setQuery,
      selectCuisine: (name) => setCuisine(name ?? null),
      clearFilters,
      retry: reload,
      toggleNearest: () => {
        diag('1 chip onPress FIRED');
        handleNearestPress();
      },
      retryLocation: () => {
        handleNearestPress();
      },
      openLocationSettings: () => {
        try {
          Promise.resolve(openAppSettings()).catch(() => {});
        } catch {
        }
      },
      setViewMode,
      selectMapGroup: (key) => setSelectedGroupKey(key),
      clearMapSelection: () => setSelectedGroupKey(null),
      openRestaurant: (providerId) => onProviderPress?.(providerId),
      goBack: () => onBack?.(),
    },
  };
}
