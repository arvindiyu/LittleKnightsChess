import { Coord, MiniGameLevel, PieceType } from '../types/chess';

export function sameCoord(a: Coord, b: Coord): boolean {
  return a.r === b.r && a.c === b.c;
}

export function hasCoord(list: Coord[], target: Coord): boolean {
  return list.some((item) => sameCoord(item, target));
}

/**
 * Returns every square guarded by watchtowers (stopped by obstacles/crates).
 */
export function getGuardedSquares(level: MiniGameLevel): Coord[] {
  if (!level.guards || level.guards.length === 0) return [];
  const guarded: Coord[] = [];
  const size = level.boardSize;

  for (const guard of level.guards) {
    const dirs =
      guard.type === 'rook'
        ? [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ]
        : [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
          ];

    for (const [dr, dc] of dirs) {
      let nr = guard.r + dr;
      let nc = guard.c + dc;
      while (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        if (hasCoord(level.obstacles, { r: nr, c: nc })) {
          break;
        }
        // Also stop if hitting another guard
        if (level.guards.some((g) => g.r === nr && g.c === nc)) {
          break;
        }
        guarded.push({ r: nr, c: nc });
        nr += dr;
        nc += dc;
      }
    }
  }

  return guarded;
}

/**
 * Computes valid moves in a 6x6 mini-game level.
 * Note: For King & Queen, squares guarded by watchtowers are marked as "danger"
 * so the UI can warn the child instead of silently blocking or allowing an unsafe trap.
 */
export function getMiniGameLegalMoves(
  level: MiniGameLevel,
  pos: Coord,
  remainingStars: Coord[],
  hasMovedPawn: boolean
): { safeMoves: Coord[]; dangerMoves: Coord[] } {
  const size = level.boardSize;
  const candidates: Coord[] = [];

  const isBlocked = (r: number, c: number) =>
    hasCoord(level.obstacles, { r, c }) ||
    (level.guards?.some((g) => g.r === r && g.c === c) ?? false);

  const inBounds = (r: number, c: number) => r >= 0 && r < size && c >= 0 && c < size;

  const pieceType: PieceType = level.pieceType;

  if (pieceType === 'pawn') {
    // Forward 1 step (if not blocked by obstacle or berry/star)
    const f1 = { r: pos.r - 1, c: pos.c };
    if (inBounds(f1.r, f1.c) && !isBlocked(f1.r, f1.c) && !hasCoord(remainingStars, f1)) {
      candidates.push(f1);
      // Forward 2 steps on very first move
      const f2 = { r: pos.r - 2, c: pos.c };
      if (!hasMovedPawn && inBounds(f2.r, f2.c) && !isBlocked(f2.r, f2.c) && !hasCoord(remainingStars, f2)) {
        candidates.push(f2);
      }
    }
    // Diagonal forward captures (only where a berry/star sits)
    for (const dc of [-1, 1]) {
      const diag = { r: pos.r - 1, c: pos.c + dc };
      if (inBounds(diag.r, diag.c) && hasCoord(remainingStars, diag)) {
        candidates.push(diag);
      }
    }
  } else if (pieceType === 'rook' || pieceType === 'bishop' || pieceType === 'queen') {
    const dirs: number[][] = [];
    if (pieceType === 'rook' || pieceType === 'queen') {
      dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    }
    if (pieceType === 'bishop' || pieceType === 'queen') {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }
    for (const [dr, dc] of dirs) {
      let nr = pos.r + dr;
      let nc = pos.c + dc;
      while (inBounds(nr, nc) && !isBlocked(nr, nc)) {
        candidates.push({ r: nr, c: nc });
        nr += dr;
        nc += dc;
      }
    }
  } else if (pieceType === 'knight') {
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
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      // Knights leap OVER obstacles, only cannot land ON an obstacle
      if (inBounds(nr, nc) && !isBlocked(nr, nc)) {
        candidates.push({ r: nr, c: nc });
      }
    }
  } else if (pieceType === 'king') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = pos.r + dr;
        const nc = pos.c + dc;
        if (inBounds(nr, nc) && !isBlocked(nr, nc)) {
          candidates.push({ r: nr, c: nc });
        }
      }
    }
  }

  const guarded = getGuardedSquares(level);
  const safeMoves: Coord[] = [];
  const dangerMoves: Coord[] = [];

  for (const cand of candidates) {
    if (hasCoord(guarded, cand)) {
      dangerMoves.push(cand);
    } else {
      safeMoves.push(cand);
    }
  }

  return { safeMoves, dangerMoves };
}
