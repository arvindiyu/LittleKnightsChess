import { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, HelpCircle, RotateCcw, ShieldAlert, Undo2, Users, Bot } from 'lucide-react';
import { CHARACTER_BY_TYPE } from '../data/characters';
import { BoardGrid, Coord, MatchPiece, PieceColor } from '../types/chess';
import {
  applyMove,
  BoardMode,
  chooseKidFriendlyBotMove,
  createInitialBoard,
  findKing,
  getAllLegalMoves,
  getLegalMovesForSquare,
  isInCheck,
} from '../utils/chessEngine';
import { soundFX } from '../utils/sound';
import { PieceToken } from './PieceToken';

interface PlayTogetherViewProps {
  onMatchFinished: (wonByWhite: boolean) => void;
}

type OpponentMode = 'parent' | 'bot';

interface MatchSnapshot {
  board: BoardGrid;
  turn: PieceColor;
  capturedByWhite: MatchPiece[];
  capturedByBlack: MatchPiece[];
  lastMove: { from: Coord; to: Coord } | null;
}

export function PlayTogetherView({ onMatchFinished }: PlayTogetherViewProps) {
  const [boardMode, setBoardMode] = useState<BoardMode>('starter6');
  const [opponent, setOpponent] = useState<OpponentMode>('parent');
  const [helperDots, setHelperDots] = useState(true);
  const [parentHandicap, setParentHandicap] = useState(false);

  const [board, setBoard] = useState<BoardGrid>(() => createInitialBoard('starter6', false));
  const [turn, setTurn] = useState<PieceColor>('white');
  const [selected, setSelected] = useState<Coord | null>(null);
  const [history, setHistory] = useState<MatchSnapshot[]>([]);
  const [capturedByWhite, setCapturedByWhite] = useState<MatchPiece[]>([]);
  const [capturedByBlack, setCapturedByBlack] = useState<MatchPiece[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Coord; to: Coord } | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [gameResult, setGameResult] = useState<{
    type: 'checkmate' | 'stalemate';
    winner?: PieceColor;
  } | null>(null);
  const [botThinking, setBotThinking] = useState(false);

  const botTimerRef = useRef<number | null>(null);

  const clearBotTimer = () => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearBotTimer();
  }, []);

  const startNewGame = (
    nextMode: BoardMode = boardMode,
    nextHandicap: boolean = parentHandicap
  ) => {
    clearBotTimer();
    setBotThinking(false);
    setBoard(createInitialBoard(nextMode, nextHandicap));
    setTurn('white');
    setSelected(null);
    setHistory([]);
    setCapturedByWhite([]);
    setCapturedByBlack([]);
    setLastMove(null);
    setBannerMsg(null);
    setGameResult(null);
  };

  const boardSize = board.length;
  const whiteInCheck = useMemo(() => isInCheck(board, 'white'), [board]);
  const blackInCheck = useMemo(() => isInCheck(board, 'black'), [board]);

  const legalDestinations = useMemo(() => {
    if (!selected) return [];
    return getLegalMovesForSquare(board, selected);
  }, [board, selected]);

  const executeMove = (from: Coord, to: Coord) => {
    const movingPiece = board[from.r][from.c];
    if (!movingPiece) return;

    setHistory((prev) => [
      ...prev,
      {
        board,
        turn,
        capturedByWhite,
        capturedByBlack,
        lastMove,
      },
    ]);

    const { nextBoard, move } = applyMove(board, from, to);

    if (move.captured) {
      if (movingPiece.color === 'white') {
        setCapturedByWhite((prev) => [...prev, move.captured!]);
      } else {
        setCapturedByBlack((prev) => [...prev, move.captured!]);
      }
      soundFX.playCollect();
    } else {
      soundFX.playMove();
    }

    if (move.promotedToQueen) {
      setBannerMsg('Hooray! Pip reached the far side and became Queen Aria!');
      soundFX.playVictory();
    } else {
      setBannerMsg(null);
    }

    const nextTurn: PieceColor = turn === 'white' ? 'black' : 'white';
    setBoard(nextBoard);
    setLastMove({ from, to });
    setSelected(null);
    setTurn(nextTurn);

    // Check end-of-game state for nextTurn
    const nextMoves = getAllLegalMoves(nextBoard, nextTurn);
    if (nextMoves.length === 0) {
      const inCheckNow = isInCheck(nextBoard, nextTurn);
      if (inCheckNow) {
        const winner: PieceColor = turn;
        setGameResult({ type: 'checkmate', winner });
        onMatchFinished(winner === 'white');
        soundFX.playVictory();
      } else {
        setGameResult({ type: 'stalemate' });
        onMatchFinished(false);
        soundFX.playCollect();
      }
    }
  };

  // Handle Woody Bot automatic turn
  useEffect(() => {
    if (opponent !== 'bot' || turn !== 'black' || gameResult !== null) {
      return;
    }

    setBotThinking(true);
    botTimerRef.current = window.setTimeout(() => {
      setBotThinking(false);
      const botMove = chooseKidFriendlyBotMove(board, 'black');
      if (botMove) {
        executeMove(botMove.from, botMove.to);
      }
    }, 650);

    return () => clearBotTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opponent, turn, board, gameResult]);

  const handleSquareClick = (r: number, c: number) => {
    if (gameResult !== null || botThinking) return;
    if (opponent === 'bot' && turn === 'black') return;

    const clickedPiece = board[r][c];
    const isDest = legalDestinations.some((d) => d.r === r && d.c === c);

    if (selected && isDest) {
      executeMove(selected, { r, c });
      return;
    }

    if (clickedPiece && clickedPiece.color === turn) {
      soundFX.playTap();
      setSelected({ r, c });
      const moves = getLegalMovesForSquare(board, { r, c });
      if (moves.length === 0) {
        const charName = CHARACTER_BY_TYPE[clickedPiece.type].name.split(' ')[0];
        setBannerMsg(
          isInCheck(board, turn)
            ? `King Leo is in Check! ${charName} cannot stop the danger right now.`
            : `${charName} has no open squares to move to right now. Try another piece!`
        );
      } else {
        setBannerMsg(null);
      }
      return;
    }

    if (selected && !isDest) {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || botThinking) return;
    soundFX.playTap();
    clearBotTimer();

    // In bot mode, rewind back to white's turn if possible
    let stepsBack = 1;
    if (opponent === 'bot' && turn === 'white' && history.length >= 2) {
      stepsBack = 2;
    }
    const targetIdx = Math.max(0, history.length - stepsBack);
    const snap = history[targetIdx];

    setBoard(snap.board);
    setTurn(snap.turn);
    setCapturedByWhite(snap.capturedByWhite);
    setCapturedByBlack(snap.capturedByBlack);
    setLastMove(snap.lastMove);
    setHistory((h) => h.slice(0, targetIdx));
    setSelected(null);
    setGameResult(null);
    setBannerMsg(null);
  };

  const kingInDangerPos = useMemo(() => {
    if (whiteInCheck) return findKing(board, 'white');
    if (blackInCheck) return findKing(board, 'black');
    return null;
  }, [board, whiteInCheck, blackInCheck]);

  const selectedPiece = selected ? board[selected.r][selected.c] : null;

  return (
    <div className="max-w-6xl mx-auto px-4 pt-3 pb-24 md:pb-12">
      {/* Header & Mode Selectors */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1C2420]">Play Together</h1>
          <p className="text-xs sm:text-sm text-stone-600">
            Practice a real match side-by-side with a parent or play friendly Woody Bot.
          </p>
        </div>

        {/* Segmented Mode Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#EFECE3] rounded-xl border border-stone-200/80">
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                setOpponent('parent');
                startNewGame(boardMode, parentHandicap);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                opponent === 'parent'
                  ? 'bg-white text-[#1C2420] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Parent & Child
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                setOpponent('bot');
                startNewGame(boardMode, parentHandicap);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                opponent === 'bot'
                  ? 'bg-white text-[#1C2420] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              Vs. Woody Bot
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EFECE3] rounded-xl border border-stone-200/80">
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                setBoardMode('starter6');
                startNewGame('starter6', parentHandicap);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                boardMode === 'starter6'
                  ? 'bg-white text-[#1C2420] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Starter 6×6
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                setBoardMode('classic8');
                startNewGame('classic8', parentHandicap);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                boardMode === 'classic8'
                  ? 'bg-white text-[#1C2420] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Classic 8×8
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chessboard Column */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Turn & Status Bar */}
          <div className="w-full max-w-[480px] flex items-center justify-between gap-3 mb-2.5 px-4 py-2.5 rounded-2xl bg-white border border-stone-200/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 shrink-0">
                <PieceToken type="king" color={turn} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#1C2420] truncate">
                  {turn === 'white'
                    ? 'Little Knight’s Turn (Birch)'
                    : opponent === 'bot'
                    ? botThinking
                      ? 'Woody Bot is thinking…'
                      : 'Woody Bot’s Turn (Walnut)'
                    : 'Parent’s Turn (Walnut)'}
                </div>
                <div className="text-xs text-stone-500">
                  {selectedPiece
                    ? `${CHARACTER_BY_TYPE[selectedPiece.type].name} selected`
                    : 'Tap any piece of your color to move'}
                </div>
              </div>
            </div>

            {(whiteInCheck || blackInCheck) && !gameResult && (
              <div className="flex items-center gap-1 text-xs font-bold text-rose-700 shrink-0">
                <ShieldAlert className="w-4 h-4" />
                Check!
              </div>
            )}
          </div>

          {/* Captured pieces by Child (White) */}
          <div className="w-full max-w-[480px] min-h-[28px] flex items-center gap-1 px-2 mb-1.5">
            <span className="text-[11px] font-medium text-stone-500 mr-1">Walnut captured:</span>
            {capturedByBlack.length === 0 ? (
              <span className="text-[11px] text-stone-400">None yet</span>
            ) : (
              capturedByBlack.map((p) => (
                <div key={p.id} className="w-6 h-6">
                  <PieceToken type={p.type} color={p.color} />
                </div>
              ))
            )}
          </div>

          {/* Tactile Board */}
          <div className="w-full max-w-[480px] bg-[#6E4726] p-2.5 sm:p-3.5 rounded-2xl shadow-md">
            <div
              className={`grid aspect-square rounded-xl overflow-hidden border-2 border-[#4A2E16] ${
                boardSize === 6 ? 'grid-cols-6' : 'grid-cols-8'
              }`}
            >
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const isSelected = selected?.r === r && selected?.c === c;
                  const isValidDest =
                    helperDots && legalDestinations.some((d) => d.r === r && d.c === c);
                  const isLastMoveSq =
                    lastMove &&
                    ((lastMove.from.r === r && lastMove.from.c === c) ||
                      (lastMove.to.r === r && lastMove.to.c === c));
                  const isCheckKing =
                    kingInDangerPos?.r === r && kingInDangerPos?.c === c;

                  let bgClass = isLight ? 'bg-[#F2EDE0]' : 'bg-[#2D6A4F]';
                  if (isLastMoveSq) {
                    bgClass = isLight ? 'bg-[#F5E6B3]' : 'bg-[#3A7D5E]';
                  }

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleSquareClick(r, c)}
                      aria-label={`Row ${boardSize - r} Col ${c + 1}${
                        cell ? `, ${cell.color} ${cell.type}` : ''
                      }`}
                      className={`relative flex items-center justify-center aspect-square select-none focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:z-10 ${bgClass} ${
                        isSelected ? 'ring-3 ring-inset ring-amber-400' : ''
                      } ${isCheckKing ? 'ring-3 ring-inset ring-rose-500 bg-rose-200/60' : ''}`}
                    >
                      {cell && (
                        <div className="w-[86%] h-[86%] z-10 transition-transform duration-150">
                          <PieceToken type={cell.type} color={cell.color} />
                        </div>
                      )}

                      {isValidDest && (
                        <span
                          className={`absolute pointer-events-none z-20 ${
                            cell
                              ? 'inset-0.5 rounded-full border-4 border-amber-400'
                              : boardSize === 6
                              ? 'w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#10B981] ring-3 ring-white/80'
                              : 'w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[#10B981] ring-2 ring-white/80'
                          }`}
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Captured pieces by Child */}
          <div className="w-full max-w-[480px] min-h-[28px] flex items-center gap-1 px-2 mt-1.5">
            <span className="text-[11px] font-medium text-stone-500 mr-1">Birch captured:</span>
            {capturedByWhite.length === 0 ? (
              <span className="text-[11px] text-stone-400">None yet</span>
            ) : (
              capturedByWhite.map((p) => (
                <div key={p.id} className="w-6 h-6">
                  <PieceToken type={p.type} color={p.color} />
                </div>
              ))
            )}
          </div>

          {/* Action Controls */}
          <div className="w-full max-w-[480px] mt-3 space-y-2.5">
            {bannerMsg && (
              <div
                role="status"
                className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-medium animate-gentle-pop"
              >
                {bannerMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0 || botThinking}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-800 text-sm font-semibold flex items-center gap-2 disabled:opacity-40 hover:bg-stone-50 active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
                >
                  <Undo2 className="w-4 h-4" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    startNewGame(boardMode, parentHandicap);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-800 text-sm font-semibold flex items-center gap-2 hover:bg-stone-50 active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  New Match
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Kid & Parent Settings + Gentle Guide */}
        <div className="lg:col-span-5 w-full max-w-[480px] mx-auto lg:max-w-none space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 space-y-4">
            <h2 className="text-lg font-bold text-[#1C2420]">Kid-Friendly Match Helpers</h2>

            <div className="flex items-center justify-between gap-3 py-2 border-b border-stone-100">
              <div>
                <div className="text-sm font-semibold text-[#1C2420]">Show Green Move Dots</div>
                <div className="text-xs text-stone-500">
                  Lights up valid squares when tapping a piece.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={helperDots}
                onClick={() => {
                  soundFX.playTap();
                  setHelperDots((v) => !v);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  helperDots
                    ? 'bg-[#2D6A4F] text-white'
                    : 'bg-stone-100 text-stone-700'
                }`}
              >
                {helperDots ? 'Dots On' : 'Dots Off'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <div>
                <div className="text-sm font-semibold text-[#1C2420]">Parent Fair-Start</div>
                <div className="text-xs text-stone-500">
                  Walnut starts without its Queen to balance the game.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={parentHandicap}
                onClick={() => {
                  soundFX.playTap();
                  const next = !parentHandicap;
                  setParentHandicap(next);
                  startNewGame(boardMode, next);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  parentHandicap
                    ? 'bg-[#D97706] text-white'
                    : 'bg-stone-100 text-stone-700'
                }`}
              >
                {parentHandicap ? 'Enabled' : 'Standard'}
              </button>
            </div>
          </div>

          <div className="bg-[#EFECE3] rounded-2xl p-5 border border-stone-200/80 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1C2420]">
              <HelpCircle className="w-4 h-4 text-[#2D6A4F]" />
              Parent Play-Along Ideas
            </div>
            <ul className="text-sm text-stone-700 space-y-2 leading-relaxed">
              <li>
                <strong>Start with Starter 6×6:</strong> Faster games keep a 6-year-old engaged while still using all 6 chess characters!
              </li>
              <li>
                <strong>Narrate out loud:</strong> Say “I’m sliding Barnaby down this column!” so your child watches for straight and diagonal threats.
              </li>
              <li>
                <strong>Use Undo freely:</strong> If your child overlooks a capture, tap Undo together and ask, “Wait—who can see that square?”
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* End of Match Modal */}
      {gameResult && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-over-title"
        >
          <div className="w-full max-w-sm bg-[#FAF8F3] rounded-3xl p-6 border border-stone-200 shadow-xl text-center animate-gentle-pop">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-100 flex items-center justify-center">
              <Crown className="w-9 h-9 text-amber-600 fill-amber-400" />
            </div>
            <h2 id="match-over-title" className="text-2xl font-bold text-[#1C2420]">
              {gameResult.type === 'checkmate'
                ? gameResult.winner === 'white'
                  ? 'Checkmate! Birch Wins!'
                  : opponent === 'bot'
                  ? 'Woody Bot Wins!'
                  : 'Checkmate! Walnut Wins!'
                : 'Friendly Draw (Stalemate)!'}
            </h2>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              {gameResult.type === 'checkmate'
                ? 'What a great match! Give each other a high-five for spotting how the pieces work together.'
                : 'King Leo has no safe squares left, so everyone shakes hands for a tie!'}
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  startNewGame(boardMode, parentHandicap);
                }}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#2D6A4F] hover:bg-[#24553F] text-white font-semibold text-sm whitespace-nowrap"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
