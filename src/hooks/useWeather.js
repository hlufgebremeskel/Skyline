import { useCallback, useEffect, useState } from 'react';
import { fetchWeatherForecast } from '../services/weatherService.js';

const EMPTY_LIST = [];

/**
 * Custom React Hook: useWeather
 *
 * Fetches and manages real-time weather, hourly forecast, and 7-day daily forecast
 * data for given coordinates. Automatically transitions into loading state when
 * coordinates change, clears stale city data on error, and supports retrying.
 *
 * @param {number|null} latitude - Latitude coordinate.
 * @param {number|null} longitude - Longitude coordinate.
 * @param {string} [timezone='auto'] - Local timezone string.
 * @returns {Object} { weather, hourlyForecast, dailyForecast, isLoading, error, refetch }
 */
export function useWeather(latitude, longitude, timezone = 'auto') {
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [fetchState, setFetchState] = useState({
    resolvedKey: null,
    weather: null,
    hourlyForecast: EMPTY_LIST,
    dailyForecast: EMPTY_LIST,
    error: null,
  });

  const hasValidCoords =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude);

  const requestKey = hasValidCoords
    ? `${latitude}:${longitude}:${timezone}:${reloadTrigger}`
    : null;

  useEffect(() => {
    if (!requestKey) {
      return undefined;
    }

    let isSubscribed = true;
    const controller = new AbortController();

    fetchWeatherForecast(latitude, longitude, timezone, controller.signal)
      .then((data) => {
        if (isSubscribed && data) {
          setFetchState({
            resolvedKey: requestKey,
            weather: data.current,
            hourlyForecast: data.hourly || EMPTY_LIST,
            dailyForecast: data.daily || EMPTY_LIST,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (isSubscribed) {
          setFetchState({
            resolvedKey: requestKey,
            weather: null,
            hourlyForecast: EMPTY_LIST,
            dailyForecast: EMPTY_LIST,
            error: err.message || 'Failed to load weather data.',
          });
        }
      });

    return () => {
      isSubscribed = false;
      controller.abort();
    };
  }, [requestKey, latitude, longitude, timezone]);

  const refetch = useCallback(() => {
    setReloadTrigger((prev) => prev + 1);
  }, []);

  const isCurrentResolved = Boolean(requestKey) && fetchState.resolvedKey === requestKey;
  const isLoading = Boolean(requestKey) && !isCurrentResolved;

  return {
    weather: isCurrentResolved ? fetchState.weather : null,
    hourlyForecast: isCurrentResolved ? fetchState.hourlyForecast : EMPTY_LIST,
    dailyForecast: isCurrentResolved ? fetchState.dailyForecast : EMPTY_LIST,
    isLoading,
    error: isCurrentResolved ? fetchState.error : null,
    refetch,
  };
}

export default useWeather;
