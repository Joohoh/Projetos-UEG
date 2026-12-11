// =========================================================
// Musiquinhas do Geoiás, tocadas pelo próprio navegador (Web Audio API).
// Não tem arquivo de áudio: as notas são geradas na hora, então
// não há direitos autorais de gravação. As melodias são originais.
//
//  - "seresta": tema do site, uma valsinha de seresta (tradição das
//    serenatas da Cidade de Goiás) com viola em terças, bem caipira.
//  - "fogareu": tema da Corrida do Fogaréu, solene, em tom menor,
//    com tambor marcando o passo da procissão.
//
// O navegador só deixa tocar som depois de um clique, então a música
// começa no primeiro toque na página (se o botão 🔊 estiver ligado).
// =========================================================

var Musica = {
  ctx: null, mestre: null,
  ligada: true, tema: "seresta",
  proximaNota: 0, compasso: 0, tempoDoCompasso: 0,
  relogio: null, ruido: null
};

// celular/tablet: alto-falante pequeno não aguenta grave forte (o som "racha")
var SOM_CELULAR = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
// no celular, as notas graves sobem uma oitava (soam iguais na música, sem estourar)
function graveSeguro(freq) {
  if (!SOM_CELULAR) return freq;
  while (freq < 160) freq *= 2;
  return freq;
}

try { Musica.ligada = localStorage.getItem("geoias-musica") !== "desligada"; } catch (e) {}

// nome da nota -> frequência ("G4", "F#4", "Bb3")
function freqDaNota(nome) {
  var partes = nome.match(/^([A-G])(#|b)?(\d)$/);
  var base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[partes[1]];
  if (partes[2] === "#") base++;
  if (partes[2] === "b") base--;
  var midi = (Number(partes[3]) + 1) * 12 + base;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ---------- os temas ----------
// melodia: [nota, tempos] ("r" = pausa); acorde: notas do acompanhamento
var TEMAS = {
  seresta: {
    bpm: 104, tempos: 3, volume: 0.9,
    escala: ["G", "A", "B", "C", "D", "E", "F#"], // Sol maior (pra fazer as terças)
    compassos: [
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["D5", 1], ["B4", 1], ["G4", 1]] },
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["A4", 1], ["B4", 1], ["D5", 1]] },
      { acorde: ["D2", "C4", "F#3", "A3"], melodia: [["C5", 2], ["A4", 1]] },
      { acorde: ["D2", "C4", "F#3", "A3"], melodia: [["F#4", 3]] },
      { acorde: ["D2", "C4", "F#3", "A3"], melodia: [["A4", 1], ["C5", 1], ["E5", 1]] },
      { acorde: ["D2", "C4", "F#3", "A3"], melodia: [["D5", 2], ["C5", 1]] },
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["B4", 1], ["A4", 1], ["G4", 1]] },
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["B4", 3]] },
      { acorde: ["G2", "B3", "F4", "D4"], melodia: [["D5", 1], ["F5", 1], ["D5", 1]] },
      { acorde: ["C3", "C4", "E4", "G3"], melodia: [["E5", 2], ["C5", 1]] },
      { acorde: ["C3", "C4", "E4", "G3"], melodia: [["A4", 1], ["C5", 1], ["E5", 1]] },
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["D5", 2], ["B4", 1]] },
      { acorde: ["D2", "C4", "F#3", "A3"], melodia: [["A4", 1], ["B4", 1], ["C5", 1]] },
      { acorde: ["D2", "C4", "F#3", "A3"], melodia: [["F#4", 1], ["A4", 1], ["D5", 1]] },
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["B4", 2], ["A4", 1]] },
      { acorde: ["G2", "B3", "D4", "G3"], melodia: [["G4", 2], ["r", 1]] }
    ]
  },
  fogareu: {
    bpm: 92, tempos: 4, volume: 1,
    compassos: [
      { acorde: ["E2", "B2"], melodia: [["E4", 2], ["G4", 1], ["F#4", 1]] },
      { acorde: ["E2", "B2"], melodia: [["E4", 1], ["D#4", 1], ["E4", 2]] },
      { acorde: ["C2", "G2"], melodia: [["B4", 2], ["A4", 1], ["G4", 1]] },
      { acorde: ["B1", "F#2"], melodia: [["F#4", 3], ["r", 1]] },
      { acorde: ["C2", "G2"], melodia: [["G4", 1], ["A4", 1], ["B4", 1], ["C5", 1]] },
      { acorde: ["A1", "E2"], melodia: [["B4", 2], ["A4", 1], ["G4", 1]] },
      { acorde: ["B1", "F#2"], melodia: [["F#4", 1], ["G4", 1], ["A4", 1], ["D#4", 1]] },
      { acorde: ["E2", "B2"], melodia: [["E4", 3], ["r", 1]] }
    ]
  }
};

