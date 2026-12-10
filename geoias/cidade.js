// ============================================
// SOBRE A CIDADE: mapa, lugares visitados e check-in com foto
//
// Como funciona o check-in:
// 1. A pessoa clica em "Estou aqui" num lugar.
// 2. O navegador pega a posição do GPS e mede a distância até o lugar.
// 3. Se estiver perto (RAIO_CHECKIN, no config.js), abre a câmera.
// 4. A foto é diminuída (pra ficar leve) e fica guardada naquele lugar.
//
// O lugar precisa ter lat e lng no dados.js. Sem isso não dá pra conferir o GPS.
// Para funcionar no celular, o site precisa estar em https (o GitHub Pages já é).
// ============================================

// só os lugares dentro do contorno da cidade (LIMITES_CIDADE) entram no passaporte;
// os de fora (como a Cachoeira das Andorinhas) ficam só no jogo de fotos
function lugaresDaCidade() {
  return lugares.filter(function (l) {
    return !temCoordenada(l) || (l.lat <= LIMITES_CIDADE.norte && l.lat >= LIMITES_CIDADE.sul &&
      l.lng >= LIMITES_CIDADE.oeste && l.lng <= LIMITES_CIDADE.leste);
  });
}

var mapaCidade = null;
var camadaMarcadores = null;
var visitas = {};          // { "Nome do lugar": { foto, data } }
var lugarDoCheckin = null; // lugar esperando a foto

