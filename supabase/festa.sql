-- =====================================================================
-- Organização da festa (convidados, tarefas, fornecedores, cardápio...).
-- Rode UMA vez no Supabase: SQL Editor -> New query -> cole -> Run.
-- Pode rodar de novo sem problema (não apaga nada).
-- Fica separado do planejamento do casamento: cada site tem a sua tabela.
-- =====================================================================
create table if not exists public.festas (
  dono uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);
alter table public.festas enable row level security;
drop policy if exists "dono da festa" on public.festas;
create policy "dono da festa" on public.festas
  for all to authenticated
  using (dono = auth.uid()) with check (dono = auth.uid());
grant select, insert, update, delete on public.festas to authenticated;
