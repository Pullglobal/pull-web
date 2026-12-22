import './form.css';

export default function ProgressBar({ step, total, label }) {
  const pct = (step / total) * 100;
  return (
    <div className="progress">
      <div className="progress__meta">
        <span>STEP {step} OF {total}</span>
        <span className="progress__label">{label}</span>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Step ${step} of ${total}`}
      >
        <div className="progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
