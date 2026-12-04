// ============================================
// CURIOSIDADES DA CIDADE DE GOIÁS
//
// Aparecem na tela inicial ("Você sabia?") e no fim da partida.
// (Os eventos do ano ficam em eventos.js e aparecem no carrossel.) Para acrescentar, copie uma linha e troque o texto.
// Fontes: Governo de Goiás (goias.gov.br), Jornal Opção e Wikipédia (pesquisa de dez/2026).
// ============================================

var CURIOSIDADES = [
  "A cidade foi fundada em 1727 pelo bandeirante Bartolomeu Bueno da Silva, o Anhanguera.",
  "O nome antigo era Vila Boa de Goyaz. É por isso que quem nasce lá é chamado de vilaboense.",
  "Foi a capital do estado por quase dois séculos, até 1937, quando o governo se mudou para Goiânia.",
  "Todo mês de julho, a capital de Goiás volta para a cidade por alguns dias, numa transferência simbólica prevista na Constituição do estado.",
  "O centro histórico é Patrimônio Mundial da UNESCO desde 2001.",
  "A poeta Cora Coralina nasceu na cidade em 1889 e só publicou o primeiro livro aos 75 anos.",
  "A Procissão do Fogaréu começa à meia-noite, na porta da Igreja da Boa Morte, onde hoje fica o Museu de Arte Sacra.",
  "No Fogaréu, os farricocos são homens encapuzados com tochas acesas. Eles representam os soldados que procuram Jesus para prendê-lo.",
  "O Fogaréu passa pela Igreja do Rosário, que representa a Última Ceia, e sobe até a Igreja de São Francisco de Paula, que faz o papel do Monte das Oliveiras.",
  "A tradição do Fogaréu começou por volta de 1745, sumiu no começo do século 20 e foi retomada em 1965.",
  "Desde 2023, a Procissão do Fogaréu é patrimônio cultural imaterial do estado de Goiás, por lei.",
  "O Palácio da Instrução foi o primeiro prédio em estilo Art Déco do estado.",
  "O Rio Vermelho atravessa a cidade, e a casa de Cora Coralina fica bem na beira dele.",
  "A cidade recebe o FICA, um festival internacional de cinema sobre meio ambiente. Em 2026 foi a 27ª edição."
];

var curiosidadeAtual = -1;

// sorteia uma curiosidade diferente da última
function sortearCuriosidade() {
  var i;
  do {
    i = Math.floor(Math.random() * CURIOSIDADES.length);
  } while (CURIOSIDADES.length > 1 && i === curiosidadeAtual);
  curiosidadeAtual = i;
  return CURIOSIDADES[i];
}

function mostrarCuriosidade() {
  pegar("texto-curiosidade").textContent = sortearCuriosidade();
}

pegar("btn-outra-curiosidade").addEventListener("click", mostrarCuriosidade);
mostrarCuriosidade();
