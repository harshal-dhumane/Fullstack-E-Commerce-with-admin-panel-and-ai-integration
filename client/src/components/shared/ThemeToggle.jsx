import MotionButton from "./MotionButton";
import { useTheme } from "../../context/ThemeContext";

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <MotionButton
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="group relative flex h-11 items-center gap-2 overflow-hidden rounded-full border border-white/70 bg-white/85 px-3 text-slate-700 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-600 hover:shadow-soft dark:border-slate-700/70 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-brand-500/50 dark:hover:text-brand-200"
    >
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white transition-transform duration-300 dark:translate-x-[1.55rem] dark:bg-brand-500">
        {isDark ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            <path d="M12 3.75a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0V4.5a.75.75 0 0 1 .75-.75Zm0 14.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 12 18Zm8.25-6.75a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1 0-1.5h1.5ZM6.75 12a.75.75 0 0 1-.75.75H4.5a.75.75 0 0 1 0-1.5H6a.75.75 0 0 1 .75.75Zm10.157-5.407a.75.75 0 0 1 1.06 0l1.06 1.06a.75.75 0 1 1-1.06 1.061l-1.06-1.061a.75.75 0 0 1 0-1.06Zm-11.934 0a.75.75 0 0 1 1.06 1.06L4.973 8.714a.75.75 0 0 1-1.06-1.061l1.06-1.06Zm14.054 11.934a.75.75 0 0 1 0 1.06l-1.06 1.06a.75.75 0 1 1-1.061-1.06l1.061-1.06a.75.75 0 0 1 1.06 0ZM7.033 18.527a.75.75 0 0 1 0 1.06l-1.06 1.06a.75.75 0 1 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0ZM12 8.25a3.75 3.75 0 1 1 0 7.5 3.75 3.75 0 0 1 0-7.5Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            <path d="M14.53 3.47a.75.75 0 0 1 .82.2 8.25 8.25 0 1 0 4.98 11.57.75.75 0 0 1 1.33.68A9.75 9.75 0 1 1 14.35 2.65a.75.75 0 0 1 .18.82Z" />
          </svg>
        )}
      </span>
      <span className="text-xs font-semibold uppercase tracking-[0.24em]">
        {isDark ? "Dark" : "Light"}
      </span>
    </MotionButton>
  );
}

export default ThemeToggle;
