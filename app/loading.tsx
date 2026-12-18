export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-white" role="status" aria-live="polite">
      <span className="flex flex-col items-center gap-4">
        <span className="size-10 animate-spin rounded-full border-[3px] border-sg-100 border-t-persian" />
        <span className="text-[14px] font-medium text-sg-400">Loading…</span>
      </span>
    </div>
  );
}
