import { formatCityLocalDate } from '../utils/dateFormatter.js';

// Default location and initial fallback recent cities used on first visit.
// All current, hourly, and 7-day weather forecasts are fetched live from Open-Meteo.

export const DEFAULT_CITY = {
  id: '344979',
  name: 'Addis Ababa',
  country: 'Ethiopia',
  countryCode: 'ET',
  admin1: 'Addis Ababa',
  latitude: 9.02497,
  longitude: 38.74689,
  timezone: 'Africa/Addis_Ababa',
  localDate: formatCityLocalDate('Africa/Addis_Ababa'),
};

export const INITIAL_RECENT_CITIES = [
  {
    id: '344979',
    name: 'Addis Ababa',
    country: 'Ethiopia',
    admin1: 'Addis Ababa',
    latitude: 9.02497,
    longitude: 38.74689,
    timezone: 'Africa/Addis_Ababa',
  },
  {
    id: '184745',
    name: 'Nairobi',
    country: 'Kenya',
    admin1: 'Nairobi',
    latitude: -1.28333,
    longitude: 36.81667,
    timezone: 'Africa/Nairobi',
  },
  {
    id: '2643743',
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.50853,
    longitude: -0.12574,
    timezone: 'Europe/London',
  },
];
