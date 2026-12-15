import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Crown, Eye, EyeOff, RotateCcw, Star, Undo2 } from 'lucide-react';
import { CHARACTER_BY_TYPE } from '../data/characters';
import { getLevelsForPiece } from '../data/miniGames';
import { Coord, MiniGameLevel, PieceType } from '../types/chess';
import { getGuardedSquares, getMiniGameLegalMoves, hasCoord, sameCoord } from '../utils/miniGameLogic';
import { soundFX } from '../utils/sound';
import { CharacterAvatar } from './CharacterAvatar';
import { PieceToken } from './PieceToken';

interface MiniGameViewProps {
  pieceType: PieceType;
  initialLevelIndex?: number;
  levelStars: Record<string, number>;
  onEarnStars: (levelId: string, stars: number) => void;
  onBack: () => void;
  onSelectPiece: (piece: PieceType) => void;
}

interface MoveSnapshot {
  pos: Coord;
  starsLeft: Coord[];
  hasMovedPawn: boolean;
  movesCount: number;
}

export function MiniGameView({
  pieceType,
  initialLevelIndex = 0,
  levelStars,
  onEarnStars,
  onBack,
}: MiniGameViewProps) {
  const levels = useMemo(() => getLevelsForPiece(pieceType), [pieceType]);
  const character = CHARACTER_BY_TYPE[pieceType];

  const [levelIdx, setLevelIdx] = useState(initialLevelIndex);
  const level: MiniGameLevel = levels[levelIdx] ?? levels[0];

  const [pos, setPos] = useState<Coord>(level.start);
  const [starsLeft, setStarsLeft] = useState<Coord[]>(level.stars);
  const [hasMovedPawn, setHasMovedPawn] = useState(false);
  const [movesCount, setMovesCount] = useState(0);
  const [history, setHistory] = useState<MoveSnapshot[]>([]);
  const [selected, setSelected] = useState(true);
  const [showWatchtowerLines, setShowWatchtowerLines] = useState(true);
  const [showParentTip, setShowParentTip] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [wonStars, setWonStars] = useState<number | null>(null);

  // Reset board when piece or level changes
  useEffect(() => {
    setPos(level.start);
    setStarsLeft(level.stars);
    setHasMovedPawn(false);
    setMovesCount(0);
    setHistory([]);
    setSelected(true);
    setFeedbackMsg(null);
    setWonStars(null);
  }, [level]);

  useEffect(() => {
    setLevelIdx(initialLevelIndex);
  }, [pieceType, initialLevelIndex]);

  const guardedSquares = useMemo(() => getGuardedSquares(level), [level]);

  const { safeMoves, dangerMoves } = useMemo(() => {
    if (!selected) return { safeMoves: [], dangerMoves: [] };
    return getMiniGameLegalMoves(level, pos, starsLeft, hasMovedPawn);
  }, [level, pos, starsLeft, hasMovedPawn, selected]);

  const resetLevel = () => {
    soundFX.playTap();
    setPos(level.start);
    setStarsLeft(level.stars);
    setHasMovedPawn(false);
    setMovesCount(0);
    setHistory([]);
    setSelected(true);
    setFeedbackMsg(null);
    setWonStars(null);
  };

  const handleUndo = () => {
    if (history.length === 0 || wonStars !== null) return;
    soundFX.playTap();
    const prev = history[history.length - 1];
    setPos(prev.pos);
    setStarsLeft(prev.starsLeft);
    setHasMovedPawn(prev.hasMovedPawn);
    setMovesCount(prev.movesCount);
    setHistory((h) => h.slice(0, -1));
    setFeedbackMsg(null);
    setSelected(true);
  };

  const handleSquareTap = (r: number, c: number) => {
    if (wonStars !== null) return;
    const tapped: Coord = { r, c };

    if (sameCoord(tapped, pos)) {
      soundFX.playTap();
      setSelected((s) => !s);
      setFeedbackMsg(null);
      return;
    }

    if (!selected) {
      setFeedbackMsg(`Tap ${character.name.split(' ')[0]} first to see where to go!`);
      soundFX.playTap();
      return;
    }

    if (hasCoord(dangerMoves, tapped)) {
      soundFX.playBonk();
      setFeedbackMsg('Watch out! A Watchtower is guarding that square. Pick a safe green dot!');
      return;
    }

    if (!hasCoord(safeMoves, tapped)) {
      soundFX.playBonk();
      if (hasCoord(level.obstacles, tapped)) {
        setFeedbackMsg(
          pieceType === 'knight'
            ? 'Bramble can jump over hedges, but cannot land directly on top of one!'
            : 'That square is blocked! Try a square with a glowing dot.'
        );
      } else {
        setFeedbackMsg(character.movementRhyme);
      }
      return;
    }

    // Valid move! Save snapshot for undo
    setHistory((prev) => [
      ...prev,
      {
        pos,
        starsLeft,
        hasMovedPawn,
        movesCount,
      },
    ]);

    const nextMoves = movesCount + 1;
    const collectedIndex = starsLeft.findIndex((s) => sameCoord(s, tapped));
    const nextStarsLeft =
      collectedIndex >= 0 ? starsLeft.filter((_, idx) => idx !== collectedIndex) : starsLeft;

    setPos(tapped);
    setStarsLeft(nextStarsLeft);
    setHasMovedPawn(true);
    setMovesCount(nextMoves);
    setFeedbackMsg(null);

    // Check victory condition
    const allCollected = nextStarsLeft.length === 0;
    const reachedTop = level.reachTopRow ? tapped.r === 0 : true;
    const reachedGoal = level.goalSquare ? sameCoord(tapped, level.goalSquare) : true;

    if (allCollected && reachedTop && reachedGoal) {
      const earned = nextMoves <= level.parMoves ? 3 : nextMoves <= level.parMoves + 2 ? 2 : 1;
      setWonStars(earned);
      onEarnStars(level.id, earned);
      soundFX.playVictory();
    } else if (collectedIndex >= 0) {
      soundFX.playCollect();
      if (level.reachTopRow && nextStarsLeft.length === 0 && tapped.r !== 0) {
        setFeedbackMsg('Awesome! Now march up to the golden Crown Row!');
      }
    } else {
      soundFX.playMove();
    }
  };

  const renderObstacle = (style: MiniGameLevel['obstacleStyle']) => {
    if (style === 'puddle') {
      return (
        <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" aria-hidden="true">
          <ellipse cx="24" cy="27" rx="17" ry="10" fill="#785A3C" opacity="0.88" />
          <ellipse cx="21" cy="25" rx="9" ry="4" fill="#A07B56" opacity="0.55" />
          <circle cx="33" cy="28" r="2.2" fill="#594028" />
        </svg>
      );
    }
    if (style === 'hedge') {
      return (
        <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="6" y="14" width="36" height="24" rx="10" fill="#1B4332" />
          <circle cx="15" cy="18" r="8" fill="#2D6A4F" />
          <circle cx="26" cy="15" r="9" fill="#40916C" />
          <circle cx="34" cy="20" r="7" fill="#2D6A4F" />
          <circle cx="19" cy="24" r="2" fill="#F59E0B" />
          <circle cx="31" cy="21" r="2" fill="#F43F5E" />
        </svg>
      );
    }
    if (style === 'crate') {
      return (
        <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" aria-hidden="true">
          <rect x="8" y="8" width="32" height="32" rx="5" fill="#B07D4F" stroke="#5C3D21" strokeWidth="2.5" />
          <line x1="10" y1="10" x2="38" y2="38" stroke="#5C3D21" strokeWidth="2.5" />
          <line x1="38" y1="10" x2="10" y2="38" stroke="#5C3D21" strokeWidth="2.5" />
          <rect x="14" y="14" width="20" height="20" rx="2" fill="none" stroke="#855832" strokeWidth="2" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" aria-hidden="true">
        <path
          d="M10 37 L13 18 L24 11 L37 19 L39 37 Z"
          fill="#6B7280"
          stroke="#374151"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M16 20 L24 14 L29 22" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  };

  const renderCollectible = () => {
    if (pieceType === 'pawn') {
      // Juicy woodland berry
      return (
        <svg viewBox="0 0 48 48" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <path d="M24 10 C20 6, 15 9, 18 14" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 10 C28 6, 33 9, 30 14" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M14 21 C14 14, 34 14, 34 21 C34 31, 27 38, 24 39 C21 38, 14 31, 14 21 Z"
            fill="#E11D48"
            stroke="#881337"
            strokeWidth="2"
          />
          <circle cx="20" cy="22" r="1.3" fill="#FECDD3" />
          <circle cx="27" cy="24" r="1.3" fill="#FECDD3" />
          <circle cx="23" cy="29" r="1.3" fill="#FECDD3" />
        </svg>
      );
    }
    if (pieceType === 'knight') {
      // Crunchy carrot
      return (
        <svg viewBox="0 0 48 48" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <path d="M28 11 C31 6, 35 8, 32 14" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 14 C38 11, 40 15, 34 18" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M27 13 L35 21 L15 38 C13 40, 10 37, 12 35 Z"
            fill="#F97316"
            stroke="#9A3412"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    if (pieceType === 'bishop') {
      // Sparkling emerald/teal gem
      return (
        <svg viewBox="0 0 48 48" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <polygon
            points="24,7 38,20 24,41 10,20"
            fill="#14B8A6"
            stroke="#115E59"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon points="24,13 31,20 24,33 17,20" fill="#5EEAD4" opacity="0.7" />
        </svg>
      );
    }
    // Golden star / ticket
    return (
      <svg viewBox="0 0 48 48" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
        <polygon
          points="24,6 29.5,17.5 42,19.2 33,28 35.2,40.5 24,34.5 12.8,40.5 15,28 6,19.2 18.5,17.5"
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-3 pb-24 md:pb-10">
      {/* Compact navigation & level bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            soundFX.playTap();
            onBack();
          }}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-800 font-semibold text-sm flex items-center gap-2 hover:bg-stone-50 active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          All Pieces
        </button>

        {/* Level selector tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#EFECE3] rounded-xl border border-stone-200/80">
          {levels.map((lvl, idx) => {
            const earned = levelStars[lvl.id] || 0;
            const active = idx === levelIdx;
            return (
              <button
                key={lvl.id}
                onClick={() => {
                  soundFX.playTap();
                  setLevelIdx(idx);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#1C2420] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Lvl {lvl.levelNumber}</span>
                {earned > 0 && (
                  <span className="inline-flex items-center text-amber-500 font-tabular">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 mr-0.5" />
                    {earned}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Split: Board Left/Top, Guide & Controls Right/Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Column: Hero Character Strip + Board */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Character header strip */}
          <div className="w-full max-w-[460px] flex items-center gap-3.5 mb-3 bg-white rounded-2xl p-3 border border-stone-200/80">
            <CharacterAvatar character={character} sizeClass="w-14 h-14" roundedClass="rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span>{character.miniGameTitle}</span>
                <span aria-hidden="true">·</span>
                <span className="font-tabular">
                  Moves: {movesCount} / {level.parMoves}
                </span>
              </div>
              <h1 className="text-lg font-bold text-[#1C2420] truncate">{level.title}</h1>
              <p className="text-xs sm:text-sm text-stone-700 leading-snug mt-0.5">{level.goalText}</p>
            </div>
          </div>

          {/* 6x6 Wooden Chessboard */}
          <div className="w-full max-w-[460px] bg-[#6E4726] p-2.5 sm:p-3.5 rounded-2xl shadow-md">
            <div className="grid grid-cols-6 aspect-square rounded-xl overflow-hidden border-2 border-[#4A2E16]">
              {Array.from({ length: 6 }).map((_, r) =>
                Array.from({ length: 6 }).map((__, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const coord: Coord = { r, c };
                  const isHero = sameCoord(pos, coord);
                  const isObstacle = hasCoord(level.obstacles, coord);
                  const isStar = hasCoord(starsLeft, coord);
                  const isGoalSquare = level.goalSquare ? sameCoord(level.goalSquare, coord) : false;
                  const isCrownRow = Boolean(level.reachTopRow && r === 0);
                  const guard = level.guards?.find((g) => g.r === r && g.c === c);
                  const isSafeMove = hasCoord(safeMoves, coord);
                  const isDangerMove = hasCoord(dangerMoves, coord);
                  const isGuardedOverlay =
                    showWatchtowerLines &&
                    hasCoord(guardedSquares, coord) &&
                    !isObstacle &&
                    !guard;

                  let bgClass = isLight ? 'bg-[#F2EDE0]' : 'bg-[#2D6A4F]';
                  if (isCrownRow && !isHero) {
                    bgClass = isLight ? 'bg-[#FDE68A]' : 'bg-[#B45309]';
                  }

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleSquareTap(r, c)}
                      aria-label={`Row ${6 - r} Column ${c + 1}${isHero ? `, ${character.name}` : ''}${
                        isSafeMove ? ', valid move' : ''
                      }`}
                      className={`relative flex items-center justify-center aspect-square select-none transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:z-10 ${bgClass} ${
                        isHero ? 'ring-3 ring-inset ring-amber-400' : ''
                      } active:scale-95`}
                    >
                      {/* Guarded watchtower zone tint */}
                      {isGuardedOverlay && (
                        <span
                          className="absolute inset-0 bg-rose-500/25 pointer-events-none"
                          aria-hidden="true"
                        />
                      )}

                      {/* Crown row flag hint */}
                      {isCrownRow && !isHero && !isStar && !isObstacle && (
                        <Crown
                          className={`w-4 h-4 opacity-45 pointer-events-none ${
                            isLight ? 'text-amber-800' : 'text-amber-100'
                          }`}
                        />
                      )}

                      {/* Royal Throne goal square for King Leo */}
                      {isGoalSquare && !isHero && (
                        <div className="w-4/5 h-4/5 rounded-xl bg-amber-400/30 border-2 border-amber-500 flex items-center justify-center pointer-events-none">
                          <Crown className="w-6 h-6 text-amber-600 fill-amber-400" />
                        </div>
                      )}

                      {/* Obstacles */}
                      {isObstacle && renderObstacle(level.obstacleStyle)}

                      {/* Watchtower Guard */}
                      {guard && (
                        <div className="relative w-[84%] h-[84%] flex items-center justify-center">
                          <PieceToken type={guard.type} color="black" />
                        </div>
                      )}

                      {/* Collectible Berry / Star / Gem / Carrot */}
                      {isStar && !isHero && (
                        <div className="w-full h-full flex items-center justify-center animate-gentle-pop">
                          {renderCollectible()}
                        </div>
                      )}

                      {/* Hero Piece */}
                      {isHero && (
                        <div className="w-[88%] h-[88%] z-10 animate-gentle-pop">
                          <PieceToken type={pieceType} color="white" />
                        </div>
                      )}

                      {/* Valid safe move dot or capture target ring */}
                      {isSafeMove && (
                        <span
                          className={`absolute pointer-events-none z-20 ${
                            isStar || isGoalSquare
                              ? 'inset-1 rounded-full border-4 border-amber-400 shadow-[0_0_0_2px_rgba(28,36,32,0.2)]'
                              : 'w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#10B981] ring-4 ring-white/80 shadow-sm'
                          }`}
                        />
                      )}

                      {/* Danger move warning ring if King/Queen checks guarded square */}
                      {isDangerMove && showWatchtowerLines && (
                        <span className="absolute w-4 h-4 rounded-full bg-rose-500/80 ring-2 ring-white pointer-events-none z-20" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Feedback banner or action toolbar below board */}
          <div className="w-full max-w-[460px] mt-3 space-y-2.5">
            {feedbackMsg && (
              <div
                role="status"
                className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-medium animate-gentle-pop"
              >
                {feedbackMsg}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0 || wonStars !== null}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-800 text-sm font-semibold flex items-center gap-2 disabled:opacity-40 hover:bg-stone-50 active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
                >
                  <Undo2 className="w-4 h-4" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={resetLevel}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-800 text-sm font-semibold flex items-center gap-2 hover:bg-stone-50 active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart
                </button>
              </div>

              {level.guards && level.guards.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    setShowWatchtowerLines((v) => !v);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    showWatchtowerLines
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  {showWatchtowerLines ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  {showWatchtowerLines ? 'Danger Zones On' : 'Danger Zones Off'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: How to Move + Parent Coaching Tip */}
        <div className="lg:col-span-5 w-full max-w-[460px] mx-auto lg:max-w-none space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 space-y-3">
            <div className="text-xs font-semibold text-stone-500">
              {character.roleTitle} · {character.pointValue}
            </div>
            <h2 className="text-xl font-bold text-[#1C2420]">
              How {character.name.split(' ')[0]} Moves
            </h2>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
              {character.kidDescription}
            </p>
            <div className="pt-2 border-t border-stone-100 text-sm font-semibold text-[#2D6A4F]">
              “{character.catchphrase}”
            </div>
          </div>

          {/* Parent Guide Drawer/Card */}
          <div className="bg-[#EFECE3] rounded-2xl border border-stone-200/80 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowParentTip((v) => !v)}
              className="w-full min-h-[48px] px-5 py-3.5 flex items-center justify-between text-left font-semibold text-sm text-[#1C2420]"
            >
              <span>Parent Coaching Tip</span>
              {showParentTip ? (
                <ChevronUp className="w-4 h-4 text-stone-600" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-600" />
              )}
            </button>
            {showParentTip && (
              <div className="px-5 pb-4 text-sm text-stone-700 leading-relaxed space-y-2 border-t border-stone-200/70 pt-3">
                <p>{level.parentPrompt}</p>
                <p className="text-xs text-stone-600">{character.parentTip}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Victory Celebration Modal */}
      {wonStars !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="level-complete-title"
        >
          <div className="w-full max-w-sm bg-[#FAF8F3] rounded-3xl p-6 border border-stone-200 shadow-xl text-center animate-gentle-pop">
            <div className="flex justify-center mb-3">
              <CharacterAvatar character={character} sizeClass="w-20 h-20" roundedClass="rounded-2xl" />
            </div>
            <h2 id="level-complete-title" className="text-2xl font-bold text-[#1C2420]">
              Hooray! Level Complete!
            </h2>
            <p className="text-sm text-stone-600 mt-1 font-tabular">
              Finished in {movesCount} moves (Target: {level.parMoves})
            </p>

            {/* 3 Stars Display */}
            <div className="flex items-center justify-center gap-3 my-5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-10 h-10 transition-transform ${
                    n <= wonStars
                      ? 'fill-amber-400 text-amber-500 scale-110'
                      : 'fill-stone-200 text-stone-300'
                  }`}
                />
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={resetLevel}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-800 font-semibold text-sm hover:bg-stone-50 whitespace-nowrap"
              >
                Play Again
              </button>
              {levelIdx < levels.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    setLevelIdx((i) => i + 1);
                  }}
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#2D6A4F] text-white font-semibold text-sm hover:bg-[#24553F] whitespace-nowrap"
                >
                  Next Level
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    onBack();
                  }}
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#D97706] text-white font-semibold text-sm hover:bg-[#B45309] whitespace-nowrap"
                >
                  All Pieces
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
