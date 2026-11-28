# Mod 377 — olhos no rig, Rito do Olho, execução, batalha em ondas, Ganância e ultimate

Registro permanente da missão Mod 377. Testes: Chromium + SwiftShader (emulado) e Node. **Nenhum resultado aqui vale como teste em
Android físico.**

## 1. Olhos presos ao rig (§1)
- `eye-sockets3d.js`: soquetes medidos por raycast na face texturizada de cada GLB de origem (NewGanancia1/2, VHAZRAEL,
  NewBispo2_Otimizado, NewBispo3), no espaço local do osso `Head`. O brilho é filho do osso, a 8 % do tamanho do olho acima da
  pele, com teste de profundidade e `polygonOffset`: cabelo e pálpebras ocultam o brilho. Bispo 4 continua com os olhos escuros.
- A abertura (`loading-kit3d.js`) e a Ganância in-game (`greed-runtime3d.js`) usam os soquetes. Antes, o vórtice ficava
  ~0,028 m à frente do `headfront` e flutuava em close-up.
- Medição in-game, fases I/II/III (`SevenSinsDebug3D.gkFace()`): `skinGap` de 2–4 mm, pai `Head` nas três fases
  (`evidencias/377-olhos-ganancia-in-game.json`).
- Evidências: `377-olhos-modelos-origem.jpg` (frente, 3/4 e perfil) e `377-olhos-ganancia-in-game.jpg`.

## 2. Fase III — Rito do Olho, a partir do `olho.mp4` do criador (§8, §12)
- `greed-eye-rite3d.js` segue as 12 batidas da referência, na mesma ordem: fenda (com o lampejo invertido) → olho-sigilo →
  pontos em cubo → jaula poliédrica → quadro de mangá → neon cromático → lasers → túnel de pentágonos → coroa de espinhos →
  pilar → erupção de cristais → feixe branco.
- Sem fumaça. Câmera autoral por batida. O corpo fica oculto só nas batidas do olho e da coroa.
- O diretor II→III (`greed-boss3d.js`) passou a usar as durações do rito, cerca de 15,5 s. HP, fases, hitboxes e i-frames
  foram preservados; o herói não interrompe a cena (`greedCineLock`).
- Fidelidade quadro a quadro contra o `olho.mp4`, combinando paleta HSV, layout de luminância e luminância média:
  - média 0,823, mínimo 0,70, as 12 batidas presentes (`377-rito-olho-fidelidade.json`, `377-rito-olho-vs-referencia.jpg`);
  - o rito foi visto na dimensão real da Ganância sem erros (`377-rito-olho-in-game.jpg/json`);
  - vídeo: `377-rito-olho.mp4`;
  - prévia: `tools/visual-lab/ganancia-olho-rito-qa.html`.

## 3. Execução do NPC (§2)
- A foice é arrastada ATRÁS, com o gume para baixo. A ponta fica rente ao chão por bisseção e as centelhas só aparecem enquanto há contato.
- O adulto está vivo: usa o clipe `Alert`, vira para a Ganância, recua e treme.
- Antecipação: ela gira o corpo para pôr o alvo à esquerda, recolhe a foice e torce o tronco.
- O golpe é UM corte de 0,16 s na altura do pescoço, com hit-stop seletivo de 80 ms. O rastro é o original `greedBlood`
  (`slash-vfx3d.js`), amostrado na lâmina real, com estrela de impacto.
- A cabeça é separada da malha real: triângulos dominados por `Head`/`HeadEnd`, na pose do instante do corte. Ela segue um arco
  balístico, quica e rola. A câmera acompanha o arco.
- A Ganância volta a andar com a cabeça ainda no ar, sem olhar para trás. O corpo cai (`falling_down`) e fica. Plano final rente ao chão.
- Sem sangue e sem fumaça: as cortinas de fumaça da versão anterior foram removidas.
- Evidências: `377-execucao-sequencia.jpg`, `377-execucao-contato.jpg`, `377-execucao.mp4`.

## 4. Batalha em ondas (§3)
- `loading-waves3d.js` é lógica pura e determinística.
- Tetos simultâneos: VHAZRAEL 10, VORGAZHEK 13, ZAR'KHAEL 15, VÉRAXION 17, Ganância 20.
- Reforços: um a cada ~0,08 s, cada um por um ponto de entrada diferente (ângulo áureo). O pool é fixo (teto + 8) e reciclado.
- Estados explícitos dos NPCs: approach, circle, attack, combo, defend, evade, chase, airborne, recover e defeated.
  - Há fichas de ataque, para que não ataquem todos juntos.
  - Investida com dash, guarda, esquiva com i-frames, salto (duplo para os líderes) e reação ao golpe.
