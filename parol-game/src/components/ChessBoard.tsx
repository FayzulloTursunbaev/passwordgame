import React, { useState } from 'react';
import { ChessPuzzle } from '../types';
import { Lightbulb } from 'lucide-react';

interface ChessBoardProps {
  puzzle: ChessPuzzle;
  onInsertHintMove: (move: string) => void;
}

const PIECE_UNICODE: Record<string, string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
  P: '♙',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export const ChessBoard: React.FC<ChessBoardProps> = ({ puzzle, onInsertHintMove }) => {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-start">
      <div className="relative w-52 shrink-0 overflow-hidden rounded-xl border border-neutral-300 shadow-sm dark:border-neutral-700">
        <div className="grid grid-cols-8 aspect-square">
          {puzzle.board.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              const isLight = (rIdx + cIdx) % 2 === 0;
              const rankLabel = 8 - rIdx;
              const fileLabel = FILES[cIdx];
              const isWhitePiece = cell !== '' && cell === cell.toUpperCase();
              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`relative flex items-center justify-center text-[19px] leading-none select-none ${
                    isLight
                      ? 'bg-[#EFECE4] dark:bg-[#3A3D45]'
                      : 'bg-[#B4C0A8] dark:bg-[#566250]'
                  }`}
                >
                  {cIdx === 0 && (
                    <span className="absolute left-0.5 top-0 text-[7px] font-semibold opacity-55">
                      {rankLabel}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span className="absolute bottom-0 right-0.5 text-[7px] font-semibold opacity-55">
                      {fileLabel}
                    </span>
                  )}
                  {cell && (
                    <span
                      className={
                        isWhitePiece
                          ? 'text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.85)]'
                          : 'text-[#141414] drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)]'
                      }
                    >
                      {PIECE_UNICODE[cell]}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 text-xs text-neutral-600 dark:text-neutral-300">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 font-medium dark:bg-neutral-800">
          <span className="h-2 w-2 rounded-full bg-white ring-1 ring-neutral-400" />
          Navbat: {puzzle.turn} ({puzzle.title})
        </div>
        <p className="leading-relaxed">
          Algebraik yozuvda kiriting (masalan: <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono dark:bg-neutral-800">Re8#</code>).
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 font-medium text-neutral-700 transition hover:bg-neutral-50 active:scale-95 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            {showHint ? 'Ishorani yopish' : 'Ishora ko‘rish'}
          </button>
          {showHint && (
            <button
              type="button"
              onClick={() => onInsertHintMove(puzzle.bestMove)}
              className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-mono font-semibold text-white transition active:scale-95 hover:bg-emerald-700"
            >
              + {puzzle.bestMove}
            </button>
          )}
        </div>
        {showHint && (
          <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            {puzzle.hint}
          </p>
        )}
      </div>
    </div>
  );
};
