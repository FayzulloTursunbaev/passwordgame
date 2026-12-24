import React, { useMemo } from 'react';
import { Trophy, Share2, RotateCcw } from 'lucide-react';
import { shareResultToTelegram } from '../utils/telegram';

interface VictoryModalProps {
  elapsedSeconds: number;
  passwordLength: number;
  onRestart: () => void;
}

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#ef4444'];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  elapsedSeconds,
  passwordLength,
  onRestart,
}) => {
  const confetti = useMemo(
    () =>
      Array.from({ length: 42 }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 1.4}s`,
        duration: `${2.2 + Math.random() * 2}s`,
        color: COLORS[i % COLORS.length],
      })),
    []
  );

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const formattedTime = `${mins} daq ${secs} son`;

  const handleShare = () => {
    const msg =
      `🏆 Men «Parol O‘yini»ning barcha 30 ta qoidasini ${formattedTime}da yengdim!\n` +
      `🔐 Parolim uzunligi: ${passwordLength} ta belgi.\n` +
      `Sen ham sinab ko‘r — uddalay olasanmi?`;
    shareResultToTelegram(msg);
  };

  return (
    <>
      {confetti.map((c) => (
        <span
          key={c.id}
          className="confetti-piece"
          style={{
            left: c.left,
            backgroundColor: c.color,
            animationDelay: c.delay,
            animationDuration: c.duration,
          }}
        />
      ))}

      <div className="animate-pop-in mx-auto mt-6 max-w-md rounded-3xl border border-emerald-200 bg-white p-7 text-center shadow-2xl dark:border-emerald-900/60 dark:bg-[#17181D]">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/30">
          <Trophy className="h-8 w-8" />
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight">Qoyil! Siz yutdingiz!</h2>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
          Barcha 30 ta qoida bajarildi va Pol 🐔 sog‘-salomat qoldi!
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-neutral-50 p-3.5 dark:bg-neutral-900">
            <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Sarflangan vaqt
            </div>
            <div className="mt-1 font-mono text-base font-bold text-neutral-900 dark:text-white">
              {formattedTime}
            </div>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-3.5 dark:bg-neutral-900">
            <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Parol uzunligi
            </div>
            <div className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
              {passwordLength} belgi
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#229ED9] py-3 text-sm font-semibold text-white transition active:scale-[0.98] hover:brightness-105"
          >
            <Share2 className="h-4 w-4" />
            Telegram’da ulashish
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-neutral-200 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 active:scale-[0.98] dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="h-4 w-4" />
            Qayta o‘ynash
          </button>
        </div>
      </div>
    </>
  );
};
