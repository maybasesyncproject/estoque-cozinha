
import supabaseClient from "./supabase.js";

import { configurarAutenticacao, verificarSessao } from "./auth.js";
import { configurarNavegacao } from "./navegacao.js";

import { iniciarIngredientes } from "./ingredientes.js";
import { iniciarEmbalagens } from "./embalagens.js";
import { iniciarUtensilios } from "./utensilios.js";
import { iniciarReceitas } from "./receitas.js";
import { iniciarProducao } from "./producao.js";
import { iniciarMovimentacoes } from "./movimentacoes.js";
import { iniciarRelatorios } from "./relatorios.js";
import { iniciarAgenda } from "./agenda.js";
import { iniciarListaCompras } from "./listaCompras.js";

let sistemaInicializado = false;

document.addEventListener("DOMContentLoaded", async () => {
    try {
        window.supabaseClient = supabaseClient;

        configurarAutenticacao();
        configurarNavegacao();

        window.addEventListener("sistema:pronto", iniciarAplicacao);

        await verificarSessao();

    } catch (erro) {
        console.error("Erro ao iniciar o sistema:", erro);

        const mensagem = document.getElementById("mensagemLogin");

        if (mensagem) {
            mensagem.textContent =
                "Erro ao iniciar o sistema. Verifique o console.";
        }
    }
});

async function iniciarAplicacao() {
    if (sistemaInicializado) return;

    sistemaInicializado = true;

    try {
        console.log("Iniciando módulos do sistema...");

        await Promise.all([
            iniciarIngredientes(),
            iniciarEmbalagens(),
            iniciarUtensilios(),
            iniciarReceitas(),
            iniciarProducao(),
            iniciarMovimentacoes(),
            iniciarRelatorios(),
            iniciarAgenda(),
            iniciarListaCompras()
        ]);

        await iniciarDashboard();

        console.log("Sistema inicializado com sucesso.");

    } catch (erro) {
        console.error("Erro ao carregar módulos:", erro);

        const mensagem = document.getElementById("mensagemSistema");

        if (mensagem) {
            mensagem.textContent =
                "Erro ao carregar os módulos. Verifique o console.";
        }
    }
}

