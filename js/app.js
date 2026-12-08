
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
            iniciarRelatorios()
        ]);

        iniciarDashboard();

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

function iniciarDashboard() {
    const container = document.getElementById("dashboard");

    if (!container) return;

    container.innerHTML = `
        <div class="painel">
            <h2>Visão geral do estoque</h2>

            <p>
                Bem-vindo ao sistema de controle de estoque da cozinha.
            </p>

            <p>
                Utilize o menu lateral para acessar ingredientes,
                embalagens, utensílios, receitas, produção,
                movimentações e relatórios.
            </p>
        </div>
    `;
}
