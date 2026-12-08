-- Execute no SQL Editor do Supabase APÓS fazer backup.
-- Este ajuste mantém as tabelas e os registros existentes.
-- Garante privilégios para usuários autenticados; RLS continua ativo.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- RLS por usuário em todas as tabelas do sistema.
do $$
declare t text;
begin
  foreach t in array array[
    'ingredientes','unidades_estoque','embalagens','utensilios',
    'receitas','receita_ingredientes','producoes','producao_consumos','movimentacoes'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Acesso proprio" on public.%I', t);
    execute format(
      'create policy "Acesso proprio" on public.%I for all to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()))',
      t
    );
  end loop;
end $$;

-- O campo custo_total é opcional e permite registrar quanto foi pago pela embalagem/pote.
alter table public.unidades_estoque
  add column if not exists custo_total numeric(12,2) check (custo_total is null or custo_total >= 0);

-- A aplicação verifica nomes repetidos antes de inserir.
-- Não criamos índice único aqui porque já podem existir nomes duplicados
-- cadastrados anteriormente; isso evita bloquear a atualização do banco.

-- Atualização automática do campo updated_at.
create or replace function public.atualizar_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['ingredientes','unidades_estoque','embalagens','utensilios','receitas'] loop
    execute format('drop trigger if exists trg_updated_at on public.%I', t);
    execute format('create trigger trg_updated_at before update on public.%I for each row execute function public.atualizar_updated_at()', t);
  end loop;
end $$;
