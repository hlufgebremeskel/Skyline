import { Menu } from 'lucide-react';
import SearchBar from './SearchBar.jsx';
import UnitToggle from './UnitToggle.jsx';

/**
 * Header Component
 *
 * Displays the selected city title, country, and date/region information,
 * along with the live geocoding SearchBar and temperature unit switchers.
 */
function Header({
  city,
  onSelectCity,
  unit,
  onUnitChange,
  onOpenMobileMenu,
}) {
  const subtitleParts = [];
  if (city.admin1 && city.admin1 !== city.name) {
    subtitleParts.push(city.admin1);
  }
  if (city.localDate) {
    subtitleParts.push(city.localDate);
  }
  const subtitle = subtitleParts.join(' • ');

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation sidebar"
        >
          <Menu size={22} aria-hidden="true" />
        </button>

        <div className="header-location">
          <h1>
            {city.name}
            {city.country && (
              <span className="header-country">, {city.country}</span>
            )}
          </h1>
          {subtitle && <p className="header-date">{subtitle}</p>}
        </div>
      </div>

      <div className="header-actions">
        <SearchBar onSelectCity={onSelectCity} />
        <UnitToggle
          unit={unit}
          onUnitChange={onUnitChange}
          variant="compact"
          ariaLabel="Temperature unit"
        />
      </div>
    </header>
  );
}

export default Header;
