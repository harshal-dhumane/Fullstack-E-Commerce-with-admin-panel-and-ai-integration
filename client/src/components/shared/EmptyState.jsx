function EmptyState({ title, description }) {
  return (
    <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/90 p-10 text-center shadow-soft backdrop-blur transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900/85">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current stroke-[1.8]">
          <path d="M12 3v18M3 12h18" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{description}</p>
    </div>
  );
}

export default EmptyState;
