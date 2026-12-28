// Settings for the onboarding form. Edit these values, then rebuild.
export const config = {
  // The Google Apps Script web app URL (Deploy > Manage deployments > Web app URL).
  // Leave empty until the script is deployed; the form will say it isn't connected yet.
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxYKeXeyF_9k5w8JDEked5tT5lJlgS7EdLJtTya9_Kkp_vUMEkDPXkFMv_wqpNBTx4/exec',
  // The welcome video. Any normal YouTube link works (watch?v=... or youtu.be/...).
  VIDEO_URL: 'https://youtube.com/shorts/aHby47n9itw?si=v2RaWH-FqosuEWLL',
  // Google Places API key for the drop-location address search. Paste it between the quotes.
  // In Google Cloud, restrict it to this site's addresses and to "Places API (New)" only.
  // Left empty, the search uses free OpenStreetMap suggestions (Photon) instead.
  GOOGLE_PLACES_API_KEY: 'AIzaSyBKD9-tJQ6Dn3pncfPt47ftM4v4tCWyF6Q',
};

export default config;
