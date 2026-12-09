// ============================================
// CALENDÁRIO da Agenda de Eventos
//
// Mostra um mês por vez, com:
//  - feriados nacionais, o estadual da fundação da Cidade de Goiás e o municipal
//  - pontos facultativos (Carnaval e Corpus Christi)
//  - os dias dos eventos do eventos.js (bolinha embaixo do número)
// Clicar num dia com evento leva o carrossel até ele.
//
// Fontes: Lei 662/1949 e Lei 14.759/2023 (feriados nacionais);
// Lei estadual 20.756/2020 (fundação da Cidade de Goiás), cuja data muda
// por decreto todo ano: em 2026 foi para 20/07 (Decreto estadual 10.935/2026).
// ============================================

// todo ano o governo decreta em que dia cai o feriado da fundação da cidade.
// Coloque aqui a data de cada ano ("mês-dia"); sem decreto, vale 25 de julho.
var FUNDACAO_POR_ANO = { 2026: "7-20" };

var MESES_NOME = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
                  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

var calMes = new Date().getMonth();     // 0 a 11
var calAno = new Date().getFullYear();

// domingo de Páscoa (algoritmo de Meeus/Jones/Butcher)
function pascoa(ano) {
  var a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  var m = Math.floor((a + 11 * h + 22 * l) / 451);
  var mes = Math.floor((h + l - 7 * m + 114) / 31);
  var dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

function maisDias(data, dias) {
  var d = new Date(data);
  d.setDate(d.getDate() + dias);
  return d;
}

function chave(data) {
  return (data.getMonth() + 1) + "-" + data.getDate();
}

function indiceEvento(nome) {
  for (var i = 0; i < EVENTOS.length; i++) {
    if (EVENTOS[i].nome === nome) return i;
  }
  return -1;
}

// tudo o que acontece no ano: { "mês-dia": [ {tipo, nome, evento} ] }
function datasDoAno(ano) {
  var datas = {};
  function marcar(data, tipo, nome, evento) {
    var k = typeof data === "string" ? data : chave(data);
    if (!datas[k]) datas[k] = [];
    datas[k].push({ tipo: tipo, nome: nome, evento: evento === undefined ? -1 : evento });
  }
  var p = pascoa(ano);

  // feriados nacionais
  marcar("1-1", "feriado", "Confraternização Universal");
  marcar(maisDias(p, -2), "feriado", "Sexta-feira Santa");
  marcar("4-21", "feriado", "Tiradentes");
  marcar("5-1", "feriado", "Dia do Trabalho");
  marcar("9-7", "feriado", "Independência do Brasil");
  marcar("10-12", "feriado", "Nossa Senhora Aparecida");
  marcar("11-2", "feriado", "Finados");
  marcar("11-15", "feriado", "Proclamação da República");
  marcar("11-20", "feriado", "Dia da Consciência Negra");
  marcar("12-25", "feriado", "Natal");

  // feriado estadual e municipal da fundação da Cidade de Goiás
  marcar(FUNDACAO_POR_ANO[ano] || "7-25", "feriado", "Fundação da Cidade de Goiás (estadual e municipal)", indiceEvento("Aniversário e capital simbólica"));

  // pontos facultativos
  marcar(maisDias(p, -48), "facultativo", "Carnaval");
  marcar(maisDias(p, -47), "facultativo", "Carnaval");
  marcar(maisDias(p, 60), "facultativo", "Corpus Christi");

  // eventos da cidade com dia certo
  marcar("1-6", "evento", "Dia de Reis (Folia de Reis)", indiceEvento("Folia de Reis"));
  for (var d = -50; d <= -47; d++) {
    marcar(maisDias(p, d), "evento", "Carnaval de marchinhas", indiceEvento("Carnaval de marchinhas"));
  }
  marcar(maisDias(p, -4), "evento", "Procissão do Fogaréu (meia-noite)", indiceEvento("Procissão do Fogaréu"));
  marcar(maisDias(p, 49), "evento", "Pentecostes: Festa do Divino", indiceEvento("Festa do Divino Espírito Santo"));
  marcar("7-25", "evento", "Aniversário da cidade", indiceEvento("Aniversário e capital simbólica"));
  marcar("7-26", "evento", "Festa de Sant'Ana, padroeira", indiceEvento("Festa de Sant'Ana"));
  return datas;
}

// eventos que só têm o mês (sem dia certo)
function eventosSoDoMes(mes) {
  var lista = [];
  ["FICA: Festival de Cinema Ambiental", "Festa do Rosário"].forEach(function (nome) {
    var i = indiceEvento(nome);
    if (i !== -1 && EVENTOS[i].meses.indexOf(mes + 1) !== -1) lista.push(i);
  });
  return lista;
}

function desenharCalendario() {
  var datas = datasDoAno(calAno);
  pegar("cal-titulo").textContent = MESES_NOME[calMes] + " " + calAno;

  var grade = pegar("cal-dias");
  grade.innerHTML = "";
  ["D", "S", "T", "Q", "Q", "S", "S"].forEach(function (letra) {
    var c = document.createElement("span");
    c.className = "cal-semana";
    c.textContent = letra;
    grade.appendChild(c);
  });

  var primeiro = new Date(calAno, calMes, 1).getDay();
  for (var v = 0; v < primeiro; v++) grade.appendChild(document.createElement("span"));

  var hoje = new Date();
  var totalDias = new Date(calAno, calMes + 1, 0).getDate();
  for (var dia = 1; dia <= totalDias; dia++) {
    var itens = datas[(calMes + 1) + "-" + dia] || [];
    var celula = document.createElement("button");
    celula.className = "cal-dia";
    celula.textContent = dia;
    if (dia === hoje.getDate() && calMes === hoje.getMonth() && calAno === hoje.getFullYear()) {
      celula.classList.add("hoje");
    }
    var temEvento = false;
    itens.forEach(function (item) {
      if (item.tipo === "feriado") celula.classList.add("feriado");
      if (item.tipo === "facultativo") celula.classList.add("facultativo");
      if (item.evento !== -1) temEvento = item.evento;
    });
    if (temEvento !== false) {
      var bolinha = document.createElement("span");
      bolinha.className = "bolinha";
      celula.appendChild(bolinha);
      celula.addEventListener("click", irParaEvento.bind(null, temEvento));
    } else {
      celula.disabled = itens.length === 0;
    }
    if (itens.length) celula.title = itens.map(function (i) { return i.nome; }).join(" · ");
    grade.appendChild(celula);
  }

  // lista do mês, embaixo do calendário
  var lista = pegar("cal-lista");
  lista.innerHTML = "";
  for (var d = 1; d <= totalDias; d++) {
    (datas[(calMes + 1) + "-" + d] || []).forEach(function (item) {
      adicionarNaLista(lista, d + " de " + MESES_NOME[calMes].toLowerCase(), item.nome, item.tipo, item.evento);
    });
  }
  eventosSoDoMes(calMes).forEach(function (i) {
    adicionarNaLista(lista, "Em " + MESES_NOME[calMes].toLowerCase(), EVENTOS[i].nome, "evento", i);
  });
  if (!lista.children.length) {
    var nada = document.createElement("li");
    nada.className = "cal-vazio";
    nada.textContent = "Nenhum feriado ou evento neste mês.";
    lista.appendChild(nada);
  }
}

function adicionarNaLista(lista, quando, nome, tipo, evento) {
  var li = document.createElement("li");
  var marca = document.createElement("span");
  marca.className = "marca " + tipo;
  var data = document.createElement("strong");
  data.textContent = quando;
  var texto = document.createElement("span");
  texto.textContent = nome;
  li.appendChild(marca);
  li.appendChild(data);
  li.appendChild(texto);
  if (evento !== -1) {
    li.classList.add("clicavel");
    li.addEventListener("click", irParaEvento.bind(null, evento));
  }
  lista.appendChild(li);
}

function irParaEvento(i) {
  irParaFoto(i);
  pegar("carrossel").scrollIntoView({ behavior: "smooth", block: "center" });
}

function mudarMes(passo) {
  calMes += passo;
  if (calMes < 0) { calMes = 11; calAno--; }
  if (calMes > 11) { calMes = 0; calAno++; }
  desenharCalendario();
}

pegar("cal-anterior").addEventListener("click", function () { mudarMes(-1); });
pegar("cal-proximo").addEventListener("click", function () { mudarMes(1); });
desenharCalendario();
