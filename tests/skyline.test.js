import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { searchCities } from '../src/services/geocodingService.js';
import { fetchWeatherForecast } from '../src/services/weatherService.js';
import {
  formatCityLocalDate,
  formatDailyDate,
  formatHourFromIso,
  formatTimeFromIso,
} from '../src/utils/dateFormatter.js';
import {
  MAX_RECENT_CITIES,
  addCityToRecentSearches,
  isSameCity,
  isValidCity,
  removeCityFromRecentSearches,
  sanitizeRecentCities,
} from '../src/utils/recentSearches.js';
import {
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  formatTemperature,
  formatTemperatureWithUnit,
  normalizeTemperatureUnit,
} from '../src/utils/temperature.js';
import {
  degreesToCompass,
  getWeatherDescription,
  getWeatherIconType,
} from '../src/utils/weatherCodes.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('temperature utilities', () => {
  it('converts Celsius and Fahrenheit accurately without double rounding', () => {
    assert.equal(celsiusToFahrenheit(0), 32);
    assert.equal(celsiusToFahrenheit(100), 212);
    assert.equal(fahrenheitToCelsius(32), 0);
    assert.equal(formatTemperature(23.4, 'C'), 23);
    assert.equal(formatTemperature(23.4, 'F'), 74);
    assert.equal(formatTemperatureWithUnit(23.4, 'C'), '23°C');
    assert.equal(formatTemperatureWithUnit(23.4, 'F'), '74°F');
  });

  it('handles invalid values and normalizes unknown units', () => {
    assert.equal(formatTemperature(null, 'C'), '--');
    assert.equal(formatTemperatureWithUnit(undefined, 'F'), '--');
    assert.equal(normalizeTemperatureUnit('F'), 'F');
    assert.equal(normalizeTemperatureUnit('K'), 'C');
    assert.equal(normalizeTemperatureUnit(null), 'C');
  });
});

describe('weatherCodes utilities', () => {
  it('interprets WMO codes with day/night icon variants', () => {
    assert.equal(getWeatherDescription(0), 'Clear sky');
    assert.equal(getWeatherDescription(95), 'Thunderstorm');
    assert.equal(getWeatherDescription(999), 'Unknown condition');
    assert.equal(getWeatherIconType(0, 1), 'sunny');
    assert.equal(getWeatherIconType(0, 0), 'clear-night');
    assert.equal(getWeatherIconType(2, 0), 'partly-cloudy-night');
  });

  it('converts wind degrees to 16-point compass bearings', () => {
    assert.equal(degreesToCompass(0), 'N');
    assert.equal(degreesToCompass(90), 'E');
    assert.equal(degreesToCompass(225), 'SW');
    assert.equal(degreesToCompass(360), 'N');
    assert.equal(degreesToCompass(Number.NaN), 'N/A');
  });
});

describe('dateFormatter utilities', () => {
  it('formats 12-hour and 24-hour times from local ISO strings', () => {
    assert.equal(formatTimeFromIso('2026-12-08T06:27'), '06:27 AM');
    assert.equal(formatTimeFromIso('2026-12-08T18:04'), '06:04 PM');
    assert.equal(formatTimeFromIso('2026-12-08T00:05'), '12:05 AM');
    assert.equal(formatHourFromIso('2026-12-08T16:00'), '16:00');
  });

  it('formats daily calendar dates without timezone drift', () => {
    const today = formatDailyDate('2026-12-08', 0);
    const tomorrow = formatDailyDate('2026-12-09', 1);

    assert.equal(today.dayName, 'Today');
    assert.equal(today.shortDate, 'Dec 8');
    assert.equal(tomorrow.dayName, 'Wed');
    assert.equal(tomorrow.shortDate, 'Dec 9');
  });

  it('formats city local dates with fallback on invalid timezones', () => {
    const valid = formatCityLocalDate('Africa/Addis_Ababa');
    const fallback = formatCityLocalDate('Invalid/Timezone');
    assert.ok(valid.length > 0);
    assert.ok(fallback.length > 0);
  });
});

describe('recentSearches utilities', () => {
  const parisFR = {
    id: '2988507',
    name: 'Paris',
    country: 'France',
    admin1: 'Île-de-France Region',
    latitude: 48.85341,
    longitude: 2.3488,
    timezone: 'Europe/Paris',
  };
  const parisTX = {
    id: '4717560',
    name: 'Paris',
    country: 'United States',
    admin1: 'Texas',
    latitude: 33.66094,
    longitude: -95.55551,
    timezone: 'America/Chicago',
  };
  const parisTN = {
    id: '4647963',
    name: 'Paris',
    country: 'United States',
    admin1: 'Tennessee',
    latitude: 36.302,
    longitude: -88.32671,
    timezone: 'America/Chicago',
  };

  it('validates cities and distinguishes homonymous locations', () => {
    assert.equal(isValidCity(parisFR), true);
    assert.equal(isValidCity({ name: 'Incomplete' }), false);
    assert.equal(isSameCity(parisTX, parisTN), false);
    assert.equal(isSameCity(parisFR, { ...parisFR, id: '' }), true);
  });

  it('deduplicates, caps at MAX_RECENT_CITIES, and removes entries', () => {
    let list = [];
    list = addCityToRecentSearches(list, parisFR);
    list = addCityToRecentSearches(list, parisTX);
    list = addCityToRecentSearches(list, parisTN);
    list = addCityToRecentSearches(list, parisFR);

    assert.equal(list.length, 3);
    assert.equal(list[0].id, parisFR.id);

    for (let i = 1; i <= 6; i += 1) {
      list = addCityToRecentSearches(list, {
        id: `city-${i}`,
        name: `City ${i}`,
        country: 'Test',
        latitude: i,
        longitude: i,
      });
    }

    assert.equal(list.length, MAX_RECENT_CITIES);
    assert.equal(list[0].id, 'city-6');

    const afterRemove = removeCityFromRecentSearches(list, 'city-6');
    assert.equal(afterRemove.length, MAX_RECENT_CITIES - 1);
    assert.equal(
      sanitizeRecentCities([null, { name: 'Bad' }, parisTX]).length,
      1
    );
  });
});

