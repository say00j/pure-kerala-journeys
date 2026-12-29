export const PageLoading = () => (
  <div className="container state" role="status" aria-live="polite"><span className="spinner" aria-hidden="true" /> Loading…</div>
);

export const CardSkeletons = ({ count = 6 }) => (
  <div className="grid grid-cards" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => <div key={i} className="skeleton card-skel" />)}
  </div>
);

export function ErrorState({ error, onRetry, title = 'We could not load this' }) {
  return (
    <div className="state state-error" role="alert">
      <h3>{title}</h3>
      <p>{error?.message || 'Please try again.'}</p>
      {onRetry && <button className="btn btn-ghost" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export const EmptyState = ({ title, children }) => (
  <div className="state"><h3>{title}</h3><p>{children}</p></div>
);
