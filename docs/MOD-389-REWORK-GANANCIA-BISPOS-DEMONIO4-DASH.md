# Mod 389 — Rework: Ganância, Bispos, Demônio 4, ultimate e dash

## Entregue
- **Câmera:** só ultimates e transições de fase assumem a câmera. Skills comuns usam a câmera de gameplay.
- **Ganância, voo (2.1):** o clipe de voo degenerado (de cabeça para baixo) foi trocado por GK_fly. As transições agora são suaves.
- **Ganância, mergulho pós-rajada (2.2):** depois de lançar todas as bolas de fogo, a Ganância mergulha contra o jogador sempre que há trajetória válida:
  - antecipação, com fratura e lascas na parede;
  - mira travada no fim do preparo;
  - impacto com rachaduras radiais no chão, poeira rente ao solo, lascas, hit-stop e tremor proporcionais à distância;
  - arrasto/rolamento curto que não atravessa geometria.
- **Vórtice da Usura (2.3, só fases II e III):**
  - nuvem espiral em duas camadas, anéis de runas empilhados, marca no chão enchendo;
  - coluna com núcleo duplo, casca, hélices e laços;
  - sucção e dano em pulsos;
  - na fase III a coluna é mais larga e longa e persegue o jogador devagar;
  - a nuvem fica sempre abaixo do teto real.
- **Selos do Juízo (2.4, só fase III):**
  - formação vertical em cinco camadas, com giros próprios que se alinham;
  - direção travada com faixa no chão, feixe principal e dois satélites em leque;
  - interromper a Ganância quebra os selos.
- **Portais do Vazio (2.5):**
  - 1/3 portais na fase I, 3/4/5 na II, 4/5 na III; raramente 10 (fase III, vida abaixo de 55%);
  - pontos validados: sem chão, parede ou teto, com linha livre até o herói, espaçamento mínimo e sem colunas repetidas;
  - salvas de disparos; cada impacto gera explosão curta → colapso de 2 s → segunda explosão vertical de ~10 m;
  - limites: 24 disparos vivos e 10 colapsos pendentes.
- **Espadas telecinéticas:**
  - fase II: lâminas alternam;
  - fase III: mergulho vertical, fintas e pinça coordenada;
  - a rebatida é física (recua girando e perde altura); no mergulho, o rebate só vale no contato real.
- **Demônio 4:** novo GLB com rig completado (cauda, mandíbula, boca abdominal, três olhos), IA e cinco técnicas (a quinta só no mini-chefe).
- **Bispos (4.1):**
  - investida aérea: decola em arco, passadas em curva pelo peito do jogador, curva, retirada e pouso;
  - de 1 a 3 passadas, conforme a vida;
  - fora de alcance quando está alto, vulnerável na passada;
  - penas na cor da asa.
- **Dash novo (5):** protagonista, Bispos e Ganância têm linha fina e brilhante ondulada, arranque forte com freio suave e inclinação do corpo. Os Demônios mantêm o dash antigo.
- **Ultimate do protagonista (6):** Olho do Abismo (buraco negro).

## Pendências registradas
- **2.6:** falta o vídeo curto (~10 s) da outra habilidade da Ganância. A mecânica não foi inventada; aguarda a referência.
- **4.2 (rig das asas dos Bispos):**
  - os GLBs dos Bispos não têm ossos de asa;
  - o voo é procedural: inclinação, banco e clipes de salto, investida e ataque;
  - corrigir ou criar ossos de asa exige reexportar os GLBs no Blender, o que não foi possível neste ambiente.
- **Testes:**
  - testes automatizados: `node --test tests/*.test.mjs *.test.mjs`;
  - testes visuais feitos em Chromium headless (swiftshader, baixo FPS);
  - não foi testado em Android físico.
