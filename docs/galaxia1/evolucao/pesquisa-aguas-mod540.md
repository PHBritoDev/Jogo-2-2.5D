# Mod 540 — águas fora de Eldória (W1)

## Fontes
- "Physically plausible simplified water shading" (arycama.github.io): a luz some na água por exponencial, com um valor para cada cor; o vermelho morre primeiro. Só transparência não resolve.
- "Stylized water shader" (alexanderameye.github.io) e "Stylized Water Shader for Nimue" (80.lv): a mesma fundura manda na cor, na transparência e na espuma da margem.
- A busca não trouxe nada específico do Genshin.

## O que estava errado
- Lago das Pétalas: disco opaco por cima de um leito de até 7 m que ninguém via.
- Cascatas da Sakura: um plano com listras. Riachos das nascentes: faixa pintada no chão, e um deles corria por dentro do lago.
- Encosta atrás do lago: preta, com a textura esticada em riscos.

## O que ficou
- O lago lê a altura do chão: leito e desenho de luz na margem, espuma onde a água encosta, azul fechado no meio. A linha d'água é onde o barranco sobe.
- As cascatas usam a queda d'água das cachoeiras da serra. Os riachos correm morro abaixo e mostram o chão na beira.
- A encosta íngreme recebe a textura de lado e a luz do vale.
- Rio da jornada: visto de perto em quatro pontos, tem canal escuro, correnteza e margem. Continua raso de atravessar a pé (0,7 m), de propósito: fundo, ele cortaria a estrada.
- 60 quadros por segundo no PC, também no tamanho de tela de celular.
