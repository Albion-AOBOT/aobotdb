export function LoadingState() {
  return (
    <div aria-busy="true" className="space-y-8">
      <div className="space-y-3">
        <div className="h-5 w-24 animate-pulse rounded-md border-2 border-ink/15 bg-surface-2" />
        <div className="h-10 w-64 animate-pulse rounded-lg border-2 border-ink/15 bg-surface-2" />
        <div className="h-4 w-80 animate-pulse rounded-md border-2 border-ink/15 bg-surface-2" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            className="h-24 animate-pulse rounded-xl border-2 border-ink/15 bg-surface-2"
            key={index}
          />
        ))}
      </div>
      <div className="h-72 rounded-xl border-2 border-ink/15 bg-surface-2/70" />
    </div>
  )
}
