
import supabaseClient from "./supabase.js";

let ingredientesDisponiveis = [];
let unidadesDisponiveis = [];

export async function iniciarMovimentacoes() {
    renderizarMovimentacoes();
    await carregarDados();
}

function renderizarMovimentacoes() {
    const container = document.getElementById("conteudoMovimentacoes");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Registrar movimentação</h2>

            <form id="formMovimentacao" class="formulario">

                <div class="campo">
                    <label>Tipo de movimentação</label>
                    <select id="tipoMovimentacao" required>
                        <option value="entrada">Entrada</option>
                        <option value="ajuste">Ajuste de estoque</option>
                        <option value="perda">Perda</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Ingrediente</label>
                    <select id="ingredienteMovimentacao" required>
                        <option value="">Selecione um ingrediente</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Pacote ou pote</label>
                    <select id="unidadeMovimentacao" required>
                        <option value="">Selecione o pacote ou pote</option>
                    </select>
                </div>

                <div class="campo">
                    <label id="labelQuantidadeMovimentacao">
                        Quantidade recebida
                    </label>

                    <input
                        type="number"
                        id="quantidadeMovimentacao"
                        min="0.001"
                        step="any"
                        required
                    >
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <textarea
                        id="observacoesMovimentacao"
                        rows="3"
                        placeholder="Motivo da movimentação..."
                    ></textarea>
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Registrar movimentação
                    </button>
                </div>

            </form>
        </div>

        <div class="painel">
            <h2>Histórico de movimentações</h2>

            <div class="filtros-movimentacao">
                <div class="campo">
                    <label>Filtrar por tipo</label>

                    <select id="filtroTipoMovimentacao">
                        <option value="">Todos</option>
                        <option value="entrada">Entrada</option>
                        <option value="abertura">Abertura</option>
                        <option value="producao">Produção</option>
                        <option value="ajuste">Ajuste</option>
                        <option value="perda">Perda</option>
                    </select>
                </div>
            </div>

            <div class="acoes" style="margin-bottom:20px;">
                <button
                    type="button"
                    id="btnLimparMovimentacoes"
                    class="btn btn-secundario"
                >
                    Limpar todas as movimentações
                </button>
            </div>

            <div id="listaMovimentacoes">
                <p class="lista-vazia">Carregando movimentações...</p>
            </div>
        </div>
    `;

    document.getElementById("formMovimentacao")
        .addEventListener("submit", registrarMovimentacao);

    document.getElementById("ingredienteMovimentacao")
        .addEventListener("change", atualizarUnidades);

    document.getElementById("tipoMovimentacao")
        .addEventListener("change", atualizarCampoQuantidade);

    document.getElementById("filtroTipoMovimentacao")
        .addEventListener("change", carregarHistorico);

    document.getElementById("btnLimparMovimentacoes")
        .addEventListener("click", limparMovimentacoes);

    atualizarCampoQuantidade();
}

async function carregarDados() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const [resultadoIngredientes, resultadoUnidades] = await Promise.all([
        supabaseClient
            .from("ingredientes")
            .select("id, nome, unidade_base")
            .eq("usuario_id", usuario.id)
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
                ativo
            `)
            .eq("usuario_id", usuario.id)
            .eq("ativo", true)
            .order("created_at")
    ]);

    if (resultadoIngredientes.error) {
        console.error(
            "Erro ao carregar ingredientes:",
            resultadoIngredientes.error
        );

        mostrarMensagem(
            "Não foi possível carregar os ingredientes.",
            "erro"
        );

        return;
    }

    if (resultadoUnidades.error) {
        console.error(
            "Erro ao carregar unidades de estoque:",
            resultadoUnidades.error
        );

        mostrarMensagem(
            "Não foi possível carregar os pacotes e potes.",
            "erro"
        );

        return;
    }

    ingredientesDisponiveis = resultadoIngredientes.data || [];
    unidadesDisponiveis = resultadoUnidades.data || [];

    atualizarSelecaoIngredientes();

    await carregarHistorico();
}

