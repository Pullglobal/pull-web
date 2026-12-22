import Field from '../components/Field.jsx';

// Renders a step's fields from the schema.
export default function StepFields({ step, values, errors, setValue, today, renderAudio, className = 'fields' }) {
  return (
    <div className={className}>
      {step.fields.map((field) => (
        <Field
          key={field.key}
          field={field}
          value={values[field.key]}
          error={errors[field.key]}
          onChange={(v) => setValue(field.key, v)}
          today={today}
          renderAudio={renderAudio}
          values={values}
          setValue={setValue}
        />
      ))}
    </div>
  );
}
