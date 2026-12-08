
import supabaseClient from "./supabase.js";

let ingredientesCarregados = [];

export async function iniciarIngredientes() {
    const container = document.getElementById("conteudoIngredientes");

    if (!container) return;

    renderizarIngredientes();
    await carregarIngredientes();
}

function renderizarIngredientes() {
    const container = document.getElementById("conteudoIngredientes");

    container.innerHTML = `
        <div class="painel">
            <h2>Cadastrar ingrediente</h2>

            <form id="formNovoIngrediente" class="formulario">

                <div class="campo">
                    <label>Nome do ingrediente</label>
                    <input type="text" id="nomeIngrediente" required>
                </div>

                <div class="campo">
                    <label>Categoria</label>
                    <select id="categoriaIngrediente">
                        <option value="">Selecione</option>
                        <option value="Farinhas">Farinhas</option>
                        <option value="Açúcares">Açúcares</option>
                        <option value="Chocolates">Chocolates</option>
                        <option value="Laticínios">Laticínios</option>
                        <option value="Gorduras">Gorduras</option>
                        <option value="Frutas">Frutas</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Unidade de controle</label>
                    <select id="unidadeBaseIngrediente" required>
                        <option value="g">Gramas (g)</option>
                        <option value="ml">Mililitros (ml)</option>
                        <option value="un">Unidades (un)</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacoesIngrediente">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Cadastrar ingrediente
                    </button>
                </div>

            </form>
        </div>

        <div class="painel">
            <h2>Adicionar pacote ou pote</h2>

            <form id="formNovaUnidade" class="formulario">

                <div class="campo">
                    <label>Ingrediente</label>
                    <select id="ingredienteUnidade" required>
                        <option value="">Carregando ingredientes...</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Marca</label>
                    <input type="text" id="marcaUnidade">
                </div>

                <div class="campo">
                    <label>Quantidade</label>
                    <input type="number" id="quantidadeUnidade"
                        min="0.001" step="any" required>
                </div>

                <div class="campo">
                    <label>Situação</label>
                    <select id="situacaoUnidade" required>
                        <option value="fechado">Fechado</option>
                        <option value="aberto">Aberto</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Tipo de armazenamento</label>
                    <select id="armazenamentoUnidade">
                        <option value="">Selecione</option>
                        <option value="Ambiente">Ambiente</option>
                        <option value="Geladeira">Geladeira</option>
                        <option value="Freezer">Freezer</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Localização</label>
                    <input type="text" id="localizacaoUnidade"
                        placeholder="Ex.: Armário 1, prateleira 2">
                </div>

                <div class="campo">
                    <label>Validade</label>
                    <input type="date" id="validadeUnidade">
                </div>

                <div class="campo">
                    <label>Data de abertura</label>
                    <input type="date" id="aberturaUnidade">
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacoesUnidade">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Adicionar ao estoque
                    </button>
                </div>

            </form>
        </div>

        <div class="painel">
            <h2>Estoque de ingredientes</h2>

            <div class="campo" style="max-width: 400px; margin-bottom: 20px;">
                <label>Pesquisar ingrediente</label>
                <input type="text" id="pesquisaIngrediente"
                    placeholder="Digite o nome...">
            </div>

            <div id="listaIngredientes">
                <p class="lista-vazia">Carregando estoque...</p>
            </div>
        </div>
    `;

    document.getElementById("formNovoIngrediente")
        .addEventListener("submit", cadastrarIngrediente);

    document.getElementById("formNovaUnidade")
        .addEventListener("submit", cadastrarUnidade);

    document.getElementById("pesquisaIngrediente")
        .addEventListener("input", renderizarTabela);
}

async function carregarIngredientes() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const { data, error } = await supabaseClient
        .from("ingredientes")
        .select(`
            id,
            nome,
            categoria,
            unidade_base,
            observacoes,
            unidades_estoque (
                id,
                marca,
                quantidade,
                situacao,
                tipo_armazenamento,
                localizacao,
                validade,
                data_abertura,
                observacoes,
                ativo
            )
        `)
        .eq("usuario_id", usuario.id)
        .order("nome");

    if (error) {
        console.error("Erro ao carregar ingredientes:", error);
        mostrarErro("Não foi possível carregar os ingredientes.");
        return;
    }

    ingredientesCarregados = data || [];

    atualizarSelecaoIngredientes();
    renderizarTabela();
}

async function cadastrarIngrediente(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Faça login novamente.");
        return;
    }

    const nome = document.getElementById("nomeIngrediente")
        .value.trim();

    const categoria = document.getElementById("categoriaIngrediente")
        .value;

    const unidadeBase = document.getElementById("unidadeBaseIngrediente")
        .value;

    const observacoes = document.getElementById("observacoesIngrediente")
        .value.trim();

    if (!nome) return;

    const existente = ingredientesCarregados.find(
        item => item.nome.toLowerCase() === nome.toLowerCase()
    );

    if (existente) {
        mostrarErro("Esse ingrediente já está cadastrado. Adicione outro pacote na seção abaixo.");
        return;
    }

    const { error } = await supabaseClient
        .from("ingredientes")
        .insert({
            usuario_id: usuario.id,
            nome,
            categoria: categoria || null,
            unidade_base: unidadeBase,
            observacoes: observacoes || null
        });

    if (error) {
        console.error("Erro ao cadastrar ingrediente:", error);
        mostrarErro("Não foi possível cadastrar o ingrediente.");
        return;
    }

    document.getElementById("formNovoIngrediente").reset();

    mostrarSucesso("Ingrediente cadastrado.");
    await carregarIngredientes();
}

