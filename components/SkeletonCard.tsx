export default function SkeletonCard() {
  return (
    <div className="rounded-xl p-5 border border-bamboo" style={{ backgroundColor: 'var(--bg-card)' }}>
      <div className="flex justify-between mb-4">
        <div className="skeleton-shimmer h-4 w-16 rounded" />
        <div className="skeleton-shimmer h-4 w-32 rounded" />
      </div>
      <div className="space-y-3 mb-4">
        <div className="skeleton-shimmer h-4 w-full rounded" />
        <div className="skeleton-shimmer h-4 w-4/5 rounded" />
        <div className="skeleton-shimmer h-4 w-3/5 rounded" />
      </div>
      <div className="border-t border-bamboo pt-3 flex gap-4">
        <div className="skeleton-shimmer h-6 w-14 rounded" />
        <div className="skeleton-shimmer h-6 w-14 rounded" />
        <div className="skeleton-shimmer h-6 w-14 rounded" />
        <div className="skeleton-shimmer h-6 w-14 rounded" />
      </div>
    </div>
  );
}
