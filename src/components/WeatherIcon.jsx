import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';

const ICON_MAP = {
  sunny: Sun,
  'clear-night': Moon,
  'partly-cloudy': CloudSun,
  'partly-cloudy-night': CloudMoon,
  cloudy: Cloud,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  storm: CloudLightning,
  snow: CloudSnow,
  fog: CloudFog,
};

function WeatherIcon({ type, size = 24, className = '' }) {
  const IconComponent = ICON_MAP[type] || CloudSun;

  return <IconComponent size={size} className={className} aria-hidden="true" />;
}

export default WeatherIcon;
