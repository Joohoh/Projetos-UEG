// ============================================
// QUEBRA-CABEÇA DE QUADROS (peças de encaixe: fácil 4×4, médio 6×6, difícil 8×8)
//
// Os quadros são fotos livres da cidade (Wikimedia Commons) transformadas
// em arte por código, com efeitos inspirados em técnicas ligadas à Cidade
// de Goiás. Se a foto não carregar, usa o desenho de reserva (img/quadros/).
// As peças têm encaixes de verdade: arraste cada uma até o lugar dela no
// tabuleiro. Perto do lugar certo ela "gruda" e fica travada.
// ============================================

var QUADROS = [
  // ordem pensada pra não deixar a mesma técnica nem o mesmo tipo de quadro lado a lado
  {
    foto: "img/fotos/chafariz-farricocos.jpg", // foto local (não é do Commons)
    recorte: [0.4, 0.5, 1], // pega o chafariz e os farricocos da frente
    credito: "Foto original: Turismo da Cidade de Goiás, cedida ao Geoiás",
    reserva: "img/quadros/areias-chafariz.svg",
    efeito: "areias",
    nome: "Chafariz de Cauda",
    tecnica: "Areias da Serra Dourada",
    texto: "Os farricocos do Fogaréu diante do Chafariz de Cauda. Este quadro imita a pintura com areias coloridas da Serra Dourada, uma tradição da Cidade de Goiás que ficou famosa com a artista Goiandira do Couto. As cores vêm da própria terra da serra, em tons de ocre, vermelho e bege."
  },
  {
    foto: "Igreja Nossa Senhora do Rosário de Goias velho.jpg",
    credito: "Foto original: Matthenri, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/xilo-rosario.svg",
    efeito: "xilogravura",
    nome: "Igreja do Rosário",
    tecnica: "Xilogravura",
    texto: "Na xilogravura, o desenho é entalhado num bloco de madeira e depois carimbado no papel. Por isso o preto e branco forte e os riscos de goiva. Na cidade, o vilaboense Octo Marques foi escritor, desenhista e gravador."
  },
  {
    foto: "Busto Cora Coralina (Cidade de Goiás, Brasil) .jpg",
    cortarDoAlto: 0.04, // foto em pé: o recorte começa no alto (pega a cabeça)
    credito: "Foto original: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/azulejo-boamorte.svg",
    efeito: "azulejo",
    nome: "Busto de Cora Coralina",
    tecnica: "Escultura recriada em painel de azulejo",
    texto: "Homenagem à poeta Anna Lins dos Guimarães Peixoto Bretas, a Cora Coralina, que nasceu na Cidade de Goiás em 1889 e viveu os últimos anos na casa velha da ponte, à beira do Rio Vermelho."
  },
  {
    foto: "Vila Boa de Goiás 1782 Luís da Cunha Meneses GO 01b.jpg",
    credito: "Planta de Vila Boa (1782), de Luís da Cunha Meneses, cópia de Manoel Ribeiro Guimarães. Domínio público, via Wikimedia Commons",
    reserva: "img/quadros/areias-chafariz.svg",
    efeito: "original",
    nome: "Planta de Vila Boa, 1782",
    tecnica: "Desenho original do século XVIII",
    texto: "Planta da capital da Capitania de Goiás levantada em 1782 a mando do governador Luís da Cunha Meneses e copiada à mão pelo soldado dragão Manoel Ribeiro Guimarães. Segundo a própria planta, Vila Boa tinha então 554 casas e cerca de 3.000 moradores. Embaixo aparecem o Palácio e os uniformes dos soldados."
  },
  {
    foto: "SMiguel1.jpg",
    credito: "Foto original: Meiaponte, CC BY-SA 3.0, via Wikimedia Commons",
    reserva: "img/quadros/naif-casario.svg",
    efeito: "naif",
    nome: "São Miguel Arcanjo, de Veiga Valle",
    tecnica: "Escultura recriada em pintura naïf",
    texto: "Escultura de madeira de José Joaquim da Veiga Valle (1806-1874), o maior escultor goiano do século XIX, chamado de \"Aleijadinho goiano\". Ele nasceu em Pirenópolis, onde está esta imagem, e viveu na Cidade de Goiás a partir de 1841. A maior coleção das obras dele fica no Museu de Arte Sacra da Boa Morte."
  },
  {
    foto: "Cruz do Anhanguera (Cidade de Goiás, Brasil) .jpg",
    cortarDoAlto: 0.02, // foto em pé: o recorte quadrado começa perto do alto (pega a cruz)
    credito: "Foto original: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/xilo-rosario.svg",
    efeito: "xilogravura",
    nome: "Cruz do Anhanguera",
    tecnica: "Monumento recriado em xilogravura",
    texto: "A cruz de madeira atribuída à bandeira do Anhanguera ficou quase dois séculos em Catalão, foi trazida de trem em 1916 e ganhou este monumento em 1918, em frente à Ponte da Lapa."
  },
  {
    foto: "Boa morte de Goiás.jpg",
    credito: "Foto original: Fernando Stankuns, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/azulejo-boamorte.svg",
    efeito: "azulejo",
    nome: "Igreja da Boa Morte",
    tecnica: "Painel de azulejo",
    texto: "Os painéis de azulejo azul e branco vêm da tradição portuguesa, que chegou ao Brasil colonial. Aqui, a Igreja da Boa Morte, de 1779, aparece como num painel."
  },
  {
    foto: "Paredões da Serra Dourada.JPG",
    credito: "Foto original: Carla de Deus, CC BY-SA 3.0, via Wikimedia Commons",
    reserva: "img/quadros/areias-chafariz.svg",
    efeito: "areias",
    nome: "Serra Dourada",
    tecnica: "Paisagem recriada em areias da própria serra",
    texto: "A serra cerca a Cidade de Goiás como uma muralha natural e fica dourada com o pôr do sol. Suas areias coloridas viraram técnica de pintura na cidade. Desde 2003 ela é protegida pelo Parque Estadual da Serra Dourada, de uns 30 mil hectares."
  },
  {
    foto: "Busto de Agenor Alves de Castro (Mercado Municipal, Cidade de Goiás, Brasil).jpg",
    recorte: [0.57, 0.42, 0.62], // centro do busto (x, y) e tamanho do recorte, em frações da foto
    credito: "Foto original: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/naif-casario.svg",
    efeito: "naif",
    nome: "Busto de Agenor Alves de Castro",
    tecnica: "Escultura recriada em pintura naïf",
    texto: "Busto em homenagem a Agenor Alves de Castro, no Mercado Municipal, em frente às galerias de arcos que foram restauradas entre 2014 e 2016."
  },
  {
    foto: "img/fotos/fonte-da-carioca.jpg", // foto local (não é do Commons)
    credito: "Foto original: Turismo da Cidade de Goiás, cedida ao Geoiás",
    reserva: "img/quadros/azulejo-boamorte.svg",
    efeito: "azulejo",
    nome: "Fonte da Carioca",
    tecnica: "Painel de azulejo",
    texto: "Construída em 1772, a Fonte da Carioca foi a primeira fonte pública de Vila Boa: era ali que os vilaboenses pegavam água. Em 1778 o Chafariz de Cauda veio dividir com ela o abastecimento. Hoje fica no Parque da Carioca."
  },
  {
    foto: "Busto de Epitacio Pessoa (Cidade de Goiás, Brasil) .jpg",
    cortarDoAlto: 0, // foto em pé: o recorte quadrado começa no alto (pega a cabeça)
    credito: "Foto original: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/xilo-rosario.svg",
    efeito: "xilogravura",
    nome: "Busto de Epitácio Pessoa",
    tecnica: "Escultura recriada em xilogravura",
    texto: "Busto em homenagem a Epitácio Pessoa, presidente do Brasil de 1919 a 1922. Fica na Rua Coronel Joaquim Cunha Bastos, no centro histórico da Cidade de Goiás."
  },
  {
    foto: "Cidade de Goyaz, früher Villa Boa, Hauptstadt der gleichnahmigen Capitanie, da Coleção Brasiliana Iconográfica.jpg",
    recorte: [0.5, 0.555, 0.4], // só o desenho, sem a margem branca do papel
    credito: "Gravura \"Cidade de Goyaz, früher Villa Boa\", autor desconhecido, Coleção Brasiliana Iconográfica. Domínio público, via Wikimedia Commons",
    reserva: "img/quadros/naif-casario.svg",
    efeito: "original",
    nome: "Cidade de Goyaz, antiga Villa Boa",
    tecnica: "Gravura original do século XIX",
    texto: "Gravura feita por viajantes estrangeiros, com legenda em alemão: \"Cidade de Goyaz, antiga Villa Boa, capital da capitania de mesmo nome\". Mostra a serra ao fundo, palmeiras e um carro de boi chegando à cidade. Faz parte da coleção Brasiliana Iconográfica."
  }
];

