// ============================================
// GEOIÁS - Percorrendo Goiás Velho
// ============================================

var TOTAL_RODADAS = 10;
var CENTRO = [-15.9339, -50.1400]; // centro histórico da Cidade de Goiás
var PONTOS_ZOOM = [10, 7, 4];      // pontos conforme a etapa do zoom

var modo = "";          // "opcoes" ou "digitar"
var partida = [];       // os 10 lugares sorteados
var rodada = 0;         // índice da rodada atual (0 a 9)
var pontos = 0;
var acertos = 0, rapidas = 0; // pra tela final
var etapaZoom = 0;
var zoomInicial = 4;
var usouMapa = false;
var fotoDaRodada = null;  // a foto sorteada para a rodada (o lugar pode ter várias)
var respondeu = false;
var eh360 = false;

// tempo de cada rodada (segundos) e multiplicador por rapidez
var TEMPO_RODADA = { opcoes: 20, digitar: 40 };
var tempoTotal = 20;
var tempoInicio = 0;    // quando a rodada começou (Date.now())
var relogio = null;     // o setInterval do tempo
var multiplicador = 2;

// forca do Desafio Vilaboense: posições das letras já abertas
var letrasAbertas = [];

var mapa = null;
var boneco = null;     // o bonequinho no mapa
var animacaoBoneco = null;
var visor360 = null;


// ---------- Funções de apoio ----------

var TELAS = ["tela-carregando", "tela-login", "tela-cadastro", "tela-verificar",
             "tela-inicio", "tela-jogo", "tela-fim", "tela-perfil", "tela-cidade",
             "tela-extra", "tela-quebra", "tela-fogareu"];
var TELAS_CONTA = ["tela-carregando", "tela-login", "tela-cadastro", "tela-verificar"];

function pegar(id) {
  return document.querySelector("#" + id);
}

function mostrar(id) {
  pegar(id).classList.remove("escondido");
}

function esconder(id) {
  pegar(id).classList.add("escondido");
}

// esconde todas as telas e mostra só uma
// a tela nova aparece com um esmaecer suave (sem pulo seco)
function suavizarEntrada(elemento) {
  elemento.classList.remove("tela-entrando");
  void elemento.offsetWidth; // reinicia a animação
  elemento.classList.add("tela-entrando");
}

function mostrarTela(id) {
  var jaAberta = !pegar(id).classList.contains("escondido");
  TELAS.forEach(esconder);
  mostrar(id);
  if (!jaAberta) suavizarEntrada(pegar(id));
  if (!jaAberta && typeof revelarTela === "function") revelarTela(pegar(id));

  // o cabeçalho só aparece depois do login
  if (TELAS_CONTA.indexOf(id) !== -1) {
    esconder("topo");
  } else {
    mostrar("topo");
  }

  // o ranking aparece junto com a tela inicial e a final
  if (id === "tela-inicio" || id === "tela-fim") {
    mostrarRanking();
    if (!jaAberta) suavizarEntrada(pegar("ranking"));
  } else {
    esconder("ranking");
  }

  // "Início" fica destacado no menu quando a tela inicial está aberta
  pegar("btn-inicio").classList.toggle("ativo", id === "tela-inicio");
  pegar("btn-extra").classList.toggle("ativo", id === "tela-extra");

  if (id !== "tela-jogo") {
    pegar("placar").textContent = "";
  }
  window.scrollTo({ top: 0, behavior: "instant" }); // troca de tela começa do topo, sem rolar
}

// número aleatório entre min e max
function sortear(min, max) {
  return min + Math.random() * (max - min);
}

// embaralha uma lista sem mexer na original (Fisher-Yates)
function embaralhar(lista) {
  var copia = lista.slice();
  for (var i = copia.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }
  return copia;
}

// tira acentos, maiúsculas e espaços extras: "Praça Cívica" -> "praca civica"
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}


// ---------- Montar a partida ----------

function verificarDados() {
  var com360 = lugares.filter(function (l) { return l.rodada360; });
  if (lugares.length < TOTAL_RODADAS) {
    return "Cadastre pelo menos " + TOTAL_RODADAS + " lugares em dados.js.";
  }
  if (com360.length < 2) {
    return "Marque pelo menos 2 lugares com rodada360: true em dados.js.";
  }
  return "";
}

function montarPartida() {
  // sem pelo menos 2 lugares com foto 360°, sorteia os 10 lugares normalmente
  var com360 = lugares.filter(function (l) { return l.rodada360 && l.foto360 !== ""; });
  if (com360.length < 2) {
    return embaralhar(lugares).slice(0, TOTAL_RODADAS);
  }

  // 1. sorteia os dois lugares das rodadas 360°
  var especiais = embaralhar(lugares.filter(function (l) {
    return l.rodada360;
  })).slice(0, 2);

  // 2. sorteia 8 lugares normais, sem repetir os especiais
  var normais = embaralhar(lugares.filter(function (l) {
    return especiais.indexOf(l) === -1;
  })).slice(0, 8);

  // 3. encaixa os especiais nas rodadas 5 e 10
  normais.splice(4, 0, especiais[0]);
  normais.push(especiais[1]);
  return normais;
}

function iniciarPartida(modoEscolhido) {
  modo = modoEscolhido;
  // no Desafio Vilaboense as rodadas são perguntas de história (perguntas.js)
  partida = modo === "digitar" ? montarDesafio() : montarPartida();
  rodada = 0;
  pontos = 0;
  acertos = 0;
  rapidas = 0;

  mostrarTela("tela-jogo");
  mostrarRodada();
}


// ---------- Uma rodada ----------

function atualizarPlacar() {
  pegar("placar").textContent = (modo === "digitar" ? "Pergunta " : "Rodada ") + (rodada + 1) + " de " + TOTAL_RODADAS + " · " + pontos + " pontos";
}

