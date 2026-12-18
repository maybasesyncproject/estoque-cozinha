# **CONTEXTO DO PROJETO — ESTOQUE-COZINHA**

**Repositório:** `maybasesyncproject/estoque-cozinha`\
**Branch:** `main`\
**Tecnologias:** HTML, CSS, JavaScript modular e Supabase (banco de dados e autenticação).

## **1. Orientações para continuar o desenvolvimento**

- Respostas curtas e objetivas.
- Trabalhar uma etapa por vez.
- Analisar o código atual antes de propor alterações.
- Nunca presumir tabelas, colunas, funções, RPCs ou relacionamentos.
- Não alterar funcionalidades que já estão funcionando.
- Preservar dados, históricos e relacionamentos.
- Fazer alterações pequenas e indicar exatamente onde aplicar.
- Aguardar minha confirmação de teste antes de continuar.
- Não afirmar que algo funcionou sem confirmação.
- Economizar tokens e evitar explicações desnecessárias.
- Não fazer commit ou push.

## **2. Estrutura do projeto**

Principais módulos JavaScript:

- `app.js`
- `auth.js`
- `supabase.js`
- `navegacao.js`
- `ingredientes.js`
- `embalagens.js`
- `utensilios.js`
- `receitas.js`
- `producao.js`
- `movimentacoes.js`
- `relatorios.js`
- `agenda.js`
- `js/listaCompras.js`

O projeto possui módulos de cadastro, estoque, receitas, produção, movimentações, relatórios, agenda e lista de compras.

## **3. Ingredientes e estoque**

### **Cadastro de ingredientes**

- Não permite cadastrar ingredientes com nomes duplicados.
- Categorias incluem Farinhas, Açúcares, Chocolates, Laticínios, Gorduras, Frutas, Condimentos, Secos, Essências, Corantes, Aditivos e Outros.
- Unidades-base: g, ml e un.

### **Pacotes e potes**

O estoque é controlado individualmente por pacote/pote, com total consolidado por ingrediente.

Campos utilizados incluem:

- Marca.
- Quantidade.
- Situação: aberto ou fechado.
- Tipo de armazenamento: Ambiente, Geladeira ou Freezer.
- Localização.
- Validade.
- Data de abertura.
- Observações.
- Ativo.
- Custo total.

Funcionalidades implementadas:

- Adicionar pacotes a ingredientes existentes.
- Consultar pacotes individuais.
- Controlar quantidades abertas e fechadas.
- Registrar movimentações.
- Priorizar pacotes abertos nas baixas.
- Excluir pacotes zerados quando aplicável, sem excluir o ingrediente principal.

### **Melhorias futuras**

**1. Editar o valor do pacote na lista de ingredientes**

- Ao abrir a edição de um pacote, permitir alterar também o campo de valor/custo total do pacote.
- Conferir o formulário, a função de atualização e a estrutura atual do banco antes de implementar.
- Preservar o histórico de compras e os cálculos de custo.

**2. Duplicar pacotes**

- Na lista de pacotes de um ingrediente, adicionar uma opção para duplicar um pacote existente.
- Aproveitar os dados do pacote original para preencher o formulário de um novo pacote.
- Permitir revisar e ajustar os campos antes de salvar.
- Não duplicar registros de histórico ou movimentações.

## **4. Compras de ingredientes e custos**

Tabela `compras_ingredientes` possui, entre outros campos:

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

Regra de custo definida:

- Utilizar a última compra válida.
- Considerar somente compras com `considerar_no_custo = true`.
- Não utilizar média ponderada.
- O custo unitário é `custo_total / quantidade_comprada`.

Preservar essa regra durante alterações nos pacotes e nos custos.

## **5. Utensílios e embalagens**

- Cadastro implementado.
- Edição implementada.
- Exclusão física de utensílios implementada e testada.
- Funcionalidades existentes devem ser preservadas.

## **6. Receitas e fichas técnicas**

Tabela `receitas` possui, entre outros:

- `id`
- `usuario_id`
- `nome`
- `categoria`
- `peso_total_g`
- `rendimento_quantidade`
- `rendimento_unidade`
- `modo_preparo`
- `observacoes`
- `ativo`
- `created_at`
- `updated_at`

Tabela `receita_ingredientes` possui:

- `id`
- `usuario_id`
- `receita_id`
- `ingrediente_id`
- `quantidade`
- `observacoes`
- `created_at`
- `sub_receita_id`
- `unidade_utilizada`

### **Sub-receitas**

Implementado:

- Uma receita pode utilizar outra receita como componente.
- A ficha técnica aceita ingredientes normais ou sub-receitas.
- A unidade da sub-receita pode ser `g` ou `rendimento`.
- É possível adicionar mais de uma linha da mesma sub-receita.
- `sub_receita_id` possui FK para `receitas(id)` com `ON DELETE RESTRICT`.
- CHECK garante que somente `ingrediente_id` ou `sub_receita_id` seja preenchido.
- CHECK valida a unidade de utilização da sub-receita.

### **Cálculo de custos**

Implementado cálculo recursivo:

- Sub-receita por rendimento: custo total multiplicado pela quantidade de rendimentos utilizada.
- Sub-receita por gramas: custo total dividido pelo peso total da sub-receita e multiplicado pelas gramas utilizadas.
- Ciclos entre sub-receitas são detectados.
- Custo dos ingredientes utiliza a regra da última compra válida.

