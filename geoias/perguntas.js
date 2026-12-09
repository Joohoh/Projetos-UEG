// ============================================
// PERGUNTAS DO DESAFIO VILABOENSE
//
// Perguntas de história da Cidade de Goiás, com resposta curta para a forca.
// Não repetem as curiosidades da tela inicial (curiosidades.js).
//   pergunta -> o que aparece no lugar da foto
//   nome     -> a resposta (é ela que vira os espacinhos da forca)
//   apelidos -> outros jeitos de escrever que também valem
//   info     -> explicação que aparece no "i" depois de responder, com a fonte
// ============================================

var PERGUNTAS = [
  {
    pergunta: "Antes de ser Vila Boa, o povoado fundado na corrida do ouro, às margens do Rio Vermelho, se chamava Arraial de...",
    nome: "Sant'Anna",
    apelidos: ["Santana", "Sant Anna", "Sant'Ana", "Santa Ana", "Arraial de Sant'Anna"],
    info: "O arraial nasceu com o nome de Sant'Anna, a mesma santa que até hoje é padroeira da cidade e do estado. Fonte: O Hoje (jul/2025)."
  },
  {
    pergunta: "Em 1818, a pedido do bispo, Vila Boa foi elevada a cidade. Que nome ela recebeu?",
    nome: "Cidade de Goyaz",
    apelidos: ["Cidade de Goiás", "Goyaz", "Goiás", "Cidade de Goias"],
    info: "Vila Boa de Goyaz virou Cidade de Goyaz em 1818, nome que mantém até hoje (com a grafia atual). Fonte: Caderno Virtual de Turismo, 2021."
  },
  {
    pergunta: "Quem foi o primeiro governador da Capitania de Goiás, que dá nome ao palácio do governo na cidade?",
    nome: "Conde dos Arcos",
    apelidos: ["Dom Marcos de Noronha", "Marcos de Noronha", "Conde Dos Arcos", "D. Marcos de Noronha"],
    info: "Dom Marcos de Noronha, o Conde dos Arcos, tomou posse em 1749 e mandou construir o palácio a partir de 1751. Fonte: Governo de Goiás (goias.gov.br)."
  },
  {
    pergunta: "Na grande enchente de 1839, o Rio Vermelho arrastou uma igreja inteira, que ficava na beira do rio. Igreja da...",
    nome: "Lapa",
    apelidos: ["Igreja da Lapa", "Nossa Senhora da Lapa"],
    info: "A Igreja de Nossa Senhora da Lapa ficava onde hoje está a Ponte da Lapa. Contam que ela rodou com os sinos tocando. Fonte: O Popular."
  },
  {
    pergunta: "Qual escultor de santos, chamado de \"Aleijadinho goiano\", tem a maior coleção de obras no Museu de Arte Sacra da Boa Morte?",
    nome: "Veiga Valle",
    apelidos: ["Veiga Vale", "José Joaquim da Veiga Valle", "Jose Joaquim da Veiga Valle"],
    info: "José Joaquim da Veiga Valle (1806-1874) nasceu em Pirenópolis e viveu na Cidade de Goiás. Fonte: Ministério Público Federal / Iphan."
  },
  {
    pergunta: "O prédio do Museu das Bandeiras foi construído em 1766. Embaixo funcionava a cadeia, e em cima, a Casa de...",
    nome: "Câmara",
    apelidos: ["Camara", "Casa de Câmara", "Câmara e Cadeia"],
    info: "Era a Casa de Câmara e Cadeia, e funcionou como presídio até 1950. Fonte: InfoEscola e Ibram."
  },
  {
    pergunta: "Qual serra fica ao redor da Cidade de Goiás e dá as cores das famosas pinturas com areia?",
    nome: "Serra Dourada",
    apelidos: ["Dourada"],
    info: "A cidade fica no sopé da Serra Dourada, cujas areias coloridas viraram tinta nas mãos de artistas goianos. Fonte: Mais Goiás."
  },
  {
    pergunta: "A cruz atribuída à bandeira do Anhanguera estava em outra cidade goiana e foi trazida para cá em 1916. De qual cidade?",
    nome: "Catalão",
    apelidos: ["Catalao"],
    info: "A cruz ficou quase dois séculos em Catalão e foi levada de trem para a Cidade de Goiás, onde ganhou um monumento em 1918. Fonte: Jornal Opção."
  },
  {
    pergunta: "Em que ano aconteceram as primeiras Cavalhadas na Cidade de Goiás, durante a festa do Divino?",
    nome: "1820",
    apelidos: [],
    info: "As Cavalhadas da cidade aconteceram pela primeira vez em 1820, durante as festividades do Divino Espírito Santo. Fonte: Governo de Goiás."
  },
  {
    pergunta: "A antiga Igreja do Rosário, de 1734, foi demolida nos anos 1930. A nova foi construída em que estilo?",
    nome: "Neogótico",
    apelidos: ["Neogotico", "Neo-gótico", "Neo gótico", "Gótico", "Gotico"],
    info: "A igreja dos irmãos escravizados deu lugar à atual, de exterior neogótico, construída pelos frades dominicanos. Fonte: Iphan / Google Arts & Culture."
  },
  {
    pergunta: "Em que ano foi construído o Chafariz de Cauda, para dividir o abastecimento de água com o Chafariz da Carioca?",
    nome: "1778",
    apelidos: [],
    info: "O nome \"de Cauda\" vem do aqueduto comprido que chega por trás dele. Fonte: Lonely Planet e Wanderlog."
  },
  {
    pergunta: "Num de seus poemas mais famosos, Cora Coralina se apresenta com o apelido de infância. \"Eu sou...\"",
    nome: "Aninha",
    apelidos: [],
    info: "Cora Coralina era o nome artístico de Ana Lins dos Guimarães Peixoto Bretas, a Aninha da Ponte da Lapa. Fonte: Governo de Goiás (Inventário Turístico)."
  },
  {
    pergunta: "Qual governador começou, em 1961, a tradição de transferir simbolicamente a capital para a Cidade de Goiás?",
    nome: "Mauro Borges",
    apelidos: ["Borges"],
    info: "A transferência começou no governo de Mauro Borges, foi suspensa em 1978 e voltou por lei em 1983. Fonte: Jornal Opção e Governo de Goiás."
  }
];

// os campos que o jogo espera de um "lugar" (as perguntas não têm foto nem mapa)
PERGUNTAS.forEach(function (p) {
  p.foto = "";
  p.foto360 = "";
  p.credito = "";
  p.lat = null;
  p.lng = null;
});
