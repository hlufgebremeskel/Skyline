import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import { formatTemperature } from '../utils/temperature.js';
import WeatherIcon from './WeatherIcon.jsx';

const SCROLL_STEP_PX = 280;

/**
 * HourlyForecast Component
 *
 * Displays the upcoming 24-hour forecast in a horizontally scrollable strip:
 * - Local hour label ("Now" for the current hour, "HH:00" thereafter)
 * - Weather condition icon and accessible condition tooltip
 * - Temperature converted to the active unit (°C or °F)
 * - Precipitation probability (%)
 *
 * @param {Object} props
 * @param {Array<Object>} props.hours - Array of up to 24 hourly forecast entries.
 * @param {string} [props.unit='C'] - Active temperature unit ('C' or 'F').
 * @param {boolean} [props.isLoading=false] - Whether forecast data is loading.
 */
function HourlyForecast({ hours = [], unit = 'C', isLoading = false }) {
  const listRef = useRef(null);

  const handleScroll = (direction) => {
    if (!listRef.current) {
      return;
    }

    listRef.current.scrollBy({
      left: direction * SCROLL_STEP_PX,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="hourly"
      className="forecast-section"
      aria-labelledby="hourly-forecast-heading"
    >
      <div className="section-header-row">
        <div className="section-title-group">
          <h2 id="hourly-forecast-heading" className="section-heading">
            Hourly Forecast
          </h2>
          <span className="section-subtitle">Next 24 hours</span>
        </div>

        {!isLoading && hours.length > 0 && (
          <div className="hourly-scroll-controls" aria-label="Scroll hourly forecast">
            <button
              type="button"
              className="hourly-scroll-btn"
              onClick={() => handleScroll(-1)}
              aria-label="Scroll hourly forecast left"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="hourly-scroll-btn"
              onClick={() => handleScroll(1)}
              aria-label="Scroll hourly forecast right"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <ul className="hourly-list" aria-label="Loading hourly forecast">
          {Array.from({ length: 10 }).map((_, index) => (
            <li key={index} className="hourly-item is-loading">
              <div className="skeleton skeleton-hourly-time" />
              <div className="skeleton skeleton-hourly-icon" />
              <div className="skeleton skeleton-hourly-temp" />
              <div className="skeleton skeleton-hourly-precip" />
            </li>
          ))}
        </ul>
      ) : hours.length === 0 ? (
        <p className="hourly-empty">
          Hourly forecast data is currently unavailable for this location.
        </p>
      ) : (
        <ul
          ref={listRef}
          className="hourly-list"
          tabIndex={0}
          aria-label="24-hour weather forecast"
        >
          {hours.map((hour, index) => {
            const isNow = index === 0 || hour.time === 'Now';
            const formattedTemp = formatTemperature(hour.temperature, unit);
            const precipProb =
              typeof hour.precipitationProbability === 'number'
                ? hour.precipitationProbability
                : 0;

            return (
              <li
                key={hour.isoTime || `${hour.time}-${index}`}
                className={`hourly-item ${isNow ? 'is-now' : ''}`}
                title={`${hour.clockTime || hour.time}: ${hour.description}`}
              >
                <span className="hourly-time">{hour.time}</span>

                <span className="hourly-icon-wrap" title={hour.description}>
                  <WeatherIcon
                    type={hour.iconType}
                    size={26}
                    className="hourly-icon"
                  />
                  <span className="sr-only">{hour.description}</span>
                </span>

                <span className="hourly-temp">
                  {formattedTemp === '--' ? '--' : `${formattedTemp}°${unit}`}
                </span>

                <span
                  className={`hourly-precip ${precipProb > 0 ? 'has-rain' : ''}`}
                  aria-label={`Precipitation probability ${precipProb} percent`}
                >
                  <Droplets size={12} aria-hidden="true" />
                  <span>{precipProb}%</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default HourlyForecast;
