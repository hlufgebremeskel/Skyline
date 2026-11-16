import { formatTemperature } from '../utils/temperature.js';
import WeatherIcon from './WeatherIcon.jsx';

/**
 * CurrentWeather Component
 *
 * Displays the hero card for the current weather:
 * - Current temperature display with unit symbol
 * - Weather condition description and icon
 * - Feels-like temperature
 * - Today's high and low temperatures
 *
 * @param {Object} props
 * @param {Object|null} props.weather - Current weather data object.
 * @param {string} [props.unit='C'] - Active unit ('C' or 'F').
 * @param {boolean} [props.isLoading=false] - Whether weather data is loading.
 */
function CurrentWeather({ weather, unit = 'C', isLoading = false }) {
  if (isLoading || !weather) {
    return (
      <article
        className="current-weather-card is-loading"
        aria-label="Loading current weather"
      >
        <div className="current-weather-header">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-badge" />
        </div>

        <div className="current-weather-main">
          <div className="current-temp-group">
            <div className="skeleton skeleton-icon" />
            <div className="skeleton skeleton-temp" />
          </div>

          <div className="current-weather-meta">
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
          </div>
        </div>
      </article>
    );
  }

  const currentTemp = formatTemperature(weather.temperature, unit);
  const feelsLike = formatTemperature(weather.feelsLike, unit);
  const highTemp = formatTemperature(weather.highTemp, unit);
  const lowTemp = formatTemperature(weather.lowTemp, unit);

  return (
    <article
      className="current-weather-card"
      aria-labelledby="current-weather-heading"
    >
      <div className="current-weather-header">
        <h2 id="current-weather-heading">Current Weather</h2>
        <span className="current-weather-condition">
          {weather.description}
        </span>
      </div>

      <div className="current-weather-main">
        <div className="current-temp-group">
          <WeatherIcon
            type={weather.iconType}
            size={56}
            className="current-weather-icon"
          />
          <p className="current-temp">
            {currentTemp}°{unit}
          </p>
        </div>

        <div className="current-weather-meta">
          <p>
            Feels like <strong>{feelsLike}°{unit}</strong>
          </p>
          <p>
            High <strong>{highTemp}°{unit}</strong> / Low{' '}
            <strong>{lowTemp}°{unit}</strong>
          </p>
        </div>
      </div>
    </article>
  );
}

export default CurrentWeather;
