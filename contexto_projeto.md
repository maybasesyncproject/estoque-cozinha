# CONTEXTO DO PROJETO — ESTOQUE-COZINHA

Estou desenvolvendo o sistema **ESTOQUE-COZINHA**, no GitHub (`maybasesyncproject/estoque-cozinha`, branch `main`).

## 1. Tecnologias
- HTML, CSS e JavaScript modular.
- Supabase para banco de dados e autenticação.
- Desenvolvimento pelo VS Code.

## 2. Estrutura JavaScript
Arquivos principais:
- `app.js`
- `auth.js`
- `supabase.js`
- `ingredientes.js`
- `embalagens.js`
- `utensilios.js`
- `movimentacoes.js`
- `producao.js`
- `receitas.js`
- `relatorios.js`
- `navegacao.js`
- `agenda.js`

## 3. Funcionalidades implementadas

### Estoque de ingredientes
- Cadastro de ingredientes sem duplicação por nome.
- Controle individual de pacotes e potes.
- Situação aberto/fechado.
- Armazenamento: ambiente, geladeira ou freezer.
- Localização, validade, data de abertura e observações.
- Consulta de quantidades consolidadas por ingrediente.
- Histórico de movimentações.

### Utensílios
- Cadastro, edição e exclusão física de registros.

### Receitas
- Cadastro e gerenciamento de receitas.
- Associação de ingredientes e quantidades.
- Cálculo de custos com base nas compras válidas.

### Produção
- Seleção de receitas cadastradas.
- Cálculo de quantidade produzida e custos.
- Baixa automática de estoque.
- Registro de movimentações.
- Histórico de produção com custo total.

### Agenda de encomendas
Implementada e testada:
- Cadastro de encomendas.
- Exibição no calendário.
- Visualização dos detalhes.
- Edição de encomendas e respectivos produtos.
- Exclusão de encomendas.
- Exclusão automática dos itens vinculados via `ON DELETE CASCADE`.
- Controle de cliente, telefone, data, horário, entrega, status, sinal, valor total e observações.
- Produtos com quantidade, custo estimado e valor cobrado.

## 4. Banco de dados — informações importantes

Tabelas utilizadas na agenda:
- `encomendas`
- `encomenda_itens`

Relacionamentos:
- `encomenda_itens.encomenda_id` referencia `encomendas.id` com `ON DELETE CASCADE`.
- `encomenda_itens.receita_id` referencia `receitas.id` com `ON DELETE SET NULL`.

A tabela `producoes` possui o campo `custo_total`.

Outras informações:
- O sistema utiliza `usuario_id` para relacionar os registros ao usuário autenticado.
- Existem políticas RLS para restringir o acesso aos próprios registros.
- Não presumir colunas, tabelas, funções RPC ou relacionamentos sem verificar o banco ou o código.

## 5. Regras para continuar o desenvolvimento

1. Primeiro, analise os arquivos atuais antes de propor alterações.
2. Não presuma que o código está igual a versões anteriores.
3. Faça alterações pequenas e específicas.
4. Informe exatamente qual trecho deve ser localizado e substituído.
5. Quando necessário, envie a função completa para substituição.
6. Preserve funcionalidades que já estão funcionando.
7. Não altere tabelas ou estruturas do banco sem necessidade comprovada.
8. Não invente nomes de campos, funções ou relacionamentos.
9. Não modifique outras funcionalidades sem autorização.
10. Não afirme que algo foi testado sem confirmação.

## 6. Forma de trabalho

- Respostas curtas e objetivas.
- Trabalhar uma etapa por vez.
- Evitar explicações longas e repetitivas.
- Aguardar minha confirmação após cada alteração.
- Não avançar para a próxima etapa antes de eu testar e confirmar a anterior.
- Economizar tokens.

**Objetivo:** continuar o desenvolvimento do ESTOQUE-COZINHA com segurança, analisando o código existente e implementando novas funcionalidades sem comprometer o que já está funcionando.