// ---------- Os efeitos: transformam a foto em arte, pixel a pixel ----------
var QC_TAMANHO = 600;

function hexParaRgb(hex) {
  var n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// brilho de um pixel, de 0 (preto) a 1 (branco)
function brilho(d, i) {
  return (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
}

// força das bordas (filtro de Sobel simplificado), para os contornos
function bordas(d, largura, altura) {
  var b = new Float32Array(largura * altura);
  for (var y = 1; y < altura - 1; y++) {
    for (var x = 1; x < largura - 1; x++) {
      var i = (y * largura + x) * 4;
      var gx = brilho(d, i + 4) - brilho(d, i - 4);
      var gy = brilho(d, i + largura * 4) - brilho(d, i - largura * 4);
      b[y * largura + x] = Math.sqrt(gx * gx + gy * gy);
    }
  }
  return b;
}

var EFEITOS = {
  // obras antigas que já são arte (domínio público): ficam como foram feitas
  original: function () {},
  // tons de terra da Serra Dourada + grãos de areia
  areias: function (d, L, A) {
    var tons = ["#3e2112", "#6e3b1f", "#9c5a2c", "#c98f52", "#e6b872", "#f1d9a6"].map(hexParaRgb);
    for (var i = 0; i < d.length; i += 4) {
      var v = brilho(d, i) + (Math.random() - 0.5) * 0.12; // o ruído faz o "grão"
      var t = tons[Math.max(0, Math.min(tons.length - 1, Math.floor(v * tons.length)))];
      d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2];
    }
  },
  // preto e branco com riscos horizontais de goiva e contornos
  xilogravura: function (d, L, A) {
    var b = bordas(d, L, A);
    for (var y = 0; y < A; y++) {
      for (var x = 0; x < L; x++) {
        var i = (y * L + x) * 4;
        var v = brilho(d, i);
        var risco = Math.sin(y * 0.9 + Math.sin(x * 0.03) * 2); // linhas onduladas
        var tinta = v < 0.28 || (v < 0.55 && risco > 0.2) || (v < 0.75 && risco > 0.85) || b[y * L + x] > 0.18;
        var c = tinta ? [29, 23, 18] : [244, 236, 220];
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
      }
    }
  },
  // cores fortes e chapadas, com contorno escuro
  naif: function (d, L, A) {
    var b = bordas(d, L, A);
    for (var p = 0; p < L * A; p++) {
      var i = p * 4;
      var r = d[i], g = d[i + 1], bl = d[i + 2];
      var m = (r + g + bl) / 3;
      // mais saturação: afasta cada cor da média
      r = m + (r - m) * 1.8; g = m + (g - m) * 1.8; bl = m + (bl - m) * 1.8;
      // poucas cores: arredonda cada canal em 5 níveis
      var q = function (c) { return Math.max(0, Math.min(255, Math.round(c / 64) * 64)); };
      if (b[p] > 0.2) { r = 58; g = 42; bl = 28; } else { r = q(r); g = q(g); bl = q(bl); }
      d[i] = r; d[i + 1] = g; d[i + 2] = bl;
    }
  },
  // azul cobalto sobre branco, em 4 tons, com a grade dos azulejos
  azulejo: function (d, L, A) {
    var tons = ["#173a6b", "#24508f", "#7fa3d1", "#f7f4ec"].map(hexParaRgb);
    var lado = L / 5; // 5 x 5 azulejos (antes eram 10 x 10, difícil demais)
    for (var y = 0; y < A; y++) {
      for (var x = 0; x < L; x++) {
        var i = (y * L + x) * 4;
        var t = tons[Math.min(3, Math.floor(brilho(d, i) * 4.2))];
        if (x % lado < 1.5 || y % lado < 1.5) t = [217, 211, 196]; // rejunte
        d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2];
      }
    }
  }
};

