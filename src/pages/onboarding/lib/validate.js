import { AUDIO_RULES, DURATION_STOPS } from '../formSchema.js';

const MSG = {
  required: 'This question is required.',
  email: 'Enter a valid email address.',
  number: 'Enter a whole number of 1 or more.',
  date: 'Choose today or a later date.',
  time: 'Choose a time.',
  single: 'Upload one audio file.',
  type: 'Files must be MP3, WAV or M4A.',
  size: 'Each file must be 100 MB or smaller.',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAudio(value, values) {
  const files = Array.isArray(value) ? value : [];
  if (files.length === 0) return MSG.required;
  const ext = (name) => {
    const i = String(name).lastIndexOf('.');
    return i < 0 ? '' : String(name).slice(i).toLowerCase();
  };
  if (files.some((f) => !AUDIO_RULES.extensions.includes(ext(f.name)))) return MSG.type;
  if (files.some((f) => f.size > AUDIO_RULES.maxBytes)) return MSG.size;
  if (values?.releaseType !== 'Project' && files.length > 1) return MSG.single;
  return null;
}

export function validateField(field, value, values = {}, today) {
  if (field.type === 'audio') return validateAudio(value, values);
  if (field.optOut && values[field.optOut.key] === 'yes') return null;

  const text = typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
  if (text === '') return field.required ? MSG.required : null;

  switch (field.type) {
    case 'email':
      return EMAIL_RE.test(text) ? null : MSG.email;
    case 'number':
      return /^\d+$/.test(text) && Number(text) >= 1 ? null : MSG.number;
    case 'date':
      return text >= today ? null : MSG.date;
    case 'time':
      return /^\d{2}:\d{2}$/.test(text) ? null : MSG.time;
    case 'duration':
      return DURATION_STOPS.includes(text) ? null : MSG.required;
    case 'choice':
      return !field.options || field.options.includes(text) ? null : MSG.required;
    default:
      return null;
  }
}

export function validateStep(step, values, today) {
  const errors = {};
  for (const field of step.fields) {
    const err = validateField(field, values[field.key], values, today);
    if (err) errors[field.key] = err;
  }
  return errors;
}
