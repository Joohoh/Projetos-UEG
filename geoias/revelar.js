// ============================================
// REVELAR AO ROLAR: os blocos da tela vão aparecendo aos poucos,
// conforme entram na parte visível da página (esmaecem e sobem de leve).
// Quem pediu "reduzir movimento" no aparelho vê tudo direto, sem animação.
// ============================================

var SELETOR_REVELAR = [
  ".secao-cidade", ".modo", "#perfil-numeros > *", "#lista-lugares > *", "#lista-faltam > *",
  "#lista-selos > *", "#lista-ranking > *", "#cal-lista > *", "#perfil-partidas > *"
].join(", ");

var semMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var observadorRevelar = null;
var filaRevelar = 0; // quantos já entraram nesta leva (para o efeito cascata)

function revelarAgora(elemento) {
  elemento.style.transitionDelay = Math.min(filaRevelar, 6) * 0.04 + "s";
  filaRevelar++;
  elemento.classList.add("revelado");
  // depois que aparece, tira as classes para não atrapalhar outras animações do bloco
  setTimeout(function () {
    elemento.classList.remove("revelar", "revelado");
    elemento.style.transitionDelay = "";
  }, 900);
}

function prepararRevelar(elemento) {
  if (!observadorRevelar || elemento.classList.contains("revelar")) return;
  if (elemento.closest("#tela-cidade")) return; // em Sobre a cidade tudo já vem carregado
  elemento.classList.add("revelar");
  observadorRevelar.observe(elemento);
}

function prepararDentro(raiz) {
  if (!observadorRevelar || !raiz.querySelectorAll) return;
  if (raiz.matches && raiz.matches(SELETOR_REVELAR)) prepararRevelar(raiz);
  raiz.querySelectorAll(SELETOR_REVELAR).forEach(prepararRevelar);
}

// chamado pelo mostrarTela: a tela que abriu revela de novo os seus blocos
function revelarTela(tela) {
  if (!observadorRevelar) return;
  filaRevelar = 0;
  prepararDentro(tela);
}

if (!semMovimento && "IntersectionObserver" in window) {
  observadorRevelar = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (!entrada.isIntersecting) return;
      observadorRevelar.unobserve(entrada.target);
      revelarAgora(entrada.target);
    });
    // a próxima leva começa a cascata do zero
    setTimeout(function () { filaRevelar = 0; }, 120);
  }, { rootMargin: "0px 0px -30px 0px", threshold: 0.05 });

  // listas que são montadas depois (ranking, lugares, partidas...) também revelam
  new MutationObserver(function (mudancas) {
    mudancas.forEach(function (m) {
      m.addedNodes.forEach(function (no) {
        if (no.nodeType === 1) prepararDentro(no);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });

  document.addEventListener("DOMContentLoaded", function () { prepararDentro(document.body); });
}