function mostrarRodada() {
  var lugar = partida[rodada];
  respondeu = false;
  usouMapa = false;
  pegar("moldura").classList.remove("acertou");
  etapaZoom = 0;
  // o lugar pode ter mais de uma foto: sorteia qual aparece nesta rodada
  fotoDaRodada = modo === "digitar" ? lugar : sortearFoto(lugar);

  // rodadas 5 e 10 (índices 4 e 9) são 360°, se o lugar tiver a foto panorâmica
  eh360 = modo !== "digitar" && (rodada === 4 || rodada === 9) && lugar.foto360 !== "";
  // pergunta de história: sem foto, sem mapa e sem zoom
  var ehPergunta = modo === "digitar";
  pegar("tela-jogo").classList.toggle("modo-pergunta", ehPergunta);
  pegar("pergunta").textContent = ehPergunta ? lugar.pergunta : "";
  pegar("pergunta-numero").textContent = ehPergunta ? "Pergunta " + (rodada + 1) : "";
  // no Desafio não tem foto: o título pede a resposta da pergunta
  pegar("painel-titulo").textContent = ehPergunta ? "Qual é a resposta?" : "Que lugar é esse?";

  atualizarPlacar();

  // limpa a rodada anterior
  pegar("mensagem").textContent = "";
  pegar("resultado-rodada").className = "";
  pegar("chapeu-rodada").textContent = "";
  pegar("pilulas-rodada").innerHTML = "";
  pegar("painel").classList.remove("respondido");
  pegar("campo").value = "";
  esconder("btn-info");
  esconder("info");
  pegar("btn-info").classList.remove("aberto");
  pegar("btn-info").setAttribute("aria-expanded", "false");
  esconder("btn-proximo");
  // lugar fora da área do mapa (ex.: natureza longe da cidade): o botão do mapa fica desativado
  var lugarDaVez = partida[rodada];
  var fora = !!lugarDaVez && lugares.indexOf(lugarDaVez) !== -1 &&
    typeof lugaresDaCidade === "function" && lugaresDaCidade().indexOf(lugarDaVez) === -1;
  pegar("btn-mapa").disabled = fora;
  pegar("btn-mapa").textContent = fora ? "Fora do mapa" : "Ver no mapa";
  pegar("btn-mapa").title = fora ? "Esse lugar fica fora da área do mapa" : "";
  // o mapa fica sempre aberto, mas volta pro centro e sem pistas a cada rodada
  prepararMapa(limparMapa);
  // cada rodada começa olhando a foto, lá em cima
  pegar("tela-jogo").scrollIntoView({ block: "start" });
  pegar("btn-zoom").disabled = false;

  // foto ou panorama
  if (ehPergunta) {
    esconder("foto");
    esconder("sem-foto");
    esconder("panorama");
    esconder("aviso-360");
    esconder("btn-zoom");
  } else if (eh360) {
    esconder("foto");
    esconder("sem-foto");
    esconder("btn-zoom");
    mostrar("panorama");
    mostrar("aviso-360");
    abrirPanorama(lugar);
  } else {
    esconder("panorama");
    esconder("aviso-360");
    mostrar("btn-zoom");
    if (lugar.foto === "") {
      esconder("foto");
      mostrar("sem-foto");
      pegar("btn-zoom").disabled = true;
    } else {
      esconder("sem-foto");
      mostrar("foto");
      pegar("foto").src = fotoDaRodada.foto;
      // qual parte da foto aparece no quadro (fotos em pé precisam mostrar o alto)
      pegar("foto").style.objectPosition = fotoDaRodada.enquadrar || "50% 50%";
      iniciarZoom(fotoDaRodada);
    }
  }

  pegar("credito").textContent = ehPergunta ? lugar.credito : fotoDaRodada.credito;

  // área de resposta
  if (modo === "opcoes") {
    esconder("form-digitar");
    mostrar("opcoes");
    montarOpcoes(lugar);
  } else {
    esconder("opcoes");
    mostrar("form-digitar");
    letrasAbertas = [];
    preenchidas = {};
    pegar("campo").value = "";
    pegar("campo").maxLength = lugar.nome.length; // não deixa escrever além do tamanho da resposta
    // resposta só com número (um ano, por ex.): no celular abre o teclado de números
    pegar("campo").inputMode = /^[0-9]+$/.test(lugar.nome) ? "numeric" : "text";
    montarBanco(lugar);
    desenharForca(lugar, false);
  }
  // o botão de abrir letra só existe no modo de escrever
  if (modo === "digitar") {
    esconder("btn-letra"); // a dica agora é a lampadinha junto das letras
  } else {
    esconder("btn-letra");
  }

  comecarRelogio();
}

function montarOpcoes(lugar) {
  var caixa = pegar("opcoes");
  caixa.innerHTML = "";

  // 3 nomes errados + o certo. Os errados são do MESMO TIPO do certo
  // (igreja com igreja, natureza com natureza...), misturando outros lugares
  // do jogo com nomes de lugares reais da cidade (DISTRATORES, em dados.js).
  var parecidos = lugares.filter(function (l) {
    return l !== lugar && l.tipo === lugar.tipo;
  }).map(function (l) { return l.nome; });
  parecidos = parecidos.concat(DISTRATORES[lugar.tipo] || []);
  var erradas = embaralhar(parecidos).slice(0, 3);
  // se faltar parecido, completa com outros lugares do jogo
  embaralhar(lugares).forEach(function (l) {
    if (erradas.length < 3 && l !== lugar && erradas.indexOf(l.nome) === -1) erradas.push(l.nome);
  });
  var todas = embaralhar(erradas.concat([lugar.nome]));

  todas.forEach(function (nome) {
    var botao = document.createElement("button");
    botao.textContent = nome;
    botao.addEventListener("click", function () {
      if (respondeu) return;
      var acertou = nome === lugar.nome;
      botao.classList.add(acertou ? "certa" : "errada");
      marcarCerta(lugar);
      responder(acertou);
    });
    caixa.appendChild(botao);
  });
}

// pinta de verde a opção certa (pra quem errou ver qual era)
function marcarCerta(lugar) {
  var botoes = pegar("opcoes").querySelectorAll("button");
  botoes.forEach(function (b) {
    if (b.textContent === lugar.nome) {
      b.classList.add("certa");
    }
  });
}

function conferirDigitado(evento) {
  evento.preventDefault(); // não deixa o formulário recarregar a página
  if (respondeu) return;

  var lugar = partida[rodada];
  // vale o que foi escrito no campo; se o campo estiver vazio, vale o que foi montado com as fichas
  var texto = pegar("campo").value;
  if (soLetras(texto) === "") texto = textoMontado(lugar);
  var digitado = soLetras(texto);
  if (digitado === "") return;

  var nomesAceitos = [lugar.nome].concat(lugar.apelidos);
  var acertou = nomesAceitos.some(function (n) {
    return soLetras(n) === digitado;
  });
  responder(acertou);
}

