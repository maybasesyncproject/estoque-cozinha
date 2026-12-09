
-- ============================================================
-- ESTOQUE COZINHA
-- ARQUIVO: database/schema.sql
-- ============================================================
-- Estrutura do banco de dados Supabase.
--
-- Contém:
-- 13 tabelas
-- Chaves primárias e estrangeiras
-- Restrições CHECK e UNIQUE
-- Índices
-- Funções PostgreSQL
-- Triggers
-- Políticas RLS
--
-- ATENÇÃO:
-- Script destinado à criação em um banco vazio.
-- Não executar diretamente em uma base que já possua
-- estes objetos sem revisar previamente.
--
-- O schema auth e o role authenticated são gerenciados
-- pelo próprio Supabase.
-- ============================================================


-- ============================================================
-- 1. TABELAS
-- ============================================================


-- ------------------------------------------------------------
-- INGREDIENTES
-- ------------------------------------------------------------

CREATE TABLE public.ingredientes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    nome text NOT NULL,
    categoria text,
    unidade_base text NOT NULL DEFAULT 'g',
    observacoes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),

    CONSTRAINT ingredientes_pkey PRIMARY KEY (id),

    CONSTRAINT ingredientes_unidade_base_check
        CHECK (unidade_base IN ('g', 'ml', 'un'))
);


-- ------------------------------------------------------------
-- RECEITAS
-- ------------------------------------------------------------

CREATE TABLE public.receitas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    nome text NOT NULL,
    categoria text,
    peso_total_g numeric(12,3),
    rendimento_quantidade numeric(12,3),
    rendimento_unidade text DEFAULT 'un',
    modo_preparo text,
    observacoes text,
    ativo boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),

    CONSTRAINT receitas_pkey PRIMARY KEY (id)
);


-- ------------------------------------------------------------
-- UNIDADES DE ESTOQUE
-- ------------------------------------------------------------

CREATE TABLE public.unidades_estoque (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    ingrediente_id uuid NOT NULL,
    marca text,
    quantidade numeric NOT NULL DEFAULT 0,
    situacao text NOT NULL DEFAULT 'fechado',
    tipo_armazenamento text,
    localizacao text,
    validade date,
    data_abertura date,
    observacoes text,
    ativo boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    custo_total numeric,

    CONSTRAINT unidades_estoque_pkey PRIMARY KEY (id),

    CONSTRAINT unidades_estoque_situacao_check
        CHECK (situacao IN ('aberto', 'fechado')),

    CONSTRAINT unidades_estoque_quantidade_check
        CHECK (quantidade >= 0),

    CONSTRAINT unidades_estoque_custo_total_check
        CHECK (custo_total IS NULL OR custo_total >= 0)
);


-- ------------------------------------------------------------
-- COMPRAS DE INGREDIENTES
-- ------------------------------------------------------------

CREATE TABLE public.compras_ingredientes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    ingrediente_id uuid NOT NULL,
    unidade_estoque_id uuid,
    quantidade_comprada numeric NOT NULL,
    custo_total numeric,
    data_compra date NOT NULL DEFAULT CURRENT_DATE,
    observacoes text,
    created_at timestamptz DEFAULT now(),
    considerar_no_custo boolean NOT NULL DEFAULT true,

    CONSTRAINT compras_ingredientes_pkey PRIMARY KEY (id),

    CONSTRAINT compras_ingredientes_quantidade_check
        CHECK (quantidade_comprada > 0),

    CONSTRAINT compras_ingredientes_custo_total_check
        CHECK (custo_total >= 0)
);


-- ------------------------------------------------------------
-- EMBALAGENS
-- ------------------------------------------------------------

CREATE TABLE public.embalagens (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    nome text NOT NULL,
    categoria text,
    quantidade numeric(12,2) NOT NULL DEFAULT 0,
    unidade text DEFAULT 'un',
    comprimento numeric(10,2),
    largura numeric(10,2),
    altura numeric(10,2),
    unidade_dimensao text DEFAULT 'cm',
    localizacao text,
    observacoes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),

    CONSTRAINT embalagens_pkey PRIMARY KEY (id),

    CONSTRAINT embalagens_quantidade_check
        CHECK (quantidade >= 0)
);


