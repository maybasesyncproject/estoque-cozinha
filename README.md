# ESTOQUE-COZINHA

Sistema web para gerenciamento de estoque de cozinha e confeitaria, com controle de ingredientes, embalagens, utensílios, receitas, produção, movimentações e custos.

## 1. Objetivo do projeto

Desenvolver um sistema para organizar e controlar os materiais utilizados na cozinha, permitindo acompanhar quantidades disponíveis, armazenamento, validade, consumo na produção e custos das receitas.

O sistema deve centralizar as informações do estoque e manter um histórico das movimentações realizadas.

## 2. Tecnologias utilizadas

- **HTML5:** estrutura das páginas.
- **CSS3:** identidade visual e responsividade.
- **JavaScript (ES Modules):** funcionalidades e lógica da aplicação.
- **Supabase:** banco de dados PostgreSQL e autenticação.
- **GitHub:** versionamento e armazenamento do código.
- **VS Code:** ambiente de desenvolvimento.

## 3. Funcionalidades previstas

### 3.1. Dashboard
- Resumo geral do estoque.
- Quantidade de ingredientes cadastrados.
- Quantidade de embalagens e utensílios.
- Indicadores de estoque e alertas.

### 3.2. Ingredientes
- Cadastro de ingredientes.
- Organização por categorias.
- Cadastro de marca e unidade de medida.
- Controle individual de cada pacote ou recipiente.
- Identificação de embalagens abertas e fechadas.
- Registro de quantidade, validade e data de abertura.
- Identificação do local de armazenamento.
- Exibição da quantidade total consolidada por ingrediente.

**Regra principal:** um ingrediente deve possuir apenas um cadastro, mesmo quando houver vários pacotes ou recipientes vinculados a ele. Cada embalagem deve ser controlada individualmente.

### 3.3. Embalagens
- Cadastro de embalagens.
- Controle de quantidade disponível.
- Registro de dimensões.
- Organização por categoria e localização.

### 3.4. Utensílios e equipamentos
- Cadastro de utensílios.
- Controle de quantidade.
- Registro de material, tema, dimensões e características.
- Controle de localização.

### 3.5. Receitas
- Cadastro de receitas.
- Vinculação de ingredientes do estoque.
- Registro das quantidades utilizadas.
- Cálculo do peso total e rendimento.
- Registro do modo de preparo.
- Cálculo do custo das receitas.

### 3.6. Produção
- Seleção de uma receita cadastrada.
- Definição da quantidade produzida.
- Cálculo automático do consumo de ingredientes.
- Conferência dos itens antes da confirmação.
- Baixa automática do estoque.
- Registro do histórico de produção.

### 3.7. Movimentações
- Registro de entradas.
- Registro de consumo na produção.
- Ajustes de estoque.
- Registro de perdas.
- Histórico das movimentações.

### 3.8. Relatórios
- Consulta de estoque.
- Histórico de movimentações.
- Relatórios de produção.
- Informações de custos.
- Acompanhamento de validade e estoque baixo.

## 4. Estrutura do projeto

```text
ESTOQUE-COZINHA/
│
├── index.html
├── manifest.json
├── README.md
│
├── assets/
│   └── images/
│
├── css/
│   ├── style.css
│   └── componentes.css
│
├── js/
│   ├── app.js
│   ├── supabase.js
│   ├── auth.js
│   ├── dashboard.js
│   ├── ingredientes.js
│   ├── embalagens.js
│   ├── utensilios.js
│   ├── receitas.js
│   ├── producao.js
│   ├── movimentacoes.js
│   └── relatorios.js
│
└── database/
    └── estrutura.sql
```

## 5. Banco de dados

O banco de dados utiliza PostgreSQL através do Supabase.

Tabelas principais:

| Tabela | Finalidade |
|---|---|
| ingredientes | Cadastro dos ingredientes |
| unidades_estoque | Controle individual dos pacotes e recipientes |
| embalagens | Cadastro de embalagens |
| utensilios | Cadastro de utensílios e equipamentos |
| receitas | Cadastro das receitas |
| receita_ingredientes | Ingredientes vinculados às receitas |
| producoes | Registro das produções |
| producao_consumos | Registro dos ingredientes consumidos |
| movimentacoes | Histórico de entradas, saídas, ajustes e perdas |

### Segurança

- Autenticação de usuários pelo Supabase.
- Row Level Security (RLS) habilitado nas tabelas.
- Dados associados ao usuário autenticado.
- Operações de banco de dados realizadas por meio do Supabase.

## 6. Regras importantes do sistema

1. Cada ingrediente deve possuir um único cadastro.
2. Um ingrediente pode ter vários pacotes ou recipientes.
3. Cada pacote deve manter suas próprias informações de quantidade, marca, situação e validade.
4. A quantidade total do ingrediente deve ser calculada pela soma das unidades de estoque ativas.
5. O consumo de ingredientes na produção deve gerar movimentações no histórico.
6. As alterações de estoque e seus respectivos registros de movimentação devem ocorrer de forma consistente, preferencialmente na mesma transação do banco de dados.
7. Exclusões cadastrais não devem ser confundidas com perdas ou saídas físicas do estoque.
8. O histórico de movimentações deve ser preservado.

## 7. Estado atual do desenvolvimento

O projeto está em desenvolvimento.

### Implementado ou iniciado
- Estrutura inicial do projeto.
- Integração com Supabase.
- Autenticação de usuários.
- Estrutura inicial do banco de dados.
- Layout principal e navegação.
- Cadastro e listagem de ingredientes.
- Cadastro inicial de unidades de estoque.
- Exibição consolidada das quantidades por ingrediente.

### Ajustes e implementações pendentes
- Corrigir o cadastro duplicado de ingredientes: verificar se o nome já existe antes de criar um novo registro e permitir adicionar uma embalagem ao ingrediente existente.
- Finalizar edição e exclusão de ingredientes.
- Finalizar movimentações e ajustes de estoque.
- Implementar cadastro e gerenciamento de embalagens.
- Implementar cadastro e gerenciamento de utensílios.
- Finalizar edição e exclusão de receitas.
- Implementar cálculo de custos das receitas.
- Implementar baixa automática de ingredientes na produção, com registro transacional.
- Desenvolver relatórios e alertas.
- Finalizar os indicadores do dashboard.
- Revisar permissões, políticas RLS e integridade das relações entre tabelas.

## 8. Diretrizes de desenvolvimento

- Desenvolver as funcionalidades de forma modular.
- Manter o código organizado e separado por áreas.
- Consultar a estrutura atual do banco antes de criar ou alterar consultas.
- Não criar tabelas, colunas, funções ou relacionamentos sem verificar a estrutura existente.
- Preservar os dados e o histórico de movimentações.
- Evitar alterações desnecessárias em funcionalidades já testadas.
- Realizar pequenas alterações e testar cada etapa antes de avançar.
- Não considerar uma funcionalidade concluída sem teste prático.

## 9. Repositório

GitHub: https://github.com/maybasesyncproject/estoque-cozinha

Branch principal: `main`

---

**ESTOQUE-COZINHA**  
Sistema de controle de estoque, receitas e produção para cozinha e confeitaria.