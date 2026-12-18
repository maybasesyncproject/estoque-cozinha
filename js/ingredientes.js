
import supabaseClient from "./supabase.js";

let ingredientesCarregados = [];
let comprasCarregadas = [];
let ingredienteEmEdicao = null;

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
                        <option value="Condimentos">Condimentos</option>
                        <option value="Secos">Secos</option>
                        <option value="Essencias">Essencias</option>
                        <option value="Corantes">Corantes</option>
                        <option value="Aditivos">Aditivos</option>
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
                    <label>Quantidade comprada (${"g, ml ou un"})</label>
                    <input type="number" id="quantidadeUnidade"
                        min="0.001" step="any" required>
                </div>

                <div class="campo">
                    <label>Valor pago pelo pacote (R$)</label>
                    <input type="number" id="valorCompraUnidade"
                        min="0" step="0.01" placeholder="Ex.: 12.90">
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
                    <input type="text" id="observacoesUnidade"
                        placeholder="Ex.: Lote 123, Embalagem danificada, cheiro estranho...">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Adicionar ao estoque
                    </button>
                </div>
            </form>
        </div>

        <div class="painel" id="painelEdicaoIngrediente" style="display:none;">
            <h2>Editar ingrediente</h2>

            <form id="formEditarIngrediente" class="formulario">
                <div class="campo">
                    <label>Nome</label>
                    <input type="text" id="editarNomeIngrediente" required>
                </div>

                <div class="campo">
                    <label>Categoria</label>
                    <select id="editarCategoriaIngrediente">
                        <option value="">Selecione</option>
                        <option value="Farinhas">Farinhas</option>
                        <option value="Açúcares">Açúcares</option>
                        <option value="Chocolates">Chocolates</option>
                        <option value="Laticínios">Laticínios</option>
                        <option value="Gorduras">Gorduras</option>
                        <option value="Frutas">Frutas</option>
                        <option value="Condimentos">Condimentos</option>
                        <option value="Secos">Secos</option>
                        <option value="Essencias">Essencias</option>
                        <option value="Corantes">Corantes</option>
                        <option value="Aditivos">Aditivos</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Unidade de controle</label>
                    <select id="editarUnidadeBaseIngrediente" required>
                        <option value="g">Gramas (g)</option>
                        <option value="ml">Mililitros (ml)</option>
                        <option value="un">Unidades (un)</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="editarObservacoesIngrediente">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Salvar alterações
                    </button>

                    <button type="button" id="cancelarEdicaoIngrediente"
                        class="btn btn-secundario">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>

        <div class="painel">
            <h2>Estoque de ingredientes</h2>

            <div class="campo" style="max-width:400px; margin-bottom:20px;">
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

    document.getElementById("formEditarIngrediente")
        .addEventListener("submit", salvarEdicaoIngrediente);

    document.getElementById("cancelarEdicaoIngrediente")
        .addEventListener("click", cancelarEdicaoIngrediente);

    document.getElementById("pesquisaIngrediente")
        .addEventListener("input", renderizarTabela);

    document.getElementById("situacaoUnidade")
        .addEventListener("change", atualizarCampoDataAbertura);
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
                ativo,
                custo_total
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

    const { data: compras, error: erroCompras } = await supabaseClient
        .from("compras_ingredientes")
        .select("ingrediente_id, quantidade_comprada, custo_total, created_at, considerar_no_custo")
        .eq("usuario_id", usuario.id)
        .order("created_at", { ascending: false });

    if (erroCompras) {
        console.error("Erro ao carregar histórico de compras:", erroCompras);
        mostrarErro("Ingredientes carregados, mas não foi possível carregar os custos das compras.");
        comprasCarregadas = [];
    } else {
        comprasCarregadas = compras || [];
    }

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

    const nome = document.getElementById("nomeIngrediente").value.trim();
    const categoria = document.getElementById("categoriaIngrediente").value;
    const unidadeBase = document.getElementById("unidadeBaseIngrediente").value;
    const observacoes = document.getElementById("observacoesIngrediente").value.trim();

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

    const quantidade = Number(document.getElementById("quantidadeUnidade").value);

    const valorInformado = document
        .getElementById("valorCompraUnidade")
        .value.trim();

    const custoTotal = valorInformado === ""
        ? null
        : Number(valorInformado);

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarErro("Informe uma quantidade válida.");
        return;
    }

    if (
        custoTotal !== null &&
        (!Number.isFinite(custoTotal) || custoTotal < 0)
    ) {
        mostrarErro("Informe um valor pago válido.");
        return;
    }

    const situacao = document.getElementById("situacaoUnidade").value;

    const parametros = {
        p_ingrediente_id: ingredienteId,
        p_marca: document.getElementById("marcaUnidade").value.trim() || null,
        p_quantidade: quantidade,
        p_custo_total: custoTotal,
        p_situacao: situacao,
        p_tipo_armazenamento: document.getElementById("armazenamentoUnidade").value || null,
        p_localizacao: document.getElementById("localizacaoUnidade").value.trim() || null,
        p_validade: document.getElementById("validadeUnidade").value || null,
        p_data_abertura: situacao === "aberto"
            ? (document.getElementById("aberturaUnidade").value || obterDataAtual())
            : null,
        p_observacoes: document.getElementById("observacoesUnidade").value.trim() || null,
        p_data_compra: obterDataAtual()
    };

    const { data, error } = await supabaseClient.rpc(
        "cadastrar_pacote_com_compra",
        parametros
    );

    if (error) {
        console.error("Erro ao cadastrar pacote e compra:", error);
        mostrarErro("Não foi possível cadastrar o pacote e registrar a compra: " + error.message);
        return;
    }

    if (!data) {
        mostrarErro("A operação não retornou o identificador do pacote.");
        return;
    }

    document.getElementById("formNovaUnidade").reset();
    atualizarCampoDataAbertura();

    mostrarSucesso(
        custoTotal === null
            ? "Pacote cadastrado sem registro de compra."
            : "Pacote cadastrado e compra registrada no histórico."
    );
    await carregarIngredientes();
}

