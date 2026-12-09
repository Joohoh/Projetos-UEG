// nome, ícone e unidade de cada modo de jogo, pra lista de partidas
var MODOS_PERFIL = {
  opcoes: { nome: "Passeio Turístico", icone: "img/modos/passeio.svg", unidade: " pts" },
  digitar: { nome: "Desafio Vilaboense", icone: "img/modos/desafio.svg", unidade: " pts" },
  quebra: { nome: "Quebra-cabeça (total)", icone: "img/modos/quebra.svg", unidade: " pts" },
  fogareu: { nome: "Corrida do Fogaréu", icone: "img/modos/fogareu.svg", unidade: " m" }
};

// ============================================
// PERFIL: avatar, apelido, cidade e estatísticas do jogador
// ============================================

var perfilAberto = null; // uid do perfil na tela

function formatarData(data) {
  return data ? data.toLocaleDateString("pt-BR") : "";
}

function abrirPerfil(uid) {
  perfilAberto = uid;
  mostrarTela("tela-perfil");

  pegar("perfil-apelido").textContent = "Carregando...";
  pegar("perfil-avatar").textContent = "";
  pegar("perfil-cidade").textContent = "";
  pegar("perfil-desde").textContent = "";
  pegar("perfil-partidas").innerHTML = "";
  pegar("perfil-status").textContent = "";
  ["num-partidas", "num-melhor", "num-selos"].forEach(function (id) {
    pegar(id).textContent = "–";
  });
  esconder("form-editar");
  // no próprio perfil, clicar na foto abre a troca de foto
  var ehMeu = usuarioAtual && uid === usuarioAtual.uid;
  pegar("perfil-avatar").disabled = !ehMeu;
  pegar("perfil-avatar").title = ehMeu ? "Trocar foto" : "";
  if (ehMeu) {
    mostrar("area-editar");
    mostrar("btn-editar");
  } else {
    esconder("area-editar");
    esconder("btn-editar");
  }

  Servidor.lerPerfil(uid)
    .then(function (p) {
      if (uid !== perfilAberto) return;
      if (!p) {
        pegar("perfil-apelido").textContent = "Jogador não encontrado";
        return;
      }
      pegar("perfil-apelido").textContent = p.apelido;
      desenharAvatar(pegar("perfil-avatar"), p.avatar);
      pegar("perfil-cidade").textContent = p.cidade ? "📍 " + p.cidade : "";
      pegar("perfil-desde").textContent = p.criadoEm ? "Jogando desde " + formatarData(p.criadoEm) : "";
    })
    .catch(function (erro) {
      pegar("perfil-status").textContent = traduzirErro(erro);
    });

  carregarEstatisticas(uid);
  mostrarSelos(uid); // em selos.js
}

function carregarEstatisticas(uid) {
  Servidor.resultadosDe(uid)
    .then(function (partidas) {
      if (uid !== perfilAberto) return;
      partidas.sort(function (a, b) { return b.data - a.data; }); // mais recente primeiro

      var total = partidas.length;
      // "melhor pontuação" só das partidas do Passeio e do Desafio
      // (a corrida conta em metros e o quebra-cabeça é um total que vai somando)
      var melhor = partidas.reduce(function (m, r) { return r.modo === "opcoes" || r.modo === "digitar" ? Math.max(m, r.pontos) : m; }, 0);
      // recorde de cada modo, pra marcar o troféu certo na lista
      var recordeDoModo = {};
      partidas.forEach(function (r) { recordeDoModo[r.modo] = Math.max(recordeDoModo[r.modo] || 0, r.pontos); });

      pegar("num-partidas").textContent = total;
      pegar("num-melhor").textContent = melhor;

      var lista = pegar("perfil-partidas");
      lista.innerHTML = "";
      // cada partida vira uma linha: ícone do modo, nome e data, e os pontos à direita
      partidas.slice(0, 5).forEach(function (r) {
        var info = MODOS_PERFIL[r.modo] || MODOS_PERFIL.opcoes;
        var item = document.createElement("li");
        if (r.pontos === recordeDoModo[r.modo] && r.pontos > 0) item.className = "recorde";

        var icone = document.createElement("img");
        icone.src = info.icone;
        icone.alt = "";

        var texto = document.createElement("div");
        var nome = document.createElement("strong");
        nome.textContent = info.nome;
        var data = document.createElement("span");
        data.textContent = formatarData(r.data) + (item.className ? " · seu recorde! 🏆" : "");
        texto.appendChild(nome);
        texto.appendChild(data);

        var placar = document.createElement("b");
        placar.textContent = r.pontos + info.unidade;

        item.appendChild(icone);
        item.appendChild(texto);
        item.appendChild(placar);
        lista.appendChild(item);
      });
      if (total === 0) {
        pegar("perfil-status").textContent = "Nenhuma partida ainda.";
      }
    })
    .catch(function (erro) {
      pegar("perfil-status").textContent = traduzirErro(erro);
    });
}


