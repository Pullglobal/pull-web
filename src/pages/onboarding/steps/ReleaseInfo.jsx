import StepCard from '../components/StepCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import AudioUpload from '../components/AudioUpload.jsx';
import StepFields from './StepFields.jsx';

export default function ReleaseInfo({ step, stepNumber, total, audioNeedsReadd, children, ...fieldProps }) {
  const renderAudio = ({ value, error, onChange }) => (
    <AudioUpload
      files={value}
      multiple={fieldProps.values.releaseType === 'Project'}
      error={error}
      needsReadd={audioNeedsReadd}
      describedBy={error ? 'error-audioFiles' : undefined}
      onChange={onChange}
    />
  );
  return (
    <>
      <StepCard>
        <ProgressBar step={stepNumber} total={total} label={step.title} />
        <StepFields step={step} {...fieldProps} renderAudio={renderAudio} className="fields two-col" />
        {children}
      </StepCard>
    </>
  );
}
