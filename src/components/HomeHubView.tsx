import { Play, Star, Users } from 'lucide-react';
import { CHESS_CHARACTERS } from '../data/characters';
import { getLevelsForPiece, MINI_GAME_LEVELS } from '../data/miniGames';
import { PieceType, ProgressState } from '../types/chess';
import { soundFX } from '../utils/sound';
import { CharacterAvatar } from './CharacterAvatar';

interface HomeHubViewProps {
  progress: ProgressState;
  onSelectMiniGame: (piece: PieceType, levelIdx?: number) => void;
  onGoPlayMatch: () => void;
}

export function HomeHubView({
  progress,
  onSelectMiniGame,
  onGoPlayMatch,
}: HomeHubViewProps) {
  const totalPossibleStars = MINI_GAME_LEVELS.length * 3;
  const totalEarnedStars = MINI_GAME_LEVELS.reduce(
    (sum, lvl) => sum + (progress.levelStars[lvl.id] || 0),
    0
  );

  return (
    <div className="max-w-6xl mx-auto px-4 pt-4 pb-24 md:pb-12 space-y-6">
      {/* Focused Hero Card */}
      <section className="bg-[#2D6A4F] text-white rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-2.5">
          <div className="text-xs font-semibold text-emerald-100/90 font-tabular">
            Starter Chess for Kids & Parents · {totalEarnedStars} / {totalPossibleStars} Stars Earned
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Learn Chess With Six Kingdom Friends
          </h1>
          <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
            Pick a character below to play their mini-game, or jump straight into a friendly Starter 6×6 match together.
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              onGoPlayMatch();
            }}
            className="w-full md:w-auto min-h-[48px] px-6 py-3.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#1C2420] font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform whitespace-nowrap"
          >
            <Users className="w-4 h-4" />
            Play Parent & Child Match
          </button>
        </div>
      </section>

      {/* 6 Piece Mini-Game Adventure Grid */}
      <section aria-labelledby="piece-adventures-heading">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 id="piece-adventures-heading" className="text-xl sm:text-2xl font-bold text-[#1C2420]">
            Piece Mini-Games
          </h2>
          <span className="text-xs text-stone-500">3 Levels Per Character</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CHESS_CHARACTERS.map((char) => {
            const levels = getLevelsForPiece(char.type);
            const earnedStars = levels.reduce(
              (sum, lvl) => sum + (progress.levelStars[lvl.id] || 0),
              0
            );
            const maxStars = levels.length * 3;
            // Find first unfinished level so tapping resumes naturally
            const nextLevelIdx = levels.findIndex((lvl) => !(progress.levelStars[lvl.id] > 0));
            const targetIdx = nextLevelIdx === -1 ? 0 : nextLevelIdx;

            return (
              <div
                key={char.type}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 flex flex-col justify-between gap-4 hover:border-stone-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <CharacterAvatar character={char} sizeClass="w-16 h-16 sm:w-20 sm:h-20" roundedClass="rounded-2xl" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-stone-500 font-tabular">
                        {char.roleTitle} · {char.pointValue}
                      </div>
                      <h3 className="text-lg font-bold text-[#1C2420] leading-tight mt-0.5">
                        {char.name}
                      </h3>
                      <div className="flex items-center gap-1 mt-1.5 text-xs font-semibold text-stone-700 font-tabular">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>
                          {earnedStars} / {maxStars} Stars
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-bold text-[#2D6A4F]">{char.miniGameTitle}</div>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5 leading-snug">
                      {char.miniGameSubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    onSelectMiniGame(char.type, targetIdx);
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FAF8F3] hover:bg-[#2D6A4F] text-[#1C2420] hover:text-white border border-stone-200 hover:border-[#2D6A4F] font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98] whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {earnedStars > 0 && earnedStars < maxStars
                    ? `Continue Level ${targetIdx + 1}`
                    : earnedStars === maxStars
                    ? 'Replay Adventure'
                    : 'Start Mini-Game'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
