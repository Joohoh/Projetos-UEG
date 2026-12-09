// ============================================
// EVENTOS DO ANO NA CIDADE DE GOIÁS
//
// Aparecem no carrossel da aba "Agenda de Eventos", na ordem do ano.
//   mes     -> quando normalmente acontece (aparece no selo da foto)
//   nome    -> nome do evento
//   texto   -> uma frase curta sobre o evento
//   imagem  -> por enquanto são desenhos (img/eventos/). Para usar uma foto de
//              verdade, coloque a foto em img/eventos/ e troque o caminho.
//   credito -> autor e licença da foto (deixe "" se a imagem for nossa)
//
// Fontes: Governo de Goiás (goias.gov.br), Jornal Opção, O Hoje, Mais Goiás
// e o Atlas de Festas Populares de Goiás (UFG). Pesquisa de dez/2026.
// ============================================

var EVENTOS = [
  {
    mes: "Dezembro e janeiro",
    nome: "Folia de Reis",
    texto: "Foliões com bandeira, viola e cantoria passam de casa em casa lembrando a visita dos Reis Magos, até o Dia de Reis, em 6 de janeiro.",
    imagem: "img/eventos/folia-reis.svg",
    credito: ""
  },
  {
    mes: "Fevereiro ou março",
    nome: "Carnaval de marchinhas",
    texto: "Escolas de samba e blocos tomam o centro histórico. O Carnaval do Largo do Rosário, criado em 2003, mantém viva a tradição das marchinhas.",
    imagem: "img/eventos/carnaval.svg",
    credito: ""
  },
  {
    mes: "Março ou abril",
    nome: "Procissão do Fogaréu",
    texto: "Na Semana Santa, à meia-noite, a cidade apaga as luzes e os farricocos saem com tochas pelas ruas de pedra. A data muda com a Páscoa.",
    imagem: "img/eventos/fogareu.svg",
    credito: ""
  },
  {
    mes: "Maio ou junho",
    nome: "Festa do Divino Espírito Santo",
    texto: "Uma das festas religiosas mais tradicionais de Goiás, com a bandeira vermelha do Divino. Começa depois da Semana Santa e culmina no Pentecostes.",
    imagem: "img/eventos/divino.svg",
    credito: ""
  },
  {
    mes: "Junho",
    nome: "FICA: Festival de Cinema Ambiental",
    texto: "Uma semana de filmes sobre meio ambiente, oficinas, debates e shows de graça.",
    imagem: "img/eventos/fica.svg",
    credito: ""
  },
  {
    mes: "25 de julho",
    nome: "Aniversário e capital simbólica",
    texto: "No aniversário da cidade, fundada em 1727, o governo do estado se muda para lá e ela volta a ser a capital de Goiás por alguns dias.",
    imagem: "img/eventos/capital.svg",
    credito: ""
  },
  {
    mes: "26 de julho",
    nome: "Festa de Sant'Ana",
    texto: "Dia da padroeira da cidade e de todo o estado. O arraial que deu origem a Vila Boa nasceu com o nome de Arraial de Sant'Anna.",
    imagem: "img/eventos/santana.svg",
    credito: ""
  },
  {
    mes: "Outubro",
    nome: "Festa do Rosário",
    texto: "Celebração de Nossa Senhora do Rosário, ligada à igreja erguida em 1734 pela irmandade de pessoas negras escravizadas.",
    imagem: "img/eventos/rosario.svg",
    credito: ""
  },
  {
    mes: "Data varia",
    nome: "Cavalhadas",
    texto: "Cavaleiros de azul e de vermelho encenam a batalha entre cristãos e mouros. Na cidade, as Cavalhadas aconteceram pela primeira vez em 1820.",
    imagem: "img/eventos/cavalhadas.svg",
    credito: ""
  }
];