async function cadastrarUnidade(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Faça login novamente.");
        return;
    }

    const ingredienteId = document.getElementById("ingredienteUnidade").value;
    const ingrediente = ingredientesCarregados.find(
        item => item.id === ingredienteId
    );

    if (!ingrediente) {
        mostrarErro("Selecione um ingrediente válido.");
        return;
    }

    const quantidade = Number(
        document.getElementById("quantidadeUnidade").value
    );

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarErro("Informe uma quantidade válida.");
        return;
    }

    const situacao = document.getElementById("situacaoUnidade").value;

    const dados = {
        usuario_id: usuario.id,
        ingrediente_id: ingredienteId,
        marca: document.getElementById("marcaUnidade").value.trim() || null,
        quantidade,
        situacao,
        tipo_armazenamento:
            document.getElementById("armazenamentoUnidade").value || null,
        localizacao:
            document.getElementById("localizacaoUnidade").value.trim() || null,
        validade:
            document.getElementById("validadeUnidade").value || null,
        data_abertura:
            document.getElementById("aberturaUnidade").value || null,
        observacoes:
            document.getElementById("observacoesUnidade").value.trim() || null,
        ativo: true
    };

    const { error } = await supabaseClient
        .from("unidades_estoque")
        .insert(dados);

    if (error) {
        console.error("Erro ao adicionar pacote:", error);
        mostrarErro("Não foi possível adicionar o pacote ao estoque.");
        return;
    }

    document.getElementById("formNovaUnidade").reset();

    mostrarSucesso("Pacote ou pote adicionado ao estoque.");
    await carregarIngredientes();
}

function atualizarSelecaoIngredientes() {
    const select = document.getElementById("ingredienteUnidade");

    if (!select) return;

    select.innerHTML = `
        <option value="">Selecione um ingrediente</option>
        ${ingredientesCarregados.map(item => `
            <option value="${item.id}">
                ${escaparHTML(item.nome)} (${item.unidade_base})
            </option>
        `).join("")}
    `;
}

function renderizarTabela() {
    const container = document.getElementById("listaIngredientes");

    if (!container) return;

    const pesquisa = document.getElementById("pesquisaIngrediente")
        .value.trim().toLowerCase();

    const filtrados = ingredientesCarregados.filter(item =>
        item.nome.toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {
        container.innerHTML = `
            <p class="lista-vazia">Nenhum ingrediente encontrado.</p>
        `;
        return;
    }

    container.innerHTML = `
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Ingrediente</th>
                        <th>Categoria</th>
                        <th>Estoque total</th>
                        <th>Pacotes/potes</th>
                        <th>Detalhes</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtrados.map(item => {
                        const unidades = (item.unidades_estoque || [])
                            .filter(unidade => unidade.ativo !== false);

                        const total = unidades.reduce(
                            (soma, unidade) =>
                                soma + Number(unidade.quantidade || 0),
                            0
                        );

                        return `
                            <tr>
                                <td><strong>${escaparHTML(item.nome)}</strong></td>
                                <td>${escaparHTML(item.categoria || "-")}</td>
                                <td>
                                    <strong>${formatarQuantidade(total)}</strong>
                                    ${escaparHTML(item.unidade_base)}
                                </td>
                                <td>${unidades.length}</td>
                                <td>
                                    <button
                                        class="btn btn-secundario"
                                        data-detalhes="${item.id}">
                                        Ver pacotes
                                    </button>
                                </td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        </div>

        <div id="detalhesIngrediente"></div>
    `;

    container.querySelectorAll("[data-detalhes]").forEach(botao => {
        botao.addEventListener("click", () => {
            mostrarDetalhesIngrediente(botao.dataset.detalhes);
        });
    });
}

function mostrarDetalhesIngrediente(id) {
    const ingrediente = ingredientesCarregados.find(
        item => item.id === id
    );

    if (!ingrediente) return;

    const container = document.getElementById("detalhesIngrediente");

    const unidades = (ingrediente.unidades_estoque || [])
        .filter(unidade => unidade.ativo !== false);

    container.innerHTML = `
        <div class="painel" style="margin-top: 20px;">
            <h2>${escaparHTML(ingrediente.nome)} — Pacotes e potes</h2>

            ${unidades.length === 0
                ? `<p class="lista-vazia">Nenhum pacote cadastrado.</p>`
                : `
                    <div class="tabela-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Marca</th>
                                    <th>Quantidade</th>
                                    <th>Situação</th>
                                    <th>Armazenamento</th>
                                    <th>Localização</th>
                                    <th>Validade</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${unidades.map(unidade => `
                                    <tr>
                                        <td>${escaparHTML(unidade.marca || "-")}</td>
                                        <td>
                                            ${formatarQuantidade(unidade.quantidade)}
                                            ${escaparHTML(ingrediente.unidade_base)}
                                        </td>
                                        <td>
                                            <span class="status ${
                                                unidade.situacao === "aberto"
                                                    ? "status-aberto"
                                                    : "status-fechado"
                                            }">
                                                ${escaparHTML(unidade.situacao)}
                                            </span>
                                        </td>
                                        <td>${escaparHTML(unidade.tipo_armazenamento || "-")}</td>
                                        <td>${escaparHTML(unidade.localizacao || "-")}</td>
                                        <td>${formatarData(unidade.validade)}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                `
            }
        </div>
    `;
}

function formatarQuantidade(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        maximumFractionDigits: 3
    });
}

function formatarData(data) {
    if (!data) return "-";

    const partes = data.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function mostrarSucesso(texto) {
    const mensagem = document.getElementById("mensagemSistema");

    mensagem.innerHTML = `
        <div class="mensagem sucesso">${escaparHTML(texto)}</div>
    `;
}

function mostrarErro(texto) {
    const mensagem = document.getElementById("mensagemSistema");

    mensagem.innerHTML = `
        <div class="mensagem erro">${escaparHTML(texto)}</div>
    `;
}
