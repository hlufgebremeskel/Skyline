/**
 * Weather Service
 * Interacts with the Open-Meteo Forecast API to retrieve real-time weather
 * conditions and upcoming hourly forecasts.
 *
 * Endpoint: https://api.open-meteo.com/v1/forecast
 * Documentation: https://open-meteo.com/en/docs
 */

import {
  formatHourFromIso,
  formatTimeFromIso,
} from '../utils/dateFormatter.js';
import {
  degreesToCompass,
  getWeatherDescription,
  getWeatherIconType,
} from '../utils/weatherCodes.js';

const WEATHER_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const HOURLY_FORECAST_COUNT = 24;

/**
 * Normalizes Open-Meteo current conditions and today's daily extremes.
 *
 * @param {Object} current - Raw current weather block from Open-Meteo.
 * @param {Object} daily - Raw daily weather block from Open-Meteo.
 * @param {string} timezone - Timezone returned by Open-Meteo.
 * @returns {Object} Normalized current weather object.
 */
function parseCurrentWeather(current, daily = {}, timezone = 'UTC') {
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
    timezone,
  };
}

/**
 * Extracts and normalizes the next 24 hours starting at the city's current local hour.
 *
 * @param {Object} hourly - Raw hourly arrays from Open-Meteo.
 * @param {string} currentTime - Current local ISO timestamp from Open-Meteo (e.g. "2026-12-07T15:15").
 * @returns {Array<Object>} Array of up to 24 hourly forecast entries.
 */
function parseHourlyForecast(hourly, currentTime) {
  if (!hourly || !Array.isArray(hourly.time) || hourly.time.length === 0) {
    return [];
  }

  const times = hourly.time;
  const temps = hourly.temperature_2m || [];
  const codes = hourly.weather_code || [];
  const precipProbs = hourly.precipitation_probability || [];
  const isDayFlags = hourly.is_day || [];

  // Open-Meteo current.time updates every 15 mins (e.g. "T15:15"), while
  // hourly.time entries are on the hour ("T15:00"). Matching the 13-char prefix
  // ("YYYY-MM-DDTHH") aligns cleanly with the current local hour.
  const currentHourPrefix =
    typeof currentTime === 'string' && currentTime.length >= 13
      ? currentTime.slice(0, 13)
      : '';

  let startIndex = 0;
  if (currentHourPrefix) {
    const exactHourIndex = times.findIndex((t) => t.startsWith(currentHourPrefix));
    if (exactHourIndex !== -1) {
      startIndex = exactHourIndex;
    } else {
      const nextHourIndex = times.findIndex((t) => t >= currentHourPrefix);
      startIndex = nextHourIndex !== -1 ? nextHourIndex : 0;
    }
  }

  const endIndex = Math.min(startIndex + HOURLY_FORECAST_COUNT, times.length);
  const next24Hours = [];

  for (let i = startIndex; i < endIndex; i += 1) {
    const isoTime = times[i];
    const rawTemp = temps[i];
    const weatherCode = codes[i];
    const isDay = typeof isDayFlags[i] === 'number' ? isDayFlags[i] : 1;
    const rawProb = precipProbs[i];

    next24Hours.push({
      isoTime,
      time: i === startIndex ? 'Now' : formatHourFromIso(isoTime),
      clockTime: formatHourFromIso(isoTime),
      temperature: typeof rawTemp === 'number' ? Math.round(rawTemp) : null,
      weatherCode,
      description: getWeatherDescription(weatherCode),
      iconType: getWeatherIconType(weatherCode, isDay),
      precipitationProbability: typeof rawProb === 'number' ? rawProb : 0,
      isDay: isDay === 1,
    });
  }

  return next24Hours;
}

/**
 * Fetches current weather and hourly forecast for the specified coordinates.
 *
 * @param {number} latitude - Latitude coordinate (-90 to 90).
 * @param {number} longitude - Longitude coordinate (-180 to 180).
 * @param {string} [timezone='auto'] - Timezone string (e.g. "Africa/Addis_Ababa", "auto").
 * @param {AbortSignal} [signal] - Optional AbortSignal to cancel in-flight requests.
 * @returns {Promise<Object|null>} Normalized { current, hourly } payload, or null if aborted.
 */
export async function fetchWeatherForecast(
  latitude,
  longitude,
  timezone = 'auto',
  signal = null
) {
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
    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'weather_code',
      'is_day',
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

    return {
      current: parseCurrentWeather(data.current, data.daily, data.timezone),
      hourly: parseHourlyForecast(data.hourly, data.current.time),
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
