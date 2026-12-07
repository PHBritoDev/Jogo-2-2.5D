# Mod 395 — economia, saves, física (Rapier) e medições

Nota técnica da Mod 395 (branch `mod395-ato1-renascimento`). Escopo: conferir o que o pedido do criador citou, sem
mudar sistemas estáveis sem evidência.

## Economia do Ato I
- Os preços da loja (`progression3d.js`, `SHOP_ITEMS`) e as recompensas do Ato I (`act1-flow.js`: `purse` 8,
  `portalReward` 8, `wardenReward` 18; captor 4 e sentinela 6 moedas por derrota) não mudaram.
- A primeira habilidade (Cerco, 20 moedas, nível 2, passo 4) continua ao alcance antes do passo 4. A segunda
  (Chuva de Estrelas, 35 moedas, passo 5) também.
- O provador **TESTAR** do Relicário não concede nada. A posse é temporária, `save3DProgress()` retorna sem salvar
  durante a demonstração, e tudo é restaurado no fim (testes em `tests/loja3d-mod395.test.mjs`).
- **Conclusão:** nenhum ajuste de preço foi feito. Sem dados de partidas reais, mexer nos números seria chute.

## Saves
- A chave continua `sevenSins3DCampaignV6`. O formato do progresso não mudou nesta Mod: nenhum campo foi criado,
  renomeado ou removido. A posição do herói não é salva (o jogo volta pela âncora do passo), então entrar no
  Relicário (dimensão em y −2000) não grava uma posição inválida.
- **Conclusão:** nenhuma migração é necessária. Os saves antigos carregam como antes.

## Física: avaliação do Rapier
- O jogo usa física cinemática própria: chão por altura do terreno, colisão por obstáculos/cápsula, esquadra de
  inimigos com o próprio motor e travessia em `hero-traversal3d.js`. Esse conjunto é coberto por centenas de testes
  determinísticos em Node, sem WebGL.
- `@dimforge/rapier3d-compat` 0.21.0 tem cerca de 15 MB descompactado no npm (WASM embutido). Isso exigiria
  carregamento assíncrono e inicialização de WASM, além de reescrever colisão, character controller e os testes.
- Riscos: tempo de carregamento no celular, comportamento diferente em degraus e declives já ajustados, e perda do
  determinismo dos testes atuais.
- **Recomendação:** não migrar agora. Se um dia for necessário (ragdoll, destroços, objetos empurráveis), usar o
  Rapier apenas para esses objetos, num módulo isolado e carregado sob demanda, mantendo o herói e os inimigos na
  física atual.

## Medições (somente medição)
Ambiente: navegador do desktop (Chromium do app), painel 590×798, pixel ratio 1, aba **em segundo plano**
(`rafBg=1`). Os valores de FPS **não representam celular**: nenhum Android foi testado.

| Local | FPS (desktop) | Draw calls | Triângulos | Geometrias | Texturas |
|---|---|---|---|---|---|
| Eldória, praça | 58,9 | 155 | 619 367 | 822 | 120 |
| Relicário (loja 3D) | 59,5 | 47 | 83 026 | 822 | 120 |

As mudanças visuais desta Mod custam pouco:
- **Musgo:** decalque plano de 2 triângulos por instância (antes era uma esfera de 8×5).
- **Serras distantes:** 360 segmentos (cerca de 2,2 mil triângulos) e 1 draw call.
- **Contornos de luz:** só no fragment shader, sem luz extra.

Próxima medição recomendada: Android real, na praça de Eldória e na luta do VHAZRAEL durante a Lâmina do Crepúsculo.

## Lâmina do Crepúsculo × vídeo de referência do criador
Referência: vídeo do criador (26,78 s, 1024×576, 30 fps; fica fora do repositório). Os quadros foram estudados em folhas
de 16 quadros. Prévia: `vhazrael-preview.html?k=throne&cam=hero|wide&d=9&qa=276`, capturas em 1024×576 no navegador
do desktop.

**Batidas do vídeo e como aparecem no jogo** (checagem visual quadro a quadro, feita pelo assistente; o julgamento
artístico final é do criador):

| Batida | Vídeo | Jogo (tempo desde o início do golpe) | Estado |
|---|---|---|---|
| A | coluna branca de bordas carmim, asas negro-violeta, céu vermelho | 1,0–1,85 s | presente |
| B | clarão branco/vermelho com estilhaços negros | 2,05–2,2 s | presente |
| C | retículo vermelho e estrela em X no alvo | 1,0–1,85 s (a mira segue o herói só na carga) | presente |
| D | feixe rente ao chão, parede de fogo laranja | feixe presente; **sem parede de fogo laranja** | parcial |
| E | domo vermelho de miolo branco | 2,2–2,6 s | presente |
| F/J | lavagem vermelho-laranja com detritos negros e raios | 2,2–2,35 s | presente |
| G | cogumelo laranja de núcleo claro | 3,0–3,9 s (câmera aberta) | presente |
| H | esfera violeta com anéis brancos inclinados | 2,6–3,3 s (o domo esfria para violeta) | presente |
| I | pilar branco-violeta com raios | 2,7–3,9 s | presente |

**Medida objetiva de paleta** (`tools/visual-lab/palette-overlap.cjs`, interseção de histogramas de matiz, 0–1):
- antes dos ajustes desta etapa: **0,405**;
- depois: **0,747** (folha da câmera do herói, 12 quadros).

Limites: a medida compara só a cor. Forma, movimento e composição não entram. Ela também não substitui o olhar do
criador. Por isso **não** existe aqui uma nota de "X % igual". Os números são as batidas cobertas e a paleta acima.

Sem fumaça: todas as camadas têm núcleo branco ou amarelo. O cogumelo é erodido pelo calor (sem partícula cinza), e o
domo, os anéis e o pilar são aditivos. De perto, o pilar reduz o brilho do núcleo para não esconder o herói.
