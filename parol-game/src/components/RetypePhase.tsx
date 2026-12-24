import React, { useEffect, useState } from 'react';
import { ShieldCheck, Timer, AlertCircle } from 'lucide-react';
import { hapticNotify } from '../utils/telegram';

interface RetypePhaseProps {
  originalPassword: string;
  onSuccess: () => void;
  onFail: () => void;
}

export const RetypePhase: React.FC<RetypePhaseProps> = ({
  originalPassword,
  onSuccess,
  onFail,
}) => {
  const [typed, setTyped] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [mismatch, setMismatch] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onFail();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onFail]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typed === originalPassword) {
      hapticNotify('success');
      onSuccess();
    } else {
      hapticNotify('error');
      setMismatch(true);
      setTimeout(() => setMismatch(false), 500);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="animate-pop-in mx-auto mt-6 max-w-xl rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl dark:border-neutral-800 dark:bg-[#17181D]">
      <div className="mb-4 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          FINAL SINOV
        </div>
        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
            secondsLeft <= 20
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
              : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200'
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          {mins}:{secs}
        </div>
      </div>

      <h2 className="text-xl font-bold tracking-tight">Parolingizni qayta kiriting</h2>
      <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
        Hamma 30 ta qoidani bajardingiz! Endi uni xavfsizlik uchun xotiradan xatosiz qayta yozib tasdiqlang.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <textarea
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          rows={3}
          autoFocus
          placeholder="Parolni aynan qayta yozing..."
          className={`w-full rounded-2xl border bg-neutral-50 p-3.5 font-mono text-sm outline-none transition dark:bg-neutral-900 ${
            mismatch
              ? 'animate-shake border-rose-500 ring-2 ring-rose-500/20'
              : 'border-neutral-200 focus:border-neutral-900 dark:border-neutral-700 dark:focus:border-neutral-400'
          }`}
        />

        {mismatch && (
          <div className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-4 w-4" />
            Parollar mos kelmadi. Yana urinib ko‘ring!
          </div>
        )}

        <div className="flex gap-2.5">
          <button
            type="submit"
            className="flex-1 rounded-2xl bg-neutral-900 py-3 text-sm font-semibold text-white transition active:scale-[0.98] hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
          >
            Tasdiqlash
          </button>
          <button
            type="button"
            onClick={onFail}
            className="rounded-2xl border border-neutral-200 px-4 py-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300"
          >
            Ko‘rish
          </button>
        </div>
      </form>
    </div>
  );
};
