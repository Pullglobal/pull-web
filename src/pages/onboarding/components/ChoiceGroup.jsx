import './form.css';

export default function ChoiceGroup({ field, value, error, onChange }) {
  return (
    // A plain div, not <fieldset>/<legend>: browsers mis-lay out legends after
    // a re-render (uneven spacing until the window repaints).
    <div
      className="choice-group"
      role="radiogroup"
      aria-labelledby={`label-${field.key}`}
      aria-required={field.required ? 'true' : undefined}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `error-${field.key}` : undefined}
    >
      <div className="field__label" id={`label-${field.key}`}>
        {field.label}
        {field.required && <span className="required-mark" aria-hidden="true">*</span>}
      </div>
      <div className="choice-group__options">
        {field.options.map((opt, i) => (
          <label key={opt} className="choice">
            <input
              type="radio"
              id={i === 0 ? `field-${field.key}` : undefined}
              name={field.key}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
            />
            <span className="choice__pill">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
