
import { supabase } from './supabase.js';

let ingredientes = [];
let ingredienteSelecionado = null;

const $ = (id) => document.getElementById(id);

function escapar(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caractere]);
}

function formatarQuantidade(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        maximumFractionDigits: 3
    });
}

function mostrarMensagem(texto, tipo = 'sucesso') {
    $('mensagemIngrediente').textContent = texto;
    $('mensagemIngrediente').className = 'mensagem ' + tipo;
}

async function registrarMovimentacoes(movimentacoes) {
    if (!movimentacoes.length) {
        return null;
    }

    const { error } = await supabase
        .from('movimentacoes')
        .insert(movimentacoes);

    if (error) {
        console.error(
            'Erro ao registrar movimentação:',
            error
        );
        return error;
    }

    return null;
}

export async function carregarIngredientes() {
    const { data, error } = await supabase
        .from('ingredientes')
        .select(`
            id,
            nome,
            categoria,
            unidade_base,
            unidades_estoque (
                id,
                marca,
                quantidade,
                situacao,
                tipo_armazenamento,
                localizacao,
                validade,
                data_abertura,
                ativo
            )
        `)
        .order('nome');

    if (error) {
        mostrarMensagem(error.message, 'erro');
        return;
    }

    ingredientes = data || [];

    renderizarIngredientes();
    atualizarResumo();
}

function renderizarIngredientes() {
    const pesquisa = $('pesquisaIngrediente').value
        .trim().toLowerCase();

    const filtrados = ingredientes.filter(item =>
        item.nome.toLowerCase().includes(pesquisa) ||
        (item.categoria || '').toLowerCase().includes(pesquisa) ||
        (item.unidades_estoque || []).some(p =>
            (p.marca || '').toLowerCase().includes(pesquisa)
        )
    );

    if (!filtrados.length) {
        $('listaIngredientes').innerHTML = `
            <tr>
                <td colspan="5" class="linha-vazia">
                    Nenhum ingrediente encontrado.
                </td>
            </tr>`;
        return;
    }

    $('listaIngredientes').innerHTML = filtrados.map(item => {
        const pacotes = (item.unidades_estoque || [])
            .filter(p => p.ativo !== false);

        const total = pacotes.reduce(
            (soma, p) => soma + Number(p.quantidade), 0
        );

        const locais = [...new Set(
            pacotes.map(p => p.localizacao).filter(Boolean)
        )].join(', ');

        return `
            <tr>
                <td>
                    <strong>${escapar(item.nome)}</strong><br>
                    <small>${escapar(item.categoria || '')}</small>
                </td>
                <td>
                    <strong>${formatarQuantidade(total)} ${escapar(item.unidade_base)}</strong>
                </td>
                <td>${pacotes.length}</td>
                <td>${escapar(locais || 'Não informado')}</td>
                <td>
                    <button class="btn-pequeno"
                        data-abrir="${escapar(item.id)}">
                        Ver detalhes
                    </button>
                </td>
            </tr>`;
    }).join('');

    document.querySelectorAll('[data-abrir]').forEach(botao => {
        botao.addEventListener('click', () => {
            abrirDetalhes(botao.dataset.abrir);
        });
    });
}

function atualizarResumo() {
    const unidades = ingredientes.reduce(
        (total, item) => total +
            (item.unidades_estoque || [])
                .filter(p => p.ativo !== false).length,
        0
    );

    $('totalIngredientes').textContent = ingredientes.length;
    $('totalUnidades').textContent = unidades;
}

