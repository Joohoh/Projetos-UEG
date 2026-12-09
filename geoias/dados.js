// LISTA DE LUGARES DO JOGO
//
// Cada lugar tem:
//   nome       -> resposta certa
//   tipo       -> igreja, predio, monumento ou natureza (as opções erradas
//                 do Passeio são do mesmo tipo, pra não dar pra acertar por descarte)
//   apelidos   -> outros nomes que também valem no modo "digitar"
//   foto       -> caminho da foto normal (deixe "" se ainda não tiver)
//   credito    -> autor e licença da foto
//   foto360    -> caminho da foto panorâmica 360° (deixe "" se não tiver)
//   rodada360  -> true se o lugar pode cair nas rodadas 5 e 10
//   lat, lng   -> coordenadas (botão direito no Google Maps). null = ainda não tem
//   detalhes   -> pontos bons pro zoom inicial, em % da foto (opcional)
//   info       -> texto do botão "i"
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
    detalhes: [],
    info: "Construída por volta de 1770, a casa foi comprada pelo trisavô de Cora em 1825 e nunca saiu da família. Cora nasceu ali em 1889, voltou viúva em 1956 e fazia doces cristalizados para se sustentar. Virou museu em 1989, no centenário dela."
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
    detalhes: [],
    info: "Foi erguido em 1778 para dividir com o Chafariz da Carioca a tarefa de abastecer a vila de água. O nome vem do aqueduto que chega por trás dele, comprido como uma cauda."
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
    detalhes: [],
    info: "O prédio, de 1766, foi o único da cidade construído a partir de uma planta desenhada em Portugal. Embaixo funcionava a cadeia e em cima a Câmara. Foi presídio até 1950 e virou museu, aberto ao público em 1954."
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
    detalhes: [],
    info: "Começou a ser erguida em 1779 e é o grande exemplo do barroco na cidade. Um incêndio em 1921 destruiu o altar-mor. Desde 1969 abriga o Museu de Arte Sacra, com a maior coleção do escultor Veiga Valle, chamado de \"Aleijadinho goiano\". É dela que sai a Procissão do Fogaréu."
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
    detalhes: [
      { x: 45, y: 66 },
      { x: 45, y: 40 },
      { x: 29, y: 64 }
    ],
    info: "O nome oficial é Praça Tasso de Camargo, mas todo mundo chama de Praça do Coreto. Tomar picolé ou sorvete de baru sentado ali é tradição de moradores e visitantes. Foi reformada e reaberta em janeiro de 2026."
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
    detalhes: [],
    info: "Começou a ser construído em 1751 para ser a casa de Dom Marcos de Noronha, o Conde dos Arcos, primeiro governador da Capitania de Goiás. Daí o nome. Foi sede do governo por mais de 180 anos, e todo mês de julho a capital do estado volta simbolicamente para cá."
  },
  {
    nome: "Cruz do Anhanguera",
    tipo: "monumento",
    apelidos: ["Cruz"],
    foto: fotoLivre("Cruz do Anhanguera (Cidade de Goiás, Brasil) .jpg"),
    // foto em pé: mostra a parte de cima (a cruz), não o meio
    enquadrar: "50% 6%",
    credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93258,
    lng: -50.14003,
    detalhes: [],
    info: "A cruz de madeira atribuída à bandeira do Anhanguera estava em Catalão e foi trazida para cá em 1916. Em 1918 ganhou um monumento à beira do Rio Vermelho. Conta a lenda que o bandeirante ganhou o apelido (\"diabo velho\", em tupi) ao pôr fogo em aguardente e ameaçar queimar os rios."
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
    detalhes: [],
    info: "A primeira igreja foi erguida em 1734 pela irmandade de pessoas negras escravizadas. Era a segunda da cidade. Nos anos 1930 os frades dominicanos franceses a demoliram e construíram a atual, em estilo neogótico. Lá dentro está o primeiro órgão de tubos de Goiás, encomendado em 1947."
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
    detalhes: [],
    info: "Construída em 1761, foi a terceira igreja da cidade. O forro da capela-mor tem pinturas do século XIX feitas pelo goiano André Antônio da Conceição."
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
    detalhes: [],
    info: "O nome vem da Igreja da Lapa, que ficava na beira do rio. Na grande enchente de 1839 o Rio Vermelho arrastou a igreja inteira, e contam que ela rodou com os sinos tocando. Cora Coralina, que morava ao lado, se chamava num poema de menina da ponte da Lapa."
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
    detalhes: [],
    info: "Começou a ser erguida em 1743, por ordem do ouvidor-geral Manoel Antunes da Fonseca, no lugar de uma capelinha. O teto desabou em 1759 e, depois de muitas quedas e reconstruções, o prédio de hoje é mais ou menos da década de 1930. Ganhou uma grande restauração, entregue em abril de 2025."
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
    detalhes: [],
    info: "Construída entre 1775 e 1780 por Cristóvão José Ferreira, com adobe e pedra-sabão. Fica no alto de uma escadaria de 87 degraus e, lá de cima, dá pra ver o vale da cidade e a Serra Dourada."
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
    detalhes: [],
    info: "Com suas galerias de arcos, foi restaurado entre 2014 e 2016 com recursos do Iphan e reinaugurado na festa dos 15 anos do título de Patrimônio Mundial. Lá dentro fica a loja das Mulheres Coralinas, com doces e artesanato feitos por mulheres da cidade."
  },
  {
    nome: "Cachoeira das Andorinhas",
    tipo: "natureza",
    apelidos: ["Andorinhas", "Cachoeira"],
    foto: fotoLivre("PabloRegino CachoeiraDasAndorinhas Goias GO (40929521972).jpg"),
    credito: "Foto: Pablo Regino / MTur Destinos (Ministério do Turismo), domínio público, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: null, // [FALTA] coordenada da cachoeira (fica na zona rural)
    lng: null,
    detalhes: [],
    info: "Uma das cachoeiras mais famosas da Cidade de Goiás. Fica na zona rural, a uns 6 km do centro por estrada de terra, e depois é só uma trilha leve de uns 450 metros. Não é das maiores, mas é um refúgio tranquilo no meio do cerrado."
  },
  // ---- monumentos à mostra e Serra Dourada (dez/2026) ----
  {
    nome: "Busto de Cora Coralina",
    tipo: "monumento",
    apelidos: ["Busto da Cora", "Cora Coralina"],
    foto: fotoLivre("Busto Cora Coralina (Cidade de Goiás, Brasil) .jpg"),
    enquadrar: "50% 40%",
    credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: null, // [FALTA] coordenada certa do busto
    lng: null,
    detalhes: [],
    info: "Homenagem à poeta Anna Lins dos Guimarães Peixoto Bretas, a Cora Coralina, que nasceu na cidade em 1889 e viveu os últimos anos na casa velha da ponte, à beira do Rio Vermelho."
  },
  {
    nome: "Busto de Epitácio Pessoa",
    tipo: "monumento",
    apelidos: ["Epitácio Pessoa", "Epitacio Pessoa"],
    foto: fotoLivre("Busto de Epitacio Pessoa (Cidade de Goiás, Brasil) 1.jpg"),
    enquadrar: "50% 30%",
    credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93143,
    lng: -50.13995,
    detalhes: [],
    info: "Homenagem a Epitácio Pessoa, presidente do Brasil de 1919 a 1922. O busto fica na Rua Coronel Joaquim Cunha Bastos, no centro histórico."
  },
  {
    nome: "Busto de Sebastião Fleury Curado",
    tipo: "monumento",
    apelidos: ["Sebastião Fleury Curado", "Sebastiao Fleury Curado", "Fleury Curado"],
    foto: fotoLivre("Busto Sebastião Fleury Curado (Cidade de Goiás, Brasil) 2.jpg"),
    enquadrar: "50% 35%",
    credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: null, // [FALTA] coordenada certa do busto
    lng: null,
    detalhes: [],
    info: "Homenagem a Sebastião Fleury Curado, nome de uma família tradicional da cidade. Ele também dá nome à Avenida Sebastião Fleury, no centro."
  },
  {
    nome: "Busto de Agenor Alves de Castro",
    tipo: "monumento",
    apelidos: ["Agenor Alves de Castro", "Busto do Mercado"],
    foto: fotoLivre("Busto de Agenor Alves de Castro (Mercado Municipal, Cidade de Goiás, Brasil).jpg"),
    credito: "Foto: Eugenio Hansen, OFS, CC BY-SA 4.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: -15.93366,
    lng: -50.14262,
    detalhes: [],
    info: "Fica no Mercado Municipal, em frente às galerias de arcos. É uma homenagem a Agenor Alves de Castro."
  },
  {
    nome: "Serra Dourada",
    tipo: "natureza",
    apelidos: ["Parque Estadual da Serra Dourada", "Serra"],
    foto: fotoLivre("Paredões da Serra Dourada.JPG"),
    credito: "Foto: Carla de Deus, CC BY-SA 3.0, via Wikimedia Commons",
    foto360: "",
    rodada360: false,
    lat: null, // fica fora da cidade (parque estadual)
    lng: null,
    detalhes: [],
    info: "A serra cerca a Cidade de Goiás como uma muralha natural e fica dourada com o pôr do sol. Desde 2003 é protegida pelo Parque Estadual da Serra Dourada, de uns 30 mil hectares, entre Cidade de Goiás, Mossâmedes e Buriti de Goiás."
  }
];

// Nomes de OUTROS lugares reais da Cidade de Goiás (que ainda não estão no jogo),
// usados só como opção errada no Passeio Turístico, junto com os do mesmo tipo.
// Fonte da Serra Dourada: Governo de Goiás (Semad e Parques de Goiás).
// Fontes: Wikipédia (Goiás, Goiás), Governo de Goiás (Cine Teatro São Joaquim e
// Inventário Turístico do Caminho de Cora Coralina), Mais Goiás (Igreja do Ferreiro).
var DISTRATORES = {
  igreja: ["Igreja do Carmo", "Igreja da Abadia", "Igreja de São João Batista do Ferreiro"],
  predio: ["Cine Teatro São Joaquim", "Casa do Bispo"],
  monumento: ["Largo do Rosário", "Praça Castelo Branco"],
  natureza: ["Poço do Sucuri", "Poço da Sota", "Rio Bacalhau", "Balneário Santo Antônio"]
};
