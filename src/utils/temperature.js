/**
 * Temperature Conversion & Formatting Utilities
 *
 * Converts and formats temperatures consistently between Celsius (°C)
 * and Fahrenheit (°F) across the entire application.
 */

export const TEMPERATURE_UNITS = {
  CELSIUS: 'C',
  FAHRENHEIT: 'F',
};

/**
 * Validates and normalizes a temperature unit value.
 * Falls back to Celsius ('C') if an unexpected value is encountered.
 *
 * @param {unknown} unit - Candidate unit string.
 * @returns {'C'|'F'} Normalized unit code.
 */
export function normalizeTemperatureUnit(unit) {
  return unit === TEMPERATURE_UNITS.FAHRENHEIT
    ? TEMPERATURE_UNITS.FAHRENHEIT
    : TEMPERATURE_UNITS.CELSIUS;
}

/**
 * Converts a Celsius temperature to Fahrenheit.
 * Formula: (°C * 9/5) + 32
 *
 * @param {number} celsius - Temperature in Celsius.
 * @returns {number} Temperature in Fahrenheit rounded to the nearest integer.
 */
export function celsiusToFahrenheit(celsius) {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return 0;
  }
  return Math.round((celsius * 9) / 5 + 32);
}

/**
 * Converts a Fahrenheit temperature to Celsius.
 * Formula: (°F - 32) * 5/9
 *
 * @param {number} fahrenheit - Temperature in Fahrenheit.
 * @returns {number} Temperature in Celsius rounded to the nearest integer.
 */
export function fahrenheitToCelsius(fahrenheit) {
  if (typeof fahrenheit !== 'number' || Number.isNaN(fahrenheit)) {
    return 0;
  }
  return Math.round(((fahrenheit - 32) * 5) / 9);
}

/**
 * Converts a base Celsius value into a rounded integer for the active unit.
 *
 * @param {number} celsius - Base temperature in Celsius.
 * @param {'C'|'F'} [unit='C'] - Active display unit.
 * @returns {number|string} Rounded temperature value, or '--' if unavailable.
 */
export function formatTemperature(celsius, unit = 'C') {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return '--';
  }
  if (normalizeTemperatureUnit(unit) === TEMPERATURE_UNITS.FAHRENHEIT) {
    return celsiusToFahrenheit(celsius);
  }
  return Math.round(celsius);
}

/**
 * Formats a base Celsius temperature together with its degree and unit label.
 *
 * @param {number} celsius - Base temperature in Celsius.
 * @param {'C'|'F'} [unit='C'] - Active display unit.
 * @returns {string} Formatted string such as "23°C" or "73°F", or "--" if unavailable.
 */
export function formatTemperatureWithUnit(celsius, unit = 'C') {
  const normalizedUnit = normalizeTemperatureUnit(unit);
  const converted = formatTemperature(celsius, normalizedUnit);

  if (converted === '--') {
    return '--';
  }

  return `${converted}°${normalizedUnit}`;
}
