'use client';

import { useState, useEffect } from 'react';
import GameArena from '@/components/GameArena';
import AuthPage from '@/components/AuthPage';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0e27] to-[#0f1535]">
        <div className="text-center">
          <div className="animate-pulse text-3xl font-bold text-[#ff6b35] mb-4">
            CRASHGAME
          </div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return user ? <GameArena user={user} /> : <AuthPage />;
}
