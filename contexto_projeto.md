# CONTEXTO DO PROJETO — ESTOQUE-COZINHA

**Última atualização:** 09/12/2026

## 1. Objetivo do projeto

Sistema web de gerenciamento de estoque para cozinha/confeitaria, desenvolvido com:
- HTML
- CSS
- JavaScript modular
- Supabase (banco de dados e autenticação)
- GitHub
- VS Code

**Repositório:**  
https://github.com/maybasesyncproject/estoque-cozinha

**Branch:** `main`

## 2. Preferências para continuidade

- Trabalhar uma etapa por vez.
- Respostas curtas e objetivas.
- Economizar a janela de contexto.
- Não repetir decisões já confirmadas.
- Não presumir que códigos ou comandos foram executados.
- Antes de alterar código, verificar o arquivo atual.
- Não inventar tabelas, colunas, funções ou relacionamentos.
- Preservar dados e históricos.
- Fornecer alterações pontuais e indicar exatamente onde aplicá-las.

## 3. Estrutura de arquivos JavaScript

Arquivos existentes:

- `js/app.js`
- `js/auth.js`
- `js/embalagens.js`
- `js/ingredientes.js`
- `js/movimentacoes.js`
- `js/navegacao.js`
- `js/producao.js`
- `js/receitas.js`
- `js/relatorios.js`
- `js/supabase.js`
- `js/utensilios.js`

## 4. Regras do estoque de ingredientes

O estoque é controlado individualmente por pacote/pote.

Cada unidade pode possuir:
- Ingrediente
- Marca
- Quantidade
- Situação: aberto ou fechado
- Tipo de armazenamento
- Localização
- Validade
- Data de abertura
- Observações
- Custo total
- Status ativo/inativo

O sistema também apresenta o estoque total consolidado por ingrediente.

## 5. Sistema de compras e custos

Tabela `compras_ingredientes`:

- `id`
- `usuario_id`
- `ingrediente_id`
- `unidade_estoque_id`
- `quantidade_comprada`
- `custo_total`
- `data_compra`
- `observacoes`
- `created_at`
- `considerar_no_custo`

A coluna `considerar_no_custo` existe e foi confirmada.

Definição:

`considerar_no_custo boolean NOT NULL DEFAULT true`

### Regra de cálculo do custo atual

Não utilizar média ponderada.

O custo atual é determinado pela última compra válida:

`custo unitário = custo_total / quantidade_comprada`

Uma compra é válida quando:
- Pertence ao ingrediente.
- `custo_total` não é NULL.
- `quantidade_comprada` é maior que zero.
- `considerar_no_custo = true`.
- Possui `created_at`.

As compras são ordenadas por `created_at DESC`.

Se não houver compra válida, o custo deve aparecer como não informado.

### Decisão sobre exclusão de pacotes

**Retirar do estoque:**
- Altera `unidades_estoque.ativo` para `false`.
- Mantém a compra válida no cálculo do custo.
- Preserva o histórico.

**Excluir por erro de cadastro:**
- Desativa o pacote.
- Altera somente a compra vinculada àquele pacote para `considerar_no_custo = false`.
- Mantém as demais compras válidas.
- Preserva o histórico.

## 6. RPC de cadastro de pacotes

Função existente:

`cadastrar_pacote_com_compra`

Parâmetros:

- `p_ingrediente_id uuid`
- `p_marca text`
- `p_quantidade numeric`
- `p_custo_total numeric`
- `p_situacao text`
- `p_tipo_armazenamento text`
- `p_localizacao text`
- `p_validade date`
- `p_data_abertura date`
- `p_observacoes text`
- `p_data_compra date`

### Funcionamento

- Obtém o usuário com `auth.uid()`.
- Valida os dados.
- Insere o pacote em `unidades_estoque`.
- Quando o custo é informado, registra a compra em `compras_ingredientes`.
- Quando o custo é NULL, não cria registro de compra.
- Retorna o ID do pacote.

### Alteração realizada em 09/12/2026

A função foi atualizada para também inserir uma movimentação na tabela `movimentacoes`.

Após o cadastro do pacote, registra:

- `usuario_id`
- `ingrediente_id`
- `unidade_estoque_id`
- `tipo = 'entrada'`
- `quantidade = p_quantidade`
- `observacoes`

A observação utiliza o conteúdo de `p_observacoes` ou, quando vazio, `Cadastro de pacote no estoque`.

As três operações acontecem na mesma transação:
1. Cadastro do pacote.
2. Registro da compra, quando existe custo.
3. Registro da entrada no histórico.

### Regra confirmada

Todo pacote cadastrado gera uma movimentação de entrada, inclusive:
- Pacotes sem preço informado.
- Pacotes que já existiam fisicamente antes da utilização do sistema.

### Teste realizado

**Resultado: SUCESSO.**

O usuário confirmou que o cadastro de pacote funcionou após a atualização da RPC.

## 7. RPC de exclusão por erro

Função:

`public.excluir_pacote_por_erro(p_unidade_estoque_id uuid)`

Características confirmadas:
- `SECURITY INVOKER`.
- `prosecdef = false`.
- Verifica o usuário autenticado.
- Verifica se o pacote está ativo e pertence ao usuário.
- Invalida somente a compra vinculada ao pacote.
- Desativa o pacote.
- Mantém o histórico.

