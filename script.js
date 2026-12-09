
// ==========================================
// DESAFIO DA FÉ — SISTEMA PRINCIPAL
// ==========================================


// ==========================================
// DADOS SALVOS
// ==========================================

let xp = Number(localStorage.getItem("desafioXP")) || 0;

let concluidas = [];

try {
    const dados = JSON.parse(
        localStorage.getItem("desafioFases") || "[]"
    );

    if (Array.isArray(dados)) {
        concluidas = dados.filter(
            item =>
                Number.isInteger(item) &&
                item >= 0 &&
                item < 3
        );
    }
} catch (erro) {
    concluidas = [];
}

let faseAtual = 0;
let respostaSelecionada = null;
let respostaConferida = false;
let respostaCorreta = false;


// ==========================================
// SISTEMA DE VIDAS
// ==========================================

const MAX_VIDAS = 5;
const TEMPO_RECARREGAR = 10 * 60 * 1000;

let vidas = MAX_VIDAS;
let proximaVida = null;


// Carrega as vidas salvas no navegador.

function carregarVidas() {

    const vidasSalvas = localStorage.getItem("desafioVidas");
    const tempoSalvo = localStorage.getItem("desafioProximaVida");

    if (vidasSalvas === null) {
        vidas = MAX_VIDAS;
        proximaVida = null;
    } else {
        vidas = Number(vidasSalvas);

        if (!Number.isInteger(vidas)) {
            vidas = MAX_VIDAS;
        }

        vidas = Math.max(0, Math.min(MAX_VIDAS, vidas));

        proximaVida = tempoSalvo ? Number(tempoSalvo) : null;
    }

    if (vidas >= MAX_VIDAS) {
        vidas = MAX_VIDAS;
        proximaVida = null;
    }

    if (vidas < MAX_VIDAS && (!proximaVida || !Number.isFinite(proximaVida))) {
        proximaVida = Date.now() + TEMPO_RECARREGAR;
    }

    salvarVidas();
}


// Salva as vidas e o horário da próxima recarga.

function salvarVidas() {

    localStorage.setItem("desafioVidas", vidas);

    if (proximaVida) {
        localStorage.setItem(
            "desafioProximaVida",
            proximaVida
        );
    } else {
        localStorage.removeItem("desafioProximaVida");
    }
}


// Verifica se alguma vida já foi recuperada.

function processarRecargaVidas() {

    if (vidas >= MAX_VIDAS) {
        vidas = MAX_VIDAS;
        proximaVida = null;
        salvarVidas();
        return;
    }

    if (!proximaVida) {
        proximaVida = Date.now() + TEMPO_RECARREGAR;
    }

    const agora = Date.now();

    while (vidas < MAX_VIDAS && agora >= proximaVida) {

        vidas++;

        if (vidas < MAX_VIDAS) {
            proximaVida += TEMPO_RECARREGAR;
        } else {
            proximaVida = null;
        }
    }

    salvarVidas();
}


// Retira uma vida quando a resposta está errada.

function perderVida() {

    processarRecargaVidas();

    if (vidas <= 0) {
        return false;
    }

    vidas--;

    // Inicia a contagem de 10 minutos.
    if (vidas < MAX_VIDAS && !proximaVida) {
        proximaVida = Date.now() + TEMPO_RECARREGAR;
    }

    salvarVidas();
    atualizar();

    return true;
}


// Formata o tempo em minutos e segundos.

function formatarTempo(ms) {

    const segundos = Math.max(0, Math.ceil(ms / 1000));

    const minutos = Math.floor(segundos / 60);
    const restoSegundos = segundos % 60;

    return (
        String(minutos).padStart(2, "0") +
        ":" +
        String(restoSegundos).padStart(2, "0")
    );
}


// Atualiza os números e o contador das vidas.

function atualizarVidasUI() {

    const elementos = [
        document.getElementById("vidas-lateral"),
        document.getElementById("vidas-mobile"),
        document.getElementById("vidas-jogo")
    ];

    elementos.forEach(elemento => {
        if (elemento) {
            elemento.textContent = vidas;
        }
    });

    const contador = document.getElementById("vidas-tempo-jogo");

    if (contador) {

        if (vidas >= MAX_VIDAS) {
            contador.textContent = "Vidas completas!";
        } else {
            contador.textContent =
                "Próxima vida em " +
                formatarTempo(proximaVida - Date.now());
        }
    }
}


