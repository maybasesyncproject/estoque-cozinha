# CONTEXTO DO PROJETO — ESTOQUE-COZINHA

**Última atualização:** 09/12/2026

## 1. Projeto

Sistema web de gerenciamento de estoque para cozinha/confeitaria.

**Tecnologias:** HTML, CSS, JavaScript modular e Supabase.

**Repositório:** https://github.com/maybasesyncproject/estoque-cozinha

**Branch:** `main`

## 2. Estrutura JavaScript

- `app.js`
- `auth.js`
- `embalagens.js`
- `ingredientes.js`
- `movimentacoes.js`
- `navegacao.js`
- `producao.js`
- `receitas.js`
- `relatorios.js`
- `supabase.js`
- `utensilios.js`

## 3. Regras de desenvolvimento

- Uma etapa por vez.
- Respostas curtas e objetivas.
- Economizar contexto.
- Verificar o código atual antes de alterar.
- Não presumir que alterações foram executadas.
- Não inventar tabelas, colunas ou relacionamentos.
- Preservar históricos e dados existentes.
- Aguardar confirmação dos testes antes de avançar.

## 4. Funcionalidades concluídas

### Ingredientes
- Cadastro de ingredientes.
- Controle individual de pacotes e potes.
- Estoque consolidado por ingrediente.
- Cadastro de compras e custos.
- Cálculo pelo custo unitário da última compra válida.
- Cadastro de pacotes integrado à RPC `cadastrar_pacote_com_compra`.
- Exclusão por erro cadastral com preservação do histórico.

### Movimentações
- Tabela `movimentacoes`.
- Consulta e exibição do histórico.
- RPC `registrar_movimentacao_estoque`.
- Cadastro de pacotes integrado ao histórico.
- Alteração de estoque e movimentação na mesma transação.

### Embalagens
- Cadastro.
- Pesquisa.
- Edição.
- Exclusão física.

Implementação realizada em `js/embalagens.js`. Teste informado como aparentemente bem-sucedido.

### Utensílios
- Cadastro.
- Pesquisa.
- Edição.
- Exclusão física definitiva.
- Formulário compartilhado.

Implementação em `js/utensilios.js`.

**Testado com sucesso pelo usuário em 09/12/2026.**

## 5. Banco de dados e regras importantes

### Compras

Tabela `compras_ingredientes`.

Coluna `considerar_no_custo` controla se a compra participa do cálculo.

Custo atual:

`custo_total / quantidade_comprada`

Considerar somente compras válidas, ordenadas por `created_at DESC`.

### Estoque

- `unidades_estoque`: fonte do estoque físico.
- `compras_ingredientes`: histórico de compras e custos.
- `movimentacoes`: histórico de alterações físicas.

### Exclusão de pacotes

**Retirada:** desativa o pacote e preserva a compra no cálculo.

**Erro cadastral:** desativa o pacote e invalida somente a compra vinculada.

### Segurança

As operações devem respeitar o usuário autenticado (`auth.uid()`) e as políticas RLS existentes.

## 6. Receitas — situação atual

Arquivo: `js/receitas.js`

### Funcionalidades existentes

- Cadastro de receitas.
- Categorias.
- Peso total.
- Rendimento e unidade.
- Modo de preparo.
- Observações.
- Ficha técnica.
- Associação de ingredientes.
- Remoção de ingredientes da ficha técnica.
- Pesquisa de receitas.

Tabelas utilizadas:
- `receitas`
- `receita_ingredientes`
- `ingredientes`

A tabela `receitas` possui a coluna `ativo`.

A listagem utiliza `ativo = true`.

### Alterações iniciadas em 09/12/2026

Foi acrescentado:
- Variável `receitaEmEdicaoId`.
- Botão Editar.
- Botão Excluir.
- Função `editarReceita()` para preencher o formulário.

Foi proposta a adaptação de `cadastrarReceita()` para utilizar `.update()` durante a edição, em vez de `.insert()`.

Também foi fornecida a função `excluirReceita()` para inativar receitas com `ativo = false`.

**Atenção: não há confirmação de que todas essas alterações foram aplicadas ou testadas.**

### Pendências da área de receitas

1. Verificar se o salvamento de edição está utilizando `.update()` corretamente.
2. Verificar se o botão volta ao texto "Cadastrar receita" após salvar ou cancelar.
3. Confirmar a implementação do evento `data-inativar`.
4. Confirmar a implementação da função `excluirReceita()`.
5. Testar edição de todos os campos.
6. Testar inativação de uma receita.
7. Verificar se receitas inativas desaparecem das seleções de produção.
8. Verificar se fichas técnicas e históricos de produção permanecem preservados.

**Decisão confirmada:** excluir receita significa inativar (`ativo = false`), nunca apagar definitivamente.

## 7. Movimentações — integrações pendentes

A RPC `registrar_movimentacao_estoque` aceita atualmente:

- `entrada`
- `ajuste`
- `perda`

Integrações ainda pendentes:

- Abertura de pacotes.
- Consumo manual.
- Consumo na produção.
- Retirada do estoque.

Ajustes e perdas já são contemplados pela RPC, mas precisam de verificação na interface.

### Produção

Arquivo: `js/producao.js`

A função `confirmarProducao()` ainda precisa de implementação transacional da baixa de ingredientes.

**Não considerar a baixa automática como concluída.**

## 8. Outras pendências

### Ingredientes
- Verificar a coluna `ativo` da tabela `ingredientes`.
- Implementação de inativação de ingredientes permanece pendente e não deve ser retomada sem solicitação.

### Movimentações
- Verificar compatibilidade entre os tipos apresentados na interface e os aceitos pelo banco.
- Implementar as operações pendentes com transações.

### Relatórios
- Verificar se os relatórios contemplam corretamente os históricos de compras, movimentações e produção.

## 9. Procedimento para continuar

1. Identificar a funcionalidade solicitada.
2. Consultar o arquivo atualizado no GitHub ou solicitar seu conteúdo.
3. Verificar o banco de dados quando necessário.
4. Fazer alterações pontuais.
5. Solicitar testes.
6. Atualizar este documento somente após confirmação do resultado.

**Não reconstruir funcionalidades já concluídas. Não escolher antecipadamente a próxima implementação.**
