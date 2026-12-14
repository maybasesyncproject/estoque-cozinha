
const titulosAbas = {
    inicio: "Visão geral",
    ingredientes: "Ingredientes",
    embalagens: "Embalagens",
    utensilios: "Utensílios",
    receitas: "Receitas",
    producao: "Produção",
    movimentacoes: "Movimentações",
    relatorios: "Relatórios",
    agenda: "Agenda",
    "lista-compras": "Lista de compras",
};

export function configurarNavegacao() {
    const menu = document.getElementById("menuPrincipal");

    if (!menu) {
        console.error("Menu principal não encontrado.");
        return;
    }

    menu.querySelectorAll("[data-aba]").forEach((botao) => {
        botao.addEventListener("click", () => {
            const nomeAba = botao.dataset.aba;
            abrirAba(nomeAba);
        });
    });

    abrirAba("inicio");
}

export function abrirAba(nomeAba) {
    if (!titulosAbas[nomeAba]) {
        console.error("Aba não encontrada:", nomeAba);
        return;
    }

    document.querySelectorAll(".conteudo-aba").forEach((aba) => {
        aba.classList.add("oculto");
    });

    const abaSelecionada = document.getElementById(`aba-${nomeAba}`);

    if (!abaSelecionada) {
        console.error("Área da aba não encontrada:", nomeAba);
        return;
    }

    abaSelecionada.classList.remove("oculto");

    document.querySelectorAll("#menuPrincipal [data-aba]").forEach((botao) => {
        botao.classList.toggle(
            "ativo",
            botao.dataset.aba === nomeAba
        );
    });

    document.getElementById("tituloPagina").textContent =
        titulosAbas[nomeAba];
}
