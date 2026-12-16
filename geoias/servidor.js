// ============================================
// SERVIDOR: tudo que lê ou grava dados passa por aqui.
//
// Sem chaves no config.js -> modo de teste (dados no navegador).
// Com chaves              -> Firebase (dados na nuvem, de verdade).
//
// As duas versões têm as MESMAS funções, então o resto do jogo
// não precisa saber qual está sendo usada.
// ============================================

var MODO_LOCAL = !firebaseConfig.apiKey;
var Servidor = MODO_LOCAL ? criarServidorLocal() : criarServidorFirebase();

function criarErro(codigo) {
  var erro = new Error(codigo);
  erro.code = codigo;
  return erro;
}


// ---------- Versão Firebase ----------

function criarServidorFirebase() {
  firebase.initializeApp(firebaseConfig);
  var auth = firebase.auth();
  auth.languageCode = "pt-BR"; // e-mails do Firebase em português
  var db = firebase.firestore();

  function paraUsuario(user) {
    if (!user) return null;
    return { uid: user.uid, email: user.email, verificado: user.emailVerified, nome: user.displayName };
  }

  function paraResultado(doc) {
    var r = doc.data();
    return { uid: r.uid, apelido: r.apelido, avatar: r.avatar, pontos: r.pontos, modo: r.modo || "opcoes", data: r.data ? r.data.toDate() : null };
  }

  function soComData(lista) {
    return lista.filter(function (r) { return r.data; });
  }

  return {
    observarLogin: function (avisar) {
      auth.onAuthStateChanged(function (user) { avisar(paraUsuario(user)); });
    },

    entrar: function (email, senha) {
      return auth.signInWithEmailAndPassword(email, senha);
    },

    // entrar com a conta Google (janelinha do Google; o redirecionamento falha no Safari do iPhone)
    entrarComGoogle: function () {
      var provedor = new firebase.auth.GoogleAuthProvider();
      provedor.setCustomParameters({ prompt: "select_account" });
      return auth.signInWithPopup(provedor);
    },

    sair: function () {
      return auth.signOut();
    },

    esqueciSenha: function (email) {
      return auth.sendPasswordResetEmail(email);
    },

    criarConta: function (email, senha, publico, privado) {
      var user;
      return auth.createUserWithEmailAndPassword(email, senha)
        .then(function (credencial) {
          user = credencial.user;
          var lote = db.batch();
          lote.set(db.collection("usuarios").doc(user.uid), {
            apelido: publico.apelido,
            cidade: publico.cidade,
            avatar: publico.avatar,
            criadoEm: firebase.firestore.FieldValue.serverTimestamp()
          });
          lote.set(db.collection("privado").doc(user.uid), privado);
          return lote.commit();
        })
        .then(function () { return user.updateProfile({ displayName: publico.apelido }); })
        .then(function () { return user.sendEmailVerification(); })
        .then(function () { return paraUsuario(user); });
    },

    reenviarVerificacao: function () {
      return auth.currentUser.sendEmailVerification();
    },

    // devolve o usuário se o e-mail já foi confirmado, ou null
    conferirVerificacao: function () {
      return auth.currentUser.reload().then(function () {
        if (!auth.currentUser.emailVerified) return null;
        // renova o "crachá" do login para o banco saber que o e-mail foi confirmado
        return auth.currentUser.getIdToken(true).then(function () {
          return paraUsuario(auth.currentUser);
        });
      });
    },

    lerPerfil: function (uid) {
      return db.collection("usuarios").doc(uid).get().then(function (doc) {
        if (!doc.exists) return null;
        var p = doc.data();
        return { apelido: p.apelido, cidade: p.cidade, avatar: p.avatar, titulo: p.titulo || "", criadoEm: p.criadoEm ? p.criadoEm.toDate() : null };
      });
    },

    criarPerfil: function (uid, publico) {
      return db.collection("usuarios").doc(uid).set({
        apelido: publico.apelido,
        cidade: publico.cidade,
        avatar: publico.avatar,
        criadoEm: firebase.firestore.FieldValue.serverTimestamp()
      }).then(function () {
        publico.criadoEm = new Date();
        return publico;
      });
    },

    lerPrivado: function (uid) {
      return db.collection("privado").doc(uid).get().then(function (doc) {
        return doc.exists ? doc.data() : null;
      });
    },

    salvarAvatar: function (uid, avatar) {
      return db.collection("usuarios").doc(uid).update({ avatar: avatar });
    },

    salvarTitulo: function (uid, titulo) {
      return db.collection("usuarios").doc(uid).update({ titulo: titulo });
    },

    salvarPerfil: function (uid, publico) {
      return db.collection("usuarios").doc(uid).update(publico).then(function () {
        return auth.currentUser.updateProfile({ displayName: publico.apelido });
      });
    },

    salvarResultado: function (r) {
      return db.collection("resultados").add({
        uid: r.uid,
        apelido: r.apelido,
        avatar: r.avatar,
        pontos: r.pontos,
        modo: r.modo,
        data: firebase.firestore.FieldValue.serverTimestamp()
      });
    },

    // todas as partidas a partir de uma data (null = desde sempre)
    lerResultados: function (desde) {
      var consulta = db.collection("resultados");
      if (desde) {
        consulta = consulta.where("data", ">=", firebase.firestore.Timestamp.fromDate(desde));
      }
      return consulta.get().then(function (resposta) {
        return soComData(resposta.docs.map(paraResultado));
      });
    },

    // lugares visitados: um documento por lugar, com a foto (comprimida) dentro
    salvarVisita: function (uid, lugar, foto) {
      return db.collection("visitas").doc(uid + "_" + lugar).set({
        uid: uid, lugar: lugar, foto: foto,
        data: firebase.firestore.FieldValue.serverTimestamp()
      });
    },

    lerVisitas: function (uid) {
      return db.collection("visitas").where("uid", "==", uid).get().then(function (resposta) {
        return resposta.docs.map(function (doc) {
          var v = doc.data();
          return { lugar: v.lugar, foto: v.foto, data: v.data ? v.data.toDate() : new Date() };
        });
      });
    },

    resultadosDe: function (uid) {
      return db.collection("resultados").where("uid", "==", uid).get().then(function (resposta) {
        return soComData(resposta.docs.map(paraResultado));
      });
    }
  };
}