// carrega uma foto guardada no próprio projeto
function carregarFotoLocal(caminho) {
  return new Promise(function (resolve, rejeita) {
    var img = new Image();
    img.onload = function () { resolve(img); };
    img.onerror = rejeita;
    img.src = caminho;
  });
}

// gera (uma vez só) a arte do quadro a partir da foto; se falhar, usa o desenho
function arteDoQuadro(quadro) {
  if (quadro.arte) return Promise.resolve(quadro.arte);
  // foto guardada no projeto (img/...) ou foto do Wikimedia Commons
  var carregar = quadro.foto.indexOf("img/") === 0 ? carregarFotoLocal(quadro.foto) : carregarFotoLivre(quadro.foto, 1200);
  return carregar
    .then(function (img) {
      var c = document.createElement("canvas");
      c.width = QC_TAMANHO;
      c.height = QC_TAMANHO;
      var ctx = c.getContext("2d");
      // recorta o centro da foto num quadrado
      var lado = Math.min(img.naturalWidth, img.naturalHeight);
      // recorte: [centro x, centro y, lado] em frações da foto, pra fechar numa escultura
      if (quadro.recorte) {
        lado = lado * quadro.recorte[2];
        var cx = img.naturalWidth * quadro.recorte[0], cy = img.naturalHeight * quadro.recorte[1];
        var rx = Math.max(0, Math.min(img.naturalWidth - lado, cx - lado / 2));
        var ry = Math.max(0, Math.min(img.naturalHeight - lado, cy - lado / 2));
        ctx.drawImage(img, rx, ry, lado, lado, 0, 0, QC_TAMANHO, QC_TAMANHO);
      } else {
      var topo = quadro.cortarDoAlto !== undefined
        ? img.naturalHeight * quadro.cortarDoAlto
        : (img.naturalHeight - lado) / 2;
      var esquerda = quadro.cortarDaEsquerda !== undefined
        ? img.naturalWidth * quadro.cortarDaEsquerda
        : (img.naturalWidth - lado) / 2;
      ctx.drawImage(img, esquerda, topo, lado, lado, 0, 0, QC_TAMANHO, QC_TAMANHO);
      }
      var dados = ctx.getImageData(0, 0, QC_TAMANHO, QC_TAMANHO);
      EFEITOS[quadro.efeito](dados.data, QC_TAMANHO, QC_TAMANHO);
      ctx.putImageData(dados, 0, 0);
      quadro.arte = c.toDataURL("image/jpeg", 0.9);
      return quadro.arte;
    })
    .catch(function () {
      quadro.arte = quadro.reserva; // sem internet ou foto indisponível
      quadro.credito = "";
      return quadro.arte;
    });
}

