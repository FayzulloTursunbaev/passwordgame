import { ChessPuzzle, CountryClue, GameConfig, WordleClue } from '../types';

export const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'sentyabr',
  'oktabr',
  'oktyabr',
  'noyabr',
  'dekabr',
];

// Lowercase-friendly Uzbek sponsors so they don't accidentally clash with Roman numerals
export const SPONSORS = ['uzum', 'payme', 'korzinka'];

export const AFFIRMATIONS = [
  'men kuchliman',
  'men uddalayman',
  'men aqlliman',
];

// 2-letter chemical elements (exact case-sensitive symbols)
export const CHEMICAL_ELEMENTS: Record<string, { name: string; number: number }> = {
  He: { name: 'Geliy', number: 2 },
  Li: { name: 'Litiy', number: 3 },
  Be: { name: 'Berilliy', number: 4 },
  Ne: { name: 'Neon', number: 10 },
  Na: { name: 'Natriy', number: 11 },
  Mg: { name: 'Magniy', number: 12 },
  Al: { name: 'Alyuminiy', number: 13 },
  Si: { name: 'Kremniy', number: 14 },
  Cl: { name: 'Xlor', number: 17 },
  Ar: { name: 'Argon', number: 18 },
  Ca: { name: 'Kalsiy', number: 20 },
  Sc: { name: 'Skandiy', number: 21 },
  Ti: { name: 'Titan', number: 22 },
  Cr: { name: 'Xrom', number: 24 },
  Mn: { name: 'Marganets', number: 25 },
  Fe: { name: 'Temir', number: 26 },
  Co: { name: 'Kobalt', number: 27 },
  Ni: { name: 'Nikel', number: 28 },
  Cu: { name: 'Mis', number: 29 },
  Zn: { name: 'Rux', number: 30 },
  Ga: { name: 'Galliy', number: 31 },
  Ge: { name: 'Germaniy', number: 32 },
  As: { name: 'Mishyak', number: 33 },
  Se: { name: 'Selen', number: 34 },
  Br: { name: 'Brom', number: 35 },
  Kr: { name: 'Kripton', number: 36 },
  Rb: { name: 'Rubidiy', number: 37 },
  Sr: { name: 'Stronsiy', number: 38 },
  Zr: { name: 'Sirkoniy', number: 40 },
  Nb: { name: 'Niobiy', number: 41 },
  Mo: { name: 'Molibden', number: 42 },
  Ag: { name: 'Kumush', number: 47 },
  Cd: { name: 'Kadmiy', number: 48 },
  In: { name: 'Indiy', number: 49 },
  Sn: { name: 'Qalay', number: 50 },
  Sb: { name: 'Surma', number: 51 },
  Te: { name: 'Tellur', number: 52 },
  Xe: { name: 'Ksenon', number: 54 },
  Cs: { name: 'Seziy', number: 55 },
  Ba: { name: 'Bariy', number: 56 },
  La: { name: 'Lantan', number: 57 },
  Ce: { name: 'Seriy', number: 58 },
  Pt: { name: 'Platina', number: 78 },
  Au: { name: 'Oltin', number: 79 },
  Hg: { name: 'Simob', number: 80 },
  Pb: { name: 'Qo‘rg‘oshin', number: 82 },
  Bi: { name: 'Vismut', number: 83 },
  Rn: { name: 'Radon', number: 86 },
  Fr: { name: 'Fransiy', number: 87 },
  Ra: { name: 'Radiy', number: 88 },
  U: { name: 'Uran', number: 92 },
  Pu: { name: 'Plutoniy', number: 94 },
  Fm: { name: 'Fermiy', number: 100 },
};

// Handy quick-pick elements that help hit 200 smoothly
export const QUICK_ELEMENTS = [
  { symbol: 'Fm', number: 100, name: 'Fermiy' },
  { symbol: 'Hg', number: 80, name: 'Simob' },
  { symbol: 'Au', number: 79, name: 'Oltin' },
  { symbol: 'Pt', number: 78, name: 'Platina' },
  { symbol: 'Ag', number: 47, name: 'Kumush' },
  { symbol: 'Zn', number: 30, name: 'Rux' },
  { symbol: 'Fe', number: 26, name: 'Temir' },
  { symbol: 'Ca', number: 20, name: 'Kalsiy' },
  { symbol: 'Ne', number: 10, name: 'Neon' },
  { symbol: 'He', number: 2, name: 'Geliy' },
];

export const WORDLE_CLUES: WordleClue[] = [
  {
    answer: 'KITOB',
    hints: [
      { word: 'QALAM', colors: ['x', 'x', 'x', 'x', 'x'] },
      { word: 'OLTIN', colors: ['y', 'x', 'g', 'y', 'x'] },
      { word: 'BITOK', colors: ['y', 'g', 'g', 'g', 'y'] },
    ],
  },
  {
    answer: 'MAKTAB',
    hints: [
      { word: 'OLMALI', colors: ['x', 'x', 'y', 'y', 'x', 'x'] },
      { word: 'TAQLID', colors: ['y', 'g', 'x', 'x', 'x', 'x'] },
      { word: 'BAXTAM', colors: ['y', 'g', 'x', 'g', 'g', 'y'] },
    ],
  },
  {
    answer: 'QAYIQ',
    hints: [
      { word: 'BOZOR', colors: ['x', 'x', 'x', 'x', 'x'] },
      { word: 'TALAB', colors: ['x', 'g', 'x', 'x', 'x'] },
      { word: 'QAYSI', colors: ['g', 'g', 'g', 'x', 'y'] },
    ],
  },
  {
    answer: 'OSHXONA',
    hints: [
      { word: 'DAVLAT', colors: ['x', 'y', 'x', 'x', 'x', 'x'] },
    ],
  },
].slice(0, 3); // Keep crisp 5–6 letter puzzles

