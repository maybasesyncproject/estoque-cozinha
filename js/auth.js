
import { supabase } from './supabase.js';

export function configurarAutenticacao() {
    const formLogin = document.getElementById('formLogin');
    const btnCriarConta = document.getElementById('btnCriarConta');
    const mensagem = document.getElementById('mensagemLogin');

    formLogin.addEventListener('submit', async (event) => {
        event.preventDefault();

        mensagem.textContent = 'Verificando acesso...';

        const email = document.getElementById('emailLogin').value;
        const senha = document.getElementById('senhaLogin').value;

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password: senha
        });

        if (error) {
            mensagem.textContent = 'Erro: ' + error.message;
            mensagem.className = 'mensagem erro';
        }
    });

    btnCriarConta.addEventListener('click', async () => {
        const email = document.getElementById('emailLogin').value;
        const senha = document.getElementById('senhaLogin').value;

        if (!email || senha.length < 6) {
            mensagem.textContent =
                'Informe um e-mail e uma senha com pelo menos 6 caracteres.';
            mensagem.className = 'mensagem erro';
            return;
        }

        mensagem.textContent = 'Criando conta...';

        const { error } = await supabase.auth.signUp({
            email,
            password: senha
        });

        if (error) {
            mensagem.textContent = error.message;
            mensagem.className = 'mensagem erro';
        } else {
            mensagem.textContent =
                'Cadastro realizado. Verifique seu e-mail se a confirmação estiver ativada.';
            mensagem.className = 'mensagem sucesso';
        }
    });

    document.getElementById('btnSair').addEventListener('click', async () => {
        await supabase.auth.signOut();
    });
}
