# CONTEXTO DO PROJETO — ESTOQUE-COZINHA
**Atualizado em 10/12/2026**

## 1. Projeto
Sistema web de controle de estoque e produção de cozinha/confeitaria.

- GitHub: https://github.com/maybasesyncproject/estoque-cozinha
- Branch: `main`
- Tecnologias: HTML, CSS, JavaScript modular e Supabase (banco e autenticação).
- Desenvolvimento no VS Code.

## 2. INSTRUÇÕES IMPORTANTES PARA CONTINUAR

**ECONOMIZAR A JANELA DE CONTEXTO: ela está sendo consumida muito rapidamente.**

- Respostas curtas e objetivas.
- Trabalhar uma etapa por vez.
- Não repetir decisões já confirmadas.
- Conferir o código atual antes de propor alterações.
- Não presumir que uma alteração foi feita ou testada.
- Não inventar tabelas, colunas, funções ou relacionamentos.
- Fazer alterações pequenas e pontuais.
- Preservar dados e históricos.
- Aguardar confirmação do teste antes de avançar.
- Não modificar funcionalidades que já estão funcionando sem necessidade.

## 3. Estrutura do sistema

Arquivos JS:
`app.js`, `auth.js`, `embalagens.js`, `ingredientes.js`, `movimentacoes.js`, `navegacao.js`, `producao.js`, `receitas.js`, `relatorios.js`, `supabase.js`, `utensilios.js`.

Módulos: ingredientes, embalagens, utensílios, receitas, produção, movimentações e relatórios.

## 4. Regras importantes do banco

- `unidades_estoque`: fonte do estoque físico. Cada pacote/pote é controlado individualmente.
- `compras_ingredientes`: histórico de compras e custos.
- `movimentacoes`: entradas, aberturas, saídas, consumo na produção, ajustes e retiradas.
- Alteração de estoque e registro da movimentação devem ocorrer na mesma transação.
- Exclusão por erro cadastral não representa movimentação física.
- RLS utiliza `usuario_id = auth.uid()` nas tabelas verificadas.

### Cálculo de custo
Utilizar o custo unitário da compra válida mais recente:
- `considerar_no_custo = true`;
- `custo_total` e `quantidade_comprada` válidos;
- ordenar por `created_at DESC`.

Não utilizar média ponderada.

## 5. Produção — situação atual

**Baixa de estoque funcionando e testada. Não alterar essa lógica.**

A função `confirmar_producao_com_baixa`:
- registra a produção;
- consome os ingredientes do estoque;
- prioriza pacotes abertos;
- considera validade e antiguidade;
- divide o consumo entre pacotes quando necessário;
- registra movimentações vinculadas à produção;
- desativa o pacote quando sua quantidade chega a zero, preservando o histórico de compra.

### Rendimento estimado
Alteração realizada e testada:
- título alterado para **Produção estimada**;
- cálculo: rendimento cadastrado na receita × quantidade de receitas;
- quantidade e unidade estimadas são enviadas ao histórico.

A tabela `receitas` já possui `rendimento_quantidade` e `rendimento_unidade`.

## 6. Próxima funcionalidade: custo estimado da produção

**Ainda não implementada.**

O usuário quer exibir o custo estimado em dois lugares:

1. Na conferência dos ingredientes antes de confirmar a produção.
2. No histórico de produções, após confirmar.

Regras:
- calcular com base nas quantidades necessárias de cada ingrediente;
- utilizar o custo unitário válido mais recente;
- respeitar `considerar_no_custo = true`;
- multiplicar conforme a quantidade de receitas produzidas;
- se faltar custo de algum ingrediente, sinalizar custo incompleto, sem considerar como R$ 0,00;
- preservar a baixa de estoque e os históricos existentes.

**Antes de começar:** conferir a versão atualizada do `producao.js`. Na última consulta, o GitHub ainda não refletia as alterações de rendimento que o usuário já havia testado. Confirmar que a versão testada foi publicada antes de editar.

## 7. Funcionalidades concluídas e testadas

- Cadastro e controle individual de pacotes de ingredientes.
- Histórico de compras e custos.
- Movimentações de estoque.
- Edição e exclusão de embalagens.
- Edição e exclusão definitiva de utensílios.
- Cadastro e edição de receitas.
- Baixa de estoque na produção.
- Desativação automática de pacote com quantidade zero.
- Cálculo e registro da produção estimada.

