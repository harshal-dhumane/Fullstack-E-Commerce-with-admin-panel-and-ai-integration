import MotionButton from "../shared/MotionButton";
import { useEffect, useMemo, useRef, useState } from "react";

function SmartSearchBar({
  value,
  onChange,
  onSuggestionSelect,
  suggestions = [],
  correctedQuery = "",
  loading = false
}) {
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition || null;

    if (!SpeechRecognition) {
      return undefined;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        onChange(transcript);
      }
    };

    recognitionRef.current = recognition;
    setVoiceSupported(true);

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [onChange]);

  const visibleSuggestions = useMemo(
    () => suggestions.filter(Boolean).slice(0, 5),
    [suggestions]
  );

  const toggleVoiceSearch = () => {
    if (!recognitionRef.current) {
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      return;
    }

    recognitionRef.current.start();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="flex-1">
          <label
            className="text-sm font-semibold text-slate-900 dark:text-white"
            htmlFor="smart-search-input"
          >
            Smart search
          </label>
          <div className="mt-2 flex items-center gap-3 rounded-[1.75rem] border border-slate-300 bg-white px-4 py-3 shadow-sm transition focus-within:border-brand-500 dark:border-slate-700 dark:bg-slate-900">
            <input
              id="smart-search-input"
              type="search"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder='Try "red nike shoes under 3000"'
              className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />
            {loading ? (
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                Searching
              </span>
            ) : null}
          </div>
        </div>

        {voiceSupported ? (
          <MotionButton
            type="button"
            onClick={toggleVoiceSearch}
            className={`mt-7 rounded-full px-5 py-3 text-sm font-semibold transition ${
              isListening
                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200"
                : "border border-slate-300 text-slate-700 hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:text-slate-200"
            }`}
          >
            {isListening ? "Stop Voice Search" : "Voice Search"}
          </MotionButton>
        ) : null}
      </div>

      {correctedQuery && correctedQuery !== value.trim().toLowerCase() ? (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Corrected query: <span className="font-semibold text-slate-900 dark:text-white">{correctedQuery}</span>
        </p>
      ) : null}

      {visibleSuggestions.length ? (
        <div className="flex flex-wrap gap-2">
          {visibleSuggestions.map((suggestion) => (
            <MotionButton
              key={suggestion}
              type="button"
              onClick={() => onSuggestionSelect(suggestion)}
              className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {suggestion}
            </MotionButton>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default SmartSearchBar;
