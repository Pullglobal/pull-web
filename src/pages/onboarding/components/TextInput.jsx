import './form.css';

export default function TextInput({ field, value, error, onChange, multiline, type = 'text', min, disabled }) {
  const id = `field-${field.key}`;
  const common = {
    id,
    name: field.key,
    value: value ?? '',
    onChange: (e) => onChange(e.target.value),
    'aria-required': field.required ? 'true' : undefined,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `error-${field.key}` : undefined,
    className: 'input',
    disabled,
  };
  if (multiline) return <textarea {...common} rows={3} />;
  if (type === 'email') return <input {...common} type="email" autoComplete="email" />;
  if (type === 'number') return <input {...common} type="text" inputMode="numeric" pattern="[0-9]*" />;
  if (type === 'date') return <input {...common} type="date" min={min} />;
  return <input {...common} type="text" />;
}
