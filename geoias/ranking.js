// ============================================
// RANKING: diário, semanal, mensal e total
// ============================================

var periodoRanking = "dia"; // aba aberta
var modoRanking = "opcoes"; // "opcoes" = Passeio Turístico, "digitar" = Desafio Vilaboense, "fogareu" = Corrida do Fogaréu
var pedidoRanking = 0;      // ignora respostas atrasadas quando a aba muda rápido

// data a partir da qual uma partida conta no período escolhido
function inicioDoPeriodo(periodo) {
  var hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  if (periodo === "dia") {
    return hoje;
  }
  if (periodo === "semana") {
    var diasDesdeSegunda = (hoje.getDay() + 6) % 7; // semana começa na segunda
    hoje.setDate(hoje.getDate() - diasDesdeSegunda);
    return hoje;
  }
  if (periodo === "mes") {
    hoje.setDate(1);
    return hoje;
  }
  return null; // total: desde sempre
}

// melhor pontuação de cada jogador, do maior para o menor (empate: quem fez antes)
function montarRanking(resultados) {
  var melhores = {};
  resultados.forEach(function (r) {
    var atual = melhores[r.uid];
    if (!atual || r.pontos > atual.pontos) {
      melhores[r.uid] = r;
    }
  });
  return Object.keys(melhores)
    .map(function (uid) { return melhores[uid]; })
    .sort(function (a, b) {
      return b.pontos - a.pontos || a.data - b.data;
    });
}

// todos os rankings mostram só o Top 5
var TAMANHO_DO_TOP = 5;

// medalhinhas do 1º, 2º e 3º lugar
var MEDALHAS = ["img/medalhas/ouro.svg", "img/medalhas/prata.svg", "img/medalhas/bronze.svg"];

function desenharRanking(ranking) {
  var lista = pegar("lista-ranking");
  lista.innerHTML = "";

  ranking.forEach(function (r, posicao) {
    var item = document.createElement("li");
    if (posicao < 3) {
      var medalha = document.createElement("img");
      medalha.className = "medalha";
      medalha.src = MEDALHAS[posicao];
      medalha.alt = (posicao + 1) + "º lugar";
      item.classList.add("com-medalha");
      item.appendChild(medalha);
    }
    if (usuarioAtual && r.uid === usuarioAtual.uid) {
      item.classList.add("eu");
    }
    item.title = "Ver perfil";
    item.addEventListener("click", function () { abrirPerfil(r.uid); });

    var avatar = document.createElement("span");
    avatar.className = "avatar pequeno";
    desenharAvatar(avatar, r.avatar);
    var nome = document.createElement("span");
    nome.className = "nome-ranking";
    nome.textContent = r.apelido;
    var pts = document.createElement("span");
    pts.className = "pontos-ranking";
    pts.textContent = r.pontos + (r.modo === "fogareu" ? " m" : " pts"); // a corrida conta em metros

    item.appendChild(avatar);
    item.appendChild(nome);
    item.appendChild(pts);
    lista.appendChild(item);
  });

  pegar("ranking-status").textContent = ranking.length === 0
    ? "Ninguém jogou nesse período ainda. Seja o primeiro!"
    : "";
}

function mostrarRanking(usarGuardado) {
  if (!usarGuardado) guardaRanking = {}; // abrir a tela busca de novo; só a troca de aba usa o guardado
  mostrar("ranking");
  document.querySelectorAll(".aba").forEach(function (aba) {
    aba.classList.toggle("ativa", aba.dataset.periodo === periodoRanking);
  });
  document.querySelectorAll(".modo-ranking").forEach(function (botao) {
    botao.classList.toggle("ativo", botao.dataset.modo === modoRanking);
  });

  var meuPedido = ++pedidoRanking;
  // não pisca: a lista atual fica (clarinha) e o "Carregando..." só aparece se demorar
  pegar("lista-ranking").classList.add("atualizando");
  var avisoDemora = setTimeout(function () {
    if (meuPedido !== pedidoRanking) return;
    pegar("lista-ranking").innerHTML = "";
    pegar("ranking-status").textContent = "Carregando...";
  }, 400);

  lerResultadosGuardados(periodoRanking)
    .then(function (resultados) {
      clearTimeout(avisoDemora);
      if (meuPedido !== pedidoRanking) return;
      pegar("lista-ranking").classList.remove("atualizando");
      // cada modo tem o seu ranking, porque a dificuldade é diferente
      var doModo = resultados.filter(function (r) { return r.modo === modoRanking; });
      var todos = montarRanking(doModo);
      pegar("ranking-top").textContent = todos.length > 0 ? "🏆 Top " + TAMANHO_DO_TOP : "";
      desenharRanking(todos.slice(0, TAMANHO_DO_TOP));
    })
    .catch(function (erro) {
      clearTimeout(avisoDemora);
      if (meuPedido !== pedidoRanking) return;
      pegar("lista-ranking").classList.remove("atualizando");
      pegar("lista-ranking").innerHTML = "";
      pegar("ranking-status").textContent = traduzirErro(erro);
    });
}

// guarda o que veio do servidor por 30 segundos: trocar de aba ou de modo não busca tudo de novo
var guardaRanking = {};
function lerResultadosGuardados(periodo) {
  var g = guardaRanking[periodo];
  if (g && Date.now() - g.quando < 30000) return Promise.resolve(g.lista);
  return Servidor.lerResultados(inicioDoPeriodo(periodo)).then(function (lista) {
    guardaRanking[periodo] = { quando: Date.now(), lista: lista };
    return lista;
  });
}

document.querySelectorAll(".aba").forEach(function (aba) {
  aba.addEventListener("click", function () {
    periodoRanking = aba.dataset.periodo;
    mostrarRanking(true);
  });
});

document.querySelectorAll(".modo-ranking").forEach(function (botao) {
  botao.addEventListener("click", function () {
    modoRanking = botao.dataset.modo;
    mostrarRanking(true);
  });
});

// partida nova salva: esquece o que estava guardado para o ranking já mostrar a pontuação
(function () {
  var salvarOriginal = Servidor.salvarResultado;
  Servidor.salvarResultado = function (r) {
    guardaRanking = {};
    // quem acabou de jogar vê o ranking daquele modo, já com a partida nova
    if (r && r.modo) modoRanking = r.modo;
    return salvarOriginal.apply(Servidor, arguments).then(function (x) {
      guardaRanking = {};
      if (!pegar("ranking").classList.contains("escondido")) mostrarRanking();
      return x;
    });
  };
})();