var QC_LADO = 4;           // 4 x 4 = 16 peças (fácil); médio 6 x 6 = 36; difícil 8 x 8 = 64
var qcQuadro = null;
var qcImagem = null;       // a arte carregada, pra recortar as peças
var qcPecas = [];          // { el, linha, coluna, x, y, certa } (x e y em "casas")
var qcEncaixes = null;     // formato dos lados de cada peça
var qcInicio = 0;
var qcRelogio = null;
var qcArrastando = null;
var qcEspiadas = 0;        // cada espiada tira 0,25 do bônus de tempo

// ---------- tempos salvos ----------
// guarda o melhor tempo (em segundos) de cada quadro em cada nível:
// { "Chafariz de Cauda|4": 83, ... }. O total é sempre calculado sobre a
// lista QUADROS de agora, então quando entrar quadro novo o total espera
// a pessoa montar ele também.
function temposQC() {
  try { return JSON.parse(localStorage.getItem("geoias-qc-tempos")) || {}; } catch (e) { return {}; }
}

function salvarTempoQC(quadro, segundos) {
  var tempos = temposQC();
  var chaveQC = quadro.nome + "|" + QC_LADO;
  if (!tempos[chaveQC] || segundos < tempos[chaveQC]) tempos[chaveQC] = segundos;
  try { localStorage.setItem("geoias-qc-tempos", JSON.stringify(tempos)); } catch (e) {}
}

// ---------- pontos (pro ranking) ----------
// pontos = base do nível x bônus de tempo
//  - base: fácil 100, médio 200, difícil 400
//  - bônus de tempo sem "teto fácil": cada segundo conta
//      x2 só para quem é muito rápido (fácil 0:20, médio 1:00, difícil 2:30)
//      e cai em linha reta até x1 (fácil 2:00, médio 6:00, difícil 15:00)
//    (nunca menos que x1: não tem limite de tempo, quem termina sempre pontua)
// Vale só a MELHOR pontuação de cada quadro em cada nível; o ranking usa a
// soma delas, então jogar de novo só pode melhorar, e quadro novo soma mais.
var QC_BASE = { 4: 100, 6: 200, 8: 400 };
var QC_TEMPOS = { 4: [20, 120], 6: [60, 360], 8: [150, 900] }; // [rápido, lento] em segundos

function pontosQC(segundos) {
  var faixa = QC_TEMPOS[QC_LADO] || QC_TEMPOS[4];
  var rapido = faixa[0], lento = faixa[1];
  var bonus = 2 - (segundos - rapido) / (lento - rapido);
  bonus = Math.min(2, Math.max(1, bonus));
  bonus = Math.max(1, bonus - qcEspiadas * 0.25); // "Espiar o quadro" custa um pouquinho
  return { pontos: Math.round((QC_BASE[QC_LADO] || 100) * bonus), bonus: bonus };
}

function chavePontosQC() {
  return "geoias-qc-pontos-" + (usuarioAtual ? usuarioAtual.uid : "visitante");
}

// guarda a melhor pontuação desse quadro nesse nível e devolve o total
function registrarPontosQC(quadro, pontos) {
  var melhores;
  try { melhores = JSON.parse(localStorage.getItem(chavePontosQC())) || {}; } catch (e) { melhores = {}; }
  var k = quadro.nome + "|" + QC_LADO;
  var melhorou = !melhores[k] || pontos > melhores[k];
  if (melhorou) melhores[k] = pontos;
  try { localStorage.setItem(chavePontosQC(), JSON.stringify(melhores)); } catch (e) {}
  var total = 0;
  Object.keys(melhores).forEach(function (chaveQ) { total += melhores[chaveQ]; });
  return { total: total, melhorou: melhorou };
}

