# CONTEXTO DO PROJETO — ESTOQUE-COZINHA

**Última atualização:** 09/12/2026  
**Repositório:** https://github.com/maybasesyncproject/estoque-cozinha  
**Branch:** `main`  
**Ambiente:** VS Code + Live Server  
**Backend:** Supabase  
**Linguagem:** JavaScript, HTML, CSS e SQL

---

# 1. OBJETIVO DESTE DOCUMENTO

Este arquivo reúne o contexto técnico do projeto, as decisões tomadas, os problemas identificados e as tarefas pendentes.

Deve ser enviado no início de novas conversas para que o desenvolvimento continue sem precisar reconstruir todo o histórico.

## Regras obrigatórias para continuar o desenvolvimento

1. Ler este documento integralmente antes de propor alterações.
2. Não presumir nomes de tabelas, colunas, funções ou arquivos.
3. Conferir os arquivos atuais do GitHub antes de modificar códigos.
4. Não alterar funcionalidades que já estão funcionando sem necessidade.
5. Fazer alterações pequenas e isoladas, uma etapa por vez.
6. Não apagar nem modificar registros existentes sem autorização.
7. Não afirmar que uma alteração foi concluída sem confirmação de execução e teste.
8. Não modificar login ou dashboard sem necessidade comprovada.
9. Priorizar a correção do módulo de ingredientes.
10. Explicar claramente qual arquivo ou comando precisa ser alterado.
11. Aguardar confirmação do usuário após etapas que envolvam execução de SQL ou alterações manuais.
12. Preservar a compatibilidade entre HTML, JavaScript e Supabase.

O usuário prefere receber orientações passo a passo e utilizar links Raw do GitHub para consultar os arquivos, evitando colar grandes códigos na conversa.

---

# 2. DESCRIÇÃO DO PROJETO

O ESTOQUE-COZINHA é um sistema de gerenciamento de estoque para uma cozinha/confeitaria.

O sistema utiliza autenticação de usuários e banco de dados compartilhado no Supabase.

## Módulos existentes

- Login e autenticação.
- Dashboard.
- Ingredientes.
- Embalagens.
- Utensílios.
- Receitas.
- Produção.
- Movimentações.
- Relatórios.

## Estado atual conhecido

| Módulo | Situação |
|---|---|
| Login | Funcionando |
| Dashboard | Funcionando |
| Ingredientes | Implementado, mas apresenta problemas de cadastro e cálculo |
| Embalagens | Estrutura básica implementada; ainda não testada completamente |
| Utensílios | Estrutura básica implementada; ainda não testada completamente |
| Receitas | Estrutura básica implementada; ainda não testada completamente |
| Produção | Estrutura básica implementada; ainda não testada completamente |
| Movimentações | Estrutura básica implementada; ainda não testada completamente |
| Relatórios | Estrutura básica implementada; ainda não testada completamente |

**Prioridade atual: corrigir o módulo de ingredientes.**

Não considerar os módulos ainda não testados como plenamente funcionais.

---

# 3. REPOSITÓRIO E ESTRUTURA DE ARQUIVOS

**Repositório GitHub:**

https://github.com/maybasesyncproject/estoque-cozinha

**Branch principal:** `main`

**Pasta JavaScript:**

https://github.com/maybasesyncproject/estoque-cozinha/tree/main/js

**HTML principal:**

https://raw.githubusercontent.com/maybasesyncproject/estoque-cozinha/refs/heads/main/index.html

**Base dos arquivos Raw:**

https://raw.githubusercontent.com/maybasesyncproject/estoque-cozinha/refs/heads/main/js/

## Arquivos JavaScript conhecidos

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

## Organização desejada da pasta database

A pasta `database/` deve concentrar a documentação e os scripts do banco de dados.

Arquivos planejados:

**`database/estrutura_banco.json`**

Documentação da estrutura atual de todas as tabelas, incluindo:

- Colunas.
- Tipos de dados.
- Valores padrão.
- Campos que aceitam NULL.
- Chaves primárias.
- Chaves estrangeiras.
- Constraints.
- Índices.
- Políticas RLS.
- Triggers.

**`database/schema.sql`**

Scripts SQL versionados para criação e alteração de:

- Tabelas.
- Colunas.
- Relacionamentos.
- Funções.
- Triggers.
- Políticas de segurança.
- Índices.

A consulta geral de estrutura já foi preparada e fornecida ao usuário, mas ainda não há confirmação de que os resultados foram salvos no repositório.

Importante: `estrutura_banco.json` documenta o estado do banco. Não substitui um script SQL executável de criação.

---

# 4. BANCO DE DADOS SUPABASE

O banco já possui diversas tabelas criadas diretamente no painel do Supabase.

As seguintes tabelas foram confirmadas:

- `ingredientes`
- `unidades_estoque`
- `compras_ingredientes`

Existem outras tabelas, mas seus nomes e estruturas completas precisam ser documentados pela consulta geral do banco.

## Informações confirmadas sobre custos

Consulta executada em `information_schema.columns`:

| Tabela | Coluna | Tipo | Aceita NULL |
|---|---|---|---|
| compras_ingredientes | custo_total | numeric | Não, antes da alteração proposta |
| unidades_estoque | custo_total | numeric | Sim |

**Atenção:** foi preparado um SQL para permitir NULL em `compras_ingredientes.custo_total`, mas o usuário ainda não confirmou a execução.

Não assumir que essa alteração já foi aplicada.

---

# 5. REGRAS FUNCIONAIS DO ESTOQUE DE INGREDIENTES

Estas regras foram definidas pelo usuário e devem ser preservadas.

## 5.1. Cada pacote deve ser um registro individual

O sistema deve controlar cada pacote ou pote individualmente.

Cada registro deve preservar seus próprios dados:

- Ingrediente.
- Marca.
- Quantidade.
- Situação: aberto ou fechado.
- Localização.
- Validade.
- Data de abertura.
- Observações.
- Custo total, quando conhecido.

O sistema deve permitir:

1. Visualizar cada pacote individualmente.
2. Visualizar o total consolidado por ingrediente.
3. Identificar a marca e a quantidade de cada pacote.
4. Diferenciar pacotes abertos e fechados.
5. Identificar onde cada pacote está armazenado.

Não transformar os pacotes individuais em um único registro agregado.

## 5.2. Preço de compra opcional

O usuário precisa conseguir cadastrar um pacote mesmo sem saber quanto pagou por ele.

Comportamento desejado:

| Situação | Comportamento |
|---|---|
| Preço informado | Cadastrar pacote e registrar compra |
| Campo de preço vazio | Cadastrar pacote sem custo |
| Preço negativo | Rejeitar cadastro |
| Preço zero digitado explicitamente | Tratar conforme regra específica de preço informado, não confundir com campo vazio |

Um pacote sem preço deve ter:

`unidades_estoque.custo_total = NULL`

Um pacote sem preço não deve gerar um registro fictício de compra com custo de R$ 0,00.

A ausência de informação não significa custo zero.

## 5.3. Último preço válido como referência

O usuário deseja que os cálculos utilizem o último preço válido registrado para determinado ingrediente.

Não utilizar média ponderada das compras como referência principal.

A regra desejada é:

1. Localizar as compras do ingrediente.
2. Ignorar registros sem custo válido.
3. Identificar a compra válida mais recente.
4. Calcular o custo por unidade de medida.
5. Utilizar esse valor nos cálculos de receitas.

Fórmula:

`Custo unitário = custo_total / quantidade_comprada`

A conversão deve respeitar a unidade-base do ingrediente, como g, kg, ml, L ou unidade.

Se não existir histórico de preço válido, apresentar:

**Custo não informado.**

Nunca transformar ausência de preço em R$ 0,00.

A ordenação deve utilizar as colunas temporais reais existentes no banco. Não presumir nomes de colunas ou critérios de desempate.

---

# 6. PROBLEMAS IDENTIFICADOS NO MÓDULO DE INGREDIENTES

A análise anterior de `js/ingredientes.js` identificou os problemas abaixo.

O arquivo pode ter sido atualizado desde aquela análise. Sempre conferir a versão atual antes de modificar.

## 6.1. Campo de preço obrigatório

O formulário possui um campo identificado como:

`valorCompraUnidade`

Na análise anterior, ele estava configurado com:

`required`

