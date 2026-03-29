function SearchSummary({ extracted, filter, similarCount, query }) {
  const tags = [
    extracted?.category && `Category: ${extracted.category}`,
    extracted?.brand && `Brand: ${extracted.brand}`,
    extracted?.color && `Color: ${extracted.color}`,
    extracted?.size && `Size: ${extracted.size}`,
    ...(extracted?.attributes || []).map((attribute) => `Feature: ${attribute}`),
    filter?.price?.$lte && `Max price: ${filter.price.$lte}`,
    filter?.price?.$gte && `Min price: ${filter.price.$gte}`
  ].filter(Boolean);

  if (!query) {
    return null;
  }

  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800/80">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">AI understood your query</p>
      {tags.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          No structured filters were detected, so the search falls back to general text matching.
        </p>
      )}
      {similarCount ? (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          No exact matches found. Showing {similarCount} similar products below as fallback options.
        </p>
      ) : null}
    </div>
  );
}

export default SearchSummary;
