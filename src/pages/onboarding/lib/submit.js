import { config } from '../config.js';
import { STEPS } from '../formSchema.js';

const MSG = {
  notConfigured:
    "This form isn't connected to Google Sheets yet. Add the Apps Script URL in src/config.js.",
  upload: 'Upload failed. Please try again.',
  network: "Couldn't reach the server. Check your connection and try again.",
  badReply: 'The server sent an unexpected reply. Please try again.',
};

const ANSWER_FIELDS = STEPS.flatMap((s) => s.fields).filter((f) => f.type !== 'audio');

// "19:05" -> "7:05 PM (America/Chicago)", so the team knows whose 7 PM it is.
export function formatTimeWithZone(hhmm, timeZone) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ''));
  if (!m) return String(hhmm || '');
  const h = Number(m[1]);
  const label = `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
  return timeZone ? `${label} (${timeZone})` : label;
}

// The answers as they should appear in the sheet.
export function buildAnswers(values, timeZone) {
  const answers = {};
  ANSWER_FIELDS.forEach((f) => {
    let v = values[f.key] ?? '';
    if (f.optOut && values[f.optOut.key] === 'yes') v = f.optOut.answer;
    if (f.type === 'time') v = formatTimeWithZone(v, timeZone);
    answers[f.key] = v;
    if (f.coordsKey) answers[f.coordsKey] = values[f.coordsKey] ?? '';
  });
  return answers;
}

function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

async function postToScript(body) {
  let res;
  try {
    res = await fetch(config.APPS_SCRIPT_URL, {
      method: 'POST',
      // text/plain avoids a CORS preflight, which Apps Script can't answer.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(MSG.network);
  }
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error(MSG.badReply);
  }
  if (!data || data.ok !== true) {
    throw new Error((data && data.error) || MSG.badReply);
  }
  return data;
}

function putFile(uploadUrl, file, onPct) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) onPct(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(MSG.upload));
      onPct(100);
      resolve();
    };
    xhr.onerror = () => reject(new Error(MSG.upload));
    xhr.onabort = () => reject(new Error(MSG.upload));
    xhr.send(file);
  });
}

// Saves one submission: start (one-time Supabase upload URLs) -> upload each file -> finish
// (the script checks the files are in storage, then writes the sheet row).
export async function submitOnboarding(values, { onProgress } = {}) {
  if (!config.APPS_SCRIPT_URL) throw new Error(MSG.notConfigured);
  const files = Array.isArray(values.audioFiles) ? values.audioFiles : [];
  const website = values.website || '';

  const start = await postToScript({
    action: 'start',
    releaseTitle: values.releaseTitle,
    artistNames: values.artistNames,
    files: files.map((f) => ({ name: f.name, mimeType: f.type || 'application/octet-stream', size: f.size })),
    website,
  });
  if (!Array.isArray(start.uploads) || start.uploads.length !== files.length) {
    throw new Error(MSG.badReply);
  }

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    onProgress && onProgress(file.name, 0);
    // eslint-disable-next-line no-await-in-loop
    await putFile(start.uploads[i].uploadUrl, file, (pct) => onProgress && onProgress(file.name, pct));
  }

  const answers = buildAnswers(values, browserTimeZone());
  answers.website = website;

  await postToScript({ action: 'finish', submissionId: start.submissionId, answers });
  return { ok: true };
}
