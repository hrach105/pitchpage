// Shown instantly while a dashboard page loads
export default function Loading() {
  return (
    <div className="flex animate-pulse flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-56 rounded-xl bg-white" />
      <div className="h-24 rounded-3xl bg-white" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-3xl bg-lavender-soft" />
        <div className="h-28 rounded-3xl bg-sky-soft" />
        <div className="h-28 rounded-3xl bg-mint-soft" />
      </div>
      <div className="h-64 rounded-3xl bg-white" />
    </div>
  );
}