-- ------------------------------------------------------------
-- ENCOMENDAS
-- ------------------------------------------------------------

CREATE TABLE public.encomendas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    cliente_nome text NOT NULL,
    cliente_telefone text,
    data_entrega date NOT NULL,
    horario_entrega time without time zone,
    status text NOT NULL DEFAULT 'pendente',
    valor_total numeric NOT NULL DEFAULT 0,
    observacoes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),

    CONSTRAINT encomendas_pkey PRIMARY KEY (id),

    CONSTRAINT encomendas_valor_total_check
        CHECK (valor_total >= 0),

    CONSTRAINT encomendas_status_check
        CHECK (
            status IN (
                'pendente',
                'em_producao',
                'pronta',
                'entregue',
                'cancelada'
            )
        )
);


-- ------------------------------------------------------------
-- ITENS DAS ENCOMENDAS
-- ------------------------------------------------------------

CREATE TABLE public.encomenda_itens (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    encomenda_id uuid NOT NULL,
    receita_id uuid,
    produto_nome text NOT NULL,
    quantidade numeric NOT NULL,
    unidade text,
    valor_unitario numeric NOT NULL DEFAULT 0,
    custo_unitario_estimado numeric,
    observacoes text,
    created_at timestamptz DEFAULT now(),

    CONSTRAINT encomenda_itens_pkey PRIMARY KEY (id),

    CONSTRAINT encomenda_itens_quantidade_check
        CHECK (quantidade > 0),

    CONSTRAINT encomenda_itens_valor_unitario_check
        CHECK (valor_unitario >= 0),

    CONSTRAINT encomenda_itens_custo_unitario_estimado_check
        CHECK (
            custo_unitario_estimado IS NULL
            OR custo_unitario_estimado >= 0
        )
);


-- ------------------------------------------------------------
-- TAREFAS
-- ------------------------------------------------------------

CREATE TABLE public.tarefas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    encomenda_id uuid,
    titulo text NOT NULL,
    descricao text,
    data_tarefa date NOT NULL,
    horario time without time zone,
    status text NOT NULL DEFAULT 'pendente',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),

    CONSTRAINT tarefas_pkey PRIMARY KEY (id),

    CONSTRAINT tarefas_status_check
        CHECK (
            status IN (
                'pendente',
                'em_andamento',
                'concluida',
                'cancelada'
            )
        )
);


-- ------------------------------------------------------------
-- UTENSÍLIOS
-- ------------------------------------------------------------

CREATE TABLE public.utensilios (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    nome text NOT NULL,
    categoria text,
    tema text,
    material text,
    quantidade integer NOT NULL DEFAULT 1,
    comprimento numeric,
    largura numeric,
    altura numeric,
    numero_cavidades integer,
    capacidade numeric,
    unidade_capacidade text,
    localizacao text,
    observacoes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),

    CONSTRAINT utensilios_pkey PRIMARY KEY (id),

    CONSTRAINT utensilios_quantidade_check
        CHECK (quantidade >= 0),

    CONSTRAINT utensilios_material_check
        CHECK (
            material IN (
                'inox',
                'plastico',
                'silicone',
                'aluminio',
                'acetato',
                'outro'
            )
        )
);


-- ------------------------------------------------------------
-- PRODUÇÕES
-- ------------------------------------------------------------

CREATE TABLE public.producoes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    receita_id uuid NOT NULL,
    quantidade_receitas numeric(10,3) NOT NULL,
    quantidade_produzida numeric(12,3),
    unidade_produzida text,
    data_producao timestamptz DEFAULT now(),
    observacoes text,
    status text DEFAULT 'confirmada',
    created_at timestamptz DEFAULT now(),

    CONSTRAINT producoes_pkey PRIMARY KEY (id),

    CONSTRAINT producoes_quantidade_receitas_check
        CHECK (quantidade_receitas > 0),

    CONSTRAINT producoes_status_check
        CHECK (status IN ('confirmada', 'cancelada'))
);


