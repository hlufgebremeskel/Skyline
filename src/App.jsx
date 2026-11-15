import { useState } from 'react';
import CurrentWeather from './components/CurrentWeather.jsx';
import DailyForecast from './components/DailyForecast.jsx';
import Header from './components/Header.jsx';
import HourlyForecast from './components/HourlyForecast.jsx';
import Sidebar from './components/Sidebar.jsx';
import WeatherDetails from './components/WeatherDetails.jsx';
import {
  DEFAULT_CITY,
  INITIAL_RECENT_CITIES,
  SAMPLE_CURRENT_WEATHER,
  SAMPLE_DAILY_FORECAST,
  SAMPLE_HOURLY_FORECAST,
} from './data/sampleWeatherData.js';

function App() {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [recentCities, setRecentCities] = useState(INITIAL_RECENT_CITIES);
  const [unit, setUnit] = useState('C');
  const [activeSection, setActiveSection] = useState('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  /**
   * Updates the active city when selected from search or recent history.
   * Prepends the city to recent searches, avoiding duplicate entries.
   *
   * @param {Object} city - The normalized city object from Geocoding or Recent list.
   */
  const handleSelectCity = (city) => {
    // Format a friendly local date string for the selected city
    const now = new Date();
    let localDateString = now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: city.timezone || undefined,
    });

    const enrichedCity = {
      ...city,
      localDate: localDateString,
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
      ].slice(0, 6); // Keep a maximum of 6 recent cities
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
        onUnitChange={setUnit}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <Header
          city={selectedCity}
          onSelectCity={handleSelectCity}
          unit={unit}
          onUnitChange={setUnit}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
        />

        <main className="dashboard-content">
          <section
            id="overview"
            className="overview-grid"
            aria-label="Current weather overview"
          >
            <CurrentWeather weather={SAMPLE_CURRENT_WEATHER} unit={unit} />
            <WeatherDetails weather={SAMPLE_CURRENT_WEATHER} />
          </section>

          <HourlyForecast hours={SAMPLE_HOURLY_FORECAST} unit={unit} />
          <DailyForecast days={SAMPLE_DAILY_FORECAST} unit={unit} />
        </main>
      </div>
    </div>
  );
}

export default App;
