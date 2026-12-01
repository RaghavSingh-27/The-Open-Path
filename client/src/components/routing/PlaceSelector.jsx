import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LocateFixed, MapPin, Search, X } from 'lucide-react';

export function PlaceSelector({
  label,
  places = [],
  selectedId = '',
  onChange,
  placeholder = 'Search campus locations...',
  allowCurrentLocation = false,
  usingCurrentLocation = false,
  onUseCurrentLocation,
  isLocating = false,
  disabled = false,
}) {
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef(null);

  const searchablePlaces = useMemo(
    () => places.filter((p) => p.isSearchable !== false),
    [places]
  );

  const selectedPlace = useMemo(
    () => searchablePlaces.find((p) => p._id === selectedId) || null,
    [searchablePlaces, selectedId]
  );

  const [query, setQuery] = useState(selectedPlace?.name || '');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (usingCurrentLocation) {
      setQuery('Current GPS Location');
    } else if (selectedPlace) {
      setQuery(selectedPlace.name);
    } else if (!selectedId) {
      setQuery('');
    }
  }, [selectedId, selectedPlace, usingCurrentLocation]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || (selectedPlace && query === selectedPlace.name) || usingCurrentLocation) {
      return searchablePlaces;
    }
    return searchablePlaces.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.code && p.code.toLowerCase().includes(q)) ||
        (p.type && p.type.toLowerCase().includes(q))
    );
  }, [query, searchablePlaces, selectedPlace, usingCurrentLocation]);

  const handleSelect = (place) => {
    setQuery(place.name);
    setIsOpen(false);
    onChange(place._id);
  };

  const handleClear = () => {
    setQuery('');
    onChange('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-800">
          {label}
        </label>
        {allowCurrentLocation && onUseCurrentLocation && (
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating || disabled}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50 disabled:opacity-50 cursor-pointer"
          >
            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isLocating ? 'Locating...' : 'Use my location'}</span>
          </button>
        )}
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          disabled={disabled}
          value={query}
          placeholder={placeholder}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            if (selectedId || usingCurrentLocation) {
              onChange('');
            }
          }}
          className="block w-full min-h-[44px] rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700"
        />
        {(query || selectedId || usingCurrentLocation) && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${label}`}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={`${label} options`}
          className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {filteredPlaces.length === 0 ? (
            <li className="px-3 py-3 text-center text-xs text-slate-500">
              No campus locations found.
            </li>
          ) : (
            filteredPlaces.map((place) => {
              const isSelected = place._id === selectedId;
              return (
                <li key={place._id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => handleSelect(place)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <MapPin
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-teal-300' : 'text-navy-700'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{place.name}</span>
                    </span>
                    {place.code && (
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                          isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {place.code}
                      </span>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
