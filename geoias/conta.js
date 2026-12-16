// ============================================
// CONTA: login, cadastro, confirmação de e-mail e sair
// ============================================

var usuarioAtual = null;    // { uid, email, apelido, cidade, avatar, criadoEm }

// a lista de avatares (ícones da região) fica em avatares.js


// ---------- Apoio ----------

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// sugestão de apelido: "maria.silva_23@gmail.com" -> "Maria Silva"
function nomeDoEmail(email) {
  var parte = email.split("@")[0].split("+")[0];
  var palavras = parte
    .replace(/[0-9]+/g, " ")
    .split(/[._\-\s]+/)
    .filter(function (p) { return p !== ""; });

  if (palavras.length === 0) {
    return "";
  }
  return palavras.map(function (p) {
    return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
  }).join(" ").slice(0, 20).trim();
}

// apelido: 2 a 20 caracteres, só letras, números, espaço, ponto, traço e sublinhado
// apelido de quem acabou de criar a conta: vem do e-mail; se não servir, vira "Vilaboense 123"
function apelidoAutomatico(email) {
  var apelido = nomeDoEmail(email);
  if (conferirApelido(apelido)) {
    apelido = "Vilaboense " + (100 + Math.floor(Math.random() * 900));
  }
  return apelido;
}

function conferirApelido(apelido) {
  if (apelido.length < 2 || apelido.length > 20) {
    return "O apelido precisa ter de 2 a 20 caracteres.";
  }
  if (!/^[\p{L}\p{N} ._-]+$/u.test(apelido)) {
    return "Use só letras, números, espaço, ponto ou traço no apelido.";
  }
  if (textoOfensivo(apelido)) {
    return "Esse apelido não é permitido. Escolha outro, sem palavrão ou ofensa.";
  }
  return "";
}

function calcularIdade(dataTexto) {
  var nascimento = new Date(dataTexto + "T00:00:00");
  var hoje = new Date();
  var idade = hoje.getFullYear() - nascimento.getFullYear();
  var fezAniversario = hoje.getMonth() > nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() >= nascimento.getDate());
  return fezAniversario ? idade : idade - 1;
}

function traduzirErro(erro) {
  var mensagens = {
    "auth/invalid-email": "E-mail inválido.",
    "auth/email-already-in-use": "Já existe uma conta com esse e-mail. Tente entrar.",
    "auth/weak-password": "Senha fraca. Use pelo menos 8 caracteres, com letras e números.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/invalid-login-credentials": "E-mail ou senha incorretos.",
    "auth/wrong-password": "E-mail ou senha incorretos.",
    "auth/user-not-found": "E-mail ou senha incorretos.",
    "auth/user-disabled": "Esta conta foi desativada.",
    "auth/too-many-requests": "Muitas tentativas. Espere alguns minutos e tente de novo.",
    "auth/network-request-failed": "Sem conexão com a internet.",
    "auth/popup-blocked": "O navegador bloqueou a janelinha do Google. Libere pop-ups para este site e tente de novo.",
    "auth/account-exists-with-different-credential": "Esse e-mail já tem conta com senha. Entre com e-mail e senha.",
    "auth/unauthorized-domain": "Este endereço do site ainda não foi liberado no Firebase.",
    "geoias/google-sem-firebase": "O login com Google só funciona com o Firebase ligado.",
    "permission-denied": "Sem permissão para isso. Confira se as regras do Firestore foram publicadas (veja o README).",
    "unavailable": "Sem conexão com o servidor. Tente de novo.",
    "local/sem-email": "No modo de teste não há envio de e-mail. Crie outra conta para testar."
  };
  return mensagens[erro && erro.code] || "Algo deu errado (" + ((erro && erro.code) || erro) + ").";
}

// desenha a grade de avatares; o escolhido fica guardado em data-escolhido
// aoEscolher (opcional): função chamada quando a pessoa clica num avatar
function montarAvatares(caixaId, escolhido, aoEscolher) {
  var caixa = pegar(caixaId);
  caixa.innerHTML = "";
  caixa.dataset.escolhido = escolhido;

  AVATARES.forEach(function (avatar) {
    var botao = document.createElement("button");
    botao.type = "button";
    botao.className = "avatar opcao-avatar" + (avatar.codigo === escolhido ? " escolhido" : "");
    desenharAvatar(botao, avatar.codigo);
    botao.setAttribute("aria-label", avatar.nome);
    botao.addEventListener("click", function () {
      caixa.dataset.escolhido = avatar.codigo;
      caixa.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("escolhido", b === botao);
      });
      if (aoEscolher) aoEscolher(avatar.codigo);
    });
    caixa.appendChild(botao);
  });
}

// trava ou destrava todos os campos e botões de um formulário
function travar(formId, travado) {
  pegar(formId).querySelectorAll("button, input").forEach(function (el) {
    el.disabled = travado;
  });
}


// ---------- Trocar de tela ----------

