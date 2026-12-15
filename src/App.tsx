import { useEffect, useState } from 'react';
import { Award, BookOpen, Gamepad2, Swords, Volume2, VolumeX } from 'lucide-react';
import { HomeHubView } from './components/HomeHubView';
import { MeetPiecesView } from './components/MeetPiecesView';
import { MiniGameView } from './components/MiniGameView';
import { PlayTogetherView } from './components/PlayTogetherView';
import { StickerBookView } from './components/StickerBookView';
import { PieceType, ProgressState } from './types/chess';
import { soundFX } from './utils/sound';

type AppTab = 'games' | 'pieces' | 'play' | 'stickers';

const STORAGE_KEY = 'little-knights-chess-progress-v1';

const DEFAULT_PROGRESS: ProgressState = {
  levelStars: {},
  matchesPlayed: 0,
  matchesWon: 0,
  soundEnabled: true,
};

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      levelStars: parsed.levelStars ?? {},
      matchesPlayed: parsed.matchesPlayed ?? 0,
      matchesWon: parsed.matchesWon ?? 0,
      soundEnabled: parsed.soundEnabled ?? true,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [activeTab, setActiveTab] = useState<AppTab>('games');
  const [activeMiniGame, setActiveMiniGame] = useState<{
    piece: PieceType;
    levelIdx: number;
  } | null>(null);

  useEffect(() => {
    soundFX.enabled = progress.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  const handleEarnStars = (levelId: string, stars: number) => {
    setProgress((prev) => ({
      ...prev,
      levelStars: {
        ...prev.levelStars,
        [levelId]: Math.max(prev.levelStars[levelId] || 0, stars),
      },
    }));
  };

  const handleMatchFinished = (wonByWhite: boolean) => {
    setProgress((prev) => ({
      ...prev,
      matchesPlayed: prev.matchesPlayed + 1,
      matchesWon: prev.matchesWon + (wonByWhite ? 1 : 0),
    }));
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      soundEnabled: prev.soundEnabled,
    }));
  };

  const toggleSound = () => {
    setProgress((prev) => {
      const nextEnabled = !prev.soundEnabled;
      soundFX.enabled = nextEnabled;
      if (nextEnabled) soundFX.playTap();
      return { ...prev, soundEnabled: nextEnabled };
    });
  };

  const openMiniGame = (piece: PieceType, levelIdx = 0) => {
    setActiveTab('games');
    setActiveMiniGame({ piece, levelIdx });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchTab = (tab: AppTab) => {
    soundFX.playTap();
    setActiveTab(tab);
    setActiveMiniGame(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1C2420] flex flex-col">
      {/* Clean 3-Zone Top Navigation Header */}
      <header className="bg-[#FAF8F3] border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <button
            type="button"
            onClick={() => switchTab('games')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1C2420] whitespace-nowrap shrink-0 text-left"
          >
            Little Knights
          </button>

          {/* Zone 2: 4 concise single-line nav links on desktop */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => switchTab('games')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'games'
                  ? 'text-[#1C2420] font-semibold underline decoration-[#2D6A4F] decoration-2 underline-offset-4'
                  : 'hover:text-[#1C2420]'
              }`}
            >
              Mini-Games
            </button>
            <button
              type="button"
              onClick={() => switchTab('pieces')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'pieces'
                  ? 'text-[#1C2420] font-semibold underline decoration-[#2D6A4F] decoration-2 underline-offset-4'
                  : 'hover:text-[#1C2420]'
              }`}
            >
              Characters
            </button>
            <button
              type="button"
              onClick={() => switchTab('play')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'play'
                  ? 'text-[#1C2420] font-semibold underline decoration-[#2D6A4F] decoration-2 underline-offset-4'
                  : 'hover:text-[#1C2420]'
              }`}
            >
              Play Match
            </button>
            <button
              type="button"
              onClick={() => switchTab('stickers')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'stickers'
                  ? 'text-[#1C2420] font-semibold underline decoration-[#2D6A4F] decoration-2 underline-offset-4'
                  : 'hover:text-[#1C2420]'
              }`}
            >
              Stickers
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={progress.soundEnabled ? 'Mute sounds' : 'Enable sounds'}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#2D6A4F]" />
              ) : (
                <VolumeX className="w-4 h-4 text-stone-400" />
              )}
              <span>{progress.soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'games' && activeMiniGame && (
          <MiniGameView
            pieceType={activeMiniGame.piece}
            initialLevelIndex={activeMiniGame.levelIdx}
            levelStars={progress.levelStars}
            onEarnStars={handleEarnStars}
            onBack={() => setActiveMiniGame(null)}
            onSelectPiece={(p) => openMiniGame(p, 0)}
          />
        )}

        {activeTab === 'games' && !activeMiniGame && (
          <HomeHubView
            progress={progress}
            onSelectMiniGame={openMiniGame}
            onGoPlayMatch={() => switchTab('play')}
          />
        )}

        {activeTab === 'pieces' && (
          <MeetPiecesView onPlayMiniGame={(piece) => openMiniGame(piece, 0)} />
        )}

        {activeTab === 'play' && (
          <PlayTogetherView onMatchFinished={handleMatchFinished} />
        )}

        {activeTab === 'stickers' && (
          <StickerBookView
            progress={progress}
            onPlayPiece={openMiniGame}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb Navigation Bar (10% viewport height cap respected) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-t border-stone-200"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 items-center h-16">
          <button
            type="button"
            onClick={() => switchTab('games')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'games' ? 'text-[#2D6A4F] font-semibold' : 'text-stone-500'
            }`}
          >
            <Gamepad2 className="w-5 h-5" />
            <span className="text-[11px] leading-none">Mini-Games</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('pieces')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'pieces' ? 'text-[#2D6A4F] font-semibold' : 'text-stone-500'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[11px] leading-none">Characters</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('play')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'play' ? 'text-[#2D6A4F] font-semibold' : 'text-stone-500'
            }`}
          >
            <Swords className="w-5 h-5" />
            <span className="text-[11px] leading-none">Play Match</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('stickers')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'stickers' ? 'text-[#2D6A4F] font-semibold' : 'text-stone-500'
            }`}
          >
            <Award className="w-5 h-5" />
            <span className="text-[11px] leading-none">Stickers</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
