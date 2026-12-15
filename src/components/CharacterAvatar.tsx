import { useState } from 'react';
import { ChessCharacter } from '../types/chess';
import { PieceToken } from './PieceToken';

interface CharacterAvatarProps {
  character: ChessCharacter;
  sizeClass?: string;
  roundedClass?: string;
}

export function CharacterAvatar({
  character,
  sizeClass = 'w-16 h-16',
  roundedClass = 'rounded-2xl',
}: CharacterAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`${sizeClass} ${roundedClass} flex items-center justify-center shrink-0 border border-stone-200`}
        style={{ backgroundColor: character.surfaceTint }}
        aria-label={character.name}
      >
        <div className="w-3/4 h-3/4">
          <PieceToken type={character.type} color="white" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} ${roundedClass} overflow-hidden shrink-0 bg-[#F2EDE0] border border-stone-200/80`}
    >
      <img
        src={character.imagePath}
        alt={character.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