- Chefes:
  - combos nos instantes reais dos clipes, dash ofensivo e evasivo, aparar com contra-ataque;
  - saltos com troca de golpes no ar e aterrissagem com peso;
  - cada chefe tem estilo, golpes e rastro próprios;
  - sem alvo no alcance, a corrente de golpes é interrompida.
- Dano: NPC tem 100 de vida e um golpe básico tira 26–40. Nenhuma morte por golpe básico único (medido: `oneHitKills = 0`).
- Mortes: colapso e dissolução com poeira escura, sem corpos acumulados.
- VFX: os arcos e explosões genéricos da cinemática foram removidos da batalha. Ficaram os rastros e impactos ORIGINAIS de
  `slash-vfx3d.js` por chefe e por arma de NPC (espada, lança, mãos).
- Ultimates na duração NATIVA (§4): Selo do Juízo, Espada Cósmica (14,9 s, sem tela branca), Seis Selos (15,5 s, alturas
  nativas) e Coroa. Uma sentença final para VÉRAXION.
- Hit-stop curto no contato e câmera lenta de um tempo só na concentração da Ganância.
- O voo da fase II da Ganância tem o tronco alinhado (quadril de repouso, inclinação só na subida).
- Legibilidade, a pedido do criador ("não deixar escuro"):
  - luz-chave, céu e chão em meio-tom, névoa rala;
  - corpos em tons por família, não manequins pretos;
  - câmera sempre fora do anel de NPCs, com árvores e montes fora da órbita.
- Medido na abertura real: 10/13/15/17/20 vivos ao mesmo tempo, nunca acima (`377-batalha-ondas.json/.jpg`).

## 5. Ganância — paredes e bolas de fogo (§5)
- Ponto de apoio e trajetória são validados na geometria REAL por `greedSegClear`: raio central + 4 raios deslocados pelo raio
  do corpo.
  - O ponto de pendurar só é aceito com o volume do corpo livre e o caminho livre (`perchOk`).
  - O voo até a superfície é verificado a cada passo; se encontrar colisão, aborta para o voo/mergulho.
  - Sem superfície segura, ela não pendura.
- Os sóis nascem no SOQUETE real (mão, `squad.socketOf`) e vão até a formação aberta na direção do alvo. Cada ponto da
  formação é validado e encolhe em direção à mão se houver obstáculo.
- Linha de visada antes de disparar:
  - sem visada, ela desce e conjura no ar, num ponto livre;
  - um sol bloqueado se desfaz sem explodir na parede.
- A colisão em voo usa o trecho 3D percorrido. O mapa 2D marcava a própria parede de apoio, por isso os sóis explodiam na saída.

## 6. Mergulho Balístico de Ruptura (§6)
- Sai de um apoio válido: fratura na superfície e linha de mira que segue o herói por 0,62 s.
- No fim, trava a posição REAL do herói e dispara um impulso de 34 m/s com o corpo alinhado de cabeça à frente.
- Contato real por cápsula, quadro a quadro. Dash com i-frames evita o dano; sair da linha também evita.
- Impacto pequeno e concentrado: `solarBoom` 0,5 com faíscas e poucos fragmentos.
- Depois: 1,25 s de recuperação no chão e recarga de 24 s.
- Forçável pelo ADM ("Mergulho Balístico").

## 7. Ultimate do protagonista (§7)
- Asas: a junção das duas asas é medida na geometria de `AsasAnjo_leve.glb` e posta na superfície das costas. Antes, a origem
  ficava na base das asas; com a escala de abertura (×4,3) o par flutuava.
- Buraco negro: núcleo (horizonte), anel de fótons e lente. O disco agora tem inclinação estável; a oscilação senoidal lia como
  rotação errática.
- Impacto: coluna de 22 m, anéis de ruptura de 14 m ou mais, jatos maiores e cúpula de choque volumétrica, sem tela branca.
  Duração (17 s) e regras de dano preservadas.
- In-game: junção ~0,12 m atrás do osso do peito, na mesma altura, da subida ao retorno; quadros em
  `377-ultimate-protagonista.jpg/json`.

## 8. Ordem da abertura (§9)
`game-flow.js` segue a ordem `boot → planets → world → (diálogo com Deus concluído) → cinematic`.
- ENTRAR ou o portão seguem para o jogo; o boot mostra o progresso real se ainda faltar algo.
- O mundo chama `flow.opening()` ao fim do céu com Deus (`endHeavenCine`). A abertura aparece uma vez por aparelho
  (`seven-sins-3d-abertura-vista`).