// Carrega as vidas ao iniciar o site.

carregarVidas();


// Atualiza a contagem a cada segundo.

setInterval(() => {

    processarRecargaVidas();

    atualizarVidasUI();

}, 1000);


// ==========================================
// CONTEÚDO DAS FASES
// ==========================================

const fases = [
    {
        titulo: "Deus me criou",
        pergunta: "Quem criou você?",
        respostas: ["Deus", "Moisés", "Pedro"],
        correta: 0,
        versiculo: "Isaías 43:1",
        mensagem:
            "Deus conhece você pelo nome. Você é precioso para Ele!"
    },
    {
        titulo: "Jesus é meu amigo",
        pergunta: "Jesus deseja ser nosso amigo?",
        respostas: ["Não", "Sim", "Não sei"],
        correta: 1,
        versiculo: "João 15:15",
        mensagem:
            "Jesus nos chama de amigos. Ele deseja se relacionar conosco!"
    },
    {
        titulo: "Deus está comigo",
        pergunta: "Quando sentimos medo, Deus está conosco?",
        respostas: ["Não", "Às vezes", "Sim"],
        correta: 2,
        versiculo: "Isaías 41:10",
        mensagem:
            "Deus promete estar conosco e nos fortalecer!"
    }
];


// ==========================================
// ELEMENTOS
// ==========================================

const mascote = document.getElementById("mascote");

const mensagemMascote =
    document.getElementById("mascot-message");

const mascoteLicao =
    document.getElementById("mascote-licao");

const mensagemMascoteLicao =
    document.getElementById("mascot-message-licao");

const lessonScreen =
    document.getElementById("lesson-screen");

const lessonTitle =
    document.getElementById("lesson-title");

const lessonQuestion =
    document.getElementById("lesson-question");

const answers = document.getElementById("answers");
const feedback = document.getElementById("feedback");

const checkButton =
    document.getElementById("check-button");

const nextButton =
    document.getElementById("next-button");


// ==========================================
// ESTILOS COMPLEMENTARES
// ==========================================

const estiloExtra = document.createElement("style");

estiloExtra.textContent = `
    .mascote-reagindo {
        animation: mascoteReacao .65s ease;
    }

    @keyframes mascoteReacao {
        0% { transform: scale(1) rotate(0); }
        35% { transform: scale(1.13) rotate(-7deg); }
        65% { transform: scale(.94) rotate(6deg); }
        100% { transform: scale(1) rotate(0); }
    }

    .conclusao-screen {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow-y: auto;
        background: linear-gradient(
            145deg,
            #eaf7ff,
            #ffffff,
            #e4f5ff
        );
    }

    .conclusao-screen.hidden {
        display: none !important;
    }

    .conclusao-card {
        width: 100%;
        max-width: 480px;
        padding: 30px 24px;
        background: white;
        border: 2px solid #c6eaff;
        border-radius: 28px;
        text-align: center;
        box-shadow: 0 12px 35px #0865a51a;
        animation: aparecerConclusao .6s ease;
    }

    @keyframes aparecerConclusao {
        from {
            opacity: 0;
            transform: translateY(25px) scale(.95);
        }
        to {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    .conclusao-card img {
        width: 220px;
        height: 220px;
        object-fit: contain;
        animation: comemorarPombo 1.2s ease-in-out infinite;
    }

    @keyframes comemorarPombo {
        0%, 100% {
            transform: translateY(0) rotate(0);
        }
        50% {
            transform: translateY(-12px) rotate(4deg);
        }
    }

    .conclusao-card h1 {
        color: #0865a5;
        font-size: 28px;
        margin: 15px 0;
    }

    .conclusao-card p {
        color: #52647c;
        font-size: 16px;
        line-height: 1.7;
        margin-bottom: 18px;
    }

    .conclusao-premio {
        display: inline-block;
        background: #fff5d9;
        color: #986b13;
        border-radius: 20px;
        padding: 10px 18px;
        font-weight: bold;
        margin-bottom: 20px;
    }

    #voltar-conclusao {
        width: 100%;
        padding: 16px;
        background: #168bd2;
        color: white;
        border: none;
        border-bottom: 5px solid #0865a5;
        border-radius: 13px;
        font-weight: bold;
        font-size: 15px;
        cursor: pointer;
    }

    #voltar-conclusao:hover {
        filter: brightness(1.08);
    }

    @media(max-width: 600px) {
        .conclusao-card img {
            width: 180px;
            height: 180px;
        }

        .conclusao-card h1 {
            font-size: 24px;
        }
    }
`;

