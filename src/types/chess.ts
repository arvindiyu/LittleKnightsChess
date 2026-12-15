export type PieceType = 'pawn' | 'rook' | 'bishop' | 'knight' | 'queen' | 'king';

export type PieceColor = 'white' | 'black';

export interface Coord {
  r: number;
  c: number;
}

export interface ChessCharacter {
  type: PieceType;
  name: string;
  roleTitle: string;
  catchphrase: string;
  movementRhyme: string;
  kidDescription: string;
  parentTip: string;
  pointValue: string;
  miniGameTitle: string;
  miniGameSubtitle: string;
  imagePath: string;
  accentHex: string;
  surfaceTint: string;
}

export interface WatchtowerGuard {
  r: number;
  c: number;
  type: 'rook' | 'bishop';
}

export interface MiniGameLevel {
  id: string;
  pieceType: PieceType;
  levelNumber: 1 | 2 | 3;
  title: string;
  goalText: string;
  parentPrompt: string;
  parMoves: number;
  boardSize: 6;
  start: Coord;
  stars: Coord[];
  goalSquare?: Coord; // e.g., Crown Row or Royal Throne
  reachTopRow?: boolean; // for Pip the Pawn promotion
  obstacles: Coord[]; // crates, mud puddles, hedges
  obstacleStyle: 'puddle' | 'crate' | 'boulder' | 'hedge';
  guards?: WatchtowerGuard[];
}

export interface MatchPiece {
  id: string;
  type: PieceType;
  color: PieceColor;
  hasMoved: boolean;
}

export type BoardGrid = (MatchPiece | null)[][];

export interface ProgressState {
  // key: levelId -> stars earned (1..3)
  levelStars: Record<string, number>;
  matchesPlayed: number;
  matchesWon: number;
  soundEnabled: boolean;
}
