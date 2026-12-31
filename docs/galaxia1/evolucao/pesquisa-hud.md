# Pesquisa — a ordem do HUD (Mod 508)

Pedido do criador: "organiza esse hud, está bastante desorganizado".

## O que estava errado (visto em foto, PC 1600×900 e celular 844×390)
- O PC mostrava joystick e botões de toque.
- Vida, mana e XP com larguras e começos diferentes; nome, moedas e FPS espalhados em volta.
- A caixa da missão juntava objetivo, selos, fragmento e a barra da luta; no celular ela cobria o joystick.
- Cinco tipos de aviso apareciam no mesmo lugar, um em cima do outro.
- A bússola continuava marcando 1.370 m no meio da luta.

## O que as referências ensinam
- Unity, "Video game UI/UX basics" (unity.com/blog/video-game-ui-ux-basics): cada informação tem um lugar fixo; o centro fica para o jogo.
- "7 obvious beginner mistakes with your game's HUD" (bootcamp.uxdesign.cc): mostrar tudo o tempo todo é o erro mais comum; o que só serve às vezes aparece às vezes.
- Epic, "Designing for mobile in Fortnite" (dev.epicgames.com): botão principal no alcance do dedão e um foco por tela.
- Smashing Magazine, "The Thumb Zone": o dedão alcança em arco, a partir do canto.
- gamedev.net, "Designing touch combat without overloading the player": quanto mais usado o golpe, mais perto do ataque.
- Genshin Impact e Arknights: Endfield: no PC só ficam os poderes, em fileira, com a tecla embaixo.

## O que foi feito
- `hud-ordem.css` guarda o lugar de tudo; `hud-ordem3d.js` guarda a fila de avisos (um por vez) e o que some na luta.
- PC: fileira cavalo Z, Bispo B, escudo G, rito R, poderes 1 a 4. Tocou na tela, volta o arranjo de toque.
- Celular: três arcos em volta do GOLPE. `tests/hud-ordem-mod508.test.mjs` mede que nenhum botão cobre outro nem o joystick.
- Selos e fragmento aparecem 12 s quando a missão muda e somem na luta. A regra da luta fica no meio de cima, no lugar da bússola.