document.head.appendChild(estiloExtra);


// ==========================================
// REAÇÕES DA POMBINHA
// ==========================================

function reagirMascote(tipo) {

    const reacoes = {
        normal: {
            imagem: "imagens/mascote.png",
            mensagem: "Vamos aprender juntos? 💙"
        },

        feliz: {
            imagem: "imagens/mascote-feliz.png",
            mensagem: "ISSOOO! Você conseguiu! 🎉"
        },

        triste: {
            imagem: "imagens/mascote-triste.png",
            mensagem:
                "Ahh, não desanime! Errar também faz parte de aprender! 💙"
        },

        tonto: {
            imagem: "imagens/mascote-tonto.png",
            mensagem: "Hmmm... deixa eu pensar! 🤔"
        }
    };

    const reacao = reacoes[tipo] || reacoes.normal;

    const imagens = [
        mascote,
        mascoteLicao
    ];

    imagens.forEach(imagem => {

        if (!imagem) return;

        imagem.onerror = function() {
            imagem.onerror = null;
            imagem.src = "imagens/mascote.png";
        };

        imagem.classList.remove("mascote-reagindo");

        imagem.src = reacao.imagem;

        void imagem.offsetWidth;

        imagem.classList.add("mascote-reagindo");
    });

    if (mensagemMascote) {
        mensagemMascote.textContent = reacao.mensagem;
    }

    if (mensagemMascoteLicao) {
        mensagemMascoteLicao.textContent = reacao.mensagem;
    }
}


// ==========================================
// TELA DE LIÇÃO COMPLETA
// ==========================================

function criarTelaConclusao() {

    if (document.getElementById("conclusao-screen")) {
        return;
    }

    const tela = document.createElement("div");

    tela.id = "conclusao-screen";
    tela.className = "conclusao-screen hidden";

    tela.innerHTML = `
        <div class="conclusao-card">

            <img
                src="imagens/mascote-feliz.png"
                alt="Pombinha feliz comemorando"
            >

            <h1>🎉 LIÇÃO COMPLETA!</h1>

            <p>
                Você concluiu toda a primeira unidade!
                Aprendeu mais sobre Deus, sobre Jesus
                e sobre o amor que Ele tem por você.
            </p>

            <div class="conclusao-premio">
                ⭐ Jornada concluída!
            </div>

            <p>
                Continue caminhando com Deus.
                Essa é apenas uma parte de uma linda jornada! 💙
            </p>

            <button id="voltar-conclusao">
                VOLTAR AO CAMINHO
            </button>

        </div>
    `;

    document.body.appendChild(tela);

    document.getElementById("voltar-conclusao")
        .addEventListener("click", () => {

            tela.classList.add("hidden");

            reagirMascote("feliz");

            document.getElementById("trilhas")
                ?.scrollIntoView({
                    behavior: "smooth"
                });
        });
}


function mostrarTelaConclusao() {

    fecharFase();

    criarTelaConclusao();

    document.getElementById("conclusao-screen")
        .classList.remove("hidden");

    reagirMascote("feliz");
}


// ==========================================
// ATUALIZAR PAINEL
// ==========================================

