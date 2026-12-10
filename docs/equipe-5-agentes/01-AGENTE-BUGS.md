# A1 — Bugs, colisão, save e estabilidade

**Primeiro leia [`00-CONTRATO-ATUAL.md`](00-CONTRATO-ATUAL.md)** (regras, como testar, o que é entrega). Este arquivo só diz o foco e a fila.
O texto antigo deste agente está no histórico do Git e não vale mais.

## Foco
Bugs que o jogador sente: ficar preso, atravessar parede, cair do mapa, save que volta errado, travada, erro de JavaScript.

## Fila (de cima para baixo; tire o item quando a PR entrar)
1. **Issues dos robôs primeiro:** se existir `[testes] main vermelha` ou `[vigia do mapa] problema encontrado`, conserte a causa (não o teste).
2. **Colisão do Ato II, ponto a ponto:** a trilha de Eldória até Cinzária (`jornada3d.js`, trilhas e `JOURNEY_POIS`). Faça como a auditoria do Ato I (Mod 413): ande pela linha da trilha a cada 1 m com `collisionAt`/`whyBlocked` e corrija o que bloqueia o caminho (mureta, casa, árvore em cima da trilha). Teste novo que fixa os pontos.
3. **Colisão do Ato III:** mesma coisa no Caminho das Pétalas (`sakura-route3d.js`, `POIS`) até Invernália.
4. **Save entre atos:** recarregar a página no meio de cada ato (`act1`…`act6`) volta ao mesmo lugar e passo? Corrija o que voltar errado, com teste em `tests/`.
