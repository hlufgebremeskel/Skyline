/**
 * Shared HTTP JSON Client
 *
 * Centralizes fetch execution, HTTP status checks, AbortError propagation,
 * and friendly network-failure messages for Open-Meteo API services.
 */

/**
 * Fetches JSON from a URL with standardized HTTP and network error handling.
 *
 * @param {string} url - Request URL.
 * @param {Object} [options]
 * @param {AbortSignal|null} [options.signal=null] - Optional AbortSignal for request cancellation.
 * @param {string} [options.serviceName='API'] - Friendly service label for error messages.
 * @returns {Promise<any>} Parsed JSON payload.
 */
export async function fetchJson(
  url,
  { signal = null, serviceName = 'API' } = {}
) {
  try {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.');
      }
      if (response.status >= 500) {
        throw new Error(
          `${serviceName} is temporarily unavailable. Please try again later.`
        );
      }
      throw new Error(`${serviceName} responded with status ${response.status}.`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Network error: Unable to reach the service. Please check your internet connection.'
      );
    }

    throw new Error(error.message || `Unable to connect to ${serviceName}.`);
  }
}