function atualizar() {

    processarRecargaVidas();

    localStorage.setItem("desafioXP", xp);

    localStorage.setItem(
        "desafioFases",
        JSON.stringify(concluidas)
    );

    const porcentagem = Math.round(
        concluidas.length / fases.length * 100
    );

    const elementos = {
        xpLateral: document.getElementById("xp-lateral"),
        xpMobile: document.getElementById("xp-mobile"),
        vidasLateral: document.getElementById("vidas-lateral"),
        vidasMobile: document.getElementById("vidas-mobile"),
        vidasJogo: document.getElementById("vidas-jogo"),
        porcentagem: document.getElementById("porcentagem"),
        barra: document.getElementById("barra-progresso"),
        missaoBarra: document.getElementById("missao-barra"),
        missaoTexto: document.getElementById("missao-texto")
    };

    if (elementos.xpLateral)
        elementos.xpLateral.textContent = xp;

    if (elementos.xpMobile)
        elementos.xpMobile.textContent = xp;

    if (elementos.vidasLateral)
        elementos.vidasLateral.textContent = vidas;

    if (elementos.vidasMobile)
        elementos.vidasMobile.textContent = vidas;

    if (elementos.vidasJogo)
        elementos.vidasJogo.textContent = vidas;

    if (elementos.porcentagem)
        elementos.porcentagem.textContent = porcentagem + "%";

    if (elementos.barra)
        elementos.barra.style.width = porcentagem + "%";

    if (elementos.missaoBarra) {
        elementos.missaoBarra.style.width =
            (concluidas.length > 0 ? 100 : 0) + "%";
    }

    if (elementos.missaoTexto) {
        elementos.missaoTexto.textContent =
            `${concluidas.length > 0 ? 1 : 0} de 1 lição concluída`;
    }

    atualizarVidasUI();
    atualizarTrilhas();
}


// ==========================================
// ATUALIZAR TRILHAS
// ==========================================

function atualizarTrilhas() {

    fases.forEach((fase, indice) => {

        const botao = document.getElementById("node-" + indice);

        if (!botao) return;

        const desbloqueada =
            indice === 0 || concluidas.includes(indice - 1);

        const concluida = concluidas.includes(indice);

        botao.disabled = !desbloqueada;

        botao.classList.toggle("locked", !desbloqueada);
        botao.classList.toggle("completed", concluida);

        if (concluida) {
            botao.textContent = "✓";
        } else if (!desbloqueada) {
            botao.textContent = "🔒";
        } else {
            botao.textContent = ["✝", "❤️", "🙏"][indice];
        }
    });
}


// ==========================================
// NAVEGAÇÃO
// ==========================================

function irParaTrilhas() {

    document.getElementById("trilhas")
        ?.scrollIntoView({
            behavior: "smooth"
        });
}


// ==========================================
// ABRIR FASE
// ==========================================

function abrirFase(indice) {

    processarRecargaVidas();

    if (vidas <= 0) {

        alert(
            "Você está sem vidas! 💙\n\n" +
            "Aguarde a próxima vida ser recuperada.\n" +
            "Tempo restante: " +
            formatarTempo(proximaVida - Date.now())
        );

        return;
    }

    if (indice < 0 || indice >= fases.length) return;

    if (indice > 0 && !concluidas.includes(indice - 1)) {
        return;
    }

    faseAtual = indice;

    respostaSelecionada = null;
    respostaConferida = false;
    respostaCorreta = false;

    lessonScreen.classList.remove("hidden");

    document.body.style.overflow = "hidden";

    mostrarPergunta();
}


// ==========================================
// MOSTRAR PERGUNTA
// ==========================================

function mostrarPergunta() {

    processarRecargaVidas();

    if (vidas <= 0) {
        fecharFase();
        return;
    }

    const fase = fases[faseAtual];

    respostaSelecionada = null;
    respostaConferida = false;
    respostaCorreta = false;

    lessonTitle.textContent = fase.titulo;
    lessonQuestion.textContent = fase.pergunta;

    feedback.innerHTML = "";
    feedback.className = "";

    document.getElementById("lesson-bar").style.width =
        (faseAtual / fases.length * 100) + "%";

    checkButton.disabled = true;
    checkButton.classList.remove("hidden");
    checkButton.textContent = "CONFERIR";

    nextButton.classList.add("hidden");
    nextButton.textContent = "CONTINUAR";

    answers.innerHTML = "";

    fase.respostas.forEach((resposta, indice) => {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "answer answer-option";
        botao.textContent = resposta;

        botao.addEventListener("click", () => {
            selecionarResposta(indice, botao);
        });

        answers.appendChild(botao);
    });

    atualizarVidasUI();

    reagirMascote("normal");
}


