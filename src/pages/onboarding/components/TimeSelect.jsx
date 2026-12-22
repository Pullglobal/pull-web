import { useState } from 'react';
import './form.css';

// Times shown in the dropdown, 30 minutes apart. Change MINUTE_STEP to 15 for quarter hours.
const MINUTE_STEP = 30;
const TIMES = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].flatMap((h) =>
  Array.from({ length: 60 / MINUTE_STEP }, (_, i) => `${h}:${String(i * MINUTE_STEP).padStart(2, '0')}`),
);

// "19:30" -> { time: "7:30", meridiem: "PM" }
function split(value) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(value || ''));
  if (!m) return { time: '', meridiem: '' };
  const h = Number(m[1]);
  return { time: `${((h + 11) % 12) + 1}:${m[2]}`, meridiem: h < 12 ? 'AM' : 'PM' };
}

// { time: "7:30", meridiem: "PM" } -> "19:30"
function join(time, meridiem) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m || !meridiem) return '';
  const h = (Number(m[1]) % 12) + (meridiem === 'PM' ? 12 : 0);
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

// A time dropdown plus an AM/PM dropdown. Saves "HH:MM" (24-hour) once both are chosen.
export default function TimeSelect({ field, value, error, onChange }) {
  const id = `field-${field.key}`;
  const [parts, setParts] = useState(() => split(value));
  const update = (next) => {
    const merged = { ...parts, ...next };
    setParts(merged);
    onChange(join(merged.time, merged.meridiem));
  };
  const common = {
    className: 'input select',
    'aria-required': field.required ? 'true' : undefined,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `error-${field.key}` : undefined,
  };
  return (
    <div className="time-select">
      <select {...common} id={id} name={field.key} value={parts.time} onChange={(e) => update({ time: e.target.value })}>
        <option value="" disabled>
          Time
        </option>
        {TIMES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      <select
        {...common}
        className="input select time-select__meridiem"
        name={`${field.key}-meridiem`}
        aria-label="AM or PM"
        value={parts.meridiem}
        onChange={(e) => update({ meridiem: e.target.value })}
      >
        <option value="" disabled>
          AM/PM
        </option>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}
