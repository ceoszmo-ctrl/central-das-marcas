-- Painel das marcas: cole tudo isto no Supabase em SQL Editor > New query e clique em Run.
-- Na última linha, troque SEU-EMAIL-AQUI pelo e-mail que vai usar para entrar no painel.

create table if not exists public.equipe (
  email text primary key
);

create table if not exists public.itens (
  id uuid primary key default gen_random_uuid(),
  colecao text not null check (colecao in ('tarefas','projetos','vendas','envios','produtos','fornecedores','perdas','cupons','contas','ajustes','financeiro','metricas','decisoes','clientes','caixa')),
  marca text not null check (marca in ('merakis','zinara','overmove')),
  dados jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists itens_colecao_idx on public.itens (colecao, marca);

alter table public.equipe enable row level security;
alter table public.itens enable row level security;

-- Quem está na tabela equipe é da equipe
create or replace function public.e_da_equipe() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.equipe where lower(email) = lower(auth.jwt() ->> 'email'))
$$;

drop policy if exists "equipe ve equipe" on public.equipe;
create policy "equipe ve equipe" on public.equipe for select to authenticated using (public.e_da_equipe());

-- A equipe lê e altera tudo
drop policy if exists "equipe faz tudo" on public.itens;
create policy "equipe faz tudo" on public.itens for all to authenticated
  using (public.e_da_equipe()) with check (public.e_da_equipe());

-- O cliente (sem login) só consegue CRIAR o próprio cadastro. Não lê nada.
drop policy if exists "cliente se cadastra" on public.itens;
create policy "cliente se cadastra" on public.itens for insert to anon
  with check (colecao = 'clientes' and (dados ->> 'viaLink') = 'true' and length(dados::text) < 8000);

-- Se a tabela já existia de uma versão anterior, libera as coleções novas (envios e produtos)
alter table public.itens drop constraint if exists itens_colecao_check;
alter table public.itens add constraint itens_colecao_check
  check (colecao in ('tarefas','projetos','vendas','envios','produtos','fornecedores','perdas','cupons','contas','ajustes','financeiro','metricas','decisoes','clientes','caixa'));

-- Acompanhamento do pedido pelo cliente (link com código secreto).
-- Devolve só o essencial: etapa, datas, itens e entrega. Nada de valores, telefone ou endereço.
create or replace function public.acompanhar(t text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p public.itens; e public.itens; c public.itens;
begin
  if t is null or length(t) < 16 then return null; end if;
  select * into p from public.itens where colecao = 'vendas' and dados ->> 'token' = t limit 1;
  if not found then return null; end if;
  select * into e from public.itens where colecao = 'envios' and dados ->> 'venda' = p.id::text
    order by atualizado_em desc limit 1;
  select * into c from public.itens where colecao = 'clientes' and id::text = p.dados ->> 'cliente' limit 1;
  return jsonb_build_object(
    'pedido', jsonb_build_object(
      'numero', p.dados ->> 'numero',
      'marca', p.marca,
      'etapa', p.dados ->> 'etapa',
      'historico', coalesce(p.dados -> 'historico', '[]'::jsonb),
      'data', p.dados ->> 'data',
      'cliente', split_part(coalesce(c.dados ->> 'nome', ''), ' ', 1),
      'itens', coalesce((select jsonb_agg(jsonb_build_object('nome', i ->> 'nome', 'qtd', i -> 'qtd'))
                         from jsonb_array_elements(coalesce(p.dados -> 'itens', '[]'::jsonb)) i), '[]'::jsonb)
    ),
    'envio', case when e.id is null then null else jsonb_build_object(
      'metodo', e.dados ->> 'metodo', 'status', e.dados ->> 'status', 'codigo', e.dados ->> 'codigo',
      'link', e.dados ->> 'link', 'previsao', e.dados ->> 'previsao') end
  );
end $$;
revoke all on function public.acompanhar(text) from public;
grant execute on function public.acompanhar(text) to anon, authenticated;
create index if not exists itens_token_idx on public.itens ((dados ->> 'token')) where colecao = 'vendas';

grant select on public.equipe to authenticated;
grant select, insert, update, delete on public.itens to authenticated;
grant insert on public.itens to anon;

-- Atualização em tempo real no painel
do $$ begin
  alter publication supabase_realtime add table public.itens;
exception when duplicate_object then null; end $$;

-- Libera o seu e-mail (repita esta linha para cada pessoa da equipe)
insert into public.equipe (email) values ('SEU-EMAIL-AQUI') on conflict do nothing;
