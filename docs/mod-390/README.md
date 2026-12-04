# Mod 390 — Ganância: asas rigadas e investida-bala da parede

## Asas (Blender)
- `NewGanancia2.glb` recebeu 8 ossos novos por lado (`WingR_*`/`WingL_*`), filhos do `UpperChest`; só a malha da asa usa esses ossos. Corpo, animações, materiais e imagens ficaram idênticos (validador glTF sem códigos novos).
- Scripts e método: `tools/blender/ganancia-asas/`.
- `greed-runtime3d.js` anima as asas por modo (`flap`, `hover`, `brake`, `dive`, `fold`): batida assimétrica (descida forte, subida mais lenta), ponta e penas atrasadas em relação ao antebraço, varredura para trás no mergulho.

## Investida da parede
1. A Ganância decola, voa (com inércia) até um ponto REAL de parede da arena (`greedWallSpot`, varredura horizontal da malha) e freia com as asas abertas.
2. Apoia os pés na parede (`wallPerch`): rachadura na própria parede, lascas caindo e mira travando no herói.
3. Dispara em linha reta como bala (mesmo motor da ruptura: velocidade 34 m/s) e, ao tocar o chão, pequeno impacto: rachadura radial menor, poeira rente ao chão e lascas, sem explosão solar.
4. Reação/golpe no meio cancela o voo e o corpo nunca fica deitado.

Opção da IA a partir da fase II (`parede`), recarga própria; também no painel ADM e em `SevenSinsDebug3D.gk('parede')`.

## Testes
`tests/ganancia-investida-parede-mod390.test.mjs` (sequência completa, esquiva, pontos inválidos, interrupção, escolha da IA, rig e integração).