function atualizarTopo() {
  pegar("nome-usuario").textContent = usuarioAtual.apelido;
  desenharAvatar(pegar("avatar-topo"), usuarioAtual.avatar);
  pegar("saudacao").textContent = "Vamos explorar Goiás Velho, " + usuarioAtual.apelido + "?";
}

function irParaLogin() {
  pegar("erro-login").textContent = "";
  mostrarTela("tela-login");
}

function irParaCadastro() {
  pegar("erro-cadastro").textContent = "";
  montarLocal("cad", "");
  mostrarTela("tela-cadastro");
}

function irParaVerificar(email) {
  pegar("verificar-email").textContent = email;
  pegar("msg-verificar").textContent = "";
  mostrarTela("tela-verificar");
}

// apelido de quem entra pela primeira vez (ex.: pelo Google): o primeiro nome, de 2 a 20 letras
function apelidoInicial(user) {
  var base = (user.nome || nomeDoEmail(user.email) || "").trim().split(/\s+/)[0] || "";
  base = base.slice(0, 20);
  return base.length >= 2 ? base : "Jogador";
}

// lê (ou cria, se faltar) o perfil e abre a tela inicial
function carregarUsuario(user) {
  return Servidor.lerPerfil(user.uid)
    .then(function (perfil) {
      if (perfil) return perfil;
      return Servidor.criarPerfil(user.uid, {
        apelido: apelidoInicial(user),
        cidade: "",
        avatar: AVATAR_PADRAO
      });
    })
    .then(function (perfil) {
      usuarioAtual = {
        uid: user.uid,
        email: user.email,
        apelido: perfil.apelido,
        cidade: perfil.cidade || "",
        avatar: acharAvatar(perfil.avatar) ? perfil.avatar : AVATAR_PADRAO, // avatar antigo vira o padrão
        criadoEm: perfil.criadoEm
      };
      atualizarTopo();
      mostrarTela("tela-inicio");
    })
    .catch(function (erro) {
      pegar("erro-login").textContent = traduzirErro(erro);
      mostrarTela("tela-login");
    });
}

// o servidor avisa sempre que alguém entra ou sai (e também ao abrir a página)
function quandoMudarLogin(user) {
  if (!user) {
    usuarioAtual = null;
    irParaLogin();
  } else if (!user.verificado) {
    irParaVerificar(user.email);
  } else {
    carregarUsuario(user);
  }
}


// ---------- Entrar e sair ----------

function entrar(evento) {
  evento.preventDefault();
  var email = pegar("login-email").value.trim();
  var senha = pegar("login-senha").value;
  pegar("erro-login").textContent = "";

  travar("form-login", true);
  Servidor.entrar(email, senha)
    .catch(function (erro) {
      pegar("erro-login").textContent = traduzirErro(erro);
    })
    .then(function () {
      travar("form-login", false);
      pegar("login-senha").value = "";
    });
}

function entrarComGoogle(idBotao, idErro) {
  pegar(idErro).textContent = "";
  pegar(idBotao).disabled = true;
  Servidor.entrarComGoogle()
    .catch(function (erro) {
      // fechar a janelinha do Google não é erro
      if (erro && (erro.code === "auth/popup-closed-by-user" || erro.code === "auth/cancelled-popup-request")) return;
      pegar(idErro).textContent = traduzirErro(erro);
    })
    .then(function () { pegar(idBotao).disabled = false; });
}
// no Google não existe "criar conta" separado: a primeira entrada já cria o perfil
pegar("btn-google").addEventListener("click", function () { entrarComGoogle("btn-google", "erro-login"); });
pegar("btn-google-cad").addEventListener("click", function () { entrarComGoogle("btn-google-cad", "erro-cadastro"); });

function esqueciSenha() {
  var email = pegar("login-email").value.trim();
  if (!emailValido(email)) {
    pegar("erro-login").textContent = "Digite seu e-mail no campo acima e clique de novo em \"Esqueci minha senha\".";
    return;
  }
  Servidor.esqueciSenha(email)
    .then(function () {
      pegar("erro-login").textContent = "Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha.";
    })
    .catch(function (erro) {
      pegar("erro-login").textContent = traduzirErro(erro);
    });
}

function sair() {
  Servidor.sair(); // quandoMudarLogin leva de volta para a tela de login
}


// ---------- Cadastro ----------

function conferirCadastro() {
  var email = pegar("cad-email").value.trim();
  var nascimento = pegar("cad-nascimento").value;
  var senha = pegar("cad-senha").value;

  if (!emailValido(email)) return "Digite um e-mail válido.";
  if (textoOfensivo(valorLocal("cad"))) return "Confira o nome da cidade.";
  if (!nascimento) return "Preencha sua data de nascimento.";
  var idade = calcularIdade(nascimento);
  if (idade < 0 || idade > 120) return "Confira sua data de nascimento.";
  if (senha.length < 8 || !/[A-Za-z]/.test(senha) || !/[0-9]/.test(senha)) {
    return "A senha precisa ter pelo menos 8 caracteres, com letras e números.";
  }
  if (senha !== pegar("cad-senha2").value) return "As duas senhas não são iguais.";
  if (idade < 12 && !pegar("cad-responsavel").checked) {
    return "Menores de 12 anos precisam da autorização de um responsável.";
  }
  if (!pegar("cad-termos").checked) return "Marque que você concorda para criar a conta.";
  return "";
}

