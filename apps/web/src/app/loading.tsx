export default function Loading() {
  return (
    <div className="loading" data-theme="dark" role="status" aria-live="polite">
      <span className="loading-bar" aria-hidden="true" />
      <span className="sr-only">A carregar…</span>
    </div>
  );
}
