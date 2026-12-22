import StepCard from '../components/StepCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import StepFields from './StepFields.jsx';

export default function Welcome({ step, stepNumber, total, children, ...fieldProps }) {
  return (
    <>
      <StepCard>
        <ProgressBar step={stepNumber} total={total} label={step.title} />
        <StepFields step={step} {...fieldProps} />
        {children}
      </StepCard>
    </>
  );
}
