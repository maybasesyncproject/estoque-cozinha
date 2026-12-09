# CONTEXTO DO PROJETO — ESTOQUE-COZINHA

**Última atualização:** 09/12/2026  
**Repositório:** https://github.com/maybasesyncproject/estoque-cozinha  
**Branch:** `main`

## 1. OBJETIVO DO PROJETO

Sistema web de controle de estoque para cozinha/confeitaria, desenvolvido com:

- HTML, CSS e JavaScript modular.
- Supabase como banco de dados e serviço de autenticação.
- GitHub para versionamento e hospedagem do projeto.
- Desenvolvimento pelo VS Code.

O sistema controla ingredientes, embalagens, utensílios, receitas, produção, movimentações e relatórios.

## 2. ESTRUTURA DO PROJETO

Principais arquivos JavaScript:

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

O projeto já possui funcionalidades implementadas. Não reconstruir módulos nem substituir estruturas existentes sem necessidade.

## 3. REGRA DE CONTROLE DO ESTOQUE

O estoque de ingredientes é controlado individualmente por pacote ou recipiente.

Cada unidade pode possuir informações como:

- Ingrediente.
- Marca.
- Quantidade.
- Situação: aberto ou fechado.
- Localização.
- Validade.
- Data de abertura.
- Observações.
- Custo total, quando informado.
- Situação ativa ou inativa no estoque.

O sistema também apresenta informações consolidadas por ingrediente.

## 4. BANCO DE DADOS — INFORMAÇÕES CONFIRMADAS

### Tabela `compras_ingredientes`

Estrutura confirmada:

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | uuid | PK, geração automática |
| `usuario_id` | uuid | NOT NULL |
| `ingrediente_id` | uuid | NOT NULL |
| `unidade_estoque_id` | uuid | NULL |
| `quantidade_comprada` | numeric | NOT NULL |
| `custo_total` | numeric | NULL |
| `data_compra` | date | NOT NULL, padrão CURRENT_DATE |
| `observacoes` | text | NULL |
| `created_at` | timestamptz | NULL, padrão now() |

Relacionamentos confirmados:

- `ingrediente_id` referencia `ingredientes.id`, com `ON DELETE NO ACTION`.
- `unidade_estoque_id` referencia `unidades_estoque.id`, com `ON DELETE SET NULL`.
- `usuario_id` possui chave estrangeira.

### RPC `cadastrar_pacote_com_compra`

A função já existe e:

1. Verifica o usuário autenticado.
2. Valida a quantidade e o custo.
3. Cadastra o pacote em `unidades_estoque`.
4. Registra uma compra em `compras_ingredientes` somente quando `p_custo_total` não é NULL.
5. Vincula a compra ao pacote por `unidade_estoque_id`.
6. Retorna o ID do pacote.

O cadastro de pacote sem preço já foi implementado no JavaScript e enviado ao GitHub.

O campo de preço deixou de ser obrigatório. Quando não informado, o pacote é cadastrado sem gerar uma compra no histórico.

## 5. DECISÃO SOBRE O CÁLCULO DO CUSTO

Foi decidido abandonar a média ponderada.

**Regra aprovada: o custo atual do ingrediente será calculado com base na última compra válida.**

Cálculo:

`custo unitário = custo total da compra / quantidade comprada`

A compra considerada deverá:

- Pertencer ao ingrediente.
- Ter custo total informado.
- Ter quantidade comprada maior que zero.
- Ser válida para o cálculo.
- Ser a compra mais recente entre as compras válidas.

A ordenação prevista utiliza `created_at DESC`.

Se não existir compra válida, o sistema deverá exibir **"Não informado"**.

Compras antigas permanecem armazenadas como histórico.

## 6. PROBLEMA ATUAL: EXCLUSÃO DE PACOTES E CUSTO

Foi identificado que, ao retirar ou excluir um pacote, seu valor continua influenciando o custo atual.

A causa está na separação entre o estoque físico e o histórico de compras.

Não podemos simplesmente desconsiderar todas as compras vinculadas a pacotes inativos, porque:

- Um pacote pode ser consumido normalmente.
- Um pacote pode ser retirado do estoque por outros motivos.
- Essas situações não invalidam o preço da compra.

Foi aprovada a seguinte distinção:

| Operação | Efeito no custo |
|---|---|
| Pacote consumido normalmente | Mantém a compra válida |
| Pacote retirado normalmente | Mantém a compra válida |
| Pacote excluído por erro de cadastro | Desconsidera a compra |
| Pacote sem preço informado | Não possui compra vinculada |

