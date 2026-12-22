import './form.css';

// Read-only list of files being uploaded, with a progress bar each (progress keyed by file name).
export default function UploadProgressList({ files = [], progress = {} }) {
  if (!files.length) return null;
  return (
    <>
    <p className="upload-progress__note">Keep this page open while your audio uploads.</p>
    <ul className="audio-upload__list upload-progress">
      {files.map((file) => {
        const pct = progress[file.name] ?? 0;
        return (
          <li className="audio-upload__item upload-progress__item" key={`${file.name}-${file.size}`}>
            <span className="audio-upload__name">{file.name}</span>
            <span className="audio-upload__size">{pct}%</span>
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
          </li>
        );
      })}
    </ul>
    </>
  );
}
