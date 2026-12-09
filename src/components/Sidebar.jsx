import { useEffect } from 'react';
import { CalendarDays, Clock, CloudSun, History, LayoutDashboard, MapPin, X } from 'lucide-react';
import UnitToggle from './UnitToggle.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', href: '#overview', icon: LayoutDashboard },
  { id: 'hourly', label: 'Hourly Forecast', href: '#hourly', icon: Clock },
  { id: 'daily', label: '7-Day Forecast', href: '#daily', icon: CalendarDays },
];

function Sidebar({
  activeSection,
  onSelectSection,
  recentCities = [],
  selectedCityId,
  onSelectCity,
  onRemoveRecentCity,
  onClearRecentCities,
  unit,
  onUnitChange,
  isOpen = false,
  onClose,
}) {
  // Close the mobile navigation drawer when pressing Escape
  useEffect(() => {
    if (!isOpen || !onClose) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleNavClick = (sectionId) => {
    onSelectSection(sectionId);
    if (onClose) {
      onClose();
    }
  };

  const handleCityClick = (city) => {
    onSelectCity(city);
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Skyline sidebar"
      >
        <div className="sidebar-brand">
          <div className="brand-logo">
            <CloudSun size={26} aria-hidden="true" />
          </div>
          <div className="brand-text">
            <p className="brand-name">Skyline</p>
            <p className="brand-tagline">Your weather, beautifully presented.</p>
          </div>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onClose}
            aria-label="Close navigation sidebar"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard sections">
          <p className="sidebar-section-title">Dashboard</p>
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <section className="sidebar-recent" aria-labelledby="recent-searches-heading">
          <div className="sidebar-section-header">
            <div className="sidebar-section-title-group">
              <History size={15} aria-hidden="true" />
              <h2 id="recent-searches-heading" className="sidebar-section-title">
                Recent Searches
              </h2>
            </div>

            {recentCities.length > 0 && onClearRecentCities && (
              <button
                type="button"
                className="recent-clear-btn"
                onClick={onClearRecentCities}
                aria-label="Clear all recent searches"
              >
                Clear
              </button>
            )}
          </div>

          {recentCities.length > 0 ? (
            <ul className="recent-list">
              {recentCities.map((city) => {
                const isSelected = String(city.id) === String(selectedCityId);
                const metaParts = [];
                if (city.admin1 && city.admin1 !== city.name) {
                  metaParts.push(city.admin1);
                }
                if (city.country) {
                  metaParts.push(city.country);
                }
                const metaLabel = metaParts.join(', ');

                return (
                  <li
                    key={city.id}
                    className={`recent-item ${isSelected ? 'active' : ''}`}
                  >
                    <button
                      type="button"
                      className="recent-city-btn"
                      onClick={() => handleCityClick(city)}
                      aria-current={isSelected ? 'true' : undefined}
                      title={metaLabel ? `${city.name}, ${metaLabel}` : city.name}
                    >
                      <MapPin
                        size={15}
                        className="recent-city-icon"
                        aria-hidden="true"
                      />
                      <span className="recent-city-text">
                        <span className="recent-city-name">{city.name}</span>
                        {metaLabel && (
                          <span className="recent-city-country">{metaLabel}</span>
                        )}
                      </span>
                    </button>

                    {onRemoveRecentCity && (
                      <button
                        type="button"
                        className="recent-remove-btn"
                        onClick={() => onRemoveRecentCity(city.id)}
                        aria-label={`Remove ${city.name} from recent searches`}
                        title={`Remove ${city.name}`}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="recent-empty">
              <p>No recent searches yet.</p>
              <small>Search for a city above to save it here.</small>
            </div>
          )}
        </section>

        <section className="sidebar-settings" aria-labelledby="unit-setting-heading">
          <h2 id="unit-setting-heading" className="sidebar-section-title">
            Temperature Unit
          </h2>
          <UnitToggle
            unit={unit}
            onUnitChange={onUnitChange}
            variant="full"
            ariaLabel="Sidebar temperature unit"
          />
        </section>
      </aside>
    </>
  );
}

export default Sidebar;