// ---------- Versão de teste (navegador) ----------
// ATENÇÃO: só para testar. Qualquer pessoa com acesso ao computador
// consegue ver esses dados. Não use em produção.

function criarServidorLocal() {
  var ouvintes = [];
  var sessaoNaMemoria = null;

  function ler(chave, padrao) {
    try {
      return JSON.parse(localStorage.getItem(chave)) || padrao;
    } catch (e) {
      return padrao;
    }
  }

  function gravar(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (e) {
      // navegador sem armazenamento: os dados duram só até fechar a página
    }
  }

  function lerSessao() {
    try {
      return localStorage.getItem("geoias-sessao");
    } catch (e) {
      return sessaoNaMemoria;
    }
  }

  function gravarSessao(uid) {
    sessaoNaMemoria = uid;
    try {
      if (uid) {
        localStorage.setItem("geoias-sessao", uid);
      } else {
        localStorage.removeItem("geoias-sessao");
      }
    } catch (e) {
      // segue só com a memória
    }
  }

  function usuarioDaSessao() {
    var uid = lerSessao();
    if (!uid) return null;
    var contas = ler("geoias-contas", {});
    var email = Object.keys(contas).find(function (e) { return contas[e].uid === uid; });
    return email ? { uid: uid, email: email, verificado: true, nome: "" } : null;
  }

  function avisarTodos() {
    var user = usuarioDaSessao();
    ouvintes.forEach(function (avisar) { avisar(user); });
  }

  // guarda um "resumo" da senha, nunca a senha em si
  function resumoDaSenha(senha) {
    var texto = "geoias:" + senha;
    if (window.crypto && crypto.subtle) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)).then(function (buffer) {
        return Array.from(new Uint8Array(buffer)).map(function (b) {
          return b.toString(16).padStart(2, "0");
        }).join("");
      });
    }
    var h = 5381;
    for (var i = 0; i < texto.length; i++) {
      h = (h * 33) ^ texto.charCodeAt(i);
    }
    return Promise.resolve("simples-" + (h >>> 0));
  }

  // jogadores de mentira para ver o ranking (RANKING_EXEMPLO no config.js)
  var exemplos = [];
  if (typeof RANKING_EXEMPLO !== "undefined" && RANKING_EXEMPLO) {
    var gente = [
      // apelido, avatar, pontos no Passeio Turístico, pontos no Desafio Vilaboense
      ["Ana Clara", "arara", 112, 80], ["Bento", "capivara", 104, 96], ["Lu do Cerrado", "ipe", 97, 55],
      ["Tião", "viola", 88, 62], ["Mari", "coruja", 81, 88], ["Pedrinho", "tucano", 74, 30],
      ["Zezé", "pamonha", 66, 39], ["Duda", "loboguara", 58, 71], ["Rafa", "tocha", 45, 47]
    ];
    gente.forEach(function (g, i) {
      var data = new Date(Date.now() - (i + 1) * 60000).toISOString(); // hoje, minutos atrás
      exemplos.push({ uid: "exemplo-" + (i + 1), apelido: g[0], avatar: g[1], pontos: g[2], modo: "opcoes", data: data, cidade: "Goiás" });
      exemplos.push({ uid: "exemplo-" + (i + 1), apelido: g[0], avatar: g[1], pontos: g[3], modo: "digitar", data: data, cidade: "Goiás" });
    });
  }

  function todosResultados() {
    return ler("geoias-resultados", []).concat(exemplos);
  }

  function paraResultado(r) {
    // partidas antigas, de antes de existir o modo, contam como Passeio Turístico
    return { uid: r.uid, apelido: r.apelido, avatar: r.avatar, pontos: r.pontos, modo: r.modo || "opcoes", data: new Date(r.data) };
  }

  function entrarLocal(email, senha) {
    var conta = ler("geoias-contas", {})[email.toLowerCase()];
    if (!conta) return Promise.reject(criarErro("auth/invalid-credential"));
    return resumoDaSenha(senha).then(function (resumo) {
      if (resumo !== conta.senha) throw criarErro("auth/invalid-credential");
      gravarSessao(conta.uid);
      avisarTodos();
    });
  }

  // cria (ou atualiza a senha da) conta de teste do config.js
  var prontoParaUsar = Promise.resolve();
  if (typeof CONTA_TESTE !== "undefined" && CONTA_TESTE.email) {
    prontoParaUsar = resumoDaSenha(CONTA_TESTE.senha).then(function (resumo) {
      var email = CONTA_TESTE.email.toLowerCase();
      var contas = ler("geoias-contas", {});
      if (contas[email]) {
        contas[email].senha = resumo;
        // aparelhos que já abriram o site: a conta de teste antiga se chamava "Jordana"
        var jaUsados = ler("geoias-usuarios", {});
        var u = jaUsados[contas[email].uid];
        if (u && u.apelido === "Jordana" && CONTA_TESTE.apelido && CONTA_TESTE.apelido !== "Jordana") {
          u.apelido = CONTA_TESTE.apelido;
          gravar("geoias-usuarios", jaUsados);
          // e as partidas dessa conta no ranking também passam a mostrar o nome novo
          var resultadosAntigos = ler("geoias-resultados", []);
          resultadosAntigos.forEach(function (r) { if (r.uid === contas[email].uid && r.apelido === "Jordana") r.apelido = CONTA_TESTE.apelido; });
          gravar("geoias-resultados", resultadosAntigos);
        }
      } else {
        var uid = "teste-" + email.replace(/[^a-z0-9]/g, "");
        contas[email] = { uid: uid, senha: resumo };
        var usuarios = ler("geoias-usuarios", {});
        usuarios[uid] = { apelido: CONTA_TESTE.apelido || "Teste", cidade: "", avatar: AVATAR_PADRAO, criadoEm: new Date().toISOString() };
        gravar("geoias-usuarios", usuarios);
      }
      gravar("geoias-contas", contas);
    });
  }

  return {
    observarLogin: function (avisar) {
      ouvintes.push(avisar);
      prontoParaUsar.then(function () { avisar(usuarioDaSessao()); });
    },

    entrar: function (email, senha) {
      return prontoParaUsar.then(function () {
        return entrarLocal(email, senha);
      });
    },

    entrarComGoogle: function () {
      return Promise.reject(criarErro("geoias/google-sem-firebase"));
    },

    sair: function () {
      gravarSessao(null);
      avisarTodos();
      return Promise.resolve();
    },

    esqueciSenha: function () {
      return Promise.reject(criarErro("local/sem-email"));
    },

    criarConta: function (email, senha, publico, privado) {
      email = email.toLowerCase();
      var contas = ler("geoias-contas", {});
      if (contas[email]) return Promise.reject(criarErro("auth/email-already-in-use"));

      return resumoDaSenha(senha).then(function (resumo) {
        var uid = "u" + Date.now().toString(36);
        contas[email] = { uid: uid, senha: resumo };
        gravar("geoias-contas", contas);

        var usuarios = ler("geoias-usuarios", {});
        usuarios[uid] = { apelido: publico.apelido, cidade: publico.cidade, avatar: publico.avatar, criadoEm: new Date().toISOString() };
        gravar("geoias-usuarios", usuarios);

        var privados = ler("geoias-privado", {});
        privados[uid] = privado;
        gravar("geoias-privado", privados);

        gravarSessao(uid);
        avisarTodos();
        return { uid: uid, email: email, verificado: true, nome: publico.apelido };
      });
    },

    reenviarVerificacao: function () {
      return Promise.resolve();
    },

    conferirVerificacao: function () {
      return Promise.resolve(usuarioDaSessao());
    },

    lerPerfil: function (uid) {
      var p = ler("geoias-usuarios", {})[uid];
      if (!p) {
        p = exemplos.filter(function (e) { return e.uid === uid; })[0];
        if (p) p = { apelido: p.apelido, cidade: p.cidade, avatar: p.avatar, criadoEm: new Date(p.data) };
      }
      if (!p) return Promise.resolve(null);
      return Promise.resolve({ apelido: p.apelido, cidade: p.cidade, avatar: p.avatar, titulo: p.titulo || "", criadoEm: new Date(p.criadoEm) });
    },

    criarPerfil: function (uid, publico) {
      var usuarios = ler("geoias-usuarios", {});
      usuarios[uid] = { apelido: publico.apelido, cidade: publico.cidade, avatar: publico.avatar, criadoEm: new Date().toISOString() };
      gravar("geoias-usuarios", usuarios);
      publico.criadoEm = new Date();
      return Promise.resolve(publico);
    },

    lerPrivado: function (uid) {
      return Promise.resolve(ler("geoias-privado", {})[uid] || null);
    },

    salvarTitulo: function (uid, titulo) {
      var usuarios = ler("geoias-usuarios", {});
      if (usuarios[uid]) {
        usuarios[uid].titulo = titulo;
        gravar("geoias-usuarios", usuarios);
      }
      return Promise.resolve();
    },

    salvarAvatar: function (uid, avatar) {
      var usuarios = ler("geoias-usuarios", {});
      if (usuarios[uid]) {
        usuarios[uid].avatar = avatar;
        gravar("geoias-usuarios", usuarios);
      }
      return Promise.resolve();
    },

    salvarPerfil: function (uid, publico) {
      var usuarios = ler("geoias-usuarios", {});
      usuarios[uid].apelido = publico.apelido;
      usuarios[uid].cidade = publico.cidade;
      usuarios[uid].avatar = publico.avatar;
      gravar("geoias-usuarios", usuarios);
      return Promise.resolve();
    },

    salvarResultado: function (r) {
      var resultados = ler("geoias-resultados", []);
      resultados.push({ uid: r.uid, apelido: r.apelido, avatar: r.avatar, pontos: r.pontos, modo: r.modo, data: new Date().toISOString() });
      gravar("geoias-resultados", resultados);
      return Promise.resolve();
    },

    lerResultados: function (desde) {
      var lista = todosResultados().map(paraResultado);
      if (desde) {
        lista = lista.filter(function (r) { return r.data >= desde; });
      }
      return Promise.resolve(lista);
    },

    salvarVisita: function (uid, lugar, foto) {
      var visitas = ler("geoias-visitas", {});
      visitas[uid] = visitas[uid] || {};
      visitas[uid][lugar] = { foto: foto, data: new Date().toISOString() };
      gravar("geoias-visitas", visitas);
      return Promise.resolve();
    },

    lerVisitas: function (uid) {
      var minhas = ler("geoias-visitas", {})[uid] || {};
      return Promise.resolve(Object.keys(minhas).map(function (lugar) {
        return { lugar: lugar, foto: minhas[lugar].foto, data: new Date(minhas[lugar].data) };
      }));
    },

    resultadosDe: function (uid) {
      return Promise.resolve(todosResultados().map(paraResultado).filter(function (r) {
        return r.uid === uid;
      }));
    }
  };
}
