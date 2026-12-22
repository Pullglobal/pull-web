export default function Confirmation() {
  return (
    <section className="confirmation" aria-live="polite">
      <svg className="confirmation__check" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
        <circle cx="32" cy="32" r="30" fill="var(--pull-green)" />
        <path d="M19 33l9 9 17-19" fill="none" stroke="var(--pull-charcoal)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="step-heading">Thank you!</h1>
      <p>We&apos;ve received your info. The Pull team will be in touch soon.</p>
    </section>
  );
}
