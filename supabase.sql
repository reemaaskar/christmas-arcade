-- Friends leaderboard for the Reema x Tahir Christmas Arcade.
-- Paste this into the Supabase SQL editor (Project > SQL Editor > New query) and press Run.

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  game text not null check (game in ('sleigh-dash','reindeer-run','penguin-crossing','tinsel-turbo')),
  difficulty text not null check (difficulty in ('easy','normal','hard')),
  name text not null check (char_length(name) between 1 and 16),
  score integer not null check (score between 0 and 5000000),
  created_at timestamptz not null default now()
);

create index if not exists scores_board on public.scores (game, difficulty, score desc);

-- Anyone with the site can read the board and add a score, but nobody can edit or delete scores.
alter table public.scores enable row level security;

drop policy if exists "read scores" on public.scores;
create policy "read scores" on public.scores for select to anon using (true);

drop policy if exists "add scores" on public.scores;
create policy "add scores" on public.scores for insert to anon with check (true);
