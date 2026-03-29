function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-soft transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="skeleton-shimmer aspect-[4/3]" />
      <div className="space-y-3 p-5">
        <div className="skeleton-shimmer h-3 w-20 rounded-full" />
        <div className="skeleton-shimmer h-5 w-3/4 rounded-full" />
        <div className="skeleton-shimmer h-4 w-1/2 rounded-full" />
        <div className="skeleton-shimmer h-4 w-2/3 rounded-full" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="skeleton-shimmer h-11 rounded-full" />
          <div className="skeleton-shimmer h-11 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

export default ProductGridSkeleton;