// distância em metros entre dois pontos (fórmula de Haversine)
function distanciaEmMetros(lat1, lng1, lat2, lng2) {
  var R = 6371000; // raio da Terra em metros
  var rad = Math.PI / 180;
  var dLat = (lat2 - lat1) * rad;
  var dLng = (lng2 - lng1) * rad;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function temCoordenada(lugar) {
  return typeof lugar.lat === "number" && typeof lugar.lng === "number";
}

// o nome só aparece depois que a pessoa descobre o lugar (faz o check-in)
function nomeVisivel(lugar) {
  return visitas[lugar.nome] ? lugar.nome : "Lugar misterioso";
}

// mostra o aviso e rola a tela até ele (senão fica escondido lá em cima)
// comBotaoFoto: mostra um botão pra abrir a câmera. No celular a câmera
// só abre se a pessoa tocar num botão, então não dá pra abrir sozinha
// depois de esperar o GPS.
function avisarCheckin(texto, comBotaoFoto) {
  var caixa = pegar("msg-checkin");
  caixa.textContent = texto;
  if (comBotaoFoto) {
    var botao = document.createElement("button");
    botao.className = "botao";
    botao.textContent = "📸 Tirar foto";
    botao.addEventListener("click", function () { pegar("foto-checkin").click(); });
    caixa.appendChild(document.createElement("br"));
    caixa.appendChild(botao);
  }
  if (texto) caixa.scrollIntoView({ behavior: "smooth", block: "center" });
}

// avisos automáticos da localização ao vivo: só troca o texto, sem rolar a tela
function avisarLocalizacao(texto) {
  pegar("msg-checkin").textContent = texto;
}


// ---------- Abrir a tela ----------

function abrirCidade() {
  mostrarTela("tela-cidade");
  avisarCheckin("");
  Servidor.lerVisitas(usuarioAtual.uid)
    .then(function (lista) {
      visitas = {};
      lista.forEach(function (v) { visitas[v.lugar] = v; });
      desenharCidade();
    })
    .catch(function (erro) {
      avisarCheckin(traduzirErro(erro));
      desenharCidade();
    });
}

function desenharCidade() {
  var total = lugaresDaCidade().length;
  var feitas = lugaresDaCidade().filter(function (l) { return visitas[l.nome]; }).length;
  pegar("progresso-visitas").textContent = "Você visitou " + feitas + " de " + total + " lugares";
  pegar("barra-visitas-cheia").style.width = Math.round((feitas / total) * 100) + "%";
  desenharLista();
  desenharMapa();
}


// ---------- Lista de lugares ----------

var PISTAS = {
  igreja: { grupo: "Igrejas", texto: "Uma igreja", icone: '<path d="M12 2v4M10 4h4"/><path d="M7 21V11l5-4 5 4v10"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/><path d="M4 21h16"/>' },
  predio: { grupo: "Casarões e prédios", texto: "Um casarão histórico", icone: '<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-5h6v5"/><path d="M9 11h.01M15 11h.01"/>' },
  monumento: { grupo: "Monumentos", texto: "Um monumento", icone: '<path d="M8 21h8"/><path d="M10 21V9h4v12"/><path d="M9 9l3-6 3 6"/><path d="M6 21h12"/>' },
  natureza: { grupo: "Natureza", texto: "Um lugar de natureza", icone: '<path d="M3 20h18"/><path d="M6 20l5-8 3 4 2-3 4 7"/><circle cx="17" cy="6" r="2"/>' }
};

function textoDistancia(lugar) {
  if (!minhaPosicao || !temCoordenada(lugar)) return "";
  var m = distanciaEmMetros(minhaPosicao[0], minhaPosicao[1], lugar.lat, lugar.lng);
  return m < 1000 ? "a " + Math.round(m / 10) * 10 + " m de você" : "a " + (m / 1000).toFixed(1).replace(".", ",") + " km de você";
}

function clicarLugar(lugar) {
  if (visitas[lugar.nome]) {
    // já esteve lá: troca a foto direto, sem conferir o GPS de novo
    lugarDoCheckin = lugar;
    pegar("foto-checkin").click();
  } else {
    comecarCheckin(lugar);
  }
}

function desenharLista() {
  var lista = pegar("lista-lugares");
  var faltam = pegar("lista-faltam");
  lista.innerHTML = "";
  faltam.innerHTML = "";
  var nDescobertos = 0, nFaltam = 0;
  var porTipo = { igreja: [], predio: [], monumento: [], natureza: [] };

  lugaresDaCidade().forEach(function (lugar) {
    var visita = visitas[lugar.nome];
    if (visita) {
      // descoberto: cartão com a sua foto
      nDescobertos++;
      var item = document.createElement("li");
      item.className = "cartao-lugar visitado";
      var img = document.createElement("img");
      img.alt = "";
      img.src = visita.foto;
      var texto = document.createElement("div");
      texto.className = "texto-lugar";
      var nome = document.createElement("strong");
      nome.textContent = lugar.nome;
      var situacao = document.createElement("span");
      situacao.className = "situacao";
      situacao.textContent = "✓ Visitado em " + visita.data.toLocaleDateString("pt-BR");
      var botao = document.createElement("button");
      botao.className = "botao-leve";
      botao.textContent = "Trocar foto";
      botao.addEventListener("click", function () { clicarLugar(lugar); });
      texto.appendChild(nome);
      texto.appendChild(situacao);
      texto.appendChild(botao);
      item.appendChild(img);
      item.appendChild(texto);
      lista.appendChild(item);
      return;
    }
    // ainda não descoberto: uma linha compacta com a pista
    nFaltam++;
    var pista = PISTAS[lugar.tipo] || PISTAS.predio;
    var linha = document.createElement("li");
    linha.className = "linha-falta";
    var icone = document.createElement("span");
    icone.className = "pista-icone";
    icone.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + pista.icone + "</svg>";
    var textos = document.createElement("div");
    textos.className = "pista-textos";
    var titulo = document.createElement("strong");
    titulo.textContent = pista.texto;
    var sub = document.createElement("span");
    sub.textContent = !temCoordenada(lugar) ? "Ainda sem localização no mapa"
      : (textoDistancia(lugar) || "Ainda não visitado");
    textos.appendChild(titulo);
    textos.appendChild(sub);
    var botao2 = document.createElement("button");
    botao2.className = "botao botao-pequeno";
    botao2.textContent = "Estou aqui";
    botao2.addEventListener("click", function () { clicarLugar(lugar); });
    linha.appendChild(icone);
    linha.appendChild(textos);
    linha.appendChild(botao2);
    (porTipo[lugar.tipo] || porTipo.predio).push(linha);
  });

  // "Para descobrir" separado por tipo de lugar, cada grupo com o seu título
  Object.keys(porTipo).forEach(function (tipo) {
    var linhas = porTipo[tipo];
    if (!linhas.length) return;
    var grupo = document.createElement("li");
    grupo.className = "grupo-faltam";
    var cab = document.createElement("h4");
    cab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + PISTAS[tipo].icone + "</svg>";
    var nomeGrupo = document.createElement("span");
    nomeGrupo.textContent = PISTAS[tipo].grupo;
    var qtd = document.createElement("small");
    qtd.textContent = linhas.length;
    cab.appendChild(nomeGrupo);
    cab.appendChild(qtd);
    var ul = document.createElement("ul");
    ul.className = "linhas-grupo";
    linhas.forEach(function (l) { ul.appendChild(l); });
    grupo.appendChild(cab);
    grupo.appendChild(ul);
    faltam.appendChild(grupo);
  });

  pegar("conta-descobertos").textContent = nDescobertos;
  pegar("conta-faltam").textContent = nFaltam;
  pegar("bloco-descobertos").classList.toggle("escondido", nDescobertos === 0);
  pegar("bloco-faltam").classList.toggle("escondido", nFaltam === 0);
}


// ---------- Mapa ----------

function desenharMapa() {
  if (typeof L === "undefined") {
    esconder("mapa-cidade");
    pegar("aviso-mapa-cidade").textContent = "(Não foi possível carregar o mapa)";
    return;
  }

  if (!mapaCidade) {
    // a cidade inteira, com nomes das ruas pra pessoa se achar (ver mapa-geoias.js)
    mapaCidade = criarMapaGeoias("mapa-cidade", { minZoom: 13, nomes: true, cidadeToda: true });
    camadaMarcadores = L.layerGroup().addTo(mapaCidade);
    criarBotaoOndeEstou();
  }
  mapaCidade.invalidateSize(); // o mapa estava escondido
  mapaCidade.fitBounds(limitesDaCidade()); // mostra a cidade toda
  seguirLocalizacao();
  camadaMarcadores.clearLayers();

  var semCoordenada = 0;
  lugaresDaCidade().forEach(function (lugar) {
    if (!temCoordenada(lugar)) {
      semCoordenada++;
      return;
    }
    var visita = visitas[lugar.nome];

    // marcador: o símbolo de localização, cinza se você ainda não tem o lugar
    // e colorido (terracota com miolo de ipê) se já tem
    var html = '<svg viewBox="0 0 24 32" width="30" height="40">' +
      '<path class="pino-corpo" d="M12 1C5.9 1 1 5.9 1 12c0 8.3 11 19 11 19s11-10.7 11-19C23 5.9 18.1 1 12 1z"/>' +
      '<circle class="pino-miolo" cx="12" cy="12" r="4.5"/></svg>';
    var icone = L.divIcon({
      className: "marcador-lugar" + (visita ? " tenho" : ""),
      html: html, iconSize: [30, 40], iconAnchor: [15, 39], popupAnchor: [0, -36]
    });

    var marcador = L.marker([lugar.lat, lugar.lng], { icon: icone }).addTo(camadaMarcadores);
    var balao = document.createElement("div");
    var titulo = document.createElement("strong");
    titulo.textContent = nomeVisivel(lugar);
    var linha = document.createElement("p");
    linha.textContent = visita ? "Você já esteve aqui!" : "Ainda não visitado";
    balao.appendChild(titulo);
    balao.appendChild(linha);
    // a foto do seu check-in aparece no balão
    if (visita && visita.foto) {
      var foto = document.createElement("img");
      foto.src = visita.foto;
      foto.alt = "Sua foto em " + lugar.nome;
      foto.className = "foto-balao";
      balao.appendChild(foto);
    }
    marcador.bindPopup(balao);
  });

  pegar("aviso-mapa-cidade").textContent = semCoordenada > 0
    ? semCoordenada + " de " + lugaresDaCidade().length + " lugares ainda não têm coordenada no dados.js, então não aparecem no mapa."
    : "";
}


// ---------- Check-in ----------

function comecarCheckin(lugar) {
  lugarDoCheckin = lugar;
  if (!temCoordenada(lugar)) {
    avisarCheckin("Este lugar ainda não tem coordenada cadastrada, então não dá pra conferir pelo GPS.");
    return;
  }
  if (!navigator.geolocation) {
    avisarCheckin("Este navegador não consegue usar o GPS.");
    return;
  }

  avisarCheckin("Procurando sua localização...");
  navigator.geolocation.getCurrentPosition(
    function (posicao) {
      var metros = distanciaEmMetros(posicao.coords.latitude, posicao.coords.longitude, lugar.lat, lugar.lng);
      if (metros <= RAIO_CHECKIN) {
        avisarCheckin("Você está em " + lugar.nome + "! Tire uma foto para guardar.", true);
      } else {
        avisarCheckin("Você está a " + formatarDistancia(metros) + " de " + nomeVisivel(lugar) + ". Chegue mais perto e tente de novo.");
      }
    },
    function (erro) {
      if (erro.code === 1) {
        avisarCheckin("Para fazer o check-in, permita que o site veja sua localização.");
      } else {
        avisarCheckin("Não foi possível achar sua localização. Tente de novo ao ar livre.");
      }
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

function formatarDistancia(metros) {
  return metros < 1000 ? Math.round(metros) + " metros" : (metros / 1000).toFixed(1).replace(".", ",") + " km";
}

// diminui a foto para no máximo 640 px e transforma em texto (JPEG), pra ficar leve
function diminuirFoto(arquivo) {
  return new Promise(function (resolve, reject) {
    var leitor = new FileReader();
    leitor.onerror = reject;
    leitor.onload = function () {
      var img = new Image();
      img.onerror = reject;
      img.onload = function () {
        var escala = Math.min(1, 640 / Math.max(img.width, img.height));
        var tela = document.createElement("canvas");
        tela.width = Math.round(img.width * escala);
        tela.height = Math.round(img.height * escala);
        tela.getContext("2d").drawImage(img, 0, 0, tela.width, tela.height);
        resolve(tela.toDataURL("image/jpeg", 0.7));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

function quandoEscolherFoto() {
  var campo = pegar("foto-checkin");
  var arquivo = campo.files[0];
  campo.value = ""; // permite escolher a mesma foto de novo depois
  if (!arquivo || !lugarDoCheckin) return;

  var lugar = lugarDoCheckin;
  var trocando = !!visitas[lugar.nome]; // já tinha foto: é só troca
  avisarCheckin("Salvando sua foto...");
  diminuirFoto(arquivo)
    .then(function (foto) {
      return Servidor.salvarVisita(usuarioAtual.uid, lugar.nome, foto).then(function () {
        if (typeof conferirTitulosNovos !== "undefined") conferirTitulosNovos();
        visitas[lugar.nome] = { lugar: lugar.nome, foto: foto, data: new Date() };
        desenharCidade();
        avisarCheckin(trocando ? "Foto de " + lugar.nome + " trocada! 📸" : "Check-in feito em " + lugar.nome + "! 📸");
      });
    })
    .catch(function (erro) {
      avisarCheckin("Não foi possível salvar a foto: " + traduzirErro(erro));
    });
}


// ---------- Localização ao vivo (o pontinho "você está aqui") ----------
// Enquanto a tela "Sobre a cidade" está aberta, o celular avisa onde a pessoa está.
// Se ela chegar perto de um lugar, aparece o botão para tirar a foto e ganhar o selo.

var vigiaGps = null;       // número do "vigia" do GPS (pra poder desligar)
var pontoVoce = null;      // bolinha azul no mapa
var circuloVoce = null;    // círculo da margem de erro do GPS
var minhaPosicao = null;   // última posição conhecida [lat, lng]
var jaCentralizou = false;

function telaCidadeAberta() {
  return !pegar("tela-cidade").classList.contains("escondido");
}

function seguirLocalizacao() {
  if (vigiaGps !== null || !navigator.geolocation) return;
  jaCentralizou = false;
  vigiaGps = navigator.geolocation.watchPosition(
    function (posicao) {
      // saiu da tela? desliga o GPS pra não gastar bateria
      if (!telaCidadeAberta()) { pararLocalizacao(); return; }
      var lat = posicao.coords.latitude, lng = posicao.coords.longitude;
      var primeira = !minhaPosicao;
      minhaPosicao = [lat, lng];
      if (primeira) desenharLista(); // mostra a distância até cada lugar
      desenharVoce(lat, lng, posicao.coords.accuracy);
      conferirSeEstaPerto(lat, lng);
    },
    function (erro) {
      pararLocalizacao();
      pegar("aviso-perto").innerHTML = "";
      if (erro.code === 1) {
        avisarLocalizacao("Para ver onde você está no mapa e ganhar selos, permita que o site use sua localização.");
      }
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 }
  );
}

function pararLocalizacao() {
  if (vigiaGps !== null) navigator.geolocation.clearWatch(vigiaGps);
  vigiaGps = null;
}

function desenharVoce(lat, lng, margem) {
  if (!mapaCidade) return;
  if (!pontoVoce) {
    var icone = L.divIcon({ className: "ponto-voce", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] });
    circuloVoce = L.circle([lat, lng], { radius: margem, color: "#2f5a8a", weight: 1, fillOpacity: 0.12, interactive: false }).addTo(mapaCidade);
    pontoVoce = L.marker([lat, lng], { icon: icone, zIndexOffset: 1000 }).addTo(mapaCidade).bindPopup("Você está aqui");
  } else {
    pontoVoce.setLatLng([lat, lng]);
    circuloVoce.setLatLng([lat, lng]).setRadius(margem);
  }
  // na primeira vez, se a pessoa estiver dentro da cidade, o mapa vai até ela
  if (!jaCentralizou && limitesDaCidade().contains([lat, lng])) {
    jaCentralizou = true;
    mapaCidade.setView([lat, lng], 17);
  }
}

// procura o lugar mais perto; se estiver dentro do raio, mostra o botão de foto
function conferirSeEstaPerto(lat, lng) {
  var caixa = pegar("aviso-perto");
  var maisPerto = null, menor = Infinity;
  lugaresDaCidade().forEach(function (lugar) {
    if (!temCoordenada(lugar)) return;
    var m = distanciaEmMetros(lat, lng, lugar.lat, lugar.lng);
    if (m < menor) { menor = m; maisPerto = lugar; }
  });

  caixa.innerHTML = "";
  if (!maisPerto || menor > RAIO_CHECKIN) return;

  var visitado = !!visitas[maisPerto.nome];
  var texto = document.createElement("p");
  texto.textContent = visitado
    ? "Você está em " + maisPerto.nome + " de novo! Quer trocar a foto?"
    : "📍 Você está em " + maisPerto.nome + "! Tire uma foto e ganhe o selo.";
  var botao = document.createElement("button");
  botao.className = "botao botao-amarelo";
  botao.textContent = visitado ? "Trocar foto" : "Tirar foto e ganhar selo";
  botao.addEventListener("click", function () {
    lugarDoCheckin = maisPerto;
    pegar("foto-checkin").click();
  });
  caixa.appendChild(texto);
  caixa.appendChild(botao);
}

// botão no canto do mapa que leva até a pessoa
function criarBotaoOndeEstou() {
  var Botao = L.Control.extend({
    options: { position: "topright" },
    onAdd: function () {
      var b = L.DomUtil.create("button", "botao-onde-estou");
      b.type = "button";
      b.title = "Onde estou?";
      b.setAttribute("aria-label", "Mostrar onde estou");
      b.textContent = "◎";
      L.DomEvent.disableClickPropagation(b);
      L.DomEvent.on(b, "click", function () {
        if (minhaPosicao) {
          if (limitesDaCidade().contains(minhaPosicao)) {
            mapaCidade.setView(minhaPosicao, 17);
          } else {
            avisarLocalizacao("Você está fora da Cidade de Goiás agora. O mapa mostra só a cidade.");
          }
        } else {
          avisarLocalizacao("Procurando sua localização...");
          pararLocalizacao();
          seguirLocalizacao();
        }
      });
      return b;
    }
  });
  mapaCidade.addControl(new Botao());
}


// ---------- Ligando os botões ----------

pegar("btn-cidade").addEventListener("click", abrirCidade);
pegar("foto-checkin").addEventListener("change", quandoEscolherFoto);
