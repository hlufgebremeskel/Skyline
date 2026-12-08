import { useState } from 'react';
import CurrentWeather from './components/CurrentWeather.jsx';
import DailyForecast from './components/DailyForecast.jsx';
import ErrorMessage from './components/ErrorMessage.jsx';
import Header from './components/Header.jsx';
import HourlyForecast from './components/HourlyForecast.jsx';
import Sidebar from './components/Sidebar.jsx';
import WeatherDetails from './components/WeatherDetails.jsx';
import { DEFAULT_CITY } from './data/sampleWeatherData.js';
import useLocalStorage from './hooks/useLocalStorage.js';
import useWeather from './hooks/useWeather.js';
import { formatCityLocalDate } from './utils/dateFormatter.js';
import {
  addCityToRecentSearches,
  isValidCity,
  normalizeCityRecord,
  removeCityFromRecentSearches,
  sanitizeRecentCities,
} from './utils/recentSearches.js';
import {
  TEMPERATURE_UNITS,
  normalizeTemperatureUnit,
} from './utils/temperature.js';

const STORAGE_UNIT_KEY = 'weatherly_temperature_unit';
const STORAGE_RECENT_CITIES_KEY = 'weatherly_recent_searches';
const STORAGE_SELECTED_CITY_KEY = 'weatherly_selected_city';
const EMPTY_RECENT_CITIES = [];

function App() {
  const [storedSelectedCity, setStoredSelectedCity] = useLocalStorage(
    STORAGE_SELECTED_CITY_KEY,
    DEFAULT_CITY
  );
  const [storedRecentCities, setStoredRecentCities] = useLocalStorage(
    STORAGE_RECENT_CITIES_KEY,
    EMPTY_RECENT_CITIES
  );
  const [storedUnit, setStoredUnit] = useLocalStorage(
    STORAGE_UNIT_KEY,
    TEMPERATURE_UNITS.CELSIUS
  );
  const [activeSection, setActiveSection] = useState('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const unit = normalizeTemperatureUnit(storedUnit);
  const recentCities = sanitizeRecentCities(storedRecentCities);

  const activeBaseCity = isValidCity(storedSelectedCity)
    ? normalizeCityRecord(storedSelectedCity)
    : DEFAULT_CITY;

  const selectedCity = {
    ...activeBaseCity,
    localDate: formatCityLocalDate(activeBaseCity.timezone),
  };

  const handleUnitChange = (nextUnit) => {
    setStoredUnit(normalizeTemperatureUnit(nextUnit));
  };

  // Live real-time weather, hourly forecast, and 7-day forecast via useWeather hook
  const {
    weather,
    hourlyForecast,
    dailyForecast,
    isLoading: isWeatherLoading,
    error: weatherError,
    refetch: refetchWeather,
  } = useWeather(
    selectedCity.latitude,
    selectedCity.longitude,
    selectedCity.timezone
  );

  /**
   * Updates the active city when selected from search or recent history,
   * persists the selection, and adds it to localStorage recent searches
   * without duplicate entries.
   *
   * @param {Object} city - The city object from Geocoding or Recent list.
   */
  const handleSelectCity = (city) => {
    if (!isValidCity(city)) {
      return;
    }

    const normalizedCity = normalizeCityRecord(city);
    setStoredSelectedCity(normalizedCity);
    setStoredRecentCities((prevList) =>
      addCityToRecentSearches(prevList, normalizedCity)
    );
  };

  const handleRemoveRecentCity = (cityId) => {
    setStoredRecentCities((prevList) =>
      removeCityFromRecentSearches(prevList, cityId)
    );
  };

  const handleClearRecentCities = () => {
    setStoredRecentCities(EMPTY_RECENT_CITIES);
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        recentCities={recentCities}
        selectedCityId={selectedCity.id}
        onSelectCity={handleSelectCity}
        onRemoveRecentCity={handleRemoveRecentCity}
        onClearRecentCities={handleClearRecentCities}
        unit={unit}
        onUnitChange={handleUnitChange}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <Header
          city={selectedCity}
          onSelectCity={handleSelectCity}
          unit={unit}
          onUnitChange={handleUnitChange}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
        />

        <main className="dashboard-content">
          {weatherError && (
            <ErrorMessage
              title="Weather data unavailable"
              message={weatherError}
              onRetry={refetchWeather}
            />
          )}

          <section
            id="overview"
            className="overview-grid"
            aria-label="Current weather overview"
          >
            <CurrentWeather
              weather={weather}
              unit={unit}
              isLoading={isWeatherLoading}
            />
            <WeatherDetails
              weather={weather}
              isLoading={isWeatherLoading}
            />
          </section>

          <HourlyForecast
            hours={hourlyForecast}
            unit={unit}
            isLoading={isWeatherLoading}
          />
          <DailyForecast
            days={dailyForecast}
            unit={unit}
            isLoading={isWeatherLoading}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
