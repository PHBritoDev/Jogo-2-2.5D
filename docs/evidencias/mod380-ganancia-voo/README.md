# Evidência in-game — voo da Ganância (Mod 380)

**Jogo real**, não simulação: `mundo-3d-prototype.html?adm=1&debug3d=1&testeDimensao=greed`, entrada pelo cartão VS,
fase I → II pela morte real (`gk('kill')`), técnicas forçadas pelo gancho de QA do próprio jogo (`gk('voo-dive')`,
`gk('sois')`, `gk('ruptura')`). Relógio do jogo avançado em passos fixos (`combatStep`, 1/30 s), câmera de inspeção
lateral (`fly`) a ~5 m do chefe.

- **Ambiente:** Chromium (Playwright 1.56) headless, WebGL por SwiftShader (sem GPU), Three.js 0.160.0, viewport
  **852×393** (celular deitado), DPR 1, gráficos `low`. Não é Android físico.
- **Script:** `tools/visual-lab/ganancia-voo-ingame-qa.cjs` (reprodutível).
- **Arquivos:** `ganancia-voo-ingame.mp4` (137 quadros a 5 fps, ~0,23 s de jogo por quadro), `voo-pendurar-recortes.png`
  (decolagem, cruzeiro, mergulho, pouso, subida ao teto), `estados.json` (estágio, altura `airY`, posição e ponto na tela
  por quadro), `log.txt`.

## O que mostra
- Decolagem → cruzeiro a ~4,2–4,6 m → mergulho → pouso (`land`, airY 0) e a luta corpo a corpo continua (sem travar).
- Subida ao teto (`toCeil`) até ~19 m; as asas acompanham o corpo nos quadros de voo.
- `airY` mínimo = 0 em todos os 137 quadros (nunca abaixo do chão).

## Achados / limites
- O primeiro filtro de pouso da Mod 380 (vão lateral rente ao teto + só teto com normal para baixo) **impedia pendurar**
  (nenhum `toCeil` em 3 capturas; na `main` ocorre). Foi retirado; a subida ao teto voltou.
- Nesta arena, tanto na `main` quanto aqui, a subida ao teto termina em `perchAbort` (volta ao cruzeiro) antes de
  pendurar: comportamento **pré-existente**, não introduzido por este PR.
- SwiftShader deixa a cena escura e serrilhada; não mede FPS nem qualidade final de Android.
