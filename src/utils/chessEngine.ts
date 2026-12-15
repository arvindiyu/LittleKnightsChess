import { BoardGrid, Coord, MatchPiece, PieceColor, PieceType } from '../types/chess';

export type BoardMode = 'starter6' | 'classic8';

export interface ChessMove {
  from: Coord;
  to: Coord;
  captured?: MatchPiece;
  promotedToQueen?: boolean;
}

let uidCounter = 1;
function mkPiece(type: PieceType, color: PieceColor): MatchPiece {
  return {
    id: `${color}-${type}-${uidCounter++}`,
    type,
    color,
    hasMoved: false,
  };
}

export function createInitialBoard(mode: BoardMode, parentHandicapNoQueen = false): BoardGrid {
  if (mode === 'starter6') {
    // 6x6 Starter Board featuring all 6 characters!
    const blackBack: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'rook'];
    const whiteBack: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'rook'];

    const grid: BoardGrid = Array.from({ length: 6 }, () => Array<MatchPiece | null>(6).fill(null));
    for (let c = 0; c < 6; c++) {
      if (!(parentHandicapNoQueen && blackBack[c] === 'queen')) {
        grid[0][c] = mkPiece(blackBack[c], 'black');
      }
      grid[1][c] = mkPiece('pawn', 'black');
      grid[4][c] = mkPiece('pawn', 'white');
      grid[5][c] = mkPiece(whiteBack[c], 'white');
    }
    return grid;
  }

  // Classic 8x8 Chess Board
  const backRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  const grid: BoardGrid = Array.from({ length: 8 }, () => Array<MatchPiece | null>(8).fill(null));
  for (let c = 0; c < 8; c++) {
    if (!(parentHandicapNoQueen && backRank[c] === 'queen')) {
      grid[0][c] = mkPiece(backRank[c], 'black');
    }
    grid[1][c] = mkPiece('pawn', 'black');
    grid[6][c] = mkPiece('pawn', 'white');
    grid[7][c] = mkPiece(backRank[c], 'white');
  }
  return grid;
}

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function getPseudoMoves(board: BoardGrid, from: Coord): Coord[] {
  const size = board.length;
  const piece = board[from.r][from.c];
  if (!piece) return [];
  const moves: Coord[] = [];
  const inBounds = (r: number, c: number) => r >= 0 && r < size && c >= 0 && c < size;

  if (piece.type === 'pawn') {
    const dir = piece.color === 'white' ? -1 : 1;
    const f1 = { r: from.r + dir, c: from.c };
    if (inBounds(f1.r, f1.c) && !board[f1.r][f1.c]) {
      moves.push(f1);
      // 2-step first boost (allowed on 8x8 from starting row, and on 6x6 from starting row if clear)
      const startRow = piece.color === 'white' ? size - 2 : 1;
      const f2 = { r: from.r + dir * 2, c: from.c };
      if (from.r === startRow && !piece.hasMoved && inBounds(f2.r, f2.c) && !board[f2.r][f2.c]) {
        moves.push(f2);
      }
    }
    for (const dc of [-1, 1]) {
      const cap = { r: from.r + dir, c: from.c + dc };
      if (inBounds(cap.r, cap.c)) {
        const target = board[cap.r][cap.c];
        if (target && target.color !== piece.color) {
          moves.push(cap);
        }
      }
    }
  } else if (piece.type === 'knight') {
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
      const nr = from.r + dr;
      const nc = from.c + dc;
      if (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target || target.color !== piece.color) {
          moves.push({ r: nr, c: nc });
        }
      }
    }
  } else if (piece.type === 'king') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = from.r + dr;
        const nc = from.c + dc;
        if (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!target || target.color !== piece.color) {
            moves.push({ r: nr, c: nc });
          }
        }
      }
    }
  } else {
    const dirs: number[][] = [];
    if (piece.type === 'rook' || piece.type === 'queen') {
      dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    }
    if (piece.type === 'bishop' || piece.type === 'queen') {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }
    for (const [dr, dc] of dirs) {
      let nr = from.r + dr;
      let nc = from.c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push({ r: nr, c: nc });
        } else {
          if (target.color !== piece.color) {
            moves.push({ r: nr, c: nc });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  return moves;
}

export function findKing(board: BoardGrid, color: PieceColor): Coord | null {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board.length; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'king') {
        return { r, c };
      }
    }
  }
  return null;
}

