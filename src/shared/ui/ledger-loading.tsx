export function LedgerLoading({ label }: { label: string }) {
  return (
    <div className="animate-pulse space-y-5" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-4 w-36 rounded-lg bg-slate-200" />
      <div className="flex justify-between gap-4">
        <div className="h-10 w-1/3 rounded-xl bg-slate-200" />
        <div className="h-12 w-36 rounded-xl bg-receipt" />
      </div>
      <div className="h-12 max-w-lg rounded-xl bg-white" />
      <div className="divide-y divide-slate-100 rounded-card bg-white">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 p-5">
            <div className="size-10 rounded-xl bg-receipt" />
            <div className="mr-auto h-4 w-1/3 rounded bg-slate-100" />
            <div className="hidden h-4 w-1/4 rounded bg-slate-100 sm:block" />
            <div className="h-4 w-16 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