// ==========================================
// SELECIONAR RESPOSTA
// ==========================================

function selecionarResposta(indice, botao) {

    if (respostaConferida || vidas <= 0) return;

    respostaSelecionada = indice;

    answers.querySelectorAll("button").forEach(item => {
        item.classList.remove("selected");
    });

    botao.classList.add("selected");

    checkButton.disabled = false;

    reagirMascote("tonto");
}


// ==========================================
// CONFERIR RESPOSTA
// ==========================================

function conferirResposta() {

    if (respostaSelecionada === null || respostaConferida) {
        return;
    }

    const fase = fases[faseAtual];

    const acertou =
        respostaSelecionada === fase.correta;

    respostaConferida = true;
    respostaCorreta = acertou;

    const botoes = answers.querySelectorAll("button");

    botoes.forEach((botao, indice) => {

        botao.disabled = true;

        if (indice === fase.correta) {
            botao.style.borderColor = "#168bd2";
        }

        if (indice === respostaSelecionada && !acertou) {
            botao.style.borderColor = "#e45b5b";
        }
    });

    if (acertou) {

        feedback.innerHTML = `
            🎉 Muito bem! Você acertou!<br><br>
            ${fase.mensagem}<br><br>
            📖 ${fase.versiculo}
        `;

        feedback.className = "feedback correto";

        reagirMascote("feliz");

        nextButton.textContent = "CONTINUAR";

    } else {

        perderVida();

        if (vidas > 0) {

            feedback.innerHTML = `
                💙 Não foi dessa vez!<br><br>
                A resposta correta é:
                <strong>${fase.respostas[fase.correta]}</strong>.<br><br>
                ${fase.mensagem}<br><br>
                📖 ${fase.versiculo}<br><br>
                ❤️ Você ainda tem <strong>${vidas} vidas</strong>.
            `;

            nextButton.textContent = "TENTAR NOVAMENTE";

        } else {

            feedback.innerHTML = `
                💙 Suas vidas acabaram por enquanto!<br><br>
                A resposta correta é:
                <strong>${fase.respostas[fase.correta]}</strong>.<br><br>
                ${fase.mensagem}<br><br>
                📖 ${fase.versiculo}<br><br>
                ⏳ Sua próxima vida chegará em
                <strong id="tempo-feedback">10:00</strong>.
            `;

            nextButton.classList.add("hidden");

        }

        feedback.className = "feedback errado";

        reagirMascote("triste");
    }

    document.getElementById("lesson-bar").style.width = "100%";

    checkButton.classList.add("hidden");

    if (vidas > 0 || acertou) {
        nextButton.classList.remove("hidden");
    }

    atualizarVidasUI();
}


// ==========================================
// CONTINUAR OU TENTAR NOVAMENTE
// ==========================================

function proximaEtapa() {

    processarRecargaVidas();

    // Se errou e não tem mais vidas, não permite continuar.

    if (!respostaCorreta && vidas <= 0) {
        return;
    }

    // Se errou, permite tentar novamente.

    if (!respostaCorreta) {
        mostrarPergunta();
        return;
    }

    // Registra a fase apenas uma vez.

    if (!concluidas.includes(faseAtual)) {

        concluidas.push(faseAtual);

        concluidas.sort((a, b) => a - b);

        xp += 10;
    }

    atualizar();

    // Se terminou todas as fases, mostra a conclusão.

    if (concluidas.length >= fases.length) {

        mostrarTelaConclusao();

        return;
    }

    fecharFase();

    reagirMascote("feliz");
}


// ==========================================
// FECHAR LIÇÃO
// ==========================================

function fecharFase() {

    lessonScreen.classList.add("hidden");

    document.body.style.overflow = "";

    respostaSelecionada = null;
    respostaConferida = false;
    respostaCorreta = false;
}


// ==========================================
// INICIALIZAÇÃO
// ==========================================

criarTelaConclusao();

atualizar();

reagirMascote("normal");