export function isSquareAttacked(board: BoardGrid, target: Coord, byColor: PieceColor): boolean {
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const p = board[r][c];
      if (!p || p.color !== byColor) continue;
      if (p.type === 'pawn') {
        const dir = byColor === 'white' ? -1 : 1;
        if (r + dir === target.r && Math.abs(c - target.c) === 1) {
          return true;
        }
      } else {
        const pseudo = getPseudoMoves(board, { r, c });
        if (pseudo.some((m) => m.r === target.r && m.c === target.c)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function isInCheck(board: BoardGrid, color: PieceColor): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) return false;
  const enemy: PieceColor = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos, enemy);
}

export function applyMove(board: BoardGrid, from: Coord, to: Coord): { nextBoard: BoardGrid; move: ChessMove } {
  const nextBoard = cloneBoard(board);
  const moving = nextBoard[from.r][from.c]!;
  const captured = nextBoard[to.r][to.c] ?? undefined;

  let promotedToQueen = false;
  const lastRow = moving.color === 'white' ? 0 : nextBoard.length - 1;
  if (moving.type === 'pawn' && to.r === lastRow) {
    moving.type = 'queen';
    promotedToQueen = true;
  }
  moving.hasMoved = true;

  nextBoard[to.r][to.c] = moving;
  nextBoard[from.r][from.c] = null;

  return {
    nextBoard,
    move: {
      from,
      to,
      captured,
      promotedToQueen,
    },
  };
}

export function getLegalMovesForSquare(board: BoardGrid, from: Coord): Coord[] {
  const piece = board[from.r][from.c];
  if (!piece) return [];
  const pseudo = getPseudoMoves(board, from);
  return pseudo.filter((to) => {
    const { nextBoard } = applyMove(board, from, to);
    return !isInCheck(nextBoard, piece.color);
  });
}

export function getAllLegalMoves(board: BoardGrid, color: PieceColor): { from: Coord; to: Coord }[] {
  const all: { from: Coord; to: Coord }[] = [];
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board.length; c++) {
      const p = board[r][c];
      if (p && p.color === color) {
        const dests = getLegalMovesForSquare(board, { r, c });
        for (const to of dests) {
          all.push({ from: { r, c }, to });
        }
      }
    }
  }
  return all;
}

const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 1,
  knight: 3,
  bishop: 3,
  rook: 5,
  queen: 9,
  king: 100,
};

/**
 * Gentle starter bot ("Woody Bot") designed for a 6-year-old:
 * Captures obvious hanging pieces sometimes, advances pieces playfully,
 * and avoids ruthless grandmaster traps so kids can enjoy winning!
 */
export function chooseKidFriendlyBotMove(board: BoardGrid, botColor: PieceColor = 'black'): { from: Coord; to: Coord } | null {
  const allMoves = getAllLegalMoves(board, botColor);
  if (allMoves.length === 0) return null;

  const scored = allMoves.map((mv) => {
    let score = Math.random() * 1.6; // playful variety
    const target = board[mv.to.r][mv.to.c];
    if (target) {
      score += PIECE_VALUES[target.type] * 1.4;
    }
    const { nextBoard } = applyMove(board, mv.from, mv.to);
    const enemyColor: PieceColor = botColor === 'white' ? 'black' : 'white';
    if (isSquareAttacked(nextBoard, mv.to, enemyColor)) {
      const mover = board[mv.from.r][mv.from.c]!;
      score -= PIECE_VALUES[mover.type] * 0.45; // mild caution, still fun
    }
    // Slight forward nudge
    if (botColor === 'black' && mv.to.r > mv.from.r) {
      score += 0.35;
    }
    return { mv, score };
  });

  scored.sort((a, b) => b.score - a.score);
  // Pick among top 2 moves for natural, encouraging play
  const poolSize = Math.min(2, scored.length);
  const pickIdx = Math.random() < 0.75 ? 0 : Math.floor(Math.random() * poolSize);
  return scored[pickIdx].mv;
}