Isso impede o cadastro de um pacote quando o usuário não sabe o preço.

**Correção necessária:**

Retirar o atributo `required` do campo de preço.

Não retirar obrigatoriedade dos outros campos sem necessidade.

## 6.2. Campo vazio sendo convertido para zero

O código anterior utilizava:

```javascript
const custoTotal = Number(
    document.getElementById("valorCompraUnidade").value
);
```

Problema:

Em JavaScript:

```javascript
Number("") === 0
```

Portanto, simplesmente remover `required` não resolve o problema.

O campo vazio precisa ser tratado como `null`.

Lógica desejada:

```javascript
const valorInformado = campo.value.trim();

const custoTotal = valorInformado === ""
    ? null
    : Number(valorInformado);
```

A validação deve:

- Aceitar `null`.
- Rejeitar valores não numéricos.
- Rejeitar valores negativos.
- Não transformar campo vazio em zero.

## 6.3. Função SQL de cadastro de pacotes

Foi consultada a definição da função:

`public.cadastrar_pacote_com_compra`

Assinatura encontrada:

```sql
CREATE OR REPLACE FUNCTION public.cadastrar_pacote_com_compra(
    p_ingrediente_id uuid,
    p_marca text,
    p_quantidade numeric,
    p_custo_total numeric,
    p_situacao text,
    p_tipo_armazenamento text DEFAULT NULL,
    p_localizacao text DEFAULT NULL,
    p_validade date DEFAULT NULL,
    p_data_abertura date DEFAULT NULL,
    p_observacoes text DEFAULT NULL,
    p_data_compra date DEFAULT CURRENT_DATE
)
RETURNS uuid
```

### Comportamento original

A função:

1. Obtém o usuário autenticado por `auth.uid()`.
2. Valida a quantidade.
3. Rejeita `p_custo_total IS NULL`.
4. Rejeita custo negativo.
5. Valida situação `aberto` ou `fechado`.
6. Insere o pacote em `unidades_estoque`.
7. Sempre insere uma compra em `compras_ingredientes`.
8. Retorna o ID do pacote.

Problemas:

- Não permite cadastrar pacote sem preço.
- Sempre cria um registro de compra.
- Não atende à regra de preço opcional.

### Correção proposta

A função deve:

1. Aceitar `p_custo_total = NULL`.
2. Continuar rejeitando custo negativo.
3. Inserir o pacote normalmente.
4. Inserir em `compras_ingredientes` somente quando `p_custo_total IS NOT NULL`.
5. Manter a assinatura e os parâmetros da RPC compatíveis com o JavaScript.
6. Não alterar registros antigos.

Foi fornecido anteriormente o seguinte comando:

```sql
ALTER TABLE public.compras_ingredientes
ALTER COLUMN custo_total DROP NOT NULL;
```

Também foi preparado um `CREATE OR REPLACE FUNCTION` com inserção condicional em `compras_ingredientes`.

**Estado: execução ainda não confirmada pelo usuário.**

Antes de reaplicar qualquer alteração, verificar a estrutura atual e a definição atual da função.

## 6.4. Cálculo atual utiliza média ponderada

Na análise anterior, a função:

`calcularCustoMedio(ingredienteId)`

fazia:

- Soma dos custos das compras.
- Soma das quantidades compradas.
- Divisão do custo total pela quantidade total.

Isso representa média ponderada.

O usuário deseja utilizar o último preço válido.

**Correção necessária:**

Substituir o cálculo pela busca da compra válida mais recente.

Também revisar o cabeçalho da tabela geral, que anteriormente mostrava:

`Custo médio`

Sugestão de novo nome:

`Último custo`

ou

`Custo de referência`

## 6.5. Consulta de compras incompleta

Na análise anterior, a consulta em `carregarIngredientes()` buscava somente:

- `ingrediente_id`
- `quantidade_comprada`
- `custo_total`

Não havia informação suficiente para identificar corretamente a compra mais recente.

**Correção necessária:**

Consultar a estrutura de `compras_ingredientes`, identificar a coluna de data e ajustar a consulta para recuperar o registro mais recente.

Não presumir que a coluna de data se chama `data_compra` sem conferir a estrutura atual.

