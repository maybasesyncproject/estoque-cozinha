
-- ==========================================
-- ESTOQUE COZINHA
-- Estrutura inicial do banco de dados
-- ==========================================

-- 1. INGREDIENTES
CREATE TABLE public.ingredientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    categoria TEXT,
    unidade_base TEXT NOT NULL DEFAULT 'g'
        CHECK (unidade_base IN ('g', 'ml', 'un')),
    observacoes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. UNIDADES INDIVIDUAIS DE ESTOQUE
-- Cada pacote ou pote tem seu próprio registro.

CREATE TABLE public.unidades_estoque (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    ingrediente_id UUID NOT NULL REFERENCES public.ingredientes(id) ON DELETE RESTRICT,
    marca TEXT,
    quantidade NUMERIC(12,3) NOT NULL DEFAULT 0
        CHECK (quantidade >= 0),
    situacao TEXT NOT NULL DEFAULT 'fechado'
        CHECK (situacao IN ('aberto', 'fechado')),
    tipo_armazenamento TEXT,
    localizacao TEXT,
    validade DATE,
    data_abertura DATE,
    observacoes TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. EMBALAGENS

CREATE TABLE public.embalagens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    categoria TEXT,
    quantidade NUMERIC(12,2) NOT NULL DEFAULT 0
        CHECK (quantidade >= 0),
    unidade TEXT DEFAULT 'un',
    comprimento NUMERIC(10,2),
    largura NUMERIC(10,2),
    altura NUMERIC(10,2),
    unidade_dimensao TEXT DEFAULT 'cm',
    localizacao TEXT,
    observacoes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. UTENSÍLIOS

CREATE TABLE public.utensilios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    categoria TEXT,
    tema TEXT,
    material TEXT CHECK (
        material IN ('inox', 'plastico', 'silicone', 'aluminio', 'acetato', 'outro')
    ),
    quantidade INTEGER NOT NULL DEFAULT 1
        CHECK (quantidade >= 0),
    comprimento NUMERIC(10,2),
    largura NUMERIC(10,2),
    altura NUMERIC(10,2),
    numero_cavidades INTEGER,
    capacidade NUMERIC(10,2),
    unidade_capacidade TEXT,
    localizacao TEXT,
    observacoes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. RECEITAS

CREATE TABLE public.receitas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    categoria TEXT,
    peso_total_g NUMERIC(12,3),
    rendimento_quantidade NUMERIC(12,3),
    rendimento_unidade TEXT DEFAULT 'un',
    modo_preparo TEXT,
    observacoes TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. INGREDIENTES DE CADA RECEITA

-- quantidade corresponde sempre à unidade-base
-- cadastrada no ingrediente (g, ml ou un).

CREATE TABLE public.receita_ingredientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    receita_id UUID NOT NULL REFERENCES public.receitas(id) ON DELETE CASCADE,
    ingrediente_id UUID NOT NULL REFERENCES public.ingredientes(id) ON DELETE RESTRICT,
    quantidade NUMERIC(12,3) NOT NULL CHECK (quantidade > 0),
    observacoes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (receita_id, ingrediente_id)
);

-- 7. PRODUÇÕES

CREATE TABLE public.producoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    receita_id UUID NOT NULL REFERENCES public.receitas(id) ON DELETE RESTRICT,
    quantidade_receitas NUMERIC(10,3) NOT NULL CHECK (quantidade_receitas > 0),
    quantidade_produzida NUMERIC(12,3),
    unidade_produzida TEXT,
    data_producao TIMESTAMPTZ DEFAULT NOW(),
    observacoes TEXT,
    status TEXT DEFAULT 'confirmada'
        CHECK (status IN ('confirmada', 'cancelada')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CONSUMO DE INGREDIENTES NA PRODUÇÃO

CREATE TABLE public.producao_consumos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    producao_id UUID NOT NULL REFERENCES public.producoes(id) ON DELETE CASCADE,
    ingrediente_id UUID NOT NULL REFERENCES public.ingredientes(id) ON DELETE RESTRICT,
    unidade_estoque_id UUID NOT NULL REFERENCES public.unidades_estoque(id) ON DELETE RESTRICT,
    quantidade NUMERIC(12,3) NOT NULL CHECK (quantidade > 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. MOVIMENTAÇÕES DE ESTOQUE

CREATE TABLE public.movimentacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    ingrediente_id UUID NOT NULL REFERENCES public.ingredientes(id) ON DELETE RESTRICT,
    unidade_estoque_id UUID REFERENCES public.unidades_estoque(id) ON DELETE RESTRICT,
    producao_id UUID REFERENCES public.producoes(id) ON DELETE RESTRICT,
    tipo TEXT NOT NULL CHECK (
        tipo IN ('entrada', 'producao', 'ajuste', 'perda')
    ),
    quantidade NUMERIC(12,3) NOT NULL CHECK (quantidade > 0),
    observacoes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 10. SEGURANÇA: ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE public.ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unidades_estoque ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.embalagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.utensilios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receita_ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.producoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.producao_consumos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimentacoes ENABLE ROW LEVEL SECURITY;

-- Cada usuário acessa e altera somente seus próprios registros.

DO $$
DECLARE
    tabela TEXT;
BEGIN
    FOREACH tabela IN ARRAY ARRAY[
        'ingredientes',
        'unidades_estoque',
        'embalagens',
        'utensilios',
        'receitas',
        'receita_ingredientes',
        'producoes',
        'producao_consumos',
        'movimentacoes'
    ]
    LOOP
        EXECUTE format(
            'CREATE POLICY "Acesso proprio" ON public.%I
            FOR ALL TO authenticated
            USING (usuario_id = (SELECT auth.uid()))
            WITH CHECK (usuario_id = (SELECT auth.uid()))',
            tabela
        );
    END LOOP;
END $$;

-- ==========================================
-- 11. ÍNDICES PARA PESQUISAS
-- ==========================================

CREATE INDEX idx_ingredientes_usuario
ON public.ingredientes(usuario_id);

CREATE INDEX idx_unidades_ingrediente
ON public.unidades_estoque(ingrediente_id);

CREATE INDEX idx_embalagens_usuario
ON public.embalagens(usuario_id);

CREATE INDEX idx_utensilios_usuario
ON public.utensilios(usuario_id);

CREATE INDEX idx_receitas_usuario
ON public.receitas(usuario_id);

CREATE INDEX idx_receita_ingredientes_receita
ON public.receita_ingredientes(receita_id);

CREATE INDEX idx_producoes_receita
ON public.producoes(receita_id);

CREATE INDEX idx_movimentacoes_ingrediente
ON public.movimentacoes(ingrediente_id);

CREATE INDEX idx_movimentacoes_data
ON public.movimentacoes(created_at);

-- ==========================================
-- FIM DA ESTRUTURA INICIAL
-- ==========================================
