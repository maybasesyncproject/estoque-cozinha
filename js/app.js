
import { supabase } from './supabase.js';
import { configurarAutenticacao } from './auth.js';
import { carregarIngredientes } from './ingredientes.js';

configurarAutenticacao();

const telaLogin = document.getElementById('telaLogin');
const aplicacao = document.getElementById('aplicacao');
const tituloPagina = document.getElementById('tituloPagina');

const nomesTelas = {
    dashboard: 'Dashboard',
    ingredientes: 'Ingredientes',
    embalagens: 'Embalagens',
    utensilios: 'Utensílios',
    receitas: 'Receitas',
    producao: 'Produção',
    movimentacoes: 'Movimentações',
    relatorios: 'Relatórios'
};

function mostrarTela(nome) {
    document.querySelectorAll('.tela').forEach(tela => {
        tela.hidden = true;
    });

    const telaSelecionada = document.getElementById('tela-' + nome);

    if (!telaSelecionada) return;

    telaSelecionada.hidden = false;
    tituloPagina.textContent = nomesTelas[nome] || nome;

    document.querySelectorAll('.menu-item').forEach(botao => {
        botao.classList.toggle(
            'ativo',
            botao.dataset.tela === nome
        );
    });

    if (nome === 'ingredientes') {
        carregarIngredientes();
    }
}

document.querySelectorAll('.menu-item').forEach(botao => {
    botao.addEventListener('click', () => {
        mostrarTela(botao.dataset.tela);
    });
});

async function atualizarAplicacao(session) {
    if (session) {
        telaLogin.hidden = true;
        aplicacao.hidden = false;
        mostrarTela('dashboard');
        await carregarIngredientes();
    } else {
        aplicacao.hidden = true;
        telaLogin.hidden = false;
    }
}

const { data: sessaoInicial, error } =
    await supabase.auth.getSession();

if (error) {
    console.error('Erro ao verificar sessão:', error);
}

await atualizarAplicacao(sessaoInicial.session);

supabase.auth.onAuthStateChange((evento, session) => {
    atualizarAplicacao(session);
});
