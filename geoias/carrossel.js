// ============================================
// CARROSSEL: eventos do ano (na aba Extra)
//
// Mostra os eventos do eventos.js, um por vez, com a imagem,
// o mês em que normalmente acontecem e uma frase sobre cada um.
// ============================================

var carrosselAtual = 0;
var carrosselTimer = null;
var CARROSSEL_TEMPO = 6000; // troca de evento a cada 6 segundos

function montarCarrossel() {
  if (EVENTOS.length === 0) return; // fica o desenho da cidade

  var trilho = pegar("carrossel-trilho");
  var pontos = pegar("carrossel-pontos");

  EVENTOS.forEach(function (evento, i) {
    // um "slide" por evento: imagem, selo do mês, nome e frase
    var figura = document.createElement("figure");
    figura.className = "carrossel-foto";

    var img = document.createElement("img");
    img.src = evento.imagem;
    img.alt = evento.nome;
    img.loading = i === 0 ? "eager" : "lazy";

    var selo = document.createElement("span");
    selo.className = "carrossel-mes";
    selo.textContent = "📅 " + evento.mes;

    var legenda = document.createElement("figcaption");
    var nome = document.createElement("strong");
    nome.textContent = evento.nome;
    var texto = document.createElement("span");
    texto.textContent = evento.texto;
    legenda.appendChild(nome);
    legenda.appendChild(texto);
    if (evento.credito) {
      var credito = document.createElement("small");
      credito.textContent = evento.credito;
      legenda.appendChild(credito);
    }

    figura.appendChild(img);
    figura.appendChild(selo);
    figura.appendChild(legenda);
    trilho.appendChild(figura);

    // bolinha para pular direto para esse evento
    var bolinha = document.createElement("button");
    bolinha.setAttribute("aria-label", "Ver " + evento.nome);
    bolinha.addEventListener("click", function () { irParaFoto(i); });
    pontos.appendChild(bolinha);
  });

  if (EVENTOS.length === 1) {
    pegar("carrossel").classList.add("uma-foto");
  }
  mostrar("carrossel");
  marcarBolinha(0);

  pegar("carrossel-anterior").addEventListener("click", function () { irParaFoto(carrosselAtual - 1); });
  pegar("carrossel-proxima").addEventListener("click", function () { irParaFoto(carrosselAtual + 1); });

  // setinhas do teclado quando o carrossel está selecionado
  trilho.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") irParaFoto(carrosselAtual - 1);
    if (e.key === "ArrowRight") irParaFoto(carrosselAtual + 1);
  });

  // quando a pessoa arrasta com o dedo, atualiza a bolinha
  trilho.addEventListener("scroll", function () {
    var i = Math.round(trilho.scrollLeft / trilho.clientWidth);
    if (i !== carrosselAtual) marcarBolinha(i);
  });

  // passa sozinho, mas para quando o mouse está em cima
  var semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (EVENTOS.length > 1 && !semAnimacao) {
    carrosselTimer = setInterval(function () { irParaFoto(carrosselAtual + 1); }, CARROSSEL_TEMPO);
    pegar("carrossel").addEventListener("mouseenter", function () { clearInterval(carrosselTimer); });
    pegar("carrossel").addEventListener("mouseleave", function () {
      clearInterval(carrosselTimer);
      carrosselTimer = setInterval(function () { irParaFoto(carrosselAtual + 1); }, CARROSSEL_TEMPO);
    });
  }
}

function irParaFoto(i) {
  var trilho = pegar("carrossel-trilho");
  var total = trilho.children.length;
  if (total === 0 || trilho.clientWidth === 0) return; // tela escondida
  i = (i + total) % total; // depois do último, volta pro primeiro
  trilho.scrollTo({ left: i * trilho.clientWidth });
  marcarBolinha(i);
}

function marcarBolinha(i) {
  carrosselAtual = i;
  pegar("carrossel-pontos").querySelectorAll("button").forEach(function (b, j) {
    b.classList.toggle("ativo", j === i);
  });
}

montarCarrossel();


// ---------- Calendário do ano atual ----------
// 12 meses; cada evento aparece no(s) mês(es) em que acontece.
// Clicar num evento leva o carrossel até ele.

var NOMES_MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function montarCalendario() {
  var hoje = new Date();
  var mesAtual = hoje.getMonth() + 1;
  pegar("calendario-titulo").textContent = "Calendário " + hoje.getFullYear();

  var caixa = pegar("calendario");
  caixa.innerHTML = "";
  for (var m = 1; m <= 12; m++) {
    var mes = document.createElement("div");
    mes.className = "mes" + (m === mesAtual ? " atual" : "");
    var nome = document.createElement("strong");
    nome.textContent = NOMES_MESES[m - 1];
    mes.appendChild(nome);

    EVENTOS.forEach(function (evento, i) {
      if (evento.meses.indexOf(m) === -1) return;
      var botao = document.createElement("button");
      botao.className = "evento-mes";
      botao.textContent = evento.nome.split(":")[0]; // "FICA: Festival..." vira só "FICA"
      botao.addEventListener("click", function () {
        irParaFoto(i);
        pegar("carrossel").scrollIntoView({ behavior: "smooth", block: "center" });
      });
      mes.appendChild(botao);
    });
    if (mes.children.length > 1) mes.classList.add("tem-evento");
    caixa.appendChild(mes);
  }

  // eventos sem mês fixo
  var semData = EVENTOS.filter(function (e) { return e.meses.length === 0; })
    .map(function (e) { return e.nome; });
  pegar("calendario-nota").textContent = semData.length
    ? semData.join(", ") + ": a data muda a cada ano."
    : "";
}

// o próximo evento a partir de hoje (pro carrossel abrir nele)
function proximoEvento() {
  var mesAtual = new Date().getMonth() + 1;
  var melhor = 0;
  var menorDistancia = 99;
  EVENTOS.forEach(function (evento, i) {
    evento.meses.forEach(function (m) {
      var distancia = (m - mesAtual + 12) % 12; // 0 = este mês
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        melhor = i;
      }
    });
  });
  return melhor;
}

montarCalendario();