## 6.6. Exibição do custo individual dos pacotes

Na análise anterior, a tabela de pacotes já exibia `-` quando `unidade.custo_total` era nulo ou indefinido.

Preservar esse comportamento.

Não exibir R$ 0,00 para pacotes sem custo informado.

---

# 7. OUTROS PROBLEMAS TÉCNICOS OBSERVADOS ANTERIORMENTE

Em uma análise anterior foram observadas possíveis inconsistências:

- `app.js` importava `supabase` como export nomeado, enquanto `supabase.js` aparentava exportar `default`.
- `auth.js` utilizava nomes `telaLogin` e `sistema`, enquanto outros arquivos aparentavam utilizar `telaLogin` e `aplicacao`.
- `app.js` utilizava `data-tela`, enquanto `navegacao.js` utilizava `data-aba`.
- `app.js` importava `carregarIngredientes`, enquanto o módulo aparentava exportar `iniciarIngredientes`.

**Essas observações podem estar desatualizadas.**

O usuário informou que login e dashboard estão funcionando.

Portanto:

- Não alterar esses módulos preventivamente.
- Não refatorar autenticação.
- Não modificar navegação ou dashboard sem identificar um erro atual e reproduzível.

---

# 8. PRÓXIMAS ETAPAS DO DESENVOLVIMENTO

Seguir a ordem abaixo.

## ETAPA 1 — Documentar o banco de dados

1. Executar a consulta geral de estrutura no SQL Editor do Supabase.
2. Obter o resultado de todas as tabelas do schema `public`.
3. Salvar o resultado em `database/estrutura_banco.json`.
4. Documentar tabelas, colunas, constraints, relacionamentos, índices, políticas e triggers.
5. Obter as definições das funções SQL/RPC utilizadas pelo sistema.
6. Organizar os scripts SQL em `database/schema.sql` ou arquivos separados.

## ETAPA 2 — Confirmar a função de cadastro

Verificar:

- Se `compras_ingredientes.custo_total` aceita NULL.
- Se `cadastrar_pacote_com_compra` aceita custo nulo.
- Se a função só registra compra quando existe preço informado.

Não presumir que o SQL anterior foi executado.

## ETAPA 3 — Corrigir o formulário de ingredientes

No arquivo `js/ingredientes.js`:

1. Remover `required` do campo de preço.
2. Tratar campo vazio como `null`.
3. Validar o preço somente quando informado.
4. Enviar `p_custo_total: null` para a RPC quando o campo estiver vazio.
5. Preservar as demais validações e informações do pacote.

## ETAPA 4 — Corrigir os cálculos de custos

1. Identificar as colunas reais da tabela de compras.
2. Recuperar a compra válida mais recente.
3. Calcular o custo por unidade de medida.
4. Aplicar as conversões corretas.
5. Exibir custo não informado quando não houver histórico válido.
6. Substituir a referência de média ponderada pelo último preço válido.
7. Revisar os rótulos da interface.

## ETAPA 5 — Testar o módulo de ingredientes

Testes necessários:

| Teste | Resultado esperado |
|---|---|
| Cadastrar pacote com preço | Pacote e compra registrados |
| Cadastrar pacote sem preço | Pacote registrado, sem compra fictícia |
| Cadastrar preço negativo | Cadastro rejeitado |
| Consultar ingrediente com histórico | Último preço válido utilizado |
| Consultar ingrediente sem histórico | Custo não informado |
| Cadastrar vários pacotes do mesmo ingrediente | Pacotes individuais preservados |
| Conferir total consolidado | Soma correta das quantidades |

Utilizar registros de teste quando possível.

Não excluir registros reais sem autorização.

---

# 9. ORIENTAÇÃO PARA NOVAS CONVERSAS

Ao iniciar uma nova conversa, enviar este arquivo e utilizar a seguinte instrução:

"Leia integralmente o CONTEXTO_PROJETO.md antes de propor qualquer alteração.

Considere as decisões registradas como requisitos do projeto.

Primeiro, verifique o estado atual dos arquivos e do banco que forem relevantes para a tarefa.

Não altere login nem dashboard, pois estão funcionando.

Continue a partir das pendências registradas no documento.

