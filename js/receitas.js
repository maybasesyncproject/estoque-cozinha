
import supabaseClient from "./supabase.js";

let receitasCarregadas = [];
let ingredientesDisponiveis = [];
let receitaEmEdicaoId = null;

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
            <h2>Adicionar ingredientes à ficha técnica</h2>

            <p class="texto-secundario">
                Primeiro cadastre a receita. Depois selecione a receita
                e adicione os ingredientes e suas quantidades.
            </p>

            <form id="formIngredienteReceita" class="formulario">

                <div class="campo">
                    <label>Receita</label>
                    <select id="receitaSelecionada" required>
                        <option value="">Selecione uma receita</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Ingrediente</label>
                    <select id="ingredienteSelecionado" required>
                        <option value="">Selecione um ingrediente</option>
                    </select>
                </div>

                <div class="campo">
                    <label>Quantidade utilizada</label>
                    <input type="number" id="quantidadeIngredienteReceita"
                        min="0.001" step="any" required>
                </div>

                <div class="campo">
                    <label>Observações</label>
                    <input type="text" id="observacaoIngredienteReceita">
                </div>

                <div class="acoes">
                    <button type="submit" class="btn btn-principal">
                        Adicionar ingrediente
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

    document.getElementById("pesquisaReceita")
        .addEventListener("input", renderizarTabela);
}

async function carregarDados() {
    const usuario = window.usuarioAtual;

    if (!usuario) return;

    const [resultadoReceitas, resultadoIngredientes] = await Promise.all([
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
            .order("nome")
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

    receitasCarregadas = resultadoReceitas.data || [];
    ingredientesDisponiveis = resultadoIngredientes.data || [];

    atualizarSelecoes();
    renderizarTabela();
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
    const ingredienteId = document.getElementById("ingredienteSelecionado").value;

    const quantidade = Number(
        document.getElementById("quantidadeIngredienteReceita").value
    );

    if (!receitaId || !ingredienteId ||
        !Number.isFinite(quantidade) || quantidade <= 0) {
        mostrarMensagem("Confira a receita, o ingrediente e a quantidade.", "erro");
        return;
    }

    const dados = {
        usuario_id: usuario.id,
        receita_id: receitaId,
        ingrediente_id: ingredienteId,
        quantidade,
        observacoes:
            document.getElementById("observacaoIngredienteReceita")
                .value.trim() || null
    };

    const { error } = await supabaseClient
        .from("receita_ingredientes")
        .insert(dados);

    if (error) {
        console.error("Erro ao adicionar ingrediente:", error);

        if (error.code === "23505") {
            mostrarMensagem(
                "Esse ingrediente já está na ficha técnica. Remova o anterior antes de adicionar novamente.",
                "erro"
            );
        } else {
            mostrarMensagem("Não foi possível adicionar o ingrediente.", "erro");
        }

        return;
    }

    document.getElementById("formIngredienteReceita").reset();

    mostrarMensagem("Ingrediente adicionado à ficha técnica.", "sucesso");
    mostrarDetalhesReceita(receitaId);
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
}

function renderizarTabela() {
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
        <div class="tabela-container">
            <table>
                <thead>
                    <tr>
                        <th>Receita</th>
                        <th>Categoria</th>
                        <th>Peso total</th>
                        <th>Rendimento</th>
                        <th>Ficha técnica</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtradas.map(receita => `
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
                                <button
                                    class="btn btn-secundario"
                                    data-receita="${receita.id}">
                                    Ver ficha técnica
                                </button>
                            </td>
                            <td>
                            <button class="btn btn-secundario"
                                data-editar="${receita.id}">
                                Editar
                            </button>
                            <button class="btn btn-perigo"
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
            <h2>Ficha técnica: ${escaparHTML(receita.nome)}</h2>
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
            ingredientes (
                nome,
                unidade_base
            )
        `)
        .eq("usuario_id", window.usuarioAtual.id)
        .eq("receita_id", receitaId);

    if (error) {
        console.error("Erro ao carregar ficha técnica:", error);
        container.innerHTML = `
            <div class="painel">
                <p class="texto-erro">Não foi possível carregar a ficha técnica.</p>
            </div>
        `;
        return;
    }

    const ingredientes = data || [];

    container.innerHTML = `
        <div class="painel">
            <h2>Ficha técnica: ${escaparHTML(receita.nome)}</h2>

            <p class="texto-secundario">
                Rendimento: ${formatarQuantidade(receita.rendimento_quantidade)}
                ${escaparHTML(receita.rendimento_unidade)}
            </p>

            <div class="separador"></div>

            ${ingredientes.length === 0
            ? `<p class="lista-vazia">Nenhum ingrediente adicionado.</p>`
            : `
                    <div class="tabela-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ingrediente</th>
                                    <th>Quantidade</th>
                                    <th>Observações</th>
                                    <th>Ação</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${ingredientes.map(item => `
                                    <tr>
                                        <td>
                                            ${escaparHTML(item.ingredientes?.nome || "Ingrediente")}
                                        </td>
                                        <td>
                                            ${formatarQuantidade(item.quantidade)}
                                            ${escaparHTML(item.ingredientes?.unidade_base || "")}
                                        </td>
                                        <td>${escaparHTML(item.observacoes || "-")}</td>
                                        <td>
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

            ${receita.modo_preparo ? `
                <div class="separador"></div>
                <h3>Modo de preparo</h3>
                <p style="white-space: pre-wrap; margin-top: 10px;">
                    ${escaparHTML(receita.modo_preparo)}
                </p>
            ` : ""}
        </div>
    `;

    container.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.addEventListener("click", () => {
            removerIngredienteReceita(
                botao.dataset.excluir,
                botao.dataset.receita
            );
        });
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
