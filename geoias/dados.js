// LISTA DE LUGARES DO JOGO
//
// Cada lugar tem:
//   nome       -> resposta certa
//   tipo       -> igreja, predio, monumento ou natureza (as opções erradas
//                 do Passeio são do mesmo tipo, pra não dar pra acertar por descarte)
//   apelidos   -> outros nomes que também valem no modo "digitar"
//   foto       -> caminho da foto normal (deixe "" se ainda não tiver)
//   credito    -> autor e licença da foto
//   outrasFotos -> (opcional) mais fotos do mesmo lugar, cada uma com foto,
//                  credito, enquadrar e detalhes; a rodada sorteia uma delas
//   foto360    -> caminho da foto panorâmica 360° (deixe "" se não tiver)
//   rodada360  -> true se o lugar pode cair nas rodadas 5 e 10
//   lat, lng   -> coordenadas (botão direito no Google Maps). null = ainda não tem
//   detalhes   -> pontos bons pro zoom inicial (beiral, janela, sino...), em % de
//                 uma moldura de 1200x640 (o script converte para o tamanho da tela)
//   info       -> texto do botão "i"
//   fonte      -> de onde veio o texto do "i" (aparece em letra miudinha)
//
// Regras: pelo menos 10 lugares no total e pelo menos 2 com rodada360: true.
// Textos marcados com [ESCREVER] ainda precisam ser feitos.