A ficha técnica exibe custos dos componentes e custo total da receita.

### **Ordenação alfabética**

Na função `mostrarDetalhesReceita()` de `receitas.js`, os componentes da ficha técnica são ordenados alfabeticamente por JavaScript usando `.sort()` e `localeCompare("pt-BR")`.

O `.order()` do Supabase não foi utilizado porque o nome exibido pode vir de duas relações diferentes: `ingredientes` ou `receitas`.

### **Melhorias futuras**

- Poder editar o ingrediente de uma linha da ficha técnica.
- Exibir a área de observações na ficha técnica.

## **7. Produção**

A produção utiliza a RPC:

`confirmar_producao_com_baixa`

Argumentos:

- `p_receita_id`
- `p_quantidade_receitas`
- `p_quantidade_produzida`
- `p_unidade_produzida`
- `p_observacoes`
- `p_custo_total`

### **Baixa recursiva de estoque**

**Implementada e testada com sucesso em 16/12/2026.**

Quando uma receita contém sub-receitas:

- A produção percorre todos os níveis da árvore de receitas.
- Sub-receita por rendimento consome a ficha técnica inteira, multiplicada pela quantidade utilizada.
- Sub-receita por gramas consome os ingredientes proporcionalmente ao peso total da sub-receita.
- Ingredientes repetidos são consolidados antes da baixa.
- A baixa considera os pacotes abertos primeiro.
- Mantém histórico em `producao_consumos` e `movimentacoes`.
- Preserva a proteção contra estoque insuficiente.
- Detecta ciclos entre sub-receitas.

O usuário confirmou que a produção com sub-receita realizou corretamente as baixas e registrou o histórico.

**Não modificar essa RPC sem necessidade comprovada.**

### **Melhoria futura**

Quando um pacote novo for aberto durante uma produção:

- O status do pacote deve mudar para `aberto`.
- A data de abertura deve ser o dia da produção.
- A data de validade deve ser calculada como dia da produção menos um dia.

Antes de implementar, conferir o fluxo atual de abertura de pacotes e a estrutura do banco.

## **8. Lista de compras**

A funcionalidade de lista de compras está implementada e funcionando.

### **Funcionalidades existentes**

- Adicionar ingredientes, utensílios e embalagens cadastrados.
- Adicionar produtos avulsos para mercado, limpeza, higiene e outros.
- Consolidar itens duplicados conforme categoria, produto e unidade.
- Editar itens pendentes.
- Excluir itens pendentes.
- Marcar itens individualmente como comprados.
- Registrar compras no estoque por meio da RPC `confirmar_item_lista_compras`.
- Consultar histórico de compras.
- Limpar histórico.
- Imprimir listas separadas entre Confeitaria e Casa.

### **Seleção múltipla**

Concluída e testada

Implementada localmente em `js/listaCompras.js`.

Funcionalidades:

- Selecionar itens individualmente por checkbox.
- Selecionar todos os itens pendentes.
- Exibir contador de itens selecionados.
- Exibir os botões de ação somente quando houver seleção.
- Marcar vários itens como comprados.
- Excluir vários itens de uma vez.
- Preservar as ações individuais existentes.

Detalhes técnicos:

- A seleção utiliza `Set` para armazenar os IDs.
- A compra em lote reutiliza a RPC `confirmar_item_lista_compras`, processando um item por vez.
- A exclusão em lote mantém os filtros `id`, `usuario_id` e `status = "pendente"`.
- Falhas individuais são contabilizadas sem interromper o processamento dos demais itens.

**Testes confirmados pelo usuário:**

- Compra em lote: funcionando.
- Atualização do estoque: funcionando.
- Histórico de compras: funcionando.
- Exclusão em lote: funcionando.
- Ações individuais: funcionando.

Não está pendente nenhuma implementação de seleção múltipla.

## **9. Agenda, relatórios e movimentações**

- Agenda de encomendas implementada.
- Relatórios implementados.
- Movimentações de estoque implementadas.
- Histórico de produção preservado.

## **10. Próximas implementações planejadas**

Ordem atual das melhorias:

1. **Pacotes de ingredientes:** permitir editar o valor/custo total do pacote diretamente na edição do pacote na lista de ingredientes.
2. **Pacotes de ingredientes:** adicionar opção para duplicar um pacote existente.
3. **Ficha técnica:** permitir editar o ingrediente de uma linha.
4. **Produção:** ao abrir um pacote novo proveniente da produção, definir status aberto, data de abertura como dia da produção e validade como dia da produção menos um dia.
5. **Ficha técnica:** exibir a área de observações.
6. **Receitas cadastradas:** adicionar coluna de valor.
7. **Categorias de receitas:** adicionar a categoria Pães.

## **11. Regra principal de desenvolvimento**

Antes de qualquer implementação:

1. Solicitar ou analisar o arquivo local atual correspondente.
2. Conferir a estrutura real do banco quando a alteração depender dela.
3. Identificar as funções e os trechos exatos que serão modificados.
4. Fazer uma alteração pequena por vez.
5. Aguardar o teste e a confirmação do usuário.
6. Somente depois avançar para a próxima etapa.

**Nunca utilizar versões antigas como se fossem necessariamente iguais às versões locais.**