function atualizarSelecaoIngredientes() {
    const select = document.getElementById("ingredienteMovimentacao");

    if (!select) return;

    select.innerHTML = `
        <option value="">Selecione um ingrediente</option>

        ${ingredientesDisponiveis.map(ingrediente => `
            <option value="${ingrediente.id}">
                ${escaparHTML(ingrediente.nome)}
            </option>
        `).join("")}
    `;

    atualizarUnidades();
}

function atualizarUnidades() {
    const ingredienteId =
        document.getElementById("ingredienteMovimentacao").value;

    const select = document.getElementById("unidadeMovimentacao");

    if (!select) return;

    const unidades = unidadesDisponiveis.filter(unidade =>
        unidade.ingrediente_id === ingredienteId
    );

    select.innerHTML = `
        <option value="">Selecione o pacote ou pote</option>

        ${unidades.map(unidade => `
            <option value="${unidade.id}">
                ${escaparHTML(unidade.marca || "Sem marca")}
                — ${formatarQuantidade(unidade.quantidade)}
                (${escaparHTML(unidade.situacao || "Não informado")})
            </option>
        `).join("")}
    `;
}

function atualizarCampoQuantidade() {
    const tipo = document.getElementById("tipoMovimentacao").value;

    const label = document.getElementById("labelQuantidadeMovimentacao");
    const input = document.getElementById("quantidadeMovimentacao");

    if (tipo === "ajuste") {
        label.textContent = "Nova quantidade total do pacote ou pote";
    } else if (tipo === "perda") {
        label.textContent = "Quantidade perdida";
    } else {
        label.textContent = "Quantidade recebida";
    }

    input.value = "";
}

async function registrarMovimentacao(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Usuário não autenticado.", "erro");
        return;
    }

    const tipo = document.getElementById("tipoMovimentacao").value;

    const ingredienteId =
        document.getElementById("ingredienteMovimentacao").value;

    const unidadeId =
        document.getElementById("unidadeMovimentacao").value;

    const quantidade = Number(
        document.getElementById("quantidadeMovimentacao").value
    );

    const observacoes =
        document.getElementById("observacoesMovimentacao").value.trim();

    if (!ingredienteId || !unidadeId) {
        mostrarMensagem(
            "Selecione o ingrediente e o pacote ou pote.",
            "erro"
        );
        return;
    }

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarMensagem("Informe uma quantidade válida.", "erro");
        return;
    }

    const unidade = unidadesDisponiveis.find(item =>
        item.id === unidadeId
    );

    if (!unidade || unidade.ingrediente_id !== ingredienteId) {
        mostrarMensagem("Pacote ou pote inválido.", "erro");
        return;
    }

    const quantidadeAtual = Number(unidade.quantidade || 0);

    let novaQuantidade;

    if (tipo === "entrada") {
        novaQuantidade = quantidadeAtual + quantidade;

    } else if (tipo === "perda") {
        if (quantidade > quantidadeAtual) {
            mostrarMensagem(
                "A quantidade perdida é maior que o estoque disponível.",
                "erro"
            );
            return;
        }

        novaQuantidade = quantidadeAtual - quantidade;

    } else {
        novaQuantidade = quantidade;
    }

    const confirmar = window.confirm(
        `Confirma esta movimentação?\n\n` +
        `Quantidade atual: ${formatarQuantidade(quantidadeAtual)}\n` +
        `Nova quantidade: ${formatarQuantidade(novaQuantidade)}`
    );

    if (!confirmar) return;

    const botao = document.querySelector(
        '#formMovimentacao button[type="submit"]'
    );

    botao.disabled = true;
    botao.textContent = "Registrando...";

    try {
        const { error } = await supabaseClient.rpc(
            "registrar_movimentacao_estoque",
            {
                p_unidade_id: unidadeId,
                p_tipo: tipo,
                p_quantidade: quantidade,
                p_observacoes: observacoes || null
            }
        );

        if (error) throw error;

        document.getElementById("formMovimentacao").reset();

        atualizarCampoQuantidade();

        mostrarMensagem(
            "Movimentação registrada e estoque atualizado com sucesso.",
            "sucesso"
        );

        await carregarDados();

    } catch (erro) {
        console.error("Erro ao registrar movimentação:", erro);

        mostrarMensagem(
            erro.message || "Não foi possível registrar a movimentação.",
            "erro"
        );

    } finally {
        botao.disabled = false;
        botao.textContent = "Registrar movimentação";
    }
}