// ---------- instrumentos ----------
// viola: corda dedilhada (onda triangular + dente-de-serra filtrada, som que some rápido)
function tocarViola(freq, quando, dur, vol) {
  var c = Musica.ctx;
  var g = c.createGain();
  var filtro = c.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(freq * 6, quando);
  filtro.frequency.exponentialRampToValueAtTime(freq * 1.5, quando + 0.4);
  g.gain.setValueAtTime(0.0001, quando);
  g.gain.exponentialRampToValueAtTime(vol, quando + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + Math.max(0.5, dur * 1.4));
  // no celular só a onda suave (a "rasgada" chia no alto-falante pequeno)
  var ondas = SOM_CELULAR ? [["triangle", 1, 1]] : [["triangle", 1, 1], ["sawtooth", 1.003, 0.35]];
  ondas.forEach(function (o) {
    var osc = c.createOscillator();
    var go = c.createGain();
    osc.type = o[0];
    osc.frequency.value = freq * o[1];
    go.gain.value = o[2];
    osc.connect(go); go.connect(filtro);
    osc.start(quando); osc.stop(quando + Math.max(0.6, dur * 1.5));
  });
  filtro.connect(g); g.connect(Musica.mestre);
}

// flauta: seno com vibrato e entrada suave (o "canto" do Fogaréu)
function tocarFlauta(freq, quando, dur, vol) {
  var c = Musica.ctx;
  var osc = c.createOscillator(), vib = c.createOscillator(), vibG = c.createGain(), g = c.createGain();
  osc.type = "sine"; osc.frequency.value = freq;
  vib.frequency.value = 5; vibG.gain.value = freq * 0.006;
  vib.connect(vibG); vibG.connect(osc.frequency);
  g.gain.setValueAtTime(0.0001, quando);
  g.gain.linearRampToValueAtTime(vol, quando + 0.08);
  g.gain.setValueAtTime(vol, quando + dur * 0.8);
  g.gain.linearRampToValueAtTime(0.0001, quando + dur);
  osc.connect(g); g.connect(Musica.mestre);
  osc.start(quando); vib.start(quando);
  osc.stop(quando + dur + 0.05); vib.stop(quando + dur + 0.05);
}

// bordão grave contínuo (som de órgão baixinho)
function tocarBordao(freq, quando, dur, vol) {
  var c = Musica.ctx;
  var osc = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
  osc.type = "sawtooth"; osc.frequency.value = freq;
  f.type = "lowpass"; f.frequency.value = 400;
  g.gain.setValueAtTime(0.0001, quando);
  g.gain.linearRampToValueAtTime(vol, quando + 0.3);
  g.gain.linearRampToValueAtTime(0.0001, quando + dur);
  osc.connect(f); f.connect(g); g.connect(Musica.mestre);
  osc.start(quando); osc.stop(quando + dur + 0.05);
}

// tambor grave (bumbo da procissão)
function tocarTambor(quando, vol) {
  var c = Musica.ctx;
  var osc = c.createOscillator(), g = c.createGain();
  osc.type = "sine";
  // no celular o tambor fica mais "seco" e agudo, senão o alto-falante racha
  osc.frequency.setValueAtTime(SOM_CELULAR ? 220 : 110, quando);
  osc.frequency.exponentialRampToValueAtTime(SOM_CELULAR ? 130 : 45, quando + 0.25);
  g.gain.setValueAtTime(SOM_CELULAR ? vol * 0.45 : vol, quando);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + 0.45);
  osc.connect(g); g.connect(Musica.mestre);
  osc.start(quando); osc.stop(quando + 0.5);
}

// caixa (ruído curtinho)
function tocarCaixa(quando, vol) {
  var c = Musica.ctx;
  if (!Musica.ruido) {
    var buf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    Musica.ruido = buf;
  }
  var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = Musica.ruido;
  f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.8;
  g.gain.setValueAtTime(vol, quando);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + 0.12);
  src.connect(f); f.connect(g); g.connect(Musica.mestre);
  src.start(quando); src.stop(quando + 0.15);
}