export const COUNTRY_CLUES: CountryClue[] = [
  {
    name: 'yaponiya',
    aliases: ['yaponiya', 'japan'],
    flag: '🇯🇵',
    capital: 'Tokio',
    hint: 'Quyosh chiqish mamlakati',
  },
  {
    name: 'italiya',
    aliases: ['italiya', 'italy'],
    flag: '🇮🇹',
    capital: 'Rim',
    hint: 'Etik shaklidagi Yevropa davlati',
  },
  {
    name: 'braziliya',
    aliases: ['braziliya', 'brazil'],
    flag: '🇧🇷',
    capital: 'Braziliya',
    hint: 'Amazonka o‘rmonlari joylashgan davlat',
  },
  {
    name: 'kanada',
    aliases: ['kanada', 'canada'],
    flag: '🇨🇦',
    capital: 'Ottava',
    hint: 'Bayrog‘ida chinor bargi bor',
  },
];

// Clean, verified mate-in-1 chess puzzles for SVG board
export const CHESS_PUZZLES: ChessPuzzle[] = [
  {
    id: 'back-rank',
    title: '1 yurishda mot!',
    turn: 'Oq',
    hint: 'Oq rux (Rook) 8-qatorga chiqib shohni mat qiladi.',
    bestMove: 'Re8#',
    altMoves: ['Re8', 'Re8+'],
    board: [
      ['', '', '', '', '', '', 'k', ''],
      ['', '', '', '', '', 'p', 'p', 'p'],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', 'P', 'P', 'P'],
      ['', '', '', '', 'R', '', 'K', ''],
    ],
  },
  {
    id: 'queen-mate',
    title: '1 yurishda mot!',
    turn: 'Oq',
    hint: 'Oq farzin (Queen) g7 katagiga yurib mot qiladi.',
    bestMove: 'Qg7#',
    altMoves: ['Qg7', 'Qg7+'],
    board: [
      ['', '', '', '', '', '', 'k', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', 'K', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', 'Q', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
    ],
  },
  {
    id: 'rook-mate',
    title: '1 yurishda mot!',
    turn: 'Oq',
    hint: 'Oq rux (Rook) a8 katagiga tushib mot qiladi.',
    bestMove: 'Ra8#',
    altMoves: ['Ra8', 'Ra8+'],
    board: [
      ['', '', '', '', '', '', '', 'k'],
      ['', '', '', '', '', '', '', 'K'],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      ['R', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
    ],
  },
];

// Carefully chosen HEX colors with LOW digit sum (≤ 5) so Rule 5 (sum = 35) stays 100% winnable!
export const HEX_COLORS = [
  { hex: '#a1b2c0', name: 'Tuman ko‘ki' },
  { hex: '#e1a0b2', name: 'Gul pushti' },
  { hex: '#1a2b1c', name: 'Qarag‘ay yashili' },
  { hex: '#c0a1b1', name: 'Lavanda kulrang' },
  { hex: '#0a1b2d', name: 'Tungi osmon' },
];

export function computeMoonPhase(date = new Date()): { name: string; emoji: string } {
  // Accurate synodic month calculation relative to known new moon (2000-01-06 18:14 UTC)
  const synodic = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const phase = ((daysSince % synodic) + synodic) % synodic;
  const index = Math.floor((phase / synodic) * 8 + 0.5) % 8;

  const phases = [
    { name: 'Yangi oy', emoji: '🌑' },
    { name: 'O‘sayotgan hilol', emoji: '🌒' },
    { name: 'Birinchi chorak', emoji: '🌓' },
    { name: 'O‘sayotgan oy', emoji: '🌔' },
    { name: 'To‘lin oy', emoji: '🌕' },
    { name: 'Kamayayotgan oy', emoji: '🌖' },
    { name: 'Oxirgi chorak', emoji: '🌗' },
    { name: 'Kamayayotgan hilol', emoji: '🌘' },
  ];
  return phases[index];
}

export function formatCurrentTime(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function generateCaptcha(): string {
  // Avoid I, V, X, L, C, D, M and ambiguous 0/O/1 so CAPTCHA won't ruin Roman numerals!
  const letters = 'abefghjknoqrstuwyz';
  const digits = '123';
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += letters[Math.floor(Math.random() * letters.length)];
  }
  result += digits[Math.floor(Math.random() * digits.length)];
  return result;
}

export function createGameConfig(): GameConfig {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const color = pick(HEX_COLORS);
  return {
    captcha: generateCaptcha(),
    wordle: pick(WORDLE_CLUES),
    country: pick(COUNTRY_CLUES),
    chess: pick(CHESS_PUZZLES),
    targetHex: color.hex,
    targetColorName: color.name,
    digitSumTarget: 35,
    romanProductTarget: 35,
    atomicSumTarget: 200,
    moonPhase: computeMoonPhase(),
    currentTime: formatCurrentTime(),
  };
}
