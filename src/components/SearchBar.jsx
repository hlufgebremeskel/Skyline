import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, MapPin, Search, X } from 'lucide-react';
import useDebounce from '../hooks/useDebounce.js';
import { searchCities } from '../services/geocodingService.js';
import Loading from './Loading.jsx';

/**
 * SearchBar Component with Live Geocoding Suggestions
 *
 * Supports:
 * - Debounced input to avoid excessive API requests.
 * - Immediate search when clicking the Search button or pressing Enter before debounce completes.
 * - Live suggestions dropdown showing city, country, and administrative region.
 * - Keyboard navigation (ArrowUp, ArrowDown, Enter, Escape).
 * - Loading, empty, validation, and network error states.
 * - Click-outside dismiss handler.
 *
 * @param {Object} props
 * @param {Function} props.onSelectCity - Callback invoked with the selected city object.
 * @param {string} [props.placeholder='Search city worldwide...']
 */
function SearchBar({
  onSelectCity,
  placeholder = 'Search city worldwide...',
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchedQuery, setSearchedQuery] = useState('');

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const activeControllerRef = useRef(null);
  const lastFetchedQueryRef = useRef('');

  // Debounce the input query by 350ms before calling the geocoding API
  const debouncedQuery = useDebounce(query, 350);

  const executeSearch = useCallback((trimmedQuery) => {
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }

    const controller = new AbortController();
    activeControllerRef.current = controller;
    lastFetchedQueryRef.current = trimmedQuery;

    setIsLoading(true);
    setError(null);
    setIsOpen(true);

    searchCities(trimmedQuery, 8, controller.signal)
      .then((cities) => {
        if (controller.signal.aborted) {
          return;
        }
        setResults(cities);
        setSearchedQuery(trimmedQuery);
        setError(null);
        setIsOpen(true);
        setHighlightedIndex(-1);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) {
          return;
        }
        setError(err.message || 'Error searching for locations.');
        setResults([]);
        setSearchedQuery(trimmedQuery);
        setIsOpen(true);
        setIsLoading(false);
      });
  }, []);

  // Fetch matching cities when the debounced query changes
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      return undefined;
    }

    if (lastFetchedQueryRef.current.toLowerCase() === trimmed.toLowerCase()) {
      return undefined;
    }

    const controller = new AbortController();
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }
    activeControllerRef.current = controller;
    lastFetchedQueryRef.current = trimmed;

    searchCities(trimmed, 8, controller.signal)
      .then((cities) => {
        if (controller.signal.aborted) {
          return;
        }
        setResults(cities);
        setSearchedQuery(trimmed);
        setError(null);
        setIsOpen(true);
        setHighlightedIndex(-1);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) {
          return;
        }
        setError(err.message || 'Error searching for locations.');
        setResults([]);
        setSearchedQuery(trimmed);
        setIsOpen(true);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery]);

  // Close dropdown when clicking outside the SearchBar container
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const resetSearchState = () => {
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }
    lastFetchedQueryRef.current = '';
    setResults([]);
    setSearchedQuery('');
    setError(null);
    setIsOpen(false);
    setHighlightedIndex(-1);
    setIsLoading(false);
  };

  const handleInputChange = (event) => {
    const nextVal = event.target.value;
    setQuery(nextVal);

    const trimmed = nextVal.trim();
    if (trimmed.length < 2) {
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
      }
      lastFetchedQueryRef.current = '';
      setResults([]);
      setSearchedQuery('');
      setError(null);
      setIsOpen(false);
      setHighlightedIndex(-1);
      setIsLoading(false);
    } else {
      setError(null);
      setIsLoading(true);
      if (!isOpen) {
        setIsOpen(true);
      }
    }
  };

  const handleSelect = (city) => {
    if (onSelectCity) {
      onSelectCity(city);
    }
    setQuery('');
    resetSearchState();
  };

  const handleClear = () => {
    setQuery('');
    resetSearchState();
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();

    if (trimmed.length < 2) {
      setResults([]);
      setError('Please enter at least 2 characters to search.');
      setIsOpen(true);
      setIsLoading(false);
      if (inputRef.current) {
        inputRef.current.focus();
      }
      return;
    }

    if (
      results.length > 0 &&
      searchedQuery.toLowerCase() === trimmed.toLowerCase()
    ) {
      const selected =
        highlightedIndex >= 0 ? results[highlightedIndex] : results[0];
      handleSelect(selected);
      return;
    }

    executeSearch(trimmed);
  };

  const handleKeyDown = (event) => {
    if (!isOpen) {
      if (event.key === 'ArrowDown' && results.length > 0) {
        setIsOpen(true);
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        if (results.length > 0) {
          event.preventDefault();
          setHighlightedIndex((prev) =>
            prev < results.length - 1 ? prev + 1 : 0
          );
        }
        break;

      case 'ArrowUp':
        if (results.length > 0) {
          event.preventDefault();
          setHighlightedIndex((prev) =>
            prev > 0 ? prev - 1 : results.length - 1
          );
        }
        break;

      case 'Enter':
        event.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < results.length) {
          handleSelect(results[highlightedIndex]);
        } else if (
          results.length > 0 &&
          searchedQuery.toLowerCase() === query.trim().toLowerCase()
        ) {
          handleSelect(results[0]);
        } else {
          handleSubmit(event);
        }
        break;

      case 'Escape':
        event.preventDefault();
        setIsOpen(false);
        break;

      default:
        break;
    }
  };

  return (
    <div className="search-bar-container" ref={containerRef}>
      <form className="search-bar" role="search" onSubmit={handleSubmit}>
        <label htmlFor="city-search-input" className="sr-only">
          Search for a city
        </label>

        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            id="city-search-input"
            type="search"
            className="search-input"
            placeholder={placeholder}
            value={query}
            onChange={handleInputChange}
            onFocus={() => {
              if (results.length > 0 || error) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls="city-search-results"
            aria-expanded={isOpen}
          />

          {isLoading && (
            <Loading inline size={16} message="" className="search-loading" />
          )}

          {query && !isLoading && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={handleClear}
              aria-label="Clear search query"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <button type="submit" className="search-submit-btn">
          Search
        </button>
      </form>

      {/* Floating Suggestions Dropdown */}
      {isOpen && (
        <div
          id="city-search-results"
          className="search-dropdown"
          role="listbox"
          aria-label="City search suggestions"
        >
          {isLoading && results.length === 0 && (
            <div className="search-dropdown-status">
              <Loading size={18} message="Searching locations..." />
            </div>
          )}

          {error && (
            <div className="search-dropdown-error">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!isLoading &&
            !error &&
            results.length === 0 &&
            searchedQuery.length >= 2 && (
              <div className="search-dropdown-empty">
                <p>No locations found matching &ldquo;{searchedQuery}&rdquo;.</p>
                <small>Try checking the spelling or searching another city.</small>
              </div>
            )}

          {results.length > 0 && (
            <ul className="search-results-list">
              {results.map((city, index) => {
                const isHighlighted = index === highlightedIndex;
                const regionDetails = [city.admin1, city.country]
                  .filter(Boolean)
                  .join(', ');

                return (
                  <li key={`${city.id}-${index}`}>
                    <button
                      type="button"
                      className={`search-result-item ${
                        isHighlighted ? 'is-highlighted' : ''
                      }`}
                      onClick={() => handleSelect(city)}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      role="option"
                      aria-selected={isHighlighted}
                    >
                      <MapPin
                        className="search-result-icon"
                        size={16}
                        aria-hidden="true"
                      />
                      <div className="search-result-info">
                        <span className="search-result-name">{city.name}</span>
                        {regionDetails && (
                          <span className="search-result-region">
                            {regionDetails}
                          </span>
                        )}
                      </div>
                      <span className="search-result-coords">
                        {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
