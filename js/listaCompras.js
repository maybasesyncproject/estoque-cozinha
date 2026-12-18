
import supabaseClient from "./supabase.js";

let ingredientes = [];
let utensilios = [];
let embalagens = [];
let itemEmEdicao = null;
let itensSelecionados = new Set();

export async function iniciarListaCompras() {
    const container = document.getElementById("conteudoListaCompras");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Ingredientes com estoque vazio</h2>
            <div id="ingredientesSemEstoque">Carregando...</div>
        </div>

        <div class="painel">
            <h2>Adicionar à lista de compras</h2>

            <form id="formListaCompras" class="formulario">

                <div class="campo">
                    <label>Tipo de item</label>
                    <select id="tipoItemLista" required>
                        <option value="cadastro">Produto cadastrado</option>
                        <option value="avulso">Produto avulso</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Categoria</label>
                    <select id="categoriaLista" required></select>
                </div>

                <div class="campo" id="campoProdutoLista">
                    <label>Produto</label>
                    <select id="produtoLista" required>
                        <option value="">Selecione</option>
                    </select>
                </div>

                <div class="campo" id="campoNomeAvulso" hidden>
                    <label>Nome do produto</label>
                    <input type="text" id="nomeAvulsoLista">
                </div>

                <div class="campo">
                    <label>Quantidade</label>
                    <input type="number" id="quantidadeLista"
                        min="0.001" step="any" required>
                </div>

                <div class="campo">
                    <label>Unidade</label>
                    <input type="text" id="unidadeLista"
                        placeholder="Ex.: kg, g, un, pacote" required>
                </div>

                <div class="campo">
                    <label>Valor unitário/Kg (R$)</label>
                    <input type="number" id="valorLista"
                        min="0" step="0.01" placeholder="Opcional">
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacoesLista">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Adicionar à lista
                    </button>
                </div>
            </form>
        </div>

        <div class="painel">
            <h2>Compras pendentes</h2>
            <button type="button" class="btn" id="imprimirListaCompras">
                Imprimir listas
            </button>
            <div id="itensPendentesLista">
                Carregando...
            </div>
        </div>
        <div class="painel">
            <h2>Histórico de Compras</h2>
            <button type="button" class="btn" id="limparHistoricoCompras">
                Limpar histórico
            </button>
            
            <div id="historicoCompras">
                Carregando...
            </div>
        </div>
    `;

    document.getElementById("tipoItemLista")
        .addEventListener("change", atualizarFormulario);

    document.getElementById("categoriaLista")
        .addEventListener("change", atualizarProdutos);

    document.getElementById("produtoLista")
        .addEventListener("change", preencherUnidade);

    document.getElementById("formListaCompras")
        .addEventListener("submit", salvarItemLista);

    document.getElementById("itensPendentesLista")
    .addEventListener("change", evento => {
        if (evento.target.matches("[data-selecionar-item]")) {
            const id = evento.target.dataset.selecionarItem;

            if (evento.target.checked) {
                itensSelecionados.add(id);
            } else {
                itensSelecionados.delete(id);
            }

            atualizarControlesSelecao();
        }

        if (evento.target.matches("[data-selecionar-todos]")) {
            const checkboxes = document.querySelectorAll(
                "[data-selecionar-item]"
            );

            checkboxes.forEach(checkbox => {
                checkbox.checked = evento.target.checked;

                if (checkbox.checked) {
                    itensSelecionados.add(checkbox.dataset.selecionarItem);
                } else {
                    itensSelecionados.delete(checkbox.dataset.selecionarItem);
                }
            });

            atualizarControlesSelecao();
        }
    });

    document.getElementById("itensPendentesLista")
        .addEventListener("click", evento => {

            const botaoComprarSelecionados = evento.target.closest("#comprarSelecionados");
            const botaoExcluirSelecionados = evento.target.closest("#excluirSelecionados");
            const botaoComprar = evento.target.closest("[data-comprar-item]");
            const botaoEditar = evento.target.closest("[data-editar-item]");
            const botaoExcluir = evento.target.closest("[data-excluir-item]");

            
            if (botaoComprarSelecionados) {
                comprarItensSelecionados();
                return;
            }

            if (botaoExcluirSelecionados) {
                excluirItensSelecionados();
                return;
            }

            if (botaoComprar) {
                confirmarCompraItem(botaoComprar.dataset.comprarItem, botaoComprar);
                return;
            }

            if (botaoEditar) {
                prepararEdicaoItem(botaoEditar.dataset.editarItem);
                return;
            }

            if (botaoExcluir) {
                excluirItemLista(botaoExcluir.dataset.excluirItem);
            }
        });

    document.getElementById("limparHistoricoCompras")
        .addEventListener("click", limparHistoricoCompras);

    document.getElementById("imprimirListaCompras")
        .addEventListener("click", imprimirListaCompras);

    await carregarCadastros();
    await carregarIngredientesSemEstoque();
    await carregarPendentes();
    carregarHistoricoCompras();
    atualizarFormulario();
}

async function carregarCadastros() {
    const usuario = window.usuarioAtual;

    if (!usuario?.id) return;

    const consultas = await Promise.all([
        supabaseClient.from("ingredientes")
            .select("id,nome,unidade_base")
            .eq("usuario_id", usuario.id)
            .order("nome"),

        supabaseClient.from("utensilios")
            .select("id,nome")
            .eq("usuario_id", usuario.id)
            .order("nome"),

        supabaseClient.from("embalagens")
            .select("id,nome,unidade")
            .eq("usuario_id", usuario.id)
            .order("nome")
    ]);

    if (consultas.some(resultado => resultado.error)) {
        console.error("Erro ao carregar cadastros:", consultas);
        alert("Erro ao carregar os produtos cadastrados.");
        return;
    }

    ingredientes = consultas[0].data || [];
    utensilios = consultas[1].data || [];
    embalagens = consultas[2].data || [];
}

function atualizarFormulario() {
    const tipo = document.getElementById("tipoItemLista").value;
    const campoProduto = document.getElementById("campoProdutoLista");
    const campoNome = document.getElementById("campoNomeAvulso");
    const produto = document.getElementById("produtoLista");
    const nome = document.getElementById("nomeAvulsoLista");
    const categoria = document.getElementById("categoriaLista");

    if (tipo === "cadastro") {
        campoProduto.hidden = false;
        campoNome.hidden = true;
        produto.required = true;
        nome.required = false;

        categoria.innerHTML = `
            <option value="ingrediente">Ingredientes</option>
            <option value="utensilio">Utensílios</option>
            <option value="embalagem">Embalagens</option>
        `;
    } else {
        campoProduto.hidden = true;
        campoNome.hidden = false;
        produto.required = false;
        nome.required = true;

        categoria.innerHTML = `
            <option value="mercado">Mercado</option>
            <option value="limpeza">Limpeza</option>
            <option value="higiene">Higiene</option>
            <option value="outros">Outros</option>
        `;
    }

    atualizarProdutos();
}

function atualizarProdutos() {
    const categoria = document.getElementById("categoriaLista").value;
    const produto = document.getElementById("produtoLista");

    let lista = [];

    if (categoria === "ingrediente") lista = ingredientes;
    if (categoria === "utensilio") lista = utensilios;
    if (categoria === "embalagem") lista = embalagens;

    produto.innerHTML = `
        <option value="">Selecione um produto</option>
        ${lista.map(item => `
            <option value="${item.id}">${escaparHTML(item.nome)}</option>
        `).join("")}
    `;

    preencherUnidade();
}

function preencherUnidade() {
    const categoria = document.getElementById("categoriaLista").value;
    const id = document.getElementById("produtoLista").value;

    let item = [];

    if (categoria === "ingrediente") item = ingredientes;
    if (categoria === "utensilio") item = utensilios;
    if (categoria === "embalagem") item = embalagens;

    const selecionado = item.find(produto => produto.id === id);

    const unidade = categoria === "ingrediente"
        ? selecionado?.unidade_base
        : categoria === "embalagem"
            ? selecionado?.unidade
            : "un";

    document.getElementById("unidadeLista").value = unidade || "";
}

async function carregarIngredientesSemEstoque() {
    const container = document.getElementById("ingredientesSemEstoque");
    const usuario = window.usuarioAtual;

    if (!usuario?.id) return;

    const { data, error } = await supabaseClient
        .from("ingredientes")
        .select(`
            id,
            nome,
            unidades_estoque (
                quantidade,
                ativo
            )
        `)
        .eq("usuario_id", usuario.id)
        .order("nome");

    if (error) {
        console.error(error);
        container.innerHTML = "Erro ao carregar ingredientes.";
        return;
    }

    const vazios = (data || []).filter(item => {
        const total = (item.unidades_estoque || [])
            .filter(p => p.ativo !== false)
            .reduce((soma, p) => soma + Number(p.quantidade || 0), 0);

        return total <= 0;
    });

    container.innerHTML = vazios.length
        ? `
            <ul style="padding-left: 20px; margin-left: 0;">
                ${vazios.map(item => `
                    <li style="margin-bottom: 8px;">
                    ${escaparHTML(item.nome)} 
                    </li>
                `).join("")}
            </ul>
        `
        : "<p>Nenhum ingrediente com estoque vazio.</p>";
}

async function carregarPendentes() {
    const usuario = window.usuarioAtual;
    const container = document.getElementById("itensPendentesLista");

    if (!usuario?.id) return;

    const { data, error } = await supabaseClient
        .from("lista_compras")
        .select("*")
        .eq("usuario_id", usuario.id)
        .eq("status", "pendente")
        .order("nome_produto", { ascending: true });

    if (error) {
        console.error(error);
        container.innerHTML = "Erro ao carregar a lista.";
        return;
    }

    if (!data?.length) {
        container.innerHTML = "<p>Nenhum item pendente.</p>";
        return;
            }
        container.innerHTML = `
            <div style="margin-bottom: 15px;">
                <label>
                    <input type="checkbox" data-selecionar-todos>
                    Selecionar todos
                </label>

                <span id="contadorSelecionados" style="margin-left: 12px;">
                    0 selecionados
                </span>

                <div id="acoesSelecao" style="display: none; margin-top: 12px;">
                    <button type="button" class="btn" id="comprarSelecionados">
                        Marcar selecionados como comprados
                    </button>

                    <button type="button" class="btn" id="excluirSelecionados">
                        Excluir selecionados
                    </button>
                </div>
            </div>

            <div class="tabela-responsiva">
                <table>
                    <thead>
                        <tr>
                            <th>Selecionar</th>
                            <th>Produto</th>
                            <th>Categoria</th>
                            <th>Quantidade</th>
                            <th>Valor unitário/kg</th>
                            <th>Subtotal</th>
                            <th>Observações</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map(item => `
                            <tr>
                                <td>
                                    <input
                                        type="checkbox"
                                        data-selecionar-item="${item.id}"
                                        ${itensSelecionados.has(item.id) ? "checked" : ""}
                                    >
                                </td>
                                <td>${escaparHTML(item.nome_produto)}</td>
                                <td>${escaparHTML(item.categoria)}</td>
                                <td>${item.quantidade} ${escaparHTML(item.unidade || "")}</td>
                                <td>${formatarValor(item.valor_unitario)}</td>
                                <td>${formatarValor(
                                    item.valor_unitario === null
                                        ? null
                                        : Number(item.quantidade) *
                                        (item.unidade?.toLowerCase() === "g" ? 0.001 : 1) *
                                        Number(item.valor_unitario)
                                )}</td>
                                <td>${escaparHTML(item.observacoes || "")}</td>
                                <td>
                                    <button
                                        type="button"
                                        class="btn"
                                        data-comprar-item="${item.id}">
                                        Comprado
                                    </button>
                                    <button
                                        type="button"
                                        class="btn"
                                        data-editar-item="${item.id}">
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        class="btn"
                                        data-excluir-item="${item.id}">
                                        Excluir
                                    </button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;

        atualizarControlesSelecao();
}

async function confirmarCompraItem(id, botao) {
    if (!confirm("Confirma que este item foi comprado?")) {
        return;
    }

    botao.disabled = true;

    const { error } = await supabaseClient.rpc(
        "confirmar_item_lista_compras",
        {
            p_lista_id: id
        }
    );

    if (error) {
        console.error("Erro ao confirmar compra:", error);
        alert("Não foi possível confirmar a compra: " + error.message);
        botao.disabled = false;
        return;
    }

    await carregarPendentes();
    await carregarIngredientesSemEstoque();

    alert("Compra confirmada e estoque atualizado.");
}

async function comprarItensSelecionados() {
    const ids = [...itensSelecionados];

    if (!ids.length) return;

    if (!confirm(`Confirma a compra de ${ids.length} itens selecionados?`)) {
        return;
    }

    let sucessos = 0;
    let falhas = 0;

    for (const id of ids) {
        const { error } = await supabaseClient.rpc(
            "confirmar_item_lista_compras",
            { p_lista_id: id }
        );

        if (error) {
            console.error(`Erro ao comprar item ${id}:`, error);
            falhas++;
        } else {
            sucessos++;
            itensSelecionados.delete(id);
        }
    }

    await carregarPendentes();
    await carregarIngredientesSemEstoque();
    await carregarHistoricoCompras();

    alert(
        `${sucessos} item(ns) comprado(s).` +
        (falhas ? ` ${falhas} item(ns) não puderam ser comprados.` : "")
    );
}

async function prepararEdicaoItem(id) {
    const usuario = window.usuarioAtual;

    if (!usuario?.id) return;

    const { data, error } = await supabaseClient
        .from("lista_compras")
        .select("*")
        .eq("id", id)
        .eq("usuario_id", usuario.id)
        .eq("status", "pendente")
        .single();

    if (error || !data) {
        console.error(error);
        alert("Não foi possível carregar o item.");
        return;
    }

    itemEmEdicao = data;

    document.getElementById("tipoItemLista").value = data.tipo_item;
    atualizarFormulario();

    document.getElementById("categoriaLista").value = data.categoria;
    atualizarProdutos();

    if (data.tipo_item === "cadastro") {
        document.getElementById("produtoLista").value = data.produto_id;
    } else {
        document.getElementById("nomeAvulsoLista").value = data.nome_produto;
    }

    document.getElementById("quantidadeLista").value = data.quantidade;
    document.getElementById("unidadeLista").value = data.unidade;
    document.getElementById("valorLista").value = data.valor_unitario ?? "";
    document.getElementById("observacoesLista").value = data.observacoes ?? "";

    document.getElementById("formListaCompras").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

async function excluirItemLista(id) {
    const usuario = window.usuarioAtual;

    if (!usuario?.id) return;

    if (!confirm("Deseja excluir este item da lista de compras?")) {
        return;
    }

    const { error } = await supabaseClient
        .from("lista_compras")
        .delete()
        .eq("id", id)
        .eq("usuario_id", usuario.id)
        .eq("status", "pendente");

    if (error) {
        console.error(error);
        alert("Não foi possível excluir o item.");
        return;
    }

    await carregarPendentes();

    alert("Item excluído da lista.");
}

async function excluirItensSelecionados() {
    const usuario = window.usuarioAtual;
    const ids = [...itensSelecionados];

    if (!usuario?.id || !ids.length) return;

    if (!confirm(`Deseja excluir ${ids.length} itens selecionados?`)) {
        return;
    }

    let sucessos = 0;
    let falhas = 0;

    for (const id of ids) {
        const { error } = await supabaseClient
            .from("lista_compras")
            .delete()
            .eq("id", id)
            .eq("usuario_id", usuario.id)
            .eq("status", "pendente");

        if (error) {
            console.error(`Erro ao excluir item ${id}:`, error);
            falhas++;
        } else {
            sucessos++;
            itensSelecionados.delete(id);
        }
    }

    await carregarPendentes();

    alert(
        `${sucessos} item(ns) excluído(s).` +
        (falhas ? ` ${falhas} item(ns) não puderam ser excluídos.` : "")
    );
}


async function salvarItemLista(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;
    if (!usuario?.id) return;

    const tipo = document.getElementById("tipoItemLista").value;
    const categoria = document.getElementById("categoriaLista").value;
    const quantidade = Number(document.getElementById("quantidadeLista").value);
    const unidade = document.getElementById("unidadeLista").value.trim();
    const valorTexto = document.getElementById("valorLista").value;
    const valorUnitario = valorTexto === "" ? null : Number(valorTexto);
    const observacoes = document.getElementById("observacoesLista").value.trim();

    const produtoId = tipo === "cadastro"
        ? document.getElementById("produtoLista").value
        : null;

    const nomeProduto = tipo === "cadastro"
        ? document.getElementById("produtoLista").selectedOptions[0]?.textContent.trim()
        : document.getElementById("nomeAvulsoLista").value.trim();

    if (!nomeProduto || !quantidade || quantidade <= 0 || !unidade) {
        alert("Preencha o produto, a quantidade e a unidade.");
        return;
    }

    if (tipo === "cadastro" && !produtoId) {
        alert("Selecione um produto.");
        return;
    }

    if (valorUnitario !== null && (!Number.isFinite(valorUnitario) || valorUnitario < 0)) {
        alert("Informe um valor unitário válido.");
        return;
    }

    const dadosItem = {
        tipo_item: tipo,
        categoria,
        produto_id: produtoId,
        nome_produto: nomeProduto,
        quantidade,
        unidade,
        valor_unitario: valorUnitario,
        observacoes
    };

    // MODO DE EDIÇÃO
    if (itemEmEdicao) {
        const { error } = await supabaseClient
            .from("lista_compras")
            .update(dadosItem)
            .eq("id", itemEmEdicao.id)
            .eq("usuario_id", usuario.id)
            .eq("status", "pendente");

        if (error) {
            console.error(error);
            alert("Não foi possível atualizar o item.");
            return;
        }

        itemEmEdicao = null;

        document.getElementById("formListaCompras").reset();
        atualizarFormulario();
        await carregarPendentes();

        alert("Item atualizado com sucesso.");
        return;
    }

    // MODO DE INCLUSÃO
    const { data: pendentes, error: erroBusca } = await supabaseClient
        .from("lista_compras")
        .select("id, tipo_item, produto_id, nome_produto, quantidade, unidade, valor_unitario, observacoes")
        .eq("usuario_id", usuario.id)
        .eq("categoria", categoria)
        .eq("status", "pendente");

    if (erroBusca) {
        console.error(erroBusca);
        alert("Erro ao verificar itens pendentes.");
        return;
    }

    const unidadeNormalizada = unidade.toLowerCase();

    const existente = (pendentes || []).find(item => {
        if (item.tipo_item !== tipo) return false;
        if ((item.unidade || "").trim().toLowerCase() !== unidadeNormalizada) return false;

        if (tipo === "cadastro") {
            return item.produto_id === produtoId;
        }

        return item.nome_produto.trim().toLowerCase() === nomeProduto.toLowerCase();
    });

    let erro;

    if (existente) {
        const maiorValor = existente.valor_unitario === null
            ? valorUnitario
            : valorUnitario === null
                ? Number(existente.valor_unitario)
                : Math.max(Number(existente.valor_unitario), valorUnitario);

        const resultado = await supabaseClient
            .from("lista_compras")
            .update({
                quantidade: Number(existente.quantidade) + quantidade,
                valor_unitario: maiorValor,
                observacoes: observacoes || existente.observacoes
            })
            .eq("id", existente.id)
            .eq("usuario_id", usuario.id);

        erro = resultado.error;

    } else {
        const resultado = await supabaseClient
            .from("lista_compras")
            .insert({
                usuario_id: usuario.id,
                ...dadosItem,
                status: "pendente"
            });

        erro = resultado.error;
    }

    if (erro) {
        console.error(erro);
        alert("Não foi possível salvar o item.");
        return;
    }

    document.getElementById("formListaCompras").reset();
    atualizarFormulario();
    await carregarPendentes();

    alert("Item adicionado à lista.");
}



function formatarValor(valor) {
    if (valor === null || valor === undefined) return "—";

    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

async function carregarHistoricoCompras() {
    const container = document.getElementById("historicoCompras");

    const { data, error } = await supabaseClient
        .from("lista_compras")
        .select("*")
        .eq("status", "comprado")
        .order("data_compra", { ascending: false })
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erro ao carregar histórico:", error);
        container.innerHTML = "Erro ao carregar histórico.";
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = "Nenhuma compra registrada.";
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Quantidade</th>
                    <th>Valor unitário</th>
                    <th>Subtotal</th>
                    <th>Data da compra</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(item => {
        const subtotal = item.valor_unitario === null
            ? null
            : Number(item.quantidade) *
            (["g", "ml"].includes(item.unidade?.toLowerCase()) ? 0.001 : 1) *
            Number(item.valor_unitario);

        return `
                        <tr>
                            <td>${escaparHTML(item.nome_produto)}</td>
                            <td>${escaparHTML(item.categoria)}</td>
                            <td>${item.quantidade} ${escaparHTML(item.unidade || "")}</td>
                            <td>${formatarValor(item.valor_unitario)}</td>
                            <td>${formatarValor(subtotal)}</td>
                            <td>${item.data_compra
                ? item.data_compra.split("-").reverse().join("/")
                : "-"}</td>
                        </tr>
                    `;
    }).join("")}
            </tbody>
        </table>
    `;
}

async function limparHistoricoCompras() {
    const confirmar = confirm(
        "Deseja excluir todo o histórico de compras? Essa ação não pode ser desfeita."
    );

    if (!confirmar) return;

    const { error } = await supabaseClient
        .from("lista_compras")
        .delete()
        .eq("status", "comprado");

    if (error) {
        console.error("Erro ao limpar histórico:", error);
        alert("Não foi possível limpar o histórico: " + error.message);
        return;
    }

    await carregarHistoricoCompras();

    alert("Histórico de compras limpo.");
}


async function imprimirListaCompras() {
    const usuario = window.usuarioAtual;

    if (!usuario?.id) return;

    const { data, error } = await supabaseClient
        .from("lista_compras")
        .select("*")
        .eq("usuario_id", usuario.id)
        .eq("status", "pendente")
        .order("nome_produto");

    if (error) {
        console.error("Erro ao buscar itens para impressão:", error);
        alert("Não foi possível carregar a lista de compras.");
        return;
    }

    const itens = data || [];

    const categorias = {
        ingrediente: "Ingredientes",
        utensilio: "Utensílios",
        embalagem: "Embalagens",
        mercado: "Mercado",
        limpeza: "Limpeza",
        higiene: "Higiene",
        outros: "Outros"
    };

    function calcularTotal(lista) {
        return lista.reduce((total, item) => {
            if (item.valor_unitario === null || item.valor_unitario === undefined) {
                return total;
            }

            const fator = ["g", "ml"].includes(
                item.unidade?.toLowerCase()
            ) ? 0.001 : 1;

            return total +
                Number(item.quantidade) *
                fator *
                Number(item.valor_unitario);
        }, 0);
    }

    function montarLista(lista, titulo) {
        const mostrarSubtotal = titulo === "Casa";
        const total = calcularTotal(lista);

        return `
            <section>
                <h2>${titulo}</h2>

                ${lista.length ? `
                    <table>
                        <thead>
                            <tr>
                                <th>Produto</th>
                                <th>Categoria</th>
                                <th>Quantidade</th>
                                <th>Valor unitário/kg</th>
                                ${mostrarSubtotal ? "<th>Subtotal</th>" : ""}
                            </tr>
                        </thead>
                        <tbody>
                            ${lista.map(item => `
                                <tr>
                                    <td>${escaparHTML(item.nome_produto)}</td>
                                    <td>${categorias[item.categoria] || escaparHTML(item.categoria)}</td>
                                    <td>${item.quantidade}</td>
                                    <td>${formatarValor(item.valor_unitario)}</td>
                                    ${mostrarSubtotal ? ` <td>${formatarValor(item.valor_unitario === null
                                            ? null
                                            : Number(item.quantidade) *
                                            (["g", "ml"].includes(item.unidade?.toLowerCase()) ? 0.001 : 1) *
                                            Number(item.valor_unitario)
                                    )}</td> ` : ""} 
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                ` : "<p>Nenhum item pendente.</p>"}

                <p class="total">
                    Total estimado: ${formatarValor(total)}
                </p>
            </section>
        `;
    }

    const confeitaria = itens.filter(item =>
        ["ingrediente", "utensilio", "embalagem"].includes(item.categoria)
    );

    const casa = itens.filter(item =>
        ["mercado", "limpeza", "higiene", "outros"].includes(item.categoria)
    );

    const janela = window.open("", "_blank");

    if (!janela) {
        alert("Permita a abertura de janelas para imprimir.");
        return;
    }

    janela.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Lista de Compras</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #222;
                }

                h1 {
                    text-align: center;
                    margin-bottom: 30px;
                }

                h2 {
                    border-bottom: 2px solid #333;
                    padding-bottom: 8px;
                    margin-top: 30px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 15px;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 8px;
                    text-align: left;
                }

                th {
                    background: #eee;
                }

                .total {
                    text-align: right;
                    font-weight: bold;
                    margin-top: 15px;
                    font-size: 16px;
                }

                section {
                    margin-bottom: 35px;
                    page-break-inside: avoid;
                }

                @media print {
                    body {
                        padding: 0;
                    }
                }
            </style>
        </head>

        <body>
            <h1>Lista de Compras</h1>

            ${montarLista(confeitaria, "Confeitaria")}

            ${montarLista(casa, "Casa")}

            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    janela.document.close();
}

function atualizarControlesSelecao() {
    const contador = document.getElementById("contadorSelecionados");
    const selecionarTodos = document.querySelector(
        "[data-selecionar-todos]"
    );
    const acoesSelecao = document.getElementById("acoesSelecao");

    if (!contador || !selecionarTodos) return;

    const checkboxes = document.querySelectorAll(
        "[data-selecionar-item]"
    );

    const total = checkboxes.length;
    const selecionados = itensSelecionados.size;

    contador.textContent = `${selecionados} selecionados`;
    acoesSelecao.style.display = selecionados > 0 ? "block" : "none";

    selecionarTodos.checked =
        total > 0 && selecionados === total;

    selecionarTodos.indeterminate =
        selecionados > 0 && selecionados < total;
}