export type GamePhase = 'playing' | 'retype' | 'won' | 'lost';

export interface ChessPuzzle {
  id: string;
  title: string;
  hint: string;
  bestMove: string;
  altMoves?: string[];
  turn: 'Oq' | 'Qora';
  /** 8x8 matrix: uppercase = White (K,Q,R,B,N,P), lowercase = Black (k,q,r,b,n,p), '' = empty */
  board: string[][];
}

export interface WordleClue {
  answer: string;
  hints: { word: string; colors: ('g' | 'y' | 'x')[] }[];
}

export interface CountryClue {
  name: string;
  aliases: string[];
  flag: string;
  capital: string;
  hint: string;
}

export interface GameConfig {
  captcha: string;
  wordle: WordleClue;
  country: CountryClue;
  chess: ChessPuzzle;
  targetHex: string;
  targetColorName: string;
  digitSumTarget: number;
  romanProductTarget: number;
  atomicSumTarget: number;
  moonPhase: {
    name: string;
    emoji: string;
  };
  currentTime: string; // HH:MM
}

export interface GameDynamicState {
  sacrificedLetters: string[];
  fireActive: boolean;
  fireExtinguished: boolean;
  paulHatched: boolean;
  paulFedAt: number;
  paulDeadReason: string | null;
}

export interface RuleEvaluation {
  id: number;
  title: string;
  description: string;
  passed: boolean;
  badge?: string;
  skipped?: boolean;
}

export interface LiveStats {
  length: number;
  digitSum: number;
  romanTokens: { token: string; value: number }[];
  romanProduct: number;
  elementsFound: { symbol: string; name: string; number: number }[];
  atomicSum: number;
  isPrimeLength: boolean;
  strengthCount: number;
  bugCount: number;
  eggCount: number;
  chickenCount: number;
}