// compara só letras e números: "sant anna", "Sant'Anna" e "santanna" contam igual
function soLetras(texto) {
  return normalizar(texto || "").replace(/[^a-z0-9]/g, "");
}

// o nome como está nos espaços da forca (letras de dica + fichas tocadas)
function textoMontado(lugar) {
  var t = "";
  for (var p = 0; p < lugar.nome.length; p++) {
    var c = lugar.nome[p];
    if (!ehLetra(c)) { t += c; continue; }
    if (letrasAbertas.indexOf(p) !== -1) t += c;
    else if (preenchidas[p]) t += preenchidas[p];
    else t += " ";
  }
  return t;
}

// texto do "i" com a fonte embaixo, em letra miudinha
function mostrarInfo(lugar) {
  var caixa = pegar("info");
  var texto = lugar.info;
  var fonte = lugar.fonte || "";
  // as perguntas do Desafio trazem a fonte no fim do texto ("Fonte: ...")
  var achou = texto.match(/\s*Fontes?: (.*)$/);
  if (!fonte && achou) {
    fonte = achou[1].replace(/\.$/, "");
    texto = texto.slice(0, achou.index);
  }
  caixa.textContent = texto;
  if (fonte) {
    var miudo = document.createElement("small");
    miudo.className = "fonte-info";
    miudo.textContent = "Fonte: " + fonte;
    caixa.appendChild(miudo);
  }
}

// a conta dos pontos em pílulas curtas, mostradas depois de responder
function pilulasPontos() {
  var base = eh360 ? PONTOS_ZOOM[0] : PONTOS_ZOOM[etapaZoom];
  var lista = [];
  lista.push([String(base), modo === "digitar" ? " da pergunta" : " da foto"]);
  if (etapaZoom > 0 && !eh360) lista.push(["zoom", " afastado " + etapaZoom + "x"]);
  if (usouMapa) lista.push(["½", " por usar o mapa"]);
  if (letrasAbertas.length > 0) lista.push(["−" + letrasAbertas.length, letrasAbertas.length === 1 ? " letra" : " letras"]);
  if (eh360) lista.push(["×2", " rodada 360°"]);
  if (multiplicador > 1) lista.push(["×" + String(multiplicador).replace(".", ","), " rapidez"]);
  return lista;
}

// escreve a conta da rodada numa linha miúda: "10 da foto · ×2 rapidez"
function mostrarPilulas(lista) {
  pegar("pilulas-rodada").textContent = lista.map(function (par) { return par[0] + par[1]; }).join(" · ");
}

// Desafio: 4 perguntas fáceis e o resto das outras, tudo embaralhado
var FACEIS_POR_PARTIDA = 4;
function montarDesafio() {
  var faceis = embaralhar(PERGUNTAS.filter(function (p) { return p.facil; })).slice(0, FACEIS_POR_PARTIDA);
  var outras = embaralhar(PERGUNTAS.filter(function (p) { return !p.facil; })).slice(0, TOTAL_RODADAS - faceis.length);
  return embaralhar(faceis.concat(outras));
}

function calcularPontos() {
  var valor = eh360 ? PONTOS_ZOOM[0] : PONTOS_ZOOM[etapaZoom];
  if (usouMapa) {
    valor = Math.ceil(valor / 2);
  }
  // cada letra aberta na forca custa 1 ponto (a rodada vale pelo menos 1)
  valor = Math.max(1, valor - letrasAbertas.length);
  if (eh360) {
    valor = valor * 2;
  }
  // bônus de rapidez
  return Math.round(valor * multiplicador);
}

// ---------- Forca (Desafio Vilaboense) ----------

function ehLetra(caractere) {
  return /[a-zà-ú0-9]/i.test(caractere);
}

// desenha um espacinho por letra; "tudo" mostra o nome inteiro
function desenharForca(lugar, tudo) {
  var caixa = pegar("forca");
  caixa.innerHTML = "";
  var palavras = lugar.nome.split(" ");
  var posicao = 0;
  palavras.forEach(function (palavra) {
    var grupo = document.createElement("span");
    grupo.className = "palavra";
    for (var i = 0; i < palavra.length; i++) {
      var c = palavra[i];
      var casa = document.createElement("span");
      if (ehLetra(c)) {
        casa.className = "letra";
        var aberta = tudo || letrasAbertas.indexOf(posicao) !== -1;
        var montada = !aberta && preenchidas[posicao];
        casa.textContent = aberta ? c.toUpperCase() : (montada || "");
        if (aberta && !tudo) casa.classList.add("dica");
        if (montada) casa.classList.add("montada");
      } else {
        casa.className = "sinal";
        casa.textContent = c; // hífen, apóstrofo... já aparecem
      }
      grupo.appendChild(casa);
      posicao = posicao + 1;
    }
    caixa.appendChild(grupo);
    posicao = posicao + 1; // o espaço entre as palavras
  });
}

// ainda dá para dar dica? (sempre deixa pelo menos uma letra escondida)
function podeDarDica() {
  var lugar = partida[rodada], fechadas = 0;
  for (var i = 0; i < lugar.nome.length; i++) {
    if (ehLetra(lugar.nome[i]) && letrasAbertas.indexOf(i) === -1) fechadas++;
  }
  return fechadas > 1;
}

// leva uma letra sorteada para o lugar certo (sempre deixa pelo menos uma escondida)
function abrirLetra() {
  if (respondeu) return;
  var lugar = partida[rodada];
  var fechadas = [];
  for (var i = 0; i < lugar.nome.length; i++) {
    if (ehLetra(lugar.nome[i]) && letrasAbertas.indexOf(i) === -1) fechadas.push(i);
  }
  if (fechadas.length <= 1) return;
  var pos = fechadas[Math.floor(Math.random() * fechadas.length)];
  letrasAbertas.push(pos);
  tirarDoBanco(lugar.nome[pos].toUpperCase());
  atualizarMontagem();
  // se a pessoa estava digitando, o que ela escreveu continua aparecendo nos espaços
  if (pegar("campo").value) pegar("campo").dispatchEvent(new Event("input"));
  if (fechadas.length - 1 <= 1) pegar("btn-letra").disabled = true;
}

// ---------- letrinhas embaralhadas da forca ----------
// banco: as letras da resposta, embaralhadas, para tocar e montar o nome
var banco = [];        // [{ch: "A", usada: false, el: botão}]
var montadas = [];     // índices do banco, na ordem em que foram tocadas
var preenchidas = {};  // posição no nome -> letra montada (para desenhar a forca)

