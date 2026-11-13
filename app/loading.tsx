export default function Loading() {
  // Full viewport height on purpose. At 40vh the footer sat inside the initial
  // viewport, so the moment the real page arrived the footer was pushed
  // thousands of pixels down and Lighthouse recorded CLS 0.6 on that route.
  // Anything at or above 100svh keeps the footer below the fold in both states.
  return (
    <div className="flex min-h-svh items-center justify-center px-4 py-20">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-primary/20 border-t-brand-primary dark:border-chrome-text/20 dark:border-t-brand-secondary" />
        <p className="text-sm text-ink/70">Loading...</p>
      </div>
    </div>
  );
}