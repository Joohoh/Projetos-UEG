// ============================================
// AVATARES: "fotinhas" de perfil com a nossa coleção de ícones da região
//
// Cada avatar tem um código (é isso que fica salvo na conta),
// um nome (aparece quando passa o mouse) e a imagem em img/avatares/.
// Para criar um novo: coloque a imagem redonda em img/avatares/,
// copie uma linha abaixo e acrescente o código também no firestore.rules.
// ============================================

var AVATARES = [
  { codigo: "loboguara", nome: "Lobo-guará" },
  { codigo: "tucano",    nome: "Tucano" },
  { codigo: "arara",     nome: "Arara-canindé" },
  { codigo: "seriema",   nome: "Seriema" },
  { codigo: "coruja",    nome: "Coruja-buraqueira" },
  { codigo: "tamandua",  nome: "Tamanduá-bandeira" },
  { codigo: "capivara",  nome: "Capivara" },
  { codigo: "pequi",     nome: "Pequi" },
  { codigo: "ipe",       nome: "Ipê-amarelo" },
  { codigo: "buriti",    nome: "Buriti" },
  { codigo: "pamonha",   nome: "Pamonha" },
  { codigo: "empadao",   nome: "Empadão goiano" },
  { codigo: "viola",     nome: "Viola caipira" },
  { codigo: "chapeu",    nome: "Chapéu de vaqueiro" },
  { codigo: "coreto",    nome: "Coreto" },
  { codigo: "tocha",     nome: "Tocha do Fogaréu" }
];

var AVATAR_PADRAO = "ipe";

function acharAvatar(codigo) {
  return AVATARES.filter(function (a) { return a.codigo === codigo; })[0] || null;
}

// coloca o avatar dentro de um elemento da página.
// Contas antigas (com emoji salvo) aparecem com o avatar padrão.
function desenharAvatar(elemento, codigo) {
  var avatar = acharAvatar(codigo) || acharAvatar(AVATAR_PADRAO);
  elemento.textContent = "";
  var img = document.createElement("img");
  img.src = "img/avatares/" + avatar.codigo + ".png";
  img.alt = "";
  elemento.appendChild(img);
  elemento.title = avatar.nome;
  elemento.classList.add("com-desenho");
}