function formatarTempo(segundos) {
  var h = Math.floor(segundos / 3600), m = Math.floor(segundos / 60) % 60, s = segundos % 60;
  return (h ? h + "h " : "") + m + ":" + String(s).padStart(2, "0");
}

function atualizarResumoQC() {
  var tempos = temposQC();
  var montados = 0, total = 0;
  QUADROS.forEach(function (quadro, i) {
    var t = tempos[quadro.nome + "|" + QC_LADO];
    var selo = document.querySelectorAll(".qc-cartao")[i];
    if (selo) {
      selo.classList.toggle("montado", !!t);
      selo.querySelector(".qc-tempo").textContent = t ? "✓ " + formatarTempo(t) : "";
    }
    if (t) { montados++; total += t; }
  });
  var pecas = QC_LADO * QC_LADO;
  var resumo = pegar("qc-resumo");
  if (montados === QUADROS.length) {
    resumo.innerHTML = "🏆 Você montou todos os " + QUADROS.length + " quadros com " + pecas + " peças! Tempo total: <strong>" + formatarTempo(total) + "</strong>";
  } else {
    resumo.textContent = "Com " + pecas + " peças: " + montados + " de " + QUADROS.length + " quadros montados. Monte todos para ver seu tempo total.";
  }
}

function abrirQuebraCabeca() {
  atualizarResumoQC();
  mostrarTela("tela-quebra");
  mostrar("qc-escolha-tudo");
  esconder("qc-jogo");
  pararRelogioQC();
}

function montarEscolhaQC() {
  // escolha do número de peças
  document.querySelectorAll(".qc-nivel").forEach(function (botao) {
    botao.addEventListener("click", function () {
      QC_LADO = Number(botao.dataset.lado);
      document.querySelectorAll(".qc-nivel").forEach(function (b) { b.classList.toggle("ativo", b === botao); });
      atualizarResumoQC();
    });
  });

  var caixa = pegar("qc-escolha");
  caixa.innerHTML = "";
  QUADROS.forEach(function (quadro) {
    var botao = document.createElement("button");
    botao.className = "qc-cartao";
    var img = document.createElement("img");
    img.src = quadro.reserva; // aparece o desenho até a arte ficar pronta
    img.alt = "";
    arteDoQuadro(quadro).then(function (arte) { img.src = arte; });
    var nome = document.createElement("strong");
    nome.textContent = quadro.nome;
    var tecnica = document.createElement("span");
    tecnica.textContent = quadro.tecnica;
    botao.appendChild(img);
    botao.appendChild(nome);
    botao.appendChild(tecnica);
    var tempo = document.createElement("span");
    tempo.className = "qc-tempo";
    botao.appendChild(tempo);
    botao.addEventListener("click", function () { comecarQC(quadro); });
    caixa.appendChild(botao);
  });
}

function comecarQC(quadro) {
  arteDoQuadro(quadro).then(function (arte) {
    var img = new Image();
    img.onload = function () { qcImagem = img; montarQC(quadro); };
    img.src = arte;
  });
}

// ---------- formato das peças ----------
// cada lado: 0 = reto (borda do quadro), 1 = "orelha" pra fora, -1 = buraco pra dentro
function sortearEncaixes() {
  var h = [], v = [];
  for (var l = 0; l < QC_LADO; l++) {
    h.push([]); v.push([]);
    for (var c = 0; c < QC_LADO; c++) {
      h[l].push(Math.random() < 0.5 ? 1 : -1);
      v[l].push(Math.random() < 0.5 ? 1 : -1);
    }
  }
  qcEncaixes = { h: h, v: v };
}

function ladosDaPeca(l, c) {
  var n = QC_LADO - 1;
  return {
    cima: l === 0 ? 0 : -qcEncaixes.h[l - 1][c],
    direita: c === n ? 0 : qcEncaixes.v[l][c],
    baixo: l === n ? 0 : qcEncaixes.h[l][c],
    esquerda: c === 0 ? 0 : -qcEncaixes.v[l][c - 1]
  };
}