async function iniciarDashboard() {
    const container = document.getElementById("dashboard");

    if (!container) return;

    const usuario = window.usuarioAtual;

    if (!usuario?.id) {
        container.innerHTML = `
            <div class="painel">
                Não foi possível identificar o usuário conectado.
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="painel">
            Carregando informações do estoque...
        </div>
    `;

    try {
        const [resultadoIngredientes, resultadoUnidades] =
            await Promise.all([
                supabaseClient
                    .from("ingredientes")
                    .select("id, nome, unidade_base")
                    .eq("usuario_id", usuario.id),

                supabaseClient
                    .from("unidades_estoque")
                    .select(`
                        id,
                        ingrediente_id,
                        marca,
                        quantidade,
                        situacao,
                        validade,
                        ativo
                    `)
                    .eq("usuario_id", usuario.id)
            ]);

        if (resultadoIngredientes.error) {
            throw resultadoIngredientes.error;
        }

        if (resultadoUnidades.error) {
            throw resultadoUnidades.error;
        }

        const ingredientes = resultadoIngredientes.data || [];

        const unidades = (resultadoUnidades.data || [])
            .filter(unidade => unidade.ativo !== false);

        const mapaIngredientes = new Map(
            ingredientes.map(ingrediente => [
                ingrediente.id,
                ingrediente
            ])
        );

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        const limiteValidade = new Date(hoje);
        limiteValidade.setDate(limiteValidade.getDate() + 7);

        const embalagensAbertas = unidades.filter(
            unidade => unidade.situacao === "aberto"
        );

        const embalagensFechadas = unidades.filter(
            unidade => unidade.situacao === "fechado"
        );

        const estoquePorIngrediente = new Map();

        ingredientes.forEach(ingrediente => {
            estoquePorIngrediente.set(ingrediente.id, {
                ingrediente,
                aberto: 0,
                fechado: 0,
                total: 0
            });
        });

        unidades.forEach(unidade => {
            const registro = estoquePorIngrediente.get(
                unidade.ingrediente_id
            );

            if (!registro) return;

            const quantidade = Number(unidade.quantidade) || 0;

            if (unidade.situacao === "aberto") {
                registro.aberto += quantidade;
            } else if (unidade.situacao === "fechado") {
                registro.fechado += quantidade;
            }

            registro.total += quantidade;
        });

        const estoqueZerado = [
            ...estoquePorIngrediente.values()
        ].filter(registro => registro.total <= 0);

        function interpretarValidade(unidade) {
            if (!unidade.validade) return null;

            const partes = unidade.validade.split("-");

            if (partes.length !== 3) return null;

            const data = new Date(
                Number(partes[0]),
                Number(partes[1]) - 1,
                Number(partes[2])
            );

            data.setHours(0, 0, 0, 0);

            return data;
        }

        const vencidas = [];
        const vencimentoProximo = [];

        unidades.forEach(unidade => {
            const validade = interpretarValidade(unidade);

            if (!validade) return;

            const ingrediente = mapaIngredientes.get(
                unidade.ingrediente_id
            );

            if (!ingrediente) return;

            const item = {
                ...unidade,
                nomeIngrediente: ingrediente.nome
            };

            if (validade < hoje) {
                vencidas.push(item);
            } else if (validade <= limiteValidade) {
                vencimentoProximo.push(item);
            }
        });

        function escaparHTML(valor) {
            return String(valor ?? "").replace(
                /[&<>"']/g,
                caractere => ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#039;"
                })[caractere]
            );
        }

        function formatarData(data) {
            if (!data) return "Não informada";

            const partes = data.split("-");

            if (partes.length !== 3) return data;

            return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }

        function montarListaValidade(lista, titulo, mensagemVazia) {
            if (lista.length === 0) {
                return `
                    <div class="painel">
                        <h3>${titulo}</h3>
                        <p>${mensagemVazia}</p>
                    </div>
                `;
            }

            const linhas = lista
                .sort((a, b) => a.validade.localeCompare(b.validade))
                .map(item => `
                    <tr>
                        <td>${escaparHTML(item.nomeIngrediente)}</td>
                        <td>${escaparHTML(item.marca || "-")}</td>
                        <td>${formatarData(item.validade)}</td>
                        <td>${escaparHTML(item.situacao)}</td>
                    </tr>
                `)
                .join("");

            return `
                <div class="painel">
                    <h3>${titulo} (${lista.length})</h3>

                    <div style="overflow-x:auto;">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ingrediente</th>
                                    <th>Marca</th>
                                    <th>Validade</th>
                                    <th>Situação</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${linhas}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }

        const linhasEstoque = [
            ...estoquePorIngrediente.values()
        ]
            .sort((a, b) =>
                a.ingrediente.nome.localeCompare(b.ingrediente.nome)
            )
            .map(registro => `
                <tr>
                    <td>${escaparHTML(registro.ingrediente.nome)}</td>
                    <td>
                        ${registro.aberto.toLocaleString("pt-BR")}
                        ${escaparHTML(registro.ingrediente.unidade_base)}
                    </td>
                    <td>
                        ${registro.fechado.toLocaleString("pt-BR")}
                        ${escaparHTML(registro.ingrediente.unidade_base)}
                    </td>
                    <td>
                        <strong>
                            ${registro.total.toLocaleString("pt-BR")}
                            ${escaparHTML(registro.ingrediente.unidade_base)}
                        </strong>
                    </td>
                </tr>
            `)
            .join("");

        container.innerHTML = `
            <div class="painel">
                <h2>Visão geral do estoque</h2>
                <p>Resumo atualizado dos seus registros.</p>
            </div>

            <div style="
                display:grid;
                grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
                gap:15px;
                margin:20px 0;
            ">
                <div class="painel">
                    <h3>Ingredientes</h3>
                    <div style="font-size:30px;font-weight:bold;">
                        ${ingredientes.length}
                    </div>
                </div>

                <div class="painel">
                    <h3>Embalagens em estoque</h3>
                    <div style="font-size:30px;font-weight:bold;">
                        ${unidades.length}
                    </div>
                </div>

                <div class="painel">
                    <h3>Embalagens abertas</h3>
                    <div style="font-size:30px;font-weight:bold;">
                        ${embalagensAbertas.length}
                    </div>
                </div>

                <div class="painel">
                    <h3>Embalagens fechadas</h3>
                    <div style="font-size:30px;font-weight:bold;">
                        ${embalagensFechadas.length}
                    </div>
                </div>

                <div class="painel">
                    <h3>Ingredientes sem estoque</h3>
                    <div style="font-size:30px;font-weight:bold;">
                        ${estoqueZerado.length}
                    </div>
                </div>

                <div class="painel">
                    <h3>Embalagens vencidas</h3>
                    <div style="font-size:30px;font-weight:bold;">
                        ${vencidas.length}
                    </div>
                </div>
            </div>

            ${montarListaValidade(
                vencidas,
                "Embalagens vencidas",
                "Nenhuma embalagem vencida."
            )}

            ${montarListaValidade(
                vencimentoProximo,
                "Vencimentos nos próximos 7 dias",
                "Nenhuma embalagem com vencimento próximo."
            )}

            <div class="painel">
                <h3>Estoque por ingrediente</h3>

                ${
                    ingredientes.length === 0
                        ? "<p>Nenhum ingrediente cadastrado.</p>"
                        : `
                            <div style="overflow-x:auto;">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Ingrediente</th>
                                            <th>Estoque aberto</th>
                                            <th>Estoque fechado</th>
                                            <th>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${linhasEstoque}
                                    </tbody>
                                </table>
                            </div>
                        `
                }
            </div>
        `;

    } catch (erro) {
        console.error("Erro ao carregar dashboard:", erro);

        container.innerHTML = `
            <div class="painel">
                <h3>Erro ao carregar o Dashboard</h3>
                <p>
                    Não foi possível consultar os dados do estoque.
                    Verifique o console do navegador.
                </p>
            </div>
        `;
    }
}
