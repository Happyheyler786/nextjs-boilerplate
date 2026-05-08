/*
  # Create Crash Game Schema

  1. New Tables
    - `profiles` - User profiles with balance
      - `id` (uuid, primary key, references auth.users)
      - `username` (text, unique)
      - `balance` (numeric, default 100)
      - `created_at` (timestamp)
    - `games` - Individual crash game rounds
      - `id` (uuid, primary key)
      - `crash_multiplier` (numeric, the multiplier where game crashes)
      - `status` ('live', 'crashed', 'pending')
      - `created_at` (timestamp)
    - `bets` - User bets on games
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `game_id` (uuid, references games)
      - `bet_amount` (numeric)
      - `cashout_multiplier` (numeric, null until cashed out)
      - `status` ('pending', 'won', 'lost')
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Users can only read/update their own profile
    - Users can only read their own bets
    - Games are readable by all authenticated users
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  balance numeric NOT NULL DEFAULT 100,
  total_wagered numeric DEFAULT 0,
  total_won numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  crash_multiplier numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'live', 'crashed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view games"
  ON games FOR SELECT
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  bet_amount numeric NOT NULL,
  cashout_multiplier numeric,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'won', 'lost')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bets"
  ON bets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bets"
  ON bets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bets"
  ON bets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS bets_user_id_idx ON bets(user_id);
CREATE INDEX IF NOT EXISTS bets_game_id_idx ON bets(game_id);
CREATE INDEX IF NOT EXISTS games_created_at_idx ON games(created_at DESC);