function abrirDetalhes(id) {
    ingredienteSelecionado = ingredientes.find(item => item.id === id);

    if (!ingredienteSelecionado) return;

    $('detalhesIngrediente').hidden = false;
    $('tituloDetalhes').textContent =
        ingredienteSelecionado.nome + ' — Pacotes e potes';

    $('ingredientePacoteId').value = id;
    $('formPacoteContainer').hidden = true;

    renderizarPacotes();

    $('detalhesIngrediente').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

function renderizarPacotes() {
    if (!ingredienteSelecionado) return;

    const pacotes = (ingredienteSelecionado.unidades_estoque || [])
        .filter(p => p.ativo !== false);

    $('listaPacotes').innerHTML = pacotes.length
        ? pacotes.map(p => `
            <tr>
                <td>${escapar(p.marca || 'Não informada')}</td>
                <td>
                    ${formatarQuantidade(p.quantidade)}
                    ${escapar(ingredienteSelecionado.unidade_base)}
                </td>
                <td>
                    <span class="status-${escapar(p.situacao)}">
                        ${escapar(p.situacao)}
                    </span>
                </td>
                <td>${escapar(p.tipo_armazenamento || '-')}</td>
                <td>${escapar(p.localizacao || '-')}</td>
                <td>${p.data_abertura ? escapar(
            p.data_abertura.split('-').reverse().join('/')
        ) : '-'}</td>
                <td>${p.validade ? escapar(
            p.validade.split('-').reverse().join('/')
        ) : '-'}</td>
                <td>
                    <button
                        type="button"
                        class="btn-pequeno"
                        data-editar-pacote="${escapar(p.id)}">
                        Editar
                    </button>
                </td>
            </tr>
        `).join('')
        : `<tr><td colspan="7">Nenhum pacote cadastrado.</td></tr>`;

    document.querySelectorAll('[data-editar-pacote]')
        .forEach(botao => {
            botao.addEventListener('click', () => {
                editarPacote(botao.dataset.editarPacote);
            });
        });
}

function editarPacote(id) {
    const pacote = ingredienteSelecionado.unidades_estoque
        .find(p => p.id === id);

    if (!pacote) return;

    $('pacoteId').value = pacote.id;
    $('ingredientePacoteId').value = ingredienteSelecionado.id;

    $('marcaPacote').value = pacote.marca || '';
    $('quantidadePacote').value = pacote.quantidade;
    $('situacaoPacote').value = pacote.situacao;
    $('aberturaPacote').value = pacote.data_abertura || '';
    $('armazenamentoPacote').value =
        pacote.tipo_armazenamento || 'embalagem original';
    $('localizacaoPacote').value = pacote.localizacao || '';
    $('validadePacote').value = pacote.validade || '';

    $('btnSalvarPacote').textContent = 'Salvar alterações';

    $('formPacoteContainer').hidden = false;

    $('formPacoteContainer').scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

// Cadastro de ingrediente e primeiro pacote

// Cadastro de ingrediente e primeiro pacote

$('btnNovoIngrediente').addEventListener('click', () => {
    $('formIngredienteContainer').hidden = false;
    $('formIngrediente').reset();
});

$('cancelarIngrediente').addEventListener('click', () => {
    $('formIngredienteContainer').hidden = true;
});

$('formIngrediente').addEventListener('submit', async event => {
    event.preventDefault();

    const { data: usuarioData, error: usuarioErro } =
        await supabase.auth.getUser();

    if (usuarioErro || !usuarioData.user) {
        mostrarMensagem('Usuário não autenticado.', 'erro');
        return;
    }

    const usuarioId = usuarioData.user.id;
    const nome = $('nomeIngrediente').value.trim();

    const unidadeBase = $('unidadeBase').value;

    // Procura ingredientes já cadastrados pelo usuário
    const { data: existentes, error: buscaErro } = await supabase
        .from('ingredientes')
        .select('id, nome, categoria, unidade_base')
        .eq('usuario_id', usuarioId);

    if (buscaErro) {
        mostrarMensagem(buscaErro.message, 'erro');
        return;
    }

    // Compara nomes ignorando maiúsculas, minúsculas e espaços extras
    const normalizarNome = texto =>
        texto.trim().toLocaleLowerCase('pt-BR');

    const ingredienteExistente = (existentes || []).find(item =>
        normalizarNome(item.nome) === normalizarNome(nome)
    );

    let ingredienteId;
    let ingredienteNovo = false;

    if (ingredienteExistente) {

        // Verifica se a unidade de medida é a mesma
        if (ingredienteExistente.unidade_base !== unidadeBase) {
            mostrarMensagem(
                'Esse ingrediente já existe com outra unidade de medida. ' +
                'Confira o cadastro antes de continuar.',
                'erro'
            );
            return;
        }

        // Reutiliza o ingrediente existente
        ingredienteId = ingredienteExistente.id;

    } else {

        // Cria um ingrediente somente se ainda não existir
        const ingrediente = {
            usuario_id: usuarioId,
            nome: nome,
            categoria: $('categoriaIngrediente').value.trim(),
            unidade_base: unidadeBase
        };

        const { data, error } = await supabase
            .from('ingredientes')
            .insert(ingrediente)
            .select()
            .single();

        if (error) {
            mostrarMensagem(error.message, 'erro');
            return;
        }

        ingredienteId = data.id;
        ingredienteNovo = true;
    }

    // Cadastra a embalagem vinculada ao ingrediente
    const pacote = {
        usuario_id: usuarioId,
        ingrediente_id: ingredienteId,
        marca: $('marcaIngrediente').value.trim(),
        quantidade: Number($('quantidadeIngrediente').value),
        situacao: $('situacaoIngrediente').value,
        tipo_armazenamento: $('armazenamentoIngrediente').value,
        localizacao: $('localizacaoIngrediente').value.trim(),
        validade: $('validadeIngrediente').value || null,
        data_abertura:
            $('situacaoIngrediente').value === 'aberto'
                ? ($('aberturaIngrediente').value || null)
                : null
    };

    const { data: pacoteCadastrado, error: pacoteErro } = await supabase
        .from('unidades_estoque')
        .insert(pacote)
        .select('id')
        .single();

    if (pacoteErro) {

        // Evita deixar um ingrediente vazio se o pacote não for cadastrado
        if (ingredienteNovo) {
            await supabase
                .from('ingredientes')
                .delete()
                .eq('id', ingredienteId);
        }

        mostrarMensagem(
            'Erro ao cadastrar a embalagem: ' + pacoteErro.message,
            'erro'
        );

        await carregarIngredientes();
        return;
    }
    const erroMovimentacao = await registrarMovimentacoes([{
        usuario_id: usuarioId,
        ingrediente_id: ingredienteId,
        unidade_estoque_id: pacoteCadastrado.id,
        tipo: 'entrada',
        quantidade: pacote.quantidade,
        observacoes: 'Cadastro de nova embalagem'
    }]);

    if (erroMovimentacao) {
        mostrarMensagem(
            'Embalagem cadastrada, mas houve erro ao registrar o histórico: ' +
            erroMovimentacao.message,
            'erro'
        );
    }

    $('formIngrediente').reset();
    $('formIngredienteContainer').hidden = true;

    mostrarMensagem(
        ingredienteExistente
            ? 'Nova embalagem adicionada ao ingrediente existente!'
            : 'Ingrediente cadastrado com sucesso!'
    );

    await carregarIngredientes();
});

// Adicionar outro pacote a um ingrediente existente

$('btnAdicionarPacote').addEventListener('click', () => {
    $('formPacote').reset();
    $('aberturaPacote').value = '';
    $('pacoteId').value = '';
    $('ingredientePacoteId').value = ingredienteSelecionado.id;

    $('btnSalvarPacote').textContent = 'Salvar pacote';

    $('formPacoteContainer').hidden = false;
});

$('cancelarPacote').addEventListener('click', () => {
    $('formPacoteContainer').hidden = true;
});

$('formPacote').addEventListener('submit', async event => {
    event.preventDefault();

    if (!ingredienteSelecionado) return;

    const { data: usuarioData, error: usuarioErro } =
        await supabase.auth.getUser();

    if (usuarioErro || !usuarioData.user) {
        mostrarMensagem('Usuário não autenticado.', 'erro');
        return;
    }

    const pacoteId = $('pacoteId').value;

    const pacote = {
        marca: $('marcaPacote').value.trim(),
        quantidade: Number($('quantidadePacote').value),
        situacao: $('situacaoPacote').value,
        tipo_armazenamento: $('armazenamentoPacote').value,
        localizacao: $('localizacaoPacote').value.trim(),
        validade: $('validadePacote').value || null,
        data_abertura:
            $('situacaoPacote').value === 'aberto'
                ? (
                    $('aberturaPacote').value ||
                    new Date().toLocaleDateString('en-CA')
                )
                : null
    };

    // Se houver ID, atualiza a embalagem existente
    if (pacoteId) {

        // Recupera os dados anteriores da embalagem
        const pacoteAnterior = ingredienteSelecionado.unidades_estoque
            .find(p => p.id === pacoteId);

        if (!pacoteAnterior) {
            mostrarMensagem('Embalagem não encontrada.', 'erro');
            return;
        }

        const quantidadeAnterior = Number(pacoteAnterior.quantidade);
        const quantidadeNova = Number(pacote.quantidade);

        // Atualiza a embalagem
        const { error } = await supabase
            .from('unidades_estoque')
            .update(pacote)
            .eq('id', pacoteId)
            .eq('usuario_id', usuarioData.user.id);

        if (error) {
            mostrarMensagem(error.message, 'erro');
            return;
        }

        // Prepara os registros do histórico
        const movimentacoes = [];

        // Verifica alteração de quantidade
        if (quantidadeNova !== quantidadeAnterior) {

            const diferenca = Math.abs(
                quantidadeNova - quantidadeAnterior
            );

            movimentacoes.push({
                usuario_id: usuarioData.user.id,
                ingrediente_id: ingredienteSelecionado.id,
                unidade_estoque_id: pacoteId,
                tipo: 'ajuste',
                quantidade: diferenca,
                observacoes: quantidadeNova > quantidadeAnterior
                    ? 'Ajuste de estoque: acréscimo de quantidade'
                    : 'Ajuste de estoque: redução de quantidade'
            });
        }

        // Verifica se a embalagem foi aberta
        if (
            pacoteAnterior.situacao === 'fechado' &&
            pacote.situacao === 'aberto'
        ) {
            movimentacoes.push({
                usuario_id: usuarioData.user.id,
                ingrediente_id: ingredienteSelecionado.id,
                unidade_estoque_id: pacoteId,
                tipo: 'abertura',
                quantidade: 0,
                observacoes: 'Embalagem aberta'
            });
        }

        // Registra as movimentações, se houver
        const erroMovimentacao = await registrarMovimentacoes(
            movimentacoes
        );

        if (erroMovimentacao) {
            mostrarMensagem(
                'Embalagem atualizada, mas houve erro ao registrar o histórico: ' +
                erroMovimentacao.message,
                'erro'
            );
        } else {
            mostrarMensagem('Embalagem atualizada com sucesso!');
        }
    } else {

        // Sem ID, cadastra uma nova embalagem
        pacote.usuario_id = usuarioData.user.id;
        pacote.ingrediente_id = ingredienteSelecionado.id;

        const { data: pacoteCadastrado, error } = await supabase
            .from('unidades_estoque')
            .insert(pacote)
            .select('id')
            .single();

        if (error) {
            mostrarMensagem(error.message, 'erro');
            return;
        }

        const erroMovimentacao = await registrarMovimentacoes([{
            usuario_id: usuarioData.user.id,
            ingrediente_id: ingredienteSelecionado.id,
            unidade_estoque_id: pacoteCadastrado.id,
            tipo: 'entrada',
            quantidade: pacote.quantidade,
            observacoes: 'Cadastro de nova embalagem'
        }]);

        if (erroMovimentacao) {
            mostrarMensagem(
                'Pacote cadastrado, mas houve erro no histórico: ' +
                erroMovimentacao.message,
                'erro'
            );
        } else {
            mostrarMensagem('Pacote adicionado com sucesso!');
        }
    }

    $('formPacote').reset();
    $('pacoteId').value = '';
    $('formPacoteContainer').hidden = true;

    $('btnSalvarPacote').textContent = 'Salvar pacote';

    const ingredienteId = ingredienteSelecionado.id;

    await carregarIngredientes();

    ingredienteSelecionado = ingredientes.find(
        item => item.id === ingredienteId
    );

    renderizarPacotes();
});

// Pesquisa

$('pesquisaIngrediente').addEventListener('input', () => {
    renderizarIngredientes();
});
