
import supabaseClient from "./supabase.js";

let ingredientesRelatorio = [];
let unidadesRelatorio = [];
let movimentacoesRelatorio = [];

export async function iniciarRelatorios() {
    renderizarRelatorios();
    await carregarRelatorios();
}

function renderizarRelatorios() {
    const container = document.getElementById("conteudoRelatorios");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Relatórios de estoque</h2>

            <div class="acoes">
                <button class="btn btn-secundario" data-relatorio="estoque">
                    Estoque geral
                </button>

                <button class="btn btn-secundario" data-relatorio="baixo">
                    Estoque baixo
                </button>

                <button class="btn btn-secundario" data-relatorio="validade">
                    Validade
                </button>

                <button class="btn btn-secundario" data-relatorio="movimentacoes">
                    Movimentações
                </button>
            </div>
        </div>

        <div id="resultadoRelatorios"></div>
    `;

    container.querySelectorAll("[data-relatorio]").forEach(botao => {
        botao.addEventListener("click", () => {
            abrirRelatorio(botao.dataset.relatorio);
        });
    });

    abrirRelatorio("estoque");
}

async function carregarRelatorios() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const [resultadoIngredientes, resultadoUnidades, resultadoMovimentacoes] =
        await Promise.all([
            supabaseClient
                .from("ingredientes")
                .select("id, nome, categoria, unidade_base")
                .eq("usuario_id", usuario.id)
                .order("nome"),

            supabaseClient
                .from("unidades_estoque")
                .select(`
                    id,
                    ingrediente_id,
                    marca,
                    quantidade,
                    situacao,
                    localizacao,
                    validade,
                    data_abertura,
                    ativo
                `)
                .eq("usuario_id", usuario.id)
                .eq("ativo", true)
                .order("validade"),

            supabaseClient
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
                        marca
                    )
                `)
                .eq("usuario_id", usuario.id)
                .order("created_at", { ascending: false })
                .limit(500)
        ]);

    if (resultadoIngredientes.error) {
        console.error("Erro ao carregar ingredientes:", resultadoIngredientes.error);
        mostrarErro("Não foi possível carregar os ingredientes.");
        return;
    }

    if (resultadoUnidades.error) {
        console.error("Erro ao carregar estoque:", resultadoUnidades.error);
        mostrarErro("Não foi possível carregar as unidades de estoque.");
        return;
    }

    if (resultadoMovimentacoes.error) {
        console.error("Erro ao carregar movimentações:", resultadoMovimentacoes.error);
        mostrarErro("Não foi possível carregar o histórico.");
        return;
    }

    ingredientesRelatorio = resultadoIngredientes.data || [];
    unidadesRelatorio = resultadoUnidades.data || [];
    movimentacoesRelatorio = resultadoMovimentacoes.data || [];

    abrirRelatorio("estoque");
}

function abrirRelatorio(tipo) {
    const container = document.getElementById("resultadoRelatorios");

    if (!container) return;

    document.querySelectorAll("[data-relatorio]").forEach(botao => {
        botao.classList.toggle(
            "ativo",
            botao.dataset.relatorio === tipo
        );
    });

    switch (tipo) {
        case "estoque":
            renderizarEstoqueGeral(container);
            break;

        case "baixo":
            renderizarEstoqueBaixo(container);
            break;

        case "validade":
            renderizarValidades(container);
            break;

        case "movimentacoes":
            renderizarMovimentacoes(container);
            break;

        default:
            container.innerHTML = "";
    }
}

function consolidarEstoque() {
    return ingredientesRelatorio.map(ingrediente => {
        const unidades = unidadesRelatorio.filter(unidade =>
            unidade.ingrediente_id === ingrediente.id
        );

        const quantidadeTotal = unidades.reduce(
            (total, unidade) => total + Number(unidade.quantidade || 0),
            0
        );

        return {
            ...ingrediente,
            unidades,
            quantidadeTotal
        };
    });
}

