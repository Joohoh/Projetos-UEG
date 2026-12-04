# Geoiás – Percorrendo Goiás Velho

Jogo web para descobrir pontos turísticos da Cidade de Goiás pela foto.

- A rodada começa com um zoom aleatório num detalhe da foto. Cada vez que você afasta o zoom, a rodada vale menos pontos (10 → 7 → 4).
- Ver no mapa é uma ajuda (um bonequinho caminha até o lugar): os pontos da rodada caem pela metade.
- As rodadas 5 e 10 são especiais em 360° e valem pontos em dobro.
- Cada partida sorteia lugares diferentes.
- Dois modos: escolher entre opções ou digitar o nome (acento e maiúscula não contam).
- Conta com login, cadastro, confirmação de e-mail, perfil e ranking diário, semanal, mensal e total.

## Como rodar no VS Code

1. Abra a pasta `geoias` no VS Code.
2. Instale a extensão **Live Server** (de Ritwick Dey).
3. Clique com o botão direito no `index.html` e escolha **Open with Live Server**.

## Modo de teste x Firebase

Enquanto o `config.js` estiver vazio, o jogo roda em **modo de teste**:
as contas, o perfil e o ranking ficam salvos só no navegador e não é preciso confirmar o e-mail.
Dá pra testar tudo (criar conta, entrar, sair, jogar, ranking, editar perfil).
Não use o modo de teste com pessoas de verdade: qualquer um com acesso ao computador vê os dados.

Já vem uma **conta de teste** pronta, definida em `CONTA_TESTE` no `config.js` (e-mail `teste@geoias.com`, senha `teste1234`).
Troque pelo seu e-mail e pela senha que quiser; ao recarregar a página, a conta é criada ou a senha é atualizada.

Para contas de verdade, configure o **Firebase** (plano gratuito Spark, sem cartão):

1. Entre em https://console.firebase.google.com e crie um projeto (pode desligar o Google Analytics).
2. **Authentication** > Vamos começar > Método de login > ative **E-mail/senha**.
3. **Authentication** > Configurações > Domínios autorizados: adicione `127.0.0.1` (Live Server) e, depois, `SEU-USUARIO.github.io`.
4. **Firestore Database** > Criar banco de dados > região `southamerica-east1` (São Paulo) > modo de produção.
5. **Firestore Database** > Regras: apague tudo, cole o conteúdo de `firestore.rules` e clique em **Publicar**.
6. Configurações do projeto (engrenagem) > Seus apps > ícone `</>` (Web) > registre o app e copie `apiKey`, `authDomain`, `projectId` e `appId` para o `config.js`.

Com o Firebase, a conta só joga depois de clicar no link de confirmação do e-mail, e o ranking é compartilhado entre todos os jogadores.

## Mapa do Google Maps (opcional)

Sem chave, o jogo usa o mapa do OpenStreetMap (sem nomes de ruas, com tom de Cerrado).
Para usar o Google Maps, crie uma chave da **Maps JavaScript API** no Google Cloud (pede conta de faturamento,
mas um jogo pequeno fica na cota gratuita), restrinja a chave aos endereços do jogo e cole em `CHAVE_GOOGLE`, no `config.js`.

## Estrutura

```
geoias/
├── index.html       -> estrutura das telas
├── style.css        -> visual (cores do Cerrado)
├── config.js        -> chaves do Firebase e do Google Maps
├── servidor.js      -> leitura e gravação de dados (modo de teste ou Firebase)
├── script.js        -> troca de telas, lógica do jogo e mapa
├── conta.js         -> login, cadastro, confirmação de e-mail e sair
├── ranking.js       -> ranking diário, semanal, mensal e total
├── perfil.js        -> tela de perfil
├── firestore.rules  -> regras de segurança do banco (colar no Firebase)
├── dados.js         -> lista de lugares (é aqui que você adiciona conteúdo)
└── img/             -> logo, fotos normais e 360°
```

## Como adicionar um lugar

1. Coloque a foto em `img/`.
2. Em `dados.js`, copie um bloco `{ ... }` e preencha os campos.
3. Coordenadas: no Google Maps, botão direito em cima do lugar e clique nos números para copiar.
4. Pontos de zoom (`detalhes`): em porcentagem da foto, 0 = esquerda/topo e 100 = direita/base.

O jogo precisa de pelo menos 10 lugares e pelo menos 2 com `rodada360: true`.

## Pendências

- Fotos dos lugares (só o coreto tem foto por enquanto) e fotos 360° das rodadas 5 e 10.
- Coordenadas de todos os lugares.
- Textos marcados com `[ESCREVER]` em `dados.js`.
- Crédito da foto do coreto (autor e licença).
- Salas (até 3 jogadores) e contribuição de fotos: em planejamento.

## Limites conhecidos

- A pontuação é calculada no navegador. As regras barram valores fora de 0 a 120, mas quem sabe programar consegue enviar uma pontuação falsa dentro desse intervalo.
- O ranking "Total" lê todas as partidas. Para muitas partidas convém guardar um resumo por jogador.

## Subir para o GitHub

```
git init
git add .
git commit -m "Geoiás com contas, perfil e ranking"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/geoias.git
git push -u origin main
```

Depois, em Settings > Pages, escolha a branch `main` para publicar no GitHub Pages.
