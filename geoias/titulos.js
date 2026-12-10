// ============================================
// TÍTULOS: conquistas que aparecem embaixo do nome, no perfil
//
// Cada título tem um nível (bronze, prata ou ouro), um ícone e uma regra.
// A regra recebe os "dados" do jogador (montados em dadosDosTitulos) e
// diz se ele já conquistou. O título escolhido fica salvo no perfil
// (campo "titulo") e aparece para todo mundo que abrir o perfil.
// ============================================

// ícones de traço simples (viewBox 24x24)
var ICONES_TITULO = {
  pino: '<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>',
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  rota: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
  livro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  pena: '<path d="M20 4C12 4 6 10 6 18l-2 2"/><path d="M20 4c0 8-6 12-12 12"/><path d="M10 12h5"/>',
  livros: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16 5l3.8-1 3 15.4-3.8 1z" transform="translate(-2 0)"/>',
  peca: '<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7H3V3h7z"/>',
  pincel: '<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 1.5-1 3-1 3s5 0 7-2c1.5-1.5 1.5-3 2-3"/>',
  azulejo: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="3.5"/>',
  vela: '<path d="M9 21h6V10H9z"/><path d="M12 10V8"/><path d="M12 2c2 2 2 4 0 5-2-1-2-3 0-5z"/>',
  tocha: '<path d="M10 11h4l-1 10h-2z"/><path d="M12 2c3 3 3.5 6 0 9-3.5-3-3-6 0-9z"/>',
  chama: '<path d="M12 22c-4 0-7-3-7-7 0-4 3-6 4-10 2 2 3 4 3 6 1-1 2-2 2-4 2 2 5 5 5 8 0 4-3 7-7 7z"/>',
  pegada: '<ellipse cx="8" cy="15" rx="3" ry="5"/><ellipse cx="16" cy="9" rx="3" ry="5"/>',
  onda: '<path d="M2 9c3-3 5-3 8 0s5 3 8 0 3-2 4-2"/><path d="M2 16c3-3 5-3 8 0s5 3 8 0 3-2 4-2"/>'
};

var TITULOS = [
  { id: "visitante", nome: "Visitante de Vila Boa", nivel: "bronze", icone: "pino", jogo: "Para todo mundo",
    dica: "Ao criar a conta", regra: function () { return true; } },
  { id: "coracao", nome: "Vilaboense de coração", nivel: "ouro", icone: "coracao", jogo: "Para todo mundo",
    dica: "Jogue os 4 jogos", regra: function (d) { return d.modos.opcoes && d.modos.digitar && d.modos.fogareu && d.qcQuadros > 0; } },

  { id: "turista", nome: "Turista de primeira viagem", nivel: "bronze", icone: "camera", jogo: "Passeio Turístico",
    dica: "Jogue uma partida", regra: function (d) { return !!d.modos.opcoes; } },
  { id: "guia", nome: "Guia do Centro Histórico", nivel: "prata", icone: "mapa", jogo: "Passeio Turístico",
    dica: "Faça 80 pontos", regra: function (d) { return d.melhor.opcoes >= 80; } },
  { id: "beco", nome: "Conhece cada beco", nivel: "ouro", icone: "rota", jogo: "Passeio Turístico",
    dica: "Faça 100 pontos", regra: function (d) { return d.melhor.opcoes >= 100; } },

  { id: "faro", nome: "Faro pra história", nivel: "bronze", icone: "livro", jogo: "Desafio Vilaboense",
    dica: "Jogue uma partida", regra: function (d) { return !!d.modos.digitar; } },
  { id: "cronista", nome: "Cronista de Vila Boa", nivel: "prata", icone: "pena", jogo: "Desafio Vilaboense",
    dica: "Faça 80 pontos", regra: function (d) { return d.melhor.digitar >= 80; } },
  { id: "memoria", nome: "Memória viva da cidade", nivel: "ouro", icone: "livros", jogo: "Desafio Vilaboense",
    dica: "Faça 100 pontos", regra: function (d) { return d.melhor.digitar >= 100; } },

  { id: "peca", nome: "Peça por peça", nivel: "bronze", icone: "peca", jogo: "Quebra-cabeça",
    dica: "Monte um quadro", regra: function (d) { return d.qcQuadros >= 1; } },
  { id: "acervo", nome: "Acervo completo", nivel: "prata", icone: "pincel", jogo: "Quebra-cabeça",
    dica: "Monte todos os quadros", regra: function (d) { return d.qcQuadros >= d.qcTotal; } },
  { id: "azulejista", nome: "Olho de azulejista", nivel: "ouro", icone: "azulejo", jogo: "Quebra-cabeça",
    dica: "Monte um quadro no Difícil", regra: function (d) { return d.qcDificil; } },

  { id: "aprendiz", nome: "Farricoco aprendiz", nivel: "bronze", icone: "vela", jogo: "Corrida do Fogaréu",
    dica: "Corra 100 m", regra: function (d) { return d.melhor.fogareu >= 100; } },
  { id: "tocha", nome: "Tocha firme", nivel: "prata", icone: "tocha", jogo: "Corrida do Fogaréu",
    dica: "Corra 500 m", regra: function (d) { return d.melhor.fogareu >= 500; } },
  { id: "chama", nome: "Chama do Fogaréu", nivel: "ouro", icone: "chama", jogo: "Corrida do Fogaréu",
    dica: "Corra 1.500 m", regra: function (d) { return d.melhor.fogareu >= 1500; } },

  { id: "pedra", nome: "Pé na pedra", nivel: "bronze", icone: "pegada", jogo: "Sobre a cidade",
    dica: "Ganhe 1 selo de check-in", regra: function (d) { return d.selos >= 1; } },
  { id: "rio", nome: "Passos no Rio Vermelho", nivel: "prata", icone: "onda", jogo: "Sobre a cidade",
    dica: "Ganhe 5 selos de check-in", regra: function (d) { return d.selos >= 5; } }
];

