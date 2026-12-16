// ============================================
// CONFIGURAÇÃO (veja o passo a passo no README)
// ============================================

// Firebase: contas, perfil e ranking.
// Deixe vazio para usar o MODO DE TESTE: as contas ficam salvas só neste
// navegador e não precisa confirmar e-mail. Serve pra testar o jogo.
// Copie os valores do Console do Firebase:
// Configurações do projeto > Seus apps > App da Web > Configuração do SDK.
// (Não são senha: podem ficar no site. Quem protege os dados é o firestore.rules.)
var firebaseConfig = {
  apiKey: "AIzaSyCNEcfRsAy9vjgpBl3S5Ir7xZYawqpGOog",
  authDomain: "geoias.firebaseapp.com",
  projectId: "geoias",
  appId: "1:597837869462:web:215deca41d0834e450adb7"
};

// Conta pronta para o MODO DE TESTE (só vale enquanto o Firebase estiver vazio).
// Troque pelo seu e-mail e pela senha que quiser. Deixe o e-mail vazio para não criar.
var CONTA_TESTE = {
  email: "teste@geoias.com",
  senha: "teste1234",
  apelido: "Visitante"
};

// RANKING DE EXEMPLO: 9 jogadores de mentira, só pra ver como o ranking fica.
// Só aparece no modo de teste. LEMBRETE: mudar para false (ou apagar) antes de publicar de verdade.
var RANKING_EXEMPLO = true;

// CHECK-IN: a que distância (em metros) do lugar a pessoa precisa estar
// para o "Estou aqui" funcionar. O GPS do celular erra uns 10 a 30 metros.
var RAIO_CHECKIN = 60;

// Chave da API do Google Maps. Vazia = usa o mapa do OpenStreetMap.
var CHAVE_GOOGLE = "";

// RECORTE DA CIDADE: o mapa só mostra esta área (a Cidade de Goiás inteira).
// Se algum bairro ficar de fora, aumente um pouco os números
// (norte/sul = latitude, oeste/leste = longitude; dá pra ver no Google Maps).
var LIMITES_CIDADE = { norte: -15.910, sul: -15.960, oeste: -50.168, leste: -50.112 };
