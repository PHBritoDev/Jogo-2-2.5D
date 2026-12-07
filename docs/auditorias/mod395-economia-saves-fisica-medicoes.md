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
