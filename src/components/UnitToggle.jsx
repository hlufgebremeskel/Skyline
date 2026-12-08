/**
 * UnitToggle Component
 *
 * Reusable Celsius (°C) / Fahrenheit (°F) segmented control shared
 * by both the Header and Sidebar.
 *
 * @param {Object} props
 * @param {string} props.unit - Active temperature unit ('C' or 'F').
 * @param {Function} props.onUnitChange - Callback invoked with 'C' or 'F'.
 * @param {'compact'|'full'} [props.variant='compact'] - Button label style.
 * @param {string} [props.ariaLabel='Temperature unit'] - Accessible group label.
 */

const UNIT_OPTIONS = [
  {
    value: 'C',
    compactLabel: '°C',
    fullLabel: 'Celsius (°C)',
    ariaLabel: 'Display temperatures in Celsius',
  },
  {
    value: 'F',
    compactLabel: '°F',
    fullLabel: 'Fahrenheit (°F)',
    ariaLabel: 'Display temperatures in Fahrenheit',
  },
];

function UnitToggle({
  unit,
  onUnitChange,
  variant = 'compact',
  ariaLabel = 'Temperature unit',
}) {
  return (
    <div className="unit-toggle" role="group" aria-label={ariaLabel}>
      {UNIT_OPTIONS.map((option) => {
        const isActive = unit === option.value;
        const label =
          variant === 'full' ? option.fullLabel : option.compactLabel;

        return (
          <button
            key={option.value}
            type="button"
            className={`unit-btn ${isActive ? 'active' : ''}`}
            onClick={() => onUnitChange(option.value)}
            aria-pressed={isActive}
            aria-label={option.ariaLabel}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default UnitToggle;
