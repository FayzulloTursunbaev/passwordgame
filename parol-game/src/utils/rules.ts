import { GameConfig, GameDynamicState, LiveStats, RuleEvaluation } from '../types';
import { AFFIRMATIONS, CHEMICAL_ELEMENTS, SPONSORS, UZ_MONTHS } from './data';

// Grapheme-aware visible character counter (so 1 emoji = 1 character)
export function countVisibleChars(str: string): number {
  if (!str) return 0;
  try {
    const SegmenterCtor = (Intl as unknown as { Segmenter?: new (locale?: string, opts?: { granularity: string }) => { segment: (s: string) => Iterable<unknown> } }).Segmenter;
    if (SegmenterCtor) {
      const seg = new SegmenterCtor('uz', { granularity: 'grapheme' });
      let count = 0;
      for (const _ of seg.segment(str)) count++;
      return count;
    }
  } catch {
    // fallback below
  }
  return Array.from(str).length;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function nextPrime(n: number): number {
  let candidate = Math.max(2, n);
  while (!isPrime(candidate)) candidate++;
  return candidate;
}

const ROMAN_VAL: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

function parseRomanValue(token: string): number {
  let total = 0;
  for (let i = 0; i < token.length; i++) {
    const curr = ROMAN_VAL[token[i]] ?? 0;
    const next = ROMAN_VAL[token[i + 1]] ?? 0;
    if (curr < next) {
      total -= curr;
    } else {
      total += curr;
    }
  }
  return total;
}

export function extractRomanTokens(password: string): { token: string; value: number }[] {
  const matches = password.match(/[IVXLCDM]+/g) ?? [];
  return matches.map((token) => ({ token, value: parseRomanValue(token) }));
}

export function extractElements(password: string): { symbol: string; name: string; number: number }[] {
  const found: { symbol: string; name: string; number: number }[] = [];
  let i = 0;
  while (i < password.length) {
    if (i + 1 < password.length) {
      const pair = password.slice(i, i + 2);
      if (CHEMICAL_ELEMENTS[pair]) {
        found.push({ symbol: pair, ...CHEMICAL_ELEMENTS[pair] });
        i += 2;
        continue;
      }
    }
    i += 1;
  }
  return found;
}

export function hasLeapYear(password: string): boolean {
  const matches = password.match(/\d{4}/g) ?? [];
  return matches.some((m) => {
    const y = Number(m);
    if (y < 1000 || y > 3000) return false;
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  });
}

export function countOccurrences(str: string, sub: string): number {
  if (!sub) return 0;
  return str.split(sub).length - 1;
}

export function computeLiveStats(password: string): LiveStats {
  const length = countVisibleChars(password);
  const digits = password.match(/\d/g) ?? [];
  const digitSum = digits.reduce((acc, d) => acc + Number(d), 0);
  const romanTokens = extractRomanTokens(password);
  const romanProduct =
    romanTokens.length === 0 ? 0 : romanTokens.reduce((acc, t) => acc * t.value, 1);
  const elementsFound = extractElements(password);
  const atomicSum = elementsFound.reduce((acc, el) => acc + el.number, 0);
  const strengthCount = countOccurrences(password, '🏋');
  const bugCount = countOccurrences(password, '🐛');
  const eggCount = countOccurrences(password, '🥚');
  const chickenCount = countOccurrences(password, '🐔');

  return {
    length,
    digitSum,
    romanTokens,
    romanProduct,
    elementsFound,
    atomicSum,
    isPrimeLength: isPrime(length),
    strengthCount,
    bugCount,
    eggCount,
    chickenCount,
  };
}

export const TOTAL_RULES = 30;

export function evaluateAllRules(
  password: string,
  config: GameConfig,
  dynamic: GameDynamicState,
  stats: LiveStats
): RuleEvaluation[] {
  const lower = password.toLowerCase();
  const hasMonth = UZ_MONTHS.some((m) => lower.includes(m));
  const hasSponsor = SPONSORS.some((s) => lower.includes(s));
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9\s\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u.test(password);
  const hasCountry = config.country.aliases.some((alias) => lower.includes(alias));
  const hasWordle = lower.includes(config.wordle.answer.toLowerCase());
  const validMoves = [config.chess.bestMove, ...(config.chess.altMoves ?? [])];
  const hasChessMove = validMoves.some((mv) => password.includes(mv));
  const hasAffirmation = AFFIRMATIONS.some((a) => lower.includes(a));
  const hasFireEmoji = password.includes('🔥');
  const hasHex = lower.includes(config.targetHex.toLowerCase());
  const hasVowel = /[aeiouAEIOU]/.test(password);
  const hasRepeatedTriple = /(.)\1\1/u.test(password);

  const sacrificedViolated =
    dynamic.sacrificedLetters.length === 2 &&
    dynamic.sacrificedLetters.some((ch) => lower.includes(ch.toLowerCase()));

  const rules: RuleEvaluation[] = [
    {
      id: 1,
      title: 'Uzunlik',
      description: 'Parolingiz kamida 5 ta belgidan iborat bo‘lishi kerak.',
      passed: stats.length >= 5,
      badge: `${stats.length}/5`,
    },
    {
      id: 2,
      title: 'Raqam',
      description: 'Parolingizda kamida bitta raqam (0–9) bo‘lishi kerak.',
      passed: hasDigit,
    },
    {
      id: 3,
      title: 'Katta harf',
      description: 'Parolingizda kamida bitta katta harf (A–Z) bo‘lishi kerak.',
      passed: hasUpper,
    },
    {
      id: 4,
      title: 'Maxsus belgi',
      description: 'Parolingizda maxsus belgi (!, @, #, $, %, &, *) bo‘lishi kerak.',
      passed: hasSpecial,
    },
    {
      id: 5,
      title: 'Raqamlar yig‘indisi',
      description: `Paroldagi barcha raqamlarning yig‘indisi aniq ${config.digitSumTarget} bo‘lishi kerak.`,
      passed: stats.digitSum === config.digitSumTarget,
      badge: `${stats.digitSum} / ${config.digitSumTarget}`,
    },
    {
      id: 6,
      title: 'Yil oyi',
      description: 'Parolingizda o‘zbekcha oy nomi bo‘lishi kerak (masalan: mart, iyun, dekabr).',
      passed: hasMonth,
    },
    {
      id: 7,
      title: 'Rim raqami',
      description: 'Parolingizda kamida bitta katta Rim raqami (I, V, X, L, C, D, M) bo‘lishi kerak.',
      passed: stats.romanTokens.length > 0,
    },
    {
      id: 8,
      title: 'Homiyimiz nomi',
      description: 'Homiylarimizdan birini qo‘shing: uzum, payme yoki korzinka (kichik harflarda yozish tavsiya etiladi).',
      passed: hasSponsor,
    },
    {
      id: 9,
      title: 'Rim raqamlari ko‘paytmasi',
      description: `Paroldagi barcha Rim raqamlarining ko‘paytmasi aniq ${config.romanProductTarget} ga teng bo‘lishi kerak (masalan: V va VII).`,
      passed: stats.romanProduct === config.romanProductTarget,
      badge: `${stats.romanProduct} / ${config.romanProductTarget}`,
    },
    {
      id: 10,
      title: 'CAPTCHA tekshiruvi',
      description: 'Rasmdagi CAPTCHA kodini aynan parolingizga kiriting.',
      passed: password.includes(config.captcha),
    },
    {
      id: 11,
      title: 'Bugungi Wordle so‘zi',
      description: 'Ishoralarga qarab yashirin o‘zbekcha so‘zni toping va parolga qo‘shing.',
      passed: hasWordle,
    },
    {
      id: 12,
      title: 'Kimyoviy element',
      description: 'Mendeleyev jadvalidan kamida bitta 2 harfli element belgisini qo‘shing (masalan: Fe, Au, Hg, He).',
      passed: stats.elementsFound.length > 0,
    },
    {
      id: 13,
      title: 'Hozirgi Oy fazasi',
      description: 'Bugungi Oy fazasi emojisini parolingizga qo‘shing.',
      passed: password.includes(config.moonPhase.emoji),
    },
    {
      id: 14,
      title: 'Davlatni toping',
      description: 'Bayroq va ishoraga qarab davlat nomini yozing (o‘zbekcha yoki inglizcha).',
      passed: hasCountry,
    },
    {
      id: 15,
      title: 'Kabisa yili',
      description: 'Parolingizda kamida bitta kabisa yili bo‘lishi kerak (masalan: 2000, 2024, 2028).',
      passed: hasLeapYear(password),
    },
    {
      id: 16,
      title: 'Shaxmat jumboq',
      description: 'Quyidagi taxtada 1 yurishda mot qiladigan algebraik yurishni kiriting.',
      passed: hasChessMove,
    },
    {
      id: 17,
      title: 'Pol ismli tuxum',
      description: dynamic.paulHatched
        ? 'Pol tuxumdan chiqdi! 🐔 Endi uni paroldan o‘chirmay asrang.'
        : '🥚 Bu mening Pol ismli tuxumim. Uni parolga qo‘shing va asrab-avaylang!',
      passed: dynamic.paulHatched ? stats.chickenCount >= 1 : stats.eggCount >= 1,
    },
    {
      id: 18,
      title: 'Atom raqamlari yig‘indisi',
      description: `Paroldagi 2 harfli kimyoviy elementlar atom raqamlarining yig‘indisi aniq ${config.atomicSumTarget} bo‘lsin.`,
      passed: stats.atomicSum === config.atomicSumTarget,
      badge: `${stats.atomicSum} / ${config.atomicSumTarget}`,
    },
    {
      id: 19,
      title: 'Kichik harflar va unli',
      description: 'Parolingizda ham kichik harf, ham kamida bitta unli (a, e, i, o, u) bo‘lsin.',
      passed: hasLower && hasVowel,
    },
    {
      id: 20,
      title: 'Yong‘in! O‘chiring!',
      description: dynamic.fireExtinguished
        ? 'Ofarin! Yong‘in o‘chirildi va Pol omon qoldi.'
        : 'Voy yo‘q! Parolingiz yonib ketdi! Olovni o‘chirish tugmasini bosing yoki 🔥 ni o‘chiring.',
      passed: dynamic.fireExtinguished && !hasFireEmoji,
    },
    {
      id: 21,
      title: 'Parol kuchini oshiring',
      description: 'Parol hali kuchsiz. Kuchaytirish uchun kamida 3 ta 🏋️ emoji qo‘shing.',
      passed: stats.strengthCount >= 3,
      badge: `${stats.strengthCount} / 3`,
    },
    {
      id: 22,
      title: 'Ijobiy affirmatsiya',
      description: 'O‘zingizga ishonch bering! Quyidagilardan birini yozing: "men kuchliman", "men uddalayman" yoki "men aqlliman".',
      passed: hasAffirmation,
    },
    {
      id: 23,
      title: 'Pol och qoldi!',
      description: 'Pol tuxumdan chiqdi 🐔! Unga kamida 1 ta 🐛 qurt qo‘shing (lekin 6 tadan ko‘p bermang — bo‘kib qoladi!).',
      passed: stats.chickenCount >= 1 && stats.bugCount >= 1 && stats.bugCount <= 6,
      badge: `🐛 ${stats.bugCount} / 1–6`,
    },
    {
      id: 24,
      title: 'Qurbonlik',
      description: '2 ta harfni qurbon qiling — ular bundan buyon parolda qatnasha olmaydi.',
      passed: dynamic.sacrificedLetters.length === 2 && !sacrificedViolated,
      badge:
        dynamic.sacrificedLetters.length === 2
          ? `Taqiq: ${dynamic.sacrificedLetters.join(', ').toUpperCase()}`
          : 'Tanlanmagan',
    },
    {
      id: 25,
      title: 'Ketma-ketlik taqiqi',
      description: 'Bir xil belgi ketma-ket 3 marta (masalan: aaa, 111) kelmasligi kerak.',
      passed: !hasRepeatedTriple,
    },
    {
      id: 26,
      title: 'Rangning HEX kodi',
      description: `Quyidagi rangning HEX kodini parolga qo‘shing (${config.targetColorName}).`,
      passed: hasHex,
    },
    {
      id: 27,
      title: 'Parol uzunligi ichida',
      description: `Parolingizning joriy uzunligi (${stats.length}) son ko‘rinishida parolning o‘zida bo‘lishi kerak.`,
      passed: stats.length > 0 && password.includes(String(stats.length)),
      badge: `Uzunlik: ${stats.length}`,
    },
    {
      id: 28,
      title: 'Tub son uzunlik',
      description: `Parolingiz uzunligi tub son (prime number) bo‘lishi kerak. Hozir: ${stats.length} (yaqin tub son: ${nextPrime(stats.length)}).`,
      passed: stats.isPrimeLength,
      badge: stats.isPrimeLength ? `${stats.length} ✓ tub` : `${stats.length} ≠ tub`,
    },
    {
      id: 29,
      title: 'Dam olish qoidasi',
      description: 'Bu qoidani shunchaki o‘tkazib yuboramiz. Biroz nafas oling!',
      passed: true,
      skipped: true,
    },
    {
      id: 30,
      title: 'Hozirgi aniq vaqt',
      description: `So‘nggi sinov! Parolingizda hozirgi vaqt (${config.currentTime}) bo‘lishi kerak.`,
      passed: password.includes(config.currentTime),
      badge: config.currentTime,
    },
  ];

  return rules;
}
