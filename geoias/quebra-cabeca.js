// ============================================
// QUEBRA-CABEÇA DE QUADROS (100 peças, 10 x 10)
//
// Os quadros são originais do Geoiás, inspirados em técnicas ligadas à
// Cidade de Goiás (img/quadros/). Toque numa peça e depois em outra para
// trocar as duas de lugar. A peça que cai no lugar certo fica travada.
// ============================================

var QUADROS = [
  {
    arquivo: "img/quadros/areias-chafariz.svg",
    nome: "Chafariz de Cauda",
    tecnica: "Areias da Serra Dourada",
    texto: "Este quadro imita a pintura com areias coloridas da Serra Dourada, uma tradição da Cidade de Goiás que ficou famosa com a artista Goiandira do Couto. As cores vêm da própria terra da serra, em tons de ocre, vermelho e bege."
  },
  {
    arquivo: "img/quadros/xilo-rosario.svg",
    nome: "Igreja do Rosário",
    tecnica: "Xilogravura",
    texto: "Na xilogravura, o desenho é entalhado num bloco de madeira e depois carimbado no papel. Por isso o preto e branco forte e os riscos de goiva. Na cidade, o vilaboense Octo Marques foi escritor, desenhista e gravador."
  },
  {
    arquivo: "img/quadros/naif-casario.svg",
    nome: "Casario, Coreto e Ponte da Lapa",
    tecnica: "Pintura naïf",
    texto: "A pintura naïf (\"ingênua\", em francês) usa cores vivas, perspectiva simples e muitos detalhes do dia a dia. Combina com o casario colorido, o Coreto e a Ponte da Lapa sobre o Rio Vermelho."
  },
  {
    arquivo: "img/quadros/azulejo-boamorte.svg",
    nome: "Igreja da Boa Morte",
    tecnica: "Painel de azulejo",
    texto: "Os painéis de azulejo azul e branco vêm da tradição portuguesa, que chegou ao Brasil colonial. Aqui, a Igreja da Boa Morte, de 1779, aparece pintada como num painel."
  }
];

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
    img.src = quadro.arquivo;
    img.alt = "";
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
  qcQuadro = quadro;
  qcSelecionada = -1;
  qcMovimentos = 0;
  esconder("qc-escolha");
  mostrar("qc-jogo");
  esconder("qc-fim");
  esconder("qc-espiar");
  pegar("qc-titulo").textContent = quadro.nome + " · " + quadro.tecnica;
  pegar("qc-espiar").src = quadro.arquivo;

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
    div.style.backgroundImage = 'url("' + qcQuadro.arquivo + '")';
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