var lugares = [
  {
    nome: "Museu Casa de Cora Coralina",
    tipo: "predio",
    apelidos: ["Casa de Cora Coralina", "Casa da Cora", "Casa Velha da Ponte"],
    foto: fotoLivre("PabloRegino CasaDeCoraCoralina Goias GO (26099941807).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93224,
    lng: -50.14017,
    detalhes: [{ x: 22, y: 73 }, { x: 47, y: 73 }, { x: 38, y: 52 }],
    info: "Construída por volta de 1770, a casa foi arrematada em leilão pela família de Cora em 1825 e ficou com ela até 1985. Cora nasceu ali em 1889, voltou viúva em 1956 e fazia doces cristalizados para se sustentar. Virou museu em 1989, no centenário dela.",
    fonte: "Museu Casa de Cora Coralina (Google Arts & Culture)"
  },
  {
    nome: "Chafariz de Cauda",
    tipo: "monumento",
    apelidos: ["Chafariz"],
    foto: fotoLivre("Pablo Regino Chafariz de Cauda Goias GO (39728628730).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93691,
    lng: -50.13978,
    detalhes: [{ x: 32, y: 45 }, { x: 33, y: 28 }, { x: 54, y: 53 }],
    info: "Foi erguido em 1778 para dividir com o Chafariz da Carioca a tarefa de abastecer a vila de água. O nome vem do aqueduto que chega por trás dele, comprido como uma cauda.",
    fonte: "Unesco/Embratur (Google Arts & Culture) e Lonely Planet"
  },
  {
    nome: "Museu das Bandeiras",
    tipo: "predio",
    apelidos: ["Casa de Câmara e Cadeia"],
    foto: fotoLivre("PabloRegino MuseudasBandeiras Goias GO (40929311742).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93786,
    lng: -50.14025,
    detalhes: [{ x: 53, y: 23 }, { x: 40, y: 33 }, { x: 53, y: 44 }],
    info: "O prédio, de 1766, foi o único da cidade construído a partir de uma planta desenhada em Portugal. Embaixo funcionava a cadeia e em cima a Câmara. Foi presídio até 1950 e virou museu, aberto ao público em 1954.",
    fonte: "Ibram (Plano Museológico do Museu das Bandeiras), Jornal Opção e InfoEscola"
  },
  {
    nome: "Igreja da Boa Morte",
    tipo: "igreja",
    apelidos: ["Museu de Arte Sacra", "Museu de Arte Sacra da Boa Morte", "Boa Morte"],
    foto: fotoLivre("PabloRegino MuseuArteSacraDaBoaMorte Goias GO- (40262160604).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93481,
    lng: -50.13982,
    detalhes: [{ x: 59, y: 39 }, { x: 81, y: 38 }, { x: 70, y: 68 }],
    info: "É de 1779 e é o grande exemplo do barroco na cidade. Um incêndio em 1921 destruiu o altar-mor. Desde 1969 abriga o Museu de Arte Sacra, com a maior coleção do escultor Veiga Valle, chamado de \"Aleijadinho goiano\". É dela que sai a Procissão do Fogaréu.",
    fonte: "Ibram/MPF, Revista Patrimônio e Memória (Unesp) e Governo de Goiás"
  },
  {
    nome: "Praça do Coreto",
    tipo: "monumento",
    apelidos: ["Coreto"],
    foto: fotoLivre("PabloRegino PracaDoCoreto Goias GO (40077671435).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: true,
    lat: -15.93396,
    lng: -50.14014,
    detalhes: [{ x: 65, y: 67 }, { x: 68, y: 22 }, { x: 51, y: 58 }],
    info: "O nome oficial é Praça Tasso de Camargo, mas todo mundo chama de Praça do Coreto. Tomar picolé ou sorvete de baru sentado ali é tradição de moradores e visitantes. Foi reformada e reaberta em janeiro de 2026.",
    fonte: "Curta Mais e O Popular (jan/2026)"
  },
  {
    nome: "Palácio Conde dos Arcos",
    tipo: "predio",
    apelidos: ["Palácio Conde dos Arcos"],
    foto: fotoLivre("PabloRegino PalacioCondedosArcos Goias GO (26099749767).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93447,
    lng: -50.14001,
    detalhes: [{ x: 36, y: 45 }, { x: 52, y: 44 }, { x: 72, y: 47 }],
    info: "Começou a ser construído em 1751 para ser a casa de Dom Marcos de Noronha, o Conde dos Arcos, primeiro governador da Capitania de Goiás. Daí o nome. Foi sede do governo por mais de 180 anos, e todo mês de julho a capital do estado volta simbolicamente para cá.",
    fonte: "Governo de Goiás (goias.gov.br/cultura) e Jornal Opção"
  },
  {
    nome: "Cruz do Anhanguera",
    tipo: "monumento",
    apelidos: ["Cruz"],
    foto: fotoLivre("Goiás, GO, Brazil - panoramio (36).jpg"),
    credito: "Foto: Josue Marinho, CC BY 3.0, via Wikimedia Commons",
    detalhes: [{ x: 43, y: 20 }, { x: 43, y: 38 }, { x: 44, y: 85 }],
    outrasFotos: [
      {
        foto: fotoLivre("Cruz do Anhanguera (Cidade de Goiás, Brasil).jpg"),
        // foto em pé: mostra a cruz e o monumento inteiro
        enquadrar: "50% 40%",
        credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
        detalhes: [{ x: 47, y: 15 }, { x: 48, y: 38 }, { x: 49, y: 71 }]
      }
    ],
    foto360: "",
    rodada360: false,
    lat: -15.93258,
    lng: -50.14003,
    info: "A cruz de madeira atribuída à bandeira do Anhanguera estava em Catalão e foi trazida para cá em 1916. Em 1918 ganhou um monumento à beira do Rio Vermelho, onde ficou por quase um século; hoje a cruz original fica guardada no Museu das Bandeiras. Conta a lenda que o bandeirante ganhou o apelido (\"diabo velho\", em tupi) ao pôr fogo em aguardente e ameaçar queimar os rios.",
    fonte: "Jornal Opção"
  },
  {
    nome: "Igreja do Rosário",
    tipo: "igreja",
    apelidos: ["Igreja de Nossa Senhora do Rosário", "Rosário"],
    foto: fotoLivre("Igreja Belíssima de Nossa Senhora do Rosário Cidade de Goiás.jpg"),
    // foto em pé: mostra a torre (a parte mais marcante da igreja)
    enquadrar: "50% 8%",
    credito: "Foto: Jackson Oliveira, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93104,
    lng: -50.14,
    detalhes: [{ x: 43, y: 53 }, { x: 54, y: 54 }, { x: 44, y: 82 }],
    outrasFotos: [
      {
        foto: fotoLivre("PabloRegino IgrejaNossaSenhoraDoRosario Goias GO (40262193214).jpg"),
        credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
        detalhes: [{ x: 78, y: 22 }, { x: 26, y: 45 }, { x: 43, y: 14 }]
      }
    ],
    info: "A primeira igreja foi erguida em 1734 pela irmandade de pessoas negras escravizadas. Era a segunda da cidade. Nos anos 1930 os frades dominicanos franceses a demoliram e construíram a atual, em estilo neogótico. Lá dentro está o primeiro órgão de tubos de Goiás, encomendado em 1947.",
    fonte: "Revista Nós (UEG), Revista Em Tempo de Histórias (UnB) e Governo de Goiás"
  },
  {
    nome: "Igreja de São Francisco de Paula",
    tipo: "igreja",
    apelidos: ["São Francisco de Paula", "São Francisco"],
    foto: fotoLivre("PabloRegino IgrejaSaoFranciscoDePaula Goias GO (40077745015).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93386,
    lng: -50.1418,
    detalhes: [{ x: 58, y: 41 }, { x: 51, y: 55 }, { x: 24, y: 63 }],
    info: "Construída em 1761, foi a terceira igreja da cidade. O forro da capela-mor tem pinturas do século XIX feitas pelo goiano André Antônio da Conceição.",
    fonte: "Revista UniAraguaia e Sinfrônio (UnB, 2021)"
  },
  {
    nome: "Ponte da Lapa e Rio Vermelho",
    tipo: "natureza",
    apelidos: ["Ponte da Lapa", "Rio Vermelho"],
    foto: fotoLivre("Ponte da Lapa (Cidade de Goiás, Brasil) 0.jpg"),
    credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: true,
    lat: -15.93235,
    lng: -50.14,
    detalhes: [{ x: 74, y: 48 }, { x: 42, y: 67 }, { x: 61, y: 26 }],
    info: "O nome vem da Igreja da Lapa, que ficava na beira do rio. Na grande enchente de 1839 o Rio Vermelho arrastou a igreja inteira, e contam que ela rodou com os sinos tocando. Cora Coralina, que morava ao lado, se chamava num poema de menina da ponte da Lapa.",
    fonte: "Caderno Virtual de Turismo (UFRJ) e O Popular"
  },
  // ---- lugares novos (dez/2026) ----
  // Fontes: Jornal Opção e Mais Goiás (Catedral), Revista UniAraguaia e Correio
  // Braziliense (Santa Bárbara), Jornal Opção e FLACSO (Mercado), Curta Mais (Cachoeira).
  {
    nome: "Catedral de Sant'Ana",
    tipo: "igreja",
    apelidos: ["Catedral", "Matriz", "Igreja Matriz", "Sant'Ana", "Santana", "Catedral de Santana"],
    foto: fotoLivre("PabloRegino IgrejaMatrizDeSantana Goias GO (39162533580).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93431,
    lng: -50.14051,
    detalhes: [{ x: 27, y: 30 }, { x: 42, y: 38 }, { x: 78, y: 40 }],
    info: "Começou a ser erguida em 1743, por ordem do ouvidor-geral Manoel Antunes da Fonseca, no lugar de uma capelinha. O teto desabou em 1759 e, depois de muitas quedas e reconstruções, o prédio de hoje é mais ou menos da década de 1930. Ganhou uma grande restauração, entregue em abril de 2025.",
    fonte: "Jornal Opção e Mais Goiás"
  },
  {
    nome: "Igreja de Santa Bárbara",
    tipo: "igreja",
    apelidos: ["Santa Bárbara", "Santa Barbara"],
    foto: fotoLivre("PabloRegino IgrejaSantaBarbara Goias GO (40971034151).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.92673,
    lng: -50.14637,
    detalhes: [{ x: 46, y: 55 }, { x: 62, y: 55 }, { x: 53, y: 27 }],
    info: "Construída entre 1775 e 1780 por Cristóvão José Ferreira, com adobe e pedra-sabão. Fica no alto de uma escadaria de 87 degraus e, lá de cima, dá pra ver o vale da cidade e a Serra Dourada.",
    fonte: "Revista UniAraguaia e Correio Braziliense"
  },
  {
    nome: "Mercado Municipal",
    tipo: "predio",
    apelidos: ["Mercado"],
    foto: fotoLivre("PabloRegino MercadoMunicipal Goias GO (40262169744).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93366,
    lng: -50.14262,
    detalhes: [{ x: 24, y: 52 }, { x: 51, y: 58 }, { x: 81, y: 20 }],
    info: "Com suas galerias de arcos, foi restaurado entre 2014 e 2016 com recursos do Iphan e reinaugurado na festa dos 15 anos do título de Patrimônio Mundial. Lá dentro fica a loja das Mulheres Coralinas, com doces e artesanato feitos por mulheres da cidade.",
    fonte: "Jornal Opção e FLACSO"
  },
  {
    nome: "Cine Teatro São Joaquim",
    tipo: "predio",
    apelidos: ["Teatro São Joaquim", "Cine Teatro", "São Joaquim"],
    foto: "img/fotos/cine-teatro-1.jpg",
    credito: "Foto: Turismo da Cidade de Goiás, cedida ao Geoiás (letreiro apagado para o jogo)",
    detalhes: [{ x: 45, y: 64 }, { x: 52, y: 30 }, { x: 15, y: 53 }],
    outrasFotos: [
      {
        foto: "img/fotos/cine-teatro-2.jpg",
        credito: "Foto: Turismo da Cidade de Goiás, cedida ao Geoiás (letreiro apagado para o jogo)",
        detalhes: [{ x: 41, y: 64 }, { x: 49, y: 28 }, { x: 68, y: 64 }]
      }
    ],
    foto360: "",
    rodada360: false,
    // OpenStreetMap (Rua Moretti Foggia, 17)
    lat: -15.93275,
    lng: -50.13977,
    info: "É o teatro mais antigo de Goiás. Foi inaugurado em 1857, no Beco da Lapa, por comerciantes da cidade, e em 1909 exibiu o primeiro filme de Vila Boa. Voltou a funcionar em 1992, no prédio atual, e em 2024 ganhou uma sala de cinema com projeção 4K. É o palco principal do FICA.",
    fonte: "Governo de Goiás (Secult e Ocupa Goiás), Jornal Opção e Mais Goiás"
  },
  {
    nome: "Igreja de São João Batista do Ferreiro",
    tipo: "igreja",
    apelidos: ["Igreja do Ferreiro", "São João Batista", "Ferreiro", "Igreja de São João Batista"],
    foto: "img/fotos/igreja-do-ferreiro.jpg",
    // foto em pé: mostra o telhado, as janelas e o alto da porta
    enquadrar: "50% 52%",
    credito: "Foto: Turismo da Cidade de Goiás, cedida ao Geoiás",
    detalhes: [{ x: 31, y: 55 }, { x: 74, y: 55 }, { x: 52, y: 21 }],
    foto360: "",
    rodada360: false,
    // centro do antigo Arraial do Ferreiro (OpenStreetMap), zona rural, fora do contorno da cidade
    lat: -15.91221,
    lng: -50.10220,
    info: "Fica no antigo Arraial do Ferreiro, um dos primeiros da região, na zona rural da Cidade de Goiás. Foi erguida em 1761 pelo tenente José Gomes, em taipa de pilão, e tombada em 1953. É uma das poucas igrejas da cidade que ainda têm um cemitério ao lado.",
    fonte: "Jornal Opção, O Hoje (out/2023) e Iphan (Panrotas, 2012)"
  },
  {
    nome: "Cachoeira das Andorinhas",
    tipo: "natureza",
    apelidos: ["Andorinhas", "Cachoeira"],
    foto: fotoLivre("PabloRegino CachoeiraDasAndorinhas Goias GO (40929521972).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    // queda d'água, ~7 km do centro (Tripadvisor e trilha do Wikiloc batem: -15.8858, -50.1867)
    lat: -15.88577,
    lng: -50.18660,
    detalhes: [{ x: 55, y: 14 }, { x: 49, y: 58 }, { x: 30, y: 40 }],
    info: "Uma das cachoeiras mais famosas da Cidade de Goiás. Fica na zona rural, a uns 6 km do centro por estrada de terra, e depois é só uma trilha leve de uns 450 metros. Não é das maiores, mas é um refúgio tranquilo no meio do cerrado.",
    fonte: "Curta Mais"
  }
];

// Nomes de OUTROS lugares reais da Cidade de Goiás (que ainda não estão no jogo),
// usados só como opção errada no Passeio Turístico, junto com os do mesmo tipo.
// Fonte da Serra Dourada: Governo de Goiás (Semad e Parques de Goiás).
// Fontes: Wikipédia (Goiás, Goiás), Governo de Goiás (Cine Teatro São Joaquim e
// Inventário Turístico do Caminho de Cora Coralina), Mais Goiás (Igreja do Ferreiro).
var DISTRATORES = {
  igreja: ["Igreja do Carmo", "Igreja da Abadia"],
  predio: ["Casa do Bispo"],
  monumento: ["Largo do Rosário", "Praça Castelo Branco"],
  natureza: ["Poço do Sucuri", "Poço da Sota", "Rio Bacalhau", "Balneário Santo Antônio"]
};
