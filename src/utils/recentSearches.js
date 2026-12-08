/**
 * Recent Searches & City Persistence Utilities
 *
 * Validates, normalizes, deduplicates, and caps recently selected cities
 * stored in browser localStorage.
 */

export const MAX_RECENT_CITIES = 6;

/**
 * Checks whether a candidate city object contains valid coordinates and name.
 *
 * @param {unknown} city - Candidate city object.
 * @returns {boolean} True when valid for weather fetching and display.
 */
export function isValidCity(city) {
  if (!city || typeof city !== 'object') {
    return false;
  }

  const hasName = typeof city.name === 'string' && city.name.trim().length > 0;
  const hasLat =
    typeof city.latitude === 'number' && Number.isFinite(city.latitude);
  const hasLon =
    typeof city.longitude === 'number' && Number.isFinite(city.longitude);

  return hasName && hasLat && hasLon;
}

/**
 * Strips ephemeral UI properties and ensures consistent fields on a city record.
 *
 * @param {Object} city - Raw or normalized city object.
 * @returns {Object} Clean city record suitable for localStorage persistence.
 */
export function normalizeCityRecord(city) {
  const id =
    city.id !== undefined && city.id !== null && String(city.id).trim() !== ''
      ? String(city.id)
      : `${city.name.trim().toLowerCase()}-${city.latitude.toFixed(2)}-${city.longitude.toFixed(2)}`;

  return {
    id,
    name: city.name.trim(),
    country: typeof city.country === 'string' ? city.country.trim() : '',
    admin1: typeof city.admin1 === 'string' ? city.admin1.trim() : '',
    latitude: city.latitude,
    longitude: city.longitude,
    timezone:
      typeof city.timezone === 'string' && city.timezone.trim()
        ? city.timezone.trim()
        : 'auto',
  };
}

/**
 * Determines whether two city objects refer to the same geographic location.
 * Distinguishes homonymous cities in different regions (e.g. Paris, TX vs Paris, TN).
 *
 * @param {Object} first - First city record.
 * @param {Object} second - Second city record.
 * @returns {boolean} True if both entries represent the same city.
 */
export function isSameCity(first, second) {
  if (!first || !second) {
    return false;
  }

  if (first.id && second.id && String(first.id) === String(second.id)) {
    return true;
  }

  const sameName =
    (first.name || '').trim().toLowerCase() ===
    (second.name || '').trim().toLowerCase();
  const sameCountry =
    (first.country || '').trim().toLowerCase() ===
    (second.country || '').trim().toLowerCase();
  const sameAdmin =
    (first.admin1 || '').trim().toLowerCase() ===
    (second.admin1 || '').trim().toLowerCase();

  const sameCoordinates =
    typeof first.latitude === 'number' &&
    typeof second.latitude === 'number' &&
    typeof first.longitude === 'number' &&
    typeof second.longitude === 'number' &&
    Math.abs(first.latitude - second.latitude) < 0.01 &&
    Math.abs(first.longitude - second.longitude) < 0.01;

  return sameName && sameCountry && (sameAdmin || sameCoordinates);
}

/**
 * Validates and deduplicates an array of recent cities loaded from storage.
 *
 * @param {unknown} items - Candidate list from localStorage.
 * @returns {Array<Object>} Sanitized list capped at MAX_RECENT_CITIES.
 */
export function sanitizeRecentCities(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  const cleanList = [];

  for (const item of items) {
    if (!isValidCity(item)) {
      continue;
    }

    const normalized = normalizeCityRecord(item);
    const alreadyExists = cleanList.some((existing) =>
      isSameCity(existing, normalized)
    );

    if (!alreadyExists) {
      cleanList.push(normalized);
    }

    if (cleanList.length >= MAX_RECENT_CITIES) {
      break;
    }
  }

  return cleanList;
}

/**
 * Prepends a selected city to the recent searches list, removing duplicates
 * and keeping at most MAX_RECENT_CITIES items.
 *
 * @param {Array<Object>} currentList - Existing recent searches list.
 * @param {Object} city - Newly selected city.
 * @returns {Array<Object>} Updated recent searches list.
 */
export function addCityToRecentSearches(currentList, city) {
  if (!isValidCity(city)) {
    return sanitizeRecentCities(currentList);
  }

  const normalizedCity = normalizeCityRecord(city);
  const sanitizedExisting = sanitizeRecentCities(currentList).filter(
    (item) => !isSameCity(item, normalizedCity)
  );

  return [normalizedCity, ...sanitizedExisting].slice(0, MAX_RECENT_CITIES);
}

/**
 * Removes a city from the recent searches list by its ID.
 *
 * @param {Array<Object>} currentList - Existing recent searches list.
 * @param {string} cityId - ID of the city to remove.
 * @returns {Array<Object>} Filtered recent searches list.
 */
export function removeCityFromRecentSearches(currentList, cityId) {
  return sanitizeRecentCities(currentList).filter(
    (item) => String(item.id) !== String(cityId)
  );
}
