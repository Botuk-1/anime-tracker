-- Create user profiles table (linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create anime_watchlist table
CREATE TABLE IF NOT EXISTS anime_watchlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mal_id INTEGER UNIQUE NOT NULL,
  title TEXT NOT NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'plan_to_watch' CHECK (status IN ('plan_to_watch', 'watching', 'completed', 'on_hold', 'dropped')),
  score INTEGER CHECK (score IS NULL OR (score >= 1 AND score <= 10)),
  episodes_watched INTEGER NOT NULL DEFAULT 0,
  total_episodes INTEGER,
  type TEXT DEFAULT 'TV' CHECK (type IN ('TV', 'Movie', 'OVA', 'ONA', 'Special', 'Music')),
  season TEXT,
  year INTEGER,
  genres TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view profiles" 
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

-- Enable RLS on anime_watchlist
ALTER TABLE anime_watchlist ENABLE ROW LEVEL SECURITY;

-- Everyone can view all entries
CREATE POLICY "Anyone can view" 
  ON anime_watchlist FOR SELECT 
  USING (true);

-- Users can insert their own entries
CREATE POLICY "Users can insert own" 
  ON anime_watchlist FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own entries
CREATE POLICY "Users can update own" 
  ON anime_watchlist FOR UPDATE 
  USING (auth.uid() = user_id);

-- Users can delete their own entries
CREATE POLICY "Users can delete own" 
  ON anime_watchlist FOR DELETE 
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_anime_watchlist_user_id ON anime_watchlist(user_id);
CREATE INDEX idx_anime_watchlist_status ON anime_watchlist(status);
CREATE INDEX idx_profiles_username ON profiles(username);
