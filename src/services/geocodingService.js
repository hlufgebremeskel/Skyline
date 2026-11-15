/**
 * Geocoding Service
 * Interacts with the Open-Meteo Geocoding API to search for cities worldwide.
 *
 * Endpoint: https://geocoding-api.open-meteo.com/v1/search
 */

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

/**
 * Searches for cities matching the given query text.
 *
 * @param {string} query - The city name to search for (e.g., "Addis Ababa", "Paris").
 * @param {number} [count=8] - Maximum number of matching locations to retrieve.
 * @param {AbortSignal} [signal] - Optional AbortSignal to cancel pending requests on new input.
 * @returns {Promise<Array<Object>>} List of normalized location objects.
 */
export async function searchCities(query, count = 8, signal = null) {
  const trimmed = query.trim();

  // Return empty array immediately if query is too short
  if (!trimmed || trimmed.length < 2) {
    return [];
  }

  const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(
    trimmed
  )}&count=${count}&language=en&format=json`;

  try {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      throw new Error(`Geocoding server responded with status: ${response.status}`);
    }

    const data = await response.json();

    // If no matching locations are found, Open-Meteo omits the "results" field
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    // Normalize each result into a consistent, predictable shape
    return data.results.map((item) => ({
      id: `${item.id}`,
      name: item.name,
      country: item.country || '',
      countryCode: item.country_code || '',
      admin1: item.admin1 || '',
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone || 'UTC',
      population: item.population || null,
    }));
  } catch (error) {
    // If the request was aborted deliberately (e.g. user typed a newer character), ignore it
    if (error.name === 'AbortError') {
      return [];
    }
    // Re-throw genuine network or server errors so the UI can display a helpful error message
    throw new Error(
      error.message || 'Unable to connect to the location search service.'
    );
  }
}

