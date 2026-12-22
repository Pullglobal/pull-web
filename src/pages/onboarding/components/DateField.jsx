import TextInput from './TextInput.jsx';

export default function DateField({ field, value, error, onChange, today, disabled }) {
  return (
    <TextInput field={field} value={value} error={error} onChange={onChange} type="date" min={today} disabled={disabled} />
  );
}