function cadastrar(evento) {
  evento.preventDefault();
  var problema = conferirCadastro();
  pegar("erro-cadastro").textContent = problema;
  if (problema) return;

  var nascimento = pegar("cad-nascimento").value;
  var publico = {
    apelido: apelidoAutomatico(pegar("cad-email").value.trim()),
    cidade: valorLocal("cad"),
    avatar: AVATAR_PADRAO // todo mundo começa com o ipê; troca depois no perfil
  };
  var privado = {
    nascimento: nascimento,
    responsavel: calcularIdade(nascimento) < 12
  };

  travar("form-cadastro", true);
  Servidor.criarConta(pegar("cad-email").value.trim(), pegar("cad-senha").value, publico, privado)
    .then(function (user) {
      pegar("form-cadastro").reset();
      esconder("linha-responsavel");
      if (!user.verificado) {
        irParaVerificar(user.email);
      }
      // se já está verificado (modo de teste), quandoMudarLogin abre o jogo
    })
    .catch(function (erro) {
      pegar("erro-cadastro").textContent = traduzirErro(erro);
    })
    .then(function () {
      travar("form-cadastro", false);
    });
}


// ---------- Confirmar e-mail ----------

function jaConfirmei() {
  pegar("msg-verificar").textContent = "Conferindo...";
  Servidor.conferirVerificacao()
    .then(function (user) {
      if (!user) {
        pegar("msg-verificar").textContent = "Ainda não aparece como confirmado. Clique no link do e-mail e tente de novo.";
        return;
      }
      return carregarUsuario(user);
    })
    .catch(function (erro) {
      pegar("msg-verificar").textContent = traduzirErro(erro);
    });
}

function reenviarEmail() {
  Servidor.reenviarVerificacao()
    .then(function () {
      pegar("msg-verificar").textContent = "E-mail reenviado!";
    })
    .catch(function (erro) {
      pegar("msg-verificar").textContent = traduzirErro(erro);
    });
}


// ---------- Ligando os botões ----------

pegar("form-login").addEventListener("submit", entrar);
pegar("btn-esqueci").addEventListener("click", esqueciSenha);
pegar("btn-ir-cadastro").addEventListener("click", irParaCadastro);
pegar("btn-ir-login").addEventListener("click", irParaLogin);
pegar("form-cadastro").addEventListener("submit", cadastrar);
pegar("btn-ja-confirmei").addEventListener("click", jaConfirmei);
pegar("btn-reenviar").addEventListener("click", reenviarEmail);
pegar("btn-outra-conta").addEventListener("click", sair);
pegar("btn-sair").addEventListener("click", sair);

// olhinho: mostra ou esconde a senha (desenhos simples, sem emoji)
var OLHO_ABERTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var OLHO_FECHADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
document.querySelectorAll(".ver-senha").forEach(function (botao) {
  botao.addEventListener("click", function () {
    var campo = botao.previousElementSibling;
    var mostrando = campo.type === "text";
    campo.type = mostrando ? "password" : "text";
    botao.innerHTML = mostrando ? OLHO_ABERTO : OLHO_FECHADO;
    botao.setAttribute("aria-label", mostrando ? "Mostrar senha" : "Esconder senha");
  });
});


// menores de 12 anos: pede a autorização do responsável
pegar("cad-nascimento").addEventListener("change", function () {
  var data = pegar("cad-nascimento").value;
  if (data && calcularIdade(data) < 12) {
    mostrar("linha-responsavel");
  } else {
    esconder("linha-responsavel");
  }
});

if (MODO_LOCAL) {
  var textoAviso = "Modo de teste: as contas ficam salvas só neste navegador e não precisa confirmar e-mail.";
  if (typeof CONTA_TESTE !== "undefined" && CONTA_TESTE.email) {
    textoAviso += " Conta pronta: " + CONTA_TESTE.email + " (a senha está no config.js).";
  }
  pegar("aviso-config").textContent = textoAviso;
  mostrar("aviso-config");
}

Servidor.observarLogin(quandoMudarLogin);

// avisa na hora, enquanto a pessoa digita, se o apelido não pode
var DICAS_APELIDO = {};
function avisarApelido(idCampo, idDica) {
  var dica = pegar(idDica);
  if (!(idDica in DICAS_APELIDO)) DICAS_APELIDO[idDica] = dica.textContent;
  var valor = pegar(idCampo).value.trim();
  var problema = valor.length >= 2 ? conferirApelido(valor) : "";
  dica.textContent = problema || DICAS_APELIDO[idDica];
  dica.classList.toggle("erro-campo", !!problema);
  pegar(idCampo).classList.toggle("campo-invalido", !!problema);
}
