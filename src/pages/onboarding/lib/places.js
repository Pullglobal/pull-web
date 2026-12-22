// Address suggestions for the drop-location question.
//
// - With GOOGLE_PLACES_API_KEY set in src/config.js: Google Places API (New).
// - Without it, or if Google refuses a request: Photon (https://photon.komoot.io),
//   a free OpenStreetMap search built for type-ahead.
//
// searchPlaces(query) resolves to suggestions: { label, source, lat?, lng?, placeId? }.
// resolvePlace(suggestion) resolves to { label, lat, lng } (lat/lng null if unknown).

import { config } from '../config.js';

const PHOTON_URL = 'https://photon.komoot.io/api/';
const GOOGLE_AUTOCOMPLETE_URL = 'https://places.googleapis.com/v1/places:autocomplete';
const GOOGLE_DETAILS_URL = 'https://places.googleapis.com/v1/places/';

// Google bills a type-and-pick as one "session"; this token ties those requests together.
let sessionToken = null;
function newSessionToken() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function currentSession() {
  if (!sessionToken) sessionToken = newSessionToken();
  return sessionToken;
}

function photonLabel(p) {
  const street = [p.housenumber, p.street].filter(Boolean).join(' ');
  const parts = [p.name, street, p.city || p.town || p.village, p.state, p.country];
  const seen = new Set();
  return parts
    .filter((x) => {
      if (!x || seen.has(x)) return false;
      seen.add(x);
      return true;
    })
    .join(', ');
}

async function searchPhoton(query, { signal, limit }) {
  const url = `${PHOTON_URL}?q=${encodeURIComponent(query)}&limit=${limit}&lang=en`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Place search failed (${res.status})`);
  const data = await res.json();
  const out = [];
  const labels = new Set();
  (data.features || []).forEach((f) => {
    const [lng, lat] = (f.geometry && f.geometry.coordinates) || [];
    const label = photonLabel(f.properties || {});
    if (!label || typeof lat !== 'number' || typeof lng !== 'number' || labels.has(label)) return;
    labels.add(label);
    out.push({ label, lat, lng, source: 'osm' });
  });
  return out;
}

async function searchGoogle(query, { signal, limit }) {
  const res = await fetch(GOOGLE_AUTOCOMPLETE_URL, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': config.GOOGLE_PLACES_API_KEY },
    body: JSON.stringify({ input: query, sessionToken: currentSession() }),
  });
  if (!res.ok) throw new Error(`Google place search failed (${res.status})`);
  const data = await res.json();
  return (data.suggestions || [])
    .map((s) => s.placePrediction)
    .filter((p) => p && p.placeId && p.text && p.text.text)
    .slice(0, limit)
    .map((p) => ({ label: p.text.text, placeId: p.placeId, source: 'google' }));
}

export async function searchPlaces(query, { signal, limit = 5 } = {}) {
  if (config.GOOGLE_PLACES_API_KEY) {
    try {
      return await searchGoogle(query, { signal, limit });
    } catch (err) {
      if (err && err.name === 'AbortError') throw err;
      console.warn('Google address search failed; using OpenStreetMap instead.', err);
    }
  }
  return searchPhoton(query, { signal, limit });
}

export async function resolvePlace(suggestion) {
  if (suggestion.source !== 'google') {
    return { label: suggestion.label, lat: suggestion.lat ?? null, lng: suggestion.lng ?? null };
  }
  const token = currentSession();
  sessionToken = null; // the next search starts a new session
  try {
    const res = await fetch(
      `${GOOGLE_DETAILS_URL}${encodeURIComponent(suggestion.placeId)}?sessionToken=${encodeURIComponent(token)}`,
      {
        headers: {
          'X-Goog-Api-Key': config.GOOGLE_PLACES_API_KEY,
          // Only ask for what we save (keeps the request on Google's cheapest tier).
          'X-Goog-FieldMask': 'location',
        },
      },
    );
    if (!res.ok) throw new Error(`Google place details failed (${res.status})`);
    const data = await res.json();
    const loc = data.location || {};
    if (typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') throw new Error('No location');
    return { label: suggestion.label, lat: loc.latitude, lng: loc.longitude };
  } catch (err) {
    console.warn('Could not look up coordinates for the picked address.', err);
    return { label: suggestion.label, lat: null, lng: null };
  }
}