// desenha um lado da peça, de (x0,y0) até (x1,y1), com a orelha ou o buraco
function ladoDaPeca(ctx, x0, y0, x1, y1, tipo, casa) {
  if (tipo === 0) { ctx.lineTo(x1, y1); return; }
  var dx = (x1 - x0), dy = (y1 - y0);
  var nx = dy / casa, ny = -dx / casa; // pra fora da peça
  function P(u, v) { return [x0 + dx * u + nx * v * casa * tipo, y0 + dy * u + ny * v * casa * tipo]; }
  var a = P(0.36, 0), b1 = P(0.42, 0.07), b2 = P(0.28, 0.25), b = P(0.5, 0.25),
      c1 = P(0.72, 0.25), c2 = P(0.58, 0.07), c = P(0.64, 0);
  ctx.lineTo(a[0], a[1]);
  ctx.bezierCurveTo(b1[0], b1[1], b2[0], b2[1], b[0], b[1]);
  ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], c[0], c[1]);
  ctx.lineTo(x1, y1);
}

// recorta a peça da arte num canvas (casa + margem pras orelhas)
function desenharPeca(peca, casaPx) {
  var escala = window.devicePixelRatio || 1;
  var margem = casaPx * 0.3;
  var tamanho = casaPx + margem * 2;
  var tela = peca.el;
  tela.width = Math.round(tamanho * escala);
  tela.height = Math.round(tamanho * escala);
  tela.style.width = tamanho + "px";
  tela.style.height = tamanho + "px";
  var ctx = tela.getContext("2d");
  ctx.setTransform(escala, 0, 0, escala, 0, 0);

  var lados = ladosDaPeca(peca.linha, peca.coluna);
  var m = margem, k = casaPx;
  ctx.beginPath();
  ctx.moveTo(m, m);
  ladoDaPeca(ctx, m, m, m + k, m, lados.cima, k);
  ladoDaPeca(ctx, m + k, m, m + k, m + k, lados.direita, k);
  ladoDaPeca(ctx, m + k, m + k, m, m + k, lados.baixo, k);
  ladoDaPeca(ctx, m, m + k, m, m, lados.esquerda, k);
  ctx.closePath();

  ctx.save();
  ctx.clip();
  var origem = qcImagem.naturalWidth / QC_LADO; // tamanho de uma casa na arte
  ctx.drawImage(qcImagem,
    (peca.coluna - 0.3) * origem, (peca.linha - 0.3) * origem, origem * 1.6, origem * 1.6,
    0, 0, tamanho, tamanho);
  ctx.restore();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(255,250,242,0.7)";
  ctx.stroke();
}

// ---------- mesa: tabuleiro no meio, peças em volta ----------
// a mesa cabe na altura da tela (sem ficar subindo e descendo)
function vagasEmVolta(largura, altura, tabX, tabY, lado, casa) {
  var passo = casa * 1.3, vagas = [];
  var folga = casa * 0.15; // a peça pode encostar de leve no tabuleiro
  for (var y = casa * 0.35; y + casa * 1.35 <= altura; y += passo) {
    for (var x = casa * 0.35; x + casa * 1.35 <= largura; x += passo) {
      // a peça desenhada ocupa de x - 0.3 casa até x + 1.3 casa
      var dentro = x + casa * 1.3 > tabX + folga && x - casa * 0.3 < tabX + lado - folga &&
                   y + casa * 1.3 > tabY + folga && y - casa * 0.3 < tabY + lado - folga;
      if (!dentro) vagas.push({ x: x, y: y });
    }
  }
  return vagas;
}

function medidasMesa() {
  var mesa = pegar("qc-mesa");
  var largura = mesa.clientWidth;
  var n = QC_LADO * QC_LADO;
  var alturaTela = Math.max(420, window.innerHeight - 150);
  // começa grande e vai diminuindo o tabuleiro até caber todas as peças em volta
  var lado = Math.min(largura * 0.55, 480);
  var m;
  for (var tentativa = 0; tentativa < 20; tentativa++) {
    var casa = lado / QC_LADO;
    var margem = casa * 1.7;                    // uma fileira de peças em cima e embaixo
    var altura = Math.min(alturaTela, lado + margem * 2);
    if (altura < lado + casa * 0.6) altura = lado + casa * 0.6;
    var tabX = (largura - lado) / 2;
    var tabY = (altura - lado) / 2;
    var vagas = vagasEmVolta(largura, altura, tabX, tabY, lado, casa);
    m = { casa: casa, tabX: tabX, tabY: tabY, tabuleiro: lado, altura: altura, vagas: vagas };
    if (vagas.length >= n || lado < 240) break;
    lado *= 0.94;
  }
  // celular: se mesmo assim não couber, a mesa cresce pra baixo
  if (m.vagas.length < n) {
    var extra = Math.ceil((n - m.vagas.length) / Math.max(1, Math.floor(largura / (m.casa * 1.3))));
    m.altura += extra * m.casa * 1.3;
    m.vagas = vagasEmVolta(largura, m.altura, m.tabX, m.tabY, m.tabuleiro, m.casa);
  }
  mesa.style.height = m.altura + "px";
  return m;
}

