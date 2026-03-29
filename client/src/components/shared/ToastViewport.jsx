import { useToast } from "../../context/ToastContext";

const TOAST_TONE_STYLES = {
  success: "border-emerald-200 bg-white text-slate-900",
  error: "border-rose-200 bg-white text-slate-900",
  info: "border-slate-200 bg-white text-slate-900"
};

function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-[1.5rem] border px-4 py-4 shadow-soft backdrop-blur transition duration-300 animate-[float_0.6s_ease-out] ${TOAST_TONE_STYLES[toast.tone] || TOAST_TONE_STYLES.info}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span
                className={`mt-0.5 h-2.5 w-2.5 rounded-full ${
                  toast.tone === "success"
                    ? "bg-emerald-500"
                    : toast.tone === "error"
                      ? "bg-rose-500"
                      : "bg-brand-500"
                }`}
              />
              <div>
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.message ? (
                  <p className="mt-1 text-sm leading-6 text-slate-600">{toast.message}</p>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 transition hover:text-slate-900"
            >
              Close
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ToastViewport;
