import React from 'react';
import { RefreshCw } from 'lucide-react';

interface CaptchaSvgProps {
  code: string;
  onRefresh: () => void;
}

export const CaptchaSvg: React.FC<CaptchaSvgProps> = ({ code, onRefresh }) => {
  const chars = code.split('');
  const rotations = [-10, 7, -6, 9, -8];
  const yOffsets = [32, 29, 34, 30, 33];

  return (
    <div className="mt-2.5 flex items-center gap-2">
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900">
        <svg
          width="170"
          height="48"
          viewBox="0 0 170 48"
          role="img"
          aria-label="CAPTCHA"
          className="block select-none"
        >
          <defs>
            <linearGradient id="capBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3f4f6" />
              <stop offset="100%" stopColor="#e5e7eb" />
            </linearGradient>
          </defs>
          <rect width="170" height="48" fill="url(#capBg)" />
          {/* Subtle distortion lines */}
          <path d="M8 14 Q 55 40, 162 12" stroke="#9ca3af" strokeWidth="1.2" fill="none" opacity="0.7" />
          <path d="M5 36 Q 85 8, 165 34" stroke="#6b7280" strokeWidth="1" fill="none" opacity="0.55" />
          <line x1="20" y1="6" x2="145" y2="42" stroke="#9ca3af" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.6" />
          {chars.map((ch, idx) => {
            const x = 22 + idx * 30;
            const y = yOffsets[idx % yOffsets.length];
            const rot = rotations[idx % rotations.length];
            return (
              <text
                key={`${ch}-${idx}`}
                x={x}
                y={y}
                fill="#111827"
                fontFamily="JetBrains Mono, monospace"
                fontSize="24"
                fontWeight="700"
                transform={`rotate(${rot} ${x} ${y})`}
              >
                {ch}
              </text>
            );
          })}
        </svg>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        aria-label="Yangi CAPTCHA"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-transform active:scale-95 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
      >
        <RefreshCw className="h-4 w-4" />
      </button>
    </div>
  );
};
