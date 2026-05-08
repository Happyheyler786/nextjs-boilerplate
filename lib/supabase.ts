import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

type TablesSchema = {
  profiles: {
    id: string;
    username: string;
    balance: number;
    total_wagered: number;
    total_won: number;
    created_at: string;
  };
  games: {
    id: string;
    crash_multiplier: number;
    status: 'pending' | 'live' | 'crashed';
    created_at: string;
  };
  bets: {
    id: string;
    user_id: string;
    game_id: string;
    bet_amount: number;
    cashout_multiplier: number | null;
    status: 'pending' | 'won' | 'lost';
    created_at: string;
  };
};

export type Tables<T extends keyof TablesSchema> = TablesSchema[T];
