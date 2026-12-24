import React from 'react';
import { Check, X, Sparkles } from 'lucide-react';
import { RuleEvaluation } from '../types';

interface RuleCardProps {
  rule: RuleEvaluation;
  children?: React.ReactNode;
}

export const RuleCard: React.FC<RuleCardProps> = ({ rule, children }) => {
  const passed = rule.passed;
  const skipped = rule.skipped;

  return (
    <div
      className={`rule-card-enter overflow-hidden rounded-2xl border transition-all duration-300 ${
        skipped
          ? 'border-sky-200 bg-sky-50/70 dark:border-sky-900/60 dark:bg-sky-950/30'
          : passed
          ? 'border-emerald-200/90 bg-emerald-50/65 dark:border-emerald-900/60 dark:bg-emerald-950/25'
          : 'border-rose-200 bg-white shadow-[0_6px_24px_-12px_rgba(225,29,72,0.22)] dark:border-rose-900/70 dark:bg-[#17181D]'
      }`}
    >
      {/* Header bar */}
      <div
        className={`flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold ${
          skipped
            ? 'bg-sky-100/70 text-sky-900 dark:bg-sky-900/30 dark:text-sky-200'
            : passed
            ? 'bg-emerald-100/75 text-emerald-900 dark:bg-emerald-900/35 dark:text-emerald-200'
            : 'bg-rose-50 text-rose-900 dark:bg-rose-950/45 dark:text-rose-200'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200 ${
              skipped
                ? 'bg-sky-500'
                : passed
                ? 'bg-emerald-500 scale-100'
                : 'bg-rose-500'
            }`}
          >
            {skipped ? (
              <Sparkles className="h-3.5 w-3.5" />
            ) : passed ? (
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            ) : (
              <X className="h-3.5 w-3.5 stroke-[3]" />
            )}
          </span>
          <span>
            {rule.id}-qoida <span className="font-normal opacity-75">· {rule.title}</span>
          </span>
        </div>

        {rule.badge && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
              passed
                ? 'bg-emerald-200/70 text-emerald-900 dark:bg-emerald-800/50 dark:text-emerald-100'
                : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200'
            }`}
          >
            {rule.badge}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="px-4 py-3 text-[14px] leading-relaxed text-neutral-700 dark:text-neutral-200">
        <p>{rule.description}</p>
        {children}
      </div>
    </div>
  );
};
