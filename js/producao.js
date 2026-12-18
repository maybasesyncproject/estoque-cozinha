
import supabaseClient from "./supabase.js";

let receitasDisponiveis = [];
let ingredientesDaReceita = [];
let unidadesEstoque = [];
let producaoCalculada = [];
let comprasCarregadas = [];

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
            <h2>Calculadora de preço e margem</h2>

            <div class="grade-form-encomenda">
                <div class="campo-encomenda">
                    <label for="custoProdutoMargem">Custo de produção (R$)</label>
                    <input type="number" id="custoProdutoMargem"
                        min="0.01" step="0.01" placeholder="Ex.: 4,50">
                </div>

                <div class="campo-encomenda">
                    <label for="margemDesejada">Margem desejada (%)</label>
                    <input type="number" id="margemDesejada"
                        min="0" max="99.99" step="0.01"
                        placeholder="Ex.: 50">
                </div>

                <div class="campo-encomenda">
                    <label for="precoVendaMargem">Preço de venda (R$)</label>
                    <input type="number" id="precoVendaMargem"
                        min="0.01" step="0.01"
                        placeholder="Ex.: 9,00">
                </div>
            </div>

            <div id="resultadoMargem" class="resultado-margem">
                Informe o custo e a margem desejada ou o preço de venda.
            </div>
        </div>
        
        <div class="painel">
            <h2>Histórico de produções</h2>

            <div id="historicoProducao">
                <p class="lista-vazia">Carregando histórico...</p>
            </div>
        </div>
    `;

       document.getElementById("formSelecionarProducao")
        .addEventListener("submit", calcularProducao);

    const custo = document.getElementById("custoProdutoMargem");
    const margem = document.getElementById("margemDesejada");
    const preco = document.getElementById("precoVendaMargem");

    function calcularMargem(origem) {
        const valorCusto = Number(custo.value);
        const resultado = document.getElementById("resultadoMargem");

        if (!custo.value || !Number.isFinite(valorCusto) || valorCusto <= 0) {
            resultado.textContent = "Informe um custo de produção válido.";
            return;
        }

        let valorPreco;
        let valorMargem;

        if (origem === "margem") {
            if (margem.value === "") {
                resultado.textContent = "Informe a margem desejada.";
                return;
            }

            valorMargem = Number(margem.value);

            if (!Number.isFinite(valorMargem) || valorMargem < 0 || valorMargem >= 100) {
                resultado.textContent = "A margem deve ser maior ou igual a 0% e menor que 100%.";
                return;
            }

            valorPreco = valorCusto / (1 - valorMargem / 100);
            preco.value = valorPreco.toFixed(2);
        } else if (origem === "preco") {
            if (preco.value === "") {
                resultado.textContent = "Informe o preço de venda.";
                return;
            }

            valorPreco = Number(preco.value);

            if (!Number.isFinite(valorPreco) || valorPreco <= 0) {
                resultado.textContent = "Informe um preço de venda válido.";
                return;
            }

            valorMargem = ((valorPreco - valorCusto) / valorPreco) * 100;
            margem.value = valorMargem.toFixed(2);
        } else {
            return;
        }

        const lucro = valorPreco - valorCusto;

        resultado.innerHTML = `
            <p><strong>Preço de venda:</strong> R$ ${valorPreco.toFixed(2).replace(".", ",")}</p>
            <p><strong>Margem sobre o preço:</strong> ${valorMargem.toFixed(2).replace(".", ",")}%</p>
            <p><strong>Lucro por unidade:</strong> R$ ${lucro.toFixed(2).replace(".", ",")}</p>
        `;
    }

    margem.addEventListener("input", () => calcularMargem("margem"));
    preco.addEventListener("input", () => calcularMargem("preco"));
}

async function carregarDados() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const [resultadoReceitas, resultadoUnidades, resultadoCompras] = await Promise.all([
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
            .order("created_at"),

        supabaseClient
            .from("compras_ingredientes")
            .select("ingrediente_id, quantidade_comprada, custo_total, created_at, considerar_no_custo")
            .eq("usuario_id", usuario.id)
            .order("created_at", { ascending: false })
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

    if (resultadoCompras.error) {
        console.error("Erro ao carregar compras:", resultadoCompras.error);
        mostrarMensagem("Não foi possível carregar o histórico de compras.", "erro");
        return;
    }

    receitasDisponiveis = resultadoReceitas.data || [];
    unidadesEstoque = resultadoUnidades.data || [];
    comprasCarregadas = resultadoCompras.data || [];

    atualizarSelecaoReceitas();
    await carregarHistorico();
}

function calcularCustoUnitario(ingredienteId) {
    const compra = comprasCarregadas.find(compra =>
        compra.ingrediente_id === ingredienteId &&
        compra.considerar_no_custo === true &&
        Number(compra.quantidade_comprada) > 0 &&
        Number(compra.custo_total) > 0
    );

    if (!compra) return null;

    return Number(compra.custo_total) / Number(compra.quantidade_comprada);
}

async function expandirIngredientesReceita(
    receitaId,
    fator = 1,
    caminho = new Set(),
    acumulados = new Map()
) {
    if (caminho.has(receitaId)) {
        throw new Error("Ciclo detectado entre sub-receitas.");
    }

    const novoCaminho = new Set(caminho);
    novoCaminho.add(receitaId);

    const { data, error } = await supabaseClient
        .from("receita_ingredientes")
        .select(`
            quantidade,
            ingrediente_id,
            sub_receita_id,
            unidade_utilizada,
            ingredientes (
                id,
                nome,
                unidade_base
            ),
            sub_receita:receitas!receita_ingredientes_sub_receita_id_fkey (
                id,
                peso_total_g,
                ativo
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .eq("receita_id", receitaId);

    if (error) throw error;

    for (const item of data || []) {
        const quantidade = Number(item.quantidade) * fator;

        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error("Quantidade inválida na ficha técnica.");
        }

        if (item.ingrediente_id) {
            const ingrediente = item.ingredientes;

            if (!ingrediente) {
                throw new Error("Ingrediente não encontrado.");
            }

            const existente = acumulados.get(item.ingrediente_id);

            if (existente) {
                existente.quantidade += quantidade;
            } else {
                acumulados.set(item.ingrediente_id, {
                    ingredienteId: item.ingrediente_id,
                    nome: ingrediente.nome,
                    unidadeBase: ingrediente.unidade_base,
                    quantidade
                });
            }

            continue;
        }

        if (item.sub_receita_id) {
            const subReceita = item.sub_receita;

            if (!subReceita || subReceita.ativo !== true) {
                throw new Error("Sub-receita inválida ou inativa.");
            }

            let novoFator;

            if (item.unidade_utilizada === "rendimento") {
                novoFator = quantidade;
            } else if (item.unidade_utilizada === "g") {
                const pesoTotal = Number(subReceita.peso_total_g);

                if (!Number.isFinite(pesoTotal) || pesoTotal <= 0) {
                    throw new Error("Peso inválido na sub-receita.");
                }

                novoFator = quantidade / pesoTotal;
            } else {
                throw new Error("Unidade de sub-receita inválida.");
            }

            await expandirIngredientesReceita(
                item.sub_receita_id,
                novoFator,
                novoCaminho,
                acumulados
            );
        }
    }

    return [...acumulados.values()];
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
        
        let componentes;

    try {
        componentes = await expandirIngredientesReceita(receitaId);
    } catch (error) {
        console.error("Erro ao expandir ficha técnica:", error);
        mostrarMensagem(
            error.message || "Não foi possível calcular os componentes da receita.",
            "erro"
        );
        return;
    }

    if (componentes.length === 0) {
        mostrarMensagem("Esta receita ainda não possui ingredientes cadastrados.", "erro");
        return;
    }

    producaoCalculada = componentes.map(item => {
        const quantidadeNecessaria = item.quantidade * quantidadeReceitas;

        const unidades = unidadesEstoque.filter(unidade =>
            unidade.ingrediente_id === item.ingredienteId &&
            unidade.ativo !== false
        );

        const estoqueTotal = unidades.reduce(
            (soma, unidade) => soma + Number(unidade.quantidade || 0),
            0
        );

        const custoUnitario = calcularCustoUnitario(item.ingredienteId);

        const custoEstimado = custoUnitario !== null
            ? custoUnitario * quantidadeNecessaria
            : null;

        return {
            ingredienteId: item.ingredienteId,
            nome: item.nome,
            unidadeBase: item.unidadeBase,
            quantidadePorReceita: item.quantidade,
            quantidadeNecessaria,
            estoqueTotal,
            unidades,
            custoUnitario,
            custoEstimado,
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
    const custoTotalCompleto = producaoCalculada.every(
        item => item.custoEstimado !== null
    );

    const custoTotalEstimado = custoTotalCompleto
        ? producaoCalculada.reduce(
            (total, item) => total + item.custoEstimado,
            0
        )
        : null;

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
            <p>
                <strong>Custo total estimado:</strong>
                ${custoTotalEstimado !== null
            ? `R$ ${custoTotalEstimado.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })}`
            : "Custo incompleto — existem ingredientes sem custo cadastrado."
        }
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
                            <th>Custo estimado</th>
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
                : `<span class="status status-critico">Estoque insuficiente</span>`}
                                </td>
                                <td>
                                    ${item.custoEstimado !== null
                ? `R$ ${item.custoEstimado.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}`
                : "Custo não disponível"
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

    const custoTotalCompleto = producaoCalculada.every(
        item => item.custoEstimado !== null
    );

    const custoTotal = custoTotalCompleto
        ? producaoCalculada.reduce(
            (total, item) => total + item.custoEstimado,
            0
        )
        : null;

    const { data, error } = await supabaseClient.rpc(
        "confirmar_producao_com_baixa",
        {
            p_receita_id: receitaId,
            p_quantidade_receitas: quantidadeReceitas,
            p_quantidade_produzida: quantidadeProduzida,
            p_unidade_produzida: unidadeProduzida,
            p_custo_total: custoTotal,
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
            custo_total,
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
                        <th>Custo total</th>
                        <th>Status</th>
                        <th>Ações</th>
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
                            <td>
                                ${item.custo_total !== null
                                    ? `R$ ${Number(item.custo_total).toLocaleString("pt-BR", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}`
                                    : "Não registrado"
                                }
                            </td>
                            <td>${escaparHTML(item.status || "-")}</td>
                            <td>
                                ${item.status === "confirmada"
                                    ? `<button
                                        class="btn btn-perigo"
                                        data-desfazer-producao="${escaparHTML(item.id)}">
                                        Desfazer produção
                                    </button>`
                                    : "-"
                                }
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    container.querySelectorAll("[data-desfazer-producao]")
        .forEach(botao => {
            botao.addEventListener("click", () => {
                desfazerProducao(botao.dataset.desfazerProducao, botao);
            });
        });
}

async function desfazerProducao(producaoId, botao) {
    const confirmar = window.confirm(
        "Deseja realmente desfazer esta produção?\n\n" +
        "As quantidades consumidas serão devolvidas aos pacotes originais. " +
        "O histórico será preservado."
    );

    if (!confirmar) return;

    botao.disabled = true;
    botao.textContent = "Desfazendo...";

    const { error } = await supabaseClient.rpc(
        "desfazer_producao",
        {
            p_producao_id: producaoId
        }
    );

    if (error) {
        console.error("Erro ao desfazer produção:", error);

        mostrarMensagem(
            error.message || "Não foi possível desfazer a produção.",
            "erro"
        );

        botao.disabled = false;
        botao.textContent = "Desfazer produção";
        return;
    }

    await carregarDados();

    mostrarMensagem(
        "Produção desfeita. Estoque devolvido aos pacotes originais.",
        "sucesso"
    );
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
