// ============================================
// CORRIDA DO FOGARÉU
//
// Um farricoco fofinho, com a tochinha acesa, corre pelas ruas de pedra
// da Cidade de Goiás à noite. Pule os obstáculos (toque, clique, espaço
// ou seta pra cima) e pegue as chaminhas para a tocha não apagar.
// Segurar o pulo faz ele pular mais alto. Encostou num obstáculo, acabou.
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

// linha de chegada: aos 10.000 m a procissão termina e a corrida vira vitória
var CF_CHEGADA_M = 10000;

// recorde salvo no navegador (se o navegador deixar)
try { CF.recorde = Number(localStorage.getItem("geoias-recorde-fogareu")) || 0; } catch (e) {}

var CF_CORES_MANTO = ["#7a2a7f", "#a8442a", "#2f5a8a", "#3f5e3a"];
CF.corManto = CF_CORES_MANTO[Math.floor(Math.random() * CF_CORES_MANTO.length)];

function cfCanvas() { return pegar("cf-tela"); }

// ---------- cenário ----------
// sorteio com semente: o mesmo número sempre dá o mesmo desenho
function cfSorteador(semente) {
  var n = Math.floor(semente * 100000) % 233280 + 11;
  return function () { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

// cria um canvas fora da tela, com o dobro de resolução, pra desenhar uma vez só
function cfFolha(w, h) {
  var c = document.createElement("canvas");
  c.width = Math.ceil(w * 2); c.height = Math.ceil(h * 2);
  var g = c.getContext("2d"); g.scale(2, 2);
  return { canvas: c, ctx: g, w: w, h: h };
}

var CF_PAREDES = ["#3a2b36", "#33283a", "#3d2e2c", "#2f2a35", "#3b3030"];

function cfDesenharCasa(casa) {
  var w = casa.w, h = casa.h, folga = 70;
  var f = cfFolha(w + 12, h + folga);
  var g = f.ctx, sorte = cfSorteador(casa.semente);
  var x = 6, chao = h + folga, topo = chao - h;

  // parede com reboco manchado
  var parede = g.createLinearGradient(0, topo, 0, chao);
  parede.addColorStop(0, casa.cor);
  parede.addColorStop(1, "#241b24");
  g.fillStyle = parede;
  g.fillRect(x, topo, w, h);
  for (var k = 0; k < w * h / 40; k++) {
    g.fillStyle = sorte() < 0.5 ? "rgba(255,240,220,0.05)" : "rgba(0,0,0,0.12)";
    g.beginPath();
    g.ellipse(x + sorte() * w, topo + sorte() * h, 1 + sorte() * 4, 0.6 + sorte() * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  // barrado embaixo (comum no casario colonial)
  g.fillStyle = "rgba(0,0,0,0.22)";
  g.fillRect(x, chao - 10, w, 10);
  // cunhais (as quinas mais claras)
  g.fillStyle = "rgba(255,240,220,0.07)";
  g.fillRect(x, topo, 4, h); g.fillRect(x + w - 4, topo, 4, h);

  // torrezinha de igreja
  if (casa.igreja) {
    var tx = x + w / 2 - 11;
    g.fillStyle = casa.cor;
    g.fillRect(tx, topo - 52, 22, 54);
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(tx + 14, topo - 52, 8, 54);
    g.fillStyle = "#1a121b";
    g.beginPath(); g.moveTo(tx - 3, topo - 52); g.lineTo(tx + 25, topo - 52); g.lineTo(tx + 11, topo - 66); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,179,71,0.5)";
    g.beginPath(); g.arc(tx + 11, topo - 36, 5, Math.PI, 0); g.fillRect(tx + 6, topo - 36, 10, 8); g.fill();
    g.fillStyle = "#4a3a3a";
    g.fillRect(tx + 9.5, topo - 80, 3, 15); g.fillRect(tx + 5, topo - 75, 12, 3);
  }

  // telhado de telha colonial, com as fileirinhas
  g.fillStyle = "#3b1f1c";
  g.beginPath();
  g.moveTo(x - 5, topo); g.lineTo(x + w + 5, topo);
  g.lineTo(x + w - 8, topo - 15); g.lineTo(x + 8, topo - 15);
  g.closePath(); g.fill();
  g.save(); g.clip();
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 1;
  for (var tx2 = x - 4; tx2 < x + w + 6; tx2 += 5) {
    g.beginPath(); g.moveTo(tx2, topo); g.lineTo(tx2 + (tx2 < x + w / 2 ? 3 : -3), topo - 15); g.stroke();
  }
  g.strokeStyle = "rgba(255,200,170,0.12)";
  for (var ty = topo - 4; ty > topo - 15; ty -= 4) {
    g.beginPath(); g.moveTo(x - 4, ty); g.lineTo(x + w + 4, ty); g.stroke();
  }
  g.restore();
  // beiral (sombra embaixo do telhado)
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.fillRect(x, topo, w, 4);

  // janelas e porta
  var vaos = Math.max(2, Math.floor((w - 10) / 26));
  var passo = (w - 10) / vaos, porta = Math.floor(sorte() * vaos);
  for (var v = 0; v < vaos; v++) {
    var vx = x + 5 + passo * v + passo / 2;
    if (v === porta) {
      g.fillStyle = "#1b1217";
      g.fillRect(vx - 7, chao - 30, 14, 30);
      g.fillStyle = "rgba(255,240,220,0.15)";
      g.fillRect(vx - 9, chao - 32, 18, 2);
      g.fillStyle = "rgba(255,179,71,0.35)";
      g.fillRect(vx - 1, chao - 28, 2, 26);
    } else {
      var acesa = sorte() < 0.7;
      // brilhinho na parede em volta
      if (acesa) {
        var brilho = g.createRadialGradient(vx, topo + 22, 1, vx, topo + 22, 16);
        brilho.addColorStop(0, "rgba(255,179,71,0.25)"); brilho.addColorStop(1, "rgba(255,179,71,0)");
        g.fillStyle = brilho; g.fillRect(vx - 16, topo + 6, 32, 32);
      }
      g.fillStyle = "rgba(255,240,220,0.18)";
      g.fillRect(vx - 7, topo + 12, 14, 20);
      g.fillStyle = acesa ? "#e0953c" : "#1b1217";
      g.fillRect(vx - 5.5, topo + 13.5, 11, 17);
      g.fillStyle = "rgba(0,0,0,0.45)"; // cruzeta da janela
      g.fillRect(vx - 0.5, topo + 13.5, 1, 17); g.fillRect(vx - 5.5, topo + 21, 11, 1);
    }
  }
  // escurece só a casa, pra ela ficar no fundo e os obstáculos aparecerem bem
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(16,10,20,0.45)";
  g.fillRect(0, 0, f.w, f.h);
  g.globalCompositeOperation = "source-over";
  casa.folha = f;
}

function cfDesenharSerra(cor, alturas, semente, rochas) {
  var f = cfFolha(CF.L, CF.CHAO), g = f.ctx, sorte = cfSorteador(semente);
  var pontos = [];
  var passo = CF.L / (alturas.length - 1);
  alturas.forEach(function (y, i) { pontos.push([i * passo, y]); });
  g.beginPath();
  g.moveTo(0, CF.CHAO);
  pontos.forEach(function (p, i) {
    if (i === 0) { g.lineTo(p[0], p[1]); return; }
    var a = pontos[i - 1], mx = (a[0] + p[0]) / 2;
    g.lineTo(mx, Math.min(a[1], p[1]) - 4 + sorte() * 8); g.lineTo(p[0], p[1]);
  });
  g.lineTo(CF.L, CF.CHAO); g.closePath();
  var grad = g.createLinearGradient(0, 110, 0, CF.CHAO);
  grad.addColorStop(0, cor[0]); grad.addColorStop(1, cor[1]);
  g.fillStyle = grad; g.fill();
  g.save(); g.clip();
  // paredões de rocha e vegetação rala
  for (var k = 0; k < rochas; k++) {
    var rx = sorte() * CF.L, ry = 120 + sorte() * 80;
    g.fillStyle = sorte() < 0.5 ? "rgba(255,230,210,0.05)" : "rgba(0,0,0,0.18)";
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + 3 + sorte() * 6, ry + 10 + sorte() * 20); g.lineTo(rx - 3, ry + 14 + sorte() * 18); g.closePath(); g.fill();
  }
  // luar batendo nos cumes
  g.strokeStyle = "rgba(244,235,221,0.05)"; g.lineWidth = 1.5;
  g.beginPath();
  pontos.forEach(function (p, i) { if (i === 0) g.moveTo(p[0], p[1] + 1); else g.lineTo(p[0], p[1] + 1); });
  g.stroke();
  g.restore();
  return f;
}

function cfMontarRua() {
  // um pedaço de rua de pedra (pé-de-moleque) que se repete
  var largura = 240, altura = CF.A - CF.CHAO;
  var f = cfFolha(largura, altura), g = f.ctx, sorte = cfSorteador(0.37);
  g.fillStyle = "#1e171c";
  g.fillRect(0, 0, largura, altura);
  var y = 4;
  while (y < altura) {
    var alt = 7 + sorte() * 5, x = -sorte() * 10;
    while (x < largura) {
      var larg = 12 + sorte() * 14;
      var tom = 48 + Math.floor(sorte() * 22) - y * 0.4;
      g.fillStyle = "rgb(" + Math.round(tom) + "," + Math.round(tom * 0.8) + "," + Math.round(tom * 0.88) + ")";
      g.beginPath();
      g.ellipse(x + larg / 2, y + alt / 2, larg / 2 - 1, alt / 2 - 0.8, (sorte() - 0.5) * 0.2, 0, Math.PI * 2);
      g.fill();
      // luz de cima em cada pedra
      g.fillStyle = "rgba(255,220,190,0.08)";
      g.beginPath(); g.ellipse(x + larg / 2 - 1, y + alt * 0.35, larg / 3, alt / 5, 0, 0, Math.PI * 2); g.fill();
      x += larg;
    }
    y += alt;
  }
  // meio-fio na beira
  g.fillStyle = "#4a3d40"; g.fillRect(0, 0, largura, 3);
  g.fillStyle = "rgba(255,230,210,0.15)"; g.fillRect(0, 0, largura, 1);
  // escurece embaixo
  var sombra = g.createLinearGradient(0, 0, 0, altura);
  sombra.addColorStop(0, "rgba(0,0,0,0)"); sombra.addColorStop(1, "rgba(0,0,0,0.45)");
  g.fillStyle = sombra; g.fillRect(0, 0, largura, altura);
  return f;
}

function cfMontarCenario() {
  CF.estrelas = [];
  for (var i = 0; i < 60; i++) {
    CF.estrelas.push({ x: Math.random() * CF.L, y: Math.random() * 130, r: Math.random() * 1.3 + 0.3, fase: Math.random() * 6 });
  }
  CF.casas = [];
  var x = 0;
  while (x < CF.L * 2) {
    var w = 70 + Math.random() * 60;
    var casa = {
      x: x, w: w, h: 55 + Math.random() * 35, igreja: Math.random() < 0.12,
      semente: Math.random(), cor: CF_PAREDES[Math.floor(Math.random() * CF_PAREDES.length)]
    };
    cfDesenharCasa(casa);
    CF.casas.push(casa);
    x += w + 4;
  }
  CF.serraLonge = cfDesenharSerra(["#2a1f36", "#2a1d2e"], [160, 128, 150, 118, 140, 112, 146, 124, 160], 0.21, 60);
  CF.serraPerto = cfDesenharSerra(["#21182a", "#1c1420"], [185, 150, 170, 140, 176, 152, 132, 168, 185], 0.64, 90);
  CF.rua = cfMontarRua();
}

function cfDesenharFaixa(ctx, folha, desloc) {
  // desenha uma camada que se repete na largura da tela
  var s = desloc % folha.w;
  for (var k = 0; k < 2; k++) ctx.drawImage(folha.canvas, k * folha.w - s, 0, folha.w, folha.h);
}

function cfDesenharCenario(ctx) {
  // céu
  var ceu = ctx.createLinearGradient(0, 0, 0, CF.CHAO);
  ceu.addColorStop(0, "#0f0b1a");
  ceu.addColorStop(0.6, "#261a30");
  ceu.addColorStop(1, "#43262f");
  ctx.fillStyle = ceu;
  ctx.fillRect(0, 0, CF.L, CF.A);
  CF.estrelas.forEach(function (e) {
    ctx.fillStyle = "rgba(255,250,242," + (0.5 + Math.sin(CF.quadro * 0.04 + e.fase) * 0.3) + ")";
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
  });
  // lua com halo e manchinhas
  var halo = ctx.createRadialGradient(600, 55, 18, 600, 55, 70);
  halo.addColorStop(0, "rgba(244,235,221,0.25)"); halo.addColorStop(1, "rgba(244,235,221,0)");
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(600, 55, 70, 0, Math.PI * 2); ctx.fill();
  var lua = ctx.createRadialGradient(594, 49, 4, 600, 55, 22);
  lua.addColorStop(0, "#fbf5ea"); lua.addColorStop(1, "#d9cdb8");
  ctx.fillStyle = lua;
  ctx.beginPath(); ctx.arc(600, 55, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(150,135,115,0.35)";
  [[592, 48, 5], [608, 60, 4], [604, 44, 2.5], [590, 62, 3]].forEach(function (c) {
    ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
  });

  // serra em duas camadas (a de longe anda mais devagar)
  cfDesenharFaixa(ctx, CF.serraLonge, CF.distancia * 0.05);
  cfDesenharFaixa(ctx, CF.serraPerto, CF.distancia * 0.12);
  // névoa leve no pé da serra
  var nevoa = ctx.createLinearGradient(0, 160, 0, CF.CHAO);
  nevoa.addColorStop(0, "rgba(90,60,80,0)"); nevoa.addColorStop(1, "rgba(90,60,80,0.25)");
  ctx.fillStyle = nevoa; ctx.fillRect(0, 160, CF.L, CF.CHAO - 160);

  // casario (anda na metade da velocidade)
  var ultima = CF.casas[CF.casas.length - 1];
  var total = ultima.x + ultima.w + 4;
  var c = (CF.distancia * 0.5) % total;
  CF.casas.forEach(function (casa) {
    for (var k = 0; k < 2; k++) {
      var x = casa.x - c + k * total;
      if (x > CF.L || x + casa.w < 0) continue;
      var f = casa.folha;
      ctx.drawImage(f.canvas, x - 6, CF.CHAO - f.h, f.w, f.h);
    }
  });

  // rua de pedra
  cfDesenharFaixa2(ctx, CF.rua, CF.distancia);
}

function cfDesenharFaixa2(ctx, folha, desloc) {
  var s = desloc % folha.w;
  for (var x = -s; x < CF.L; x += folha.w) ctx.drawImage(folha.canvas, x, CF.CHAO, folha.w, folha.h);
}

// ---------- o farricoco ----------
function cfDesenharFarricoco(ctx) {
  // piscando enquanto se recupera de uma batida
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
  // textura do manto: pregas, sombra do lado e barra
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 15, base - 8); ctx.lineTo(x + 15, base - 8);
  ctx.lineTo(x + 11, base - 34); ctx.lineTo(x + 12, base - 32); ctx.lineTo(x, base - 72);
  ctx.lineTo(x - 12, base - 32); ctx.lineTo(x - 11, base - 34);
  ctx.closePath(); ctx.clip();
  var dobra = ctx.createLinearGradient(x - 15, 0, x + 15, 0);
  dobra.addColorStop(0, "rgba(255,255,255,0.12)");
  dobra.addColorStop(0.45, "rgba(255,255,255,0)");
  dobra.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = dobra; ctx.fillRect(x - 16, base - 74, 32, 68);
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 1;
  [-7, 0, 7].forEach(function (d) {
    ctx.beginPath(); ctx.moveTo(x + d * 0.7, base - 33); ctx.quadraticCurveTo(x + d + passo * 0.3, base - 20, x + d * 1.2, base - 9); ctx.stroke();
  });
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(x - 16, base - 12, 32, 4); // barra
  ctx.fillStyle = "rgba(0,0,0,0.22)"; // abertura do rosto
  ctx.beginPath(); ctx.ellipse(x, base - 44, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // cordão na cintura
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 11, base - 30); ctx.quadraticCurveTo(x, base - 27, x + 11, base - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 3, base - 28); ctx.lineTo(x - 5, base - 18); ctx.stroke();

  // olhinhos
  ctx.fillStyle = "#fffaf2";
  ctx.beginPath(); ctx.ellipse(x - 4, base - 44, 2.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 4, base - 44, 2.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  // bracinho e tocha
  ctx.fillStyle = "#6b4a2b";
  ctx.fillRect(x + 20, base - 64, 4, 44);
  ctx.fillStyle = CF.corManto;
  ctx.fillRect(x + 8, base - 30, 14, 6);
  // veios da madeira e a ponta enrolada em pano
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(x + 22.5, base - 64, 1, 34);
  ctx.fillStyle = "#4a3324"; ctx.fillRect(x + 18.5, base - 66, 7, 6);
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(x + 18.5, base - 63, 7, 1);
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

// dificuldade da tocha: de 0 (começo, velocidade 4) a 1 (velocidade máxima, 11)
function cfDificuldade() { return Math.min(1, Math.max(0, (CF.velocidade - 4) / 7)); }
// depois da chegada (10.000 m) a procissão aperta o passo em etapas:
// 10.000–13.000 m vai de 11 a 12,2; 13.000–15.000 m vai a 13; depois de 15.000 m para de aumentar
function cfVelocidade(distancia) {
  var m = distancia / 10;
  if (m < 10000) return Math.min(11, 4 + distancia / 9000);
  if (m < 13000) return 11 + (m - 10000) / 3000 * 1.2;
  if (m < 15000) return 12.2 + (m - 13000) / 2000 * 0.8;
  return 13;
}
// dificuldade extra depois da chegada: de 0 (velocidade 11) a 1 (velocidade 13)
function cfDificuldadeExtra() { return Math.min(1, Math.max(0, (CF.velocidade - 11) / 2)); }
function cfChanceChaminha() { return 1 - 0.2 * cfDificuldade() - 0.05 * cfDificuldadeExtra(); }
function cfRecarga() { return 0.3 - 0.05 * cfDificuldade() - 0.02 * cfDificuldadeExtra(); }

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
  // quanto mais rápido, mais rara a chaminha (de sempre até 8 em cada 10)
  if (Math.random() > cfChanceChaminha()) return;
  var v = CF.velocidade, fim = x + tipo.w + v * noAr;
  // depois dos primeiros 40 m, algumas chaminhas ficam no ar:
  //  - "meio": pega com o pulo curto (o pulo curto sobe uns 80 px)
  //  - "alto": só com o pulo alto (sobe uns 160 px)
  // elas ficam longe do obstáculo de antes (dá pra aterrissar e pular de novo)
  // e o próximo obstáculo só aparece depois de você cair desse pulo
  var sorte = CF.distancia > 400 ? Math.random() : 0;
  if (sorte < 0.5) {
    CF.chaminhas.push({ x: fim + 30, y: CF.CHAO - 35, zona: cfFolga() });
  } else if (sorte < 0.82) {
    CF.chaminhas.push({ x: fim + v * 23 + 50, y: CF.CHAO - 95, zona: 100 + v * 26 });
  } else {
    CF.chaminhas.push({ x: fim + v * 26 + 50, y: CF.CHAO - 170, zona: 100 + v * 42 });
  }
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
  var qtd = Math.round(w * h / 45);
  for (var p = 0; p < qtd; p++) {
    var px = x + sorteio() * w, py = chao - sorteio() * h, r = 0.5 + sorteio() * 1.1;
    var claro = sorteio() < 0.45;
    ctx.fillStyle = claro ? "rgba(180,170,160,0.3)" : "rgba(20,16,14,0.4)";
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

// folhinhas em camadas (escuras embaixo, claras em cima) dentro da forma
function cfFolhagem(ctx, x, y, w, h, semente) {
  var sorte = cfSorteador(semente + 0.13);
  var cores = ["#24461f", "#2f5a29", "#3d6f34", "#4f8a45", "#6fae5c"];
  var qtd = Math.round(w * h / 18);
  for (var k = 0; k < qtd; k++) {
    var py = sorte(), px = sorte();
    // quanto mais alto e mais à esquerda, mais claro (luz do lampião)
    var nivel = Math.min(4, Math.max(0, Math.floor((1 - py) * 3 + (1 - px) * 1.5 + sorte() * 1.2)));
    ctx.fillStyle = cores[nivel];
    ctx.beginPath();
    ctx.ellipse(x + px * w, y + py * h, 2 + sorte() * 2.2, 1.4 + sorte() * 1.4, sorte() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  // sombra do lado direito
  var lado = ctx.createLinearGradient(x, 0, x + w, 0);
  lado.addColorStop(0, "rgba(0,0,0,0)"); lado.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = lado; ctx.fillRect(x, y, w, h);
}

function cfArbustoAlto(ctx, o) {
  var meio = o.x + o.w / 2, chao = CF.CHAO, w = o.w, h = o.h;
  // tronquinho com casca
  ctx.fillStyle = "#5a3d24";
  ctx.fillRect(meio - 3, chao - 12, 6, 12);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(meio + 0.5, chao - 12, 2.5, 12);
  // copa comprida, pontuda em cima
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(meio, chao - h);
  ctx.bezierCurveTo(meio + w * 0.55, chao - h * 0.7, meio + w * 0.55, chao - h * 0.2, meio, chao - 8);
  ctx.bezierCurveTo(meio - w * 0.55, chao - h * 0.2, meio - w * 0.55, chao - h * 0.7, meio, chao - h);
  ctx.fillStyle = "#2f5a29"; ctx.fill();
  ctx.clip();
  cfFolhagem(ctx, meio - w * 0.5, chao - h, w, h, o.semente);
  ctx.restore();
}

function cfArbusto(ctx, o) {
  var x = o.x, w = o.w, h = o.h, chao = CF.CHAO;
  var bolas = [
    [x + w * 0.22, chao - h * 0.35, w * 0.24],
    [x + w * 0.78, chao - h * 0.35, w * 0.24],
    [x + w * 0.5, chao - h * 0.6, w * 0.3],
    [x + w * 0.5, chao - h * 0.3, w * 0.28]
  ];
  ctx.save();
  ctx.beginPath();
  bolas.forEach(function (b) { ctx.moveTo(b[0] + b[2], b[1]); ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2); });
  ctx.fillStyle = "#2f5a29"; ctx.fill();
  ctx.clip();
  cfFolhagem(ctx, x - 2, chao - h - 4, w + 4, h + 4, o.semente);
  // florzinhas de ipê em alguns
  if (o.semente > 0.5) {
    [[0.3, 0.45], [0.6, 0.62], [0.78, 0.3], [0.45, 0.25]].forEach(function (f) {
      ctx.fillStyle = "#f2c230";
      ctx.beginPath(); ctx.arc(x + w * f[0], chao - h * f[1], 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8a5a12";
      ctx.beginPath(); ctx.arc(x + w * f[0], chao - h * f[1], 0.7, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.restore();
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
  // o próximo obstáculo (até 48 px de largura) não pode cair na "zona livre" de nenhuma chaminha
  var x = CF.L + 20;
  return CF.chaminhas.every(function (c) {
    var zona = c.zona || cfFolga();
    return x > c.x + zona || x + 60 < c.x - zona;
  });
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
  ctx.fillText("Recorde " + CF.recorde + " m", CF.L - 20, 50);
  ctx.textAlign = "left";
  // medidor da tocha
  ctx.fillStyle = "#c9a77f";
  ctx.fillText("Tocha", 20, 30);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fillRect(66, 20, 120, 10);
  ctx.fillStyle = CF.chama > 0.3 ? "#f2a33a" : "#e0563a";
  ctx.fillRect(66, 20, 120 * CF.chama, 10);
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
    CF.velocidade = cfVelocidade(CF.distancia);
    CF.distancia += CF.velocidade;

    // pulo (segurar deixa a gravidade mais leve na subida = pulo mais alto)
    var gravidade = CF.segurando && CF.vy > 0 ? 0.45 : 0.9;
    CF.vy -= gravidade;
    CF.y += CF.vy;
    if (CF.y <= 0) { CF.y = 0; CF.vy = 0; CF.noChao = true; }

    // a tocha vai apagando aos poucos, e mais rápido quanto mais rápido se corre
    // (ajustado para os 10.000 m da Chama do Fogaréu serem difíceis, mas possíveis)
    CF.chama = Math.max(0, CF.chama - 0.0013 - CF.velocidade * 0.00008);

    // obstáculos
    CF.proxObstaculo -= 1;
    // reta final: perto dos 10.000 m param os obstáculos e aparece o pórtico da chegada.
    // passar por ele é festa, mas a corrida continua (dá pra seguir somando metros)
    var retaFinal = !CF.passouChegada && CF.distancia >= CF_CHEGADA_M * 10 - (CF.L - 90) - 300;
    if (!CF.chegada && !CF.passouChegada && CF.distancia >= CF_CHEGADA_M * 10 - (CF.L + 20 - 110)) {
      CF.chegada = { x: CF.L + 20 };
    }
    if (CF.chegada) {
      CF.chegada.x -= CF.velocidade;
      if (!CF.passouChegada && CF.chegada.x <= 110) {
        CF.passouChegada = true;
        CF.medalha = "ouro";
        cfMetas().forEach(function (t) { if (t.meta <= CF_CHEGADA_M && CF.metasAvisadas.indexOf(t.id) === -1) CF.metasAvisadas.push(t.id); });
        CF.aviso = { texto: "Fim da procissão!", sub: CF_CHEGADA_M.toLocaleString("pt-BR") + " m", ate: CF.quadro + 210, dur: 210, nivel: "ouro", festa: true };
        if (typeof Efeito !== "undefined") Efeito.final();
      }
      if (CF.chegada.x < -120) CF.chegada = null;
    }
    if (!retaFinal && CF.proxObstaculo <= 0 && cfLivreDeChaminha()) {
      cfNovoObstaculo();
      CF.proxObstaculo = 65 + Math.random() * 70 - CF.velocidade * 2;
    }
    CF.obstaculos.forEach(function (o) { o.x -= CF.velocidade; });
    CF.obstaculos = CF.obstaculos.filter(function (o) { return o.x + o.w > -10; });

    // chaminhas: vêm junto com cada obstáculo (ver cfNovoObstaculo)
    CF.chaminhas.forEach(function (c) { c.x -= CF.velocidade; });

    // batidas (caixinha um pouco menor que o desenho, pra ser justo)
    var px = 110, pyBase = CF.CHAO - CF.y;
    // bateu em qualquer obstáculo, acabou a corrida
    var tropecou = CF.obstaculos.some(function (o) {
      return px + 10 > o.x + 4 && px - 10 < o.x + o.w - 4 && pyBase > CF.CHAO - o.h + 4;
    });
    if (tropecou) { cfFim("Ops! Tropeçou!"); return; }
    CF.chaminhas = CF.chaminhas.filter(function (c) {
      var dx = c.x - (px + 10), dy = c.y - (pyBase - 45);
      if (dx * dx + dy * dy < 34 * 34) { CF.chama = Math.min(1, CF.chama + cfRecarga()); if (typeof Efeito !== "undefined") Efeito.chaminha(); return false; }
      return c.x > -20;
    });
    // tocha quase apagando: tique de aviso
    if (CF.chama > 0 && CF.chama < 0.2 && CF.quadro % 30 === 0 && typeof Efeito !== "undefined") Efeito.tique(CF.chama < 0.1);
    cfConferirMeta();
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
  if (CF.chegada) cfDesenharChegada(ctx, CF.chegada.x, false);
  cfDesenharFarricoco(ctx);
  if (CF.chegada) cfDesenharChegada(ctx, CF.chegada.x, true);
  cfDesenharPlacar(ctx);
  cfDesenharAviso(ctx);
  if (CF.estado === "parado") cfDesenharMensagem(ctx, "Corrida do Fogaréu", "Toque na tela ou aperte espaço para começar");
  if (CF.estado === "fim") cfDesenharMensagem(ctx, CF.motivo, "Toque na tela ou aperte espaço para correr de novo", Math.floor(CF.distancia / 10) + " m");
}

// pórtico da chegada: dois pilares de pedra com tochas acesas e uma faixa terracota "CHEGADA"
// (frente = false desenha o pilar de trás e a faixa; frente = true, o pilar da frente por cima do farricoco)
function cfDesenharChegada(ctx, x, frente) {
  var chao = CF.CHAO, alto = 150, larg = 16;
  var pilar = function (px) {
    var g = ctx.createLinearGradient(px, 0, px + larg, 0);
    g.addColorStop(0, "#8c7a66"); g.addColorStop(1, "#5e5044");
    ctx.fillStyle = g;
    ctx.fillRect(px, chao - alto, larg, alto);
    ctx.fillStyle = "#3e342c";
    ctx.fillRect(px - 3, chao - 8, larg + 6, 8);          // base
    ctx.fillRect(px - 3, chao - alto - 6, larg + 6, 6);   // capitel
    // tocha no alto do pilar
    var t = 0.85 + Math.sin(CF.quadro * 0.3 + px) * 0.15;
    var luz = ctx.createRadialGradient(px + larg / 2, chao - alto - 18, 2, px + larg / 2, chao - alto - 18, 46);
    luz.addColorStop(0, "rgba(255,179,71,0.55)"); luz.addColorStop(1, "rgba(255,179,71,0)");
    ctx.fillStyle = luz;
    ctx.beginPath(); ctx.arc(px + larg / 2, chao - alto - 18, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2a33a";
    ctx.beginPath(); ctx.ellipse(px + larg / 2, chao - alto - 16, 5 * t, 11 * t, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff0b8";
    ctx.beginPath(); ctx.ellipse(px + larg / 2, chao - alto - 13, 2.4 * t, 5 * t, 0, 0, Math.PI * 2); ctx.fill();
  };
  var esq = x - 58, dir = x + 42, meio = (esq + larg + dir) / 2;
  if (!frente) {
    pilar(dir);
    // faixa entre os pilares, com pontas em V
    var fy = chao - alto + 8, fh = 30;
    ctx.fillStyle = "#86351f";
    ctx.beginPath(); ctx.moveTo(esq - 14, fy + 4); ctx.lineTo(esq + 6, fy + 4); ctx.lineTo(esq + 6, fy + fh + 4); ctx.lineTo(esq - 14, fy + fh + 4); ctx.lineTo(esq - 7, fy + fh / 2 + 4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dir + larg + 14, fy + 4); ctx.lineTo(dir + larg - 6, fy + 4); ctx.lineTo(dir + larg - 6, fy + fh + 4); ctx.lineTo(dir + larg + 14, fy + fh + 4); ctx.lineTo(dir + larg + 7, fy + fh / 2 + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a8452b";
    ctx.beginPath();
    ctx.moveTo(esq, fy); ctx.quadraticCurveTo(meio, fy + 8, dir + larg, fy);
    ctx.lineTo(dir + larg, fy + fh); ctx.quadraticCurveTo(meio, fy + fh + 8, esq, fy + fh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f4ebdd";
    ctx.font = "900 15px Nunito, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHEGADA", meio, fy + 23);
    ctx.textAlign = "left";
    // risco da linha no chão
    ctx.fillStyle = "rgba(244,235,221,0.55)";
    for (var k = 0; k < 6; k++) ctx.fillRect(x - 6, chao + 2 + k * 8, 4, 5);
  } else {
    pilar(esq);
  }
}

function cfMostrarRecorde() {
  var caixa = pegar("cf-recorde");
  if (caixa) caixa.textContent = CF.recorde > 0 ? CF.recorde + " m" : "Ainda sem recorde";
}

// metas da corrida = os títulos do Fogaréu (bronze, prata e ouro), em metros
function cfMetas() {
  if (typeof TITULOS === "undefined") return [];
  return TITULOS.filter(function (t) { return t.meta; });
}

// durante a corrida: a cada marca (200, 800, 2.000 m) aparece a medalha no alto
// da tela, pra pessoa ter noção de até onde chegou
var CF_MEDALHA = { bronze: "bronze", prata: "prata", ouro: "ouro" };
var CF_COR_MEDALHA = { bronze: ["#d9895a", "#8a4a22"], prata: ["#dfe3e6", "#8a9298"], ouro: ["#f6d04a", "#b8801a"] };

function cfConferirMeta() {
  var metros = Math.floor(CF.distancia / 10);
  cfMetas().forEach(function (t) {
    if (metros >= t.meta && CF.metasAvisadas.indexOf(t.id) === -1) {
      CF.metasAvisadas.push(t.id);
      CF.medalha = t.nivel;
      CF.aviso = { texto: "Medalha de " + CF_MEDALHA[t.nivel], sub: t.meta.toLocaleString("pt-BR") + " m", ate: CF.quadro + 150, nivel: t.nivel };
      if (typeof Efeito !== "undefined") Efeito.final();
    }
  });
}

// medalha no estilo da medalha de vitória do site: fitinha em V, disco com degradê, aro e brilho
var CF_TONS_MEDALHA = {
  bronze: { claro: "#f0b07f", meio: "#c97a45", escuro: "#7e4420", fita: "#a8452b" },
  prata:  { claro: "#ffffff", meio: "#c9d0d6", escuro: "#7b858d", fita: "#3f5e3a" },
  ouro:   { claro: "#fde08a", meio: "#f2c230", escuro: "#b07c0c", fita: "#a8452b" }
};
function cfDesenharMedalha(ctx, x, y, r, nivel) {
  var t = CF_TONS_MEDALHA[nivel] || CF_TONS_MEDALHA.ouro;
  ctx.save();
  // fitinhas saindo de cima, com o corte em V na ponta
  var fita = function (lado) {
    ctx.fillStyle = t.fita;
    ctx.beginPath();
    ctx.moveTo(x + lado * r * 0.15, y - r * 0.5);
    ctx.lineTo(x + lado * r * 0.95, y - r * 0.5);
    ctx.lineTo(x + lado * r * 0.75, y - r * 1.9);
    ctx.lineTo(x + lado * r * 0.45, y - r * 1.65);
    ctx.lineTo(x + lado * r * 0.15, y - r * 1.9);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.moveTo(x + lado * r * 0.15, y - r * 0.5); ctx.lineTo(x + lado * r * 0.35, y - r * 0.5);
    ctx.lineTo(x + lado * r * 0.25, y - r * 1.8); ctx.lineTo(x + lado * r * 0.15, y - r * 1.9);
    ctx.closePath(); ctx.fill();
  };
  fita(-1); fita(1);
  // sombra embaixo e disco com degradê
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath(); ctx.arc(x, y + r * 0.1, r, 0, Math.PI * 2); ctx.fill();
  var g = ctx.createLinearGradient(x - r, y - r, x + r * 0.6, y + r);
  g.addColorStop(0, t.claro); g.addColorStop(0.55, t.meio); g.addColorStop(1, t.escuro);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // aro de dentro
  ctx.strokeStyle = t.escuro; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(1, r * 0.09);
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  // estrelinha no meio
  ctx.fillStyle = t.claro;
  ctx.beginPath();
  for (var i = 0; i < 10; i++) {
    var raio = i % 2 === 0 ? r * 0.42 : r * 0.18, ang = -Math.PI / 2 + i * Math.PI / 5;
    ctx.lineTo(x + Math.cos(ang) * raio, y + Math.sin(ang) * raio);
  }
  ctx.closePath(); ctx.fill();
  // reflexo no canto
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = Math.max(1, r * 0.12); ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y, r * 0.86, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
  ctx.restore();
}

function cfDesenharAviso(ctx) {
  // medalha pequena ao lado da distância, enquanto corre
  if (CF.medalha && CF.estado === "correndo") cfDesenharMedalha(ctx, CF.L - 130, 25, 8, CF.medalha);
  if (!CF.aviso || CF.quadro > CF.aviso.ate) return;
  var falta = CF.aviso.ate - CF.quadro;
  var dur = CF.aviso.dur || 150;
  var alfa = Math.max(0, Math.min(1, falta / 30, (dur - falta) / 15 + 0.2));
  ctx.save();
  ctx.globalAlpha = alfa;
  if (CF.aviso.festa) {
    for (var i = 0; i < 24; i++) {
      var bx = (i * 97 + CF.quadro * 2) % CF.L, by = CF.A - ((i * 53 + CF.quadro * 2.6) % CF.A);
      ctx.fillStyle = i % 3 ? "rgba(255,179,71,0.8)" : "rgba(244,235,221,0.8)";
      ctx.beginPath(); ctx.arc(bx, by, 1.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  }
  // a caixa cresce conforme o texto, pra frase nunca sair do contorno
  var linha2 = CF.aviso.festa ? "Você chegou! Continue correndo" : "Você passou de " + CF.aviso.sub;
  ctx.font = "900 18px Nunito, Arial, sans-serif";
  var l1 = ctx.measureText(CF.aviso.texto).width;
  ctx.font = "700 13px Nunito, Arial, sans-serif";
  var l2 = ctx.measureText(linha2).width;
  var largura = Math.max(240, 74 + Math.max(l1, l2) + 22), esq = CF.L / 2 - largura / 2;
  ctx.fillStyle = "rgba(20,15,25,0.72)";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(esq, 56, largura, 60, 16); else ctx.rect(esq, 56, largura, 60);
  ctx.fill();
  cfDesenharMedalha(ctx, esq + 36, 92, 14, CF.aviso.nivel);
  ctx.textAlign = "left";
  ctx.fillStyle = CF_TONS_MEDALHA[CF.aviso.nivel].claro;
  ctx.font = "900 18px Nunito, Arial, sans-serif";
  ctx.fillText(CF.aviso.texto, esq + 64, 84);
  ctx.fillStyle = "#f4ebdd";
  ctx.font = "700 13px Nunito, Arial, sans-serif";
  ctx.fillText(linha2, esq + 64, 104);
  ctx.restore();
}

function cfFim(motivo, venceu) {
  if (CF.estado !== "correndo") return;
  CF.estado = "fim";
  CF.motivo = motivo;
  CF.venceu = !!venceu;
  if (typeof Efeito !== "undefined" && motivo !== "Pausa!") { if (venceu) Efeito.final(); else Efeito.tropeco(); }
  var metros = Math.floor(CF.distancia / 10);
  if (metros > CF.recorde) {
    CF.recorde = metros;
    try { localStorage.setItem("geoias-recorde-fogareu", metros); } catch (e) {}
  }
  cfMostrarRecorde();
  if (typeof conferirTitulosNovos !== "undefined" && motivo !== "Pausa!") conferirTitulosNovos();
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
  CF.ultimoTempo = 0; CF.sobra = 0;
  CF.obstaculos = []; CF.chaminhas = [];
  CF.proxObstaculo = 90; CF.proxChaminha = 100;
  CF.metasAvisadas = []; CF.aviso = null; CF.medalha = null;
  CF.chegada = null; CF.venceu = false; CF.passouChegada = false;
  CF.corManto = CF_CORES_MANTO[Math.floor(Math.random() * CF_CORES_MANTO.length)];
  cancelAnimationFrame(CF.animacao);
  CF.animacao = requestAnimationFrame(cfPasso);
}

function cfPular() {
  if (CF.estado !== "correndo") { cfComecar(); return; }
  if (CF.noChao) { CF.vy = 12; CF.noChao = false; if (typeof Efeito !== "undefined") Efeito.pulo(); }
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
  cfRecalcularRecorde();
}

// uma vez só: o recorde antigo era da versão com 3 vidas (bem mais fácil).
// Recalcula só com as corridas da versão atual.
function cfRecalcularRecorde() {
  try { if (localStorage.getItem("geoias-recorde-fogareu-v") === "2") return; } catch (e) { return; }
  if (!usuarioAtual || typeof INICIO_FOGAREU_SEM_VIDAS === "undefined") return;
  Servidor.resultadosDe(usuarioAtual.uid).then(function (lista) {
    var melhor = 0;
    lista.forEach(function (r) {
      if (r.modo === "fogareu" && r.data >= INICIO_FOGAREU_SEM_VIDAS) melhor = Math.max(melhor, r.pontos);
    });
    CF.recorde = melhor;
    try {
      localStorage.setItem("geoias-recorde-fogareu", melhor);
      localStorage.setItem("geoias-recorde-fogareu-v", "2");
    } catch (e) {}
    cfMostrarRecorde();
    if (CF.estado !== "correndo") cfDesenhar();
  }).catch(function () {});
}

// ---------- controles ----------
var cfTela = cfCanvas();
cfTela.addEventListener("pointerdown", function (e) { e.preventDefault(); CF.segurando = true; cfPular(); });
window.addEventListener("pointerup", function () { CF.segurando = false; });
// no iPhone, segurar o dedo na tela não abre seleção nem lupa
cfTela.addEventListener("touchstart", function (e) { e.preventDefault(); }, { passive: false });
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
