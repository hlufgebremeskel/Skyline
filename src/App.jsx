import { useState } from 'react';
import CurrentWeather from './components/CurrentWeather.jsx';
import DailyForecast from './components/DailyForecast.jsx';
import ErrorMessage from './components/ErrorMessage.jsx';
import Header from './components/Header.jsx';
import HourlyForecast from './components/HourlyForecast.jsx';
import Sidebar from './components/Sidebar.jsx';
import WeatherDetails from './components/WeatherDetails.jsx';
import { DEFAULT_CITY, INITIAL_RECENT_CITIES } from './data/sampleWeatherData.js';
import useLocalStorage from './hooks/useLocalStorage.js';
import useWeather from './hooks/useWeather.js';
import { formatCityLocalDate } from './utils/dateFormatter.js';
import {
  TEMPERATURE_UNITS,
  normalizeTemperatureUnit,
} from './utils/temperature.js';

const STORAGE_UNIT_KEY = 'weatherly_temperature_unit';

function App() {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [recentCities, setRecentCities] = useState(INITIAL_RECENT_CITIES);
  const [storedUnit, setStoredUnit] = useLocalStorage(
    STORAGE_UNIT_KEY,
    TEMPERATURE_UNITS.CELSIUS
  );
  const [activeSection, setActiveSection] = useState('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const unit = normalizeTemperatureUnit(storedUnit);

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
   * Updates the active city when selected from search or recent history.
   * Prepends the city to recent searches, avoiding duplicate entries.
   *
   * @param {Object} city - The normalized city object from Geocoding or Recent list.
   */
  const handleSelectCity = (city) => {
    const enrichedCity = {
      ...city,
      localDate: formatCityLocalDate(city.timezone),
    };

    setSelectedCity(enrichedCity);

    // Update recent searches: prepend new selection and remove existing duplicate
    setRecentCities((prevList) => {
      const filtered = prevList.filter(
        (item) => item.id !== city.id && !(item.name === city.name && item.country === city.country)
      );
      return [
        {
          id: city.id,
          name: city.name,
          country: city.country,
          admin1: city.admin1 || '',
          latitude: city.latitude,
          longitude: city.longitude,
          timezone: city.timezone || 'UTC',
        },
        ...filtered,
      ].slice(0, 6);
    });
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        recentCities={recentCities}
        selectedCityId={selectedCity.id}
        onSelectCity={handleSelectCity}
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
