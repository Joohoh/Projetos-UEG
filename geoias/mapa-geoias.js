// ============================================
// MAPA COM A CARA DO GEOIÁS
//
// As ruas, o rio e as quadras vêm do mapa real (OpenStreetMap,
// servido de graça pelo OpenFreeMap, sem chave e sem cadastro).
// O que é nosso é só a "roupa": cores, texturas e o recorte da cidade.
//
// Se o mapa novo não carregar (internet fraca, site bloqueado),
// o jogo usa o mapa antigo (CARTO) com um tom de Cerrado.
//
// Para mudar as cores, mexa em CORES_MAPA aqui embaixo.
// ============================================

var CORES_MAPA = {
  papel: "#f4ebdd",     // fundo (bege)
  quadra: "#ecdcc0",    // quarteirões com casas
  casa: "#d9b48f",      // telhados
  casaBorda: "#a8442a", // contorno dos telhados (terra)
  verde: "#b9c98f",     // praças e mato
  mata: "#93ad74",      // mata mais fechada
  agua: "#8fb3cf",      // Rio Vermelho
  rua: "#fffaf2",       // ruas
  ruaBorda: "#c9a77f",  // contorno das ruas
  avenida: "#f2c230",   // ruas maiores (ipê)
  trilha: "#a8442a"     // caminhos de pedestre
};


// ---------- Texturas desenhadas pelo próprio código ----------
// Cada textura é um quadradinho que se repete pelo mapa.

function texturaPapel() {
  var t = 64, c = document.createElement("canvas");
  c.width = c.height = t;
  var g = c.getContext("2d");
  g.fillStyle = CORES_MAPA.papel;
  g.fillRect(0, 0, t, t);
  // pontinhos de "papel antigo" (sempre os mesmos, pra não piscar)
  var semente = 7;
  function sorteio() { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; }
  for (var i = 0; i < 140; i++) {
    g.fillStyle = sorteio() > 0.5 ? "rgba(168,68,42,0.07)" : "rgba(63,94,58,0.06)";
    g.fillRect(Math.floor(sorteio() * t), Math.floor(sorteio() * t), 1 + Math.floor(sorteio() * 2), 1);
  }
  return g.getImageData(0, 0, t, t);
}

function texturaGrama() {
  var t = 24, c = document.createElement("canvas");
  c.width = c.height = t;
  var g = c.getContext("2d");
  g.fillStyle = CORES_MAPA.verde;
  g.fillRect(0, 0, t, t);
  g.strokeStyle = "rgba(63,94,58,0.55)";
  g.lineWidth = 1.2;
  // tufinhos de capim
  [[5, 8], [17, 4], [11, 18], [21, 16]].forEach(function (p) {
    g.beginPath();
    g.moveTo(p[0] - 2, p[1] + 2); g.lineTo(p[0], p[1] - 2);
    g.moveTo(p[0] + 2, p[1] + 2); g.lineTo(p[0], p[1] - 2);
    g.stroke();
  });
  return g.getImageData(0, 0, t, t);
}

function texturaAgua() {
  var t = 32, c = document.createElement("canvas");
  c.width = c.height = t;
  var g = c.getContext("2d");
  g.fillStyle = CORES_MAPA.agua;
  g.fillRect(0, 0, t, t);
  g.strokeStyle = "rgba(255,250,242,0.6)";
  g.lineWidth = 1.3;
  // ondinhas
  [8, 24].forEach(function (y, n) {
    var x0 = n ? 16 : 0;
    g.beginPath();
    g.moveTo(x0 - 16, y);
    g.quadraticCurveTo(x0 - 12, y - 3, x0 - 8, y);
    g.quadraticCurveTo(x0 - 4, y + 3, x0, y);
    g.quadraticCurveTo(x0 + 4, y - 3, x0 + 8, y);
    g.quadraticCurveTo(x0 + 12, y + 3, x0 + 16, y);
    g.stroke();
  });
  return g.getImageData(0, 0, t, t);
}

function texturaTelhado() {
  var t = 12, c = document.createElement("canvas");
  c.width = c.height = t;
  var g = c.getContext("2d");
  g.fillStyle = CORES_MAPA.casa;
  g.fillRect(0, 0, t, t);
  // risquinhos de telha colonial
  g.strokeStyle = "rgba(168,68,42,0.35)";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, 3.5); g.lineTo(t, 3.5);
  g.moveTo(0, 9.5); g.lineTo(t, 9.5);
  g.stroke();
  return g.getImageData(0, 0, t, t);
}