function montarBanco(lugar) {
  banco = []; montadas = []; preenchidas = {};
  var letras = [];
  for (var i = 0; i < lugar.nome.length; i++) {
    if (ehLetra(lugar.nome[i]) && letrasAbertas.indexOf(i) === -1) letras.push(lugar.nome[i].toUpperCase());
  }
  var mistura = embaralhar(letras);
  for (var t = 0; t < 6 && letras.length > 2 && mistura.join("") === letras.join(""); t++) mistura = embaralhar(letras);
  banco = mistura.map(function (ch) { return { ch: ch, usada: false, el: null }; });
  desenharBanco();
}

function desenharBanco() {
  var caixa = pegar("banco-letras");
  caixa.innerHTML = "";
  banco.forEach(function (item, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ficha";
    b.textContent = item.ch;
    b.disabled = item.usada || respondeu;
    b.setAttribute("aria-label", "Letra " + item.ch);
    b.addEventListener("click", function () { tocarFicha(i); });
    item.el = b;
    caixa.appendChild(b);
  });
  var apagar = document.createElement("button");
  apagar.type = "button";
  apagar.className = "ficha ficha-apagar";
  apagar.textContent = "⌫";
  apagar.setAttribute("aria-label", "Apagar a última letra");
  apagar.disabled = montadas.length === 0 || respondeu;
  apagar.addEventListener("click", apagarFicha);
  caixa.appendChild(apagar);
  // lampadinha: põe uma letra no lugar certo (custa 1 ponto)
  var dica = document.createElement("button");
  dica.type = "button";
  dica.className = "ficha ficha-dica";
  dica.title = "Dica: coloca uma letra no lugar (−1 ponto)";
  dica.setAttribute("aria-label", "Dica: coloca uma letra no lugar, custa 1 ponto");
  dica.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.5.9 1.1.9 1.8V17h6v-1c0-.7.3-1.3.9-1.8A6.5 6.5 0 0 0 12 2.5z" fill="#f2c230" stroke="#c48a10" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.5 19h5M10.3 21.3h3.4" stroke="#6b5a48" stroke-width="1.6" stroke-linecap="round"/><path d="M10 8.2a2.4 2.4 0 0 1 2-1.4" stroke="#fff6d6" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>';
  dica.disabled = respondeu || !podeDarDica();
  dica.addEventListener("click", abrirLetra);
  var custo = document.createElement("span");
  custo.className = "ficha-custo";
  custo.setAttribute("aria-hidden", "true");
  custo.textContent = "−1";
  dica.appendChild(custo);
  // resposta que é data/número: a lampadinha fica apagada (seria entregar o ano)
  if (/^[0-9]+$/.test(partida[rodada].nome)) {
    dica.disabled = true;
    dica.classList.add("apagada");
    dica.title = "Sem dica quando a resposta é uma data";
    dica.setAttribute("aria-label", "Sem dica quando a resposta é uma data");
  }
  caixa.appendChild(dica);
}

function tocarFicha(i) {
  if (respondeu || banco[i].usada) return;
  pegar("campo").value = ""; // fichas e digitação não se misturam
  banco[i].usada = true;
  montadas.push(i);
  atualizarMontagem();
}

function apagarFicha() {
  if (respondeu || montadas.length === 0) return;
  banco[montadas.pop()].usada = false;
  atualizarMontagem();
}

// quando uma letra vai pro lugar pela ajuda, sai uma ficha igual do banco
function tirarDoBanco(ch) {
  var achou = -1;
  for (var i = 0; i < banco.length; i++) if (banco[i].ch === ch && !banco[i].usada) { achou = i; break; }
  if (achou === -1) {
    for (var j = montadas.length - 1; j >= 0; j--) if (banco[montadas[j]].ch === ch) { achou = montadas[j]; montadas.splice(j, 1); break; }
  }
  if (achou === -1) return;
  banco.splice(achou, 1);
  montadas = montadas.map(function (m) { return m > achou ? m - 1 : m; });
}

// encaixa as fichas tocadas nos espaços livres, em ordem, e escreve no campo
function atualizarMontagem() {
  var lugar = partida[rodada];
  preenchidas = {};
  var k = 0, texto = "", ultimo = -1;
  for (var p = 0; p < lugar.nome.length; p++) {
    var c = lugar.nome[p];
    if (!ehLetra(c)) { texto += c; continue; }
    if (letrasAbertas.indexOf(p) !== -1) { texto += c; ultimo = texto.length; continue; }
    if (k < montadas.length) {
      var ch = banco[montadas[k]].ch;
      preenchidas[p] = ch; texto += ch; k++; ultimo = texto.length;
    } else {
      break;
    }
  }
  desenharForca(lugar, false);
  desenharBanco();
}

// ---------- Tempo da rodada ----------
// primeiro terço do tempo: ×2 · segundo terço: ×1,5 · último terço: ×1

function multiplicadorAgora(restante) {
  if (restante > tempoTotal * 2 / 3) return 2;
  if (restante > tempoTotal / 3) return 1.5;
  return 1;
}

function comecarRelogio() {
  pararRelogio();
  tempoTotal = TEMPO_RODADA[modo];
  tempoInicio = Date.now();
  multiplicador = 2;
  pegar("relogio").classList.remove("parado");
  ultimoTique = null;
  tempoEsgotou = false;
  atualizarRelogio();
  relogio = setInterval(atualizarRelogio, 100);
}

var ultimoTique = null, tempoEsgotou = false;

function pararRelogio() {
  clearInterval(relogio);
  relogio = null;
}

