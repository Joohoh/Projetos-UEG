// ============================================
// CORRIDA DO FOGARÉU
//
// Um farricoco fofinho, com a tochinha acesa, corre pelas ruas de pedra
// da Cidade de Goiás à noite. Pule os obstáculos (toque, clique, espaço
// ou seta pra cima) e pegue as chaminhas para a tocha não apagar.
// Segurar o pulo faz ele pular mais alto.
// ============================================

var CF = {
  L: 800, A: 300, CHAO: 250,       // tamanho do "mundo" e altura do chão
  estado: "parado",                // parado | correndo | fim
  y: 0, vy: 0, noChao: true, segurando: false,
  velocidade: 6, distancia: 0, chama: 1, quadro: 0,
  obstaculos: [], chaminhas: [], estrelas: [],
  casas: [], proxObstaculo: 60, proxChaminha: 120,
  recorde: 0, animacao: null, ultimoTempo: 0
};

// recorde salvo no navegador (se o navegador deixar)
try { CF.recorde = Number(localStorage.getItem("geoias-recorde-fogareu")) || 0; } catch (e) {}

var CF_CORES_MANTO = ["#7a2a7f", "#a8442a", "#2f5a8a", "#3f5e3a"];
CF.corManto = CF_CORES_MANTO[Math.floor(Math.random() * CF_CORES_MANTO.length)];

function cfCanvas() { return pegar("cf-tela"); }

// ---------- cenário ----------
function cfMontarCenario() {
  CF.estrelas = [];
  for (var i = 0; i < 40; i++) {
    CF.estrelas.push({ x: Math.random() * CF.L, y: Math.random() * 120, r: Math.random() * 1.4 + 0.4 });
  }
  CF.casas = [];
  var x = 0;
  while (x < CF.L * 2) {
    var w = 70 + Math.random() * 60;
    CF.casas.push({ x: x, w: w, h: 55 + Math.random() * 35, igreja: Math.random() < 0.12 });
    x += w + 4;
  }
}

