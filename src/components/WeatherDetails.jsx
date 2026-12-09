import { CloudRain, Compass, Droplets, Sunrise, Sunset, Wind } from 'lucide-react';
import WeatherCard from './WeatherCard.jsx';

/**
 * WeatherDetails Component
 *
 * Displays a 6-card grid for:
 * - Humidity (%)
 * - Wind Speed (km/h)
 * - Wind Direction (compass bearing)
 * - Precipitation (mm)
 * - Sunrise (local time)
 * - Sunset (local time)
 *
 * @param {Object} props
 * @param {Object|null} props.weather - Current weather data.
 * @param {boolean} [props.isLoading=false] - Whether data is currently loading.
 */
function WeatherDetails({ weather, isLoading = false }) {
  if (isLoading) {
    return (
      <section
        className="weather-details is-loading"
        aria-label="Loading weather details"
      >
        <h2 className="section-heading">Weather Details</h2>
        <div className="weather-details-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="weather-card is-loading">
              <div className="skeleton skeleton-card-title" />
              <div className="skeleton skeleton-card-value" />
              <div className="skeleton skeleton-card-subtitle" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!weather) {
    return null;
  }

  const detailItems = [
    {
      id: 'humidity',
      title: 'Humidity',
      value: weather.humidity ?? '--',
      unit: typeof weather.humidity === 'number' ? '%' : '',
      subtitle: 'Relative air moisture',
      icon: Droplets,
    },
    {
      id: 'wind-speed',
      title: 'Wind Speed',
      value: weather.windSpeed ?? '--',
      unit: typeof weather.windSpeed === 'number' ? 'km/h' : '',
      subtitle: 'Surface wind velocity',
      icon: Wind,
    },
    {
      id: 'wind-direction',
      title: 'Wind Direction',
      value: weather.windDirection || 'N/A',
      unit: '',
      subtitle:
        typeof weather.windDirectionDeg === 'number'
          ? `${weather.windDirectionDeg}° bearing`
          : 'Prevailing bearing',
      icon: Compass,
    },
    {
      id: 'precipitation',
      title: 'Precipitation',
      value: weather.precipitation ?? 0,
      unit: 'mm',
      subtitle: 'Current rainfall accumulation',
      icon: CloudRain,
    },
    {
      id: 'sunrise',
      title: 'Sunrise',
      value: weather.sunrise || '--:--',
      unit: '',
      subtitle: 'Local morning sunrise',
      icon: Sunrise,
    },
    {
      id: 'sunset',
      title: 'Sunset',
      value: weather.sunset || '--:--',
      unit: '',
      subtitle: 'Local evening sunset',
      icon: Sunset,
    },
  ];

  return (
    <section
      className="weather-details"
      aria-labelledby="weather-details-heading"
    >
      <h2 id="weather-details-heading" className="section-heading">
        Weather Details
      </h2>

      <div className="weather-details-grid">
        {detailItems.map((item) => (
          <WeatherCard
            key={item.id}
            title={item.title}
            value={item.value}
            unit={item.unit}
            subtitle={item.subtitle}
            icon={item.icon}
          />
        ))}
      </div>
    </section>
  );
}

export default WeatherDetails;
