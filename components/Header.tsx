'use client';

interface HeaderProps {
  profile: any;
  onSignOut: () => void;
}

export default function Header({ profile, onSignOut }: HeaderProps) {
  return (
    <header className="backdrop-blur-xl bg-white/5 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff6b35] to-[#e55a2b] flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <h1 className="text-2xl font-bold text-[#ff6b35]">CRASHGAME</h1>
        </div>

        <div className="flex items-center gap-4">
          {profile && (
            <>
              <div className="text-right">
                <p className="text-sm text-gray-400">{profile.username}</p>
                <p className="text-lg font-bold text-white">
                  ${profile.balance.toFixed(2)}
                </p>
              </div>
              <button
                onClick={onSignOut}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm font-semibold transition"
              >
                Sign Out
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
