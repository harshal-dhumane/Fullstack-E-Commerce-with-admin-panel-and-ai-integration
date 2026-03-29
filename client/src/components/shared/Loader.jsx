function Loader({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="flex items-center gap-4 rounded-[1.75rem] border border-white/80 bg-white/90 px-6 py-4 shadow-soft backdrop-blur transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/85">
        <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-brand-500 animate-spin dark:border-slate-700 dark:border-t-brand-400" />
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Preparing a polished view
          </p>
        </div>
      </div>
    </div>
  );
}

export default Loader;
