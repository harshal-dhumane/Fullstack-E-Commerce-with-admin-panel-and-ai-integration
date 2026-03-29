function GoogleAuthButton({ onClick, disabled, missingConfig }) {
  if (missingConfig) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
        Add your Firebase web app config to enable Google sign-in.
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
        <path
          fill="#4285F4"
          d="M21.805 10.023h-9.783v3.955h5.61c-.242 1.272-.968 2.35-2.06 3.073v2.553h3.328c1.948-1.793 3.07-4.434 3.07-7.558 0-.674-.06-1.322-.165-1.955Z"
        />
        <path
          fill="#34A853"
          d="M12.022 22c2.79 0 5.13-.925 6.84-2.507l-3.328-2.553c-.925.62-2.107.983-3.512.983-2.7 0-4.989-1.823-5.808-4.272H2.774v2.635A10.327 10.327 0 0 0 12.022 22Z"
        />
        <path
          fill="#FBBC05"
          d="M6.214 13.651a6.203 6.203 0 0 1 0-3.942V7.074H2.774a10.327 10.327 0 0 0 0 9.212l3.44-2.635Z"
        />
        <path
          fill="#EA4335"
          d="M12.022 6.078c1.517 0 2.88.522 3.95 1.548l2.962-2.963C17.146 2.998 14.807 2 12.022 2a10.327 10.327 0 0 0-9.248 5.074l3.44 2.635c.819-2.449 3.108-4.271 5.808-4.271Z"
        />
      </svg>
      <span>{disabled ? "Connecting..." : "Continue with Google"}</span>
    </button>
  );
}

export default GoogleAuthButton;
