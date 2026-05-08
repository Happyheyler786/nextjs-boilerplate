'use client';

interface GameBoardProps {
  multiplier: number;
  gameStatus: 'pending' | 'live' | 'crashed';
  crashed: boolean;
  currentGame: any;
  onStartGame: () => void;
}

export default function GameBoard({
  multiplier,
  gameStatus,
  crashed,
  currentGame,
  onStartGame,
}: GameBoardProps) {
  const displayMultiplier = multiplier.toFixed(2);
  const statusText =
    gameStatus === 'crashed'
      ? 'CRASHED'
      : gameStatus === 'live'
      ? 'LIVE'
      : 'NEXT ROUND';

  return (
    <div className="relative overflow-hidden rounded-2xl backdrop-blur-xl bg-white/5 border border-white/10 p-8 h-96">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(0deg, transparent 24%, rgba(255, 107, 53, 0.05) 25%, rgba(255, 107, 53, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 107, 53, 0.05) 75%, rgba(255, 107, 53, 0.05) 76%, transparent 77%, transparent),
                             linear-gradient(90deg, transparent 24%, rgba(255, 107, 53, 0.05) 25%, rgba(255, 107, 53, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 107, 53, 0.05) 75%, rgba(255, 107, 53, 0.05) 76%, transparent 77%, transparent)`,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      <div className="relative z-10 h-full flex flex-col items-center justify-center">
        <div className="text-center mb-8">
          <p className="text-gray-400 text-sm font-semibold tracking-widest uppercase mb-4">
            {statusText}
          </p>
          <div className="relative inline-block">
            <div
              className={`text-7xl font-bold font-mono tracking-tighter transition-all duration-100 ${
                crashed
                  ? 'text-red-500 animate-pulse'
                  : gameStatus === 'live'
                  ? 'text-[#ff6b35]'
                  : 'text-gray-500'
              }`}
              style={{
                textShadow:
                  gameStatus === 'live'
                    ? '0 0 30px rgba(255, 107, 53, 0.6)'
                    : crashed
                    ? '0 0 30px rgba(239, 68, 68, 0.6)'
                    : 'none',
              }}
            >
              {displayMultiplier}x
            </div>
            {gameStatus === 'live' && (
              <div className="absolute inset-0 animate-pulse opacity-50">
                <div className="text-7xl font-bold font-mono tracking-tighter text-[#ff6b35]">
                  {displayMultiplier}x
                </div>
              </div>
            )}
          </div>
        </div>

        {gameStatus === 'pending' && (
          <button
            onClick={onStartGame}
            className="px-8 py-3 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-bold rounded-lg transition transform hover:scale-105 active:scale-95"
          >
            START GAME
          </button>
        )}

        {crashed && (
          <div className="text-red-400 text-lg font-semibold mt-4">
            Crashed at {currentGame?.crash_multiplier.toFixed(2)}x
          </div>
        )}
      </div>

      {/* Crash line animation */}
      {gameStatus === 'live' && (
        <div
          className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#ff6b35] to-transparent"
          style={{
            animation: 'slideRight 3s ease-in infinite',
            opacity: 0.6,
          }}
        />
      )}

      <style jsx>{`
        @keyframes slideRight {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
