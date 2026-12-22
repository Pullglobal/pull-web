import StepCard from '../components/StepCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import UploadProgressList from '../components/UploadProgressList.jsx';
import StepFields from './StepFields.jsx';

export default function Goals({ step, stepNumber, total, submitting, progress, children, ...fieldProps }) {
  return (
    <>
      <StepCard>
        <ProgressBar step={stepNumber} total={total} label={step.title} />
        <StepFields step={step} {...fieldProps} className="fields two-col" />
        {submitting && <UploadProgressList files={fieldProps.values.audioFiles} progress={progress} />}
        {children}
      </StepCard>
    </>
  );
}