var TITULO_PADRAO = "visitante";

function acharTitulo(id) {
  return TITULOS.filter(function (t) { return t.id === id; })[0] || null;
}

// desenha o selinho do título dentro de um elemento
function desenharTitulo(elemento, id) {
  var t = acharTitulo(id) || acharTitulo(TITULO_PADRAO);
  elemento.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONES_TITULO[t.icone] + "</svg>";
  var nome = document.createElement("span");
  nome.textContent = t.nome;
  elemento.appendChild(nome);
  elemento.className = "titulo-selo " + t.nivel;
  elemento.title = "Título " + t.nivel;
}

// junta o que o jogador já fez (só para o próprio jogador)
function dadosDosTitulos(uid) {
  var dados = { modos: {}, melhor: { opcoes: 0, digitar: 0, fogareu: 0 }, qcQuadros: 0, qcTotal: 1, qcDificil: false, selos: 0 };
  // quebra-cabeça: as melhores pontuações ficam guardadas por quadro e nível
  try {
    var melhores = JSON.parse(localStorage.getItem("geoias-qc-pontos-" + uid)) || {};
    var nomes = {};
    Object.keys(melhores).forEach(function (k) {
      var partes = k.split("|");
      nomes[partes[0]] = true;
      if (partes[1] === "8") dados.qcDificil = true;
    });
    dados.qcQuadros = Object.keys(nomes).length;
  } catch (e) {}
  if (typeof QUADROS !== "undefined") dados.qcTotal = QUADROS.length;
  try {
    var recorde = Number(localStorage.getItem("geoias-recorde-fogareu")) || 0;
    dados.melhor.fogareu = recorde;
    if (recorde > 0) dados.modos.fogareu = true;
  } catch (e) {}

  var partidas = Servidor.resultadosDe(uid).then(function (lista) {
    lista.forEach(function (r) {
      dados.modos[r.modo] = true;
      if (r.modo in dados.melhor) dados.melhor[r.modo] = Math.max(dados.melhor[r.modo], r.pontos);
    });
  }).catch(function () {});
  var visitas = Servidor.lerVisitas(uid).then(function (lista) {
    dados.selos = (lista || []).length;
  }).catch(function () {});
  return Promise.all([partidas, visitas]).then(function () { return dados; });
}

function titulosConquistados(dados) {
  return TITULOS.filter(function (t) { return t.regra(dados); }).map(function (t) { return t.id; });
}

