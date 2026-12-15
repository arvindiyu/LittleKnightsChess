import { PieceColor, PieceType } from '../types/chess';

interface PieceTokenProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

export function PieceToken({ type, color, className = 'w-full h-full' }: PieceTokenProps) {
  const isWhite = color === 'white';
  const fillMain = isWhite ? '#FFFDF7' : '#2C3632';
  const fillShade = isWhite ? '#EAE0CC' : '#1B221F';
  const stroke = isWhite ? '#6E4726' : '#D9CDB8';
  const eyeFill = isWhite ? '#2C3632' : '#FFFDF7';
  const blushFill = isWhite ? '#F4A28C' : '#D9776C';
  const goldAccent = '#F59E0B';

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} drop-shadow-[0_2px_2px_rgba(28,36,32,0.22)] select-none pointer-events-none`}
      aria-hidden="true"
    >
      {/* Shared wooden base */}
      <ellipse cx="32" cy="55" rx="18" ry="4.5" fill={fillShade} stroke={stroke} strokeWidth="2" />

      {type === 'pawn' && (
        <g>
          {/* Tunic body */}
          <path
            d="M21 53 C21 41, 24 34, 32 34 C40 34, 43 41, 43 53 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Head */}
          <circle cx="32" cy="25" r="10.5" fill={fillMain} stroke={stroke} strokeWidth="2.2" />
          {/* Acorn cap */}
          <path
            d="M20.5 22 C21 13, 43 13, 43.5 22 Z"
            fill={isWhite ? '#9A6332' : '#7C4D25'}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M32 14 L34 9" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          {/* Friendly eyes + smile */}
          <circle cx="28.5" cy="26" r="1.4" fill={eyeFill} />
          <circle cx="35.5" cy="26" r="1.4" fill={eyeFill} />
          <circle cx="26" cy="28.5" r="1.6" fill={blushFill} opacity="0.65" />
          <circle cx="38" cy="28.5" r="1.6" fill={blushFill} opacity="0.65" />
          <path
            d="M29.5 29.5 Q32 32 34.5 29.5"
            fill="none"
            stroke={eyeFill}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {type === 'rook' && (
        <g>
          {/* Tower body */}
          <path
            d="M19 53 L21 24 L43 24 L45 53 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Castle battlements */}
          <path
            d="M17 24 L17 13 L23 13 L23 17 L29 17 L29 13 L35 13 L35 17 L41 17 L41 13 L47 13 L47 24 Z"
            fill={fillShade}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Castle door */}
          <path
            d="M28 53 L28 45 C28 42.5, 36 42.5, 36 45 L36 53 Z"
            fill={isWhite ? '#B07D4F' : '#52635C'}
            stroke={stroke}
            strokeWidth="1.6"
          />
          {/* Eyes + smile */}
          <circle cx="27.5" cy="31.5" r="1.5" fill={eyeFill} />
          <circle cx="36.5" cy="31.5" r="1.5" fill={eyeFill} />
          <circle cx="24.5" cy="34" r="1.7" fill={blushFill} opacity="0.65" />
          <circle cx="39.5" cy="34" r="1.7" fill={blushFill} opacity="0.65" />
          <path
            d="M29 35.5 Q32 38 35 35.5"
            fill="none"
            stroke={eyeFill}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      )}

      {type === 'bishop' && (
        <g>
          {/* Cloak body */}
          <path
            d="M20 53 C20 39, 25 32, 32 32 C39 32, 44 39, 44 53 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
          />
          {/* Miter pointed hat/head */}
          <path
            d="M22 29 C21 19, 28 13, 32 10 C36 13, 43 19, 42 29 C42 33, 22 33, 22 29 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Top bobble */}
          <circle cx="32" cy="9" r="3" fill={goldAccent} stroke={stroke} strokeWidth="1.6" />
          {/* Sash */}
          <path d="M26 19 L36 24" stroke={isWhite ? '#2D6A4F' : '#40916C'} strokeWidth="2.4" strokeLinecap="round" />
          {/* Friendly face */}
          <circle cx="28" cy="26.5" r="1.5" fill={eyeFill} />
          <circle cx="36" cy="26.5" r="1.5" fill={eyeFill} />
          <path
            d="M29.5 29.8 Q32 32 34.5 29.8"
            fill="none"
            stroke={eyeFill}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {type === 'knight' && (
        <g>
          {/* Pony neck & head */}
          <path
            d="M21 53 C21 43, 22 36, 25 31 C20 29, 17 26, 17 22 C17 17, 24 14, 30 12 L32 8 L36 12 C42 13, 47 20, 46 31 C45 40, 44 46, 44 53 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Mane */}
          <path
            d="M36 12 C43 16, 46 25, 44 37"
            fill="none"
            stroke={goldAccent}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Pony eye + smile */}
          <circle cx="27" cy="20" r="1.6" fill={eyeFill} />
          <circle cx="21" cy="24" r="1.2" fill={eyeFill} opacity="0.65" />
          <path
            d="M22 27.5 Q25.5 29.5 28 27"
            fill="none"
            stroke={eyeFill}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {type === 'queen' && (
        <g>
          {/* Royal gown */}
          <path
            d="M17 53 C18 40, 23 32, 32 32 C41 32, 46 40, 47 53 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
          />
          {/* Head */}
          <circle cx="32" cy="26" r="9.5" fill={fillMain} stroke={stroke} strokeWidth="2.2" />
          {/* 5-point royal crown */}
          <path
            d="M21 20 L19 11 L26 16 L32 8 L38 16 L45 11 L43 20 Z"
            fill={goldAccent}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="8" r="2" fill="#FFFDF7" stroke={stroke} strokeWidth="1.2" />
          {/* Eyes + blush + smile */}
          <circle cx="28.5" cy="25.5" r="1.4" fill={eyeFill} />
          <circle cx="35.5" cy="25.5" r="1.4" fill={eyeFill} />
          <circle cx="25.5" cy="28" r="1.7" fill={blushFill} opacity="0.7" />
          <circle cx="38.5" cy="28" r="1.7" fill={blushFill} opacity="0.7" />
          <path
            d="M29.5 29.5 Q32 32 34.5 29.5"
            fill="none"
            stroke={eyeFill}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {type === 'king' && (
        <g>
          {/* Royal cape & torso */}
          <path
            d="M18 53 C18 40, 23 32, 32 32 C41 32, 46 40, 46 53 Z"
            fill={fillMain}
            stroke={stroke}
            strokeWidth="2.2"
          />
          {/* Head */}
          <circle cx="32" cy="26.5" r="10" fill={fillMain} stroke={stroke} strokeWidth="2.2" />
          {/* King Crown + Cross */}
          <path
            d="M22 20 L22 12 L27 16 L32 10 L37 16 L42 12 L42 20 Z"
            fill={goldAccent}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M32 6 L32 11 M29.5 8.5 L34.5 8.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          {/* Friendly eyes + smile */}
          <circle cx="28.5" cy="26.5" r="1.5" fill={eyeFill} />
          <circle cx="35.5" cy="26.5" r="1.5" fill={eyeFill} />
          <circle cx="25.5" cy="29" r="1.7" fill={blushFill} opacity="0.7" />
          <circle cx="38.5" cy="29" r="1.7" fill={blushFill} opacity="0.7" />
          <path
            d="M29.5 30 Q32 32.5 34.5 30"
            fill="none"
            stroke={eyeFill}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
