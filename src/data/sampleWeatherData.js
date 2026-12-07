import { formatCityLocalDate } from '../utils/dateFormatter.js';

// Default location and temporary daily sample data used until Phase 7
// connects the 7-day forecast to live Open-Meteo daily data.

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

export const SAMPLE_DAILY_FORECAST = [
  {
    date: '2026-11-12',
    day: 'Today',
    description: 'Partly cloudy',
    iconType: 'partly-cloudy',
    minTemp: 13,
    maxTemp: 24,
  },
  {
    date: '2026-11-13',
    day: 'Fri',
    description: 'Mostly sunny',
    iconType: 'sunny',
    minTemp: 12,
    maxTemp: 25,
  },
  {
    date: '2026-11-14',
    day: 'Sat',
    description: 'Light showers',
    iconType: 'rain',
    minTemp: 13,
    maxTemp: 22,
  },
  {
    date: '2026-11-15',
    day: 'Sun',
    description: 'Thunderstorm',
    iconType: 'storm',
    minTemp: 12,
    maxTemp: 21,
  },
  {
    date: '2026-11-16',
    day: 'Mon',
    description: 'Overcast clouds',
    iconType: 'cloudy',
    minTemp: 11,
    maxTemp: 22,
  },
  {
    date: '2026-11-17',
    day: 'Tue',
    description: 'Partly cloudy',
    iconType: 'partly-cloudy',
    minTemp: 12,
    maxTemp: 24,
  },
  {
    date: '2026-11-18',
    day: 'Wed',
    description: 'Clear sky',
    iconType: 'sunny',
    minTemp: 13,
    maxTemp: 25,
  },
];
