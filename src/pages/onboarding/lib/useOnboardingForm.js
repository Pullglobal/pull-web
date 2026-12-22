import { useCallback, useEffect, useRef, useState } from 'react';
import { STEPS } from '../formSchema';
import { validateField, validateStep } from './validate';
import { todayISO } from './dates';

const DRAFT_KEY = 'pull-onboarding-draft-v1';

const allFields = STEPS.flatMap((s) => s.fields);

function initialValues() {
  const v = {};
  allFields.forEach((f) => {
    v[f.key] = f.default ?? '';
    // Companion values: the "No release date." box and a location's map coordinates.
    if (f.optOut) v[f.optOut.key] = '';
    if (f.coordsKey) v[f.coordsKey] = '';
  });
  v.audioFiles = [];
  return v;
}

function readDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || typeof d.values !== 'object' || d.values === null) {
      return null;
    }
    const values = initialValues();
    Object.keys(values).forEach((k) => {
      if (k !== 'audioFiles' && typeof d.values[k] === 'string') values[k] = d.values[k];
    });
    const idx = Number.isInteger(d.stepIndex) ? d.stepIndex : 0;
    return {
      values,
      stepIndex: Math.min(Math.max(idx, 0), STEPS.length - 1),
      hadAudio: d.hadAudio === true,
    };
  } catch {
    return null;
  }
}

function isPristine(values, stepIndex) {
  const blank = initialValues();
  return (
    stepIndex === 0 &&
    values.audioFiles.length === 0 &&
    Object.entries(values).every(([k, v]) => k === 'audioFiles' || v === blank[k])
  );
}

function writeDraft(values, stepIndex, audioNeedsReadd) {
  try {
    if (isPristine(values, stepIndex)) {
      localStorage.removeItem(DRAFT_KEY);
      return;
    }
    const { audioFiles, ...rest } = values;
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ values: rest, stepIndex, hadAudio: audioFiles.length > 0 || audioNeedsReadd }),
    );
  } catch {
    // storage unavailable: drafts are best-effort
  }
}

export function useOnboardingForm({ today } = {}) {
  const [draft] = useState(readDraft);
  const [values, setValues] = useState(() => (draft ? draft.values : initialValues()));
  const [stepIndex, setStepIndex] = useState(() => (draft ? draft.stepIndex : 0));
  const [errors, setErrors] = useState({});
  const [audioNeedsReadd, setAudioNeedsReadd] = useState(() => !!draft && draft.hadAudio);

  useEffect(() => {
    writeDraft(values, stepIndex, audioNeedsReadd);
  }, [values, stepIndex, audioNeedsReadd]);

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const setValue = useCallback(
    (key, value) => {
      const nextValues = { ...valuesRef.current, [key]: value };
      valuesRef.current = nextValues;
      setValues(nextValues);
      setErrors((prevErrors) => {
        if (!(key in prevErrors)) return prevErrors;
        const field = allFields.find((f) => f.key === key);
        const msg = field ? validateField(field, value, nextValues, today ?? todayISO()) : null;
        const copy = { ...prevErrors };
        if (msg) copy[key] = msg;
        else delete copy[key];
        return copy;
      });
      if (key === 'audioFiles' && Array.isArray(value) && value.length > 0) {
        setAudioNeedsReadd(false);
      }
    },
    [today],
  );

  const next = useCallback(() => {
    const errs = validateStep(STEPS[stepIndex], values, today ?? todayISO());
    setErrors(errs);
    if (Object.keys(errs).length > 0) return false;
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
    return true;
  }, [stepIndex, values, today]);

  const back = useCallback(() => {
    setErrors({});
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues());
    setStepIndex(0);
    setErrors({});
    setAudioNeedsReadd(false);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { values, errors, stepIndex, audioNeedsReadd, setValue, next, back, reset };
}
