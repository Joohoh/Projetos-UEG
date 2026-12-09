// ============================================
// SELOS DE VIAGEM: aparecem no perfil
//
// Cada lugar do dados.js vira um selo. O selo só fica colorido quando a
// pessoa fez o check-in naquele lugar (GPS + foto, na tela Sobre a cidade).
// Dentro do selo aparece a foto que a pessoa tirou lá, com um carimbo e a data.
//
// Por enquanto os selos aparecem só no próprio perfil, porque as visitas
// (e as fotos) são particulares de cada pessoa.
// ============================================

// cores dos selos, uma para cada lugar (vai repetindo se tiver mais lugares)
var CORES_SELO = ["#a8442a", "#2f5a8a", "#3f5e3a", "#c9862a", "#7a2a7f"];

function mostrarSelos(uid) {
  var ehMeu = usuarioAtual && uid === usuarioAtual.uid;
  if (!ehMeu) {
    esconder("area-selos");
    return;
  }
  mostrar("area-selos");
  pegar("lista-selos").innerHTML = "";
  pegar("selos-contagem").textContent = "";

  Servidor.lerVisitas(uid)
    .then(function (lista) {
      if (uid !== perfilAberto) return; // a pessoa já mudou de tela
      var visitadas = {};
      lista.forEach(function (v) { visitadas[v.lugar] = v; });
      desenharSelos(visitadas);
    })
    .catch(function (erro) {
      pegar("selos-contagem").textContent = traduzirErro(erro);
    });
}

function desenharSelos(visitadas) {
  var caixa = pegar("lista-selos");
  caixa.innerHTML = "";
  var ganhos = 0;

  // só aparecem os selos conquistados (os outros seriam só poluição visual)
  lugares.forEach(function (lugar, i) {
    var visita = visitadas[lugar.nome];
    if (!visita) return;
    ganhos++;

    var item = document.createElement("li");
    item.className = "selo ganho";
    item.style.setProperty("--cor-selo", CORES_SELO[i % CORES_SELO.length]);
    // cada selo fica um pouquinho torto, como se tivesse sido colado à mão
    item.style.setProperty("--giro", ((i * 37) % 7 - 3) + "deg");

    var miolo = document.createElement("div");
    miolo.className = "selo-miolo";

    var foto = document.createElement("img");
    foto.src = visita.foto;
    foto.alt = "";
    miolo.appendChild(foto);

    var carimbo = document.createElement("span");
    carimbo.className = "carimbo";
    carimbo.textContent = "Goiás · " + visita.data.toLocaleDateString("pt-BR", { month: "2-digit", year: "numeric" });
    miolo.appendChild(carimbo);

    var nome = document.createElement("span");
    nome.className = "selo-nome";
    nome.textContent = lugar.nome;
    miolo.appendChild(nome);

    item.title = lugar.nome + ": visitado em " + visita.data.toLocaleDateString("pt-BR");
    item.appendChild(miolo);
    caixa.appendChild(item);
  });

  pegar("selos-contagem").textContent = ganhos + " de " + lugares.length + " lugares";
  if (ganhos === 0) {
    var vazio = document.createElement("li");
    vazio.className = "selos-nenhum";
    vazio.textContent = "Nenhum selo ainda. Visite um lugar e faça o check-in para ganhar o primeiro!";
    caixa.appendChild(vazio);
  }

  pegar("num-selos").textContent = ganhos;
}
