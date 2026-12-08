// LISTA DE LUGARES DO JOGO
//
// Cada lugar tem:
//   nome       -> resposta certa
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
    apelidos: ["Casa de Cora Coralina", "Casa da Cora", "Casa Velha da Ponte"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93224,
    lng: -50.14017,
    detalhes: [],
    info: "Casa onde viveu a poeta Cora Coralina, à beira do Rio Vermelho. Hoje funciona como museu."
  },
  {
    nome: "Chafariz de Cauda",
    apelidos: ["Chafariz"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93691,
    lng: -50.13978,
    detalhes: [],
    info: "[ESCREVER]"
  },
  {
    nome: "Museu das Bandeiras",
    apelidos: ["Casa de Câmara e Cadeia"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93786,
    lng: -50.14025,
    detalhes: [],
    info: "Museu instalado na antiga Casa de Câmara e Cadeia da cidade. [CONFERIR E COMPLETAR]"
  },
  {
    nome: "Igreja da Boa Morte",
    apelidos: ["Museu de Arte Sacra", "Museu de Arte Sacra da Boa Morte", "Boa Morte"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93481,
    lng: -50.13982,
    detalhes: [],
    info: "Abriga o Museu de Arte Sacra da Boa Morte. É da porta dela que sai a Procissão do Fogaréu na Semana Santa."
  },
  {
    nome: "Praça do Coreto",
    apelidos: ["Coreto"],
    foto: "img/coreto.jpg",
    credito: "Foto: [AUTOR], [LICENÇA], via Wikimedia Commons",
    foto360: "",
    rodada360: true,
    lat: -15.93396,
    lng: -50.14014,
    detalhes: [
      { x: 45, y: 66 },
      { x: 45, y: 40 },
      { x: 29, y: 64 }
    ],
    info: "[ESCREVER]"
  },
  {
    nome: "Palácio Conde dos Arcos",
    apelidos: ["Palácio Conde dos Arcos"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93447,
    lng: -50.14001,
    detalhes: [],
    info: "[ESCREVER]"
  },
  {
    nome: "Cruz do Anhanguera",
    apelidos: ["Cruz"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93258,
    lng: -50.14003,
    detalhes: [],
    info: "Fica na Rua da Lapa, bem em frente à Ponte da Lapa. [COMPLETAR]"
  },
  {
    nome: "Igreja do Rosário",
    apelidos: ["Igreja de Nossa Senhora do Rosário", "Rosário"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93104,
    lng: -50.14,
    detalhes: [],
    info: "[ESCREVER]"
  },
  {
    nome: "Igreja de São Francisco de Paula",
    apelidos: ["São Francisco de Paula", "São Francisco"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: false,
    lat: -15.93386,
    lng: -50.1418,
    detalhes: [],
    info: "Por dentro tem arco cruzeiro, altar-mor de linhas simples e uma coleção valiosa de imagens sacras."
  },
  {
    nome: "Ponte da Lapa e Rio Vermelho",
    apelidos: ["Ponte da Lapa", "Rio Vermelho"],
    foto: "",
    credito: "",
    foto360: "",
    rodada360: true,
    lat: -15.93235,
    lng: -50.14,
    detalhes: [],
    info: "[ESCREVER]"
  }
];
