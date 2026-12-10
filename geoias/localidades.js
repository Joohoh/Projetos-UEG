// ============================================
// ESTADO E CIDADE: listas para escolher no cadastro e no perfil
//
// Os estados estão aqui mesmo. As cidades de cada estado vêm da API
// pública do IBGE (servicodados.ibge.gov.br), na primeira vez que alguém
// escolhe aquele estado, e ficam guardadas no navegador.
// Se a API não responder, aparece uma caixa de texto para digitar a cidade.
//
// A cidade é salva como "Nome da cidade - UF" (ex.: "Goiás - GO").
// ============================================

var ESTADOS = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"], ["BA", "Bahia"],
  ["CE", "Ceará"], ["DF", "Distrito Federal"], ["ES", "Espírito Santo"], ["GO", "Goiás"],
  ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"], ["MG", "Minas Gerais"],
  ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"], ["PE", "Pernambuco"], ["PI", "Piauí"],
  ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"], ["RS", "Rio Grande do Sul"],
  ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"], ["SP", "São Paulo"],
  ["SE", "Sergipe"], ["TO", "Tocantins"]
];

var cacheCidades = {};

function cidadesDoEstado(uf) {
  if (cacheCidades[uf]) return Promise.resolve(cacheCidades[uf]);
  try {
    var guardado = JSON.parse(localStorage.getItem("geoias-cidades-" + uf));
    if (guardado && guardado.length) { cacheCidades[uf] = guardado; return Promise.resolve(guardado); }
  } catch (e) {}
  return fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados/" + uf + "/municipios")
    .then(function (r) { if (!r.ok) throw new Error("IBGE " + r.status); return r.json(); })
    .then(function (lista) {
      var nomes = lista.map(function (m) { return m.nome; })
        .sort(function (a, b) { return a.localeCompare(b, "pt-BR"); });
      cacheCidades[uf] = nomes;
      try { localStorage.setItem("geoias-cidades-" + uf, JSON.stringify(nomes)); } catch (e) {}
      return nomes;
    });
}

// "Goiás - GO" -> { cidade: "Goiás", uf: "GO" }
function separarLocal(texto) {
  var m = /^(.*\S)\s+-\s+([A-Z]{2})$/.exec(texto || "");
  return m ? { cidade: m[1], uf: m[2] } : { cidade: texto || "", uf: "" };
}

// prepara um par de listas (estado e cidade) a partir do prefixo dos ids:
// "cad" usa #cad-uf, #cad-cidade e #cad-cidade-texto
function montarLocal(prefixo, valorInicial) {
  var uf = document.getElementById(prefixo + "-uf");
  var cidade = document.getElementById(prefixo + "-cidade");
  var texto = document.getElementById(prefixo + "-cidade-texto");
  if (!uf.options.length) {
    uf.add(new Option("Estado", ""));
    ESTADOS.forEach(function (e) { uf.add(new Option(e[0] + " · " + e[1], e[0])); });
    uf.addEventListener("change", function () { carregarCidades(prefixo, ""); });
  }
  var inicio = separarLocal(valorInicial);
  uf.value = inicio.uf || (valorInicial ? "" : "GO"); // sem nada salvo, começa em Goiás
  if (!uf.value && valorInicial) {
    // cidade antiga, digitada à mão (sem UF): mostra na caixa de texto
    texto.value = valorInicial;
    mostrarTextoCidade(prefixo, true);
    return Promise.resolve();
  }
  return carregarCidades(prefixo, inicio.cidade);
}

function mostrarTextoCidade(prefixo, sim) {
  document.getElementById(prefixo + "-cidade").classList.toggle("escondido", sim);
  document.getElementById(prefixo + "-cidade-texto").classList.toggle("escondido", !sim);
}

function carregarCidades(prefixo, escolher) {
  var uf = document.getElementById(prefixo + "-uf").value;
  var cidade = document.getElementById(prefixo + "-cidade");
  cidade.innerHTML = "";
  mostrarTextoCidade(prefixo, false);
  if (!uf) {
    cidade.add(new Option("Escolha o estado primeiro", ""));
    cidade.disabled = true;
    return Promise.resolve();
  }
  cidade.add(new Option("Carregando cidades...", ""));
  cidade.disabled = true;
  return cidadesDoEstado(uf).then(function (nomes) {
    cidade.innerHTML = "";
    cidade.add(new Option("Cidade", ""));
    nomes.forEach(function (n) { cidade.add(new Option(n, n)); });
    cidade.disabled = false;
    if (escolher) cidade.value = escolher;
  }).catch(function () {
    // sem internet ou IBGE fora do ar: deixa digitar
    mostrarTextoCidade(prefixo, true);
    document.getElementById(prefixo + "-cidade-texto").value = escolher || "";
  });
}

// valor final para salvar: "Cidade - UF" (ou "" se não escolheu)
function valorLocal(prefixo) {
  var uf = document.getElementById(prefixo + "-uf").value;
  var lista = document.getElementById(prefixo + "-cidade");
  var texto = document.getElementById(prefixo + "-cidade-texto");
  var cidade = lista.classList.contains("escondido") ? texto.value.trim() : lista.value;
  if (!cidade) return "";
  return uf ? cidade + " - " + uf : cidade;
}
