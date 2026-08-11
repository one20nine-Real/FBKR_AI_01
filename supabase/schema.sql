create table if not exists public.menu_likes (
  menu_name text primary key,
  like_count integer not null default 0 check (like_count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.menu_likes enable row level security;

drop policy if exists "Anyone can read menu likes" on public.menu_likes;
create policy "Anyone can read menu likes"
  on public.menu_likes for select
  to anon, authenticated
  using (true);

create or replace function public.increment_menu_like(p_menu_name text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare next_count integer;
begin
  insert into public.menu_likes (menu_name, like_count)
  values (p_menu_name, 1)
  on conflict (menu_name)
  do update set like_count = menu_likes.like_count + 1, updated_at = now()
  returning like_count into next_count;
  return next_count;
end;
$$;

revoke all on function public.increment_menu_like(text) from public;
grant execute on function public.increment_menu_like(text) to anon, authenticated;
