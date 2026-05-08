'use client';

import { useState, useEffect } from 'react';

interface BettingPanelProps {
  profile: any;
  userBet: any;
  multiplier: number;
  gameStatus: 'pending' | 'live' | 'crashed';
  crashed: boolean;
  onPlaceBet: (amount: number) => void;
  onCashOut: () => void;
}

export default function BettingPanel({
  profile,
  userBet,
  multiplier,
  gameStatus,
  crashed,
  onPlaceBet,
  onCashOut,
}: BettingPanelProps) {
  const [betAmount, setBetAmount] = useState('');
  const [isAutoPlay, setIsAutoPlay] = useState(false);

  const balance = profile?.balance || 0;
  const potentialWin = userBet ? (userBet.bet_amount * multiplier).toFixed(2) : '0.00';
  const profit = userBet
    ? (userBet.bet_amount * (multiplier - 1)).toFixed(2)
    : '0.00';

  const handlePlaceBet = () => {
    const amount = parseFloat(betAmount);
    if (amount > 0 && amount <= balance) {
      onPlaceBet(amount);
      setBetAmount('');
    }
  };

  const setBetQuick = (amount: number) => {
    setBetAmount(amount.toFixed(2));
  };

  const handleMaxBet = () => {
    setBetAmount(balance.toFixed(2));
  };

  return (
    <div className="space-y-4">
      {/* Balance Card */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
        <p className="text-gray-400 text-sm mb-2">BALANCE</p>
        <p className="text-3xl font-bold text-[#ff6b35]">${balance.toFixed(2)}</p>
        <p className="text-gray-500 text-xs mt-2">
          {profile?.username || 'Player'}
        </p>
      </div>

      {/* Current Bet Status */}
      {userBet && (
        <div className="backdrop-blur-xl bg-white/5 border border-[#ff6b35]/30 rounded-2xl p-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-400">Bet Amount</span>
              <span className="text-white font-semibold">
                ${userBet.bet_amount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Current Multiplier</span>
              <span className="text-[#ff6b35] font-semibold">
                {multiplier.toFixed(2)}x
              </span>
            </div>
            <div className="border-t border-white/10 pt-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Potential Win</span>
                <span
                  className={`font-bold ${
                    crashed ? 'text-red-400 line-through' : 'text-[#10b981]'
                  }`}
                >
                  ${potentialWin}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Profit</span>
                <span
                  className={`${
                    crashed ? 'text-red-400' : 'text-[#10b981]'
                  }`}
                >
                  ${profit}
                </span>
              </div>
            </div>
          </div>

          {gameStatus === 'live' && !crashed && (
            <button
              onClick={onCashOut}
              className="w-full mt-4 py-3 bg-[#10b981] hover:bg-green-600 text-white font-bold rounded-lg transition transform hover:scale-105 active:scale-95"
            >
              CASH OUT NOW
            </button>
          )}

          {crashed && (
            <div className="w-full mt-4 py-3 bg-red-500/20 text-red-200 font-bold rounded-lg text-center">
              {userBet.cashout_multiplier
                ? userBet.cashout_multiplier >= multiplier
                  ? 'LOST'
                  : 'WON'
                : 'LOST'}
            </div>
          )}
        </div>
      )}

      {/* Bet Controls */}
      {gameStatus === 'pending' && !userBet && (
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
          <p className="text-gray-400 text-sm mb-4">BET AMOUNT</p>

          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#ff6b35] focus:ring-1 focus:ring-[#ff6b35] transition mb-4 text-lg font-semibold"
          />

          <div className="grid grid-cols-2 gap-2 mb-4">
            {[10, 25, 50, 100].map((amount) => (
              <button
                key={amount}
                onClick={() => setBetQuick(amount)}
                disabled={amount > balance}
                className="py-2 px-3 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed border border-white/20 rounded-lg text-white text-sm font-semibold transition"
              >
                ${amount}
              </button>
            ))}
          </div>

          <button
            onClick={handleMaxBet}
            className="w-full py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/20 rounded-lg text-gray-300 text-sm font-semibold transition mb-4"
          >
            MAX: ${balance.toFixed(2)}
          </button>

          <button
            onClick={handlePlaceBet}
            disabled={!betAmount || parseFloat(betAmount) <= 0}
            className="w-full py-3 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
          >
            PLACE BET
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 text-sm">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">Total Wagered</span>
            <span className="text-white">
              ${(profile?.total_wagered || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Total Won</span>
            <span className="text-[#10b981]">
              ${(profile?.total_won || 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
