// ============================================
// QUEBRA-CABEÇA DE QUADROS (100 peças, 10 x 10)
//
// Os quadros são fotos livres da cidade (Wikimedia Commons) transformadas
// em arte por código, com efeitos inspirados em técnicas ligadas à Cidade
// de Goiás. Se a foto não carregar, usa o desenho de reserva (img/quadros/). Toque numa peça e depois em outra para
// trocar as duas de lugar. A peça que cai no lugar certo fica travada.
// ============================================

var QUADROS = [
  {
    foto: "Largo do Chafariz frontal.jpg",
    credito: "Foto original: Antônio Ricardo Gomes de Souza, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/areias-chafariz.svg",
    efeito: "areias",
    nome: "Chafariz de Cauda",
    tecnica: "Areias da Serra Dourada",
    texto: "Este quadro imita a pintura com areias coloridas da Serra Dourada, uma tradição da Cidade de Goiás que ficou famosa com a artista Goiandira do Couto. As cores vêm da própria terra da serra, em tons de ocre, vermelho e bege."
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
    foto: "Goiás Velho - Ponte.jpg",
    credito: "Foto original: oceco, uso livre, via Wikimedia Commons",
    reserva: "img/quadros/naif-casario.svg",
    efeito: "naif",
    nome: "Ponte da Lapa",
    tecnica: "Pintura naïf",
    texto: "A pintura naïf (\"ingênua\", em francês) usa cores vivas e chapadas, perspectiva simples e muitos detalhes do dia a dia. Combina com o casario colorido e a Ponte da Lapa sobre o Rio Vermelho."
  },
  {
    foto: "Elianec-igreja Boa Morte (Goiás) 01.jpg",
    credito: "Foto original: Eliane de Castro, CC BY-SA 4.0, via Wikimedia Commons",
    reserva: "img/quadros/azulejo-boamorte.svg",
    efeito: "azulejo",
    nome: "Igreja da Boa Morte",
    tecnica: "Painel de azulejo",
    texto: "Os painéis de azulejo azul e branco vêm da tradição portuguesa, que chegou ao Brasil colonial. Aqui, a Igreja da Boa Morte, de 1779, aparece como num painel."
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
    foto: "Goiás, GO, Brazil - panoramio (36).jpg",
    credito: "Foto original: Josue Marinho, CC BY 3.0, via Wikimedia Commons",
    reserva: "img/quadros/xilo-rosario.svg",
    efeito: "xilogravura",
    nome: "Cruz do Anhanguera",
    tecnica: "Monumento recriado em xilogravura",
    texto: "A cruz de madeira atribuída à bandeira do Anhanguera ficou quase dois séculos em Catalão, foi trazida de trem em 1916 e ganhou este monumento em 1918, em frente à Ponte da Lapa. Ao fundo, a torre da Igreja do Rosário."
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
    var lado = L / 10;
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

// gera (uma vez só) a arte do quadro a partir da foto; se falhar, usa o desenho
function arteDoQuadro(quadro) {
  if (quadro.arte) return Promise.resolve(quadro.arte);
  return carregarFotoLivre(quadro.foto, 1200)
    .then(function (img) {
      var c = document.createElement("canvas");
      c.width = QC_TAMANHO;
      c.height = QC_TAMANHO;
      var ctx = c.getContext("2d");
      // recorta o centro da foto num quadrado
      var lado = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, QC_TAMANHO, QC_TAMANHO);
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

var QC_LADO = 10;          // 10 x 10 = 100 peças
var qcQuadro = null;
var qcOrdem = [];          // qcOrdem[posição] = número da peça que está ali
var qcSelecionada = -1;
var qcMovimentos = 0;
var qcInicio = 0;
var qcRelogio = null;

function abrirQuebraCabeca() {
  mostrarTela("tela-quebra");
  mostrar("qc-escolha");
  esconder("qc-jogo");
  pararRelogioQC();
}

function montarEscolhaQC() {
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
    botao.addEventListener("click", function () { comecarQC(quadro); });
    caixa.appendChild(botao);
  });
}

function comecarQC(quadro) {
  arteDoQuadro(quadro).then(function () { montarQC(quadro); });
}

function montarQC(quadro) {
  qcQuadro = quadro;
  qcSelecionada = -1;
  qcMovimentos = 0;
  esconder("qc-escolha");
  mostrar("qc-jogo");
  esconder("qc-fim");
  esconder("qc-espiar");
  pegar("qc-titulo").textContent = quadro.nome + " · " + quadro.tecnica;
  pegar("qc-espiar").src = quadro.arte;
  pegar("qc-credito").textContent = quadro.credito ? quadro.credito + " · arte gerada por código no Geoiás" : "";

  // embaralha até nenhuma peça começar no lugar certo
  var pecas = [];
  for (var i = 0; i < QC_LADO * QC_LADO; i++) pecas.push(i);
  do {
    qcOrdem = embaralhar(pecas);
  } while (qcOrdem.some(function (p, pos) { return p === pos; }));

  desenharTabuleiro();
  qcInicio = Date.now();
  pararRelogioQC();
  qcRelogio = setInterval(atualizarPlacarQC, 1000);
  atualizarPlacarQC();
  pegar("tela-quebra").scrollIntoView({ block: "start" });
}

function desenharTabuleiro() {
  var tab = pegar("qc-tabuleiro");
  tab.innerHTML = "";
  qcOrdem.forEach(function (peca, pos) {
    var div = document.createElement("button");
    div.className = "qc-peca" + (peca === pos ? " certa" : "");
    var linha = Math.floor(peca / QC_LADO);
    var coluna = peca % QC_LADO;
    div.style.backgroundImage = 'url("' + qcQuadro.arte + '")';
    div.style.backgroundPosition = (coluna * 100 / (QC_LADO - 1)) + "% " + (linha * 100 / (QC_LADO - 1)) + "%";
    div.setAttribute("aria-label", "Peça " + (pos + 1));
    if (peca === pos) div.disabled = true;
    div.addEventListener("click", function () { tocarPeca(pos); });
    tab.appendChild(div);
  });
}

function tocarPeca(pos) {
  var pecas = pegar("qc-tabuleiro").children;
  if (qcSelecionada === -1) {
    qcSelecionada = pos;
    pecas[pos].classList.add("selecionada");
    return;
  }
  if (qcSelecionada === pos) { // tocou de novo na mesma: desmarca
    pecas[pos].classList.remove("selecionada");
    qcSelecionada = -1;
    return;
  }
  // troca as duas peças de lugar
  var guardada = qcOrdem[qcSelecionada];
  qcOrdem[qcSelecionada] = qcOrdem[pos];
  qcOrdem[pos] = guardada;
  qcSelecionada = -1;
  qcMovimentos++;
  desenharTabuleiro();
  atualizarPlacarQC();
  if (qcOrdem.every(function (p, i) { return p === i; })) terminarQC();
}

function tempoQC() {
  var s = Math.floor((Date.now() - qcInicio) / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function atualizarPlacarQC() {
  var certas = qcOrdem.filter(function (p, i) { return p === i; }).length;
  pegar("qc-placar").textContent = certas + " de 100 no lugar · " + qcMovimentos + " movimentos · " + tempoQC();
}

function pararRelogioQC() {
  clearInterval(qcRelogio);
  qcRelogio = null;
}

function terminarQC() {
  pararRelogioQC();
  atualizarPlacarQC();
  pegar("qc-fim-titulo").textContent = "Quadro montado! " + qcMovimentos + " movimentos em " + tempoQC() + ".";
  pegar("qc-fim-texto").textContent = qcQuadro.texto;
  mostrar("qc-fim");
  pegar("qc-fim").scrollIntoView({ behavior: "smooth", block: "center" });
}

// "Espiar o quadro": mostra o quadro inteiro por cima enquanto está ligado
pegar("qc-btn-espiar").addEventListener("click", function () {
  pegar("qc-espiar").classList.toggle("escondido");
});
pegar("qc-espiar").addEventListener("click", function () { esconder("qc-espiar"); });
pegar("qc-btn-trocar").addEventListener("click", abrirQuebraCabeca);
pegar("qc-btn-outro").addEventListener("click", abrirQuebraCabeca);
pegar("btn-quebra").addEventListener("click", abrirQuebraCabeca);
montarEscolhaQC();