Trabalhe uma etapa por vez, explique o que será alterado e aguarde minha confirmação quando houver execução no Supabase ou alteração manual."

---

# 10. CONTROLE DE ATUALIZAÇÕES DESTE DOCUMENTO

Este arquivo representa o estado conhecido do projeto em 09/12/2026.

Ele não é atualizado automaticamente.

Sempre que uma etapa for concluída, atualizar este documento registrando:

- Alteração realizada.
- Arquivos modificados.
- Tabelas envolvidas.
- Comandos SQL executados.
- Resultado dos testes.
- Problemas ainda existentes.
- Próxima etapa.

Uma alteração só deve ser marcada como concluída após confirmação de execução e teste.

---

# 11. LISTA DE PENDÊNCIAS
Atualize a lista de pendências do `contexto_projeto.md` com as informações abaixo. Separei o que já foi concluído, a nova regra definida e o que ainda precisa ser feito.

## **Atualização da lista de pendências — ESTOQUE-COZINHA**

### **1. Concluído**

- Permitir cadastrar pacotes de ingredientes sem informar o preço de compra.
- Permitir que `custo_total` seja enviado como `NULL` na função `cadastrar_pacote_com_compra()`.
- Validar que o cadastro sem preço funcione corretamente. Teste realizado com sucesso.
- Identificar a causa do custo incorreto dos ingredientes: a função `calcularCustoMedio()` utiliza média ponderada de todas as compras, inclusive compras vinculadas a pacotes inativos.
- Confirmar que a tabela `compras_ingredientes` possui a coluna `created_at`.

### **2. Decisão de regra de negócio**

**O custo atual dos ingredientes deverá ser calculado com base na última compra válida.**

Regra definida:

1. Considerar somente compras com `custo_total` e `quantidade_comprada` válidos.
2. Identificar a compra mais recente utilizando `created_at DESC`.
3. Calcular o custo unitário dividindo o custo total pela quantidade comprada.
4. Não utilizar a média ponderada das compras anteriores.
5. Compras antigas devem permanecer no histórico, mas não interferir no custo atual.
6. Se não houver nenhuma compra com preço informado, o custo atual deverá ser apresentado como não informado.

Separar os conceitos:

- **Custo atual:** utilizado nos cálculos das receitas e da produção.
- **Histórico de compras:** preserva os valores e registros de compras anteriores.

### **3. Pendências de desenvolvimento**

- Substituir a lógica de `calcularCustoMedio()` pela lógica de última compra válida.
- Garantir que a ordenação utilize `created_at DESC`.
- Verificar o comportamento quando houver compras com o mesmo `created_at`.
- Corrigir a edição de pacotes para permitir alterar o preço de compra.
- Fazer com que a edição atualize corretamente o custo correspondente em `unidades_estoque` e `compras_ingredientes`.
- Preservar o histórico de compras sem gerar registros duplicados durante a edição.
- Verificar a exclusão de pacotes: pacotes inativos não devem apagar o histórico de compras.
- Testar o cálculo do custo atual após cadastro, edição e exclusão de pacotes.
- Testar ingredientes que nunca tiveram preço informado.

### **4. Pontos técnicos que precisam ser inspecionados antes das alterações**

- Estrutura completa de `compras_ingredientes`.
- Estrutura completa de `unidades_estoque`.
- Relacionamento entre as duas tabelas.
- Função `calcularCustoMedio()` em `js/ingredientes.js`.
- Função `salvarEdicaoUnidade()`.
- Função `excluirUnidade()`.
- Políticas RLS e permissões de atualização das tabelas.
- Eventuais funções SQL/RPC utilizadas na edição.

### **5. Observações para continuidade**

- Não alterar funcionalidades que já estão funcionando sem necessidade.
- Não excluir registros históricos para corrigir o cálculo.
- Não implementar a edição de preços antes de verificar a estrutura atual das tabelas e os relacionamentos.
- Fazer as alterações gradualmente, uma etapa por vez, testando cada modificação antes de avançar.

**Orientação para o novo chat:** comece pela inspeção de `calcularCustoMedio()` e da estrutura das tabelas. A primeira alteração deverá ser exclusivamente a implementação do cálculo pela última compra válida. A edição de pacotes será tratada em uma segunda etapa.