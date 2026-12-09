// ============================================
// CURIOSIDADES DA CIDADE DE GOIÁS
//
// Aparecem na tela inicial ("Você sabia?") e no fim da partida.
// (Os eventos do ano ficam em eventos.js e aparecem no carrossel.) Para acrescentar, copie uma linha e troque o texto.
// Fontes: Governo de Goiás (goias.gov.br), Jornal Opção e Wikipédia (pesquisa de dez/2026).
// Gastronomia: Lei estadual 21.753/2022 do alfenim (legisla.casacivil.go.gov.br), Metrópoles (doceiras da
// Cidade de Goiás), Curta Mais (alfenim e pastelinho), Correio Braziliense (Casa de Cora),
// UEG (Alessandro P. da Silva, "Os saberes e fazeres da produção do empadão goiano", 2023)
// e Revista Humanas (UESPI, gastronomia como patrimônio da Cidade de Goiás).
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
  "A cidade recebe o FICA, um festival internacional de cinema sobre meio ambiente. Em 2026 foi a 27ª edição.",

  // gastronomia
  "Gastronomia: Cora Coralina também era doceira: fazia doces cristalizados no fogão à lenha da casa dela, que hoje é museu, à beira do Rio Vermelho.",
  "Gastronomia: O alfenim é um docinho branco de açúcar modelado em forma de flores, bichinhos e imagens religiosas. Desde 2022 é patrimônio cultural imaterial de Goiás (Lei estadual 21.753/2022).",
  "Gastronomia: O nome alfenim vem do árabe e quer dizer \"aquilo que é branco\". O doce chegou ao Brasil nos navios portugueses.",
  "Gastronomia: Na Cidade de Goiás, só uma doceira ainda guarda os segredos do alfenim: Dona Silvia Curado, que vende os doces na janela de casa, no Largo do Chafariz.",
  "Gastronomia: As doceiras da cidade fazem doces cristalizados de caju, figo, laranja, cidra e mamão, além de uma criação própria: o limão glaceado recheado com doce de leite.",
  "Gastronomia: O empadão goiano é um dos pratos mais tradicionais da cidade, com receitas passadas de geração em geração. Foi tema de pesquisa da UEG em 2023.",
  "Gastronomia: O pastelinho, de massa fininha com doce de leite e canela, é patrimônio cultural imaterial de Goiás desde julho de 2023.",
  "Gastronomia: Bolo de arroz, pastelinho, empadão e flor de coco são iguarias que ajudam a contar quem são os vilaboenses.",
  "Gastronomia: No Mercado Municipal, a loja das Mulheres Coralinas vende doces e artesanato feitos por mulheres da cidade."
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