function renderizarEstoqueGeral(container) {
    const estoque = consolidarEstoque();

    container.innerHTML = `
        <div class="painel">
            <h2>Estoque geral</h2>

            <p>
                Ingredientes cadastrados:
                <strong>${ingredientesRelatorio.length}</strong>
            </p>

            <p>
                Pacotes e potes ativos:
                <strong>${unidadesRelatorio.length}</strong>
            </p>

            <div class="tabela-container">
                <table>
                    <thead>
                        <tr>
                            <th>Ingrediente</th>
                            <th>Categoria</th>
                            <th>Quantidade total</th>
                            <th>Pacotes/potes</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${estoque.map(item => `
                            <tr>
                                <td>${escaparHTML(item.nome)}</td>
                                <td>${escaparHTML(item.categoria || "-")}</td>
                                <td>
                                    ${formatarQuantidade(item.quantidadeTotal)}
                                    ${escaparHTML(item.unidade_base)}
                                </td>
                                <td>${item.unidades.length}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderizarEstoqueBaixo(container) {
    const estoque = consolidarEstoque();

    const limiteBaixo = 500;

    const itensBaixos = estoque.filter(item =>
        item.quantidadeTotal <= limiteBaixo
    );

    container.innerHTML = `
        <div class="painel">
            <h2>Ingredientes com estoque baixo</h2>

            <p class="texto-secundario">
                Critério atual: quantidade total igual ou inferior a
                ${formatarQuantidade(limiteBaixo)} na unidade-base de cada ingrediente.
            </p>

            ${itensBaixos.length === 0
                ? `<p class="lista-vazia">Nenhum ingrediente abaixo do limite definido.</p>`
                : `
                    <div class="tabela-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ingrediente</th>
                                    <th>Estoque disponível</th>
                                    <th>Pacotes/potes</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${itensBaixos.map(item => `
                                    <tr>
                                        <td>${escaparHTML(item.nome)}</td>
                                        <td>
                                            ${formatarQuantidade(item.quantidadeTotal)}
                                            ${escaparHTML(item.unidade_base)}
                                        </td>
                                        <td>${item.unidades.length}</td>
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

function renderizarValidades(container) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const limite = new Date(hoje);
    limite.setDate(limite.getDate() + 30);

    const itensComValidade = unidadesRelatorio
        .filter(unidade => unidade.validade)
        .map(unidade => {
            const validade = new Date(`${unidade.validade}T00:00:00`);

            const ingrediente = ingredientesRelatorio.find(item =>
                item.id === unidade.ingrediente_id
            );

            let situacao;

            if (validade < hoje) {
                situacao = "Vencido";
            } else if (validade <= limite) {
                situacao = "Próximo do vencimento";
            } else {
                situacao = "Dentro da validade";
            }

            return {
                ...unidade,
                ingredienteNome: ingrediente?.nome || "Ingrediente",
                validade,
                situacao
            };
        })
        .sort((a, b) => a.validade - b.validade);

    container.innerHTML = `
        <div class="painel">
            <h2>Controle de validade</h2>

            <p class="texto-secundario">
                Exibindo pacotes e potes com validade cadastrada.
                O alerta de proximidade considera os próximos 30 dias.
            </p>

            ${itensComValidade.length === 0
                ? `<p class="lista-vazia">Nenhuma validade cadastrada.</p>`
                : `
                    <div class="tabela-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ingrediente</th>
                                    <th>Marca</th>
                                    <th>Quantidade</th>
                                    <th>Validade</th>
                                    <th>Situação</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${itensComValidade.map(item => `
                                    <tr>
                                        <td>${escaparHTML(item.ingredienteNome)}</td>
                                        <td>${escaparHTML(item.marca || "-")}</td>
                                        <td>${formatarQuantidade(item.quantidade)}</td>
                                        <td>${formatarData(item.validade)}</td>
                                        <td>
                                            <span class="${classeValidade(item.situacao)}">
                                                ${item.situacao}
                                            </span>
                                        </td>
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

function renderizarMovimentacoes(container) {
    const nomesTipos = {
        entrada: "Entrada",
        producao: "Produção",
        ajuste: "Ajuste",
        perda: "Perda"
    };

    container.innerHTML = `
        <div class="painel">
            <h2>Histórico de movimentações</h2>

            ${movimentacoesRelatorio.length === 0
                ? `<p class="lista-vazia">Nenhuma movimentação registrada.</p>`
                : `
                    <div class="tabela-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Data</th>
                                    <th>Ingrediente</th>
                                    <th>Marca</th>
                                    <th>Tipo</th>
                                    <th>Quantidade</th>
                                    <th>Observações</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${movimentacoesRelatorio.map(item => `
                                    <tr>
                                        <td>${formatarDataHora(item.created_at)}</td>
                                        <td>${escaparHTML(item.ingredientes?.nome || "-")}</td>
                                        <td>${escaparHTML(item.unidades_estoque?.marca || "-")}</td>
                                        <td>${escaparHTML(nomesTipos[item.tipo] || item.tipo)}</td>
                                        <td>
                                            ${formatarQuantidade(item.quantidade)}
                                            ${escaparHTML(item.ingredientes?.unidade_base || "")}
                                        </td>
                                        <td>${escaparHTML(item.observacoes || "-")}</td>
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

function classeValidade(situacao) {
    if (situacao === "Vencido") {
        return "status status-critico";
    }

    if (situacao === "Próximo do vencimento") {
        return "status status-alerta";
    }

    return "status status-normal";
}

function formatarQuantidade(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        maximumFractionDigits: 3
    });
}

function formatarData(data) {
    if (!data) return "-";

    return data.toLocaleDateString("pt-BR");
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

function mostrarErro(texto) {
    const container = document.getElementById("resultadoRelatorios");

    if (!container) return;

    container.innerHTML = `
        <div class="mensagem erro">
            ${escaparHTML(texto)}
        </div>
    `;
}
