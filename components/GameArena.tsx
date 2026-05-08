'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import GameBoard from './GameBoard';
import BettingPanel from './BettingPanel';
import Header from './Header';

export default function GameArena({ user }: { user: any }) {
  const [profile, setProfile] = useState<any>(null);
  const [currentGame, setCurrentGame] = useState<any>(null);
  const [multiplier, setMultiplier] = useState(1.0);
  const [gameStatus, setGameStatus] = useState<'pending' | 'live' | 'crashed'>('pending');
  const [userBet, setUserBet] = useState<any>(null);
  const [crashed, setCrashed] = useState(false);
  const gameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    fetchProfile();
  }, [user?.id]);

  useEffect(() => {
    const interval = setInterval(fetchProfile, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (gameStatus === 'live' && currentGame) {
      const crashPoint = currentGame.crash_multiplier;
      let elapsed = 0;

      gameTimerRef.current = setInterval(() => {
        elapsed += 20;
        const newMultiplier = 1 + (elapsed / 1000) * (crashPoint - 1) / 3;

        if (newMultiplier >= crashPoint) {
          setMultiplier(crashPoint);
          setGameStatus('crashed');
          setCrashed(true);
          if (gameTimerRef.current) clearInterval(gameTimerRef.current);

          handleGameCrash();
        } else {
          setMultiplier(parseFloat(newMultiplier.toFixed(4)));
        }
      }, 20);
    }

    return () => {
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
      }
    };
  }, [gameStatus, currentGame]);

  const fetchProfile = async () => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (data) setProfile(data);
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const startNewGame = async () => {
    try {
      setCrashed(false);
      setMultiplier(1.0);
      setGameStatus('live');

      // Generate random crash point between 1.05x and 100x
      const crashPoint = 1.05 + Math.random() * (100 - 1.05);

      const { data } = await supabase
        .from('games')
        .insert({
          crash_multiplier: crashPoint,
          status: 'live',
        })
        .select()
        .single();

      if (data) {
        setCurrentGame(data);
        startTimeRef.current = Date.now();
      }
    } catch (err) {
      console.error('Error starting game:', err);
    }
  };

  const handleGameCrash = async () => {
    try {
      if (!userBet) return;

      const { data: bets } = await supabase
        .from('bets')
        .select('*')
        .eq('game_id', currentGame.id)
        .eq('status', 'pending');

      if (bets) {
        for (const bet of bets) {
          if (!bet.cashout_multiplier) {
            await supabase
              .from('bets')
              .update({ status: 'lost', cashout_multiplier: currentGame.crash_multiplier })
              .eq('id', bet.id);
          }
        }
      }

      await supabase
        .from('games')
        .update({ status: 'crashed' })
        .eq('id', currentGame.id);
    } catch (err) {
      console.error('Error handling crash:', err);
    }
  };

  const placeBet = async (amount: number) => {
    try {
      if (!profile || amount > profile.balance) return;

      const { data: bet } = await supabase
        .from('bets')
        .insert({
          user_id: user.id,
          game_id: currentGame.id,
          bet_amount: amount,
          status: 'pending',
        })
        .select()
        .single();

      if (bet) {
        setUserBet(bet);

        await supabase
          .from('profiles')
          .update({
            balance: profile.balance - amount,
            total_wagered: (profile.total_wagered || 0) + amount,
          })
          .eq('id', user.id);

        setProfile({
          ...profile,
          balance: profile.balance - amount,
        });
      }
    } catch (err) {
      console.error('Error placing bet:', err);
    }
  };

  const cashOut = async () => {
    try {
      if (!userBet) return;

      const winnings = userBet.bet_amount * multiplier;

      await supabase
        .from('bets')
        .update({
          status: 'won',
          cashout_multiplier: multiplier,
        })
        .eq('id', userBet.id);

      await supabase
        .from('profiles')
        .update({
          balance: profile.balance + winnings,
          total_won: (profile.total_won || 0) + winnings,
        })
        .eq('id', user.id);

      setProfile({
        ...profile,
        balance: profile.balance + winnings,
      });

      setUserBet(null);
    } catch (err) {
      console.error('Error cashing out:', err);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] to-[#0f1535]">
      <Header profile={profile} onSignOut={handleSignOut} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <GameBoard
              multiplier={multiplier}
              gameStatus={gameStatus}
              crashed={crashed}
              currentGame={currentGame}
              onStartGame={startNewGame}
            />
          </div>

          <div>
            <BettingPanel
              profile={profile}
              userBet={userBet}
              multiplier={multiplier}
              gameStatus={gameStatus}
              crashed={crashed}
              onPlaceBet={placeBet}
              onCashOut={cashOut}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
