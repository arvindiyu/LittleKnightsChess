import { ChessCharacter, PieceType } from '../types/chess';

export const CHESS_CHARACTERS: ChessCharacter[] = [
  {
    type: 'pawn',
    name: 'Pip the Pawn',
    roleTitle: 'Little Scout',
    catchphrase: 'One step forward, snip diagonal!',
    movementRhyme: 'Walk straight ahead one step at a time, and snip berries diagonally!',
    kidDescription:
      'Pip is brave and small. He marches straight forward one square (or two on his very first hop!), and only captures diagonally forward. Reach the far side to transform!',
    parentTip:
      'Point out the difference between walking straight and capturing sideways-diagonal. Ask: "If a mud puddle blocks straight ahead, how can Pip go around it?"',
    pointValue: '1 Point',
    miniGameTitle: 'Berry Harvest March',
    miniGameSubtitle: 'March forward & snip berries diagonally',
    imagePath: '/src/assets/images/char_pawn_pip_1797308421694.jpg',
    accentHex: '#2D6A4F',
    surfaceTint: '#ECFDF5',
  },
  {
    type: 'rook',
    name: 'Barnaby the Rook',
    roleTitle: 'Castle Train',
    catchphrase: 'All aboard the straight-line express!',
    movementRhyme: 'Zoom forward, backward, left, or right as far as the track is clear!',
    kidDescription:
      'Barnaby is a sturdy castle tower on rails. He slides straight up, down, left, or right across the whole board, stopping only before walls or friends.',
    parentTip:
      'Have your child trace a straight "+" shape with their finger from Barnaby before tapping. Remind them Rooks never turn corners mid-move.',
    pointValue: '5 Points',
    miniGameTitle: 'Castle Express',
    miniGameSubtitle: 'Zoom straight along clear tracks',
    imagePath: '/src/assets/images/char_rook_barnaby_1797308422872.jpg',
    accentHex: '#B45309',
    surfaceTint: '#FFFBEB',
  },
  {
    type: 'bishop',
    name: 'Cleo the Bishop',
    roleTitle: 'Diagonal Explorer',
    catchphrase: 'Stay on your color road!',
    movementRhyme: 'Glide diagonally across corners and never change your square color!',
    kidDescription:
      'Cleo follows secret diagonal trails across the board. Look at the square under her paws—she stays on that exact same color for the whole game!',
    parentTip:
      'Ask your child what color square Cleo is standing on before moving. Notice together how every diagonal step lands on the same color!',
    pointValue: '3 Points',
    miniGameTitle: 'Color-Path Gems',
    miniGameSubtitle: 'Slide diagonally on one square color',
    imagePath: '/src/assets/images/char_bishop_cleo_1797308422716.jpg',
    accentHex: '#0F766E',
    surfaceTint: '#F0FDFA',
  },
  {
    type: 'knight',
    name: 'Bramble the Knight',
    roleTitle: 'Fence Jumper',
    catchphrase: 'One, two, turn — hop!',
    movementRhyme: 'Jump over fences in an L-shape: two squares one way, then one square to the side!',
    kidDescription:
      'Bramble is the bouncy rocking-horse pony with a superpower: he is the ONLY piece in chess who can leap right over walls, hedges, and other pieces!',
    parentTip:
      'Count out loud together: "One, two, turn!" while pointing to each square of the L-shape. Notice Bramble always switches square colors when he lands!',
    pointValue: '3 Points',
    miniGameTitle: 'Fence Jumper',
    miniGameSubtitle: 'Leap over hedges in an L-shape',
    imagePath: '/src/assets/images/char_knight_bramble_1797308422153.jpg',
    accentHex: '#D97706',
    surfaceTint: '#FEF3C7',
  },
  {
    type: 'queen',
    name: 'Queen Aria',
    roleTitle: 'Royal Starlight',
    catchphrase: 'Straight or diagonal — my crown shines everywhere!',
    movementRhyme: 'Combine the Rook and Bishop: zoom straight OR glide diagonally!',
    kidDescription:
      'Queen Aria is the strongest helper on the board. She can slide straight like Barnaby OR diagonally like Cleo, as far as her path is open.',
    parentTip:
      'Because Aria is worth 9 points, teach your child to keep her safe! Toggle "Watchtower Lines" on to practice spotting where guards are looking.',
    pointValue: '9 Points',
    miniGameTitle: 'Starlight Rescue',
    miniGameSubtitle: 'Use straight + diagonal powers safely',
    imagePath: '/src/assets/images/char_queen_aria_1797308423212.jpg',
    accentHex: '#7C3AED',
    surfaceTint: '#F5F3FF',
  },
  {
    type: 'king',
    name: 'King Leo',
    roleTitle: 'Gentle Leader',
    catchphrase: 'One calm step, and always stay safe!',
    movementRhyme: 'Step one square in any direction, but never step into danger!',
    kidDescription:
      'King Leo takes one steady step any way he likes—straight or diagonal. The most important rule in chess: King Leo can NEVER step onto a guarded square!',
    parentTip:
      'Walk through each adjacent square together and ask: "Can the watchtower see this square?" This builds the core instinct for Check and Checkmate.',
    pointValue: 'The Crown',
    miniGameTitle: 'Safe Crown Walk',
    miniGameSubtitle: 'Step safely one square at a time',
    imagePath: '/src/assets/images/char_king_leo_1797308422441.jpg',
    accentHex: '#BE123C',
    surfaceTint: '#FFF1F2',
  },
];

export const CHARACTER_BY_TYPE: Record<PieceType, ChessCharacter> = CHESS_CHARACTERS.reduce(
  (acc, char) => {
    acc[char.type] = char;
    return acc;
  },
  {} as Record<PieceType, ChessCharacter>
);