- A abertura nunca aparece no boot e nunca se repete.
- Um save antigo que já passou por Deus a vê uma única vez, depois do mundo pronto.

## 9. Travadas acima de 90 % (§10)
- `loading-perf3d.js` mede, por faixa de progresso, o frame time (p50/p95/p99), os quadros acima de 50 ms, as long tasks e o
  pico de heap. Também registra as marcas texturas/shaders/aquecimento. O relatório aparece no ADM em Diagnóstico.
- Os NPCs da batalha são preparados em lotes (2 por quadro).
- Antes × depois, emulado, ≥ 90 % (`377-travadas-antes-depois.json`):

| métrica (≥ 90 %) | antes | depois |
|---|---|---|
| p50 do frame time | 183 ms | 33 ms |
| quadros acima de 50 ms | 121 | 58 |
| long tasks | 129 | 61 |
| mundo pronto | 40,9 s | 28,2 s |

- A maior tarefa restante é a ligação síncrona de um único programa de shader no SwiftShader, que não tem compilação paralela.
  Ela não é divisível em JS; em GPU com `KHR_parallel_shader_compile`, o `compileAsync` que a precede a absorve.
- **Pendente: medir no aparelho físico.** As qualidades baixa, média, alta e automática reduzem custo visual (por exemplo,
  esqueletos distantes atualizam em meia frequência em qualidade baixa) sem reduzir o número de combatentes.

## 10. Painel ADM (§11)
- Grupos recolhíveis por domínio: Ganância e fases, Combate, Cinemáticas, NPCs e ondas, Diagnóstico, Dimensões e Viagem.
- Uma coluna no celular e duas no PC. Alvos de toque ≥ 44 px. Ações destrutivas pedem um segundo toque para confirmar.
- QA em 360×800, 393×852, 852×393 e 1440×900, com zoom de 100 % e 125%: sem rolagem horizontal, painel inteiro na tela e
  nenhum botão morto. Os 22 botões foram acionados um a um (`377-adm-responsivo.json/.jpg`).

## 11. Testes
- `tests/olhos-rito-mod377`: soquetes, rito, fidelidade e sintaxe ESM real.
- `tests/ondas-mod377`: tetos, reposição, estados, chefes e determinismo.
- `tests/ganancia-parede-mod377`: apoio, sóis e mergulho.
- `tests/ultimate-atomica-mod377`: junção das asas, disco e impacto.
- `tests/perf-mod377`.
- Atualizados: `tests/loading-cinematico`, `tests/menu-original-mod376`, `tests/ganancia-tres-fases` e `tests/adm-panel-ganancia`.
- Suíte ampla: 1437 testes, 0 falhas.

## 12. Pesquisa (§13) — o que foi realmente consultado
- Os sites indicados (threejs.org — docs do AnimationMixer e manual "Making a Game" —, animationmentor.com, videomaker.com)
  **não puderam ser lidos**: os hosts não resolvem na rede desta sessão. Não há citações deles aqui.
- Lido de fato: o código-fonte do Three.js 0.160 (`src/animation/AnimationMixer.js`).
  - `update(deltaTime)` multiplica o delta pelo `timeScale` do mixer e acumula `time`.
  - Decisão: o hit-stop é SELETIVO, com um delta reduzido entregue só aos mixers envolvidos. Assim não há um `timeScale` global
    que dessincronize VFX e câmera.
  - Os clipes nunca são truncados: os golpes começam em `from` e usam os instantes medidos.
  - `stopAllAction`/`uncacheRoot` são usados no descarte.
- Vídeos do criador:
  - `olho.mp4`: decomposto a 4 fps (coroa a 15 fps) para as 12 batidas e para a métrica de fidelidade.
  - Gravação de foice estilizada: deu a linguagem do crescente vermelho/branco/preto do corte e o arco da cabeça; o sangue da
    referência NÃO foi reproduzido.
  - Duas gravações de combate de ação: arcos largos de núcleo claro com borda colorida, impactos com estrela, dashes com rastro
    e chefe atravessando a arena. Daí vieram os rastros originais por chefe e por arma, o dash com rastro e a câmera que
    abre quando a ação muda de lugar.
- Princípios aplicados: antecipação → ação → follow-through na foice e nos golpes dos chefes (janela de rastro de
  −0,24 s a +0,05 s do contato), geografia em plano aberto, close no contra-ataque e câmera seguindo a ação.
