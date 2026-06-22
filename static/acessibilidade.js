// MAPA COMPLETO PARA GUARDAR OS TAMANHOS DE FONTE ORIGINAIS DE CADA ELEMENTO
let tamanhosOriginais = new Map();

function salvarTamanhosOriginais() {
    document.querySelectorAll('h1, h2, h3, p, a, button, label, span, div, td, th').forEach((el, index) => {
        if (!el.id) { el.id = "txt-orig-" + index; }
        let estilo = window.getComputedStyle(el).fontSize;
        tamanhosOriginais.set(el.id, parseFloat(estilo));
    });
}

// FUNÇÃO DE ZOOM REAL COMPLETO (AFETA PX, REM E EM)
function mudarFonte(acao) {
    if (tamanhosOriginais.size === 0) salvarTamanhosOriginais();

    let multiplicador = parseFloat(localStorage.getItem('elo-multiplicador')) || 1.0;

    if (acao === 'diminuir' && multiplicador > 0.8) multiplicador -= 0.1;
    if (acao === 'aumentar' && multiplicador < 1.3) multiplicador += 0.1;
    if (acao === 'normal') multiplicador = 1.0;

    localStorage.setItem('elo-multiplicador', multiplicador);

    tamanhosOriginais.forEach((tamOriginal, id) => {
        let elemento = document.getElementById(id);
        if (elemento) {
            elemento.style.fontSize = (tamOriginal * multiplicador) + "px";
        }
    });

    // Atualiza classes ativas se os botões existirem na tela atual
    document.querySelectorAll('.btn-fonte').forEach(btn => btn.classList.remove('ativo'));
    if (acao === 'diminuir' && document.getElementById('btn-diminuir')) document.getElementById('btn-diminuir').classList.add('ativo');
    if (acao === 'normal' && document.getElementById('btn-normal')) document.getElementById('btn-normal').classList.add('ativo');
    if (acao === 'aumentar' && document.getElementById('btn-aumentar')) document.getElementById('btn-aumentar').classList.add('ativo');

    lerTexto("Tamanho do texto alterado");
}

// SINTETIZADOR DE VOZ GLOBAL
function lerTexto(texto) {
    if (localStorage.getItem('elo-leitor') !== 'true') return;
    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
        let voz = new SpeechSynthesisUtterance(texto);
        voz.lang = "pt-BR";
        speechSynthesis.speak(voz);
    }
}

// ESCUTA ELEMENTOS DE TEXTO E DINÂMICOS
function inicializarOuvintesLeitor() {
    document.querySelectorAll('h1, h2, h3, p, a, button, label, span, input, textarea, td, th').forEach(el => {
        if (!el.dataset.ouvinteLeitor) {
            el.addEventListener('mouseenter', () => {
                let textoParaLer = el.innerText || el.placeholder || el.value;
                if (textoParaLer) lerTexto(textoParaLer);
            });
            el.dataset.ouvinteLeitor = "true";
        }
    });
}

// MONITOR DE DIGITAÇÃO EM TEMPO REAL (CAPTURA TEXTOS E NÚMEROS)
function configurarMonitorDigitacao() {
    document.querySelectorAll('input, textarea').forEach(campo => {
        campo.addEventListener('input', function(e) {
            if (e.data) { lerTexto(e.data); }
        });
        campo.addEventListener('keyup', function(e) {
            if (e.key === 'Backspace' || this.type === 'number') {
                lerTexto(this.value);
            }
        });
        campo.addEventListener('focus', function() {
            let dica = (this.placeholder || "") + " " + (this.value || "");
            lerTexto(dica);
        });
    });
}

// INICIALIZAÇÃO AUTOMÁTICA EM QUALQUER TELA QUE INCLUIR ESTE SCRIPT
document.addEventListener("DOMContentLoaded", () => {
    salvarTamanhosOriginais();
    inicializarOuvintesLeitor();
    configurarMonitorDigitacao();

    // Lê os títulos principais da tela atual de forma automática para dar contexto ao usuário cego
    setTimeout(() => {
        let feedbackTela = document.querySelector('h1, h2, h3');
        if (feedbackTela) { lerTexto(feedbackTela.innerText); }
    }, 600);

    // Carrega o tamanho salvo no navegador
    let multSalvo = localStorage.getItem('elo-multiplicador');
    if (multSalvo && multSalvo !== "1") {
        tamanhosOriginais.forEach((tamOriginal, id) => {
            let elemento = document.getElementById(id);
            if (elemento) elemento.style.fontSize = (tamOriginal * parseFloat(multSalvo)) + "px";
        });
        
        document.querySelectorAll('.btn-fonte').forEach(btn => btn.classList.remove('ativo'));
        if (parseFloat(multSalvo) < 1.0 && document.getElementById('btn-diminuir')) document.getElementById('btn-diminuir').classList.add('ativo');
        if (parseFloat(multSalvo) > 1.0 && document.getElementById('btn-aumentar')) document.getElementById('btn-aumentar').classList.add('ativo');
    }

    // Carrega o Alto Contraste se ativo
    if (localStorage.getItem('elo-contraste') === 'true') {
        document.body.classList.add('modo-alto-contraste');
    }
});