function atualizarRelogio() {
  // saiu da tela do jogo (voltou ao início, por exemplo): para o tempo
  if (pegar("tela-jogo").classList.contains("escondido")) {
    pararRelogio();
    return;
  }
  var passou = (Date.now() - tempoInicio) / 1000;
  var restante = Math.max(0, tempoTotal - passou);
  multiplicador = multiplicadorAgora(restante);

  pegar("segundos").textContent = Math.ceil(restante);
  // tique-taque nos últimos 5 segundos
  var inteiro = Math.ceil(restante);
  if (inteiro <= 5 && inteiro > 0 && inteiro !== ultimoTique && !respondeu) {
    ultimoTique = inteiro;
    if (typeof Efeito !== "undefined") Efeito.tique(inteiro <= 2);
  }
  pegar("relogio").classList.toggle("esgotando", inteiro <= 5 && restante > 0);
  pegar("multi").textContent = "bônus ×" + String(multiplicador).replace(".", ",");
  // quanto a rodada vale se acertar agora (muda com o tempo, o zoom, o mapa e as letras)
  pegar("vale-pontos").textContent = calcularPontos();
  var barra = pegar("barra-cheia");
  barra.style.width = (restante / tempoTotal * 100) + "%";
  barra.className = multiplicador === 2 ? "rapido" : (multiplicador === 1.5 ? "medio" : "lento");

  if (restante === 0) {
    pararRelogio();
    acabouTempo();
  }
}

function acabouTempo() {
  if (respondeu) return;
  tempoEsgotou = true;
  if (typeof Efeito !== "undefined") Efeito.tempoAcabou();
  var lugar = partida[rodada];
  if (modo === "opcoes") marcarCerta(lugar);
  responder(false);
}

function responder(acertou) {
  var lugar = partida[rodada];
  respondeu = true;
  pararRelogio();
  if (modo === "digitar") {
    desenharForca(lugar, true); // mostra o nome completo
    desenharBanco();
    pegar("btn-letra").disabled = true;
  }

  pegar("relogio").classList.remove("esgotando");
  if (typeof Efeito !== "undefined") {
    if (acertou) Efeito.acerto(); else if (!tempoEsgotou) Efeito.erro();
  }
  if (acertou) pegar("moldura").classList.add("acertou"); // borda verde no Passeio e nas perguntas
  if (acertou) {
    var ganhou = calcularPontos();
    pontos = pontos + ganhou;
    acertos++;
    if (multiplicador === 2) rapidas++;
    pegar("chapeu-rodada").textContent = "Acertou!";
    pegar("mensagem").textContent = "Acertou! +" + ganhou + " pontos";
    pegar("resultado-rodada").className = "acerto";
    mostrarPilulas(pilulasPontos());
  } else {
    pegar("chapeu-rodada").textContent = tempoEsgotou ? "Acabou o tempo" : "Não foi dessa vez";
    pegar("mensagem").textContent = "Era: " + lugar.nome;
    pegar("resultado-rodada").className = "erro";
    mostrarPilulas([[tempoEsgotou ? "Acabou o tempo · 0" : "0", " pontos nesta rodada"]]);
  }
  // depois de responder, o tempo e a barra somem: a faixa do resultado já conta tudo
  pegar("painel").classList.add("respondido");
  // o tempo parou: o bônus e o "vale" deixam de valer
  pegar("relogio").classList.add("parado");

  // mostra a foto inteira no fim da rodada
  pegar("foto").style.transform = "scale(1)";
  pegar("btn-zoom").disabled = true;

  mostrarInfo(lugar);
  mostrar("btn-info");

  pegar("btn-proximo").textContent = rodada === TOTAL_RODADAS - 1 ? "Ver resultado"
    : (modo === "digitar" ? "Próxima pergunta" : "Próximo lugar");
  mostrar("btn-proximo");
  atualizarPlacar();
}

function proximaRodada() {
  rodada = rodada + 1;
  if (rodada < TOTAL_RODADAS) {
    mostrarRodada();
  } else {
    terminarPartida();
  }
}

// monta a parte de cima da tela final: medalha, estrelas, barra e números
function preencherFim(maximo) {
  var fracao = Math.min(1, pontos / maximo);
  var estrelas = fracao >= 0.7 ? 3 : fracao >= 0.4 ? 2 : pontos > 0 ? 1 : 0;
  var nome = usuarioAtual ? usuarioAtual.apelido : "Você";
  var titulos = ["Não foi dessa vez!", "Bom começo!", "Muito bem!", "Que vilaboense!"];
  var frases = [
    nome + ", acontece! Jogue de novo: cada rodada ensina um pouquinho mais sobre a cidade.",
    nome + ", você já está pegando o jeito. Mais uma partida e esse placar sobe!",
    nome + ", mandou bem! Você conhece bastante da Cidade de Goiás.",
    nome + ", parece até que mora em Goiás Velho! Agora é ir conhecer esses lugares de perto."
  ];
  pegar("fim-titulo").textContent = titulos[estrelas];
  pegar("resultado").textContent = frases[estrelas];
  pegar("fim-modo-nome").textContent = modo === "digitar" ? "Desafio Vilaboense" : "Passeio Turístico";
  pegar("fim-icone").src = modo === "digitar" ? "img/modos/desafio.svg?v=2" : "img/modos/passeio.svg";
  pegar("fim-medalha").innerHTML = medalhaSVG(pontos);
  pegar("pontos-final").textContent = pontos;
  pegar("fim-maximo").textContent = maximo;
  pegar("fim-acertos").textContent = acertos + " de " + TOTAL_RODADAS;
  pegar("fim-rapidas").textContent = rapidas;
  pegar("fim-rapidas-box").classList.toggle("escondido", rapidas === 0);
  var e = pegar("fim-estrelas");
  e.innerHTML = "";
  for (var i = 0; i < 3; i++) {
    var span = document.createElement("span");
    span.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,5 23.8,14.8 34.3,15.4 26.2,22 28.8,32.1 20,26.5 11.2,32.1 13.8,22 5.7,15.4 16.2,14.8"></polygon></svg>';
    if (i < estrelas) span.className = "acesa";
    span.style.animationDelay = (0.3 + i * 0.25) + "s";
    e.appendChild(span);
  }
  e.setAttribute("aria-label", estrelas + " de 3 estrelas");
  var barra = pegar("fim-barra-cheia");
  barra.style.width = "0%";
  setTimeout(function () { barra.style.width = Math.round(fracao * 100) + "%"; }, 150);
  // contagem dos pontos subindo
  var alvo = pontos, inicio = null, el = document.querySelector("#fim-medalha .medalha-num");
  function contar(t) {
    if (!inicio) inicio = t;
    var p = Math.min(1, (t - inicio) / 900);
    el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(contar);
  }
  requestAnimationFrame(contar);
}