var TEXTURAS_MAPA = {
  "geo-papel": texturaPapel,
  "geo-grama": texturaGrama,
  "geo-agua": texturaAgua,
  "geo-telhado": texturaTelhado
};


// crédito obrigatório de quem fornece o mapa (não tirar)
var CREDITO_MAPA = '&copy; <a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';


// ---------- Estilo (o "desenho" do mapa) ----------
// Usa as camadas do padrão OpenMapTiles. Sem nomes de lugares,
// para o mapa não entregar a resposta no jogo.

function estiloGeoias(comNomesDeRuas) {
  var camadas = [
    { id: "fundo", type: "background", paint: { "background-pattern": "geo-papel" } },
    { id: "quadras", type: "fill", source: "osm", "source-layer": "landuse",
      filter: ["in", ["get", "class"], ["literal", ["residential", "commercial", "retail", "neighbourhood", "suburb"]]],
      paint: { "fill-color": CORES_MAPA.quadra, "fill-opacity": 0.8 } },
    { id: "mata", type: "fill", source: "osm", "source-layer": "landcover",
      filter: ["in", ["get", "class"], ["literal", ["wood", "forest"]]],
      paint: { "fill-color": CORES_MAPA.mata, "fill-opacity": 0.7 } },
    { id: "verde", type: "fill", source: "osm", "source-layer": "landcover",
      filter: ["in", ["get", "class"], ["literal", ["grass", "scrub", "farmland", "wetland"]]],
      paint: { "fill-pattern": "geo-grama", "fill-opacity": 0.75 } },
    { id: "pracas", type: "fill", source: "osm", "source-layer": "park",
      paint: { "fill-pattern": "geo-grama" } },
    { id: "rio-area", type: "fill", source: "osm", "source-layer": "water",
      paint: { "fill-pattern": "geo-agua" } },
    { id: "rio-linha", type: "line", source: "osm", "source-layer": "waterway",
      paint: { "line-color": CORES_MAPA.agua,
               "line-width": ["interpolate", ["linear"], ["zoom"], 13, 2, 16, 6, 18, 12] } },
    { id: "casas", type: "fill", source: "osm", "source-layer": "building", minzoom: 14,
      paint: { "fill-pattern": "geo-telhado", "fill-outline-color": CORES_MAPA.casaBorda } },
    { id: "trilhas", type: "line", source: "osm", "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["path", "track"]]],
      paint: { "line-color": CORES_MAPA.trilha, "line-width": 1.2, "line-dasharray": [2, 2], "line-opacity": 0.7 } },
    { id: "ruas-borda", type: "line", source: "osm", "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["minor", "service", "tertiary", "secondary", "primary", "trunk", "motorway"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": CORES_MAPA.ruaBorda,
               "line-width": ["interpolate", ["linear"], ["zoom"], 13, 2, 16, 8, 18, 18] } },
    { id: "ruas", type: "line", source: "osm", "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["minor", "service", "tertiary"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": CORES_MAPA.rua,
               "line-width": ["interpolate", ["linear"], ["zoom"], 13, 1, 16, 5.5, 18, 14] } },
    { id: "avenidas", type: "line", source: "osm", "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["secondary", "primary", "trunk", "motorway"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": CORES_MAPA.avenida,
               "line-width": ["interpolate", ["linear"], ["zoom"], 13, 1.5, 16, 6, 18, 15] } },
    { id: "pontes", type: "line", source: "osm", "source-layer": "transportation",
      filter: ["==", ["get", "brunnel"], "bridge"],
      paint: { "line-color": CORES_MAPA.casaBorda,
               "line-width": ["interpolate", ["linear"], ["zoom"], 13, 2, 16, 7, 18, 16], "line-gap-width": 0 } }
  ];

  var estilo = {
    version: 8,
    sources: {
      osm: { type: "vector", url: "https://tiles.openfreemap.org/planet",
             attribution: CREDITO_MAPA }
    },
    layers: camadas
  };

  // no mapa "Sobre a cidade" os nomes das ruas ajudam a pessoa a se achar
  if (comNomesDeRuas) {
    estilo.glyphs = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
    camadas.push({
      id: "nomes-ruas", type: "symbol", source: "osm", "source-layer": "transportation_name", minzoom: 15,
      layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name:pt"], ["get", "name"]],
                "text-font": ["Noto Sans Regular"], "text-size": 11 },
      paint: { "text-color": "#5c4c3c", "text-halo-color": CORES_MAPA.rua, "text-halo-width": 1.5 }
    });
  }
  return estilo;
}


// ---------- Recorte: só a Cidade de Goiás ----------