function posicionarPeca(peca, m) {
  peca.el.style.left = (m.tabX + peca.x * m.casa - m.casa * 0.3) + "px";
  peca.el.style.top = (m.tabY + peca.y * m.casa - m.casa * 0.3) + "px";
}

function layoutMesa(redesenhar) {
  var m = medidasMesa();
  var guia = pegar("qc-guia");
  guia.style.left = m.tabX + "px";
  guia.style.top = m.tabY + "px";
  guia.style.width = m.tabuleiro + "px";
  guia.style.height = m.tabuleiro + "px";
  qcPecas.forEach(function (peca) {
    if (redesenhar) desenharPeca(peca, m.casa);
    posicionarPeca(peca, m);
  });
  return m;
}

function montarQC(quadro) {
  qcQuadro = quadro;
  esconder("qc-escolha-tudo");
  mostrar("qc-jogo");
  esconder("qc-fim");
  pegar("qc-titulo").textContent = quadro.nome + " · " + quadro.tecnica;
  pegar("qc-guia").src = quadro.arte;
  pegar("qc-guia").classList.remove("espiando");
  pegar("qc-credito").textContent = quadro.credito ? quadro.credito + " · arte gerada por código no Geoiás" : "";

  sortearEncaixes();
  var mesa = pegar("qc-mesa");
  mesa.querySelectorAll(".qc-peca").forEach(function (el) { el.remove(); });
  qcPecas = [];
  var m = medidasMesa();

  // espalha as peças na área ao lado (ou embaixo, no celular)
  var ordem = [];
  for (var i = 0; i < QC_LADO * QC_LADO; i++) ordem.push(i);
  ordem = embaralhar(ordem);
  // cada peça numa vaga em volta do tabuleiro (posição guardada em "casas")
  var vagas = embaralhar(m.vagas);
  ordem.forEach(function (n2, k) {
    var el = document.createElement("canvas");
    el.className = "qc-peca";
    var peca = { el: el, linha: Math.floor(n2 / QC_LADO), coluna: n2 % QC_LADO, certa: false };
    var vaga = vagas[k % vagas.length];
    var mexe = k >= vagas.length ? 0.35 : 0.1; // sem vaga sobrando: empilha de leve
    peca.x = (vaga.x - m.tabX) / m.casa + (Math.random() - 0.5) * mexe;
    peca.y = (vaga.y - m.tabY) / m.casa + (Math.random() - 0.5) * mexe;
    el.addEventListener("pointerdown", function (e) { pegarPeca(e, peca); });
    // no iPhone, segurar a peça não abre seleção nem lupa
    el.addEventListener("touchstart", function (e) { e.preventDefault(); }, { passive: false });
    mesa.appendChild(el);
    qcPecas.push(peca);
  });
  layoutMesa(true);

  qcInicio = Date.now();
  qcEspiadas = 0;
  pararRelogioQC();
  qcRelogio = setInterval(atualizarPlacarQC, 1000);
  atualizarPlacarQC();
  // rola até o jogo (descontando o menu fixo lá em cima)
  window.scrollTo(0, pegar("qc-jogo").getBoundingClientRect().top + window.scrollY - 80);
}

// ---------- arrastar ----------
var qcCamada = 10;

function pegarPeca(e, peca) {
  if (peca.certa) return;
  e.preventDefault();
  var m = medidasMesa();
  qcCamada++;
  peca.el.style.zIndex = qcCamada;
  peca.el.classList.add("arrastando");
  qcArrastando = { peca: peca, m: m, inicioX: e.clientX, inicioY: e.clientY, x: peca.x, y: peca.y };
  if (typeof Efeito !== "undefined") Efeito.pegarPeca();
  peca.el.setPointerCapture(e.pointerId);
}

function moverPeca(e) {
  if (!qcArrastando) return;
  var a = qcArrastando;
  a.peca.x = a.x + (e.clientX - a.inicioX) / a.m.casa;
  a.peca.y = a.y + (e.clientY - a.inicioY) / a.m.casa;
  posicionarPeca(a.peca, a.m);
}

