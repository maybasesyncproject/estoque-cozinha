
import supabaseClient from "./supabase.js";

let utensiliosCarregados = [];
let utensilioEditandoId = null;

export async function iniciarUtensilios() {
    renderizarUtensilios();
    await carregarUtensilios();
}

function renderizarUtensilios() {
    const container = document.getElementById("conteudoUtensilios");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2 id="tituloFormularioUtensilio">Cadastrar utensílio</h2>

            <form id="formNovoUtensilio" class="formulario">

                <div class="campo">
                    <label>Nome</label>
                    <input type="text" id="nomeUtensilio" required
                        placeholder="Ex.: Forma de pão de mel">
                </div>

                <div class="campo">
                    <label>Categoria</label>
                    <select id="categoriaUtensilio">
                        <option value="">Selecione</option>
                        <option value="Formas">Formas</option>
                        <option value="Cortadores">Cortadores</option>
                        <option value="Acetatos">Acetatos</option>
                        <option value="Espátulas">Espátulas</option>
                        <option value="Bicos de confeitar">Bicos de confeitar</option>
                        <option value="Utensílios gerais">Utensílios gerais</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Tema ou modelo</label>
                    <input type="text" id="temaUtensilio"
                        placeholder="Ex.: Coração, redondo, flor">
                </div>

                <div class="campo">
                    <label>Material</label>
                    <select id="materialUtensilio">
                        <option value="">Selecione</option>
                        <option value="inox">Inox</option>
                        <option value="plastico">Plástico</option>
                        <option value="silicone">Silicone</option>
                        <option value="aluminio">Alumínio</option>
                        <option value="acetato">Acetato</option>
                        <option value="outro">Outro</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Quantidade de utensílios</label>
                    <input type="number" id="quantidadeUtensilio"
                        min="0" step="1" required>
                </div>

                <div class="campo">
                    <label>Comprimento (cm)</label>
                    <input type="number" id="comprimentoUtensilio"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Largura (cm)</label>
                    <input type="number" id="larguraUtensilio"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Altura (cm)</label>
                    <input type="number" id="alturaUtensilio"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Número de cavidades</label>
                    <input type="number" id="cavidadesUtensilio"
                        min="0" step="1">
                </div>

                <div class="campo">
                    <label>Capacidade</label>
                    <input type="number" id="capacidadeUtensilio"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Unidade da capacidade</label>
                    <select id="unidadeCapacidadeUtensilio">
                        <option value="">Não se aplica</option>
                        <option value="g">Gramas (g)</option>
                        <option value="ml">Mililitros (ml)</option>
                        <option value="un">Unidades (un)</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Localização</label>
                    <input type="text" id="localizacaoUtensilio"
                        placeholder="Ex.: Gaveta 2">
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacoesUtensilio">
                </div>

                <div class="acoes">
                    <button type="submit" id="btnSalvarUtensilio"
                        class="btn btn-principal">
                        Cadastrar utensílio
                    </button>

                    <button type="button" id="btnCancelarEdicaoUtensilio"
                        class="btn" style="display:none;">
                        Cancelar edição
                    </button>
                </div>

            </form>
        </div>

        <div class="painel">
            <h2>Utensílios cadastrados</h2>

            <div class="campo" style="max-width: 400px; margin-bottom: 20px;">
                <label>Pesquisar utensílio</label>
                <input type="text" id="pesquisaUtensilio"
                    placeholder="Digite o nome...">
            </div>

            <div id="listaUtensilios">
                <p class="lista-vazia">Carregando utensílios...</p>
            </div>
        </div>
    `;

    document.getElementById("formNovoUtensilio")
        .addEventListener("submit", salvarUtensilio);

    document.getElementById("pesquisaUtensilio")
        .addEventListener("input", renderizarTabela);

    document.getElementById("btnCancelarEdicaoUtensilio")
        .addEventListener("click", cancelarEdicao);
}

async function carregarUtensilios() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const { data, error } = await supabaseClient
        .from("utensilios")
        .select("*")
        .eq("usuario_id", usuario.id)
        .order("nome");

    if (error) {
        console.error("Erro ao carregar utensílios:", error);
        mostrarMensagem("Não foi possível carregar os utensílios.", "erro");
        return;
    }

    utensiliosCarregados = data || [];
    renderizarTabela();
}

async function salvarUtensilio(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Faça login novamente.", "erro");
        return;
    }

    const nome = document.getElementById("nomeUtensilio")
        .value.trim();

    const quantidade = Number(
        document.getElementById("quantidadeUtensilio").value
    );

    if (!nome || !Number.isInteger(quantidade) || quantidade < 0) {
        mostrarMensagem("Confira o nome e a quantidade informada.", "erro");
        return;
    }

    const dados = {
        nome,
        categoria: document.getElementById("categoriaUtensilio").value || null,
        tema: document.getElementById("temaUtensilio").value.trim() || null,
        material: document.getElementById("materialUtensilio").value || "outro",
        quantidade,
        comprimento: obterNumero("comprimentoUtensilio"),
        largura: obterNumero("larguraUtensilio"),
        altura: obterNumero("alturaUtensilio"),
        numero_cavidades: obterInteiro("cavidadesUtensilio"),
        capacidade: obterNumero("capacidadeUtensilio"),
        unidade_capacidade:
            document.getElementById("unidadeCapacidadeUtensilio").value || null,
        localizacao:
            document.getElementById("localizacaoUtensilio").value.trim() || null,
        observacoes:
            document.getElementById("observacoesUtensilio").value.trim() || null
    };

    let resultado;

    if (utensilioEditandoId) {
        resultado = await supabaseClient
            .from("utensilios")
            .update({
                ...dados,
                updated_at: new Date().toISOString()
            })
            .eq("id", utensilioEditandoId)
            .eq("usuario_id", usuario.id);
    } else {
        resultado = await supabaseClient
            .from("utensilios")
            .insert({
                ...dados,
                usuario_id: usuario.id
            });
    }

    if (resultado.error) {
        console.error("Erro ao salvar utensílio:", resultado.error);
        mostrarMensagem("Não foi possível salvar o utensílio.", "erro");
        return;
    }

    const estavaEditando = Boolean(utensilioEditandoId);

    cancelarEdicao();

    mostrarMensagem(
        estavaEditando
            ? "Utensílio atualizado com sucesso."
            : "Utensílio cadastrado com sucesso.",
        "sucesso"
    );

    await carregarUtensilios();
}

function editarUtensilio(id) {
    const item = utensiliosCarregados.find(
        utensilio => utensilio.id === id
    );

    if (!item) return;

    utensilioEditandoId = id;

    document.getElementById("nomeUtensilio").value = item.nome || "";
    document.getElementById("categoriaUtensilio").value = item.categoria || "";
    document.getElementById("temaUtensilio").value = item.tema || "";
    document.getElementById("materialUtensilio").value = item.material || "";
    document.getElementById("quantidadeUtensilio").value = item.quantidade ?? 0;
    document.getElementById("comprimentoUtensilio").value = item.comprimento ?? "";
    document.getElementById("larguraUtensilio").value = item.largura ?? "";
    document.getElementById("alturaUtensilio").value = item.altura ?? "";
    document.getElementById("cavidadesUtensilio").value = item.numero_cavidades ?? "";
    document.getElementById("capacidadeUtensilio").value = item.capacidade ?? "";
    document.getElementById("unidadeCapacidadeUtensilio").value =
        item.unidade_capacidade || "";
    document.getElementById("localizacaoUtensilio").value =
        item.localizacao || "";
    document.getElementById("observacoesUtensilio").value =
        item.observacoes || "";

    document.getElementById("tituloFormularioUtensilio").textContent =
        "Editar utensílio";

    document.getElementById("btnSalvarUtensilio").textContent =
        "Salvar alterações";

    document.getElementById("btnCancelarEdicaoUtensilio").style.display =
        "inline-block";

    document.getElementById("conteudoUtensilios")
        .scrollIntoView({ behavior: "smooth", block: "start" });
}

function cancelarEdicao() {
    utensilioEditandoId = null;

    const formulario = document.getElementById("formNovoUtensilio");

    if (!formulario) return;

    formulario.reset();

    document.getElementById("tituloFormularioUtensilio").textContent =
        "Cadastrar utensílio";

    document.getElementById("btnSalvarUtensilio").textContent =
        "Cadastrar utensílio";

    document.getElementById("btnCancelarEdicaoUtensilio").style.display =
        "none";
}

async function excluirUtensilio(id) {
    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Faça login novamente.", "erro");
        return;
    }

    const item = utensiliosCarregados.find(
        utensilio => utensilio.id === id
    );

    if (!item) return;

    const confirmar = confirm(
        `Deseja excluir definitivamente o utensílio "${item.nome}"?`
    );

    if (!confirmar) return;

    const { error } = await supabaseClient
        .from("utensilios")
        .delete()
        .eq("id", id)
        .eq("usuario_id", usuario.id);

    if (error) {
        console.error("Erro ao excluir utensílio:", error);
        mostrarMensagem("Não foi possível excluir o utensílio.", "erro");
        return;
    }

    if (utensilioEditandoId === id) {
        cancelarEdicao();
    }

    mostrarMensagem("Utensílio excluído com sucesso.", "sucesso");

    await carregarUtensilios();
}

function obterNumero(id) {
    const valor = document.getElementById(id).value;

    if (valor === "") return null;

    const numero = Number(valor);

    return Number.isFinite(numero) ? numero : null;
}

function obterInteiro(id) {
    const valor = document.getElementById(id).value;

    if (valor === "") return null;

    const numero = Number(valor);

    return Number.isInteger(numero) && numero >= 0 ? numero : null;
}

function renderizarTabela() {
    const container = document.getElementById("listaUtensilios");

    if (!container) return;

    const pesquisa = document.getElementById("pesquisaUtensilio")
        ?.value.trim().toLowerCase() || "";

    const filtrados = utensiliosCarregados.filter(item =>
        item.nome.toLowerCase().includes(pesquisa)
    );

    if (filtrados.length === 0) {
        container.innerHTML = `
            <p class="lista-vazia">Nenhum utensílio encontrado.</p>
        `;
        return;
    }

    container.innerHTML = `
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Categoria</th>
                        <th>Modelo</th>
                        <th>Material</th>
                        <th>Quantidade</th>
                        <th>Dimensões</th>
                        <th>Cavidades</th>
                        <th>Capacidade</th>
                        <th>Localização</th>
                        <th>Observações</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtrados.map(item => `
                        <tr>
                            <td><strong>${escaparHTML(item.nome)}</strong></td>
                            <td>${escaparHTML(item.categoria || "-")}</td>
                            <td>${escaparHTML(item.tema || "-")}</td>
                            <td>${escaparHTML(item.material || "-")}</td>
                            <td>${formatarQuantidade(item.quantidade)}</td>
                            <td>${formatarDimensoes(item)}</td>
                            <td>${item.numero_cavidades ?? "-"}</td>
                            <td>
                                ${item.capacidade == null
                                    ? "-"
                                    : formatarQuantidade(item.capacidade) +
                                      " " + escaparHTML(item.unidade_capacidade || "")
                                }
                            </td>
                            <td>${escaparHTML(item.localizacao || "-")}</td>
                            <td>${escaparHTML(item.observacoes || "-")}</td>
                            <td>
                                <div class="acoes">
                                    <button type="button"
                                        class="btn btn-secundario"
                                        data-editar="${escaparHTML(item.id)}">
                                        Editar
                                    </button>

                                    <button type="button"
                                        class="btn btn-perigo"
                                        data-excluir="${escaparHTML(item.id)}">
                                        Excluir
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    container.querySelectorAll("[data-editar]").forEach(botao => {
        botao.addEventListener("click", () => {
            editarUtensilio(botao.dataset.editar);
        });
    });

    container.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.addEventListener("click", () => {
            excluirUtensilio(botao.dataset.excluir);
        });
    });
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
        .join(" × ") + " cm";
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