// no próprio perfil, o selinho embaixo do nome abre um painel pequeno
// com os títulos conquistados (e, escondidos, os que faltam)
function mostrarTitulos(uid, escolhido) {
  var ehMeu = usuarioAtual && uid === usuarioAtual.uid;
  var selo = pegar("perfil-titulo");
  selo.disabled = !ehMeu;
  if (ehMeu) {
    selo.title = "Trocar título";
    selo.classList.add("trocavel");
  }
  esconder("painel-titulos");
  if (!ehMeu) return;
  dadosDosTitulos(uid).then(function (dados) {
    if (perfilAberto !== uid) return;
    var tem = titulosConquistados(dados);
    marcarTitulosVistos(uid, tem);
    pegar("titulos-contagem").textContent = tem.length + " de " + TITULOS.length + " conquistados";
    var lista = pegar("lista-titulos"), faltam = pegar("lista-titulos-faltam");
    lista.innerHTML = ""; faltam.innerHTML = "";
    TITULOS.forEach(function (t) {
      var conquistado = tem.indexOf(t.id) !== -1;
      var b = document.createElement("button");
      b.type = "button";
      desenharTitulo(b, t.id);
      if (conquistado) {
        if (t.id === escolhido) b.classList.add("escolhido");
        b.title = t.id === escolhido ? "Usando agora" : "Usar este título";
        b.addEventListener("click", function () { escolherTitulo(t.id); });
        lista.appendChild(b);
      } else {
        b.disabled = true;
        b.classList.add("bloqueado");
        var linha = document.createElement("span");
        linha.className = "titulo-falta";
        var dica = document.createElement("small");
        dica.textContent = t.dica;
        linha.appendChild(b);
        linha.appendChild(dica);
        faltam.appendChild(linha);
      }
    });
    var n = TITULOS.length - tem.length;
    pegar("titulos-faltam-resumo").textContent = n ? "Ver como ganhar os outros " + n : "Você tem todos!";
  });
}

function escolherTitulo(id) {
  if (!usuarioAtual) return;
  Servidor.salvarTitulo(usuarioAtual.uid, id).then(function () {
    usuarioAtual.titulo = id;
    desenharTitulo(pegar("perfil-titulo"), id);
    mostrar("perfil-titulo");
    pegar("perfil-titulo").classList.add("trocavel");
    esconder("painel-titulos");
  }).catch(function (erro) {
    pegar("perfil-status").textContent = traduzirErro(erro);
  });
}

// ---------- aviso de título novo ----------
function chaveVistos(uid) { return "geoias-titulos-vistos-" + uid; }

function marcarTitulosVistos(uid, ids) {
  try { localStorage.setItem(chaveVistos(uid), JSON.stringify(ids)); } catch (e) {}
}

// chame depois de uma partida: se apareceu título novo, mostra um aviso
function conferirTitulosNovos() {
  if (!usuarioAtual) return;
  var uid = usuarioAtual.uid;
  setTimeout(function () {
    dadosDosTitulos(uid).then(function (dados) {
      var tem = titulosConquistados(dados);
      var vistos = null;
      try { vistos = JSON.parse(localStorage.getItem(chaveVistos(uid))); } catch (e) {}
      marcarTitulosVistos(uid, tem);
      if (!vistos) return; // primeira vez: só guarda, sem aviso
      var novos = tem.filter(function (id) { return vistos.indexOf(id) === -1; });
      novos.forEach(function (id, i) { setTimeout(function () { avisoTitulo(id); }, i * 2600); });
    });
  }, 900);
}

function avisoTitulo(id) {
  var t = acharTitulo(id);
  if (!t) return;
  var aviso = document.createElement("div");
  aviso.className = "aviso-titulo";
  aviso.setAttribute("role", "status");
  var texto = document.createElement("p");
  texto.textContent = "Título novo!";
  var selo = document.createElement("span");
  desenharTitulo(selo, id);
  var dica = document.createElement("small");
  dica.textContent = "Escolha ele no seu perfil";
  aviso.appendChild(texto);
  aviso.appendChild(selo);
  aviso.appendChild(dica);
  document.body.appendChild(aviso);
  if (typeof Efeito !== "undefined") Efeito.final();
  setTimeout(function () { aviso.classList.add("saindo"); }, 3800);
  setTimeout(function () { aviso.remove(); }, 4400);
}

pegar("perfil-titulo").addEventListener("click", function () {
  if (this.disabled) return;
  var painel = pegar("painel-titulos");
  painel.classList.toggle("escondido");
  if (!painel.classList.contains("escondido")) painel.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
pegar("fechar-titulos").addEventListener("click", function () { esconder("painel-titulos"); });
