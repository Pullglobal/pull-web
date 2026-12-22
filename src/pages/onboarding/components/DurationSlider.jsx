import { DURATION_STOPS } from '../formSchema.js';
import './form.css';

// A slider that snaps to the steps in DURATION_STOPS and shows the chosen length.
export default function DurationSlider({ field, value, error, onChange }) {
  const id = `field-${field.key}`;
  const index = Math.max(0, DURATION_STOPS.indexOf(value));
  return (
    <div className="duration">
      <input
        id={id}
        name={field.key}
        type="range"
        className="duration__range"
        min={0}
        max={DURATION_STOPS.length - 1}
        step={1}
        value={index}
        aria-valuetext={DURATION_STOPS[index]}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `error-${field.key}` : undefined}
        onChange={(e) => onChange(DURATION_STOPS[Number(e.target.value)])}
      />
      <output className="duration__value" htmlFor={id} aria-hidden="true">
        {DURATION_STOPS[index]}
      </output>
    </div>
  );
}
