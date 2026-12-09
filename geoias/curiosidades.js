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
// Novas (dez/2026): Infopédia e Revista UFG (lenda do Anhanguera), Correio Braziliense (apelido
// "Goiás Velho", Iphan/Tordesilhas, Cora), Goiás de Norte a Sul (mágoa com Goiânia), O Popular
// (Goiandira e Cora primas), Jornal Opção (Leodegária de Jesus, Leolídio Caiado, Elder Rocha Lima,
// figurantes), Mais Goiás (novelas "Em Família" e "Coração Acelerado", 480 tons de areia),
// Governo de Goiás (Parque Estadual da Serra Dourada).
// Para não repetir o resto do jogo, ficaram de fora daqui: UNESCO, transferência da capital,
// FICA, detalhes do Fogaréu que já estão na Corrida e no Calendário, e a casa de Cora no rio.
// ============================================

var CURIOSIDADES = [
  // história e lendas
  "Anhanguera quer dizer \"diabo velho\" em tupi. Diz a lenda que o bandeirante pôs fogo numa vasilha de aguardente e ameaçou queimar os rios se os indígenas não mostrassem onde estava o ouro. Historiadores contam que esse truque talvez nem tenha sido dele.",
  "O apelido \"Goiás Velho\" surgiu quando Goiânia virou a nova capital: o povo passou a usar o nome para diferenciar a antiga capital da cidade nova.",
  "Tem vilaboense que nunca quis pisar em Goiânia, de tanta mágoa com a mudança da capital.",
  "Segundo o Iphan, a cidade foi o primeiro núcleo urbano reconhecido oficialmente a oeste da linha do Tratado de Tordesilhas.",
  "O nome antigo era Vila Boa de Goyaz. É por isso que quem nasce lá é chamado de vilaboense.",
  "O Palácio da Instrução foi o primeiro prédio em estilo Art Déco do estado.",

  // gente famosa
  "Cora Coralina estudou só até a quarta série, viveu 45 anos em São Paulo e voltou viúva para a casa da ponte em 1956. Publicou o primeiro livro aos 75 anos.",
  "A pintora Goiandira do Couto era prima em segundo grau de Cora Coralina.",
  "Leodegária de Jesus, a primeira mulher a publicar um livro em Goiás, viveu na cidade e lançou lá o livro \"Corôa de Lyrios\".",
  "O vilaboense Leolídio Caiado é lembrado como um dos precursores do ambientalismo no Brasil.",
  "O artista plástico e arquiteto Elder Rocha Lima nasceu na cidade em 1928 e se mudou para Goiânia em 1937, o mesmo ano em que a capital do estado mudou para lá.",

  // cinema e TV
  "A novela \"Em Família\", de Manoel Carlos (2014), teve os primeiros capítulos gravados em Goiânia, Pirenópolis e na Cidade de Goiás.",
  "Para a novela \"Coração Acelerado\" (2026), a Globo gravou na cidade e ainda montou em estúdio a cidade fictícia de Bom Retorno, inspirada em Pirenópolis e na Cidade de Goiás.",
  "Numa novela da Globo gravada na cidade, cerca de 100 moradores toparam trabalhar como figurantes.",

  // natureza
  "Na Serra Dourada há formações de rocha que parecem uma cidade de pedra, grutas e até um areal.",
  "Um artista da cidade já encontrou 480 tons diferentes de areia na Serra Dourada para pintar seus quadros.",

  // festas
  "No Fogaréu, a procissão passa pela Igreja do Rosário, que representa a Última Ceia, e sobe até a Igreja de São Francisco de Paula, que faz o papel do Monte das Oliveiras.",
  "Desde 2023, a Procissão do Fogaréu é patrimônio cultural imaterial do estado de Goiás, por lei.",

  // gastronomia
  "Gastronomia: Cora Coralina também era doceira e fazia doces cristalizados no fogão à lenha.",
  "Gastronomia: O alfenim é um docinho branco de açúcar modelado em forma de flores, bichinhos e imagens religiosas. Desde 2022 é patrimônio cultural imaterial de Goiás (Lei estadual 21.753/2022).",
  "Gastronomia: O nome alfenim vem do árabe e quer dizer \"aquilo que é branco\". O doce chegou ao Brasil nos navios portugueses.",
  "Gastronomia: Na Cidade de Goiás, só uma doceira ainda guarda os segredos do alfenim: Dona Silvia Curado, que vende os doces na janela de casa, no Largo do Chafariz.",
  "Gastronomia: As doceiras da cidade fazem doces cristalizados de caju, figo, laranja, cidra e mamão, além de uma criação própria: o limão glaceado recheado com doce de leite.",
  "Gastronomia: O empadão goiano é um dos pratos mais tradicionais da cidade, com receitas passadas de geração em geração. Foi tema de pesquisa da UEG em 2023.",
  "Gastronomia: O pastelinho, de massa fininha com doce de leite e canela, é patrimônio cultural imaterial de Goiás desde julho de 2023.",
  "Gastronomia: Bolo de arroz, pastelinho, empadão e flor de coco são iguarias que ajudam a contar quem são os vilaboenses."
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