## 8. Sistema de movimentações

Tabela existente:

`public.movimentacoes`

Estrutura confirmada:

| Coluna | Tipo |
|---|---|
| `id` | uuid |
| `usuario_id` | uuid |
| `ingrediente_id` | uuid |
| `unidade_estoque_id` | uuid |
| `producao_id` | uuid |
| `tipo` | text |
| `quantidade` | numeric |
| `observacoes` | text |
| `created_at` | timestamptz |
| `arquivada` | boolean |
| `arquivada_em` | timestamptz |

### Função existente

`registrar_movimentacao_estoque`

Parâmetros:
- `p_unidade_id uuid`
- `p_tipo text`
- `p_quantidade numeric`
- `p_observacoes text DEFAULT NULL`

Tipos aceitos atualmente:
- `entrada`
- `ajuste`
- `perda`

Funcionamento:
- Verifica autenticação.
- Verifica se o pacote pertence ao usuário e está ativo.
- Bloqueia a linha com `FOR UPDATE`.
- Atualiza a quantidade em `unidades_estoque`.
- Insere o registro em `movimentacoes`.
- Executa as duas operações na mesma transação.

Segurança confirmada:
- `SECURITY INVOKER`.
- `search_path = public`.

### Triggers

Foi verificado que existe somente o trigger:

`trg_updated_at`

Ele executa `atualizar_updated_at()` antes de atualizações em `unidades_estoque`.

Não existem triggers automáticos de registro de movimentações.

### Decisões sobre o histórico

A estrutura definida é:

- `unidades_estoque`: fonte do estoque físico.
- `compras_ingredientes`: histórico de compras e custos.
- `movimentacoes`: histórico de entradas, saídas, aberturas, consumos e ajustes.

Alteração do estoque e registro da movimentação devem ocorrer na mesma transação do banco.

Operações que devem gerar histórico:

| Operação | Registro |
|---|---|
| Cadastro de pacote | Entrada |
| Abertura de pacote | Abertura |
| Consumo manual | Saída |
| Consumo na produção | Consumo na produção |
| Ajuste de quantidade | Ajuste |
| Retirada do estoque | Retirada |
| Exclusão por erro cadastral | Não gera movimentação |

A exclusão por erro cadastral é uma correção de cadastro, não uma movimentação física.

### Estado atual da integração

- Cadastro de pacotes: integrado à tabela `movimentacoes` e testado com sucesso.
- Abertura de pacotes: integração pendente.
- Consumo manual: integração pendente.
- Consumo na produção: integração pendente.
- Ajustes: a RPC existente já contempla esse tipo.
- Perdas: a RPC existente já contempla esse tipo.
- Retirada do estoque: integração pendente.

A tela `js/movimentacoes.js` já possui estrutura de consulta do histórico e chamada à RPC `registrar_movimentacao_estoque`.

Atenção: a RPC atual aceita somente `entrada`, `ajuste` e `perda`. Os demais tipos ainda precisam ser avaliados antes de qualquer alteração.

## 9. Análise dos módulos JavaScript

### `js/ingredientes.js`

Funções principais:
- `carregarIngredientes()`
- `cadastrarIngrediente()`
- `cadastrarUnidade()`
- `calcularCustoAtual()`
- `renderizarTabela()`
- `renderizarEmbalagens()`
- `editarUnidade()`
- `salvarEdicaoUnidade()`
- `excluirUnidade()`
- `excluirIngrediente()`
- `abrirPacote()`
- `verificarVinculosHistoricos()`

As operações de cadastro, abertura, edição e retirada foram analisadas em relação ao registro de movimentações.

O cadastro de pacotes foi integrado por meio da RPC.

A integração das demais operações continua pendente.

### `js/producao.js`

A função `confirmarProducao()` ainda depende da implementação da função transacional de baixa do estoque.

Não considerar a baixa automática como concluída.

### `js/embalagens.js`

O módulo trabalha com a tabela `embalagens`.

A integração de consumo e movimentações de embalagens ainda precisa ser avaliada separadamente.

### `js/movimentacoes.js`

Possui estrutura de consulta e exibição do histórico, formulário de movimentações e chamada à RPC existente.

É necessário verificar a compatibilidade entre os tipos exibidos na interface e os tipos aceitos pela função SQL.

## 10. Exclusão de ingredientes — decisão pendente

O usuário escolheu apenas inativar ingredientes, sem apagar os registros históricos.

Comportamento desejado:
- Ingrediente inativado desaparece da lista de ingredientes ativos.
- Compras, movimentações, receitas e produções permanecem registradas.
- Pacotes vinculados não são apagados.
- Histórico continua disponível.

A coluna `ativo` da tabela `ingredientes` ainda não foi verificada.

**Não retomar essa implementação sem solicitação do usuário.**

## 11. Próxima etapa

O cadastro de pacotes já foi integrado ao histórico de movimentações e testado com sucesso.

O usuário deseja iniciar uma nova funcionalidade.

Aguardar a próxima solicitação antes de propor alterações.

Não reconstruir o sistema nem alterar funcionalidades já concluídas.