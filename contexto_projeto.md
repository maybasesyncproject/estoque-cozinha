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

Repositório:
https://github.com/maybasesyncproject/estoque-cozinha

Branch: `main`.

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

A coluna `considerar_no_custo` foi criada e sua existência confirmada.

Definição:
```sql
considerar_no_custo boolean NOT NULL DEFAULT true
```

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

Existem duas operações distintas:

**Retirar do estoque:**
- Apenas altera `unidades_estoque.ativo` para `false`.
- Mantém a compra válida no cálculo do custo.
- Preserva o histórico.

**Excluir por erro de cadastro:**
- Desativa o pacote.
- Altera somente a compra vinculada àquele pacote para `considerar_no_custo = false`.
- Mantém as demais compras válidas.
- Preserva o histórico.

A decisão foi explicitamente confirmada pelo usuário.

## 6. RPC de cadastro

Já existe a função:

`cadastrar_pacote_com_compra`

Ela:
- Obtém o usuário com `auth.uid()`.
- Valida os dados.
- Insere o pacote em `unidades_estoque`.
- Quando o custo é informado, registra a compra vinculada ao pacote.
- Quando o custo é NULL, não cria registro de compra.

O cadastro de pacote sem preço já funciona.

## 7. RPC de exclusão por erro

Foi criada e validada a função:

`public.excluir_pacote_por_erro(p_unidade_estoque_id uuid)`

Características confirmadas:
- `SECURITY INVOKER`.
- `prosecdef = false`.
- Recebe `p_unidade_estoque_id uuid`.
- Verifica o usuário autenticado.
- Verifica se o pacote está ativo e pertence ao usuário.
- Invalida somente a compra vinculada ao pacote.
- Desativa o pacote.
- Mantém o histórico.

A consulta de validação retornou:

```json
[
  {
    "proname": "excluir_pacote_por_erro",
    "prosecdef": false,
    "argumentos": "p_unidade_estoque_id uuid"
  }
]
```

## 8. Alterações recentes em js/ingredientes.js

O usuário compartilhou o arquivo completo e aplicou as seguintes alterações:

### Consulta de compras

A consulta passou a incluir `considerar_no_custo`:

```js
.select("ingrediente_id, quantidade_comprada, custo_total, created_at, considerar_no_custo")
```

### Cálculo de custo atual

A função `calcularCustoAtual(ingredienteId)` passou a exigir:

```js
compra.considerar_no_custo === true
```

Além das validações anteriores.

### Função excluirUnidade

A função oferece duas opções por meio de `prompt`:

1. Retirar do estoque.
2. Excluir por erro de cadastro.

Foi corrigido o erro `usuario is not defined`, declarando:

```js
const usuario = window.usuarioAtual;

if (!usuario) {
    mostrarErro("Faça login novamente.");
    return;
}
```

### Resultado dos testes

O usuário confirmou:

- Correção de exclusão funcionando.
- Retirada normal funcionando.
- Exclusão por erro funcionando.
- Custo atual considerando somente compras válidas.

## 9. Exclusão de ingredientes — decisão pendente de implementação

O usuário tentou excluir o ingrediente `Farinha de Trigo Integral`, mas o sistema bloqueou a operação:

"Não é possível excluir 'Farinha de Trigo Integral'. Existem vínculos com: histórico de compras. O histórico será preservado."

Foi investigada a estrutura das chaves estrangeiras.

Resultado confirmado:

| Tabela | Coluna | Regra |
|---|---|---|
| `compras_ingredientes` | `ingrediente_id` | NO ACTION |
| `movimentacoes` | `ingrediente_id` | RESTRICT |
| `producao_consumos` | `ingrediente_id` | RESTRICT |
| `receita_ingredientes` | `ingrediente_id` | RESTRICT |
| `unidades_estoque` | `ingrediente_id` | CASCADE |

### Decisão do usuário

O usuário escolheu **apenas inativar o ingrediente**, sem apagar os registros históricos.

Comportamento desejado:
- Ingrediente inativado desaparece da lista de ingredientes ativos.
- Compras, movimentações, receitas e produções permanecem registradas.
- Pacotes vinculados não são apagados.
- Histórico continua disponível para consultas.

### Estado atual

Ainda NÃO foi verificado se `ingredientes` possui coluna `ativo`.

A consulta proposta foi:

```sql
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'ingredientes'
  AND column_name = 'ativo';
```

O usuário decidiu interromper esse processo e passar para outra funcionalidade.

**Não executar essa alteração nem retomar a inativação automaticamente.** O usuário pediu para deixar esse processo para depois.

## 10. Arquivo js/ingredientes.js

A versão completa foi compartilhada na conversa anterior.

Principais funções:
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

A função `excluirIngrediente()` atualmente ainda tenta excluir definitivamente o ingrediente, depois de verificar vínculos históricos. A inativação ainda não foi implementada.

## 11. Orientação para o próximo chat

Continuar o desenvolvimento do projeto existente.

Não reconstruir o sistema nem alterar funcionalidades já concluídas.

O usuário iniciará outro processo e informará a próxima tarefa.

Antes de começar:
1. Ler este contexto.
2. Identificar exatamente a nova solicitação.
3. Trabalhar uma etapa por vez.
4. Não retomar a inativação de ingredientes sem solicitação do usuário.