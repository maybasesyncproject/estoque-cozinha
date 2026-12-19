
import supabaseClient from "./supabase.js";

let receitasCarregadas = [];
let ingredientesDisponiveis = [];
let receitaEmEdicaoId = null;
let componenteEmEdicaoId = null;
let comprasIngredientes = [];
let atualizacaoTabela = 0;

export async function iniciarReceitas() {
    renderizarReceitas();
    await carregarDados();
}

function renderizarReceitas() {
    const container = document.getElementById("conteudoReceitas");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Cadastrar receita</h2>

            <form id="formNovaReceita" class="formulario">

                <div class="campo">
                    <label>Nome da receita</label>
                    <input type="text" id="nomeReceita" required
                        placeholder="Ex.: Brownie tradicional">
                </div>

                <div class="campo">
                    <label>Categoria</label>
                    <select id="categoriaReceita">
                        <option value="">Selecione</option>
                        <option value="Massas">Massas</option>
                        <option value="Bolos">Bolos</option>
                        <option value="Cookies">Cookies</option>
                        <option value="Recheios">Recheios</option>
                        <option value="Coberturas">Coberturas</option>
                        <option value="Doces">Doces</option>
                        <option value="Salgados">Salgados</option>
                        <option value="Paes">Pães</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Peso total da receita (g)</label>
                    <input type="number" id="pesoTotalReceita"
                        min="0" step="any">
                </div>

                <div class="campo">
                    <label>Rendimento</label>
                    <input type="number" id="rendimentoReceita"
                        min="0" step="any" required>
                </div>
                

                <div class="campo">
                    <label>Unidade do rendimento</label>
                    <select id="unidadeRendimentoReceita" required>
                        <option value="un">Unidades</option>
                        <option value="g">Gramas</option>
                        <option value="kg">Quilogramas</option>
                        <option value="porcoes">Porções</option>
                        <option value="formas">Formas</option>
                        <option value="unidades">Unidades produzidas</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Modo de preparo</label>
                    <textarea id="modoPreparoReceita"
                        placeholder="Descreva o processo de preparo..."></textarea>
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <textarea id="observacoesReceita"></textarea>
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Cadastrar receita
                    </button>
                </div>

            </form>
        </div>


        <div class="painel">
            <h2>Adicionar componentes à ficha técnica</h2>

            <form id="formIngredienteReceita" class="formulario">

                <div class="campo">
                    <label>Receita principal</label>
                    <select id="receitaSelecionada" required>
                        <option value="">Selecione uma receita</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Tipo de componente</label>
                    <select id="tipoComponenteReceita" required>
                        <option value="ingrediente">Ingrediente</option>
                        <option value="sub_receita">Sub-receita</option>
                    </select>
                </div>

                <div class="campo" id="campoIngredienteReceita">
                    <label>Ingrediente</label>
                    <select id="ingredienteSelecionado">
                        <option value="">Selecione um ingrediente</option>
                    </select>
                </div>

                <div class="campo" id="campoSubReceita" style="display: none;">
                    <label>Sub-receita</label>
                    <select id="subReceitaSelecionada">
                        <option value="">Selecione uma sub-receita</option>
                    </select>
                </div>

                <div class="campo" id="campoUnidadeSubReceita" style="display: none;">
                    <label>Forma de utilização</label>
                    <select id="unidadeSubReceita">
                        <option value="g">Gramas (g)</option>
                        <option value="rendimento">Unidades / rendimento</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Quantidade utilizada (g/un)</label>
                    <input type="number" id="quantidadeIngredienteReceita"
                        min="0.001" step="any" required>
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacaoIngredienteReceita">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Adicionar componente
                    </button>
                </div>

            </form>
        </div>


        <div class="painel">
            <h2>Receitas cadastradas</h2>

            <div class="campo" style="max-width: 400px; margin-bottom: 20px;">
                <label>Pesquisar receita</label>
                <input type="text" id="pesquisaReceita"
                    placeholder="Digite o nome...">
            </div>

            <div id="listaReceitas">
                <p class="lista-vazia">Carregando receitas...</p>
            </div>
        </div>

        <div id="detalhesReceita"></div>
    `;

    document.getElementById("formNovaReceita")
        .addEventListener("submit", cadastrarReceita);

    document.getElementById("formIngredienteReceita")
        .addEventListener("submit", adicionarIngredienteReceita);

    document.getElementById("tipoComponenteReceita")
        .addEventListener("change", alternarTipoComponente);

    document.getElementById("receitaSelecionada")
        .addEventListener("change", atualizarSelecoesSubReceitas);

    document.getElementById("pesquisaReceita")
        .addEventListener("input", renderizarTabela);
}


async function carregarDados() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const [resultadoReceitas, resultadoIngredientes, resultadoCompras] =
        await Promise.all([
            supabaseClient
                .from("receitas")
                .select("*")
                .eq("usuario_id", usuario.id)
                .eq("ativo", true)
                .order("nome"),

            supabaseClient
                .from("ingredientes")
                .select("id, nome, unidade_base")
                .eq("usuario_id", usuario.id)
                .order("nome"),

            supabaseClient
                .from("compras_ingredientes")
                .select("id, ingrediente_id, quantidade_comprada, custo_total, data_compra, created_at")
                .eq("usuario_id", usuario.id)
                .eq("considerar_no_custo", true)
                .not("custo_total", "is", null)
                .order("created_at", { ascending: false })
        ]);

    if (resultadoReceitas.error) {
        console.error("Erro ao carregar receitas:", resultadoReceitas.error);
        mostrarMensagem("Não foi possível carregar as receitas.", "erro");
        return;
    }

    if (resultadoIngredientes.error) {
        console.error("Erro ao carregar ingredientes:", resultadoIngredientes.error);
        mostrarMensagem("Não foi possível carregar os ingredientes.", "erro");
        return;
    }

    if (resultadoCompras.error) {
        console.error("Erro ao carregar compras:", resultadoCompras.error);
        mostrarMensagem("Não foi possível carregar os custos dos ingredientes.", "erro");
        return;
    }

    receitasCarregadas = resultadoReceitas.data || [];
    ingredientesDisponiveis = resultadoIngredientes.data || [];
    comprasIngredientes = resultadoCompras.data || [];

    atualizarSelecoes();
    renderizarTabela();
}

function obterCustoUnitario(ingredienteId) {
    const compra = comprasIngredientes.find(
        item => item.ingrediente_id === ingredienteId
    );

    if (!compra || !compra.quantidade_comprada || compra.custo_total === null) {
        return null;
    }

    return Number(compra.custo_total) /
        Number(compra.quantidade_comprada);
}

function calcularCustoIngrediente(ingredienteId, quantidade) {
    const custoUnitario = obterCustoUnitario(ingredienteId);

    if (custoUnitario === null || quantidade == null) {
        return null;
    }

    return custoUnitario * Number(quantidade);
}


async function calcularCustoReceita(receitaId, cache = new Map(), caminho = new Set()) {
    if (cache.has(receitaId)) {
        return cache.get(receitaId);
    }

    // Impede ciclos entre receitas
    if (caminho.has(receitaId)) {
        console.error("Ciclo detectado entre sub-receitas:", receitaId);
        return null;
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
            sub_receita:receitas!receita_ingredientes_sub_receita_id_fkey (
                peso_total_g
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .eq("receita_id", receitaId);

    if (error) {
        console.error("Erro ao calcular custo da receita:", error);
        return null;
    }

    let custoTotal = 0;

    for (const item of data || []) {
        const quantidade = Number(item.quantidade);

        if (!Number.isFinite(quantidade)) {
            return null;
        }

        if (item.ingrediente_id) {
            const custo = calcularCustoIngrediente(
                item.ingrediente_id,
                quantidade
            );

            if (custo === null) return null;

            custoTotal += custo;
            continue;
        }

        if (item.sub_receita_id) {
            const custoSubReceita = await calcularCustoReceita(
                item.sub_receita_id,
                cache,
                novoCaminho
            );

            if (custoSubReceita === null) return null;

            if (item.unidade_utilizada === "rendimento") {
                custoTotal += custoSubReceita * quantidade;

            } else if (item.unidade_utilizada === "g") {
                const pesoTotal = Number(item.sub_receita?.peso_total_g);

                if (!Number.isFinite(pesoTotal) || pesoTotal <= 0) {
                    return null;
                }

                custoTotal += (custoSubReceita / pesoTotal) * quantidade;

            } else {
                return null;
            }
        }
    }

    cache.set(receitaId, custoTotal);

    return custoTotal;
}


async function cadastrarReceita(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Faça login novamente.", "erro");
        return;
    }

    const nome = document.getElementById("nomeReceita").value.trim();
    const rendimento = Number(
        document.getElementById("rendimentoReceita").value
    );

    const pesoTotal = obterNumero("pesoTotalReceita");

    if (!nome || !Number.isFinite(rendimento) || rendimento <= 0) {
        mostrarMensagem("Informe o nome e um rendimento válido.", "erro");
        return;
    }

    const dados = {
        usuario_id: usuario.id,
        nome,
        categoria: document.getElementById("categoriaReceita").value || null,
        peso_total_g: pesoTotal,
        rendimento_quantidade: rendimento,
        rendimento_unidade:
            document.getElementById("unidadeRendimentoReceita").value,
        modo_preparo:
            document.getElementById("modoPreparoReceita").value.trim() || null,
        observacoes:
            document.getElementById("observacoesReceita").value.trim() || null,
        ativo: true
    };

    let resultado;

    if (receitaEmEdicaoId) {
        resultado = await supabaseClient
            .from("receitas")
            .update(dados)
            .eq("id", receitaEmEdicaoId)
            .eq("usuario_id", usuario.id);
    } else {
        resultado = await supabaseClient
            .from("receitas")
            .insert(dados);
    }

    const { error } = resultado;

    if (error) {
        console.error("Erro ao cadastrar receita:", error);
        mostrarMensagem("Não foi possível cadastrar a receita.", "erro");
        return;
    }

    const estavaEditando = Boolean(receitaEmEdicaoId);

    receitaEmEdicaoId = null;

    document.getElementById("formNovaReceita").reset();

    document.querySelector("#formNovaReceita button[type='submit']")
        .textContent = "Cadastrar receita";

    mostrarMensagem(
        estavaEditando
            ? "Receita atualizada com sucesso."
            : "Receita cadastrada com sucesso.",
        "sucesso"
    );

    await carregarDados();
}



async function adicionarIngredienteReceita(evento) {
    evento.preventDefault();

    const usuario = window.usuarioAtual;

    if (!usuario) {
        mostrarMensagem("Faça login novamente.", "erro");
        return;
    }

    const receitaId = document.getElementById("receitaSelecionada").value;
    const tipo = document.getElementById("tipoComponenteReceita").value;

    const quantidade = Number(
        document.getElementById("quantidadeIngredienteReceita").value
    );

    if (!receitaId || !Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarMensagem("Informe uma quantidade válida.", "erro");
        return;
    }

    const dados = {
        usuario_id: usuario.id,
        receita_id: receitaId,
        ingrediente_id: null,
        sub_receita_id: null,
        unidade_utilizada: null,
        quantidade,
        observacoes:
            document.getElementById("observacaoIngredienteReceita")
                .value.trim() || null
    };

    if (tipo === "ingrediente") {
        const ingredienteId =
            document.getElementById("ingredienteSelecionado").value;

        if (!ingredienteId) {
            mostrarMensagem("Selecione um ingrediente.", "erro");
            return;
        }

        dados.ingrediente_id = ingredienteId;

    } else {
        const subReceitaId =
            document.getElementById("subReceitaSelecionada").value;

        const unidade =
            document.getElementById("unidadeSubReceita").value;

        const subReceita = receitasCarregadas.find(
            receita => receita.id === subReceitaId
        );

        if (!subReceita) {
            mostrarMensagem("Selecione uma sub-receita válida.", "erro");
            return;
        }

        if (subReceitaId === receitaId) {
            mostrarMensagem("Uma receita não pode utilizar a si mesma.", "erro");
            return;
        }

        if (
            unidade === "g" &&
            (!subReceita.peso_total_g || subReceita.peso_total_g <= 0)
        ) {
            mostrarMensagem(
                "A sub-receita precisa ter um peso total válido para utilização em gramas.",
                "erro"
            );
            return;
        }

        if (
            unidade === "rendimento" &&
            (!subReceita.rendimento_quantidade ||
                subReceita.rendimento_quantidade <= 0)
        ) {
            mostrarMensagem("O rendimento da sub-receita é inválido.", "erro");
            return;
        }

        dados.sub_receita_id = subReceitaId;
        dados.unidade_utilizada = unidade;
    }

    let resultado;

    if (componenteEmEdicaoId) {
        resultado = await supabaseClient
            .from("receita_ingredientes")
            .update(dados)
            .eq("id", componenteEmEdicaoId)
            .eq("usuario_id", usuario.id)
            .eq("receita_id", receitaId);
    } else {
        resultado = await supabaseClient
            .from("receita_ingredientes")
            .insert(dados);
    }

    const { error } = resultado;

    if (error) {
        console.error("Erro ao salvar componente:", error);

        if (error.code === "23505") {
            mostrarMensagem(
                "Esse componente já está na ficha técnica.",
                "erro"
            );
        } else {
            mostrarMensagem(
                "Não foi possível salvar o componente.",
                "erro"
            );
        }

        return;
    }

    const estavaEditando = Boolean(componenteEmEdicaoId);

    componenteEmEdicaoId = null;
    
    document.getElementById("receitaSelecionada").disabled = false;     

    document.getElementById("formIngredienteReceita").reset();

    document.querySelector(
        "#formIngredienteReceita button[type='submit']"
    ).textContent = "Adicionar componente";

    alternarTipoComponente();

    mostrarMensagem(
        estavaEditando
            ? "Componente atualizado com sucesso."
            : "Componente adicionado à ficha técnica.",
        "sucesso"
    );

    await mostrarDetalhesReceita(receitaId);
}



function atualizarSelecoes() {
    const selectReceita = document.getElementById("receitaSelecionada");
    const selectIngrediente = document.getElementById("ingredienteSelecionado");

    selectReceita.innerHTML = `
        <option value="">Selecione uma receita</option>
        ${receitasCarregadas.map(receita => `
            <option value="${receita.id}">
                ${escaparHTML(receita.nome)}
            </option>
        `).join("")}
    `;

    selectIngrediente.innerHTML = `
        <option value="">Selecione um ingrediente</option>
        ${ingredientesDisponiveis.map(ingrediente => `
            <option value="${ingrediente.id}">
                ${escaparHTML(ingrediente.nome)}
                (${escaparHTML(ingrediente.unidade_base)})
            </option>
        `).join("")}
    `;

    atualizarSelecoesSubReceitas();
    alternarTipoComponente();
}

function atualizarSelecoesSubReceitas() {
    const selectReceita = document.getElementById("receitaSelecionada");
    const selectSubReceita = document.getElementById("subReceitaSelecionada");

    if (!selectSubReceita) return;

    const receitaPrincipalId = selectReceita.value;

    const disponiveis = receitasCarregadas.filter(
        receita => receita.id !== receitaPrincipalId
    );

    selectSubReceita.innerHTML = `
        <option value="">Selecione uma sub-receita</option>
        ${disponiveis.map(receita => `
            <option value="${receita.id}">
                ${escaparHTML(receita.nome)}
            </option>
        `).join("")}
    `;
}

function alternarTipoComponente() {
    const tipo = document.getElementById("tipoComponenteReceita").value;

    document.getElementById("campoIngredienteReceita").style.display =
        tipo === "ingrediente" ? "" : "none";

    document.getElementById("campoSubReceita").style.display =
        tipo === "sub_receita" ? "" : "none";

    document.getElementById("campoUnidadeSubReceita").style.display =
        tipo === "sub_receita" ? "" : "none";

    document.getElementById("ingredienteSelecionado").required =
        tipo === "ingrediente";

    document.getElementById("subReceitaSelecionada").required =
        tipo === "sub_receita";
}



async function renderizarTabela() {
    const atualizacaoAtual = ++atualizacaoTabela;
    const container = document.getElementById("listaReceitas");

    if (!container) return;

    const pesquisa = document.getElementById("pesquisaReceita")
        ?.value.trim().toLowerCase() || "";

    const filtradas = receitasCarregadas.filter(receita =>
        receita.nome.toLowerCase().includes(pesquisa)
    );

    if (filtradas.length === 0) {
        container.innerHTML = `
            <p class="lista-vazia">Nenhuma receita encontrada.</p>
        `;
        return;
    }

    container.innerHTML = `
        <p class="lista-vazia">Calculando valores...</p>
    `;

    const custos = await Promise.all(
        filtradas.map(receita =>
            calcularCustoReceita(receita.id)
        )
    );

    if (atualizacaoAtual !== atualizacaoTabela) return;

    container.innerHTML = `
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Receita</th>
                        <th>Categoria</th>
                        <th>Peso total</th>
                        <th>Rendimento</th>
                        <th>Valor</th>
                        <th>Ficha técnica</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtradas.map((receita, index) => `
                        <tr>
                            <td><strong>${escaparHTML(receita.nome)}</strong></td>

                            <td>${escaparHTML(receita.categoria || "-")}</td>

                            <td>
                                ${receita.peso_total_g == null
                                    ? "-"
                                    : formatarQuantidade(receita.peso_total_g) + " g"
                                }
                            </td>

                            <td>
                                ${formatarQuantidade(receita.rendimento_quantidade)}
                                ${escaparHTML(receita.rendimento_unidade)}
                            </td>

                            <td>
                                ${custos[index] === null
                                    ? "Indisponível"
                                    : custos[index].toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL"
                                    })
                                }
                            </td>

                            <td>
                                <button
                                    class="btn btn-secundario"
                                    data-receita="${receita.id}">
                                    Ver ficha técnica
                                </button>
                            </td>

                            <td>
                                <button
                                    class="btn btn-secundario"
                                    data-editar="${receita.id}">
                                    Editar
                                </button>

                                <button
                                    class="btn btn-perigo"
                                    data-inativar="${receita.id}">
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    container.querySelectorAll("[data-receita]").forEach(botao => {
        botao.addEventListener("click", () => {
            mostrarDetalhesReceita(botao.dataset.receita);
        });
    });

    container.querySelectorAll("[data-editar]").forEach(botao => {
        botao.addEventListener("click", () => {
            editarReceita(botao.dataset.editar);
        });
    });

    container.querySelectorAll("[data-inativar]").forEach(botao => {
        botao.addEventListener("click", () => {
            excluirReceita(botao.dataset.inativar);
        });
    });
}


function editarReceita(id) {
    const receita = receitasCarregadas.find(item => item.id === id);

    if (!receita) return;

    receitaEmEdicaoId = id;

    document.getElementById("nomeReceita").value = receita.nome;
    document.getElementById("categoriaReceita").value = receita.categoria || "";
    document.getElementById("pesoTotalReceita").value = receita.peso_total_g ?? "";
    document.getElementById("rendimentoReceita").value = receita.rendimento_quantidade;
    document.getElementById("unidadeRendimentoReceita").value = receita.rendimento_unidade;
    document.getElementById("modoPreparoReceita").value = receita.modo_preparo || "";
    document.getElementById("observacoesReceita").value = receita.observacoes || "";

    const botao = document.querySelector("#formNovaReceita button[type='submit']");
    botao.textContent = "Salvar alterações";

    document.getElementById("nomeReceita").focus();
}

async function excluirReceita(id) {
    const confirmar = window.confirm(
        "Deseja realmente excluir esta receita? Ela deixará de aparecer nas receitas ativas, mas o histórico será preservado."
    );

    if (!confirmar) return;

    const usuario = window.usuarioAtual;

    const { error } = await supabaseClient
        .from("receitas")
        .update({ ativo: false })
        .eq("id", id)
        .eq("usuario_id", usuario.id);

    if (error) {
        console.error("Erro ao inativar receita:", error);
        mostrarMensagem("Não foi possível excluir a receita.", "erro");
        return;
    }

    if (receitaEmEdicaoId === id) {
        receitaEmEdicaoId = null;
        document.getElementById("formNovaReceita").reset();

        document.querySelector("#formNovaReceita button[type='submit']")
            .textContent = "Cadastrar receita";
    }

    document.getElementById("detalhesReceita").innerHTML = "";

    mostrarMensagem("Receita excluída com sucesso.", "sucesso");

    await carregarDados();
}


async function mostrarDetalhesReceita(receitaId) {
    const receita = receitasCarregadas.find(
        item => item.id === receitaId
    );

    if (!receita) return;

    const container = document.getElementById("detalhesReceita");

    container.innerHTML = `
        <div class="painel">
           <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
                <h2>Ficha técnica: ${escaparHTML(receita.nome)}</h2>

                <button type="button" class="btn btn-secundario" id="imprimirFichaTecnica">
                    Imprimir ficha técnica
                </button>
            </div>
            <p class="lista-vazia">Carregando ingredientes...</p>
        </div>
    `;

    const { data, error } = await supabaseClient
        .from("receita_ingredientes")
        .select(`
            id,
            quantidade,
            observacoes,
            ingrediente_id,
            sub_receita_id,
            unidade_utilizada,
            ingredientes (
                nome,
                unidade_base
            ),
            sub_receita:receitas!receita_ingredientes_sub_receita_id_fkey (
                nome,
                rendimento_unidade
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .eq("receita_id", receitaId);

    if (error) {
        console.error("Erro ao carregar ficha técnica:", error);

        container.innerHTML = `
            <div class="painel">
                <p class="texto-erro">
                    Não foi possível carregar a ficha técnica.
                </p>
            </div>
        `;
        return;
    }

    const ingredientes = (data || []).sort((a, b) => {
        const nomeA = a.sub_receita_id
            ? a.sub_receita?.nome || "Sub-receita"
            : a.ingredientes?.nome || "Ingrediente";

        const nomeB = b.sub_receita_id
            ? b.sub_receita?.nome || "Sub-receita"
            : b.ingredientes?.nome || "Ingrediente";

        return nomeA.localeCompare(nomeB, "pt-BR", {
            sensitivity: "base"
        });
    });

    const custoTotalReceita = await calcularCustoReceita(receitaId);

    const custosComponentes = await Promise.all(
        ingredientes.map(async item => {
            if (item.sub_receita_id) {
                const custoSubReceita = await calcularCustoReceita(
                    item.sub_receita_id
                );

                if (custoSubReceita === null) return null;

                if (item.unidade_utilizada === "rendimento") {
                    return custoSubReceita * Number(item.quantidade);
                }

                if (item.unidade_utilizada === "g") {
                    const pesoTotal = Number(
                        receitasCarregadas.find(
                            receita => receita.id === item.sub_receita_id
                        )?.peso_total_g
                    );

                    if (!pesoTotal || pesoTotal <= 0) return null;

                    return (
                        custoSubReceita / pesoTotal
                    ) * Number(item.quantidade);
                }

                return null;
            }

            return calcularCustoIngrediente(
                item.ingrediente_id,
                item.quantidade
            );
        })
    );

    container.innerHTML = `
        <div class="painel">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
            <h2>Ficha técnica: ${escaparHTML(receita.nome)}</h2>

            <button type="button" class="btn btn-secundario" id="imprimirFichaTecnica">
                Imprimir ficha técnica
            </button>
        </div>
            <p class="texto-secundario">
                Rendimento:
                ${formatarQuantidade(receita.rendimento_quantidade)}
                ${escaparHTML(receita.rendimento_unidade)}
            </p>

            <div class="separador"></div>

            <p class="texto-secundario">
                Custo total:
                <strong>
                    ${custoTotalReceita === null
                        ? "Custo indisponível"
                        : custoTotalReceita.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })
                    }
                </strong>
            </p>

            <div class="separador"></div>

            ${ingredientes.length === 0
                ? `
                    <p class="lista-vazia">
                        Nenhum ingrediente adicionado.
                    </p>
                `
                : `
                    <div class="tabela-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ingrediente</th>
                                    <th>Quantidade</th>
                                    <th>Custo</th>
                                    <th>Observações</th>
                                    <th>Ação</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${ingredientes.map((item, index) => `
                                    <tr>
                                        <td>
                                            ${escaparHTML(
                                                item.sub_receita_id
                                                    ? item.sub_receita?.nome || "Sub-receita"
                                                    : item.ingredientes?.nome || "Ingrediente"
                                            )}
                                        </td>

                                        <td>
                                            ${formatarQuantidade(item.quantidade)}
                                            ${escaparHTML(
                                                item.sub_receita_id
                                                    ? item.unidade_utilizada === "g"
                                                        ? "g"
                                                        : item.sub_receita?.rendimento_unidade || ""
                                                    : item.ingredientes?.unidade_base || ""
                                            )}
                                        </td>

                                        <td>
                                            ${custosComponentes[index] == null
                                                ? "Sem custo"
                                                : custosComponentes[index].toLocaleString("pt-BR", {
                                                    style: "currency",
                                                    currency: "BRL"
                                                })
                                            }
                                        </td>

                                        <td>
                                            ${escaparHTML(item.observacoes || "-")}
                                        </td>

                                        <td>
                                            <button
                                                class="btn btn-secundario"
                                                data-editar-componente="${item.id}"
                                                data-receita="${receitaId}">
                                                Editar
                                            </button>

                                            <button
                                                class="btn btn-perigo"
                                                data-excluir="${item.id}"
                                                data-receita="${receitaId}">
                                                Remover
                                            </button>
                                        </td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                `
            }

           <div class="separador"></div>

            <h3>Modo de preparo</h3>

            <p style="white-space: pre-wrap; margin-top: 10px;">${escaparHTML(receita.modo_preparo || "")}</p>

            <div class="separador"></div>

            <h3>Observações</h3>

            <p style="white-space: pre-wrap; margin-top: 10px;">${escaparHTML(receita.observacoes || "")}</p>
        </div>
    `;

    const botaoImprimir = document.getElementById("imprimirFichaTecnica");

    if (botaoImprimir) {
        botaoImprimir.addEventListener("click", () => {
            imprimirFichaTecnica(
                receita,
                ingredientes,
                custosComponentes,
                custoTotalReceita
            );
        });
    }

    container.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.addEventListener("click", () => {
            removerIngredienteReceita(
                botao.dataset.excluir,
                botao.dataset.receita
            );
        });
    });

    container.querySelectorAll("[data-editar-componente]").forEach(botao => {
        botao.addEventListener("click", () => {
            const item = ingredientes.find(
                componente => componente.id === botao.dataset.editarComponente
            );

            if (!item) return;

            editarComponenteReceita(item, receitaId);
        });
    });
}


function editarComponenteReceita(item, receitaId) {
    componenteEmEdicaoId = item.id;

    const tipo = item.sub_receita_id
        ? "sub_receita"
        : "ingrediente";

    document.getElementById("receitaSelecionada").value = receitaId;
    document.getElementById("receitaSelecionada").disabled = true; 

    atualizarSelecoesSubReceitas();

    document.getElementById("tipoComponenteReceita").value = tipo;
    alternarTipoComponente();

    if (tipo === "ingrediente") {
        document.getElementById("ingredienteSelecionado").value =
            item.ingrediente_id;
    } else {
        document.getElementById("subReceitaSelecionada").value =
            item.sub_receita_id;

        document.getElementById("unidadeSubReceita").value =
            item.unidade_utilizada;
    }

    document.getElementById("quantidadeIngredienteReceita").value =
        item.quantidade;

    document.getElementById("observacaoIngredienteReceita").value =
        item.observacoes || "";

    document.querySelector(
        "#formIngredienteReceita button[type='submit']"
    ).textContent = "Salvar alterações";

    document.getElementById("formIngredienteReceita").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

async function removerIngredienteReceita(id, receitaId) {
    const confirmar = window.confirm(
        "Deseja remover este ingrediente da ficha técnica?"
    );

    if (!confirmar) return;

    const { error } = await supabaseClient
        .from("receita_ingredientes")
        .delete()
        .eq("id", id)
        .eq("usuario_id", window.usuarioAtual.id);

    if (error) {
        console.error("Erro ao remover ingrediente:", error);
        mostrarMensagem("Não foi possível remover o ingrediente.", "erro");
        return;
    }

    mostrarMensagem("Ingrediente removido da ficha técnica.", "sucesso");
    await mostrarDetalhesReceita(receitaId);
}

function obterNumero(id) {
    const valor = document.getElementById(id).value;

    if (valor === "") return null;

    const numero = Number(valor);

    return Number.isFinite(numero) ? numero : null;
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

function imprimirFichaTecnica(receita, ingredientes, custosComponentes, custoTotalReceita) {
    const janela = window.open("", "_blank");

    if (!janela) {
        alert("Permita a abertura de janelas para imprimir.");
        return;
    }

    const formatarDinheiro = valor => {
        if (valor === null || valor === undefined) {
            return "Sem custo";
        }

        return Number(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    const linhas = ingredientes.map((item, index) => {
        const nome = item.sub_receita_id
            ? item.sub_receita?.nome || "Sub-receita"
            : item.ingredientes?.nome || "Ingrediente";

        const unidade = item.sub_receita_id
            ? item.unidade_utilizada === "g"
                ? "g"
                : item.sub_receita?.rendimento_unidade || ""
            : item.ingredientes?.unidade_base || "";

        return `
            <tr>
                <td>${escaparHTML(nome)}</td>
                <td>${formatarQuantidade(item.quantidade)} ${escaparHTML(unidade)}</td>
                <td>${formatarDinheiro(custosComponentes[index])}</td>
                <td>${escaparHTML(item.observacoes || "-")}</td>
            </tr>
        `;
    }).join("");

    janela.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Ficha técnica - ${escaparHTML(receita.nome)}</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #222;
                }

                h1 {
                    margin-bottom: 8px;
                }

                h2 {
                    margin-top: 25px;
                    border-bottom: 1px solid #999;
                    padding-bottom: 8px;
                }

                p {
                    line-height: 1.5;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 15px;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 9px;
                    text-align: left;
                }

                th {
                    background: #eee;
                }

                .custo-total {
                    font-size: 18px;
                    font-weight: bold;
                    margin-top: 20px;
                }

                .texto {
                    white-space: pre-wrap;
                    line-height: 1.6;
                }

                @media print {
                    body {
                        padding: 0;
                    }

                    tr {
                        page-break-inside: avoid;
                    }
                }
            </style>
        </head>

        <body>
            <h1>${escaparHTML(receita.nome)}</h1>

            <p>
                <strong>Categoria:</strong>
                ${escaparHTML(receita.categoria || "-")}
            </p>

            <p>
                <strong>Rendimento:</strong>
                ${formatarQuantidade(receita.rendimento_quantidade)}
                ${escaparHTML(receita.rendimento_unidade || "")}
            </p>

            <p class="custo-total">
                Custo total: ${formatarDinheiro(custoTotalReceita)}
            </p>

            <h2>Ingredientes e componentes</h2>

            ${ingredientes.length ? `
                <table>
                    <thead>
                        <tr>
                            <th>Ingrediente / Sub-receita</th>
                            <th>Quantidade</th>
                            <th>Custo</th>
                            <th>Observações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${linhas}
                    </tbody>
                </table>
            ` : "<p>Nenhum ingrediente adicionado.</p>"}

            <h2>Modo de preparo</h2>
            <div class="texto">${escaparHTML(receita.modo_preparo || "-")}</div>

            <h2>Observações gerais</h2>
            <div class="texto">${escaparHTML(receita.observacoes || "-")}</div>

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