### Solução proposta, ainda não implementada

Adicionar à tabela `compras_ingredientes` a coluna:

`considerar_no_custo boolean NOT NULL DEFAULT true`

Regras:

- `true`: compra participa do cálculo.
- `false`: compra permanece no histórico, mas não participa do cálculo.

A operação de exclusão por erro deverá:

1. Identificar a compra vinculada ao pacote por `unidade_estoque_id`.
2. Marcar `considerar_no_custo = false`.
3. Desativar o pacote no estoque.
4. Preservar o histórico da compra.

A operação deverá ser segura e atômica, preferencialmente por uma RPC específica, evitando que apenas uma das alterações seja concluída.

A retirada normal deverá continuar apenas desativando o pacote, sem alterar a validade da compra.

## 7. ESTADO ATUAL DA IMPLEMENTAÇÃO

Arquivo `js/ingredientes.js`:

- Cadastro de pacotes sem preço: implementado.
- Registro de compra somente quando existe custo: implementado pela RPC.
- Consulta de compras: implementada, mas ainda não inclui `created_at` nem `considerar_no_custo`.
- Cálculo de custo: ainda utiliza a função `calcularCustoMedio()`, baseada em média ponderada.
- Cabeçalho da tabela: ainda utiliza "Custo médio".
- Exclusão de pacote: atualmente desativa a unidade com `ativo = false`.
- Diferenciação entre retirada normal e exclusão por erro: ainda não implementada.
- Edição de pacote: não altera o histórico nem o custo da compra.

### Última etapa realizada

Foi consultada a estrutura das chaves estrangeiras de `compras_ingredientes`.

Resultado confirmou que `unidade_estoque_id` referencia `unidades_estoque.id` com `ON DELETE SET NULL`.

Foi proposta a seguinte alteração SQL:

```sql
ALTER TABLE public.compras_ingredientes
ADD COLUMN considerar_no_custo boolean NOT NULL DEFAULT true;
```

**IMPORTANTE: essa alteração ainda não foi confirmada como executada.**

O próximo passo é aguardar a confirmação do usuário sobre a execução desse SQL. Não presumir que a coluna já existe.

## 8. PRÓXIMAS TAREFAS

Ordem sugerida:

1. Confirmar a criação da coluna `considerar_no_custo`.
2. Verificar se a coluna foi criada corretamente.
3. Analisar as políticas RLS e permissões necessárias para atualizar compras.
4. Criar uma operação segura no banco para retirada normal e exclusão por erro.
5. Ajustar `js/ingredientes.js` para consultar `created_at` e `considerar_no_custo`.
6. Substituir o cálculo de média ponderada pelo custo da última compra válida.
7. Alterar o título da coluna de "Custo médio" para "Custo atual".
8. Exibir "Não informado" quando não houver compra válida.
9. Testar os diferentes cenários de cadastro, retirada e exclusão.

Não avançar para outras funcionalidades antes de validar essa implementação.

## 9. REGRAS OBRIGATÓRIAS PARA CONTINUAR O DESENVOLVIMENTO

- Trabalhar uma etapa por vez.
- Aguardar minha confirmação antes de avançar para a próxima etapa.
- Não presumir que uma alteração foi executada.
- Antes de modificar código, solicitar ou consultar a versão atual do arquivo.
- Não inventar nomes de tabelas, colunas, funções ou relacionamentos.
- Não modificar o banco sem explicar previamente o efeito da alteração.
- Preservar os dados existentes e o histórico de compras.
- Não reconstruir funcionalidades que já estão funcionando.
- Preferir alterações pontuais aos arquivos existentes.
- Ao fornecer código, indicar exatamente onde deve ser inserido ou substituído.
- Ao fornecer SQL, explicar o que ele faz e quais dados afeta.
- Após cada etapa, aguardar o resultado apresentado pelo usuário.

## 10. INSTRUÇÃO PARA O NOVO CHAT

Leia este contexto integralmente antes de propor alterações.

Estamos continuando o desenvolvimento do projeto ESTOQUE-COZINHA, não iniciando um projeto novo.

A tarefa atual é implementar corretamente a regra de custo baseada na última compra válida, distinguindo retiradas normais de exclusões por erro de cadastro.

Comece verificando comigo se a coluna `considerar_no_custo` já foi criada no Supabase. Não avance para alterações no JavaScript antes dessa confirmação.