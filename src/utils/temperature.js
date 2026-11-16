/**
 * Temperature Conversion Utilities
 *
 * Converts and formats temperatures between Celsius (°C) and Fahrenheit (°F).
 */

/**
 * Converts a Celsius temperature to Fahrenheit.
 * Formula: (°C * 9/5) + 32
 *
 * @param {number} celsius - Temperature in Celsius.
 * @returns {number} Temperature in Fahrenheit rounded to nearest integer.
 */
export function celsiusToFahrenheit(celsius) {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return 0;
  }
  return Math.round((celsius * 9) / 5 + 32);
}

/**
 * Formats a temperature value according to the active unit ('C' or 'F').
 * Assumes the underlying raw value is provided in Celsius.
 *
 * @param {number} celsius - Base temperature in Celsius.
 * @param {string} [unit='C'] - Active unit, either 'C' or 'F'.
 * @returns {number|string} Converted temperature value.
 */
export function formatTemperature(celsius, unit = 'C') {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return '--';
  }
  if (unit === 'F') {
    return celsiusToFahrenheit(celsius);
  }
  return Math.round(celsius);
}