function terminarPartida() {
  // Passeio: 8 fotos normais + 2 fotos 360° (valem dobrado); Desafio: 10 perguntas.
  // Tudo ×2 se responder rápido.
  var maximo = modo === "digitar" ? TOTAL_RODADAS * PONTOS_ZOOM[0] * 2
    : (8 * PONTOS_ZOOM[0] + 2 * PONTOS_ZOOM[0] * 2) * 2;
  preencherFim(maximo);
  pegar("curiosidade-fim").textContent = sortearCuriosidade();
  pegar("salvando").textContent = "Salvando no ranking...";
  modoRanking = modo; // o ranking abre no modo que acabou de ser jogado
  mostrarTela("tela-fim");
  if (typeof Efeito !== "undefined") Efeito.final();
  if (typeof conferirTitulosNovos !== "undefined") conferirTitulosNovos();

  Servidor.salvarResultado({
    uid: usuarioAtual.uid,
    apelido: usuarioAtual.apelido,
    avatar: usuarioAtual.avatar,
    pontos: pontos,
    modo: modo
  })
    .then(function () {
      pegar("salvando").textContent = "";
      mostrarRanking();
    })
    .catch(function (erro) {
      pegar("salvando").textContent = "Não foi possível salvar no ranking: " + traduzirErro(erro);
    });
}


// ---------- Zoom aleatório ----------