describe('geocodingService', () => {
  it('skips empty or short queries without calling fetch', async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return new Response('{}');
    };

    assert.deepEqual(await searchCities(''), []);
    assert.deepEqual(await searchCities(' a '), []);
    assert.equal(called, false);
  });

  it('normalizes city results and handles missing results or network failure', async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          results: [
            {
              id: 344979,
              name: 'Addis Ababa',
              country: 'Ethiopia',
              country_code: 'ET',
              admin1: 'Addis Ababa',
              latitude: 9.02497,
              longitude: 38.74689,
              timezone: 'Africa/Addis_Ababa',
            },
          ],
        }),
        { status: 200 }
      );

    const matches = await searchCities('Addis Ababa');
    assert.equal(matches.length, 1);
    assert.equal(matches[0].id, '344979');
    assert.equal(matches[0].timezone, 'Africa/Addis_Ababa');

    globalThis.fetch = async () => new Response(JSON.stringify({}), { status: 200 });
    assert.deepEqual(await searchCities('UnknownPlaceXYZ'), []);

    globalThis.fetch = async () => {
      throw new TypeError('Failed to fetch');
    };
    await assert.rejects(
      () => searchCities('London'),
      /Network error: Unable to reach the service/
    );
  });
});

describe('weatherService', () => {
  it('rejects invalid coordinates and maps Open-Meteo current, hourly, and daily payloads', async () => {
    await assert.rejects(
      () => fetchWeatherForecast(null, 38.74),
      /Valid latitude and longitude/
    );

    const hourlyTimes = Array.from({ length: 48 }, (_, hour) => {
      const day = hour < 24 ? '08' : '09';
      const hh = String(hour % 24).padStart(2, '0');
      return `2026-12-${day}T${hh}:00`;
    });

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          timezone: 'Africa/Addis_Ababa',
          current: {
            time: '2026-12-08T10:15',
            temperature_2m: 23.4,
            relative_humidity_2m: 35,
            apparent_temperature: 21.1,
            is_day: 1,
            precipitation: 0,
            weather_code: 2,
            wind_speed_10m: 14.6,
            wind_direction_10m: 90,
          },
          hourly: {
            time: hourlyTimes,
            temperature_2m: hourlyTimes.map((_, i) => 12 + (i % 12)),
            precipitation_probability: hourlyTimes.map(() => 15),
            weather_code: hourlyTimes.map(() => 2),
            is_day: hourlyTimes.map((_, i) => (i % 24 >= 7 && i % 24 <= 18 ? 1 : 0)),
          },
          daily: {
            time: [
              '2026-12-08',
              '2026-12-09',
              '2026-12-10',
              '2026-12-11',
              '2026-12-12',
              '2026-12-13',
              '2026-12-14',
            ],
            weather_code: [2, 0, 1, 3, 61, 80, 0],
            temperature_2m_max: [24.2, 25, 24, 22, 20, 21, 23],
            temperature_2m_min: [10.4, 11, 10, 9, 10, 9, 8],
            sunrise: Array(7).fill('2026-12-08T06:27'),
            sunset: Array(7).fill('2026-12-08T18:04'),
            wind_speed_10m_max: [17.4, 12, 14, 15, 19, 16, 11],
            precipitation_probability_max: [10, 0, 5, 20, 65, 40, 0],
          },
        }),
        { status: 200 }
      );

    const payload = await fetchWeatherForecast(9.02497, 38.74689, 'Africa/Addis_Ababa');
    assert.equal(payload.current.temperature, 23.4);
    assert.equal(payload.current.windDirection, 'E');
    assert.equal(payload.current.description, 'Partly cloudy');
    assert.equal(payload.hourly.length, 24);
    assert.equal(payload.hourly[0].time, 'Now');
    assert.equal(payload.hourly[1].time, '11:00');
    assert.equal(payload.daily.length, 7);
    assert.equal(payload.daily[0].day, 'Today');
    assert.equal(payload.daily[4].precipitationProbability, 65);
  });

  it('surfaces friendly server errors on HTTP 500+', async () => {
    globalThis.fetch = async () => new Response('Server error', { status: 503 });

    await assert.rejects(
      () => fetchWeatherForecast(9.02, 38.74),
      /Weather service is temporarily unavailable/
    );
  });
});
