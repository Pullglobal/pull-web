import { useEffect, useRef, useState } from 'react';
import { STEPS, FORM_TITLE } from './formSchema.js';
import { config } from './config.js';
import { useOnboardingForm } from './lib/useOnboardingForm.js';
import { validateStep } from './lib/validate.js';
import { todayISO } from './lib/dates.js';
import { submitOnboarding } from './lib/submit.js';
import VideoEmbed from './components/VideoEmbed.jsx';
import Welcome from './steps/Welcome.jsx';
import ReleaseInfo from './steps/ReleaseInfo.jsx';
import Goals from './steps/Goals.jsx';
import Confirmation from './steps/Confirmation.jsx';
import './components/form.css';
import './OnboardingForm.css';

const STEP_COMPONENTS = { welcome: Welcome, release: ReleaseInfo, goals: Goals };

function scrollToTop() {
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // ignore
    }
  }
}

function focusField(key) {
  let el = document.getElementById(`field-${key}`);
  if (!el) return;
  // The audio file input is visually hidden; focus its visible drop zone instead.
  if (el.type === 'file') el = el.parentElement?.querySelector('.audio-upload__zone') || el;
  el.focus();
  if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center' });
}

// The one component Pull mounts on its site.
export default function OnboardingForm() {
  const today = todayISO();
  const { values, errors, stepIndex, audioNeedsReadd, setValue, next, back, reset } = useOnboardingForm();
  const [website, setWebsite] = useState(''); // honeypot, never saved in the draft
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [progress, setProgress] = useState({});
  const [done, setDone] = useState(false);
  const submittingRef = useRef(false);
  const revalidateRef = useRef(false);
  const mountedRef = useRef(false);

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const focusFirstError = (idx = stepIndex) => {
    const errs = validateStep(STEPS[idx], values, today);
    const first = STEPS[idx].fields.find((f) => errs[f.key]);
    if (first) focusField(first.key);
  };

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (revalidateRef.current) {
      // We were sent back to an earlier step that is missing something (e.g. audio lost on refresh).
      revalidateRef.current = false;
      next();
      focusFirstError();
      return;
    }
    scrollToTop();
    const heading = document.querySelector('.onboarding .step-heading');
    if (heading) heading.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  useEffect(() => {
    if (done) scrollToTop();
  }, [done]);

  const submit = async () => {
    if (submittingRef.current) return;
    if (!next()) {
      focusFirstError();
      return;
    }
    const earlier = STEPS.findIndex(
      (s, i) => i < stepIndex && Object.keys(validateStep(s, values, today)).length > 0,
    );
    if (earlier !== -1) {
      revalidateRef.current = true;
      for (let i = stepIndex; i > earlier; i -= 1) back();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    setProgress({});
    try {
      await submitOnboarding(
        { ...values, website },
        { onProgress: (name, pct) => setProgress((p) => ({ ...p, [name]: pct })) },
      );
      reset();
      setWebsite('');
      setDone(true);
    } catch (err) {
      setSubmitError((err && err.message) || 'Something went wrong. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLast) {
      submit();
      return;
    }
    if (!next()) focusFirstError();
  };

  const handleBack = () => {
    setSubmitError(null);
    back();
  };

  if (done) {
    return (
      <div className="onboarding">
        <Confirmation />
      </div>
    );
  }

  const StepComponent = STEP_COMPONENTS[step.id];

  return (
    <div className="onboarding">
      {/* Heading and video live here, not in each step, so the video keeps
          playing when the client moves between pages. */}
      {stepIndex === 0 ? (
        <h1 className="step-heading" tabIndex={-1}>{FORM_TITLE}</h1>
      ) : (
        <h2 className="step-heading" tabIndex={-1}>{step.title}</h2>
      )}
      <VideoEmbed url={config.VIDEO_URL} />
      <form className="onboarding__form" noValidate onSubmit={handleSubmit}>
        <div className="visually-hidden">
          <label htmlFor="field-website">Leave this empty</label>
          <input
            id="field-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <StepComponent
          step={step}
          stepNumber={stepIndex + 1}
          total={STEPS.length}
          values={values}
          errors={errors}
          setValue={setValue}
          today={today}
          audioNeedsReadd={audioNeedsReadd}
          submitting={submitting}
          progress={progress}
        >
          {isLast && submitError && (
            <div className="submit-error" role="alert">
              <p className="submit-error__text">{submitError}</p>
              <button type="button" className="btn btn--secondary" onClick={submit} disabled={submitting}>
                Try again
              </button>
            </div>
          )}
          <div className="step-footer">
            {stepIndex > 0 && (
              <button type="button" className="btn btn--text" onClick={handleBack} disabled={submitting}>
                <span aria-hidden="true">←</span> Back
              </button>
            )}
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {isLast ? (submitting ? 'Submitting…' : 'Submit') : (
                <>
                  Next <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </div>
        </StepComponent>
      </form>
    </div>
  );
}
