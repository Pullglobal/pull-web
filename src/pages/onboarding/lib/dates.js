const pad = (n) => String(n).padStart(2, '0');

// Today's date in the browser's LOCAL time zone, as 'YYYY-MM-DD'.
export function todayISO(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
