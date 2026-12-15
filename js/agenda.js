
import supabaseClient from "./supabase.js";

let encomendasCarregadas = [];
let semanaAtual = new Date();
let receitasDisponiveis = [];
let comprasCarregadas = [];
let encomendaEmEdicaoId = null;


export async function iniciarAgenda() {
    renderizarAgenda();
    await carregarReceitasDisponiveis();
    await carregarEncomendas();
}

async function carregarReceitasDisponiveis() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const { data, error } = await supabaseClient
        .from("receitas")
        .select("id, nome, rendimento_quantidade, rendimento_unidade, peso_total_g")
        .eq("usuario_id", usuario.id)
        .eq("ativo", true)
        .order("nome", { ascending: true });

    if (error) {
        console.error("Erro ao carregar receitas:", error);
        alert("Não foi possível carregar as receitas.");
        return;
    }

    receitasDisponiveis = data || [];

    const { data: compras, error: erroCompras } = await supabaseClient
        .from("compras_ingredientes")
        .select("ingrediente_id, quantidade_comprada, custo_total, created_at, considerar_no_custo")
        .eq("usuario_id", usuario.id)
        .order("created_at", { ascending: false });

    if (erroCompras) {
        console.error("Erro ao carregar compras:", erroCompras);
        alert("Não foi possível carregar os custos dos ingredientes.");
        return;
    }

    comprasCarregadas = compras || [];
}

async function calcularCustoEstimadoReceita(receitaId, quantidadeReceitas) {
    const usuario = window.usuarioAtual;

    const { data, error } = await supabaseClient
        .from("receita_ingredientes")
        .select(`
            ingrediente_id,
            quantidade
        `)
        .eq("usuario_id", usuario.id)
        .eq("receita_id", receitaId);

    if (error) {
        console.error("Erro ao consultar ficha técnica:", error);
        return null;
    }

    if (!data || data.length === 0) {
        return null;
    }

    let custoTotal = 0;

    for (const item of data) {
        const compra = comprasCarregadas.find(compra =>
            compra.ingrediente_id === item.ingrediente_id &&
            compra.considerar_no_custo === true &&
            Number(compra.quantidade_comprada) > 0 &&
            Number(compra.custo_total) > 0
        );

        if (!compra) {
            return null;
        }

        const custoUnitario =
            Number(compra.custo_total) /
            Number(compra.quantidade_comprada);

        custoTotal +=
            custoUnitario *
            Number(item.quantidade) *
            quantidadeReceitas;
    }

    return custoTotal;
}

async function atualizarCustoLinhaProduto(linha) {
    if (!linha) return;

    const receitaId = linha.querySelector(".produto-receita").value;

    const quantidade = Number(
        linha.querySelector(".produto-quantidade").value
    );

    const campoCusto = linha.querySelector(".produto-custo");

    if (!receitaId || !Number.isFinite(quantidade) || quantidade <= 0) {
        campoCusto.value = "";
        atualizarResumoProdutos();
        return;
    }

    campoCusto.value = "";

    const custo = await calcularCustoEstimadoReceita(
        receitaId,
        quantidade
    );

    // Evita aplicar um resultado antigo se a seleção mudou.
    if (
        linha.querySelector(".produto-receita").value !== receitaId ||
        Number(linha.querySelector(".produto-quantidade").value) !== quantidade
    ) {
        return;
    }

    if (custo !== null) {
        campoCusto.value = custo.toFixed(2);
    }

    atualizarResumoProdutos();
}

function formatarDataISO(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function obterInicioSemana(data) {
    const inicio = new Date(data);
    inicio.setHours(0, 0, 0, 0);

    const diaSemana = inicio.getDay();
    const diferenca = diaSemana === 0 ? -6 : 1 - diaSemana;

    inicio.setDate(inicio.getDate() + diferenca);

    return inicio;
}

function formatarData(data) {
    return data.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit"
    });
}

