// ============================================
// PERGUNTAS DO DESAFIO VILABOENSE
//
// Perguntas de história da Cidade de Goiás, com resposta curta para a forca.
// Não repetem as curiosidades da tela inicial (curiosidades.js).
//   pergunta -> o que aparece no lugar da foto
//   nome     -> a resposta (é ela que vira os espacinhos da forca)
//   apelidos -> outros jeitos de escrever que também valem
//   info     -> explicação que aparece no "i" depois de responder, com a fonte
//   facil    -> (opcional) pergunta mais fácil; toda partida sorteia algumas delas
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
  },
  {
    pergunta: "A Catedral de Sant'Ana começou a ser erguida, por ordem do ouvidor-geral Manoel Antunes da Fonseca, em que ano?",
    nome: "1743",
    apelidos: [],
    info: "Ela começou a ser construída em 1743, no lugar de uma pequena capela. Fonte: Jornal Opção (2023) e Mais Goiás."
  },
  {
    pergunta: "Pouco depois de construído, o teto da Catedral de Sant'Ana desabou. Em que ano?",
    nome: "1759",
    apelidos: [],
    info: "O teto caiu em 1759 e mobilizou moradores e devotos para a reconstrução. Depois de muitas quedas e reformas, o prédio atual é da década de 1930. Fonte: O Popular."
  },
  {
    pergunta: "Quantos degraus tem a escadaria que leva à Igreja de Santa Bárbara, no ponto mais alto da cidade?",
    nome: "87",
    apelidos: ["oitenta e sete"],
    info: "São 87 degraus. Eram de pedra-sabão e foram trocados por concreto por causa do risco de acidentes. Fonte: Revista UniAraguaia."
  },
  {
    pergunta: "A Igreja de Santa Bárbara foi construída entre 1775 e 1780, com pedra-sabão e adobe, por...",
    nome: "Cristóvão José Ferreira",
    apelidos: ["Cristovao Jose Ferreira", "Cristóvão Ferreira", "Cristovao Ferreira"],
    info: "Cristóvão José Ferreira começou a obra em 1775, e ela levou cinco anos. Fonte: Revista UniAraguaia; Google Arts & Culture (Unesco)."
  },
  {
    pergunta: "O teatro mais antigo do estado, inaugurado em 1857 no Beco da Lapa, é o Cine Teatro...",
    nome: "São Joaquim",
    apelidos: ["Sao Joaquim", "Cine Teatro São Joaquim", "Teatro São Joaquim"],
    info: "É considerado o primeiro teatro do Centro-Oeste e recebe as principais sessões do FICA. Fonte: Governo de Goiás."
  },
  {
    pergunta: "Em que ano o Teatro São Joaquim começou a exibir filmes?",
    nome: "1909",
    apelidos: [],
    info: "Começou em 1909 e exibiu filmes até 1926. A sala de cinema só foi modernizada em 2025. Fonte: Governo de Goiás (Secult)."
  },
  {
    pergunta: "Qual artista, nascida em Catalão mas criada na Cidade de Goiás, ficou conhecida no mundo todo por pintar com as areias coloridas da Serra Dourada?",
    nome: "Goiandira do Couto",
    apelidos: ["Goiandira", "Goiandira Ayres do Couto", "Goiandira Couto"],
    info: "Goiandira Ayres do Couto (1915-2011) nasceu em Catalão e viveu na Cidade de Goiás desde criança. A casa dela hoje é o Espaço Cultural Goiandira do Couto. Fonte: Governo de Goiás; O Popular."
  },
  {
    pergunta: "Em que ano Goiandira do Couto criou a sua técnica de pintar com as areias da Serra Dourada?",
    nome: "1967",
    apelidos: [],
    info: "Segundo a própria artista, a técnica nasceu na manhã de 18 de dezembro de 1967, e ganhou reconhecimento internacional. Fonte: entrevista a Renata Morais da Luz (Revista Temporis, UEG)."
  },
  {
    pergunta: "Qual pintor primitivista, nascido em Vila Boa em 1915, é chamado de \"Van Gogh do Cerrado\"?",
    nome: "Octo Marques",
    apelidos: ["Octo", "Octo Outurino Marques"],
    info: "Octo Marques (1915-1988) foi pintor, desenhista, escritor e gravurista, e dedicou a vida a retratar Vila Boa. Fonte: Jornal Opção; Governo de Goiás."
  },
  {
    pergunta: "Segundo a planta de Vila Boa feita em 1782, quantas casas a vila tinha?",
    nome: "554",
    apelidos: ["quinhentas e cinquenta e quatro"],
    info: "A planta, levantada a mando do governador Luís da Cunha Meneses, conta 554 casas e cerca de 3.000 moradores. Fonte: Wikimedia Commons (Imagens de Vilas e Cidades do Brasil Colonial, Edusp)."
  },
  {
    pergunta: "A Igreja do Rosário foi construída em 1734 pela Irmandade de Nossa Senhora do Rosário dos...",
    nome: "Pretos",
    apelidos: ["Homens Pretos", "dos Pretos"],
    info: "Era a igreja da irmandade de pessoas negras escravizadas, e a segunda igreja da cidade. Fonte: Revista Nós (UEG, 2021)."
  },
  {
    pergunta: "Qual governador sancionou, em 1983, a lei que tornou a Cidade de Goiás a Capital Simbólica do Estado?",
    nome: "Iris Rezende",
    apelidos: ["Iris", "Iris Rezende Machado", "Íris Rezende", "Íris"],
    info: "A Lei 9.314, de 21 de junho de 1983, manda os Poderes do Estado funcionarem ali, simbolicamente, na semana do dia 25 de julho. Fonte: Casa Civil de Goiás (legisla.casacivil.go.gov.br)."
  },
  {
    pergunta: "A Igreja de Nossa Senhora d'Abadia foi construída entre 1794 e qual ano?",
    nome: "1800",
    apelidos: [],
    info: "Construída de 1794 a 1800, é tombada pelo Iphan e pelo Estado e está no projeto de restauração de 2026. Fonte: Jornal Opção (projeto Rota da Fé)."
  },
  {
    pergunta: "O prédio do Museu das Bandeiras foi o único da cidade erguido a partir de uma planta projetada em qual país?",
    nome: "Portugal",
    apelidos: [],
    info: "A antiga Casa de Câmara e Cadeia, inaugurada em 1766, seguiu uma planta feita em Portugal. Fonte: Cadernos de Sociomuseologia (2025)."
  },
  {
    pergunta: "A Igreja de São João Batista, de 1761, segunda igreja da província, fica no antigo Arraial do...",
    nome: "Ferreiro",
    apelidos: ["Arraial do Ferreiro", "Igreja do Ferreiro"],
    info: "Ela fica na zona rural e é feita de taipa de pilão. Só a Matriz de Sant'Ana é mais antiga. Fonte: Mais Goiás."
  },
  {
    pergunta: "Entre 1940 e qual ano a Igreja do Rosário foi catedral da Prelazia de Santana do Bananal?",
    nome: "1956",
    apelidos: [],
    info: "Nesse tempo a cidade teve duas catedrais ao mesmo tempo: a do Rosário e a de Sant'Ana. Fonte: Governo de Goiás (Secult)."
  },
  {
    pergunta: "A Igreja do Rosário guarda o primeiro instrumento desse tipo do estado, restaurado pelo governo: o órgão de...",
    nome: "Tubos",
    apelidos: ["órgão de tubos", "orgao de tubos"],
    info: "O Órgão de Tubos da Igreja do Rosário é uma peça muito importante da música litúrgica em Goiás. Fonte: Governo de Goiás (Secult)."
  },
  {
    pergunta: "Qual artista esculpiu a estátua de bronze de Cora Coralina que fica na ponte da casa dela?",
    nome: "Cleider José",
    apelidos: ["Cleider Jose", "Cleider"],
    info: "A estátua tem 1,55 m e substituiu uma antiga, de barro, que não aguentou o tempo. Fonte: Mais Goiás; O Popular."
  },
  {
    pergunta: "Em que ano foi criado o Parque Estadual da Serra Dourada?",
    nome: "2003",
    apelidos: [],
    info: "O parque foi criado pelo Decreto 5.768, de 5 de junho de 2003, e tem cerca de 30 mil hectares. Fonte: Governo de Goiás (Semad)."
  },
  {
    pergunta: "As ruínas de qual antigo arraial da Cidade de Goiás vão virar um museu a céu aberto?",
    nome: "Ouro Fino",
    apelidos: ["Arraial de Ouro Fino", "Ourofino"],
    info: "O Governo de Goiás está transformando as ruínas do Arraial de Ouro Fino em museu a céu aberto. Fonte: Jornal Opção."
  },
  {
    pergunta: "Além de Sant'Anna, Ferreiro e Ouro Fino, Bartolomeu Bueno fundou em 1727 o arraial da...",
    nome: "Barra",
    apelidos: ["Arraial da Barra"],
    info: "Ao chegar para explorar o ouro do Rio Vermelho, ele fundou os arraiais de Ferreiro, Ouro Fino, da Barra e de Sant'Anna. Fonte: Caderno Virtual de Turismo (2021)."
  },
  {
    pergunta: "Em que ano morreu o escultor Veiga Valle, cujas obras hoje já são de domínio público?",
    nome: "1874",
    apelidos: [],
    info: "José Joaquim da Veiga Valle morreu em 24 de janeiro de 1874. Em 2024, a cidade e Pirenópolis lembraram os 150 anos da morte dele. Fonte: Jornal Opção."
  },
  {
    pergunta: "O Museu de Arte Sacra da Boa Morte guarda mais de quantas peças religiosas?",
    nome: "900",
    apelidos: ["novecentas"],
    info: "São mais de 900 peças, e é o maior acervo de Veiga Valle. O museu começou com 20 peças compradas de um antiquário por Dom Cândido. Fonte: Mais Goiás."
  },
  // ---------- mais fáceis (facil: true): toda partida traz algumas ----------
  {
    facil: true,
    pergunta: "Qual rio atravessa a Cidade de Goiás e passa embaixo da Ponte da Lapa?",
    nome: "Rio Vermelho",
    apelidos: ["Vermelho", "O Rio Vermelho"],
    info: "Foi nas margens do Rio Vermelho que o Anhanguera achou ouro e fundou o arraial que virou Vila Boa. Fonte: Correio Braziliense."
  },
  {
    facil: true,
    pergunta: "Em que ano a Unesco reconheceu o centro histórico da Cidade de Goiás como Patrimônio Mundial?",
    nome: "2001",
    apelidos: [],
    info: "O título veio em 16 de dezembro de 2001. Antes disso, o Iphan já tinha tombado o conjunto da cidade, em 1978. Fonte: Unesco e Jornal Opção."
  },
  {
    facil: true,
    pergunta: "Na Procissão do Fogaréu, os homens encapuzados que correm pelas ruas com tochas acesas são chamados de...",
    nome: "Farricocos",
    apelidos: ["Farricoco", "Os farricocos"],
    info: "À meia-noite as luzes da cidade se apagam e os farricocos saem com as tochas, representando a busca e a prisão de Jesus. Fonte: Governo de Goiás (Secult)."
  },
  {
    facil: true,
    pergunta: "A Procissão do Fogaréu acontece todo ano durante qual semana?",
    nome: "Semana Santa",
    apelidos: ["Santa", "A Semana Santa"],
    info: "A procissão sai na madrugada da quarta para a quinta-feira da Semana Santa, em frente à Igreja da Boa Morte. Fonte: Governo de Goiás (Secult)."
  },
  {
    facil: true,
    pergunta: "Em 1937, a Cidade de Goiás deixou de ser a capital do estado. Para qual cidade a capital foi levada?",
    nome: "Goiânia",
    apelidos: ["Goiania"],
    info: "O decreto de 23 de março de 1937 transferiu a capital para Goiânia, cidade nova construída para isso. Fonte: IBGE e Governo de Goiás (Casa Civil)."
  },
  {
    facil: true,
    pergunta: "Quem foi o interventor que comandou a construção de Goiânia e a mudança da capital?",
    nome: "Pedro Ludovico",
    apelidos: ["Pedro Ludovico Teixeira", "Ludovico"],
    info: "Pedro Ludovico Teixeira foi nomeado interventor de Goiás por Getúlio Vargas e assinou em 1937 o decreto que mudou a capital. Fonte: Jornal Opção e IBGE."
  },
  {
    facil: true,
    pergunta: "Qual poetisa nasceu em 1889 na Casa Velha da Ponte, que hoje é um museu com o nome dela?",
    nome: "Cora Coralina",
    apelidos: ["Cora", "Ana Lins dos Guimarães Peixoto Bretas"],
    info: "Cora Coralina era o pseudônimo de Ana Lins dos Guimarães Peixoto Bretas. O museu abriu em 20 de agosto de 1989, no centenário dela. Fonte: Museu Casa de Cora Coralina (Google Arts & Culture)."
  },
  {
    facil: true,
    pergunta: "Qual é a sigla do Festival Internacional de Cinema e Vídeo Ambiental, que acontece na cidade desde 1999?",
    nome: "FICA",
    apelidos: ["Fica"],
    info: "A primeira edição abriu em junho de 1999, no Teatro São Joaquim, e o festival se tornou um dos mais importantes de cinema ambiental. Fonte: Revista UFG e Governo de Goiás."
  },
  {
    facil: true,
    pergunta: "Qual bandeirante, apelidado de Anhanguera, encontrou ouro no Rio Vermelho e fundou o arraial que virou Vila Boa?",
    nome: "Bartolomeu Bueno",
    apelidos: ["Bartolomeu Bueno da Silva", "Anhanguera", "Bartolomeu"],
    info: "Bartolomeu Bueno da Silva, o Anhanguera, fundou o arraial em 1727. Fonte: Correio Braziliense."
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
