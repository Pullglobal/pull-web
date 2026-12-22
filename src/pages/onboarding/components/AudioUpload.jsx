import { useRef, useState } from 'react';
import { AUDIO_RULES } from '../formSchema.js';
import './form.css';

const ACCEPT = '.mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a';

const formatMB = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
const sameFile = (a, b) => a.name === b.name && a.size === b.size;

function AudioIcon() {
  return (
    <svg className="audio-upload__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 2v6h6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10 17v-5l5-1v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="17" r="1.4" fill="currentColor" />
      <circle cx="14" cy="16" r="1.4" fill="currentColor" />
    </svg>
  );
}

export default function AudioUpload({
  files = [],
  multiple = false,
  error,
  needsReadd,
  progress,
  onChange,
  id = 'field-audioFiles',
  describedBy,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const hint = `${AUDIO_RULES.extensions.map((e) => e.slice(1).toUpperCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')} · up to ${AUDIO_RULES.maxBytes / (1024 * 1024)} MB each`;

  const addFiles = (picked) => {
    if (!picked.length) return;
    if (!multiple) return onChange([picked[0]]);
    const next = [...files];
    picked.forEach((f) => {
      if (!next.some((x) => sameFile(x, f))) next.push(f);
    });
    onChange(next);
  };

  const handleInput = (e) => {
    addFiles(Array.from(e.target.files || []));
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer?.files || []));
  };

  const openPicker = () => inputRef.current && inputRef.current.click();

  return (
    <div className="audio-upload">
      <input
        ref={inputRef}
        id={id}
        className="audio-upload__input"
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        tabIndex={-1}
        aria-describedby={describedBy}
        aria-invalid={error ? 'true' : undefined}
        onChange={handleInput}
      />
      <button
        type="button"
        className={`audio-upload__zone${dragging ? ' is-dragging' : ''}${error ? ' has-error' : ''}`}
        aria-describedby={describedBy}
        aria-invalid={error ? 'true' : undefined}
        onClick={openPicker}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <span className="audio-upload__zone-title">Drag &amp; drop or tap to choose audio</span>
        <span className="audio-upload__zone-hint">{hint}</span>
      </button>
      {needsReadd && <p className="audio-upload__readd">Please re-add your audio file(s).</p>}
      {files.length > 0 && (
        <ul className="audio-upload__list">
          {files.map((file) => {
            const pct = progress && progress[file.name];
            return (
              <li className="audio-upload__item" key={`${file.name}-${file.size}`}>
                <AudioIcon />
                <span className="audio-upload__name">{file.name}</span>
                <span className="audio-upload__size">{formatMB(file.size)}</span>
                <button
                  type="button"
                  className="audio-upload__remove"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => onChange(files.filter((f) => f !== file))}
                >
                  <span aria-hidden="true">×</span> Remove
                </button>
                {pct !== undefined && (
                  <div
                    className="audio-upload__progress"
                    role="progressbar"
                    aria-label={`Uploading ${file.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                  >
                    <div className="audio-upload__progress-bar" style={{ width: `${pct}%` }} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