function renderizarAgenda() {
    const container = document.getElementById("conteudoAgenda");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Agenda de Encomendas</h2>
            <p class="texto-secundario">
                Visualize suas encomendas por semana.
            </p>

            <div style="
                display:flex;
                align-items:center;
                justify-content:space-between;
                flex-wrap:wrap;
                gap:10px;
                margin-top:15px;
            ">
                <div style="display:flex; gap:8px;">
                    <button type="button" id="btnSemanaAnterior">← Mês anterior</button>
                    <button type="button" id="btnSemanaAtual">Mês atual</button>
                    <button type="button" id="btnProximaSemana">Próximo mês →</button>
                </div>

                <h3 id="tituloSemana"></h3>
            </div>
        </div>

        <style>
            .grade-calendario {
                display: grid;
                grid-template-columns: repeat(7, minmax(0, 1fr));
                gap: 8px;
                margin-top: 15px;
            }

            .dia-calendario {
                min-height: 150px;
                padding: 10px;
                border: 1px solid var(--cor-borda, #ccc);
                border-radius: 8px;
                background: var(--cor-painel, transparent);
            }

            .botao-dia {
                width: 100%;
                padding: 8px;
                cursor: pointer;
                font-weight: bold;
            }

            .botao-dia:hover {
                opacity: 0.75;
            }

            .item-agenda {
                margin-top: 8px;
                padding: 7px;
                border-radius: 5px;
                background: var(--cor-fundo, #eee);
                font-size: 13px;
                overflow-wrap: anywhere;
            }

            .dia-hoje {
                border: 2px solid var(--cor-destaque, #888);
            }

                        
            @media (max-width: 800px) {
                .grade-calendario {
                    grid-template-columns: repeat(7, minmax(0, 1fr));
                    gap: 2px;
                }

                .dia-calendario {
                    min-height: 85px;
                    padding: 3px;
                }

                .botao-dia {
                    padding: 3px;
                    font-size: 11px;
                }

                .item-agenda {
                    padding: 3px;
                    font-size: 9px;
                    overflow-wrap: anywhere;
                }

                .cabecalho-dia {
                    font-size: 9px;
                    padding: 5px 0;
                }
            }

            @media (max-width: 450px) {
                .grade-calendario {
                    grid-template-columns: repeat(7, minmax(0, 1fr));
                }
            }

        </style>

            <div class="painel">
                <div id="calendarioSemana">
                    <p>Carregando calendário...</p>
                </div>
                </div>

                <div id="detalhesEncomenda" class="painel" style="display:none;">
        </div>

        <div id="formularioEncomenda" class="painel" style="display:none;">
            <h3>Nova encomenda</h3>



                <form id="formNovaEncomenda" class="form-encomenda">
                    <div class="secao-produtos-encomenda">

                        <div class="cabecalho-produtos">
                            <div>
                                <h3>Produtos da encomenda</h3>
                                <p>Adicione todos os produtos deste pedido.</p>
                            </div>

                            <button type="button" id="btnAdicionarProduto">
                                + Adicionar produto
                            </button>
                        </div>

                        <div id="listaProdutosEncomenda"></div>

                        <div class="resumo-produtos">
                            <div>
                                Custo estimado:
                                <strong id="totalCustoProdutos">R$ 0,00</strong>
                            </div>

                            <div>
                                Valor total:
                                <strong id="totalCobradoProdutos">R$ 0,00</strong>
                            </div>

                            <div>
                                Saldo restante:
                                <strong id="saldoProdutos">R$ 0,00</strong>
                            </div>
                        </div>

                    </div>


                    <div class="grade-form-encomenda">

                        <div class="campo-encomenda campo-cliente">
                            <label for="clienteNome">Nome do cliente</label>
                            <input type="text" id="clienteNome" required>
                        </div>

                        <div class="campo-encomenda">
                            <label for="clienteTelefone">Telefone / contato</label>
                            <input type="text" id="clienteTelefone">
                        </div>

                        <div class="campo-encomenda">
                            <label for="dataEntrega">Data de entrega/retirada</label>
                            <input type="date" id="dataEntrega" required>
                        </div>

                        <div class="campo-encomenda">
                            <label for="horarioEntrega">Horário</label>
                            <input type="time" id="horarioEntrega">
                        </div>

                        <div class="campo-encomenda">
                            <label for="tipoEntrega">Tipo de entrega</label>
                            <select id="tipoEntrega" required>
                                <option value="entrega">Entrega</option>
                                <option value="retirada">Retirada</option>
                            </select>
                        </div>

                        <div class="campo-encomenda">
                            <label for="valorSinal">Sinal pago (R$)</label>
                            <input type="number" id="valorSinal" min="0" step="0.01" value="0">
                        </div>

                        <div class="campo-encomenda">
                            <label for="statusEncomenda">Status</label>
                            <select id="statusEncomenda">
                                <option value="pendente">Pendente</option>
                                <option value="em_producao">Em produção</option>
                                <option value="pronta">Pronta</option>
                                <option value="entregue">Entregue</option>
                                <option value="cancelada">Cancelada</option>
                            </select>
                        </div>

                        <div class="campo-encomenda campo-observacoes">
                            <label for="observacoesEncomenda">Observações</label>
                            <textarea id="observacoesEncomenda" rows="3"></textarea>
                        </div>

                    </div>

                    <div class="acoes-form-encomenda">
                        <button type="submit">Salvar encomenda</button>
                        <button type="button" id="btnCancelarEncomenda">Cancelar</button>
                    </div>

            </form>
        </div>
    `;

    document.getElementById("btnSemanaAnterior")
        .addEventListener("click", () => {
            semanaAtual.setMonth(semanaAtual.getMonth() - 1);
            renderizarCalendario();
        });

    document.getElementById("btnProximaSemana")
        .addEventListener("click", () => {
            semanaAtual.setMonth(semanaAtual.getMonth() + 1);
            renderizarCalendario();
        });

    document.getElementById("btnSemanaAtual")
        .addEventListener("click", () => {
            semanaAtual = new Date();
            renderizarCalendario();
        });

    document.getElementById("calendarioSemana")
        .addEventListener("click", (event) => {

            const item = event.target.closest("[data-encomenda-id]");

            if (item) {
                abrirDetalhesEncomenda(item.dataset.encomendaId);
                return;
            }

            const botao = event.target.closest("[data-data]");

            if (!botao) return;

            abrirFormulario(botao.dataset.data);
        });

    document.getElementById("btnCancelarEncomenda")
        .addEventListener("click", () => {
            encomendaEmEdicaoId = null;

            document.getElementById("formularioEncomenda").style.display = "none";
            document.getElementById("formNovaEncomenda").reset();

            document.querySelector("#formularioEncomenda h3").textContent = "Nova encomenda";

            document.querySelector(
                "#formNovaEncomenda button[type='submit']"
            ).textContent = "Salvar encomenda";

            reiniciarProdutos();
            atualizarResumoProdutos();
        });

    document.getElementById("formNovaEncomenda")
        .addEventListener("submit", salvarEncomenda);

    document.getElementById("btnAdicionarProduto")
        .addEventListener("click", adicionarLinhaProduto);

    const listaProdutos = document.getElementById("listaProdutosEncomenda");

    listaProdutos.addEventListener("input", (event) => {
        atualizarResumoProdutos();

        if (event.target.classList.contains("produto-quantidade")) {
            atualizarCustoLinhaProduto(event.target.closest(".linha-produto"));
        }
    });

    listaProdutos.addEventListener("change", (event) => {
        if (event.target.classList.contains("produto-receita")) {
            atualizarCustoLinhaProduto(event.target.closest(".linha-produto"));
        }
    });

    document.getElementById("listaProdutosEncomenda")
        .addEventListener("input", atualizarResumoProdutos);

    adicionarLinhaProduto();

    document.getElementById("valorSinal")
        .addEventListener("input", atualizarResumoProdutos);
}


function renderizarCalendario() {
    const container = document.getElementById("calendarioSemana");

    if (!container) return;

    const ano = semanaAtual.getFullYear();
    const mes = semanaAtual.getMonth();

    const primeiroDia = new Date(ano, mes, 1);
    const ultimoDia = new Date(ano, mes + 1, 0);

    const inicio = new Date(primeiroDia);
    const diaSemana = inicio.getDay();

    // Ajusta para começar na segunda-feira
    inicio.setDate(inicio.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1));

    const fim = new Date(ultimoDia);
    const diaFim = fim.getDay();

    // Completa até domingo
    fim.setDate(fim.getDate() + (diaFim === 0 ? 0 : 7 - diaFim));

    document.getElementById("tituloSemana").textContent =
        primeiroDia.toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric"
        });

    const nomesDias = [
        "Segunda",
        "Terça",
        "Quarta",
        "Quinta",
        "Sexta",
        "Sábado",
        "Domingo"
    ];

    const hoje = formatarDataISO(new Date());

    let html = `
        <div class="grade-calendario">
            ${nomesDias.map(dia => `
                <div class="cabecalho-dia">
                    ${dia}
                </div>
            `).join("")}
    `;

    const data = new Date(inicio);

    while (data <= fim) {
        const dataISO = formatarDataISO(data);
        const mesAtual = data.getMonth() === mes;

        const encomendasDoDia = encomendasCarregadas.filter(
            encomenda => encomenda.data_entrega === dataISO
        );

        html += `
            <div class="dia-calendario
                ${dataISO === hoje ? "dia-hoje" : ""}
                ${!mesAtual ? "dia-outro-mes" : ""}">

                <button
                    type="button"
                    class="botao-dia"
                    data-data="${dataISO}"
                    title="Adicionar encomenda">
                    ${data.getDate()}
                </button>

                <div>
                    ${encomendasDoDia.length
                ? encomendasDoDia.map(encomenda => `
                            <div class="item-agenda" data-encomenda-id="${encomenda.id}"
                                style="cursor:pointer;" title="Ver detalhes da encomenda" >
                                <strong>${escaparHTML(encomenda.cliente_nome)}</strong>
                                <div>
                                    ${encomenda.horario_entrega
                        ? encomenda.horario_entrega.slice(0, 5)
                        : "Sem horário"}
                                </div>
                                <div>${formatarStatus(encomenda.status)}</div>
                            </div>
                        `).join("")
                : ""
            }
                </div>
            </div>
        `;

        data.setDate(data.getDate() + 1);
    }

    html += `</div>`;

    container.innerHTML = html;
}


function abrirFormulario(data) {
    const formulario = document.getElementById("formularioEncomenda");

    encomendaEmEdicaoId = null;

    document.getElementById("formNovaEncomenda").reset();
    reiniciarProdutos();

    document.getElementById("dataEntrega").value = data;

    document.querySelector("#formularioEncomenda h3").textContent = "Nova encomenda";

    document.querySelector(
        "#formNovaEncomenda button[type='submit']"
    ).textContent = "Salvar encomenda";

    formulario.style.display = "block";
    formulario.scrollIntoView({ behavior: "smooth", block: "start" });
}


async function editarEncomenda(encomendaId) {
    const encomenda = encomendasCarregadas.find(
        item => item.id === encomendaId
    );

    if (!encomenda) {
        alert("Encomenda não encontrada.");
        return;
    }

    const { data: itens, error } = await supabaseClient
        .from("encomenda_itens")
        .select("*")
        .eq("encomenda_id", encomendaId)
        .eq("usuario_id", window.usuarioAtual.id);

    if (error) {
        console.error("Erro ao carregar produtos:", error);
        alert("Não foi possível carregar os produtos.");
        return;
    }

    encomendaEmEdicaoId = encomendaId;

    document.getElementById("formNovaEncomenda").reset();

    const formulario = document.getElementById("formularioEncomenda");
    formulario.querySelector("h3").textContent = "Editar encomenda";

    document.getElementById("clienteNome").value = encomenda.cliente_nome || "";
    document.getElementById("clienteTelefone").value = encomenda.cliente_telefone || "";
    document.getElementById("dataEntrega").value = encomenda.data_entrega || "";
    document.getElementById("horarioEntrega").value = encomenda.horario_entrega || "";
    document.getElementById("tipoEntrega").value = encomenda.tipo_entrega || "entrega";
    document.getElementById("valorSinal").value = encomenda.valor_sinal || 0;
    document.getElementById("statusEncomenda").value = encomenda.status || "pendente";
    document.getElementById("observacoesEncomenda").value = encomenda.observacoes || "";

    const lista = document.getElementById("listaProdutosEncomenda");
    lista.innerHTML = "";

    itens.forEach(item => {
        adicionarLinhaProduto();

        const linha = lista.lastElementChild;

        linha.querySelector(".produto-receita").value = item.receita_id || "";

        linha.querySelector(".produto-quantidade").value = item.quantidade;
        linha.querySelector(".produto-custo").value = item.custo_estimado;
        linha.querySelector(".produto-valor").value = item.valor_cobrado;
    });

    atualizarResumoProdutos();

    document.getElementById("detalhesEncomenda").style.display = "none";
    formulario.style.display = "block";

    formulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

async function abrirDetalhesEncomenda(encomendaId) {
    const encomenda = encomendasCarregadas.find(
        item => item.id === encomendaId
    );

    if (!encomenda) {
        alert("Encomenda não encontrada.");
        return;
    }

    const { data: itens, error } = await supabaseClient
        .from("encomenda_itens")
        .select("*")
        .eq("encomenda_id", encomendaId)
        .eq("usuario_id", window.usuarioAtual.id);

    if (error) {
        console.error("Erro ao carregar itens:", error);
        alert("Não foi possível carregar os produtos da encomenda.");
        return;
    }

    const container = document.getElementById("detalhesEncomenda");

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3>Detalhes da encomenda</h3>
            <button type="button" id="btnFecharDetalhes" class="btn-fechar-detalhes" 
            title="Fechar detalhes">x</button>
        </div>

        <p><strong>Cliente:</strong> ${escaparHTML(encomenda.cliente_nome)}</p>
        <p><strong>Telefone:</strong> ${escaparHTML(encomenda.cliente_telefone || "Não informado")}</p>
        <p><strong>Data:</strong> ${formatarData(new Date(encomenda.data_entrega + "T12:00:00"))}</p>
        <p><strong>Horário:</strong> ${encomenda.horario_entrega?.slice(0, 5) || "Não informado"}</p>
        <p><strong>Tipo:</strong> ${encomenda.tipo_entrega === "entrega" ? "Entrega" : "Retirada"}</p>
        <p><strong>Status:</strong> ${formatarStatus(encomenda.status)}</p>

        <hr>

        <h4>Produtos</h4>

        ${itens.map(item => `
            <div style="padding:10px; border-bottom:1px solid #ddd;">
                <strong>${escaparHTML(item.produto_nome)}</strong>
                <p>Quantidade: ${item.quantidade}</p>
                <p>Custo estimado: ${formatarMoeda(item.custo_estimado)}</p>
                <p>Valor cobrado: ${formatarMoeda(item.valor_cobrado)}</p>
            </div>
        `).join("")}

        <hr>

        <p><strong>Valor total:</strong> ${formatarMoeda(encomenda.valor_total)}</p>
        <p><strong>Sinal:</strong> ${formatarMoeda(encomenda.valor_sinal)}</p>
        <p><strong>Saldo restante:</strong> ${formatarMoeda(encomenda.valor_total - encomenda.valor_sinal)}</p>

        <p><strong>Observações:</strong> ${escaparHTML(encomenda.observacoes || "Nenhuma")}</p>
        <div class="acoes-detalhes-encomenda">
            <button type="button" id="btnEditarEncomenda">
                    Editar
            </button>
            <button type="button" id="btnExcluirEncomenda" class="btn-excluir-encomenda">
                    Excluir
            </button>
        </div>
    `;

    container.style.display = "block";
    container.scrollIntoView({ behavior: "smooth", block: "start" });

    document.getElementById("btnFecharDetalhes")
        .addEventListener("click", () => {
            container.style.display = "none";
        });
    document.getElementById("btnEditarEncomenda")
        .addEventListener("click", () => {
            editarEncomenda(encomenda.id);
        });
        
    document.getElementById("btnExcluirEncomenda")
        .addEventListener("click", async () => {
            const confirmar = confirm(
                "Tem certeza que deseja excluir esta encomenda?"
            );

            if (!confirmar) return;

            const usuario = window.usuarioAtual;

            const { error } = await supabaseClient
                .from("encomendas")
                .delete()
                .eq("id", encomenda.id)
                .eq("usuario_id", usuario.id);

            if (error) {
                console.error("Erro ao excluir encomenda:", error);
                alert("Erro ao excluir encomenda: " + error.message);
                return;
            }

            document.getElementById("detalhesEncomenda").style.display = "none";

            await carregarEncomendas();

            alert("Encomenda excluída com sucesso!");
        });

}

function formatarStatus(status) {
    const nomes = {
        pendente: "Pendente",
        em_producao: "Em produção",
        pronta: "Pronta",
        entregue: "Entregue",
        cancelada: "Cancelada"
    };

    return nomes[status] || status;
}

function escaparHTML(texto) {
    return String(texto || "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

async function carregarEncomendas() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const { data, error } = await supabaseClient
        .from("encomendas")
        .select("*")
        .eq("usuario_id", usuario.id)
        .order("data_entrega", { ascending: true });

    if (error) {
        console.error("Erro ao carregar encomendas:", error);
        mostrarMensagem("Não foi possível carregar as encomendas.", "erro");
        return;
    }

    encomendasCarregadas = data || [];

    renderizarCalendario();
}

function mostrarMensagem(texto, tipo) {
    const container = document.getElementById("mensagemSistema");

    if (!container) return;

    container.innerHTML = `
        <div class="mensagem ${tipo}">
            ${texto}
        </div>
    `;
}

async function salvarEncomenda(event) {
    event.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        alert("Usuário não identificado.");
        return;
    }

    let produtos;

    try {
        produtos = coletarProdutos();
    } catch (erro) {
        alert(erro.message);
        return;
    }

    const valorTotal = produtos.reduce(
        (total, produto) => total + produto.valor_cobrado,
        0
    );

    const encomenda = {
        usuario_id: usuario.id,
        cliente_nome: document.getElementById("clienteNome").value.trim(),
        cliente_telefone: document.getElementById("clienteTelefone").value.trim() || null,
        data_entrega: document.getElementById("dataEntrega").value,
        horario_entrega: document.getElementById("horarioEntrega").value || null,
        tipo_entrega: document.getElementById("tipoEntrega").value,
        valor_sinal: Number(document.getElementById("valorSinal").value) || 0,
        valor_total: valorTotal,
        status: document.getElementById("statusEncomenda").value,
        observacoes: document.getElementById("observacoesEncomenda").value.trim() || null
    };

    let data;
    let error;

    // Atualiza ou cadastra a encomenda.
    if (encomendaEmEdicaoId) {
        const resultado = await supabaseClient
            .from("encomendas")
            .update(encomenda)
            .eq("id", encomendaEmEdicaoId)
            .eq("usuario_id", usuario.id)
            .select("id")
            .single();

        data = resultado.data;
        error = resultado.error;

    } else {
        const resultado = await supabaseClient
            .from("encomendas")
            .insert([encomenda])
            .select("id")
            .single();

        data = resultado.data;
        error = resultado.error;
    }

    if (error) {
        console.error("Erro ao salvar encomenda:", error);
        alert("Erro ao salvar encomenda: " + error.message);
        return;
    }

    const estavaEditando = Boolean(encomendaEmEdicaoId);
    const encomendaId = encomendaEmEdicaoId || data.id;

    // Guarda os produtos antigos.
    let idsItensAntigos = [];

    if (estavaEditando) {
        const { data: itensAntigos, error: erroBusca } = await supabaseClient
            .from("encomenda_itens")
            .select("id")
            .eq("encomenda_id", encomendaId)
            .eq("usuario_id", usuario.id);

        if (erroBusca) {
            console.error("Erro ao consultar produtos antigos:", erroBusca);
            alert("Não foi possível consultar os produtos antigos.");
            return;
        }

        idsItensAntigos = (itensAntigos || []).map(item => item.id);
    }

    // Prepara os novos produtos.
    const itens = produtos.map(produto => ({
        ...produto,
        encomenda_id: encomendaId,
        usuario_id: usuario.id
    }));

    // Salva os novos produtos.
    const { error: erroItens } = await supabaseClient
        .from("encomenda_itens")
        .insert(itens);

    if (erroItens) {
        console.error("Erro ao salvar produtos:", erroItens);

        if (!estavaEditando) {
            const { error: erroExclusao } = await supabaseClient
                .from("encomendas")
                .delete()
                .eq("id", encomendaId)
                .eq("usuario_id", usuario.id);

            if (erroExclusao) {
                console.error("Erro ao desfazer encomenda:", erroExclusao);
            }
        }

        alert("Erro ao salvar os produtos: " + erroItens.message);
        return;
    }

    // Exclui os produtos antigos somente após salvar os novos.
    if (estavaEditando && idsItensAntigos.length > 0) {
        const { error: erroExclusaoItens } = await supabaseClient
            .from("encomenda_itens")
            .delete()
            .in("id", idsItensAntigos)
            .eq("usuario_id", usuario.id);

        if (erroExclusaoItens) {
            console.error("Erro ao excluir produtos antigos:", erroExclusaoItens);

            alert(
                "Os novos produtos foram salvos, mas os antigos não puderam ser removidos. Verifique a encomenda."
            );

            return;
        }
    }

    // Finalização.
    alert(
        estavaEditando
            ? "Encomenda atualizada com sucesso!"
            : "Encomenda cadastrada com sucesso!"
    );

    encomendaEmEdicaoId = null;

    document.getElementById("formNovaEncomenda").reset();
    document.getElementById("formularioEncomenda").style.display = "none";

    document.querySelector("#formularioEncomenda h3").textContent = "Nova encomenda";

    document.querySelector(
        "#formNovaEncomenda button[type='submit']"
    ).textContent = "Salvar encomenda";

    reiniciarProdutos();
    atualizarResumoProdutos();

    await carregarEncomendas();
}

function adicionarLinhaProduto() {
    const lista = document.getElementById("listaProdutosEncomenda");

    const linha = document.createElement("div");
    linha.className = "linha-produto";

    linha.innerHTML = `
        <div class="campo-produto">
            <label>Produto / Receita</label>
            <select class="produto-receita" required>
                <option value="">Selecione uma receita</option>
                ${receitasDisponiveis.map(receita => `
                    <option value="${receita.id}">
                        ${escaparHTML(receita.nome)}
                    </option>
                `).join("")}
            </select>
        </div>

        <div class="campo-produto">
            <label>Quantidade</label>
            <input
                type="number"
                class="produto-quantidade"
                min="0.001"
                step="0.001"
                value="1"
                required
            >
        </div>

        <div class="campo-produto">
            <label>Custo estimado total (R$)</label>
            <input
                type="number"
                class="produto-custo"
                min="0"
                step="0.01"
                value="0"
            >
        </div>

        <div class="campo-produto">
            <label>Valor cobrado total (R$)</label>
            <input
                type="number"
                class="produto-valor"
                min="0"
                step="0.01"
                value="0"
            >
        </div>

        <button
            type="button"
            class="btn-remover-produto"
            title="Remover produto"
        >
            Remover
        </button>
    `;

    lista.appendChild(linha);

    atualizarResumoProdutos();
}

function coletarProdutos() {
    const linhas = document.querySelectorAll(".linha-produto");
    const produtos = [];

    for (const linha of linhas) {
        const selectReceita = linha.querySelector(".produto-receita");
        const receitaId = selectReceita.value;

        const receitaSelecionada = receitasDisponiveis.find(
            receita => receita.id === receitaId
        );

        const nome = receitaSelecionada?.nome || "";
        const quantidade = Number(
            linha.querySelector(".produto-quantidade").value
        );
        const campoCusto = linha.querySelector(".produto-custo");
        const custo = Number(campoCusto.value);

        if (campoCusto.value === "" || !Number.isFinite(custo)) {
            throw new Error(
                `O custo estimado de "${nome}" ainda não foi calculado. Verifique os custos dos ingredientes.`
            );
        }
        const valor = Number(
            linha.querySelector(".produto-valor").value
        ) || 0;

        if (!nome) {
            throw new Error("Preencha o nome de todos os produtos.");
        }

        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error("A quantidade dos produtos deve ser maior que zero.");
        }

        if (
            !Number.isFinite(custo) || custo < 0 ||
            !Number.isFinite(valor) || valor < 0
        ) {
            throw new Error("Os valores dos produtos não podem ser negativos.");
        }

        produtos.push({
            receita_id: receitaId,
            produto_nome: nome,
            quantidade,
            unidade: null,
            custo_estimado: custo,
            valor_cobrado: valor
        });
    }

    if (produtos.length === 0) {
        throw new Error("Adicione pelo menos um produto à encomenda.");
    }

    return produtos;
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function atualizarResumoProdutos() {
    const linhas = document.querySelectorAll(".linha-produto");

    let custoTotal = 0;
    let valorTotal = 0;

    linhas.forEach(linha => {
        custoTotal += Number(
            linha.querySelector(".produto-custo").value
        ) || 0;

        valorTotal += Number(
            linha.querySelector(".produto-valor").value
        ) || 0;
    });

    const sinal = Number(
        document.getElementById("valorSinal")?.value
    ) || 0;

    document.getElementById("totalCustoProdutos").textContent =
        formatarMoeda(custoTotal);

    document.getElementById("totalCobradoProdutos").textContent =
        formatarMoeda(valorTotal);

    document.getElementById("saldoProdutos").textContent =
        formatarMoeda(valorTotal - sinal);
}

function reiniciarProdutos() {
    const lista = document.getElementById("listaProdutosEncomenda");

    if (!lista) return;

    lista.innerHTML = "";
    adicionarLinhaProduto();
}