// cada lugar tem a foto principal e, às vezes, outrasFotos (cada uma com o seu crédito)
function sortearFoto(lugar) {
  var opcoes = [{ foto: lugar.foto, credito: lugar.credito, enquadrar: lugar.enquadrar, detalhes: lugar.detalhes }];
  (lugar.outrasFotos || []).forEach(function (f) {
    opcoes.push({ foto: f.foto, credito: f.credito, enquadrar: f.enquadrar, detalhes: f.detalhes || [] });
  });
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

function iniciarZoom(lugar) {
  var foto = pegar("foto");
  var x, y;

  if (lugar.detalhes.length > 0) {
    // sorteia um dos pontos de interesse marcados em dados.js
    var d = lugar.detalhes[Math.floor(Math.random() * lugar.detalhes.length)];
    x = d.x;
    y = d.y;
  } else {
    // sorteia um ponto longe das bordas
    x = sortear(20, 80);
    y = sortear(20, 80);
  }

  zoomInicial = sortear(3, 5);
  foto.style.transformOrigin = x + "% " + y + "%";
  foto.style.transform = "scale(" + zoomInicial + ")";

  // os detalhes foram marcados numa moldura de 1200x640; no celular a moldura
  // é mais estreita e corta outra parte da foto, então converte o ponto
  if (lugar.detalhes.length > 0) {
    var ponto = { x: x, y: y };
    var ajustar = function () {
      var p = pontoNaMoldura(foto, ponto, lugar.enquadrar);
      if (!p.dentro) {
        // o ponto sorteado ficou fora da tela (moldura em pé do celular): sorteia outro que apareça
        var visiveis = lugar.detalhes
          .map(function (d) { return pontoNaMoldura(foto, d, lugar.enquadrar); })
          .filter(function (q) { return q.dentro; });
        if (visiveis.length > 0) p = visiveis[Math.floor(Math.random() * visiveis.length)];
        else p = { x: sortear(30, 70), y: sortear(35, 70) }; // nenhum aparece: um ponto no meio da foto
      }
      foto.style.transformOrigin = p.x + "% " + p.y + "%";
    };
    if (foto.complete && foto.naturalWidth) ajustar();
    else foto.addEventListener("load", ajustar, { once: true });
  }
}

// onde a foto aparece numa moldura (object-fit: cover + object-position)
function encaixe(fotoL, fotoA, caixaL, caixaA, px, py) {
  var escala = Math.max(caixaL / fotoL, caixaA / fotoA);
  return {
    escala: escala,
    x: (caixaL - fotoL * escala) * px,
    y: (caixaA - fotoA * escala) * py
  };
}

// converte um ponto marcado na moldura de 1200x640 para a moldura da tela
function pontoNaMoldura(foto, ponto, enquadrar) {
  var fl = foto.naturalWidth, fa = foto.naturalHeight;
  var cl = foto.clientWidth, ca = foto.clientHeight;
  if (!fl || !fa || !cl || !ca) return ponto;
  var pos = (enquadrar || "50% 50%").split(" ").map(function (v) { return parseFloat(v) / 100; });
  var ref = encaixe(fl, fa, 1200, 640, pos[0], pos[1]);
  var tela = encaixe(fl, fa, cl, ca, pos[0], pos[1]);
  // ponto na foto original, em pixels
  var fx = (ponto.x / 100 * 1200 - ref.x) / ref.escala;
  var fy = (ponto.y / 100 * 640 - ref.y) / ref.escala;
  // o mesmo ponto na moldura da tela, em %
  var x = (fx * tela.escala + tela.x) / cl * 100;
  var y = (fy * tela.escala + tela.y) / ca * 100;
  return {
    x: Math.min(95, Math.max(5, x)),
    y: Math.min(95, Math.max(5, y)),
    // o detalhe aparece mesmo nesta moldura? (no celular, pontos do canto da foto ficam de fora)
    dentro: x >= 5 && x <= 95 && y >= 5 && y <= 95
  };
}

function afastarZoom() {
  if (respondeu || etapaZoom >= 2) return;
  etapaZoom = etapaZoom + 1;

  var foto = pegar("foto");
  if (etapaZoom === 1) {
    foto.style.transform = "scale(" + (zoomInicial + 1) / 2 + ")";
  } else {
    foto.style.transform = "scale(1)";
    pegar("btn-zoom").disabled = true;
  }
}


// ---------- Panorama 360° (Pannellum) ----------

function abrirPanorama(lugar) {
  if (visor360) {
    visor360.destroy(); // apaga o panorama da rodada anterior
  }
  visor360 = pannellum.viewer("panorama", {
    type: "equirectangular",
    panorama: lugar.foto360,
    autoLoad: true,
    showControls: true
  });
}


// ---------- Mapa (Google Maps ou, sem chave, Leaflet) ----------

// o recorte da cidade fica no config.js (LIMITES_CIDADE)
var LIMITES = LIMITES_CIDADE;

// Google Maps sem nomes de ruas, lugares nem ícones, nas cores do jogo
var ESTILO_GOOGLE = [
  { elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ visibility: "off" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#efe4cf" }] },
  { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#e6d6bb" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ visibility: "on" }, { color: "#c9dbb0" }] },
  { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#fffaf2" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#d4bf9a" }] },
  { featureType: "road.arterial", elementType: "geometry.fill", stylers: [{ color: "#f7e7a8" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#8fbcc4" }] }
];

var googlePronto = null; // promessa de carregamento do script do Google

function carregarGoogle() {
  if (!googlePronto) {
    googlePronto = new Promise(function (resolve, reject) {
      window.aoCarregarGoogle = resolve;
      var script = document.createElement("script");
      script.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(CHAVE_GOOGLE) + "&callback=aoCarregarGoogle";
      script.async = true;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return googlePronto;
}

function criarMapaGoogle() {
  mapa = new google.maps.Map(pegar("mapa"), {
    center: { lat: CENTRO[0], lng: CENTRO[1] },
    zoom: 16,
    minZoom: 15,
    maxZoom: 18,
    styles: ESTILO_GOOGLE,
    disableDefaultUI: true,
    zoomControl: true,
    clickableIcons: false,
    restriction: {
      latLngBounds: { north: LIMITES.norte, south: LIMITES.sul, west: LIMITES.oeste, east: LIMITES.leste },
      strictBounds: false
    }
  });
}

function criarMapaLeaflet() {
  // mapa com a cara do Geoiás, sem nomes (pra não entregar a resposta). Ver mapa-geoias.js
  mapa = criarMapaGeoias("mapa", { minZoom: 15, nomes: false });
}

// chama "depois" quando o mapa estiver pronto pra usar
function prepararMapa(depois) {
  if (mapa) {
    if (!CHAVE_GOOGLE) mapa.invalidateSize(); // o mapa estava escondido
    depois();
    return;
  }
  if (CHAVE_GOOGLE) {
    carregarGoogle().then(function () {
      criarMapaGoogle();
      depois();
    }).catch(function () {
      pegar("mensagem").textContent = "(Não foi possível carregar o Google Maps)";
    });
  } else {
    criarMapaLeaflet();
    depois();
  }
}

function centralizar(posicao) {
  if (CHAVE_GOOGLE) {
    mapa.setCenter({ lat: posicao[0], lng: posicao[1] });
    mapa.setZoom(16);
  } else {
    mapa.setView(posicao, 16);
  }
}

// mostra o caminho inteiro, do centro histórico até o lugar
function enquadrar(a, b) {
  if (CHAVE_GOOGLE) {
    var area = new google.maps.LatLngBounds();
    area.extend({ lat: a[0], lng: a[1] });
    area.extend({ lat: b[0], lng: b[1] });
    mapa.fitBounds(area, 40);
    google.maps.event.addListenerOnce(mapa, "idle", function () {
      if (mapa.getZoom() > 17) mapa.setZoom(17);
    });
  } else {
    mapa.fitBounds([a, b], { padding: [40, 40], maxZoom: 17 });
  }
}

// tira o avatar e o pino da rodada anterior e mostra o centro histórico
function limparMapa() {
  cancelAnimationFrame(animacaoBoneco);
  if (boneco) {
    boneco.remover();
    boneco = null;
  }
  centralizar(CENTRO);
}

function mostrarMapa() {
  var lugar = partida[rodada];
  if (!respondeu) {
    usouMapa = true;
  }
  pegar("btn-mapa").disabled = true;

  prepararMapa(function () {
    if (lugar.lat === null) {
      centralizar(CENTRO);
      colocarBoneco(CENTRO);
      pegar("mensagem").textContent = "(Coordenada deste lugar ainda não cadastrada)";
    } else {
      enquadrar(CENTRO, [lugar.lat, lugar.lng]);
      andarAte([lugar.lat, lugar.lng]);
    }
  });
}


// ---------- Bonequinho ----------
// Os dois mapas devolvem o mesmo "jeito" de boneco: { el, mover(posicao), remover() }

// o bonequinho: uma pessoinha de uma cor só (amarelo-ipê) com um brotinho
// na cabeça, sem roupa,
// cabelo ou acessório que diga se é menino ou menina.
// As perninhas e os bracinhos balançam quando ele anda (style.css)
function htmlDoBoneco() {
  var cor = "#f2c230";
  return '<span><svg viewBox="0 -12 44 66" width="36" height="54">' +
    // brotinho na cabeça (Goiás é natureza!)
    '<g class="broto contorno" fill="#6b8f3e">' +
    '<path d="M22 3 Q22 -3 22 -5" fill="none"/>' +
    '<path d="M22 -4 Q14 -11 9 -6 Q15 -1 22 -4 Z"/>' +
    '<path d="M22 -5 Q30 -12 35 -7 Q29 -2 22 -5 Z"/>' +
    '</g>' +
    '<g class="contorno" fill="' + cor + '">' +
    '<rect class="perna perna-1" x="14" y="39" width="7" height="12" rx="3.5"/>' +
    '<rect class="perna perna-2" x="23" y="39" width="7" height="12" rx="3.5"/>' +
    '<rect class="braco braco-1" x="5" y="25" width="7" height="12" rx="3.5"/>' +
    '<rect class="braco braco-2" x="32" y="25" width="7" height="12" rx="3.5"/>' +
    '<rect x="10" y="22" width="24" height="21" rx="10"/>' +   // corpinho
    '<circle cx="22" cy="14" r="12"/>' +                        // cabeça
    '</g>' +
    '<circle cx="18" cy="14" r="2" fill="#2b2118"/><circle cx="26" cy="14" r="2" fill="#2b2118"/>' +
    '<circle cx="15" cy="18.5" r="1.8" fill="#e8846b"/><circle cx="29" cy="18.5" r="1.8" fill="#e8846b"/>' +
    '<path d="M19.5 18.5 Q22 21 24.5 18.5" fill="none" stroke="#2b2118" stroke-width="1.5" stroke-linecap="round"/>' +
    '</svg></span>';
}

function criarBonecoLeaflet(posicao) {
  var icone = L.divIcon({
    className: "boneco",
    html: htmlDoBoneco(),
    iconSize: [36, 54],
    iconAnchor: [18, 53]   // os pés do boneco ficam em cima do ponto
  });
  var marcador = L.marker(posicao, { icon: icone, interactive: false }).addTo(mapa);
  return {
    el: marcador.getElement(),
    mover: function (p) { marcador.setLatLng(p); },
    remover: function () { mapa.removeLayer(marcador); }
  };
}

function criarBonecoGoogle(posicao) {
  var div = document.createElement("div");
  div.className = "boneco boneco-google";
  div.innerHTML = htmlDoBoneco();

  var camada = new google.maps.OverlayView();
  camada.onAdd = function () {
    this.getPanes().overlayLayer.appendChild(div);
  };
  camada.draw = function () {
    var projecao = this.getProjection();
    if (!projecao) return;
    var ponto = projecao.fromLatLngToDivPixel(new google.maps.LatLng(posicao[0], posicao[1]));
    div.style.left = (ponto.x - 18) + "px";
    div.style.top = (ponto.y - 53) + "px";
  };
  camada.onRemove = function () {
    div.remove();
  };
  camada.setMap(mapa);

  return {
    el: div,
    mover: function (p) { posicao = p; camada.draw(); },
    remover: function () { camada.setMap(null); }
  };
}

function colocarBoneco(posicao) {
  cancelAnimationFrame(animacaoBoneco);
  if (boneco) {
    boneco.remover();
  }
  boneco = CHAVE_GOOGLE ? criarBonecoGoogle(posicao) : criarBonecoLeaflet(posicao);
  return boneco.el;
}

// o boneco sai do centro histórico e caminha até o destino
function andarAte(destino) {
  var el = colocarBoneco(CENTRO);
  var duracao = 2200; // milissegundos
  var comeco = null;

  el.classList.add("andando");
  if (destino[1] > CENTRO[1]) {
    el.classList.add("virado"); // destino fica a leste: boneco olha pra direita
  }

  function passo(agora) {
    if (comeco === null) comeco = agora;
    var t = Math.min((agora - comeco) / duracao, 1);
    var suave = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // acelera e freia
    boneco.mover([
      CENTRO[0] + (destino[0] - CENTRO[0]) * suave,
      CENTRO[1] + (destino[1] - CENTRO[1]) * suave
    ]);
    if (t < 1) {
      animacaoBoneco = requestAnimationFrame(passo);
    } else {
      el.classList.remove("andando");
      el.classList.add("chegou");
    }
  }
  animacaoBoneco = requestAnimationFrame(passo);
}


// ---------- Botão "i" ----------

// abre/fecha a curiosidade; aberto, o "i" para de balançar e fica clarinho
function alternarInfo() {
  var fechado = pegar("info").classList.toggle("escondido");
  pegar("btn-info").classList.toggle("aberto", !fechado);
  pegar("btn-info").setAttribute("aria-expanded", fechado ? "false" : "true");
}


// ---------- Ligando os botões ----------

pegar("btn-opcoes").addEventListener("click", function () { iniciarPartida("opcoes"); });
pegar("btn-digitar").addEventListener("click", function () { iniciarPartida("digitar"); });
pegar("btn-novamente").addEventListener("click", function () { iniciarPartida(modo); });
pegar("btn-outro-jogo").addEventListener("click", function () { mostrarTela("tela-inicio"); });
pegar("form-digitar").addEventListener("submit", conferirDigitado);
// digitando: as fichas voltam pro banco e o que foi digitado aparece nos espaços
pegar("campo").addEventListener("input", function () {
  if (respondeu || modo !== "digitar") return;
  var lugar = partida[rodada];
  if (montadas.length > 0) {
    montadas.forEach(function (m) { banco[m].usada = false; });
    montadas = [];
    desenharBanco();
  }
  preenchidas = {};
  var digitadas = pegar("campo").value.split("").filter(ehLetra);
  var k = 0;
  for (var p = 0; p < lugar.nome.length && k < digitadas.length; p++) {
    if (!ehLetra(lugar.nome[p])) continue;
    preenchidas[p] = digitadas[k].toUpperCase();
    k++;
  }
  desenharForca(lugar, false);
});
pegar("btn-zoom").addEventListener("click", afastarZoom);
pegar("btn-mapa").addEventListener("click", mostrarMapa);
pegar("btn-letra").addEventListener("click", abrirLetra);
pegar("btn-info").addEventListener("click", alternarInfo);
pegar("btn-proximo").addEventListener("click", proximaRodada);

// "Início" no menu do topo
pegar("btn-inicio").addEventListener("click", function () {
  if (usuarioAtual) mostrarTela("tela-inicio");
});

// "Calendário" no menu do topo
pegar("btn-extra").addEventListener("click", function () {
  if (!usuarioAtual) return;
  mostrarTela("tela-extra");
  irParaFoto(proximoEvento()); // abre no próximo evento a partir de hoje
});

// clicar no logo ou no nome "Geoiás" volta para o início
pegar("btn-home").addEventListener("click", function (evento) {
  evento.preventDefault(); // não deixa o link mudar o endereço da página
  if (usuarioAtual) {
    mostrarTela("tela-inicio");
  }
});

// avisa na tela inicial se faltar lugar cadastrado
var problema = verificarDados();
if (problema !== "") {
  pegar("aviso-dados").textContent = problema;
  pegar("btn-opcoes").disabled = true;
  pegar("btn-digitar").disabled = true;
}


// ---------- Menu fixo ----------
// quando a página rola, o menu ganha sombra (style.css: header.rolou)
window.addEventListener("scroll", function () {
  pegar("topo").classList.toggle("rolou", window.scrollY > 10);
});

// bloqueia arrastar imagens (no Firefox o CSS não basta)
document.addEventListener("dragstart", function (e) {
  if (e.target.tagName === "IMG") e.preventDefault();
});



// ===== Menu do celular (☰) =====
(function () {
  var topo = pegar("topo");
  var botao = pegar("btn-menu");
  function fechar() {
    topo.classList.remove("menu-aberto");
    botao.setAttribute("aria-expanded", "false");
    botao.setAttribute("aria-label", "Abrir o menu");
  }
  botao.addEventListener("click", function (e) {
    e.stopPropagation();
    var abrir = !topo.classList.contains("menu-aberto");
    topo.classList.toggle("menu-aberto", abrir);
    botao.setAttribute("aria-expanded", abrir ? "true" : "false");
    botao.setAttribute("aria-label", abrir ? "Fechar o menu" : "Abrir o menu");
  });
  // escolheu uma opção (menos a música) ou tocou fora: fecha
  topo.addEventListener("click", function (e) {
    var b = e.target.closest("button, a");
    if (b && b !== botao && b.id !== "btn-musica") fechar();
  });
  document.addEventListener("click", function (e) {
    if (!topo.contains(e.target)) fechar();
  });
})();
