// ============================================
// FOTOS LIVRES DO WIKIMEDIA COMMONS
//
// As fotos dos lugares e dos quadros vêm do Wikimedia Commons, com licença
// livre (o crédito de cada uma fica no dados.js e no quebra-cabeca.js).
// Em vez de guardar as imagens no projeto, o jogo busca direto de lá.
// ============================================

// endereço da foto para usar num <img> (o Commons entrega já no tamanho pedido)
function fotoLivre(arquivo, largura) {
  return "https://commons.wikimedia.org/wiki/Special:FilePath/" +
    encodeURIComponent(arquivo) + "?width=" + (largura || 1280);
}

// carrega a foto de um jeito que dá pra desenhar e mexer nela num <canvas>
// (precisa do endereço direto, que a API do Commons informa)
function carregarFotoLivre(arquivo, largura) {
  var api = "https://commons.wikimedia.org/w/api.php?origin=*&format=json" +
    "&action=query&prop=imageinfo&iiprop=url&iiurlwidth=" + (largura || 1200) +
    "&titles=" + encodeURIComponent("File:" + arquivo);
  return fetch(api)
    .then(function (r) { return r.json(); })
    .then(function (dados) {
      var pagina = Object.values(dados.query.pages)[0];
      return new Promise(function (resolve, rejeita) {
        var img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function () { resolve(img); };
        img.onerror = rejeita;
        img.src = pagina.imageinfo[0].thumburl;
      });
    });
}
