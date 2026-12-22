import TextInput from './TextInput.jsx';
import ChoiceGroup from './ChoiceGroup.jsx';
import DateField from './DateField.jsx';
import LocationSearch from './LocationSearch.jsx';
import DurationSlider from './DurationSlider.jsx';
import TimeSelect from './TimeSelect.jsx';
import './form.css';

function Label({ field, htmlFor }) {
  return (
    <label className="field__label" htmlFor={htmlFor}>
      {field.label}
      {field.required && <span className="required-mark" aria-hidden="true">*</span>}
    </label>
  );
}

export default function Field({ field, value, error, onChange, today, renderAudio, values = {}, setValue }) {
  const width = field.width === 'half' ? 'field--half' : 'field--full';
  const id = `field-${field.key}`;
  let body;

  if (field.type === 'choice') {
    body = <ChoiceGroup field={field} value={value} error={error} onChange={onChange} />;
  } else if (field.type === 'audio') {
    body = (
      <>
        <Label field={field} htmlFor={id} />
        {renderAudio && renderAudio({ field, value, error, onChange })}
      </>
    );
  } else {
    const optedOut = Boolean(field.optOut) && values[field.optOut.key] === 'yes';
    const props = { field, value, error, onChange };
    let control;
    if (field.type === 'date') control = <DateField {...props} today={today} disabled={optedOut} />;
    else if (field.type === 'location') {
      control = <LocationSearch {...props} onCoords={(c) => setValue && setValue(field.coordsKey, c)} />;
    } else if (field.type === 'duration') control = <DurationSlider {...props} />;
    else if (field.type === 'time') control = <TimeSelect {...props} />;
    else control = <TextInput {...props} type={field.type} multiline={field.type === 'paragraph'} />;
    body = (
      <>
        <Label field={field} htmlFor={id} />
        {control}
        {field.optOut && (
          <label className="field__optout">
            <input
              type="checkbox"
              checked={optedOut}
              onChange={(e) => {
                setValue && setValue(field.optOut.key, e.target.checked ? 'yes' : '');
                if (e.target.checked) onChange('');
              }}
            />
            <span>{field.optOut.label}</span>
          </label>
        )}
        {field.note && <p className="field__note">{field.note}</p>}
      </>
    );
  }

  return (
    <div className={`field ${width}${field.tall ? ' field--tall' : ''}`}>
      {body}
      {error && (
        <p className="field__error" id={`error-${field.key}`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
