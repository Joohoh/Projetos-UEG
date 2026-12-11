// ============================================
// EVENTOS DO ANO NA CIDADE DE GOIÁS
//
// Aparecem no carrossel da aba "Calendário", na ordem do ano.
// Só eventos da própria Cidade de Goiás (não do estado todo).
//   mes     -> quando normalmente acontece (aparece no selo da foto)
//   nome    -> nome do evento
//   meses   -> números dos meses em que acontece, pro calendário ([] = data varia)
//   periodo -> (opcional) quando acontece, pros eventos sem dia certo
//   texto   -> uma frase curta sobre o evento
//   imagem  -> por enquanto são desenhos (img/eventos/). Para usar uma foto de
//              verdade, coloque a foto em img/eventos/ e troque o caminho.
//   credito -> autor e licença da foto (deixe "" se a imagem for nossa)
//
// Fontes: Governo de Goiás (goias.gov.br), Jornal Opção, O Hoje, Mais Goiás, O Popular
// e Curta Mais. Conferido em dez/2026 (a Festa do Divino saiu: não achamos fonte
// de que ela aconteça na Cidade de Goiás hoje).
// ============================================

var EVENTOS = [
  {
    mes: "Dezembro e janeiro",
    nome: "Folia de Reis",
    meses: [12, 1],
    periodo: "De dezembro até o Dia de Reis, 6 de janeiro",
    ate: { dia: 6, mes: 1 }, // no calendário de dezembro aparece "até 6 jan"
    texto: "Nas casas e ruas da Cidade de Goiás, foliões com bandeira, viola e cantoria lembram a visita dos Reis Magos, até o Dia de Reis, em 6 de janeiro.",
    imagem: "img/eventos/folia-reis.svg?v=4",
    credito: ""
  },
  {
    mes: "Fevereiro ou março",
    nome: "Carnaval de marchinhas",
    meses: [2, 3],
    texto: "As três escolas de samba e os blocos da cidade tomam o centro histórico. O Carnaval do Largo do Rosário, criado em 2003, mantém viva a tradição das marchinhas.",
    imagem: "img/eventos/carnaval.svg?v=5",
    credito: ""
  },
  {
    mes: "Março ou abril",
    nome: "Procissão do Fogaréu",
    meses: [3, 4],
    texto: "Na Semana Santa, à meia-noite, a cidade apaga as luzes e os farricocos saem com tochas pelas ruas de pedra. A data muda com a Páscoa.",
    imagem: "img/eventos/fogareu.svg?v=5",
    credito: ""
  },
  {
    mes: "Junho",
    nome: "FICA: Festival de Cinema Ambiental",
    meses: [6],
    periodo: "Em junho (os dias mudam a cada ano)",
    texto: "Uma semana de filmes sobre meio ambiente, oficinas, debates e shows de graça.",
    imagem: "img/eventos/fica.svg?v=5",
    credito: ""
  },
  {
    mes: "25 de julho",
    nome: "Aniversário e capital simbólica",
    meses: [7],
    texto: "No aniversário da cidade, fundada em 1727, o governo do estado se muda para lá e ela volta a ser a capital de Goiás por alguns dias.",
    imagem: "img/eventos/capital.svg?v=5",
    credito: ""
  },
  {
    mes: "26 de julho",
    nome: "Festa de Sant'Ana",
    meses: [7],
    texto: "Dia da padroeira da cidade, celebrada com missa na Catedral de Sant'Ana. O arraial que deu origem a Vila Boa nasceu com o nome de Arraial de Sant'Anna.",
    imagem: "img/eventos/santana.svg?v=5",
    credito: ""
  },
  {
    mes: "Agosto a outubro",
    nome: "Cavalhadas",
    meses: [8, 9, 10],
    periodo: "Entre agosto e outubro (a data muda a cada ano)",
    texto: "Cavaleiros de azul e de vermelho encenam a batalha entre cristãos e mouros. Na Cidade de Goiás, elas aconteceram pela primeira vez em 1820, na festa do Divino, e voltaram de vez em 2022.",
    imagem: "img/eventos/cavalhadas.svg?v=6",
    credito: ""
  },
  {
    mes: "Outubro",
    nome: "Nossa Senhora do Rosário",
    meses: [10],
    periodo: "7 de outubro, dia de Nossa Senhora do Rosário",
    texto: "No dia 7 de outubro, dia da santa, o Santuário do Rosário celebra com missa e coroação de Nossa Senhora. A igreja nasceu em 1734, erguida pela irmandade de pessoas negras escravizadas.",
    imagem: "img/eventos/rosario.svg?v=5",
    credito: ""
  },
  {
    mes: "3 a 12 de outubro",
    nome: "Nossa Senhora Aparecida",
    meses: [10],
    periodo: "De 3 a 12 de outubro, no Santuário de Areias",
    texto: "No povoado de Areias, a uns 9 km do centro, o santuário faz a festa da padroeira do Brasil. Na noite de 11 de outubro, romeiros saem da Catedral de Sant'Ana e vão a pé até lá na Caminhada da Fé.",
    imagem: "img/eventos/aparecida.svg?v=1",
    credito: ""
  }
];