// ---------- Editar o próprio perfil ----------

function abrirEdicao() {
  pegar("edit-apelido").value = usuarioAtual.apelido;
  pegar("edit-cidade").value = usuarioAtual.cidade;
  pegar("edit-nome").value = "";
  pegar("edit-sobrenome").value = "";
  pegar("erro-editar").textContent = "";
  montarAvatares("edit-avatares", usuarioAtual.avatar, trocarFoto);
  esconder("btn-editar");
  mostrar("form-editar");
  pegar("form-editar").scrollIntoView({ behavior: "smooth", block: "start" });

  // o nome completo fica na parte privada
  Servidor.lerPrivado(usuarioAtual.uid).then(function (privado) {
    if (privado && privado.nome) {
      pegar("edit-nome").value = privado.nome;
    }
    if (privado && privado.sobrenome) {
      pegar("edit-sobrenome").value = privado.sobrenome;
    }
  });
}

// a foto troca e salva na hora, sem precisar clicar em "Salvar"
function trocarFoto(codigo) {
  var anterior = usuarioAtual.avatar;
  usuarioAtual.avatar = codigo;
  desenharAvatar(pegar("perfil-avatar"), codigo);
  atualizarTopo();
  pegar("erro-editar").textContent = "";

  Servidor.salvarAvatar(usuarioAtual.uid, codigo)
    .then(function () {
      pegar("perfil-status").textContent = "Foto trocada!";
    })
    .catch(function (erro) {
      // deu errado: volta a foto de antes
      usuarioAtual.avatar = anterior;
      desenharAvatar(pegar("perfil-avatar"), anterior);
      atualizarTopo();
      pegar("erro-editar").textContent = "Não foi possível trocar a foto: " + traduzirErro(erro);
    });
}

function salvarEdicao(evento) {
  evento.preventDefault();
  var publico = {
    apelido: pegar("edit-apelido").value.trim(),
    cidade: pegar("edit-cidade").value.trim(),
    avatar: pegar("edit-avatares").dataset.escolhido
  };
  var nomes = {
    nome: pegar("edit-nome").value.trim(),
    sobrenome: pegar("edit-sobrenome").value.trim()
  };

  var problema = conferirApelido(publico.apelido);
  if (!problema && textoOfensivo(publico.cidade)) problema = "Confira o nome da cidade.";
  if (!problema && nomes.nome.length < 2) problema = "Digite seu nome.";
  if (!problema && nomes.sobrenome.length < 2) problema = "Digite seu sobrenome.";
  pegar("erro-editar").textContent = problema;
  if (problema) return;

  travar("form-editar", true);
  Servidor.salvarPerfil(usuarioAtual.uid, publico, nomes)
    .then(function () {
      usuarioAtual.apelido = publico.apelido;
      usuarioAtual.cidade = publico.cidade;
      usuarioAtual.avatar = publico.avatar;
      atualizarTopo();
      abrirPerfil(usuarioAtual.uid);
    })
    .catch(function (erro) {
      pegar("erro-editar").textContent = traduzirErro(erro);
    })
    .then(function () {
      travar("form-editar", false);
    });
}


// ---------- Ligando os botões ----------

pegar("btn-meu-perfil").addEventListener("click", function () { abrirPerfil(usuarioAtual.uid); });
pegar("btn-editar").addEventListener("click", abrirEdicao);
pegar("perfil-avatar").addEventListener("click", abrirEdicao);
pegar("btn-cancelar-editar").addEventListener("click", function () {
  esconder("form-editar");
  mostrar("btn-editar");
});
pegar("form-editar").addEventListener("submit", salvarEdicao);
