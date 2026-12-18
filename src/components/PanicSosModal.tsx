import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';

interface PanicSosModalProps {
  open: boolean;
  onClose: () => void;
  onAskAiRescue: () => void;
}

const DISTRACTION_PROMPTS = [
  'Drop and do 25 pushups immediately to burn off restless energy.',
  'Leave your phone in another room and walk outside for 5 minutes.',
  'Splash cold water on your face or take a quick cold shower.',
  'Drink a glass of cold water and remind yourself why you started.',
];

export function PanicSosModal({
  open,
  onClose,
  onAskAiRescue,
}: PanicSosModalProps) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [promptIndex, setPromptIndex] = useState(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setSecondsElapsed(0);
    const id = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const cyclePos = secondsElapsed % 14;
  let phaseLabel = 'Inhale slowly';
  let phaseTimer = 4 - cyclePos;
  let scaleClass = 'scale-110 bg-emerald-500/20 border-emerald-400';
  if (cyclePos >= 4 && cyclePos < 8) {
    phaseLabel = 'Hold steady';
    phaseTimer = 8 - cyclePos;
    scaleClass = 'scale-110 bg-amber-500/20 border-amber-400';
  } else if (cyclePos >= 8) {
    phaseLabel = 'Exhale slowly';
    phaseTimer = 14 - cyclePos;
    scaleClass = 'scale-95 bg-neutral-500/15 border-neutral-400';
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="panic-sos-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-xs p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#1E1F21] p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-rose-500">
              Urge Emergency Reset
            </p>
            <h2
              id="panic-sos-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5"
            >
              Breathe. The urge will pass.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Panic SOS dialog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-black p-6 flex flex-col items-center justify-center text-center gap-4">
          <div
            className={`w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center transition-transform duration-700 ease-out ${scaleClass}`}
          >
            <span className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
              {phaseTimer}s
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-neutral-300 mt-1">
              {phaseLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            4s inhale · 4s hold · 6s exhale
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-[#252628] p-4 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Quick Reset Idea
            </p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              {DISTRACTION_PROMPTS[promptIndex]}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setPromptIndex((i) => (i + 1) % DISTRACTION_PROMPTS.length)
            }
            aria-label="Next action suggestion"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-700 shrink-0 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAskAiRescue();
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#084E53] hover:bg-[#0B666C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI Coach for Urge Rescue
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 text-slate-700 dark:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800 text-sm font-medium transition-colors"
          >
            I’m Good, Back to Streak
          </button>
        </div>
      </div>
    </div>
  );
}
