import { useState } from 'react';
import { ChevronDown, Droplets, Sunrise, Sunset, Wind } from 'lucide-react';
import { formatTemperature } from '../utils/temperature.js';
import WeatherIcon from './WeatherIcon.jsx';

/**
 * DailyForecast Component
 *
 * Displays the upcoming 7-day forecast with:
 * - Formatted weekday label ("Today", "Tue", "Wed", etc.) and short calendar date
 * - Weather condition icon and WMO weather description
 * - Daily precipitation probability (%)
 * - Minimum and maximum temperatures converted to the active unit (°C or °F)
 * - Expandable details panel per day (sunrise, sunset, max wind speed, rain chance)
 *
 * @param {Object} props
 * @param {Array<Object>} props.days - Array of up to 7 daily forecast objects.
 * @param {string} [props.unit='C'] - Active temperature unit ('C' or 'F').
 * @param {boolean} [props.isLoading=false] - Whether forecast data is loading.
 */
function DailyForecast({ days = [], unit = 'C', isLoading = false }) {
  const [expandedDate, setExpandedDate] = useState(null);

  const handleToggleDay = (date) => {
    setExpandedDate((prevDate) => (prevDate === date ? null : date));
  };

  return (
    <section
      id="daily"
      className="forecast-section"
      aria-labelledby="daily-forecast-heading"
    >
      <div className="section-header-row">
        <div className="section-title-group">
          <h2 id="daily-forecast-heading" className="section-heading">
            7-Day Forecast
          </h2>
          <span className="section-subtitle">Upcoming week</span>
        </div>
      </div>

      {isLoading ? (
        <ul className="daily-list" aria-label="Loading 7-day forecast">
          {Array.from({ length: 7 }).map((_, index) => (
            <li key={index} className="daily-item-wrapper">
              <div className="daily-item is-loading">
                <div className="daily-date-group">
                  <div className="skeleton skeleton-daily-name" />
                  <div className="skeleton skeleton-daily-date" />
                </div>
                <div className="daily-condition">
                  <div className="skeleton skeleton-daily-icon" />
                  <div className="skeleton skeleton-daily-desc" />
                </div>
                <div className="skeleton skeleton-daily-temps" />
              </div>
            </li>
          ))}
        </ul>
      ) : days.length === 0 ? (
        <p className="daily-empty">
          Seven-day forecast data is currently unavailable for this location.
        </p>
      ) : (
        <ul className="daily-list">
          {days.map((day) => {
            const isExpanded = expandedDate === day.date;
            const minTemp = formatTemperature(day.minTemp, unit);
            const maxTemp = formatTemperature(day.maxTemp, unit);
            const minDisplay = minTemp === '--' ? '--' : `${minTemp}°${unit}`;
            const maxDisplay = maxTemp === '--' ? '--' : `${maxTemp}°${unit}`;
            const precipProb =
              typeof day.precipitationProbability === 'number'
                ? day.precipitationProbability
                : 0;
            const detailsId = `daily-details-${day.date}`;

            return (
              <li key={day.date} className="daily-item-wrapper">
                <button
                  type="button"
                  className={`daily-item ${isExpanded ? 'is-expanded' : ''}`}
                  onClick={() => handleToggleDay(day.date)}
                  aria-expanded={isExpanded}
                  aria-controls={detailsId}
                  aria-label={`${day.fullDate || day.day}: ${day.description}, low ${minDisplay}, high ${maxDisplay}`}
                >
                  <div className="daily-date-group">
                    <span className="daily-name">{day.day}</span>
                    {day.shortDate && (
                      <span className="daily-short-date">{day.shortDate}</span>
                    )}
                  </div>

                  <div className="daily-condition">
                    <WeatherIcon
                      type={day.iconType}
                      size={22}
                      className="daily-icon"
                    />
                    <span>{day.description}</span>
                  </div>

                  <span
                    className={`daily-precip ${precipProb > 0 ? 'has-rain' : ''}`}
                    aria-hidden="true"
                  >
                    <Droplets size={13} />
                    <span>{precipProb}%</span>
                  </span>

                  <div className="daily-temps">
                    <span className="daily-low">{minDisplay}</span>
                    <span className="daily-temp-separator" aria-hidden="true">
                      /
                    </span>
                    <span className="daily-high">{maxDisplay}</span>
                  </div>

                  <ChevronDown
                    size={16}
                    className="daily-chevron"
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div id={detailsId} className="daily-extra-details">
                    <div className="daily-detail-stat">
                      <Sunrise size={15} className="daily-detail-icon" aria-hidden="true" />
                      <div>
                        <span className="daily-detail-label">Sunrise</span>
                        <span className="daily-detail-value">{day.sunrise}</span>
                      </div>
                    </div>

                    <div className="daily-detail-stat">
                      <Sunset size={15} className="daily-detail-icon" aria-hidden="true" />
                      <div>
                        <span className="daily-detail-label">Sunset</span>
                        <span className="daily-detail-value">{day.sunset}</span>
                      </div>
                    </div>

                    <div className="daily-detail-stat">
                      <Wind size={15} className="daily-detail-icon" aria-hidden="true" />
                      <div>
                        <span className="daily-detail-label">Max Wind</span>
                        <span className="daily-detail-value">{day.maxWindSpeed} km/h</span>
                      </div>
                    </div>

                    <div className="daily-detail-stat">
                      <Droplets size={15} className="daily-detail-icon" aria-hidden="true" />
                      <div>
                        <span className="daily-detail-label">Rain Chance</span>
                        <span className="daily-detail-value">{precipProb}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default DailyForecast;
