import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { CHESS_CHARACTERS } from '../data/characters';
import { Coord, PieceType } from '../types/chess';
import { soundFX } from '../utils/sound';
import { CharacterAvatar } from './CharacterAvatar';
import { PieceToken } from './PieceToken';

interface MeetPiecesViewProps {
  onPlayMiniGame: (piece: PieceType) => void;
}

function getDemoMoves(type: PieceType, pos: Coord): Coord[] {
  const moves: Coord[] = [];
  const inBounds = (r: number, c: number) => r >= 0 && r < 5 && c >= 0 && c < 5;

  if (type === 'pawn') {
    if (inBounds(pos.r - 1, pos.c)) moves.push({ r: pos.r - 1, c: pos.c });
    if (pos.r === 3 && inBounds(pos.r - 2, pos.c)) moves.push({ r: pos.r - 2, c: pos.c });
  } else if (type === 'rook' || type === 'bishop' || type === 'queen') {
    const dirs: number[][] = [];
    if (type === 'rook' || type === 'queen') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    if (type === 'bishop' || type === 'queen') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    for (const [dr, dc] of dirs) {
      let nr = pos.r + dr;
      let nc = pos.c + dc;
      while (inBounds(nr, nc)) {
        moves.push({ r: nr, c: nc });
        nr += dr;
        nc += dc;
      }
    }
  } else if (type === 'knight') {
    const jumps = [
      [-2, -1],
      [-2, 1],
      [-1, -2],
      [-1, 2],
      [1, -2],
      [1, 2],
      [2, -1],
      [2, 1],
    ];
    for (const [dr, dc] of jumps) {
      if (inBounds(pos.r + dr, pos.c + dc)) moves.push({ r: pos.r + dr, c: pos.c + dc });
    }
  } else if (type === 'king') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if ((dr !== 0 || dc !== 0) && inBounds(pos.r + dr, pos.c + dc)) {
          moves.push({ r: pos.r + dr, c: pos.c + dc });
        }
      }
    }
  }
  return moves;
}

export function MeetPiecesView({ onPlayMiniGame }: MeetPiecesViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeChar = CHESS_CHARACTERS[selectedIdx];
  const [demoPos, setDemoPos] = useState<Coord>({ r: 2, c: 2 });

  const handleSelectCharacter = (idx: number) => {
    soundFX.playTap();
    setSelectedIdx(idx);
    const nextType = CHESS_CHARACTERS[idx].type;
    setDemoPos(nextType === 'pawn' ? { r: 3, c: 2 } : { r: 2, c: 2 });
  };

  const validMoves = useMemo(
    () => getDemoMoves(activeChar.type, demoPos),
    [activeChar.type, demoPos]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 pt-4 pb-24 md:pb-12">
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C2420]">
          Meet the Chess Kingdom
        </h1>
        <p className="text-sm sm:text-base text-stone-600 mt-1">
          Tap any friend to learn their superpower and try moving them on the practice board.
        </p>
      </div>

      {/* Character Selector Strip / Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-6">
        {CHESS_CHARACTERS.map((char, idx) => {
          const isActive = idx === selectedIdx;
          return (
            <button
              key={char.type}
              type="button"
              onClick={() => handleSelectCharacter(idx)}
              className={`min-h-[84px] p-2 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all ${
                isActive
                  ? 'bg-white border-[#2D6A4F] ring-2 ring-[#2D6A4F]/25 shadow-sm'
                  : 'bg-[#F5F2EA] border-stone-200/80 hover:bg-white'
              }`}
            >
              <CharacterAvatar character={char} sizeClass="w-12 h-12" roundedClass="rounded-xl" />
              <span className="text-xs font-semibold text-[#1C2420] truncate w-full">
                {char.name.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Storybook Spotlight + 5x5 Sandbox */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-stone-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-start gap-4">
            <CharacterAvatar character={activeChar} sizeClass="w-20 h-20 sm:w-24 sm:h-24" roundedClass="rounded-2xl" />
            <div>
              <div className="text-xs font-semibold text-stone-500">
                {activeChar.roleTitle} · {activeChar.pointValue}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2420] mt-0.5">
                {activeChar.name}
              </h2>
              <p className="text-sm font-semibold text-[#2D6A4F] mt-1">
                “{activeChar.catchphrase}”
              </p>
            </div>
          </div>

          <p className="text-base text-stone-700 leading-relaxed">
            {activeChar.kidDescription}
          </p>

          <div className="bg-[#FAF8F3] rounded-2xl p-4 border border-stone-200/70">
            <div className="text-xs font-semibold text-stone-500 mb-1">
              Parent Read-Aloud Tip
            </div>
            <p className="text-sm text-stone-700 leading-relaxed">{activeChar.parentTip}</p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                onPlayMiniGame(activeChar.type);
              }}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm inline-flex items-center gap-2 active:scale-[0.98] transition-transform whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Play {activeChar.miniGameTitle}
            </button>
          </div>
        </div>

        {/* Interactive 5x5 Try-It Board */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="text-xs font-semibold text-stone-600 mb-2">
            Tap any green dot to test {activeChar.name.split(' ')[0]}’s move!
          </div>
          <div className="w-full max-w-[300px] bg-[#6E4726] p-2.5 rounded-2xl shadow-sm">
            <div className="grid grid-cols-5 aspect-square rounded-xl overflow-hidden border-2 border-[#4A2E16]">
              {Array.from({ length: 5 }).map((_, r) =>
                Array.from({ length: 5 }).map((__, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const isPiece = demoPos.r === r && demoPos.c === c;
                  const isMove = validMoves.some((m) => m.r === r && m.c === c);

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => {
                        if (isMove) {
                          soundFX.playMove();
                          setDemoPos({ r, c });
                        } else if (!isPiece) {
                          // Allow parent/child to place piece anywhere to test from edges too
                          soundFX.playTap();
                          setDemoPos({ r, c });
                        }
                      }}
                      aria-label={`Practice square row ${5 - r} col ${c + 1}`}
                      className={`relative flex items-center justify-center aspect-square ${
                        isLight ? 'bg-[#F2EDE0]' : 'bg-[#2D6A4F]'
                      } ${isPiece ? 'ring-3 ring-inset ring-amber-400' : ''}`}
                    >
                      {isPiece && (
                        <div className="w-[86%] h-[86%] animate-gentle-pop">
                          <PieceToken type={activeChar.type} color="white" />
                        </div>
                      )}
                      {isMove && (
                        <span className="w-3.5 h-3.5 rounded-full bg-[#10B981] ring-3 ring-white/80" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
          {activeChar.type === 'pawn' && demoPos.r === 0 && (
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                setDemoPos({ r: 3, c: 2 });
              }}
              className="mt-2.5 text-xs font-semibold text-[#2D6A4F] underline"
            >
              Reset Pip to starting row
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
