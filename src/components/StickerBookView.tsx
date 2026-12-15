import { useState } from 'react';
import { Award, Play, RotateCcw, Star } from 'lucide-react';
import { CHESS_CHARACTERS } from '../data/characters';
import { getLevelsForPiece, MINI_GAME_LEVELS } from '../data/miniGames';
import { PieceType, ProgressState } from '../types/chess';
import { soundFX } from '../utils/sound';
import { CharacterAvatar } from './CharacterAvatar';

interface StickerBookViewProps {
  progress: ProgressState;
  onPlayPiece: (piece: PieceType, levelIdx?: number) => void;
  onResetProgress: () => void;
}

export function StickerBookView({
  progress,
  onPlayPiece,
  onResetProgress,
}: StickerBookViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalPossibleStars = MINI_GAME_LEVELS.length * 3;
  const totalEarnedStars = MINI_GAME_LEVELS.reduce(
    (sum, lvl) => sum + (progress.levelStars[lvl.id] || 0),
    0
  );

  return (
    <div className="max-w-6xl mx-auto px-4 pt-4 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C2420]">
            Sticker & Star Book
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Collect all 3 golden stars on every piece’s adventure, plus play matches together!
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <div className="text-xs text-stone-500">Adventure Stars</div>
            <div className="text-xl font-bold text-[#1C2420] font-tabular flex items-center gap-1.5">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              {totalEarnedStars} / {totalPossibleStars}
            </div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Matches Won</div>
            <div className="text-xl font-bold text-[#1C2420] font-tabular flex items-center gap-1.5">
              <Award className="w-5 h-5 text-[#2D6A4F]" />
              {progress.matchesWon}
            </div>
          </div>
        </div>
      </div>

      {/* Piece Sticker Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CHESS_CHARACTERS.map((char) => {
          const levels = getLevelsForPiece(char.type);
          const earnedForPiece = levels.reduce(
            (sum, lvl) => sum + (progress.levelStars[lvl.id] || 0),
            0
          );
          const maxForPiece = levels.length * 3;
          const mastered = earnedForPiece === maxForPiece;

          return (
            <div
              key={char.type}
              className="bg-white rounded-2xl p-4 border border-stone-200/80 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <CharacterAvatar character={char} sizeClass="w-16 h-16" roundedClass="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-stone-500 font-tabular">
                    {earnedForPiece} / {maxForPiece} Stars
                    {mastered ? ' · Kingdom Master!' : ''}
                  </div>
                  <h2 className="text-lg font-bold text-[#1C2420] truncate">{char.name}</h2>
                  <div className="text-xs text-[#2D6A4F] font-semibold">{char.miniGameTitle}</div>
                </div>
              </div>

              {/* 3 level progress rows */}
              <div className="space-y-2 border-t border-stone-100 pt-3">
                {levels.map((lvl, idx) => {
                  const stars = progress.levelStars[lvl.id] || 0;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => {
                        soundFX.playTap();
                        onPlayPiece(char.type, idx);
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F3] hover:bg-[#F2EDE0] flex items-center justify-between gap-2 text-left transition-colors"
                    >
                      <span className="text-xs font-semibold text-stone-800 truncate">
                        {lvl.levelNumber}. {lvl.title}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= stars
                                ? 'fill-amber-400 text-amber-500'
                                : 'fill-stone-200 text-stone-300'
                            }`}
                          />
                        ))}
                        <Play className="w-3.5 h-3.5 text-stone-500 ml-1" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reset Progress Control */}
      <div className="mt-8 pt-6 border-t border-stone-200 flex items-center justify-between flex-wrap gap-3">
        <p className="text-xs text-stone-500">
          Progress is saved automatically on this device.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100 flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Sticker Book
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-rose-700">Erase all stars?</span>
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                onResetProgress();
                setConfirmReset(false);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 whitespace-nowrap"
            >
              Yes, Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-semibold whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
