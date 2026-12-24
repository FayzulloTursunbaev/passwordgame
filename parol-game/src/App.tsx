import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Copy,
  Check,
  Flame,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { GameConfig, GameDynamicState, GamePhase } from './types';
import {
  AFFIRMATIONS,
  QUICK_ELEMENTS,
  SPONSORS,
  createGameConfig,
  formatCurrentTime,
  generateCaptcha,
} from './utils/data';
import { TOTAL_RULES, computeLiveStats, evaluateAllRules } from './utils/rules';
import { hapticImpact, hapticNotify, initTelegramApp } from './utils/telegram';
import { CaptchaSvg } from './components/CaptchaSvg';
import { ChessBoard } from './components/ChessBoard';
import { RuleCard } from './components/RuleCard';
import { RetypePhase } from './components/RetypePhase';
import { VictoryModal } from './components/VictoryModal';

const SACRIFICE_POOL = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'p', 'q', 'w', 'x', 'z'];

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [phase, setPhase] = useState<GamePhase>('playing');
  const [config, setConfig] = useState<GameConfig>(() => createGameConfig());
  const [password, setPassword] = useState('');
  const [maxUnlocked, setMaxUnlocked] = useState(1);
  const [copied, setCopied] = useState(false);
  const [startTime, setStartTime] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showElementsHelp, setShowElementsHelp] = useState(false);

  const [dynamic, setDynamic] = useState<GameDynamicState>({
    sacrificedLetters: [],
    fireActive: false,
    fireExtinguished: false,
    paulHatched: false,
    paulFedAt: Date.now(),
    paulDeadReason: null,
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevPassedCountRef = useRef<number>(0);

  // Initialize Telegram WebApp SDK & theme
  useEffect(() => {
    const { isDark, firstName } = initTelegramApp();
    setDarkMode(isDark);
    setUserName(firstName);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  // Keep current HH:MM fresh for Rule 30
  useEffect(() => {
    const interval = setInterval(() => {
      const nowStr = formatCurrentTime();
      setConfig((prev) => (prev.currentTime === nowStr ? prev : { ...prev, currentTime: nowStr }));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => computeLiveStats(password), [password]);

  const allRules = useMemo(
    () => evaluateAllRules(password, config, dynamic, stats),
    [password, config, dynamic, stats]
  );

  // Unlock next rule sequentially when all currently unlocked rules pass
  useEffect(() => {
    if (phase !== 'playing' || password.length === 0) return;

    const currentSlice = allRules.slice(0, maxUnlocked);
    const allCurrentPassed = currentSlice.every((r) => r.passed);

    if (allCurrentPassed && maxUnlocked < TOTAL_RULES) {
      hapticNotify('success');
      setMaxUnlocked((prev) => Math.min(TOTAL_RULES, prev + 1));
    }
  }, [allRules, maxUnlocked, password.length, phase]);

  // Trigger Fire event on Rule 20 unlock
  useEffect(() => {
    if (maxUnlocked >= 20 && !dynamic.fireActive && !dynamic.fireExtinguished) {
      hapticNotify('warning');
      setDynamic((prev) => ({ ...prev, fireActive: true }));
      setPassword((prev) => (prev.includes('🔥') ? prev : `🔥${prev}`));
    }
  }, [maxUnlocked, dynamic.fireActive, dynamic.fireExtinguished]);

  // Hatch Paul (Egg -> Chicken) on Rule 23 unlock
  useEffect(() => {
    if (maxUnlocked >= 23 && !dynamic.paulHatched) {
      hapticImpact('heavy');
      setDynamic((prev) => ({ ...prev, paulHatched: true, paulFedAt: Date.now() }));
      setPassword((prev) => {
        if (prev.includes('🐔')) return prev;
        if (prev.includes('🥚')) return prev.replace('🥚', '🐔');
        return `${prev}🐔`;
      });
    }
  }, [maxUnlocked, dynamic.paulHatched]);

  // Light haptic feedback when passing a new rule
  const unlockedRules = useMemo(() => allRules.slice(0, maxUnlocked), [allRules, maxUnlocked]);
  const passedCount = useMemo(
    () => unlockedRules.filter((r) => r.passed).length,
    [unlockedRules]
  );

  useEffect(() => {
    if (passedCount > prevPassedCountRef.current && phase === 'playing') {
      hapticImpact('light');
    }
    prevPassedCountRef.current = passedCount;
  }, [passedCount, phase]);

  const allCompleted = maxUnlocked === TOTAL_RULES && passedCount === TOTAL_RULES;

  // Insert helper snippet safely at the end of password
  const appendToPassword = useCallback((text: string) => {
    hapticImpact('light');
    setPassword((prev) => `${prev}${text}`);
    textareaRef.current?.focus();
  }, []);

  const handleExtinguishFire = useCallback(() => {
    hapticImpact('heavy');
    setPassword((prev) => prev.replaceAll('🔥', ''));
    setDynamic((prev) => ({ ...prev, fireActive: false, fireExtinguished: true }));
    textareaRef.current?.focus();
  }, []);

  const handleToggleSacrifice = useCallback((letter: string) => {
    hapticImpact('medium');
    setDynamic((prev) => {
      const exists = prev.sacrificedLetters.includes(letter);
      if (exists) {
        return {
          ...prev,
          sacrificedLetters: prev.sacrificedLetters.filter((l) => l !== letter),
        };
      }
      if (prev.sacrificedLetters.length >= 2) return prev;
      return {
        ...prev,
        sacrificedLetters: [...prev.sacrificedLetters, letter],
      };
    });
  }, []);

  const handleRefreshCaptcha = useCallback(() => {
    hapticImpact('light');
    setConfig((prev) => ({ ...prev, captcha: generateCaptcha() }));
  }, []);

  const handleCopyPassword = useCallback(async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      hapticImpact('light');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }, [password]);

  const handleRestart = useCallback(() => {
    hapticImpact('medium');
    setConfig(createGameConfig());
    setPassword('');
    setMaxUnlocked(1);
    setPhase('playing');
    setStartTime(Date.now());
    setElapsedSeconds(0);
    setShowElementsHelp(false);
    setDynamic({
      sacrificedLetters: [],
      fireActive: false,
      fireExtinguished: false,
      paulHatched: false,
      paulFedAt: Date.now(),
      paulDeadReason: null,
    });
    prevPassedCountRef.current = 0;
  }, []);

  const handleStartRetype = () => {
    hapticImpact('heavy');
    setElapsedSeconds(Math.max(1, Math.floor((Date.now() - startTime) / 1000)));
    setPhase('retype');
  };

  // Sort unlocked rules: Failed first (highest id first), then Passed (highest id first)
  const orderedRules = useMemo(() => {
    const failed = unlockedRules.filter((r) => !r.passed).sort((a, b) => b.id - a.id);
    const passed = unlockedRules.filter((r) => r.passed).sort((a, b) => b.id - a.id);
    return [...failed, ...passed];
  }, [unlockedRules]);

  // Render contextual interactive widgets inside specific rule cards
  const renderRuleHelper = (ruleId: number) => {
    switch (ruleId) {
      case 8:
        return (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SPONSORS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => appendToPassword(s)}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-xs font-medium text-neutral-700 transition active:scale-95 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                + {s}
              </button>
            ))}
          </div>
        );

      case 9:
        return (
          <div className="mt-2 rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
            <span className="font-semibold">Topilgan Rim raqamlari:</span>{' '}
            {stats.romanTokens.length === 0
              ? 'yo‘q'
              : stats.romanTokens.map((t) => `${t.token}(${t.value})`).join(' × ')}{' '}
            = <span className="font-mono font-bold">{stats.romanProduct}</span>
            <span className="ml-2 text-neutral-400">· Maslahat: V va VII (5×7=35)</span>
          </div>
        );

      case 10:
        return <CaptchaSvg code={config.captcha} onRefresh={handleRefreshCaptcha} />;

      case 11:
        return (
          <div className="mt-2.5 space-y-1.5">
            {config.wordle.hints.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1.5">
                {row.word.split('').map((letter, cIdx) => {
                  const color = row.colors[cIdx];
                  const cls =
                    color === 'g'
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : color === 'y'
                      ? 'bg-amber-400 text-neutral-900 border-amber-500'
                      : 'bg-neutral-200 text-neutral-700 border-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:border-neutral-600';
                  return (
                    <span
                      key={cIdx}
                      className={`flex h-8 w-8 items-center justify-center rounded-md border font-mono text-sm font-bold ${cls}`}
                    >
                      {letter}
                    </span>
                  );
                })}
              </div>
            ))}
            <p className="pt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              🟩 To‘g‘ri joyda · 🟨 So‘zda bor, boshqa joyda · ⬜ Yo‘q
            </p>
          </div>
        );

      case 13:
        return (
          <div className="mt-2.5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-2xl dark:bg-indigo-950/50">
              {config.moonPhase.emoji}
            </div>
            <div className="text-xs">
              <div className="font-semibold text-neutral-800 dark:text-neutral-100">
                {config.moonPhase.name}
              </div>
              <button
                type="button"
                onClick={() => appendToPassword(config.moonPhase.emoji)}
                className="mt-1 rounded-lg bg-indigo-600 px-2.5 py-1 font-medium text-white transition active:scale-95 hover:bg-indigo-700"
              >
                + Emojini qo‘shish
              </button>
            </div>
          </div>
        );

      case 14:
        return (
          <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-2.5 dark:border-neutral-700 dark:bg-neutral-900">
            <span className="text-4xl leading-none">{config.country.flag}</span>
            <div className="text-xs text-neutral-600 dark:text-neutral-300">
              <div className="font-semibold text-neutral-800 dark:text-neutral-100">
                Poytaxti: {config.country.capital}
              </div>
              <div>{config.country.hint}</div>
            </div>
          </div>
        );

      case 16:
        return (
          <ChessBoard
            puzzle={config.chess}
            onInsertHintMove={(mv) => appendToPassword(mv)}
          />
        );

      case 17:
        return (
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => appendToPassword(dynamic.paulHatched ? '🐔' : '🥚')}
              className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 transition active:scale-95 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-200"
            >
              + {dynamic.paulHatched ? '🐔 Polni qo‘shish' : '🥚 Tuxumni qo‘shish'}
            </button>
          </div>
        );

      case 18:
        return (
          <div className="mt-2.5 space-y-2">
            <div className="rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
              <span className="font-semibold">Topilganlar:</span>{' '}
              {stats.elementsFound.length === 0
                ? 'yo‘q'
                : stats.elementsFound.map((el) => `${el.symbol}(${el.number})`).join(' + ')}{' '}
              = <span className="font-mono font-bold">{stats.atomicSum}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowElementsHelp((v) => !v)}
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {showElementsHelp ? 'Jadvalni yopish' : 'Tezkor elementlar ro‘yxatini ochish'}
            </button>
            {showElementsHelp && (
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ELEMENTS.map((el) => (
                  <button
                    key={el.symbol}
                    type="button"
                    onClick={() => appendToPassword(el.symbol)}
                    className="rounded-lg border border-neutral-200 bg-white px-2 py-1 font-mono text-[11px] font-semibold text-neutral-700 transition active:scale-95 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  >
                    {el.symbol} <span className="opacity-60">({el.number})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case 20:
        return !dynamic.fireExtinguished ? (
          <div className="mt-2.5">
            <button
              type="button"
              onClick={handleExtinguishFire}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-red-500/25 transition active:scale-95 hover:brightness-105"
            >
              <Flame className="h-4 w-4" />
              Olovni o‘chirish!
            </button>
          </div>
        ) : null;

      case 21:
        return (
          <div className="mt-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => appendToPassword('🏋️')}
              className="rounded-xl bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white transition active:scale-95 hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              + 🏋️ Qo‘shish
            </button>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (stats.strengthCount / 3) * 100)}%` }}
              />
            </div>
          </div>
        );

      case 22:
        return (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {AFFIRMATIONS.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => appendToPassword(phrase)}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 transition active:scale-95 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                + “{phrase}”
              </button>
            ))}
          </div>
        );

      case 23:
        return (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => appendToPassword('🐛')}
              className="rounded-xl bg-lime-100 px-3 py-1.5 text-xs font-semibold text-lime-900 transition active:scale-95 hover:bg-lime-200 dark:bg-lime-950/60 dark:text-lime-200"
            >
              + 🐛 Qurt berish
            </button>
            {stats.chickenCount === 0 && (
              <button
                type="button"
                onClick={() => appendToPassword('🐔')}
                className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 transition active:scale-95 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-200"
              >
                + 🐔 Polni qaytarish
              </button>
            )}
          </div>
        );

      case 24:
        return (
          <div className="mt-2.5">
            <div className="flex flex-wrap gap-1.5">
              {SACRIFICE_POOL.map((letter) => {
                const selected = dynamic.sacrificedLetters.includes(letter);
                const disabled = !selected && dynamic.sacrificedLetters.length >= 2;
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleToggleSacrifice(letter)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs font-bold uppercase transition active:scale-95 ${
                      selected
                        ? 'border-rose-500 bg-rose-500 text-white'
                        : disabled
                        ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 opacity-50 dark:border-neutral-800 dark:bg-neutral-900'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            {dynamic.sacrificedLetters.length === 2 && (
              <p className="mt-2 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                Tanlangan harflar ({dynamic.sacrificedLetters.join(', ').toUpperCase()}) parolda bo‘lmasligi shart!
              </p>
            )}
          </div>
        );

      case 26:
        return (
          <div className="mt-2.5 flex items-center gap-3">
            <div
              className="h-12 w-20 rounded-xl border border-black/10 shadow-inner"
              style={{ backgroundColor: config.targetHex }}
            />
            <div className="text-xs">
              <div className="font-mono text-sm font-bold text-neutral-900 dark:text-white">
                {config.targetHex}
              </div>
              <button
                type="button"
                onClick={() => appendToPassword(config.targetHex)}
                className="mt-1 rounded-lg bg-neutral-900 px-2.5 py-1 font-medium text-white transition active:scale-95 hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
              >
                + Kodni qo‘shish
              </button>
            </div>
          </div>
        );

      case 27:
        return (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => appendToPassword(String(stats.length))}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-xs font-semibold text-neutral-700 transition active:scale-95 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
            >
              + {stats.length}
            </button>
          </div>
        );

      case 30:
        return (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => appendToPassword(config.currentTime)}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition active:scale-95 hover:bg-emerald-700"
            >
              + {config.currentTime}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  const progressPct = Math.round((passedCount / TOTAL_RULES) * 100);

  return (
    <div className="bg-grid-pattern min-h-screen transition-colors duration-300">
      {/* Top sticky glass bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/70 bg-[#F6F5F1]/85 backdrop-blur-md dark:border-neutral-800/80 dark:bg-[#0E0F12]/85">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 font-serif text-xl font-bold text-white dark:bg-white dark:text-neutral-900">
              *
            </div>
            <div>
              <div className="text-sm font-bold leading-none tracking-tight">
                Parol O‘yini
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                {userName ? `Salom, ${userName}` : '30 ta aqlli qoida'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm ring-1 ring-neutral-200/80 sm:flex dark:bg-neutral-900 dark:ring-neutral-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-mono">
                {passedCount}/{TOTAL_RULES}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Mavzuni o‘zgartirish"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition active:scale-95 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              aria-label="Qaytadan boshlash"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition active:scale-95 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Hairline progress bar */}
        <div className="h-0.5 w-full bg-neutral-200/70 dark:bg-neutral-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-20 pt-8 sm:pt-12">
        {phase === 'won' ? (
          <VictoryModal
            elapsedSeconds={elapsedSeconds}
            passwordLength={stats.length}
            onRestart={handleRestart}
          />
        ) : phase === 'retype' ? (
          <RetypePhase
            originalPassword={password}
            onSuccess={() => setPhase('won')}
            onFail={() => setPhase('playing')}
          />
        ) : (
          <>
            {/* Editorial Title */}
            <div className="mb-7 text-center">
              <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-400">
                <ShieldAlert className="h-3.5 w-3.5 text-emerald-500" />
                Shunchaki o‘yin emas
              </div>
              <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
                Parol <span className="italic text-emerald-600 dark:text-emerald-400">O‘yini</span>
              </h1>
              <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                Barcha 30 ta qoidani bir vaqtning o‘zida qanoatlantiradigan parol yarating.
              </p>
            </div>

            {/* Primary Password Input Box */}
            <div className="sticky top-[62px] z-20 mb-5 rounded-3xl bg-[#F6F5F1]/90 pb-2 pt-1 backdrop-blur-sm dark:bg-[#0E0F12]/90">
              <label
                htmlFor="password-input"
                className="mb-1.5 flex items-center justify-between px-1 text-xs font-semibold text-neutral-500 dark:text-neutral-400"
              >
                <span>Parolingizni kiriting</span>
                <span className="font-mono sm:hidden">
                  {passedCount}/{TOTAL_RULES}
                </span>
              </label>

              <div
                className={`relative rounded-2xl border bg-white shadow-[0_12px_40px_-18px_rgba(0,0,0,0.2)] transition-all dark:bg-[#17181D] ${
                  dynamic.fireActive && !dynamic.fireExtinguished
                    ? 'animate-fire-pulse border-orange-500'
                    : allCompleted
                    ? 'border-emerald-500 ring-4 ring-emerald-500/15'
                    : 'border-neutral-300 focus-within:border-neutral-900 focus-within:ring-4 focus-within:ring-neutral-900/5 dark:border-neutral-700 dark:focus-within:border-neutral-300 dark:focus-within:ring-white/10'
                }`}
              >
                <textarea
                  ref={textareaRef}
                  id="password-input"
                  rows={2}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masalan: salom..."
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="password-box min-h-[68px] w-full resize-none rounded-2xl bg-transparent py-4 pl-4 pr-12 font-mono text-[17px] leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-300 dark:text-white dark:placeholder:text-neutral-600"
                />

                {password.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    aria-label="Parolni nusxalash"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 active:scale-95 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>

              {/* Compact live telemetry strip */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                <div className="flex flex-wrap items-center gap-2 font-mono">
                  <span className="rounded-md bg-white/80 px-2 py-0.5 ring-1 ring-neutral-200/70 dark:bg-neutral-900 dark:ring-neutral-800">
                    uzunlik: <strong className="text-neutral-900 dark:text-white">{stats.length}</strong>
                  </span>
                  {maxUnlocked >= 5 && (
                    <span className="rounded-md bg-white/80 px-2 py-0.5 ring-1 ring-neutral-200/70 dark:bg-neutral-900 dark:ring-neutral-800">
                      Σraqam:{' '}
                      <strong
                        className={
                          stats.digitSum === config.digitSumTarget
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {stats.digitSum}/{config.digitSumTarget}
                      </strong>
                    </span>
                  )}
                  {maxUnlocked >= 9 && (
                    <span className="rounded-md bg-white/80 px-2 py-0.5 ring-1 ring-neutral-200/70 dark:bg-neutral-900 dark:ring-neutral-800">
                      Rim×:{' '}
                      <strong
                        className={
                          stats.romanProduct === config.romanProductTarget
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {stats.romanProduct}
                      </strong>
                    </span>
                  )}
                  {maxUnlocked >= 18 && (
                    <span className="rounded-md bg-white/80 px-2 py-0.5 ring-1 ring-neutral-200/70 dark:bg-neutral-900 dark:ring-neutral-800">
                      Atom:{' '}
                      <strong
                        className={
                          stats.atomicSum === config.atomicSumTarget
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {stats.atomicSum}/{config.atomicSumTarget}
                      </strong>
                    </span>
                  )}
                </div>

                {dynamic.fireActive && !dynamic.fireExtinguished && (
                  <button
                    type="button"
                    onClick={handleExtinguishFire}
                    className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm active:scale-95"
                  >
                    <Flame className="h-3 w-3" /> O‘chirish
                  </button>
                )}
              </div>
            </div>

            {/* Final Victory Trigger Banner */}
            {allCompleted && (
              <div className="animate-pop-in mb-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-600 p-4 text-white shadow-lg shadow-emerald-600/25 sm:flex-row">
                <div>
                  <div className="font-bold">Barcha 30 ta qoida bajarildi! 🎉</div>
                  <div className="text-xs text-emerald-100">
                    Endi yakuniy xotira sinovidan o‘ting.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleStartRetype}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-700 transition active:scale-95 hover:bg-emerald-50 sm:w-auto"
                >
                  Final bosqich
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Dynamic Rules Stack */}
            {password.length > 0 && (
              <div className="space-y-3">
                {orderedRules.map((rule) => (
                  <RuleCard key={rule.id} rule={rule}>
                    {renderRuleHelper(rule.id)}
                  </RuleCard>
                ))}
              </div>
            )}

            {/* Friendly empty-state note */}
            {password.length === 0 && (
              <div className="mt-10 text-center text-xs text-neutral-400 dark:text-neutral-500">
                Boshlash uchun yuqoridagi katakka kamida 1 ta harf yozing.
                <br />
                Hech qachon haqiqiy parolingizni kiritmang!
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
