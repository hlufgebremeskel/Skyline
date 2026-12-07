/**
 * Date & Time Formatting Utilities
 *
 * Formats ISO 8601 date-time strings returned by Open-Meteo (which are already
 * adjusted to the selected city's local timezone) without applying double timezone shifts.
 */

/**
 * Formats an ISO 8601 time string (e.g. "2026-11-16T06:18") into a 12-hour clock label.
 *
 * @param {string} isoString - Local ISO date-time string from Open-Meteo.
 * @returns {string} Formatted time string (e.g. "06:18 AM").
 */
export function formatTimeFromIso(isoString) {
  if (!isoString) {
    return '--:--';
  }

  try {
    const parts = isoString.split('T');
    if (parts.length < 2) {
      return isoString;
    }

    const [hoursStr, minutesStr] = parts[1].split(':');
    let hours = parseInt(hoursStr, 10);
    if (Number.isNaN(hours)) {
      return isoString;
    }

    const minutes = minutesStr ? minutesStr.slice(0, 2) : '00';
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedHours = hours < 10 ? `0${hours}` : `${hours}`;

    return `${formattedHours}:${minutes} ${ampm}`;
  } catch {
    return isoString;
  }
}

/**
 * Extracts a clean 24-hour clock label (e.g. "16:00") from an ISO 8601 timestamp.
 *
 * Reading the time portion directly avoids shifting the city's local time
 * into the user's browser timezone.
 *
 * @param {string} isoString - Local ISO date-time string (e.g. "2026-12-07T16:00").
 * @returns {string} Formatted hour string (e.g. "16:00").
 */
export function formatHourFromIso(isoString) {
  if (!isoString || typeof isoString !== 'string') {
    return '--:--';
  }

  const parts = isoString.split('T');
  if (parts.length < 2) {
    return isoString;
  }

  return parts[1].slice(0, 5);
}

/**
 * Formats an ISO 8601 date string ("YYYY-MM-DD") into weekday and date labels
 * without introducing browser-timezone off-by-one-day shifts.
 *
 * @param {string} isoDate - Calendar date string from Open-Meteo (e.g. "2026-12-07").
 * @param {number} [index=0] - Index in the 7-day array (0 represents today).
 * @returns {{ dayName: string, shortDate: string, fullDate: string }} Formatted labels.
 */
export function formatDailyDate(isoDate, index = 0) {
  if (!isoDate || typeof isoDate !== 'string') {
    return {
      dayName: index === 0 ? 'Today' : '--',
      shortDate: '--',
      fullDate: '--',
    };
  }

  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) {
    return {
      dayName: index === 0 ? 'Today' : isoDate,
      shortDate: isoDate,
      fullDate: isoDate,
    };
  }

  // Construct UTC midnight and format with timeZone: 'UTC' so the calendar date
  // never shifts backward or forward based on the viewer's local timezone.
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  const weekdayShort = utcDate.toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });

  const shortDate = utcDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

  const fullDate = utcDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  return {
    dayName: index === 0 ? 'Today' : weekdayShort,
    shortDate,
    fullDate,
  };
}

/**
 * Formats today's date in the selected city's IANA timezone.
 *
 * @param {string} [timezone] - IANA timezone identifier (e.g. "Africa/Addis_Ababa").
 * @returns {string} Human-readable date string (e.g. "Monday, December 7, 2026").
 */
export function formatCityLocalDate(timezone) {
  const now = new Date();
  try {
    return now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: timezone || undefined,
    });
  } catch {
    return now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}
