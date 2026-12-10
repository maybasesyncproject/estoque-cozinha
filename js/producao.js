
import supabaseClient from "./supabase.js";

let receitasDisponiveis = [];
let ingredientesDaReceita = [];
let unidadesEstoque = [];
let producaoCalculada = [];

export async function iniciarProducao() {
    renderizarProducao();
    await carregarDados();
}

function renderizarProducao() {
    const container = document.getElementById("conteudoProducao");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Registrar produção</h2>

            <form id="formSelecionarProducao" class="formulario">

                <div class="campo">
                    <label>Receita</label>
                    <select id="receitaProducao" required>
                        <option value="">Selecione uma receita</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Quantidade de receitas</label>
                    <input type="number" id="quantidadeReceitasProducao"
                        min="0.001" step="any" value="1" required>
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Calcular consumo
                    </button>
                </div>

            </form>
        </div>

        <div id="resultadoProducao"></div>

        <div class="painel">
            <h2>Histórico de produções</h2>

            <div id="historicoProducao">
                <p class="lista-vazia">Carregando histórico...</p>
            </div>
        </div>
    `;

    document.getElementById("formSelecionarProducao")
        .addEventListener("submit", calcularProducao);
}

async function carregarDados() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const [resultadoReceitas, resultadoUnidades] = await Promise.all([
        supabaseClient
            .from("receitas")
            .select("*")
            .eq("usuario_id", usuario.id)
            .eq("ativo", true)
            .order("nome"),

        supabaseClient
            .from("unidades_estoque")
            .select(`
                id,
                ingrediente_id,
                quantidade,
                situacao,
                marca,
                localizacao,
                ativo,
                ingredientes (
                    nome,
                    unidade_base
                )
            `)
            .eq("usuario_id", usuario.id)
            .eq("ativo", true)
            .order("created_at")
    ]);

    if (resultadoReceitas.error) {
        console.error("Erro ao carregar receitas:", resultadoReceitas.error);
        mostrarMensagem("Não foi possível carregar as receitas.", "erro");
        return;
    }

    if (resultadoUnidades.error) {
        console.error("Erro ao carregar estoque:", resultadoUnidades.error);
        mostrarMensagem("Não foi possível carregar o estoque.", "erro");
        return;
    }

    receitasDisponiveis = resultadoReceitas.data || [];
    unidadesEstoque = resultadoUnidades.data || [];

    atualizarSelecaoReceitas();
    await carregarHistorico();
}

function atualizarSelecaoReceitas() {
    const select = document.getElementById("receitaProducao");

    if (!select) return;

    select.innerHTML = `
        <option value="">Selecione uma receita</option>
        ${receitasDisponiveis.map(receita => `
            <option value="${receita.id}">
                ${escaparHTML(receita.nome)}
            </option>
        `).join("")}
    `;
}

async function calcularProducao(evento) {
    evento.preventDefault();

    const receitaId = document.getElementById("receitaProducao").value;

    const quantidadeReceitas = Number(
        document.getElementById("quantidadeReceitasProducao").value
    );

    if (!receitaId || !Number.isFinite(quantidadeReceitas) ||
        quantidadeReceitas <= 0) {
        mostrarMensagem("Selecione uma receita e informe uma quantidade válida.", "erro");
        return;
    }

    const { data, error } = await supabaseClient
        .from("receita_ingredientes")
        .select(`
            id,
            ingrediente_id,
            quantidade,
            ingredientes (
                id,
                nome,
                unidade_base
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .eq("receita_id", receitaId);

    if (error) {
        console.error("Erro ao carregar ficha técnica:", error);
        mostrarMensagem("Não foi possível consultar a ficha técnica.", "erro");
        return;
    }

    ingredientesDaReceita = data || [];

    if (ingredientesDaReceita.length === 0) {
        mostrarMensagem("Esta receita ainda não possui ingredientes cadastrados.", "erro");
        return;
    }

    producaoCalculada = ingredientesDaReceita.map(item => {
        const quantidadeNecessaria =
            Number(item.quantidade) * quantidadeReceitas;

        const unidades = unidadesEstoque.filter(unidade =>
            unidade.ingrediente_id === item.ingrediente_id &&
            unidade.ativo !== false
        );

        const estoqueTotal = unidades.reduce(
            (soma, unidade) => soma + Number(unidade.quantidade || 0),
            0
        );

        return {
            ingredienteId: item.ingrediente_id,
            nome: item.ingredientes?.nome || "Ingrediente",
            unidadeBase: item.ingredientes?.unidade_base || "",
            quantidadePorReceita: Number(item.quantidade),
            quantidadeNecessaria,
            estoqueTotal,
            unidades,
            suficiente: estoqueTotal >= quantidadeNecessaria
        };
    });

    renderizarResultado(receitaId, quantidadeReceitas);
}

function renderizarResultado(receitaId, quantidadeReceitas) {
    const container = document.getElementById("resultadoProducao");

    const receita = receitasDisponiveis.find(
        item => item.id === receitaId
    );
    const producaoEstimada =
        Number(receita?.rendimento_quantidade || 0) * quantidadeReceitas;

    const unidadeEstimada = receita?.rendimento_unidade || "";

    const todosSuficientes = producaoCalculada.every(
        item => item.suficiente
    );

    container.innerHTML = `
        <div class="painel">
            <h2>Conferência de consumo</h2>

            <p>
                <strong>Receita:</strong>
                ${escaparHTML(receita?.nome || "")}
            </p>

            <p>
                <strong>Quantidade de receitas:</strong>
                ${formatarQuantidade(quantidadeReceitas)}
            </p>
            <p>
                <strong>Produção estimada:</strong>
                ${formatarQuantidade(producaoEstimada)}
                ${escaparHTML(unidadeEstimada)}
            </p>
            <div class="separador"></div>

            <div class="tabela-container">
                <table>
                    <thead>
                        <tr>
                            <th>Ingrediente</th>
                            <th>Quantidade necessária</th>
                            <th>Estoque disponível</th>
                            <th>Situação</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${producaoCalculada.map(item => `
                            <tr>
                                <td>${escaparHTML(item.nome)}</td>

                                <td>
                                    ${formatarQuantidade(item.quantidadeNecessaria)}
                                    ${escaparHTML(item.unidadeBase)}
                                </td>

                                <td>
                                    ${formatarQuantidade(item.estoqueTotal)}
                                    ${escaparHTML(item.unidadeBase)}
                                </td>

                                <td>
                                    ${item.suficiente
            ? `<span class="status status-normal">Estoque suficiente</span>`
            : `<span class="status status-critico">Estoque insuficiente</span>`
        }
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <div class="separador"></div>

            ${todosSuficientes
            ? `
                    <p class="texto-sucesso">
                        Todos os ingredientes possuem estoque suficiente.
                    </p>

                    <div class="acoes">
                        <button id="btnConfirmarProducao"
                            class="btn btn-principal">
                            Confirmar produção e baixar estoque
                        </button>
                    </div>
                `
            : `
                    <p class="texto-erro">
                        Não é possível confirmar esta produção:
                        existem ingredientes com estoque insuficiente.
                    </p>
                `
        }
        </div>
    `;

    const botao = document.getElementById("btnConfirmarProducao");

    if (botao) {
        botao.addEventListener("click", () => {
            confirmarProducao(receitaId, quantidadeReceitas);
        });
    }
}


async function confirmarProducao(receitaId, quantidadeReceitas) {
    const confirmar = window.confirm(
        "Confirma a produção? Os ingredientes serão baixados do estoque."
    );

    if (!confirmar) return;

    const botao = document.getElementById("btnConfirmarProducao");

    if (botao) {
        botao.disabled = true;
        botao.textContent = "Registrando produção...";
    }
    const receita = receitasDisponiveis.find(
        item => item.id === receitaId
    );

    const quantidadeProduzida =
        Number(receita?.rendimento_quantidade || 0) * quantidadeReceitas;

    const unidadeProduzida = receita?.rendimento_unidade || null;

    const { data, error } = await supabaseClient.rpc(
        "confirmar_producao_com_baixa",
        {
            p_receita_id: receitaId,
            p_quantidade_receitas: quantidadeReceitas,
            p_quantidade_produzida: quantidadeProduzida,
            p_unidade_produzida: unidadeProduzida,
            p_observacoes: null
        }
    );

    if (error) {
        console.error("Erro ao confirmar produção:", error);

        mostrarMensagem(
            error.message || "Não foi possível confirmar a produção.",
            "erro"
        );

        if (botao) {
            botao.disabled = false;
            botao.textContent = "Confirmar produção e baixar estoque";
        }

        return;
    }

    document.getElementById("resultadoProducao").innerHTML = "";

    await carregarDados();

    mostrarMensagem(
        "Produção registrada e estoque atualizado com sucesso.",
        "sucesso"
    );
}


async function carregarHistorico() {
    const container = document.getElementById("historicoProducao");

    if (!container) return;

    const { data, error } = await supabaseClient
        .from("producoes")
        .select(`
            id,
            quantidade_receitas,
            quantidade_produzida,
            unidade_produzida,
            data_producao,
            status,
            receitas (
                nome
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .order("data_producao", { ascending: false });

    if (error) {
        console.error("Erro ao carregar histórico:", error);
        container.innerHTML = `
            <p class="texto-erro">Não foi possível carregar o histórico.</p>
        `;
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = `
            <p class="lista-vazia">Nenhuma produção registrada.</p>
        `;
        return;
    }

    container.innerHTML = `
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Receita</th>
                        <th>Receitas utilizadas</th>
                        <th>Produção estimada</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    ${data.map(item => `
                        <tr>
                            <td>${formatarData(item.data_producao)}</td>
                            <td>${escaparHTML(item.receitas?.nome || "-")}</td>
                            <td>${formatarQuantidade(item.quantidade_receitas)}</td>
                            <td>
                                ${formatarQuantidade(item.quantidade_produzida)}
                                ${escaparHTML(item.unidade_produzida || "")}
                            </td>
                            <td>${escaparHTML(item.status || "-")}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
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

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) return "-";

    return dataFormatada.toLocaleDateString("pt-BR");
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
