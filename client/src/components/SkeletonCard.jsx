function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-card)]">
      <div className="skeleton h-48 w-full" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="flex items-center justify-between">
          <div className="skeleton h-4 w-20 rounded" />
          <div className="skeleton h-6 w-11 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export default SkeletonCard