-- ------------------------------------------------------------
-- INGREDIENTES DAS RECEITAS
-- ------------------------------------------------------------

CREATE TABLE public.receita_ingredientes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    receita_id uuid NOT NULL,
    ingrediente_id uuid NOT NULL,
    quantidade numeric(12,3) NOT NULL,
    observacoes text,
    created_at timestamptz DEFAULT now(),

    CONSTRAINT receita_ingredientes_pkey PRIMARY KEY (id),

    CONSTRAINT receita_ingredientes_quantidade_check
        CHECK (quantidade > 0),

    CONSTRAINT receita_ingredientes_receita_id_ingrediente_id_key
        UNIQUE (receita_id, ingrediente_id)
);


-- ------------------------------------------------------------
-- CONSUMOS DA PRODUÇÃO
-- ------------------------------------------------------------

CREATE TABLE public.producao_consumos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    producao_id uuid NOT NULL,
    ingrediente_id uuid NOT NULL,
    unidade_estoque_id uuid NOT NULL,
    quantidade numeric(12,3) NOT NULL,
    created_at timestamptz DEFAULT now(),

    CONSTRAINT producao_consumos_pkey PRIMARY KEY (id),

    CONSTRAINT producao_consumos_quantidade_check
        CHECK (quantidade > 0)
);


-- ------------------------------------------------------------
-- MOVIMENTAÇÕES
-- ------------------------------------------------------------

CREATE TABLE public.movimentacoes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_id uuid NOT NULL,
    ingrediente_id uuid NOT NULL,
    unidade_estoque_id uuid,
    producao_id uuid,
    tipo text NOT NULL,
    quantidade numeric(12,3) NOT NULL,
    observacoes text,
    created_at timestamptz DEFAULT now(),
    arquivada boolean NOT NULL DEFAULT false,
    arquivada_em timestamptz,

    CONSTRAINT movimentacoes_pkey PRIMARY KEY (id),

    CONSTRAINT movimentacoes_tipo_check
        CHECK (
            tipo IN (
                'entrada',
                'producao',
                'ajuste',
                'perda',
                'abertura'
            )
        ),

    CONSTRAINT movimentacoes_quantidade_check
        CHECK (
            quantidade IS NOT NULL
            AND (
                (tipo = 'abertura' AND quantidade = 0)
                OR
                (
                    tipo IN (
                        'entrada',
                        'producao',
                        'ajuste',
                        'perda'
                    )
                    AND quantidade > 0
                )
            )
        )
);


-- ============================================================
-- 2. CHAVES ESTRANGEIRAS
-- ============================================================


ALTER TABLE public.ingredientes
    ADD CONSTRAINT ingredientes_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;


ALTER TABLE public.receitas
    ADD CONSTRAINT receitas_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;


ALTER TABLE public.unidades_estoque
    ADD CONSTRAINT unidades_estoque_ingrediente_id_fkey
    FOREIGN KEY (ingrediente_id)
    REFERENCES public.ingredientes(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT unidades_estoque_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;


ALTER TABLE public.compras_ingredientes
    ADD CONSTRAINT compras_ingredientes_ingrediente_id_fkey
    FOREIGN KEY (ingrediente_id)
    REFERENCES public.ingredientes(id),

    ADD CONSTRAINT compras_ingredientes_unidade_estoque_id_fkey
    FOREIGN KEY (unidade_estoque_id)
    REFERENCES public.unidades_estoque(id)
    ON DELETE SET NULL,

    ADD CONSTRAINT compras_ingredientes_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id);



ALTER TABLE public.embalagens
    ADD CONSTRAINT embalagens_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;


ALTER TABLE public.encomendas
    ADD CONSTRAINT encomendas_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id);