async function limparMovimentacoes() {
    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Usuário não autenticado.", "erro");
        return;
    }

    const botao = document.getElementById("btnLimparMovimentacoes");

    try {
        botao.disabled = true;
        botao.textContent = "Verificando movimentações...";

        const { count, error: erroContagem } = await supabaseClient
            .from("movimentacoes")
            .select("id", { count: "exact", head: true })
            .eq("usuario_id", usuario.id);

        if (erroContagem) throw erroContagem;

        if (!count) {
            mostrarMensagem(
                "Não existem movimentações para limpar.",
                "erro"
            );
            return;
        }

        const confirmar = window.confirm(
            `ATENÇÃO!\n\n` +
            `Foram encontradas ${count} movimentações.\n\n` +
            `Todas serão apagadas permanentemente.\n\n` +
            `Esta operação NÃO altera as quantidades atuais dos ingredientes no estoque.\n\n` +
            `Deseja continuar?`
        );

        if (!confirmar) return;

        botao.textContent = "Limpando movimentações...";

        const { error: erroExclusao } = await supabaseClient
            .from("movimentacoes")
            .delete()
            .eq("usuario_id", usuario.id);

        if (erroExclusao) throw erroExclusao;

        mostrarMensagem(
            `${count} movimentações foram apagadas. O estoque atual foi mantido.`,
            "sucesso"
        );

        await carregarHistorico();

    } catch (erro) {
        console.error("Erro ao limpar movimentações:", erro);

        mostrarMensagem(
            erro.message || "Não foi possível limpar as movimentações.",
            "erro"
        );

    } finally {
        if (botao) {
            botao.disabled = false;
            botao.textContent = "Limpar todas as movimentações";
        }
    }
}

async function carregarHistorico() {
    const container = document.getElementById("listaMovimentacoes");

    if (!container || !window.usuarioAtual) return;

    const filtro =
        document.getElementById("filtroTipoMovimentacao")?.value;

    let consulta = supabaseClient
        .from("movimentacoes")
        .select(`
            id,
            tipo,
            quantidade,
            observacoes,
            created_at,
            ingredientes (
                nome,
                unidade_base
            ),
            unidades_estoque (
                marca,
                localizacao
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .order("created_at", { ascending: false });

    if (filtro) {
        consulta = consulta.eq("tipo", filtro);
    }

    const { data, error } = await consulta;

    if (error) {
        console.error("Erro ao consultar movimentações:", error);

        container.innerHTML = `
            <p class="texto-erro">
                Não foi possível carregar o histórico.
            </p>
        `;

        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = `
            <p class="lista-vazia">
                Nenhuma movimentação encontrada.
            </p>
        `;

        return;
    }

    const nomesTipos = {
        entrada: "Entrada",
        abertura: "Abertura",
        producao: "Produção",
        ajuste: "Ajuste",
        perda: "Perda"
    };

    container.innerHTML = `
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Ingrediente</th>
                        <th>Pacote ou pote</th>
                        <th>Tipo</th>
                        <th>Quantidade</th>
                        <th>Observações</th>
                    </tr>
                </thead>

                <tbody>
                    ${data.map(item => `
                        <tr>
                            <td>${formatarDataHora(item.created_at)}</td>

                            <td>
                                ${escaparHTML(item.ingredientes?.nome || "-")}
                            </td>

                            <td>
                                ${escaparHTML(item.unidades_estoque?.marca || "-")}
                            </td>

                            <td>
                                ${escaparHTML(nomesTipos[item.tipo] || item.tipo)}
                            </td>

                            <td>
                                ${formatarQuantidade(item.quantidade)}
                                ${escaparHTML(item.ingredientes?.unidade_base || "")}
                            </td>

                            <td>
                                ${escaparHTML(item.observacoes || "-")}
                            </td>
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

function formatarDataHora(data) {
    if (!data) return "-";

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) return "-";

    return dataFormatada.toLocaleString("pt-BR");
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