function cfDesenharCenario(ctx) {
  // céu
  var ceu = ctx.createLinearGradient(0, 0, 0, CF.CHAO);
  ceu.addColorStop(0, "#140f1f");
  ceu.addColorStop(1, "#3a2230");
  ctx.fillStyle = ceu;
  ctx.fillRect(0, 0, CF.L, CF.A);
  ctx.fillStyle = "rgba(255,250,242,0.8)";
  CF.estrelas.forEach(function (e) {
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = "rgba(244,235,221,0.9)";
  ctx.beginPath(); ctx.arc(680, 55, 22, 0, Math.PI * 2); ctx.fill();

  // serra ao fundo (anda devagar)
  var s = (CF.distancia * 0.1) % CF.L;
  ctx.fillStyle = "#241a2c";
  for (var k = -1; k < 2; k++) {
    var ox = k * CF.L - s;
    ctx.beginPath();
    ctx.moveTo(ox, 175);
    ctx.lineTo(ox + 90, 140); ctx.lineTo(ox + 170, 160); ctx.lineTo(ox + 260, 120);
    ctx.lineTo(ox + 360, 158); ctx.lineTo(ox + 450, 130); ctx.lineTo(ox + 560, 165);
    ctx.lineTo(ox + 650, 135); ctx.lineTo(ox + 740, 160); ctx.lineTo(ox + CF.L, 175);
    ctx.lineTo(ox + CF.L, CF.CHAO); ctx.lineTo(ox, CF.CHAO); ctx.closePath();
    ctx.fill();
  }

  // casario (anda na metade da velocidade)
  var total = CF.casas[CF.casas.length - 1].x + CF.casas[CF.casas.length - 1].w;
  var c = (CF.distancia * 0.5) % total;
  CF.casas.forEach(function (casa) {
    for (var k = 0; k < 2; k++) {
      var x = casa.x - c + k * total;
      if (x > CF.L || x + casa.w < 0) continue;
      var topo = CF.CHAO - casa.h;
      ctx.fillStyle = "#2c2030";
      ctx.fillRect(x, topo, casa.w, casa.h);
      ctx.fillStyle = "#1c141e";
      ctx.beginPath();
      ctx.moveTo(x - 4, topo); ctx.lineTo(x + casa.w + 4, topo);
      ctx.lineTo(x + casa.w - 8, topo - 14); ctx.lineTo(x + 8, topo - 14);
      ctx.closePath(); ctx.fill();
      if (casa.igreja) { // torrezinha com cruz
        ctx.fillStyle = "#2c2030";
        ctx.fillRect(x + casa.w / 2 - 10, topo - 50, 20, 40);
        ctx.fillRect(x + casa.w / 2 - 1.5, topo - 64, 3, 14);
        ctx.fillRect(x + casa.w / 2 - 6, topo - 59, 12, 3);
      }
      // janelas com luz de vela
      ctx.fillStyle = "rgba(255,179,71,0.45)";
      for (var jx = x + 10; jx < x + casa.w - 14; jx += 26) {
        ctx.fillRect(jx, topo + 14, 10, 14);
      }
    }
  });

  // rua de pedra
  ctx.fillStyle = "#2b2028";
  ctx.fillRect(0, CF.CHAO, CF.L, CF.A - CF.CHAO);
  ctx.fillStyle = "#3a2c34";
  var p = CF.distancia % 60;
  for (var px = -p; px < CF.L; px += 60) {
    ctx.beginPath(); ctx.ellipse(px + 15, CF.CHAO + 18, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + 45, CF.CHAO + 36, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- o farricoco ----------
function cfDesenharFarricoco(ctx) {
  // piscando enquanto se recupera de uma batida
  if (CF.invencivel > 0 && Math.floor(CF.invencivel / 6) % 2 === 0) return;
  var x = 110, base = CF.CHAO - CF.y;
  var passo = CF.noChao && CF.estado === "correndo" ? Math.sin(CF.quadro * 0.35) * 4 : 0;

  // brilho da tocha (fica menor quando a chama está fraca)
  var raio = 30 + 40 * CF.chama;
  var luz = ctx.createRadialGradient(x + 22, base - 72, 2, x + 22, base - 72, raio);
  luz.addColorStop(0, "rgba(255,179,71," + (0.55 * CF.chama + 0.1) + ")");
  luz.addColorStop(1, "rgba(255,179,71,0)");
  ctx.fillStyle = luz;
  ctx.beginPath(); ctx.arc(x + 22, base - 72, raio, 0, Math.PI * 2); ctx.fill();

  // perninhas
  ctx.fillStyle = "#3a2a1c";
  ctx.fillRect(x - 9, base - 8 + passo, 7, 8 - passo);
  ctx.fillRect(x + 3, base - 8 - passo, 7, 8 + passo);
  // manto
  ctx.fillStyle = CF.corManto;
  ctx.beginPath();
  ctx.moveTo(x - 15, base - 8); ctx.lineTo(x + 15, base - 8);
  ctx.lineTo(x + 11, base - 34); ctx.lineTo(x - 11, base - 34);
  ctx.closePath(); ctx.fill();
  // capuz pontudo
  ctx.beginPath();
  ctx.moveTo(x - 12, base - 32); ctx.lineTo(x + 12, base - 32); ctx.lineTo(x, base - 72);
  ctx.closePath(); ctx.fill();
  // olhinhos
  ctx.fillStyle = "#fffaf2";
  ctx.beginPath(); ctx.ellipse(x - 4, base - 44, 2.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 4, base - 44, 2.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  // bracinho e tocha
  ctx.fillStyle = "#6b4a2b";
  ctx.fillRect(x + 20, base - 64, 4, 44);
  ctx.fillStyle = CF.corManto;
  ctx.fillRect(x + 8, base - 30, 14, 6);
  // chama (tremendo)
  var t = 0.85 + Math.sin(CF.quadro * 0.5) * 0.15;
  var tam = (6 + 10 * CF.chama) * t;
  ctx.fillStyle = "#f08a24";
  ctx.beginPath();
  ctx.moveTo(x + 22, base - 64 - tam * 2);
  ctx.quadraticCurveTo(x + 22 + tam, base - 64 - tam, x + 22, base - 64);
  ctx.quadraticCurveTo(x + 22 - tam, base - 64 - tam, x + 22, base - 64 - tam * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd84a";
  ctx.beginPath();
  ctx.moveTo(x + 22, base - 64 - tam * 1.2);
  ctx.quadraticCurveTo(x + 22 + tam * 0.5, base - 64 - tam * 0.5, x + 22, base - 64);
  ctx.quadraticCurveTo(x + 22 - tam * 0.5, base - 64 - tam * 0.5, x + 22, base - 64 - tam * 1.2);
  ctx.fill();
}

// ---------- obstáculos e chaminhas ----------
// obstáculos: pedras e arbustos, de 1 ou 2 "andares"
//  - 1 andar: passa com um toque rápido (pulo curto sobe uns 74 px)
//  - 2 andares: só passa segurando (pulo alto sobe uns 150 px)
var CF_TIPOS = [
  { nome: "pedra", w: 28, h: 20, andares: 1 },
  { nome: "pedra-grande", w: 40, h: 30, andares: 1 },
  { nome: "arbusto", w: 32, h: 26, andares: 1 },
  { nome: "arbusto-grande", w: 48, h: 36, andares: 1 },
  { nome: "pedras-empilhadas", w: 40, h: 84, andares: 2 },
  { nome: "arbusto-alto", w: 38, h: 88, andares: 2 }
];

function cfNovoObstaculo() {
  // os de 2 andares só aparecem depois dos primeiros 40 m (começo tranquilo)
  var podeAlto = CF.distancia > 400 && Math.random() < 0.35;
  var opcoes = CF_TIPOS.filter(function (t) { return (t.andares === 2) === podeAlto; });
  var tipo = opcoes[Math.floor(Math.random() * opcoes.length)];
  var x = CF.L + 20;
  CF.obstaculos.push({ tipo: tipo.nome, x: x, w: tipo.w, h: tipo.h, semente: Math.random() });
  // depois de todo obstáculo vem uma chaminha, baixinha, longe o bastante
  // pra pegar depois de aterrissar do pulo (o pulo dura uns 26 quadros)
  // (o pulo alto fica mais tempo no ar, então a chaminha vai mais longe)
  var noAr = tipo.andares === 2 ? 50 : 32;
  CF.chaminhas.push({ x: x + tipo.w + CF.velocidade * noAr + 30, y: CF.CHAO - 35 });
}

// pedra arredondada, com sombra embaixo, luz em cima e uma rachadinha
function cfPedra(ctx, x, w, h, semente) {
  var chao = CF.CHAO;
  // números "aleatórios" fixos para cada pedra (não piscam a cada quadro)
  var n = Math.floor(semente * 1000) + 7;
  function sorteio() { n = (n * 9301 + 49297) % 233280; return n / 233280; }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, chao);
  ctx.bezierCurveTo(x - w * 0.04, chao - h * 0.7, x + w * 0.2, chao - h * 1.02, x + w * (0.45 + semente * 0.1), chao - h);
  ctx.bezierCurveTo(x + w * 0.8, chao - h * 0.98, x + w * 1.04, chao - h * 0.6, x + w, chao);
  ctx.closePath();
  // cor de base mais escura
  var cor = ctx.createLinearGradient(0, chao - h, 0, chao);
  cor.addColorStop(0, "#8a8079");
  cor.addColorStop(0.55, "#645b55");
  cor.addColorStop(1, "#3e3733");
  ctx.fillStyle = cor;
  ctx.fill();
  ctx.clip(); // tudo daqui pra baixo fica só dentro da pedra

  // sombra do lado direito (a luz vem da esquerda)
  var lado = ctx.createLinearGradient(x, 0, x + w, 0);
  lado.addColorStop(0, "rgba(0,0,0,0)");
  lado.addColorStop(0.6, "rgba(0,0,0,0.05)");
  lado.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = lado;
  ctx.fillRect(x - 4, chao - h - 4, w + 8, h + 8);

  // camadas da rocha (faixas tortinhas)
  ctx.strokeStyle = "rgba(40,34,30,0.35)";
  ctx.lineWidth = 1;
  for (var k = 1; k <= 3; k++) {
    var yy = chao - h * (0.22 * k + sorteio() * 0.08);
    ctx.beginPath();
    ctx.moveTo(x - 2, yy);
    ctx.quadraticCurveTo(x + w * 0.5, yy + (sorteio() - 0.5) * 6, x + w + 2, yy + (sorteio() - 0.5) * 4);
    ctx.stroke();
  }

  // manchinhas e pontinhos (granito)
  var qtd = Math.round(w * h / 28);
  for (var p = 0; p < qtd; p++) {
    var px = x + sorteio() * w, py = chao - sorteio() * h, r = 0.6 + sorteio() * 1.4;
    var claro = sorteio() < 0.45;
    ctx.fillStyle = claro ? "rgba(190,180,170,0.45)" : "rgba(25,20,18,0.45)";
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }

  // musguinho na base
  ctx.fillStyle = "rgba(70,95,50,0.55)";
  for (var m = 0; m < 4; m++) {
    ctx.beginPath();
    ctx.ellipse(x + w * (0.15 + m * 0.22 + sorteio() * 0.05), chao - 2, w * 0.1, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // brilho suave em cima (luz do lampião), mais fraco que antes
  ctx.fillStyle = "rgba(255,225,185,0.22)";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.36, chao - h * 0.78, w * 0.18, h * 0.1, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // rachaduras
  ctx.strokeStyle = "rgba(20,16,14,0.7)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.62, chao - h * 0.9);
  ctx.lineTo(x + w * 0.56, chao - h * 0.58);
  ctx.lineTo(x + w * 0.65, chao - h * 0.36);
  ctx.lineTo(x + w * 0.6, chao - h * 0.15);
  ctx.moveTo(x + w * 0.56, chao - h * 0.58);
  ctx.lineTo(x + w * 0.44, chao - h * 0.48);
  ctx.stroke();
  // borda clarinha da rachadura (dá relevo)
  ctx.strokeStyle = "rgba(200,190,180,0.3)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.63, chao - h * 0.9);
  ctx.lineTo(x + w * 0.57, chao - h * 0.58);
  ctx.lineTo(x + w * 0.66, chao - h * 0.36);
  ctx.stroke();
  ctx.restore();
}

function cfArbustoAlto(ctx, o) {
  var meio = o.x + o.w / 2, chao = CF.CHAO, w = o.w, h = o.h;
  // tronquinho
  ctx.fillStyle = "#6b4a2b";
  ctx.fillRect(meio - 3, chao - 10, 6, 10);
  // copa comprida, pontuda em cima
  ctx.fillStyle = "#3f7a3a";
  ctx.beginPath();
  ctx.moveTo(meio, chao - h);
  ctx.bezierCurveTo(meio + w * 0.55, chao - h * 0.7, meio + w * 0.55, chao - h * 0.2, meio, chao - 8);
  ctx.bezierCurveTo(meio - w * 0.55, chao - h * 0.2, meio - w * 0.55, chao - h * 0.7, meio, chao - h);
  ctx.fill();
  // lado iluminado e folhinhas
  ctx.fillStyle = "#5a9a4c";
  ctx.beginPath();
  ctx.moveTo(meio, chao - h + 4);
  ctx.bezierCurveTo(meio - w * 0.45, chao - h * 0.68, meio - w * 0.42, chao - h * 0.3, meio - 2, chao - 14);
  ctx.bezierCurveTo(meio - w * 0.15, chao - h * 0.4, meio - w * 0.15, chao - h * 0.7, meio, chao - h + 4);
  ctx.fill();
  ctx.fillStyle = "#7cbb66";
  [[-0.2, 0.75], [0.12, 0.55], [-0.15, 0.4], [0.18, 0.28]].forEach(function (f) {
    ctx.beginPath(); ctx.arc(meio + w * f[0], chao - h * f[1], 2.5, 0, Math.PI * 2); ctx.fill();
  });
}

function cfArbusto(ctx, o) {
  var x = o.x, w = o.w, h = o.h, chao = CF.CHAO;
  var bolas = [
    [x + w * 0.22, chao - h * 0.35, w * 0.24],
    [x + w * 0.78, chao - h * 0.35, w * 0.24],
    [x + w * 0.5, chao - h * 0.6, w * 0.3],
    [x + w * 0.5, chao - h * 0.3, w * 0.28]
  ];
  // forma única com contorno só por fora
  ctx.beginPath();
  bolas.forEach(function (b) { ctx.moveTo(b[0] + b[2], b[1]); ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2); });
  ctx.fillStyle = "#4f8a45"; ctx.fill();
  // folhinhas mais claras
  ctx.fillStyle = "#6fae5c";
  ctx.beginPath(); ctx.arc(x + w * 0.42, chao - h * 0.7, w * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w * 0.7, chao - h * 0.45, w * 0.09, 0, Math.PI * 2); ctx.fill();
  // umas florzinhas em alguns
  if (o.semente > 0.5) {
    ctx.fillStyle = "#f2c230";
    [[0.3, 0.45], [0.6, 0.62], [0.78, 0.3]].forEach(function (f) {
      ctx.beginPath(); ctx.arc(x + w * f[0], chao - h * f[1], 2, 0, Math.PI * 2); ctx.fill();
    });
  }
}

function cfDesenharObstaculo(ctx, o) {
  var x = o.x, meio = x + o.w / 2;

  // luzinha de lampião atrás de cada obstáculo
  var luz = ctx.createRadialGradient(meio, CF.CHAO - o.h / 2, 4, meio, CF.CHAO - o.h / 2, o.w + 18);
  luz.addColorStop(0, "rgba(255,200,120,0.45)");
  luz.addColorStop(1, "rgba(255,200,120,0)");
  ctx.fillStyle = luz;
  ctx.beginPath(); ctx.arc(meio, CF.CHAO - o.h / 2, o.w + 18, 0, Math.PI * 2); ctx.fill();
  // sombrinha no chão
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(meio, CF.CHAO + 3, o.w / 2 + 4, 4, 0, 0, Math.PI * 2); ctx.fill();

  if (o.tipo === "pedra") {
    cfPedra(ctx, x, o.w, o.h, o.semente);
  } else if (o.tipo === "pedra-grande") {
    cfPedra(ctx, x, o.w, o.h, o.semente);
    // pedrinha encostada na grande
    cfPedra(ctx, x + o.w * 0.62, o.w * 0.38, o.h * 0.42, 1 - o.semente);
  } else if (o.tipo === "pedras-empilhadas") {
    // três pedras, uma em cima da outra
    cfPedra(ctx, x, o.w, o.h * 0.42, o.semente);
    ctx.save();
    ctx.translate(0, -o.h * 0.38);
    cfPedra(ctx, x + o.w * 0.08, o.w * 0.84, o.h * 0.36, 1 - o.semente);
    ctx.translate(0, -o.h * 0.32);
    cfPedra(ctx, x + o.w * 0.2, o.w * 0.6, o.h * 0.32, o.semente);
    ctx.restore();
  } else if (o.tipo === "arbusto-alto") {
    cfArbustoAlto(ctx, o);
  } else {
    cfArbusto(ctx, o);
  }
}

// distância mínima entre chaminha e obstáculo, pra sempre dar pra pegar
// sem encostar em nada (aumenta junto com a velocidade)
function cfFolga() { return 90 + CF.velocidade * 14; }

function cfLivreDeObstaculo() {
  var x = CF.L + 20, folga = cfFolga();
  return CF.obstaculos.every(function (o) { return o.x + o.w < x - folga || o.x > x + folga; });
}

function cfLivreDeChaminha() {
  var x = CF.L + 20, folga = cfFolga();
  return CF.chaminhas.every(function (c) { return Math.abs(c.x - x) > folga && Math.abs(c.x - (x + 60)) > folga; });
}

function cfDesenharChaminha(ctx, c) {
  var t = 1 + Math.sin(CF.quadro * 0.3 + c.x) * 0.15;
  ctx.fillStyle = "rgba(255,179,71,0.3)";
  ctx.beginPath(); ctx.arc(c.x, c.y, 13 * t, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f08a24";
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - 10 * t);
  ctx.quadraticCurveTo(c.x + 7 * t, c.y, c.x, c.y + 7);
  ctx.quadraticCurveTo(c.x - 7 * t, c.y, c.x, c.y - 10 * t);
  ctx.fill();
  ctx.fillStyle = "#ffd84a";
  ctx.beginPath(); ctx.arc(c.x, c.y + 2, 3, 0, Math.PI * 2); ctx.fill();
}

// ---------- placar e telas ----------
function cfDesenharPlacar(ctx) {
  ctx.fillStyle = "#f4ebdd";
  ctx.font = "800 18px Nunito, Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(Math.floor(CF.distancia / 10) + " m", CF.L - 20, 30);
  ctx.font = "700 13px Nunito, Arial, sans-serif";
  ctx.fillStyle = "#c9a77f";
  ctx.fillText("recorde " + CF.recorde + " m", CF.L - 20, 50);
  // vidinhas (coraçõezinhos)
  ctx.textAlign = "left";
  for (var v = 0; v < 3; v++) {
    cfCoracao(ctx, 30 + v * 24, 50, v < (CF.vidas === undefined ? 3 : CF.vidas));
  }
  // medidor da tocha
  ctx.fillStyle = "#c9a77f";
  ctx.fillText("tocha", 20, 30);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fillRect(66, 20, 120, 10);
  ctx.fillStyle = CF.chama > 0.3 ? "#f2a33a" : "#e0563a";
  ctx.fillRect(66, 20, 120 * CF.chama, 10);
}

function cfCoracao(ctx, x, y, cheio) {
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.bezierCurveTo(x - 10, y - 1, x - 6, y - 9, x, y - 4);
  ctx.bezierCurveTo(x + 6, y - 9, x + 10, y - 1, x, y + 6);
  ctx.fillStyle = cheio ? "#e0563a" : "rgba(255,255,255,0.18)";
  ctx.fill();
}

// mensagem por cima do jogo; "destaque" (opcional) é a metragem, grande e em cima
function cfDesenharMensagem(ctx, titulo, sub, destaque) {
  ctx.fillStyle = "rgba(20,15,31,0.55)";
  ctx.fillRect(0, 0, CF.L, CF.A);
  ctx.textAlign = "center";
  var y = 120;
  if (destaque) {
    ctx.fillStyle = "#ffb347";
    ctx.font = "800 46px Nunito, Arial, sans-serif";
    ctx.fillText(destaque, CF.L / 2, 92);
    y = 136;
  }
  ctx.fillStyle = destaque ? "#f4ebdd" : "#f2c230";
  ctx.font = destaque ? "800 24px Nunito, Arial, sans-serif" : "800 30px Nunito, Arial, sans-serif";
  ctx.fillText(titulo, CF.L / 2, y);
  ctx.fillStyle = destaque ? "#c9a77f" : "#f4ebdd";
  ctx.font = "700 16px Nunito, Arial, sans-serif";
  ctx.fillText(sub, CF.L / 2, y + 32);
}

// ---------- o laço do jogo ----------
// a lógica roda sempre 60 vezes por segundo, em qualquer tela
// (sem isso, em monitores de 120 Hz o jogo ficava duas vezes mais rápido)
var CF_PASSO_MS = 1000 / 60;

function cfPasso(agora) {
  if (!CF.ultimoTempo) CF.ultimoTempo = agora;
  var sobra = Math.min(agora - CF.ultimoTempo, 100) + (CF.sobra || 0);
  CF.ultimoTempo = agora;
  while (sobra >= CF_PASSO_MS && CF.estado === "correndo") {
    cfAtualizar();
    sobra -= CF_PASSO_MS;
  }
  CF.sobra = sobra;
  cfDesenhar();
  if (CF.estado === "correndo") CF.animacao = requestAnimationFrame(cfPasso);
}

function cfAtualizar() {
  CF.quadro++;
  if (CF.estado === "correndo") {
    // começa devagarinho e vai acelerando aos poucos
    CF.velocidade = Math.min(11, 4 + CF.distancia / 9000);
    CF.distancia += CF.velocidade;

    // pulo (segurar deixa a gravidade mais leve na subida = pulo mais alto)
    var gravidade = CF.segurando && CF.vy > 0 ? 0.45 : 0.9;
    CF.vy -= gravidade;
    CF.y += CF.vy;
    if (CF.y <= 0) { CF.y = 0; CF.vy = 0; CF.noChao = true; }

    // a tocha vai apagando aos poucos
    CF.chama = Math.max(0, CF.chama - 0.0016 - CF.velocidade * 0.00006);

    // obstáculos
    CF.proxObstaculo -= 1;
    if (CF.proxObstaculo <= 0 && cfLivreDeChaminha()) {
      cfNovoObstaculo();
      CF.proxObstaculo = 65 + Math.random() * 70 - CF.velocidade * 2;
    }
    CF.obstaculos.forEach(function (o) { o.x -= CF.velocidade; });
    CF.obstaculos = CF.obstaculos.filter(function (o) { return o.x + o.w > -10; });

    // chaminhas: vêm junto com cada obstáculo (ver cfNovoObstaculo)
    CF.chaminhas.forEach(function (c) { c.x -= CF.velocidade; });

    // batidas (caixinha um pouco menor que o desenho, pra ser justo)
    var px = 110, pyBase = CF.CHAO - CF.y;
    // bateu? perde uma vidinha, o obstáculo some e fica piscando um tempinho
    if (CF.invencivel > 0) CF.invencivel--;
    CF.obstaculos = CF.obstaculos.filter(function (o) {
      var bateu = px + 10 > o.x + 4 && px - 10 < o.x + o.w - 4 && pyBase > CF.CHAO - o.h + 4;
      if (!bateu || CF.invencivel > 0) return true;
      CF.vidas--;
      CF.invencivel = 90; // 1,5 segundo pra se recuperar
      if (CF.vidas <= 0) cfFim("Ops! Acabaram as vidas.");
      return false;
    });
    CF.chaminhas = CF.chaminhas.filter(function (c) {
      var dx = c.x - (px + 10), dy = c.y - (pyBase - 45);
      if (dx * dx + dy * dy < 34 * 34) { CF.chama = Math.min(1, CF.chama + 0.3); return false; }
      return c.x > -20;
    });
    if (CF.chama <= 0) cfFim("A tocha apagou!");
  }
}

function cfDesenhar() {
  var tela = cfCanvas();
  var ctx = tela.getContext("2d");
  ctx.setTransform(tela.width / CF.L, 0, 0, tela.height / CF.A, 0, 0);
  cfDesenharCenario(ctx);
  CF.chaminhas.forEach(function (c) { cfDesenharChaminha(ctx, c); });
  CF.obstaculos.forEach(function (o) { cfDesenharObstaculo(ctx, o); });
  cfDesenharFarricoco(ctx);
  cfDesenharPlacar(ctx);
  if (CF.estado === "parado") cfDesenharMensagem(ctx, "Corrida do Fogaréu", "Toque rápido: pulo curto · Segure: pulo alto. Toque para começar!");
  if (CF.estado === "fim") cfDesenharMensagem(ctx, CF.motivo, "Toque na tela ou aperte espaço para correr de novo", Math.floor(CF.distancia / 10) + " m");
}

function cfMostrarRecorde() {
  var caixa = pegar("cf-recorde");
  if (caixa) caixa.textContent = CF.recorde > 0 ? CF.recorde + " m" : "ainda sem recorde";
}

function cfFim(motivo) {
  if (CF.estado !== "correndo") return;
  CF.estado = "fim";
  CF.motivo = motivo;
  var metros = Math.floor(CF.distancia / 10);
  if (metros > CF.recorde) {
    CF.recorde = metros;
    try { localStorage.setItem("geoias-recorde-fogareu", metros); } catch (e) {}
  }
  cfMostrarRecorde();
  // vai pro ranking da Corrida do Fogaréu (em metros)
  if (metros > 0 && typeof usuarioAtual !== "undefined" && usuarioAtual) {
    Servidor.salvarResultado({
      uid: usuarioAtual.uid,
      apelido: usuarioAtual.apelido,
      avatar: usuarioAtual.avatar,
      pontos: metros,
      modo: "fogareu"
    }).catch(function () {});
  }
  cancelAnimationFrame(CF.animacao);
  cfDesenhar();
}

function cfComecar() {
  CF.estado = "correndo";
  CF.y = 0; CF.vy = 0; CF.noChao = true;
  CF.distancia = 0; CF.chama = 1; CF.velocidade = 4;
  CF.vidas = 3; CF.invencivel = 0;
  CF.ultimoTempo = 0; CF.sobra = 0;
  CF.obstaculos = []; CF.chaminhas = [];
  CF.proxObstaculo = 90; CF.proxChaminha = 100;
  CF.corManto = CF_CORES_MANTO[Math.floor(Math.random() * CF_CORES_MANTO.length)];
  cancelAnimationFrame(CF.animacao);
  CF.animacao = requestAnimationFrame(cfPasso);
}

function cfPular() {
  if (CF.estado !== "correndo") { cfComecar(); return; }
  if (CF.noChao) { CF.vy = 12; CF.noChao = false; }
}

// deixa o canvas nítido em qualquer tela
function cfAjustarTamanho() {
  var tela = cfCanvas();
  var largura = tela.clientWidth || CF.L;
  var escala = window.devicePixelRatio || 1;
  tela.width = Math.round(largura * escala);
  tela.height = Math.round(largura * (CF.A / CF.L) * escala);
  cfDesenhar();
}

function abrirFogareu() {
  mostrarTela("tela-fogareu");
  CF.estado = "parado";
  cfAjustarTamanho();
  cfMostrarRecorde();
}

// ---------- controles ----------
var cfTela = cfCanvas();
cfTela.addEventListener("pointerdown", function (e) { e.preventDefault(); CF.segurando = true; cfPular(); });
window.addEventListener("pointerup", function () { CF.segurando = false; });
window.addEventListener("keydown", function (e) {
  if (pegar("tela-fogareu").classList.contains("escondido")) return;
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    if (!e.repeat) { CF.segurando = true; cfPular(); }
  }
});
window.addEventListener("keyup", function (e) {
  if (e.code === "Space" || e.code === "ArrowUp") CF.segurando = false;
});
window.addEventListener("resize", function () {
  if (!pegar("tela-fogareu").classList.contains("escondido")) cfAjustarTamanho();
});
// se a pessoa sair da tela no meio da corrida, a corrida para
document.addEventListener("visibilitychange", function () {
  if (document.hidden && CF.estado === "correndo") cfFim("Pausa!");
});
pegar("btn-fogareu").addEventListener("click", abrirFogareu);
cfMontarCenario();