function atualizarCampoDataAbertura() {
    const situacao = document.getElementById("situacaoUnidade");
    const campoData = document.getElementById("aberturaUnidade");

    if (!situacao || !campoData) return;

    campoData.value = situacao.value === "aberto"
        ? obterDataAtual()
        : "";
}

function atualizarSelecaoIngredientes() {
    const select = document.getElementById("ingredienteUnidade");

    if (!select) return;

    select.innerHTML = `
        <option value="">Selecione um ingrediente</option>
        ${ingredientesCarregados.map(item => `
            <option value="${item.id}">
                ${escaparHTML(item.nome)} (${escaparHTML(item.unidade_base)})
            </option>
        `).join("")}
    `;
}

function calcularCustoAtual(ingredienteId) {
    const comprasValidas = comprasCarregadas.filter(compra => {
        const quantidade = Number(compra.quantidade_comprada);
        const custo = Number(compra.custo_total);

        return (
            compra.ingrediente_id === ingredienteId &&
            compra.considerar_no_custo === true &&
            compra.custo_total !== null &&
            compra.custo_total !== undefined &&
            Number.isFinite(quantidade) &&
            quantidade > 0 &&
            Number.isFinite(custo) &&
            custo >= 0 &&
            compra.created_at
        );
    });

    if (comprasValidas.length === 0) return null;

    const ultimaCompra = comprasValidas[0];

    return Number(ultimaCompra.custo_total) /
        Number(ultimaCompra.quantidade_comprada);
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function renderizarTabela() {
    const container = document.getElementById("listaIngredientes");

    if (!container) return;

    const campoPesquisa = document.getElementById("pesquisaIngrediente");
    const pesquisa = campoPesquisa
        ? campoPesquisa.value.trim().toLowerCase()
        : "";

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
                        <th>Total aberto</th>
                        <th>Total fechado</th>
                        <th>Estoque total</th>
                        <th>Custo atual</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtrados.map(item => {
        const unidades = obterUnidadesAtivas(item);
        const abertos = unidades.filter(u => u.situacao === "aberto");
        const fechados = unidades.filter(u => u.situacao === "fechado");

        const totalAberto = somarQuantidades(abertos);
        const totalFechado = somarQuantidades(fechados);
        const total = totalAberto + totalFechado;
        const custoAtual = calcularCustoAtual(item.id);

        return `
                            <tr>
                                <td><strong>${escaparHTML(item.nome)}</strong></td>
                                <td>${escaparHTML(item.categoria || "-")}</td>
                                <td>${formatarQuantidade(totalAberto)} ${escaparHTML(item.unidade_base)}</td>
                                <td>${formatarQuantidade(totalFechado)} ${escaparHTML(item.unidade_base)}</td>
                                <td><strong>${formatarQuantidade(total)} ${escaparHTML(item.unidade_base)}</strong></td>
                                <td>
                                    ${custoAtual === null
                                        ? "-"
                                        : `${formatarMoeda(
                                            custoAtual * (item.unidade_base?.toLowerCase() === "g" ||
                                                        item.unidade_base?.toLowerCase() === "ml" ? 1000 : 1)
                                        )} / ${item.unidade_base?.toLowerCase() === "g"
                                            ? "kg"
                                            : item.unidade_base?.toLowerCase() === "ml"
                                                ? "L"
                                                : escaparHTML(item.unidade_base)}`
                                    }
                                </td>
                                <td>
                                    <button class="btn btn-secundario"
                                        data-embalagens="${item.id}">
                                        Pacotes
                                    </button>

                                    <button class="btn btn-secundario"
                                        data-editar="${item.id}">
                                        Editar
                                    </button>

                                    <button class="btn btn-warning"
                                        data-excluir="${item.id}">
                                        Excluir
                                    </button>
                                </td>
                            </tr>

                            <tr id="linhaEmbalagens-${item.id}" style="display:none;">
                                <td colspan="7">
                                    ${renderizarEmbalagens(item)}
                                    <div id="editorUnidade-${item.id}"></div>
                                </td>
                            </tr>
                        `;
    }).join("")}
                </tbody>
            </table>
        </div>
    `;

    container.querySelectorAll("[data-embalagens]").forEach(botao => {
        botao.addEventListener("click", () => {
            alternarEmbalagens(botao.dataset.embalagens);
        });
    });

    container.querySelectorAll("[data-editar]").forEach(botao => {
        botao.addEventListener("click", () => {
            editarIngrediente(botao.dataset.editar);
        });
    });

    container.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.addEventListener("click", () => {
            excluirIngrediente(botao.dataset.excluir);
        });
    });

    container.querySelectorAll("[data-abrir]").forEach(botao => {
        botao.addEventListener("click", () => {
            abrirPacote(botao.dataset.abrir);
        });
    });

    container.querySelectorAll("[data-editar-unidade]").forEach(botao => {
        botao.addEventListener("click", () => {
            editarUnidade(botao.dataset.editarUnidade);
        });
    });

    container.querySelectorAll("[data-duplicar-unidade]").forEach(botao => {
    botao.addEventListener("click", () => {
        duplicarUnidade(botao.dataset.duplicarUnidade);
        });
    });

    container.querySelectorAll("[data-excluir-unidade]").forEach(botao => {
        botao.addEventListener("click", () => {
            excluirUnidade(botao.dataset.excluirUnidade);
        });
    });
}

function renderizarEmbalagens(ingrediente) {
    const unidades = obterUnidadesAtivas(ingrediente);

    if (unidades.length === 0) {
        return `<p class="lista-vazia">Não há pacotes ou potes ativos.</p>`;
    }

    return `
        <strong>Pacotes e potes de ${escaparHTML(ingrediente.nome)}</strong>

        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Marca</th>
                        <th>Quantidade atual</th>
                        <th>Custo da compra</th>
                        <th>Situação</th>
                        <th>Validade</th>
                        <th>Localização</th>
                        <th>Observações / Lote</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    ${unidades.map(unidade => `
                        <tr>
                            <td>${escaparHTML(unidade.marca || "-")}</td>
                            <td>${formatarQuantidade(unidade.quantidade)} ${escaparHTML(ingrediente.unidade_base)}</td>
                            <td>${unidade.custo_total === null || unidade.custo_total === undefined
            ? "-"
            : formatarMoeda(unidade.custo_total)
        }</td>
                            <td>${unidade.situacao === "aberto" ? "Aberto" : "Fechado"}</td>
                            <td>${formatarData(unidade.validade)}</td>
                            <td>${escaparHTML(unidade.localizacao || "-")}</td>
                            <td>${escaparHTML(unidade.observacoes || "-")}</td>
                            <td>
                                <button class="btn btn-secundario"
                                    data-editar-unidade="${unidade.id}">
                                    Editar
                                </button>

                                <button class="btn btn-secundario"
                                    data-duplicar-unidade="${unidade.id}">
                                    Duplicar
                                </button>

                                ${unidade.situacao === "fechado" ? `
                                    <button class="btn btn-principal"
                                        data-abrir="${unidade.id}">
                                        Abrir
                                    </button>
                                ` : ""}

                                <button class="btn btn-warning"
                                    data-excluir-unidade="${unidade.id}">
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function alternarEmbalagens(id) {
    const linha = document.getElementById(`linhaEmbalagens-${id}`);

    if (!linha) return;

    linha.style.display = linha.style.display === "none"
        ? "table-row"
        : "none";
}

function localizarUnidade(idUnidade) {
    for (const ingrediente of ingredientesCarregados) {
        const unidade = (ingrediente.unidades_estoque || [])
            .find(item => item.id === idUnidade);

        if (unidade) {
            return { ingrediente, unidade };
        }
    }

    return null;
}

function editarUnidade(idUnidade) {
    const resultado = localizarUnidade(idUnidade);

    if (!resultado) {
        mostrarErro("Pacote não encontrado.");
        return;
    }

    const { ingrediente, unidade } = resultado;

    const editor = document.getElementById(`editorUnidade-${ingrediente.id}`);

    if (!editor) return;

    editor.innerHTML = `
        <div class="painel" style="margin-top:20px;">
            <h3>Editar pacote ou pote</h3>

            <form id="formEditarUnidade" class="formulario">
                <div class="campo">
                    <label>Ingrediente</label>
                    <input type="text" value="${escaparHTML(ingrediente.nome)}" disabled>
                </div>

                <div class="campo">
                    <label>Marca</label>
                    <input type="text" name="marca"
                        value="${escaparHTML(unidade.marca || "")}">
                </div>

                <div class="campo">
                    <label>Quantidade (${escaparHTML(ingrediente.unidade_base)})</label>
                    <input type="number" name="quantidade"
                        min="0.001" step="any"
                        value="${escaparHTML(unidade.quantidade)}" required>
                </div>

                <div class="campo">
                    <label>Custo total do pacote (R$)</label>
                    <input type="number" name="custo_total"
                        min="0" step="0.01"
                        placeholder="Ex.: 12.90"
                        value="${unidade.custo_total ?? ""}">
                </div>

                <div class="campo">
                    <label>Situação</label>
                    <select name="situacao" required>
                        <option value="fechado" ${unidade.situacao === "fechado" ? "selected" : ""}>Fechado</option>
                        <option value="aberto" ${unidade.situacao === "aberto" ? "selected" : ""}>Aberto</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Tipo de armazenamento</label>
                    <select name="tipo_armazenamento">
                        <option value="">Selecione</option>
                        <option value="Ambiente" ${unidade.tipo_armazenamento === "Ambiente" ? "selected" : ""}>Ambiente</option>
                        <option value="Geladeira" ${unidade.tipo_armazenamento === "Geladeira" ? "selected" : ""}>Geladeira</option>
                        <option value="Freezer" ${unidade.tipo_armazenamento === "Freezer" ? "selected" : ""}>Freezer</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Localização</label>
                    <input type="text" name="localizacao"
                        value="${escaparHTML(unidade.localizacao || "")}">
                </div>

                <div class="campo">
                    <label>Validade</label>
                    <input type="date" name="validade"
                        value="${escaparHTML(unidade.validade || "")}">
                </div>

                <div class="campo">
                    <label>Data de abertura</label>
                    <input type="date" name="data_abertura"
                        value="${escaparHTML(unidade.data_abertura || "")}">
                </div>

                <div class="campo">
                    <label>Observações / Lote</label>
                    <input type="text" name="observacoes"
                        placeholder="Ex.: Lote 123, embalagem danificada..."
                        value="${escaparHTML(unidade.observacoes || "")}">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Salvar alterações
                    </button>

                    <button type="button" class="btn btn-secundario"
                        id="cancelarEdicaoUnidade">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    `;

    const linha = document.getElementById(`linhaEmbalagens-${ingrediente.id}`);

    if (linha) linha.style.display = "table-row";

    document.getElementById("formEditarUnidade")
        .addEventListener("submit", evento => {
            salvarEdicaoUnidade(evento, idUnidade);
        });

    document.getElementById("cancelarEdicaoUnidade")
        .addEventListener("click", () => {
            editor.innerHTML = "";
        });

    editor.scrollIntoView({ behavior: "smooth", block: "center" });
}


function duplicarUnidade(idUnidade) {
    const resultado = localizarUnidade(idUnidade);

    if (!resultado) {
        mostrarErro("Pacote não encontrado.");
        return;
    }

    const { ingrediente, unidade } = resultado;

    const editor = document.getElementById(
        `editorUnidade-${ingrediente.id}`
    );

    if (!editor) return;

    editor.innerHTML = `
        <div class="painel" style="margin-top:20px;">
            <h3>Duplicar pacote ou pote</h3>

            <form id="formDuplicarUnidade" class="formulario">
                <div class="campo">
                    <label>Ingrediente</label>
                    <input type="text"
                        value="${escaparHTML(ingrediente.nome)}"
                        disabled>
                </div>

                <div class="campo">
                    <label>Marca</label>
                    <input type="text" name="marca"
                        value="${escaparHTML(unidade.marca || "")}">
                </div>

                <div class="campo">
                    <label>Quantidade (${escaparHTML(ingrediente.unidade_base)})</label>
                    <input type="number" name="quantidade"
                        min="0.001" step="any"
                        value="${escaparHTML(unidade.quantidade)}"
                        required>
                </div>

                <div class="campo">
                    <label>Custo total do pacote (R$)</label>
                    <input type="number" name="custo_total"
                        min="0" step="0.01"
                        value="${unidade.custo_total ?? ""}">
                </div>

                <div class="campo">
                    <label>Situação</label>
                    <select name="situacao" required>
                        <option value="fechado" ${unidade.situacao === "fechado" ? "selected" : ""}>Fechado</option>
                        <option value="aberto" ${unidade.situacao === "aberto" ? "selected" : ""}>Aberto</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Tipo de armazenamento</label>
                    <select name="tipo_armazenamento">
                        <option value="">Selecione</option>
                        <option value="Ambiente" ${unidade.tipo_armazenamento === "Ambiente" ? "selected" : ""}>Ambiente</option>
                        <option value="Geladeira" ${unidade.tipo_armazenamento === "Geladeira" ? "selected" : ""}>Geladeira</option>
                        <option value="Freezer" ${unidade.tipo_armazenamento === "Freezer" ? "selected" : ""}>Freezer</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Localização</label>
                    <input type="text" name="localizacao"
                        value="${escaparHTML(unidade.localizacao || "")}">
                </div>

                <div class="campo">
                    <label>Validade</label>
                    <input type="date" name="validade"
                        value="${escaparHTML(unidade.validade || "")}">
                </div>

                <div class="campo">
                    <label>Data de abertura</label>
                    <input type="date" name="data_abertura"
                        value="${unidade.situacao === "aberto" ? obterDataAtual() : ""}">
                </div>

                <div class="campo">
                    <label>Observações / Lote</label>
                    <input type="text" name="observacoes"
                        value="${escaparHTML(unidade.observacoes || "")}">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Criar novo pacote
                    </button>

                    <button type="button"
                        class="btn btn-secundario"
                        id="cancelarDuplicacaoUnidade">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    `;

    const linha = document.getElementById(
        `linhaEmbalagens-${ingrediente.id}`
    );

    if (linha) linha.style.display = "table-row";

    document.getElementById("formDuplicarUnidade")
        .addEventListener("submit", evento => {
            cadastrarUnidadeDuplicada(
                evento,
                ingrediente.id
            );
        });

    document.getElementById("cancelarDuplicacaoUnidade")
        .addEventListener("click", () => {
            editor.innerHTML = "";
        });

    editor.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

async function cadastrarUnidadeDuplicada(evento, ingredienteId) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Usuário não identificado.");
        return;
    }

    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);

    const quantidade = Number(dados.get("quantidade"));
    const custoInformado = String(dados.get("custo_total") ?? "").trim();
    const custoTotal = custoInformado === "" ? null : Number(custoInformado);

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarErro("Informe uma quantidade válida.");
        return;
    }

    if (custoTotal !== null && (!Number.isFinite(custoTotal) || custoTotal < 0)) {
        mostrarErro("Informe um custo válido.");
        return;
    }

    const situacao = dados.get("situacao");

    const parametros = {
        p_ingrediente_id: ingredienteId,
        p_marca: String(dados.get("marca") || "").trim() || null,
        p_quantidade: quantidade,
        p_custo_total: custoTotal,
        p_situacao: situacao,
        p_tipo_armazenamento: dados.get("tipo_armazenamento") || null,
        p_localizacao: String(dados.get("localizacao") || "").trim() || null,
        p_validade: dados.get("validade") || null,
        p_data_abertura: situacao === "aberto"
            ? (dados.get("data_abertura") || obterDataAtual())
            : null,
        p_observacoes: String(dados.get("observacoes") || "").trim() || null,
        p_data_compra: obterDataAtual()
    };

    const { data, error } = await supabaseClient.rpc(
        "cadastrar_pacote_com_compra",
        parametros
    );

    if (error || !data) {
        console.error("Erro ao duplicar pacote:", error);
        mostrarErro("Não foi possível duplicar o pacote.");
        return;
    }

    formulario.reset();

    mostrarSucesso("Pacote duplicado com sucesso.");

    await carregarIngredientes();
}

async function salvarEdicaoUnidade(evento, idUnidade) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Faça login novamente.");
        return;
    }

    const formulario = evento.currentTarget;
    const form = new FormData(formulario);

    const quantidade = Number(form.get("quantidade"));
    const situacao = form.get("situacao");

    const custoInformado = String(form.get("custo_total") ?? "").trim();
    const custoTotal = custoInformado === ""
        ? null
        : Number(custoInformado);

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarErro("Informe uma quantidade válida.");
        return;
    }

    if (
        custoTotal !== null &&
        (!Number.isFinite(custoTotal) || custoTotal < 0)
    ) {
        mostrarErro("Informe um custo válido.");
        return;
    }

    const dataAberturaInformada = form.get("data_abertura");

    const dados = {
        marca: String(form.get("marca") || "").trim() || null,
        quantidade,
        situacao,
        tipo_armazenamento: form.get("tipo_armazenamento") || null,
        localizacao: String(form.get("localizacao") || "").trim() || null,
        validade: form.get("validade") || null,
        data_abertura: situacao === "aberto"
            ? (dataAberturaInformada || obterDataAtual())
            : null,
        observacoes: String(form.get("observacoes") || "").trim() || null
    };

    const { error } = await supabaseClient
        .from("unidades_estoque")
        .update(dados)
        .eq("id", idUnidade)
        .eq("usuario_id", usuario.id);

    if (error) {
        console.error("Erro ao editar pacote:", error);
        mostrarErro("Não foi possível salvar as alterações do pacote.");
        return;
    }

    const { error: erroCusto } = await supabaseClient.rpc(
        "atualizar_custo_pacote",
        {
            p_unidade_estoque_id: idUnidade,
            p_custo_total: custoTotal
        }
    );

    if (erroCusto) {
        console.error("Erro ao atualizar custo do pacote:", erroCusto);
        mostrarErro("Os dados do pacote foram salvos, mas não foi possível atualizar o custo.");
        return;
    }

    const resultado = localizarUnidade(idUnidade);
    const ingredienteId = resultado?.ingrediente.id;

    mostrarSucesso("Pacote atualizado com sucesso.");

    await carregarIngredientes();

    if (ingredienteId) {
        const linha = document.getElementById(`linhaEmbalagens-${ingredienteId}`);
        if (linha) linha.style.display = "table-row";
    }
}


async function excluirUnidade(idUnidade) {
    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Faça login novamente.");
        return;
    }

    const opcao = prompt(
        "Escolha uma opção:\n\n" +
        "1 - Retirar do estoque (mantém a compra no custo)\n" +
        "2 - Excluir por erro de cadastro (invalida a compra vinculada)\n\n" +
        "Digite 1 ou 2:"
    );

    if (opcao === null) return;

    if (opcao !== "1" && opcao !== "2") {
        alert("Opção inválida.");
        return;
    }

    const mensagem = opcao === "1"
        ? "Confirma a retirada deste pacote do estoque?"
        : "Confirma a exclusão por erro de cadastro? A compra vinculada deixará de ser considerada no custo.";

    if (!confirm(mensagem)) return;

    let resultado;

    if (opcao === "1") {
        resultado = await supabaseClient
            .from("unidades_estoque")
            .update({ ativo: false })
            .eq("id", idUnidade)
            .eq("usuario_id", usuario.id);
    } else {
        resultado = await supabaseClient.rpc(
            "excluir_pacote_por_erro",
            { p_unidade_estoque_id: idUnidade }
        );
    }

    if (resultado.error) {
        console.error("Erro ao excluir pacote:", resultado.error);
        alert("Erro ao realizar a operação: " + resultado.error.message);
        return;
    }

    alert(
        opcao === "1"
            ? "Pacote retirado do estoque."
            : "Pacote excluído por erro de cadastro."
    );

    await carregarIngredientes();
}

function editarIngrediente(id) {
    const ingrediente = ingredientesCarregados.find(item => item.id === id);

    if (!ingrediente) return;

    ingredienteEmEdicao = id;

    document.getElementById("editarNomeIngrediente").value = ingrediente.nome;
    document.getElementById("editarCategoriaIngrediente").value = ingrediente.categoria || "";
    document.getElementById("editarUnidadeBaseIngrediente").value = ingrediente.unidade_base;
    document.getElementById("editarObservacoesIngrediente").value = ingrediente.observacoes || "";

    const painel = document.getElementById("painelEdicaoIngrediente");

    painel.style.display = "block";
    painel.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function salvarEdicaoIngrediente(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario || !ingredienteEmEdicao) return;

    const nome = document.getElementById("editarNomeIngrediente").value.trim();

    if (!nome) {
        mostrarErro("Informe o nome do ingrediente.");
        return;
    }

    const duplicado = ingredientesCarregados.find(item =>
        item.id !== ingredienteEmEdicao &&
        item.nome.toLowerCase() === nome.toLowerCase()
    );

    if (duplicado) {
        mostrarErro("Já existe outro ingrediente com esse nome.");
        return;
    }

    const { error } = await supabaseClient
        .from("ingredientes")
        .update({
            nome,
            categoria: document.getElementById("editarCategoriaIngrediente").value || null,
            unidade_base: document.getElementById("editarUnidadeBaseIngrediente").value,
            observacoes: document.getElementById("editarObservacoesIngrediente").value.trim() || null
        })
        .eq("id", ingredienteEmEdicao)
        .eq("usuario_id", usuario.id);

    if (error) {
        console.error("Erro ao editar ingrediente:", error);
        mostrarErro("Não foi possível salvar as alterações.");
        return;
    }

    cancelarEdicaoIngrediente();
    mostrarSucesso("Ingrediente atualizado.");
    await carregarIngredientes();
}

function cancelarEdicaoIngrediente() {
    ingredienteEmEdicao = null;

    document.getElementById("formEditarIngrediente").reset();
    document.getElementById("painelEdicaoIngrediente").style.display = "none";
}

async function verificarVinculosHistoricos(idIngrediente, usuarioId) {
    const verificacoes = [
        {
            tabela: "receita_ingredientes",
            descricao: "receitas"
        },
        {
            tabela: "producao_consumos",
            descricao: "registros de produção"
        },
        {
            tabela: "movimentacoes",
            descricao: "movimentações de estoque"
        },
        {
            tabela: "compras_ingredientes",
            descricao: "histórico de compras"
        }
    ];

    const encontrados = [];

    for (const verificacao of verificacoes) {
        const { data, error } = await supabaseClient
            .from(verificacao.tabela)
            .select("id")
            .eq("ingrediente_id", idIngrediente)
            .eq("usuario_id", usuarioId)
            .limit(1);

        if (error) {
            console.error(
                `Erro ao verificar vínculos em ${verificacao.tabela}:`,
                error
            );

            throw new Error(
                `Não foi possível verificar os vínculos em ${verificacao.tabela}.`
            );
        }

        if (data && data.length > 0) {
            encontrados.push(verificacao.descricao);
        }
    }

    return encontrados;
}

async function excluirIngrediente(id) {
    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Faça login novamente.");
        return;
    }

    const ingrediente = ingredientesCarregados.find(item => item.id === id);

    if (!ingrediente) return;

    let vinculos;

    try {
        vinculos = await verificarVinculosHistoricos(id, usuario.id);
    } catch (erro) {
        console.error("Erro ao verificar histórico:", erro);
        mostrarErro(erro.message);
        return;
    }

    if (vinculos.length > 0) {
        mostrarErro(
            `Não é possível excluir "${ingrediente.nome}". Existem vínculos com: ${vinculos.join(", ")}. O histórico será preservado.`
        );
        return;
    }

    const confirmar = confirm(
        `Deseja realmente excluir "${ingrediente.nome}" e todas as suas embalagens?\n\nEssa ação não poderá ser desfeita.`
    );

    if (!confirmar) return;

    const { error } = await supabaseClient
        .from("ingredientes")
        .delete()
        .eq("id", id)
        .eq("usuario_id", usuario.id);

    if (error) {
        console.error("Erro ao excluir ingrediente:", error);

        mostrarErro(
            "Não foi possível excluir o ingrediente. Pode existir outro vínculo no banco de dados."
        );

        return;
    }

    mostrarSucesso("Ingrediente e embalagens vinculadas excluídos.");
    await carregarIngredientes();
}

async function abrirPacote(idUnidade) {
    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarErro("Faça login novamente.");
        return;
    }

    const { error } = await supabaseClient
        .from("unidades_estoque")
        .update({
            situacao: "aberto",
            data_abertura: obterDataAtual()
        })
        .eq("id", idUnidade)
        .eq("usuario_id", usuario.id)
        .eq("situacao", "fechado");

    if (error) {
        console.error("Erro ao abrir pacote:", error);
        mostrarErro("Não foi possível registrar a abertura.");
        return;
    }

    const resultado = localizarUnidade(idUnidade);
    const ingredienteId = resultado?.ingrediente.id;

    mostrarSucesso("Embalagem aberta e incluída no total aberto.");
    await carregarIngredientes();

    if (ingredienteId) {
        const linha = document.getElementById(`linhaEmbalagens-${ingredienteId}`);
        if (linha) linha.style.display = "table-row";
    }
}

function obterUnidadesAtivas(ingrediente) {
    return (ingrediente.unidades_estoque || [])
        .filter(unidade => unidade.ativo !== false);
}

function somarQuantidades(unidades) {
    return unidades.reduce(
        (soma, unidade) => soma + Number(unidade.quantidade || 0),
        0
    );
}

function obterDataAtual() {
    const hoje = new Date();

    return [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0"),
        String(hoje.getDate()).padStart(2, "0")
    ].join("-");
}

function formatarQuantidade(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        maximumFractionDigits: 3
    });
}

function formatarData(data) {
    if (!data) return "-";

    const partes = data.split("-");

    if (partes.length !== 3) return data;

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

    if (!mensagem) return;

    mensagem.innerHTML = `
        <div class="mensagem sucesso">${escaparHTML(texto)}</div>
    `;
}

function mostrarErro(texto) {
    const mensagem = document.getElementById("mensagemSistema");

    if (!mensagem) return;

    mensagem.innerHTML = `
        <div class="mensagem erro">${escaparHTML(texto)}</div>
    `;
}
