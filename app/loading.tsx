export default function Loading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center px-4 py-20">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-primary/20 border-t-brand-primary dark:border-chrome-text/20 dark:border-t-brand-secondary" />
        <p className="text-sm text-ink/60">Loading…</p>
      </div>
    </div>
  );
}