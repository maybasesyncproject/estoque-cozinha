# ESTOQUE-COZINHA

Sistema web de gerenciamento de estoque e produção para cozinhas e confeitarias, desenvolvido para controlar ingredientes, embalagens, utensílios, receitas, produções, movimentações e custos.

## Sobre o projeto

O ESTOQUE-COZINHA permite acompanhar os itens armazenados individualmente, controlar entradas e saídas, calcular custos de receitas e registrar o consumo de ingredientes durante a produção.

O sistema utiliza Supabase para autenticação e armazenamento dos dados.

## Tecnologias utilizadas

- HTML
- CSS
- JavaScript modular (ES Modules)
- Supabase
  - Banco de dados PostgreSQL
  - Autenticação
  - Funções RPC
  - Row Level Security (RLS)

## Funcionalidades

### 1. Dashboard

- Resumo geral do estoque.
- Quantidade de ingredientes, embalagens e utensílios.
- Alertas de estoque baixo.
- Alertas de validade.

### 2. Ingredientes

- Cadastro de ingredientes por nome e categoria.
- Controle individual de pacotes e recipientes.
- Registro de marca, quantidade e unidade.
- Controle de pacotes abertos e fechados.
- Registro de validade e data de abertura.
- Identificação do local de armazenamento.
- Controle de armazenamento em ambiente, geladeira ou freezer.
- Consulta da quantidade total consolidada por ingrediente.
- Pesquisa de ingredientes.
- Edição de ingredientes e pacotes.
- Registro de abertura de pacotes.
- Retirada parcial de quantidades.
- Histórico de movimentações.
- Exclusão de pacotes cadastrados por erro.
- Cálculo do custo atual com base na última compra válida.

### 3. Embalagens

- Cadastro por nome e categoria.
- Controle de quantidade disponível.
- Registro de dimensões.
- Identificação da localização.
- Pesquisa, edição e exclusão.

### 4. Utensílios e equipamentos

- Cadastro por nome e categoria.
- Controle de quantidade.
- Registro de material e modelo.
- Dimensões.
- Número de cavidades.
- Capacidade e unidade.
- Localização e observações.
- Pesquisa, edição e exclusão definitiva.

### 5. Receitas

- Cadastro e categorização de receitas.
- Vinculação de ingredientes.
- Definição de quantidades e unidades.
- Registro manual do peso total.
- Definição de rendimento e unidade.
- Cadastro do modo de preparo e observações.
- Pesquisa e edição.
- Exclusão por inativação.
- Remoção de ingredientes da ficha técnica.
- Cálculo automático do custo total com base no custo atual dos ingredientes.

### 6. Produção

- Seleção de receitas cadastradas.
- Definição da quantidade de receitas a produzir.
- Cálculo proporcional dos ingredientes, incluindo quantidades fracionadas.
- Consulta da disponibilidade de estoque.
- Identificação de ingredientes insuficientes.
- Estimativa de rendimento e custo da produção.
- Confirmação da produção.
- Baixa automática dos ingredientes utilizados.
- Registro do consumo no histórico de movimentações.
- Histórico de produções.
- Possibilidade de desfazer uma produção confirmada.
- Devolução dos ingredientes aos pacotes de origem.
- Registro das movimentações de estorno.
- Bloqueio de estorno duplicado ou de operações com pacotes inválidos.

### 7. Movimentações

- Registro de entradas de estoque.
- Registro de consumo na produção.
- Ajustes de quantidade.
- Registro de perdas.
- Histórico de movimentações.
- Identificação de ingredientes e pacotes envolvidos.
- Registro de estornos de produção.

### 8. Relatórios

- Relatório geral de estoque.
- Histórico de entradas e saídas.
- Relatório de produção.
- Custos de receitas.
- Controle de validade.
- Alertas de estoque baixo.

### 9. Autenticação e controle de acesso

- Cadastro de usuários.
- Login com Supabase Auth.
- Separação dos dados por usuário.
- Utilização de políticas RLS.
- Validação de propriedade em operações específicas.

## Estrutura de controle de estoque

O sistema utiliza o controle individual de unidades de estoque.

Cada pacote ou recipiente possui seus próprios dados, permitindo acompanhar:

- Ingrediente associado.
- Marca.
- Quantidade disponível.
- Unidade de medida.
- Situação: aberto ou fechado.
- Data de abertura.
- Validade.
- Localização.
- Tipo de armazenamento.

A quantidade total de cada ingrediente é consolidada a partir das unidades cadastradas.

## Controle de custos

O custo atual dos ingredientes é calculado utilizando a última compra válida.

São consideradas as compras que:

- Estejam marcadas para entrar no cálculo de custo.
- Possuam quantidade comprada válida.
- Possuam custo total válido.

O custo das receitas é calculado a partir dos custos atuais dos ingredientes vinculados à ficha técnica.

O custo estimado da produção utiliza os valores calculados para os ingredientes consumidos.

## Histórico e integridade dos dados

O sistema mantém registros de movimentações associados às operações de estoque e produção.

Entre as regras implementadas estão:

- Controle individual dos pacotes.
- Registro de entradas e saídas.
- Preservação do histórico de produção.
- Registro de estornos sem apagar a produção original.
- Separação entre exclusão cadastral e movimentação física.
- Integração entre atualização do estoque e registro da movimentação nas operações correspondentes.

O estorno de produção devolve as quantidades aos pacotes de origem e não permite uma segunda execução sobre uma produção já cancelada.

## Status do desenvolvimento

### Implementado e validado

- [x] Dashboard
- [x] Ingredientes
- [x] Embalagens
- [x] Utensílios e equipamentos
- [x] Receitas
- [x] Produção
- [x] Movimentações
- [x] Relatórios
- [x] Cadastro e login de usuários
- [x] Operações de estoque e histórico
- [x] Estorno de produção

### Pendente

- [ ] Auditoria geral das políticas RLS.
- [ ] Revisão das permissões das funções SQL.
- [ ] Verificação completa do isolamento de dados entre usuários.
- [ ] Revisão geral de segurança do banco de dados.

## Repositório

GitHub: https://github.com/maybasesyncproject/estoque-cozinha

Branch principal: `main`

---

**ESTOQUE-COZINHA**  
Sistema de controle de estoque, receitas e produção.