// terça abaixo dentro da escala (o jeitinho da dupla caipira)
function tercaAbaixo(nota, escala) {
  var partes = nota.match(/^([A-G][#b]?)(\d)$/);
  var i = escala.indexOf(partes[1]);
  if (i < 0) return null;
  var j = i - 2, oitava = Number(partes[2]);
  if (j < 0) { j += 7; }
  // se passou do Dó pra baixo, desce a oitava
  if ("CDEFGAB".indexOf(escala[j][0]) > "CDEFGAB".indexOf(partes[1][0])) oitava--;
  return escala[j] + oitava;
}

// ---------- agenda as notas de um compasso ----------
function agendarCompasso(tema, comp, inicio) {
  var t = TEMAS[tema], batida = 60 / t.bpm, v = t.volume;
  if (tema === "seresta") {
    // valsa: baixo no 1, viola no 2 e no 3
    tocarViola(graveSeguro(freqDaNota(comp.acorde[0])), inicio, batida, (SOM_CELULAR ? 0.15 : 0.28) * v);
    for (var b = 1; b < 3; b++) {
      comp.acorde.slice(1).forEach(function (n, k) {
        tocarViola(freqDaNota(n), inicio + b * batida + k * 0.012, batida * 0.8, 0.07 * v);
      });
    }
    var x = inicio;
    comp.melodia.forEach(function (m) {
      var dur = m[1] * batida;
      if (m[0] !== "r") {
        tocarViola(freqDaNota(m[0]), x, dur, 0.22 * v);
        var terca = tercaAbaixo(m[0], t.escala);
        if (terca) tocarViola(freqDaNota(terca), x + 0.01, dur, 0.13 * v);
      }
      x += dur;
    });
  } else {
    // procissão: bordão grave, tambor no 1 e no 3, caixa rufando no 4
    var dur = t.tempos * batida;
    comp.acorde.forEach(function (n) { tocarBordao(graveSeguro(freqDaNota(n)), inicio, dur, (SOM_CELULAR ? 0.03 : 0.05) * v); });
    tocarTambor(inicio, 0.55 * v);
    tocarTambor(inicio + 2 * batida, 0.4 * v);
    tocarCaixa(inicio + 1 * batida, 0.1 * v);
    tocarCaixa(inicio + 3 * batida, 0.12 * v);
    tocarCaixa(inicio + 3.5 * batida, 0.08 * v);
    tocarCaixa(inicio + 3.75 * batida, 0.08 * v);
    var y = inicio;
    comp.melodia.forEach(function (m) {
      var d = m[1] * batida;
      if (m[0] !== "r") tocarFlauta(freqDaNota(m[0]), y, d * 0.95, 0.12 * v);
      y += d;
    });
  }
}

// A música é "gravada" uma vez em memória (OfflineAudioContext) e depois só repetida.
// Assim o celular não precisa gerar dezenas de notas ao vivo, que é o que causava
// os estalos no alto-falante (o aparelho não dava conta a tempo, mesmo com volume baixo).
var GRAVACOES = {};     // tema -> AudioBuffer pronto
var GRAVANDO = {};      // tema -> Promise da gravação em andamento

function gravarTema(tema) {
  if (GRAVACOES[tema]) return Promise.resolve(GRAVACOES[tema]);
  if (GRAVANDO[tema]) return GRAVANDO[tema];
  var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return Promise.reject(new Error("sem OfflineAudioContext"));
  var t = TEMAS[tema];
  var taxa = 44100;
  var compasso = t.tempos * 60 / t.bpm;
  var duracao = compasso * t.compassos.length;   // uma volta completa da música
  var cauda = 2;                                  // som que ainda soa depois da última nota
  var off = new OAC(1, Math.ceil((duracao + cauda) * taxa), taxa);

  // os instrumentos usam Musica.ctx/Musica.mestre: aponta para o "gravador" por um instante
  var ctxReal = Musica.ctx, mestreReal = Musica.mestre, ruidoReal = Musica.ruido;
  Musica.ctx = off;
  Musica.mestre = off.createGain();
  Musica.mestre.connect(off.destination);
  Musica.ruido = null;
  t.compassos.forEach(function (comp, i) { agendarCompasso(tema, comp, i * compasso); });
  Musica.ctx = ctxReal; Musica.mestre = mestreReal; Musica.ruido = ruidoReal;

  GRAVANDO[tema] = off.startRendering().then(function (gravado) {
    // junta a "cauda" no começo, para a volta da música não dar estalo
    var total = Math.floor(duracao * taxa);
    var final = off.createBuffer(1, total, taxa);
    var origem = gravado.getChannelData(0), destino = final.getChannelData(0);
    destino.set(origem.subarray(0, total));
    for (var i = total; i < origem.length; i++) destino[i - total] += origem[i];
    GRAVACOES[tema] = final;
    return final;
  });
  return GRAVANDO[tema];
}

// telas de entrar, criar conta e confirmar e-mail: sem música
var TELAS_SEM_MUSICA = ["tela-login", "tela-cadastro", "tela-verificar", "tela-carregando"];
function emTelaSemMusica() {
  return TELAS_SEM_MUSICA.some(function (id) {
    var t = document.getElementById(id);
    return t && !t.classList.contains("escondido");
  });
}

// saída única de som: corta o grave que faz o alto-falante do celular "rachar"
// e segura os picos (quando várias notas somam) para não estourar
function saidaDeSom(c) {
  if (Musica.saida) return Musica.saida;
  var celular = SOM_CELULAR;
  var grave = c.createBiquadFilter();
  grave.type = "highpass";
  grave.frequency.value = celular ? 170 : 40;
  var limitador = c.createDynamicsCompressor();
  limitador.threshold.value = -16;
  limitador.knee.value = 10;
  limitador.ratio.value = 12;
  limitador.attack.value = 0.003;
  limitador.release.value = 0.25;
  var volume = c.createGain();
  volume.gain.value = celular ? 0.6 : 1;
  grave.connect(limitador); limitador.connect(volume); volume.connect(c.destination);
  Musica.saida = grave;
  return grave;
}

function musicaIniciar() {
  if (!Musica.ligada || emTelaSemMusica()) return;
  if (!Musica.ctx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    Musica.ctx = new AC({ latencyHint: "playback" }); // buffer maior: menos falhas no celular
    Musica.mestre = Musica.ctx.createGain();
    Musica.mestre.gain.value = 0.0001;
    Musica.mestre.connect(saidaDeSom(Musica.ctx));
  }
  if (Musica.ctx.state === "suspended") Musica.ctx.resume();
  if (Musica.relogio) return;
  Musica.relogio = true; // "tocando" (ou carregando a gravação)
  var tema = Musica.tema;
  gravarTema(tema).then(function (gravacao) {
    // parou ou trocou de tema enquanto gravava
    if (!Musica.relogio || Musica.tema !== tema || Musica.fonte) return;
    var c = Musica.ctx, agora = c.currentTime;
    var fonte = c.createBufferSource();
    fonte.buffer = gravacao;
    fonte.loop = true;
    fonte.connect(Musica.mestre);
    Musica.mestre.gain.cancelScheduledValues(agora);
    Musica.mestre.gain.setValueAtTime(0.0001, agora);
    Musica.mestre.gain.linearRampToValueAtTime(SOM_CELULAR ? 0.14 : 0.26, agora + 1.2);
    fonte.start(agora + 0.05);
    Musica.fonte = fonte;
  }).catch(function () { Musica.relogio = null; });
}

function musicaParar() {
  if (!Musica.ctx || !Musica.relogio) return;
  Musica.relogio = null;
  var agora = Musica.ctx.currentTime;
  Musica.mestre.gain.cancelScheduledValues(agora);
  Musica.mestre.gain.setValueAtTime(Musica.mestre.gain.value, agora);
  Musica.mestre.gain.linearRampToValueAtTime(0.0001, agora + 0.4);
  if (Musica.fonte) {
    try { Musica.fonte.stop(agora + 0.45); } catch (e) {}
    Musica.fonte = null;
  }
}

// troca de tema com uma pausinha (some, troca, volta)
function musicaTrocarTema(tema) {
  if (Musica.tema === tema) return;
  Musica.tema = tema;
  if (Musica.relogio) {
    musicaParar();
    setTimeout(musicaIniciar, 450);
  }
}

function atualizarBotaoMusica() {
  var b = document.getElementById("btn-musica");
  if (!b) return;
  b.textContent = Musica.ligada ? "🔊" : "🔇";
  b.title = Musica.ligada ? "Desligar a música" : "Ligar a música";
  b.setAttribute("aria-label", b.title);
  b.setAttribute("aria-pressed", Musica.ligada ? "true" : "false");
}

(function () {
  var botao = document.getElementById("btn-musica");
  if (botao) {
    botao.addEventListener("click", function (e) {
      e.stopPropagation();
      Musica.ligada = !Musica.ligada;
      try { localStorage.setItem("geoias-musica", Musica.ligada ? "ligada" : "desligada"); } catch (err) {}
      if (Musica.ligada) musicaIniciar(); else musicaParar();
      atualizarBotaoMusica();
    });
  }
  atualizarBotaoMusica();

  // botão "Próximo lugar" / "Próxima pergunta" (o "Ver resultado" já tem a fanfarra)
  var proximo = document.getElementById("btn-proximo");
  if (proximo) {
    proximo.addEventListener("click", function () {
      if (proximo.textContent.indexOf("resultado") === -1) Efeito.proximo();
    });
  }

  // começa no primeiro toque/tecla na página
  function primeiroToque() {
    Musica.gesto = true; // o navegador já deixa tocar daqui em diante
    musicaIniciar();
    document.removeEventListener("pointerdown", primeiroToque);
    document.removeEventListener("keydown", primeiroToque);
  }
  document.addEventListener("pointerdown", primeiroToque);
  document.addEventListener("keydown", primeiroToque);

  // tela da Corrida do Fogaréu visível = tema do Fogaréu; senão, a seresta
  var telaFogareu = document.getElementById("tela-fogareu");
  if (telaFogareu && window.MutationObserver) {
    new MutationObserver(function () {
      musicaTrocarTema(telaFogareu.classList.contains("escondido") ? "seresta" : "fogareu");
    }).observe(telaFogareu, { attributes: true, attributeFilter: ["class"] });
  }

  // entrou numa tela de conta: para; saiu dela (já logado): volta a tocar
  if (window.MutationObserver) {
    TELAS_SEM_MUSICA.forEach(function (id) {
      var t = document.getElementById(id);
      if (!t) return;
      new MutationObserver(function () {
        if (emTelaSemMusica()) musicaParar();
        else if (Musica.gesto) musicaIniciar();
      }).observe(t, { attributes: true, attributeFilter: ["class"] });
    });
  }

  // aba escondida: pausa; voltou: continua
  document.addEventListener("visibilitychange", function () {
    if (!Musica.ctx) return;
    if (document.hidden) Musica.ctx.suspend(); else if (Musica.ligada) Musica.ctx.resume();
  });
})();

// =========================================================
// Efeitos sonoros leves (usam o mesmo botão 🔊 da música)
// =========================================================
function efeitoContexto() {
  if (!Musica.ligada) return null;
  if (!Musica.ctx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    Musica.ctx = new AC({ latencyHint: "playback" }); // buffer maior: menos falhas no celular
    Musica.mestre = Musica.ctx.createGain();
    Musica.mestre.gain.value = 0.0001;
    Musica.mestre.connect(saidaDeSom(Musica.ctx));
  }
  if (Musica.ctx.state === "suspended") Musica.ctx.resume();
  if (!Musica.efeitos) {
    Musica.efeitos = Musica.ctx.createGain();
    Musica.efeitos.gain.value = SOM_CELULAR ? 0.25 : 0.5;
    Musica.efeitos.connect(saidaDeSom(Musica.ctx));
  }
  return Musica.ctx;
}

// uma notinha de sininho (seno + harmônico, some rápido)
function efeitoNota(freq, atraso, dur, vol, tipo) {
  var c = efeitoContexto();
  if (!c) return;
  var t = c.currentTime + (atraso || 0);
  var osc = c.createOscillator(), osc2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
  osc.type = tipo || "sine"; osc.frequency.value = graveSeguro(freq);
  osc2.type = "sine"; osc2.frequency.value = graveSeguro(freq) * 2;
  g2.gain.value = 0.25;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); osc2.connect(g2); g2.connect(g); g.connect(Musica.efeitos);
  osc.start(t); osc2.start(t); osc.stop(t + dur + 0.05); osc2.stop(t + dur + 0.05);
}

var Efeito = {
  // acertou: duas notinhas subindo
  acerto: function () { efeitoNota(659, 0, 0.25, 0.22); efeitoNota(988, 0.09, 0.4, 0.2); },
  // errou: duas notas descendo, bem suaves
  erro: function () { efeitoNota(330, 0, 0.22, 0.14, "triangle"); efeitoNota(247, 0.12, 0.35, 0.14, "triangle"); },
  // tempo acabou: nota grave mais longa
  tempoAcabou: function () { efeitoNota(196, 0, 0.6, 0.16, "triangle"); efeitoNota(185, 0.02, 0.6, 0.08, "triangle"); },
  // tique-taque dos últimos segundos (o último fica mais agudo)
  tique: function (urgente) { efeitoNota(urgente ? 1320 : 1046, 0, 0.08, urgente ? 0.13 : 0.09, "square"); },
  // pontuação final: fanfarrinha
  final: function () {
    [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.38]].forEach(function (n, i) {
      efeitoNota(n[0], n[1], i === 3 ? 0.9 : 0.3, 0.18);
    });
    efeitoNota(784, 0.38, 0.9, 0.1);
  },
  // pegou uma peça do quebra-cabeça: "tic" de papelão subindo
  pegarPeca: function () { efeitoNota(1200, 0, 0.04, 0.07, "triangle"); efeitoNota(1600, 0.025, 0.05, 0.05, "triangle"); },
  // soltou fora do lugar: "pof" baixinho
  soltarPeca: function () { efeitoNota(520, 0, 0.06, 0.07, "triangle"); },
  // peça do quebra-cabeça encaixou: "toc" de madeira
  encaixe: function () { efeitoNota(880, 0, 0.07, 0.16, "triangle"); efeitoNota(440, 0, 0.05, 0.12, "square"); },
  // pegou chaminha: brilhinho subindo
  // pegou chaminha: "fuuum" de fogo acendendo + estalinhos de brasa
  chaminha: function () {
    var c = efeitoContexto();
    if (!c) return;
    if (!Musica.ruido) {
      var buf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      Musica.ruido = buf;
    }
    var t = c.currentTime;
    // sopro da chama: ruído grave que abre e fecha
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = Musica.ruido;
    f.type = "lowpass"; f.Q.value = 2;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(1400, t + 0.08);
    f.frequency.exponentialRampToValueAtTime(250, t + 0.28);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    src.connect(f); f.connect(g); g.connect(Musica.efeitos);
    src.start(t); src.stop(t + 0.3);
    // estalinhos (cliques curtíssimos e agudos)
    for (var k = 0; k < 4; k++) {
      var e = c.createBufferSource(), fe = c.createBiquadFilter(), ge = c.createGain();
      var q = t + 0.04 + Math.random() * 0.22;
      e.buffer = Musica.ruido;
      fe.type = "highpass"; fe.frequency.value = 2500 + Math.random() * 2500;
      ge.gain.setValueAtTime(0.12 + Math.random() * 0.08, q);
      ge.gain.exponentialRampToValueAtTime(0.0001, q + 0.015);
      e.connect(fe); fe.connect(ge); ge.connect(Musica.efeitos);
      e.start(q, Math.random() * 0.2); e.stop(q + 0.02);
    }
  },
  // pulo: blip bem baixinho
  pulo: function () { efeitoNota(392, 0, 0.08, 0.06, "triangle"); },
  // próximo lugar/pergunta: "virar a página" (sopro curtinho + duas notas)
  proximo: function () {
    var c = efeitoContexto();
    if (!c) return;
    if (!Musica.ruido) {
      var buf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      Musica.ruido = buf;
    }
    var t = c.currentTime, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = Musica.ruido;
    f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.15);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    src.connect(f); f.connect(g); g.connect(Musica.efeitos);
    src.start(t); src.stop(t + 0.2);
    efeitoNota(523, 0.05, 0.14, 0.1, "triangle"); efeitoNota(784, 0.11, 0.2, 0.1, "triangle");
  },
  // tropeçou / tocha apagou
  tropeco: function () { efeitoNota(147, 0, 0.35, 0.2, "triangle"); efeitoNota(110, 0.08, 0.45, 0.18, "triangle"); }
};

// já deixa as músicas gravadas logo depois que a página abre (não precisa de toque pra gravar),
// assim quando a pessoa entra no jogo a música começa na hora
setTimeout(function () {
  gravarTema("seresta").then(function () { return gravarTema("fogareu"); }).catch(function () {});
}, 1500);