function soltarPeca() {
  if (!qcArrastando) return;
  var peca = qcArrastando.peca, m = qcArrastando.m;
  var deOnde = { x: qcArrastando.x, y: qcArrastando.y };
  qcArrastando = null;
  peca.el.classList.remove("arrastando");
  // jogou pra fora da mesa? a peça volta pro lugar de onde saiu
  var esq = m.tabX + peca.x * m.casa, topo = m.tabY + peca.y * m.casa;
  var meia = m.casa / 2, largura = pegar("qc-mesa").clientWidth;
  if (esq < -meia || topo < -meia || esq + m.casa > largura + meia || topo + m.casa > m.altura + meia) {
    peca.x = deOnde.x;
    peca.y = deOnde.y;
    peca.el.classList.add("voltando");
    posicionarPeca(peca, m);
    setTimeout(function () { peca.el.classList.remove("voltando"); }, 260);
    if (typeof Efeito !== "undefined") Efeito.soltarPeca();
    return;
  }
  // perto do lugar certo? gruda!
  if (Math.abs(peca.x - peca.coluna) < 0.3 && Math.abs(peca.y - peca.linha) < 0.3) {
    peca.x = peca.coluna;
    peca.y = peca.linha;
    peca.certa = true;
    peca.el.classList.add("certa");
    peca.el.style.zIndex = 1;
    posicionarPeca(peca, m);
    atualizarPlacarQC();
    var todas = qcPecas.every(function (p) { return p.certa; });
    if (typeof Efeito !== "undefined" && !todas) Efeito.encaixe();
    if (todas) terminarQC();
  } else if (typeof Efeito !== "undefined") {
    Efeito.soltarPeca(); // soltou fora do lugar
  }
}

window.addEventListener("pointermove", moverPeca);
window.addEventListener("pointerup", soltarPeca);
window.addEventListener("pointercancel", soltarPeca);
window.addEventListener("resize", function () {
  if (!pegar("qc-jogo").classList.contains("escondido")) layoutMesa(true);
});

// ---------- placar e fim ----------
function tempoQC() {
  var s = Math.floor((Date.now() - qcInicio) / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function atualizarPlacarQC() {
  var certas = qcPecas.filter(function (p) { return p.certa; }).length;
  pegar("qc-placar").textContent = certas + " de " + qcPecas.length + " peças no lugar · " + tempoQC() +
    (qcEspiadas ? " · espiou " + qcEspiadas + "x (−" + String(qcEspiadas * 0.25).replace(".", ",") + " no bônus)" : "");
}

function pararRelogioQC() {
  clearInterval(qcRelogio);
  qcRelogio = null;
}

function terminarQC() {
  pararRelogioQC();
  var segundos = Math.floor((Date.now() - qcInicio) / 1000);
  salvarTempoQC(qcQuadro, segundos);
  var conta = pontosQC(segundos);
  var soma = registrarPontosQC(qcQuadro, conta.pontos);
  if (soma.melhorou && usuarioAtual) {
    // no ranking vai o total (soma das melhores), que só cresce
    Servidor.salvarResultado({
      uid: usuarioAtual.uid,
      apelido: usuarioAtual.apelido,
      avatar: usuarioAtual.avatar,
      pontos: soma.total,
      modo: "quebra"
    }).catch(function () {});
  }
  atualizarPlacarQC();
  pegar("qc-guia").classList.add("espiando");
  pegar("qc-fim-titulo").textContent = qcQuadro.nome;
  pegar("qc-fim-recorde").classList.toggle("escondido", !soma.melhorou);
  pegar("qc-fim-chapeu").classList.toggle("escondido", !soma.melhorou);
  pegar("qc-fim-pecas").textContent = qcPecas.length;
  pegar("qc-fim-tempo").textContent = tempoQC();
  pegar("qc-fim-pontos").textContent = conta.pontos;
  pegar("qc-fim-medalha").innerHTML = medalhaSVG(conta.pontos, { brilhos: false });
  pegar("qc-fim-bonus").textContent = "×" + conta.bonus.toFixed(2).replace(".", ",");
  pegar("qc-fim-total").textContent = soma.total;
  pegar("qc-fim-texto").textContent = qcQuadro.texto;
  mostrar("qc-fim");
  if (typeof Efeito !== "undefined") Efeito.final();
  atualizarResumoQC();
  if (typeof conferirTitulosNovos !== "undefined") conferirTitulosNovos();
  pegar("qc-fim").scrollIntoView({ behavior: "smooth", block: "center" });
}

// "Espiar o quadro": deixa a sombra do quadro no tabuleiro bem visível
pegar("qc-btn-espiar").addEventListener("click", function () {
  var guia = pegar("qc-guia");
  guia.classList.toggle("espiando");
  // conta só quando abre a espiada, e só com o quadro ainda montando
  if (guia.classList.contains("espiando") && qcRelogio) {
    qcEspiadas++;
    atualizarPlacarQC();
  }
});
pegar("qc-btn-trocar").addEventListener("click", abrirQuebraCabeca);
pegar("qc-btn-outro").addEventListener("click", abrirQuebraCabeca);
pegar("btn-quebra").addEventListener("click", abrirQuebraCabeca);
montarEscolhaQC();
atualizarResumoQC();
