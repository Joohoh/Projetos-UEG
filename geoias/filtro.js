// ============================================
// FILTRO DE APELIDOS: barra palavrão e ofensa no apelido e na cidade
//
// Ele pega truques comuns: maiúscula/minúscula, acento, letra repetida
// ("porrrra"), número no lugar de letra ("p0rr4"), ponto ou espaço no meio
// ("c.a.r.a.l.h.o") e palavra grudada ("KilapadeCu").
//
// É só uma primeira barreira (roda no navegador). Se aparecer um apelido
// ruim que passou, acrescente a palavra numa das listas abaixo.
// ============================================

// Palavras barradas mesmo no MEIO de outra palavra.
// Só coloque aqui palavras que não aparecem dentro de palavras normais.
var BLOQUEADAS_EM_QUALQUER_LUGAR = [
  "caralho", "porra", "buceta", "boceta", "xoxota", "xereca", "xota",
  "punheta", "siririca", "piroca", "merd", "bosta", "foder", "fodase",
  "fodido", "fodida", "filhadaputa", "filhodaputa", "putaria", "putinha",
  "cuzao", "cuzinho", "arrombad", "otario", "otaria", "babaca", "vagabund",
  "vadia", "safad", "corno", "cacete", "penis", "vagina", "estupr",
  "sapatao", "traveco", "retardad", "mongoloide", "nazis", "hitler",
  "tomarnocu", "tomanocu", "fuc", "shit", "bitch", "pussy", "nigg", "fagot"
];

// Palavras barradas só quando aparecem SOZINHAS (porque fazem parte
// de palavras normais: "cu" em "cuidado", "puta" em "computador", "viado" em "enviado").
var BLOQUEADAS_SOZINHAS = [
  "cu", "pau", "puta", "puto", "viado", "bicha", "rola", "anus", "bunda",
  "fdp", "pqp", "vsf", "tnc", "vtnc", "kct", "krl", "crl", "fds", "dick"
];

// troca número e símbolo pela letra parecida e tira acento
function limparTexto(texto) {
  var trocas = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s", "k": "c" };
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[0134578@$k]/g, function (c) { return trocas[c]; });
}

// monta um "molde" que aceita letra repetida: "porra" -> p+ o+ r{2,} a+
// (assim "porrrra" é barrado, mas "Iporá", com um r só, passa)
function molde(palavra, inteira) {
  var corpo = limparTexto(palavra).replace(/(.)\1*/g, function (sequencia, letra) {
    return letra + (sequencia.length > 1 ? "{" + sequencia.length + ",}" : "+");
  });
  return new RegExp(inteira ? "^" + corpo + "$" : corpo);
}

function textoOfensivo(texto) {
  if (!texto) return false;

  // 1. tudo grudado, sem espaço, ponto ou traço: "c.a.r.a.l.h.o" -> "caralho"
  var grudado = limparTexto(texto).replace(/[^a-z]/g, "");
  var achou = BLOQUEADAS_EM_QUALQUER_LUGAR.some(function (p) { return molde(p, false).test(grudado); });
  if (achou) return true;

  // 2. separa em pedaços: por espaço/símbolo e por letra maiúscula ("KilapadeCu" -> "Kilapade", "Cu")
  var pedacos = texto
    .replace(/([a-zà-ÿ])([A-ZÀ-Ý])/g, "$1 $2")
    .split(/[^\p{L}\p{N}@$]+/u)
    .map(function (p) { return limparTexto(p).replace(/[^a-z]/g, ""); })
    .filter(function (p) { return p !== ""; });

  var achouSozinha = BLOQUEADAS_SOZINHAS.some(function (palavra) {
    var m = molde(palavra, true);
    return pedacos.some(function (p) { return m.test(p); });
  });
  if (achouSozinha) return true;

  // 3. "...decu", "...nocu" no fim de uma palavra grudada (ex.: "kilapadecu")
  var fimFeio = /(de|no|meu|seu|teu|du)c+u+$/;
  return pedacos.some(function (p) { return fimFeio.test(p); }) || fimFeio.test(grudado);
}
