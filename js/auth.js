
import supabaseClient from "./supabase.js";

let usuarioAtual = null;

export function configurarAutenticacao() {
    const formulario = document.getElementById("formLogin");
    const botaoSair = document.getElementById("btnSair");

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;
        const mensagem = document.getElementById("mensagemLogin");

        mensagem.textContent = "Verificando acesso...";

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password: senha
            });

            if (error) throw error;

            await entrarNoSistema(data.user);

            mensagem.textContent = "";

        } catch (erro) {
            console.error("Erro no login:", erro);
            mensagem.textContent = "E-mail ou senha inválidos.";
        }
    });

    botaoSair.addEventListener("click", sairDoSistema);
}

export async function verificarSessao() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Erro ao verificar sessão:", error);
        mostrarLogin();
        return;
    }

    if (data.session) {
        await entrarNoSistema(data.session.user);
    } else {
        mostrarLogin();
    }
}

async function entrarNoSistema(usuario) {
    usuarioAtual = usuario;
    window.usuarioAtual = usuario;

    document.getElementById("telaLogin").classList.add("oculto");
    document.getElementById("sistema").classList.remove("oculto");

    document.getElementById("usuarioLogado").textContent =
        usuario.email || "Usuário conectado";

    window.dispatchEvent(new Event("sistema:pronto"));
}

async function sairDoSistema() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Erro ao sair:", error);
        return;
    }

    usuarioAtual = null;
    window.usuarioAtual = null;

    mostrarLogin();
}

function mostrarLogin() {
    document.getElementById("sistema").classList.add("oculto");
    document.getElementById("telaLogin").classList.remove("oculto");

    document.getElementById("formLogin").reset();
    document.getElementById("mensagemLogin").textContent = "";
}

export function obterUsuarioAtual() {
    return usuarioAtual;
}
