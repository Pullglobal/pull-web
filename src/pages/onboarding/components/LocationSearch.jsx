import { useEffect, useRef, useState } from 'react';
import { searchPlaces, resolvePlace } from '../lib/places.js';
import './form.css';

// Type-ahead address search. Typing saves the text as-is (so a venue missing from the
// map data still works); picking a suggestion also saves its coordinates.
export default function LocationSearch({ field, value, error, onChange, onCoords }) {
  const id = `field-${field.key}`;
  const listId = `${id}-list`;
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [query, setQuery] = useState('');
  const abortRef = useRef(null);
  // Bumped on every pick or keystroke, so a slow coordinate lookup can't overwrite newer input.
  const pickRef = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setResults([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const found = await searchPlaces(q, { signal: ctrl.signal });
        setResults(found);
        setActive(-1);
        setOpen(found.length > 0);
      } catch {
        // Search is a convenience; on failure the typed text still counts.
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => () => abortRef.current && abortRef.current.abort(), []);

  const pick = async (place) => {
    const myPick = ++pickRef.current;
    onChange(place.label);
    onCoords('');
    setOpen(false);
    setResults([]);
    const resolved = await resolvePlace(place);
    if (myPick !== pickRef.current) return;
    if (typeof resolved.lat === 'number' && typeof resolved.lng === 'number') {
      onCoords(`${resolved.lat.toFixed(6)}, ${resolved.lng.toFixed(6)}`);
    }
  };

  const onKeyDown = (e) => {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      pick(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const describedBy = [error ? `error-${field.key}` : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="location-search">
      <input
        id={id}
        name={field.key}
        type="text"
        className="input"
        role="combobox"
        autoComplete="off"
        placeholder="Search for a venue, address or city"
        aria-autocomplete="list"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-required={field.required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        value={value ?? ''}
        onChange={(e) => {
          pickRef.current += 1;
          onChange(e.target.value);
          onCoords('');
          setQuery(e.target.value);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => results.length > 0 && setOpen(true)}
      />
      {open && results.length > 0 && (
        <ul className="location-search__list" id={listId} role="listbox">
          {results.map((place, i) => (
            <li
              key={place.placeId || place.label}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active ? 'true' : 'false'}
              className={`location-search__option${i === active ? ' is-active' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(place);
              }}
            >
              {place.label}
            </li>
          ))}
          <li className="location-search__credit" aria-hidden="true">
            {results[0].source === 'google' ? 'Powered by Google' : 'Search © OpenStreetMap contributors'}
          </li>
        </ul>
      )}
    </div>
  );
}
