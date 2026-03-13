-- Players
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz default now()
);

alter table players enable row level security;
create policy "Users can view their own profile" on players for select using (auth.uid() = user_id);
create policy "Users can insert their own profile" on players for insert with check (auth.uid() = user_id);
create policy "Users can update their own profile" on players for update using (auth.uid() = user_id);

-- Skill profiles (one per player per game)
create table if not exists skill_profiles (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade,
  game_name text not null,
  games_played int default 0,
  wins int default 0,
  losses int default 0,
  draws int default 0,
  skill_score int default 50,
  playstyle_tag text,
  last_played timestamptz,
  unique(player_id, game_name)
);

alter table skill_profiles enable row level security;
create policy "Users can view their own skill profiles" on skill_profiles for select
  using (player_id in (select id from players where user_id = auth.uid()));
create policy "Users can insert skill profiles" on skill_profiles for insert
  with check (player_id in (select id from players where user_id = auth.uid()));
create policy "Users can update skill profiles" on skill_profiles for update
  using (player_id in (select id from players where user_id = auth.uid()));

-- Game sessions
create table if not exists game_sessions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade,
  game_name text not null,
  ai_role text,
  difficulty text,
  outcome text,
  move_count int,
  duration_seconds int,
  ai_analysis text,
  created_at timestamptz default now()
);

alter table game_sessions enable row level security;
create policy "Users can view their own sessions" on game_sessions for select
  using (player_id in (select id from players where user_id = auth.uid()));
create policy "Users can insert sessions" on game_sessions for insert
  with check (player_id in (select id from players where user_id = auth.uid()));

-- Move history
create table if not exists moves (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references game_sessions(id) on delete cascade,
  move_number int not null,
  player_move text,
  ai_move text,
  ai_reaction text,
  time_taken_ms int
);

alter table moves enable row level security;
create policy "Users can view their own moves" on moves for select
  using (session_id in (
    select id from game_sessions where player_id in (
      select id from players where user_id = auth.uid()
    )
  ));
create policy "Users can insert moves" on moves for insert
  with check (session_id in (
    select id from game_sessions where player_id in (
      select id from players where user_id = auth.uid()
    )
  ));

-- Indexes
create index if not exists idx_skill_profiles_player_game on skill_profiles(player_id, game_name);
create index if not exists idx_game_sessions_player on game_sessions(player_id);
create index if not exists idx_game_sessions_created on game_sessions(created_at desc);
create index if not exists idx_moves_session on moves(session_id);
