/**
 * Weather Service
 * Interacts with the Open-Meteo Forecast API to retrieve real-time weather conditions.
 *
 * Endpoint: https://api.open-meteo.com/v1/forecast
 * Documentation: https://open-meteo.com/en/docs
 */

import {
  degreesToCompass,
  formatTimeFromIso,
  getWeatherDescription,
  getWeatherIconType,
} from '../utils/weatherCodes.js';

const WEATHER_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Fetches current weather and daily highs/lows/astronomy for the specified coordinates.
 *
 * @param {number} latitude - Latitude coordinate (-90 to 90).
 * @param {number} longitude - Longitude coordinate (-180 to 180).
 * @param {string} [timezone='auto'] - Timezone string (e.g. "Africa/Addis_Ababa", "auto").
 * @param {AbortSignal} [signal] - Optional AbortSignal to cancel in-flight requests.
 * @returns {Promise<Object>} Normalized current weather data object.
 */
export async function fetchCurrentWeather(latitude, longitude, timezone = 'auto', signal = null) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Valid latitude and longitude coordinates are required.');
  }

  const queryParams = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
    ].join(','),
    timezone: timezone || 'auto',
  });

  const url = `${WEATHER_BASE_URL}?${queryParams.toString()}`;

  try {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      throw new Error(`Weather server responded with status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.current) {
      throw new Error('Malformed weather response: current conditions not found.');
    }

    const current = data.current;
    const daily = data.daily || {};

    const highTemp =
      daily.temperature_2m_max && daily.temperature_2m_max.length > 0
        ? Math.round(daily.temperature_2m_max[0])
        : Math.round(current.temperature_2m);

    const lowTemp =
      daily.temperature_2m_min && daily.temperature_2m_min.length > 0
        ? Math.round(daily.temperature_2m_min[0])
        : Math.round(current.temperature_2m);

    const sunrise =
      daily.sunrise && daily.sunrise.length > 0
        ? formatTimeFromIso(daily.sunrise[0])
        : '--:--';

    const sunset =
      daily.sunset && daily.sunset.length > 0
        ? formatTimeFromIso(daily.sunset[0])
        : '--:--';

    return {
      temperature: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      highTemp,
      lowTemp,
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      windDirection: degreesToCompass(current.wind_direction_10m),
      windDirectionDeg: current.wind_direction_10m,
      precipitation: current.precipitation ?? 0,
      sunrise,
      sunset,
      weatherCode: current.weather_code,
      description: getWeatherDescription(current.weather_code),
      iconType: getWeatherIconType(current.weather_code, current.is_day),
      isDay: current.is_day === 1,
      time: current.time,
      timezone: data.timezone,
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      return null;
    }
    throw new Error(
      error.message || 'Unable to retrieve weather forecast for this location.'
    );
  }
}
