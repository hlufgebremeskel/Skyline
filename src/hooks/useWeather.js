import { useCallback, useEffect, useState } from 'react';
import { fetchCurrentWeather } from '../services/weatherService.js';

/**
 * Custom React Hook: useWeather
 *
 * Fetches and manages real-time weather data for given coordinates.
 * Automatically fetches whenever coordinates or timezone change,
 * provides loading and error states, and supports manual refetching.
 *
 * @param {number|null} latitude - Latitude coordinate.
 * @param {number|null} longitude - Longitude coordinate.
 * @param {string} [timezone='auto'] - Local timezone string.
 * @returns {Object} { weather, isLoading, error, refetch }
 */
export function useWeather(latitude, longitude, timezone = 'auto') {
  const [weather, setWeather] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  useEffect(() => {
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return;
    }

    let isSubscribed = true;
    const controller = new AbortController();

    fetchCurrentWeather(latitude, longitude, timezone, controller.signal)
      .then((data) => {
        if (isSubscribed && data) {
          setWeather(data);
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isSubscribed) {
          setError(err.message || 'Failed to load weather data.');
          setIsLoading(false);
        }
      });

    return () => {
      isSubscribed = false;
      controller.abort();
    };
  }, [latitude, longitude, timezone, reloadTrigger]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setReloadTrigger((prev) => prev + 1);
  }, []);

  return {
    weather,
    isLoading,
    error,
    refetch,
  };
}

export default useWeather;