function limitesDaCidade() {
  return L.latLngBounds([LIMITES.sul, LIMITES.oeste], [LIMITES.norte, LIMITES.leste]);
}

// cobre tudo o que fica fora da cidade com bege, deixando só a cidade "aberta"
function cobrirForaDaCidade(mapa) {
  var mundo = [[-89, -179], [-89, 179], [89, 179], [89, -179]];
  var cidade = [[LIMITES.sul, LIMITES.oeste], [LIMITES.norte, LIMITES.oeste],
                [LIMITES.norte, LIMITES.leste], [LIMITES.sul, LIMITES.leste]];
  L.polygon([mundo, cidade], {
    stroke: false, fillColor: CORES_MAPA.papel, fillOpacity: 0.92, interactive: false
  }).addTo(mapa);
  L.rectangle(limitesDaCidade(), {
    color: "#3f5e3a", weight: 2, dashArray: "6 6", fill: false, interactive: false
  }).addTo(mapa);
}


// ---------- Montar o mapa ----------
// idDaCaixa: onde o mapa aparece. opcoes.nomes: mostrar nomes das ruas.

function criarMapaGeoias(idDaCaixa, opcoes) {
  opcoes = opcoes || {};
  var limites = limitesDaCidade();

  var mapa = L.map(idDaCaixa, {
    minZoom: opcoes.minZoom || 14,
    maxZoom: 18,
    maxBounds: limites.pad(0.05),   // não deixa arrastar pra longe da cidade
    maxBoundsViscosity: 1.0
  });

  if (opcoes.cidadeToda) {
    mapa.fitBounds(limites);
  } else {
    mapa.setView(CENTRO, 16);
  }

  var deuCerto = false;
  if (typeof maplibregl !== "undefined" && L.maplibreGL) {
    try {
      var camada = L.maplibreGL({ style: estiloGeoias(!!opcoes.nomes), attribution: CREDITO_MAPA }).addTo(mapa);
      var gl = camada.getMaplibreMap();
      // as texturas entram assim que o estilo abre (o fundo nunca "pede" a dele)
      gl.on("style.load", function () {
        for (var id in TEXTURAS_MAPA) {
          if (!gl.hasImage(id)) gl.addImage(id, TEXTURAS_MAPA[id]());
        }
      });
      // e, por garantia, também quando o mapa pede alguma que faltou
      gl.on("styleimagemissing", function (e) {
        var criar = TEXTURAS_MAPA[e.id];
        if (criar && !gl.hasImage(e.id)) gl.addImage(e.id, criar());
      });
      // se as peças do mapa não chegarem, volta pro mapa antigo
      var carregou = false;
      var trocou = false;
      function trocarPeloReserva() {
        if (trocou || carregou) return;
        trocou = true;
        mapa.removeLayer(camada);
        usarMapaReserva(mapa, opcoes);
      }
      gl.once("load", function () { carregou = true; });
      // se o servidor do mapa não responder, volta pro mapa antigo
      gl.on("error", function (e) {
        var msg = String(e && e.error && e.error.message || "");
        if ((e && e.sourceId === "osm") || /fetch|network|ajax/i.test(msg)) trocarPeloReserva();
      });
      setTimeout(trocarPeloReserva, 12000);
      deuCerto = true;
    } catch (erro) {
      deuCerto = false;
    }
  }
  if (!deuCerto) usarMapaReserva(mapa, opcoes);

  acompanharTamanho(mapa);
  cobrirForaDaCidade(mapa);
  return mapa;
}

// mapa antigo (imagens prontas da CARTO). Se nem ele carregar, usa o do próprio OpenStreetMap.
function usarMapaReserva(mapa, opcoes) {
  var tipo = opcoes.nomes ? "voyager" : "voyager_nolabels";
  var camada = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/" + tipo + "/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    subdomains: "abcd",
    className: "mapa-reserva"
  }).addTo(mapa);
  var erros = 0, algumaCarregou = false;
  camada.on("tileload", function () { algumaCarregou = true; });
  camada.on("tileerror", function () {
    erros++;
    if (erros === 4 && !algumaCarregou) {
      mapa.removeLayer(camada);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap", maxZoom: 19, className: "mapa-reserva"
      }).addTo(mapa);
    }
  });
}

// quando a caixa do mapa muda de tamanho (aparece, gira o celular...), o mapa se ajusta
function acompanharTamanho(mapa) {
  if (!("ResizeObserver" in window)) return;
  var caixa = mapa.getContainer();
  new ResizeObserver(function () {
    if (caixa.offsetWidth > 0) mapa.invalidateSize();
  }).observe(caixa);
}
