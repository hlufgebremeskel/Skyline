import { formatCityLocalDate } from '../utils/dateFormatter.js';

// Default location displayed on the user's first visit before any city
// selection has been saved in localStorage.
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
