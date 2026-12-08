
import supabaseClient from "./supabase.js";

let embalagensCarregadas = [];

export async function iniciarEmbalagens() {
    renderizarEmbalagens();
    await carregarEmbalagens();
}

function renderizarEmbalagens() {
    const container = document.getElementById("conteudoEmbalagens");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Cadastrar embalagem</h2>

            <form id="formNovaEmbalagem" class="formulario">

                <div class="campo">
                    <label>Nome da embalagem</label>
                    <input type="text" id="nomeEmbalagem" required
                        placeholder="Ex.: Caixa para brownie">
                </div>

                <div class="campo">
                    <label>Categoria</label>
                    <select id="categoriaEmbalagem">
                        <option value="">Selecione</option>
                        <option value="Caixas">Caixas</option>
                        <option value="Sacos e sacolas">Sacos e sacolas</option>
                        <option value="Potes">Potes</option>
                        <option value="Formas descartáveis">Formas descartáveis</option>
                        <option value="Papel e cartões">Papel e cartões</option>
                        <option value="Etiquetas">Etiquetas</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Quantidade em estoque</label>
                    <input type="number" id="quantidadeEmbalagem"
                        min="0" step="any" required>
                </div>

                <div class="campo">
                    <label>Unidade</label>
                    <select id="unidadeEmbalagem" required>
                        <option value="un">Unidades</option>
                        <option value="pct">Pacotes</option>
                        <option value="cx">Caixas</option>
                        <option value="rolo">Rolos</option>
                        <option value="m">Metros</option>
                        <option value="kg">Quilogramas</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Comprimento</label>
                    <input type="number" id="comprimentoEmbalagem"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Largura</label>
                    <input type="number" id="larguraEmbalagem"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Altura</label>
                    <input type="number" id="alturaEmbalagem"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Unidade das dimensões</label>
                    <select id="unidadeDimensaoEmbalagem">
                        <option value="cm">Centímetros (cm)</option>
                        <option value="mm">Milímetros (mm)</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Localização</label>
                    <input type="text" id="localizacaoEmbalagem"
                        placeholder="Ex.: Armário 2">
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacoesEmbalagem">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Cadastrar embalagem
                    </button>
                </div>

            </form>
        </div>

        <div class="painel">
            <h2>Estoque de embalagens</h2>

            <div class="campo" style="max-width: 400px; margin-bottom: 20px;">
                <label>Pesquisar embalagem</label>
                <input type="text" id="pesquisaEmbalagem"
                    placeholder="Digite o nome...">
            </div>

            <div id="listaEmbalagens">
                <p class="lista-vazia">Carregando embalagens...</p>
            </div>
        </div>
    `;

    document.getElementById("formNovaEmbalagem")
        .addEventListener("submit", cadastrarEmbalagem);

    document.getElementById("pesquisaEmbalagem")
        .addEventListener("input", renderizarTabela);
}

async function carregarEmbalagens() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const { data, error } = await supabaseClient
        .from("embalagens")
        .select("*")
        .eq("usuario_id", usuario.id)
        .order("nome");

    if (error) {
        console.error("Erro ao carregar embalagens:", error);
        mostrarMensagem("Não foi possível carregar as embalagens.", "erro");
        return;
    }

    embalagensCarregadas = data || [];
    renderizarTabela();
}

async function cadastrarEmbalagem(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Faça login novamente.", "erro");
        return;
    }

    const nome = document.getElementById("nomeEmbalagem")
        .value.trim();

    const quantidade = Number(
        document.getElementById("quantidadeEmbalagem").value
    );

    if (!nome || !Number.isFinite(quantidade) || quantidade < 0) {
        mostrarMensagem("Confira o nome e a quantidade informada.", "erro");
        return;
    }

    const dados = {
        usuario_id: usuario.id,
        nome,
        categoria: document.getElementById("categoriaEmbalagem").value || null,
        quantidade,
        unidade: document.getElementById("unidadeEmbalagem").value,
        comprimento: obterNumero("comprimentoEmbalagem"),
        largura: obterNumero("larguraEmbalagem"),
        altura: obterNumero("alturaEmbalagem"),
        unidade_dimensao:
            document.getElementById("unidadeDimensaoEmbalagem").value,
        localizacao:
            document.getElementById("localizacaoEmbalagem").value.trim() || null,
        observacoes:
            document.getElementById("observacoesEmbalagem").value.trim() || null
    };

    const { error } = await supabaseClient
        .from("embalagens")
        .insert(dados);

    if (error) {
        console.error("Erro ao cadastrar embalagem:", error);
        mostrarMensagem("Não foi possível cadastrar a embalagem.", "erro");
        return;
    }

    document.getElementById("formNovaEmbalagem").reset();

    mostrarMensagem("Embalagem cadastrada com sucesso.", "sucesso");
    await carregarEmbalagens();
}

function obterNumero(id) {
    const valor = document.getElementById(id).value;

    if (valor === "") return null;

    const numero = Number(valor);

    return Number.isFinite(numero) ? numero : null;
}

function renderizarTabela() {
    const container = document.getElementById("listaEmbalagens");

    if (!container) return;

    const pesquisa = document.getElementById("pesquisaEmbalagem")
        ?.value.trim().toLowerCase() || "";

    const filtradas = embalagensCarregadas.filter(item =>
        item.nome.toLowerCase().includes(pesquisa)
    );

    if (filtradas.length === 0) {
        container.innerHTML = `
            <p class="lista-vazia">Nenhuma embalagem encontrada.</p>
        `;
        return;
    }

    container.innerHTML = `
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Embalagem</th>
                        <th>Categoria</th>
                        <th>Quantidade</th>
                        <th>Dimensões</th>
                        <th>Localização</th>
                        <th>Observações</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtradas.map(item => `
                        <tr>
                            <td><strong>${escaparHTML(item.nome)}</strong></td>
                            <td>${escaparHTML(item.categoria || "-")}</td>
                            <td>
                                ${formatarQuantidade(item.quantidade)}
                                ${escaparHTML(item.unidade || "")}
                            </td>
                            <td>${formatarDimensoes(item)}</td>
                            <td>${escaparHTML(item.localizacao || "-")}</td>
                            <td>${escaparHTML(item.observacoes || "-")}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function formatarDimensoes(item) {
    const dimensoes = [
        item.comprimento,
        item.largura,
        item.altura
    ].filter(valor => valor !== null && valor !== undefined);

    if (dimensoes.length === 0) return "-";

    return dimensoes
        .map(formatarQuantidade)
        .join(" × ") +
        " " + escaparHTML(item.unidade_dimensao || "cm");
}

function formatarQuantidade(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        maximumFractionDigits: 3
    });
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

function mostrarMensagem(texto, tipo) {
    const container = document.getElementById("mensagemSistema");

    if (!container) return;

    container.innerHTML = `
        <div class="mensagem ${tipo}">
            ${escaparHTML(texto)}
        </div>
    `;
}
