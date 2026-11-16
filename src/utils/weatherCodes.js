/**
 * WMO Weather Code Interpreter & Compass Utilities
 *
 * Interprets WMO weather codes defined by the World Meteorological Organization
 * and returned by Open-Meteo into human-readable descriptions and matching icon types.
 *
 * Official WMO code documentation:
 * https://open-meteo.com/en/docs
 */

const WMO_CODES = {
  0: { description: 'Clear sky', icon: 'sunny', nightIcon: 'clear-night' },
  1: { description: 'Mainly clear', icon: 'sunny', nightIcon: 'clear-night' },
  2: { description: 'Partly cloudy', icon: 'partly-cloudy', nightIcon: 'partly-cloudy-night' },
  3: { description: 'Overcast', icon: 'cloudy', nightIcon: 'cloudy' },
  45: { description: 'Foggy', icon: 'fog', nightIcon: 'fog' },
  48: { description: 'Depositing rime fog', icon: 'fog', nightIcon: 'fog' },
  51: { description: 'Light drizzle', icon: 'drizzle', nightIcon: 'drizzle' },
  53: { description: 'Moderate drizzle', icon: 'drizzle', nightIcon: 'drizzle' },
  55: { description: 'Dense drizzle', icon: 'drizzle', nightIcon: 'drizzle' },
  56: { description: 'Light freezing drizzle', icon: 'snow', nightIcon: 'snow' },
  57: { description: 'Dense freezing drizzle', icon: 'snow', nightIcon: 'snow' },
  61: { description: 'Slight rain', icon: 'rain', nightIcon: 'rain' },
  63: { description: 'Moderate rain', icon: 'rain', nightIcon: 'rain' },
  65: { description: 'Heavy rain', icon: 'rain', nightIcon: 'rain' },
  66: { description: 'Light freezing rain', icon: 'snow', nightIcon: 'snow' },
  67: { description: 'Heavy freezing rain', icon: 'snow', nightIcon: 'snow' },
  71: { description: 'Slight snow fall', icon: 'snow', nightIcon: 'snow' },
  73: { description: 'Moderate snow fall', icon: 'snow', nightIcon: 'snow' },
  75: { description: 'Heavy snow fall', icon: 'snow', nightIcon: 'snow' },
  77: { description: 'Snow grains', icon: 'snow', nightIcon: 'snow' },
  80: { description: 'Slight rain showers', icon: 'rain', nightIcon: 'rain' },
  81: { description: 'Moderate rain showers', icon: 'rain', nightIcon: 'rain' },
  82: { description: 'Violent rain showers', icon: 'rain', nightIcon: 'rain' },
  85: { description: 'Slight snow showers', icon: 'snow', nightIcon: 'snow' },
  86: { description: 'Heavy snow showers', icon: 'snow', nightIcon: 'snow' },
  95: { description: 'Thunderstorm', icon: 'storm', nightIcon: 'storm' },
  96: { description: 'Thunderstorm with slight hail', icon: 'storm', nightIcon: 'storm' },
  99: { description: 'Thunderstorm with heavy hail', icon: 'storm', nightIcon: 'storm' },
};

/**
 * Returns a human-readable weather description for a given WMO weather code.
 *
 * @param {number} code - WMO weather code from Open-Meteo.
 * @returns {string} Human-friendly description (e.g. "Partly cloudy").
 */
export function getWeatherDescription(code) {
  const entry = WMO_CODES[code];
  return entry ? entry.description : 'Unknown condition';
}

/**
 * Returns the matching icon identifier for a given WMO code and day/night status.
 *
 * @param {number} code - WMO weather code.
 * @param {number|boolean} [isDay=1] - 1 for daytime, 0 for nighttime.
 * @returns {string} Icon identifier used by WeatherIcon (e.g. "sunny", "clear-night").
 */
export function getWeatherIconType(code, isDay = 1) {
  const entry = WMO_CODES[code];
  if (!entry) {
    return isDay ? 'sunny' : 'clear-night';
  }
  return isDay ? entry.icon : entry.nightIcon;
}

/**
 * Converts wind direction in degrees (0° - 360°) to a 16-point compass bearing.
 *
 * @param {number} degrees - Direction in degrees.
 * @returns {string} Compass direction (e.g., "N", "NE", "ENE", "SW").
 */
export function degreesToCompass(degrees) {
  if (typeof degrees !== 'number' || Number.isNaN(degrees)) {
    return 'N/A';
  }

  const directions = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];

  const index = Math.round((degrees % 360) / 22.5) % 16;
  return directions[index];
}

/**
 * Formats an ISO 8601 time string (e.g. "2026-11-16T06:18") into a local 12-hour time format.
 *
 * @param {string} isoString - ISO date-time string.
 * @returns {string} Formatted time string (e.g., "06:18 AM").
 */
export function formatTimeFromIso(isoString) {
  if (!isoString) {
    return '--:--';
  }

  try {
    const parts = isoString.split('T');
    if (parts.length < 2) {
      return isoString;
    }

    const [hoursStr, minutesStr] = parts[1].split(':');
    let hours = parseInt(hoursStr, 10);
    const minutes = minutesStr ? minutesStr.slice(0, 2) : '00';
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours ? hours : 12; // convert '0' to '12'
    const formattedHours = hours < 10 ? `0${hours}` : `${hours}`;

    return `${formattedHours}:${minutes} ${ampm}`;
  } catch {
    return isoString;
  }
}