ALTER TABLE public.encomenda_itens
    ADD CONSTRAINT encomenda_itens_encomenda_id_fkey
    FOREIGN KEY (encomenda_id)
    REFERENCES public.encomendas(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT encomenda_itens_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id),

    ADD CONSTRAINT encomenda_itens_receita_id_fkey
    FOREIGN KEY (receita_id)
    REFERENCES public.receitas(id)
    ON DELETE SET NULL;


ALTER TABLE public.tarefas
    ADD CONSTRAINT tarefas_encomenda_id_fkey
    FOREIGN KEY (encomenda_id)
    REFERENCES public.encomendas(id)
    ON DELETE SET NULL,

    ADD CONSTRAINT tarefas_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id);


ALTER TABLE public.utensilios
    ADD CONSTRAINT utensilios_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;


ALTER TABLE public.producoes
    ADD CONSTRAINT producoes_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT producoes_receita_id_fkey
    FOREIGN KEY (receita_id)
    REFERENCES public.receitas(id)
    ON DELETE RESTRICT;


ALTER TABLE public.receita_ingredientes
    ADD CONSTRAINT receita_ingredientes_receita_id_fkey
    FOREIGN KEY (receita_id)
    REFERENCES public.receitas(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT receita_ingredientes_ingrediente_id_fkey
    FOREIGN KEY (ingrediente_id)
    REFERENCES public.ingredientes(id)
    ON DELETE RESTRICT,

    ADD CONSTRAINT receita_ingredientes_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE;


ALTER TABLE public.producao_consumos
    ADD CONSTRAINT producao_consumos_ingrediente_id_fkey
    FOREIGN KEY (ingrediente_id)
    REFERENCES public.ingredientes(id)
    ON DELETE RESTRICT,

    ADD CONSTRAINT producao_consumos_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT producao_consumos_producao_id_fkey
    FOREIGN KEY (producao_id)
    REFERENCES public.producoes(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT producao_consumos_unidade_estoque_id_fkey
    FOREIGN KEY (unidade_estoque_id)
    REFERENCES public.unidades_estoque(id)
    ON DELETE RESTRICT;


ALTER TABLE public.movimentacoes
    ADD CONSTRAINT movimentacoes_producao_id_fkey
    FOREIGN KEY (producao_id)
    REFERENCES public.producoes(id)
    ON DELETE RESTRICT,

    ADD CONSTRAINT movimentacoes_usuario_id_fkey
    FOREIGN KEY (usuario_id)
    REFERENCES auth.users(id)
    ON DELETE CASCADE,

    ADD CONSTRAINT movimentacoes_ingrediente_id_fkey
    FOREIGN KEY (ingrediente_id)
    REFERENCES public.ingredientes(id)
    ON DELETE RESTRICT,

    ADD CONSTRAINT movimentacoes_unidade_estoque_id_fkey
    FOREIGN KEY (unidade_estoque_id)
    REFERENCES public.unidades_estoque(id)
    ON DELETE RESTRICT;


-- ============================================================
-- 3. ÍNDICES
-- Índices de PK e UNIQUE são criados automaticamente
-- pelas respectivas constraints.
-- ============================================================


CREATE INDEX idx_compras_ingrediente
    ON public.compras_ingredientes
    USING btree (usuario_id, ingrediente_id);


CREATE INDEX idx_embalagens_usuario
    ON public.embalagens
    USING btree (usuario_id);


CREATE INDEX idx_encomenda_itens
    ON public.encomenda_itens
    USING btree (usuario_id, encomenda_id);


CREATE INDEX idx_encomendas_data
    ON public.encomendas
    USING btree (usuario_id, data_entrega);


CREATE INDEX idx_ingredientes_usuario
    ON public.ingredientes
    USING btree (usuario_id);


CREATE INDEX idx_movimentacoes_arquivada
    ON public.movimentacoes
    USING btree (usuario_id, arquivada, created_at);


CREATE INDEX idx_movimentacoes_data
    ON public.movimentacoes
    USING btree (created_at);


CREATE INDEX idx_movimentacoes_ingrediente
    ON public.movimentacoes
    USING btree (ingrediente_id);


CREATE INDEX idx_producoes_receita
    ON public.producoes
    USING btree (receita_id);


CREATE INDEX idx_receita_ingredientes_receita
    ON public.receita_ingredientes
    USING btree (receita_id);


CREATE INDEX idx_receitas_usuario
    ON public.receitas
    USING btree (usuario_id);


CREATE INDEX idx_tarefas_data
    ON public.tarefas
    USING btree (usuario_id, data_tarefa);


CREATE INDEX idx_unidades_ingrediente
    ON public.unidades_estoque
    USING btree (ingrediente_id);


CREATE INDEX idx_utensilios_usuario
    ON public.utensilios
    USING btree (usuario_id);


-- ============================================================
-- 4. FUNÇÕES
-- ============================================================


-- ------------------------------------------------------------
-- ATUALIZAR UPDATED_AT
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.atualizar_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;


-- ------------------------------------------------------------
-- CADASTRAR PACOTE COM COMPRA
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.cadastrar_pacote_com_compra(
    p_ingrediente_id uuid,
    p_marca text,
    p_quantidade numeric,
    p_custo_total numeric,
    p_situacao text,
    p_tipo_armazenamento text DEFAULT NULL::text,
    p_localizacao text DEFAULT NULL::text,
    p_validade date DEFAULT NULL::date,
    p_data_abertura date DEFAULT NULL::date,
    p_observacoes text DEFAULT NULL::text,
    p_data_compra date DEFAULT CURRENT_DATE
)
RETURNS uuid
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$

DECLARE
    v_usuario_id UUID;
    v_unidade_id UUID;

BEGIN

    v_usuario_id := auth.uid();

    IF v_usuario_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'A quantidade deve ser maior que zero.';
    END IF;

    IF p_custo_total IS NOT NULL AND p_custo_total < 0 THEN
        RAISE EXCEPTION 'Informe um custo válido.';
    END IF;

    IF p_situacao NOT IN ('aberto', 'fechado') THEN
        RAISE EXCEPTION 'Situação inválida.';
    END IF;

    INSERT INTO public.unidades_estoque (
        usuario_id,
        ingrediente_id,
        marca,
        quantidade,
        situacao,
        tipo_armazenamento,
        localizacao,
        validade,
        data_abertura,
        observacoes,
        custo_total,
        ativo
    )

    VALUES (
        v_usuario_id,
        p_ingrediente_id,
        p_marca,
        p_quantidade,
        p_situacao,
        p_tipo_armazenamento,
        p_localizacao,
        p_validade,

        CASE
            WHEN p_situacao = 'aberto'
            THEN COALESCE(p_data_abertura, CURRENT_DATE)
            ELSE NULL
        END,

        p_observacoes,
        p_custo_total,
        TRUE
    )

    RETURNING id INTO v_unidade_id;


    -- Só registra uma compra quando existe preço informado.

    IF p_custo_total IS NOT NULL THEN

        INSERT INTO public.compras_ingredientes (
            usuario_id,
            ingrediente_id,
            unidade_estoque_id,
            quantidade_comprada,
            custo_total,
            data_compra
        )

        VALUES (
            v_usuario_id,
            p_ingrediente_id,
            v_unidade_id,
            p_quantidade,
            p_custo_total,
            COALESCE(p_data_compra, CURRENT_DATE)
        );

    END IF;


    RETURN v_unidade_id;

END;

$function$;


-- ------------------------------------------------------------
-- REGISTRAR MOVIMENTAÇÃO DE ESTOQUE
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.registrar_movimentacao_estoque(
    p_unidade_id uuid,
    p_tipo text,
    p_quantidade numeric,
    p_observacoes text DEFAULT NULL::text
)
RETURNS void
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$

DECLARE
    v_usuario_id UUID;
    v_ingrediente_id UUID;
    v_quantidade_atual NUMERIC;
    v_nova_quantidade NUMERIC;

BEGIN

    v_usuario_id := auth.uid();

    IF v_usuario_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;


    IF p_tipo NOT IN ('entrada', 'ajuste', 'perda') THEN
        RAISE EXCEPTION 'Tipo de movimentação inválido.';
    END IF;


    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Informe uma quantidade válida.';
    END IF;


    SELECT ingrediente_id, quantidade

    INTO
        v_ingrediente_id,
        v_quantidade_atual

    FROM public.unidades_estoque

    WHERE id = p_unidade_id
      AND usuario_id = v_usuario_id
      AND ativo = TRUE

    FOR UPDATE;


    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pacote ou pote não encontrado.';
    END IF;


    IF p_tipo = 'entrada' THEN

        v_nova_quantidade :=
            v_quantidade_atual + p_quantidade;


    ELSIF p_tipo = 'perda' THEN

        IF p_quantidade > v_quantidade_atual THEN
            RAISE EXCEPTION
                'Quantidade perdida maior que o estoque disponível.';
        END IF;

        v_nova_quantidade :=
            v_quantidade_atual - p_quantidade;


    ELSE

        v_nova_quantidade := p_quantidade;

    END IF;


    UPDATE public.unidades_estoque

    SET
        quantidade = v_nova_quantidade,
        updated_at = NOW()

    WHERE id = p_unidade_id
      AND usuario_id = v_usuario_id;


    INSERT INTO public.movimentacoes (
        usuario_id,
        ingrediente_id,
        unidade_estoque_id,
        tipo,
        quantidade,
        observacoes
    )

    VALUES (
        v_usuario_id,
        v_ingrediente_id,
        p_unidade_id,
        p_tipo,
        p_quantidade,
        p_observacoes
    );


END;

$function$;


-- ============================================================
-- 5. TRIGGERS
-- ============================================================


CREATE TRIGGER trg_updated_at
BEFORE UPDATE ON public.embalagens
FOR EACH ROW
EXECUTE FUNCTION public.atualizar_updated_at();


CREATE TRIGGER trg_updated_at
BEFORE UPDATE ON public.ingredientes
FOR EACH ROW
EXECUTE FUNCTION public.atualizar_updated_at();


CREATE TRIGGER trg_updated_at
BEFORE UPDATE ON public.receitas
FOR EACH ROW
EXECUTE FUNCTION public.atualizar_updated_at();


CREATE TRIGGER trg_updated_at
BEFORE UPDATE ON public.unidades_estoque
FOR EACH ROW
EXECUTE FUNCTION public.atualizar_updated_at();


CREATE TRIGGER trg_updated_at
BEFORE UPDATE ON public.utensilios
FOR EACH ROW
EXECUTE FUNCTION public.atualizar_updated_at();


-- ============================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================================


ALTER TABLE public.compras_ingredientes
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.embalagens
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.encomenda_itens
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.encomendas
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ingredientes
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.movimentacoes
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.producao_consumos
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.producoes
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.receita_ingredientes
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.receitas
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.tarefas
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.unidades_estoque
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.utensilios
    ENABLE ROW LEVEL SECURITY;


-- ------------------------------------------------------------
-- POLÍTICA: COMPRAS_INGREDIENTES
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.compras_ingredientes
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: EMBALAGENS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.embalagens
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: ENCOMENDA_ITENS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.encomenda_itens
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: ENCOMENDAS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.encomendas
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: INGREDIENTES
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.ingredientes
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: MOVIMENTACOES
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.movimentacoes
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: PRODUCAO_CONSUMOS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.producao_consumos
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: PRODUCOES
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.producoes
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: RECEITA_INGREDIENTES
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.receita_ingredientes
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: RECEITAS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.receitas
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: TAREFAS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.tarefas
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: UNIDADES_ESTOQUE
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.unidades_estoque
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ------------------------------------------------------------
-- POLÍTICA: UTENSILIOS
-- ------------------------------------------------------------

CREATE POLICY "Acesso proprio"
ON public.utensilios
FOR ALL
TO authenticated
USING (usuario_id = (SELECT auth.uid() AS uid))
WITH CHECK (usuario_id = (SELECT auth.uid() AS uid));


-- ============================================================
-- FIM DO SCHEMA
-- ============================================================
