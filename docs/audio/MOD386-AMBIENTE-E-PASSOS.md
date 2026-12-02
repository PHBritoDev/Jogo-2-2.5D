# Mod 386 — passos, ambiente e trilha de exploração refeitos

Pedido do criador (02/12/2026): os sons de caminhada, corrida, escada, grilos à noite, caverna, árvores e cidade estavam
genéricos, repetitivos e cansativos. Preservar os sons de batalha, espada, dash e os da Mod 378; refazer o resto com pesquisa.

## Diagnóstico medido (antes)
| problema | medida |
|---|---|
| passos "metralhando" | um passo a cada 0,66 m fixo: correndo (6,8 m/s) ≈ **10 passos/s**; o dash (6 m/s) também gerava passos |
| poucas variações | 1–2 arquivos por superfície; `passo_grama_1` com pico **+0,9 dBFS** (clipando), centróide 5,2 kHz (chiado) |
| grilos insuportáveis | `amb_floresta_noite` em loop de **12 s**, centróide **9,9 kHz** e um pulso a cada **0,24 s** (48 ataques em 12 s) + grilos sintéticos (tons de 4,3–5 kHz) por cima |
| loops reconhecíveis | todas as camadas com 10–12 s e RMS −17,6 dBFS (altas) |
| escadas/interiores | interiores e dimensões usavam o som de **grama** |
| trilha de exploração | pads sintéticos contínuos (genéricos) |

## Pesquisa (o que os jogos fazem) e decisões
- **Passos**: várias tomadas reais por superfície, sorteio sem repetir as últimas (round-robin), variação pequena de
  altura (±4 %) e volume (±1,5 dB), passos discretos na mixagem. Fontes: [asoundeffect — footsteps](https://www.asoundeffect.com/?p=723733),
  [Unreal: Sound Cue sem repetição](https://uhiyama-lab.com/en/notes/ue/sound-cue-vs-sound-wave-best-practices/),
  [devlog Mythicism](https://arcanestudios.itch.io/mythicism/devlog/381506/adding-varied-footstep-sounds-tech-discussion).
  → 7 superfícies (grama, terra, pedra, madeira, água, cinza, neve), 7–10 variações cada, disparadas pela **pisada real**
  da animação (pé desce e volta a subir), com reserva pela passada que cresce com a velocidade (andar 0,7 m, correr ~1,66 m).
- **Ambiente**: camada contínua longa e lisa, **sem detalhes reconhecíveis**, mais eventos pontuais esporádicos com tempo,
  posição e volume aleatórios. Fontes: [Eon Altar ambience system](https://www.gamedeveloper.com/audio/video-game-audio-under-the-hood-eon-altar-ambience-system),
  [How to make ambiences for games](https://guava-gold-ceet.squarespace.com/knowledgebase/how-to-make-ambiences-for-games),
  [Wwise — ambience systems](https://blog.audiokinetic.com/en/designing-ambience-systems-in-wwise/),
  [Ghost of Tsushima — GDC](https://www.gdcvault.com/play/1026976/contactUs). Fauna ligada a hora/habitat:
  [Audubon sobre RDR2](https://www.audubon.org/news/experience-birding-its-1899-inside-blockbuster-american-west-video-game).
- **Mixagem/fadiga**: alvo móvel em torno de −18 LUFS integrados, ambiente bem abaixo de efeitos e diálogo; camadas a −26 dBFS
  RMS (antes −17,6), passa-baixa de conforto por bioma, ambiente abaixa sob combate. Fontes:
  [Audiokinetic — loudness](https://blog.audiokinetic.com/loudness-processing-best-practice-chapter-3-scalable-loudness-processing-for-games/),
  [Designing Sound — mobile loudness](https://designingsound.org/2013/02/20/different-loudness-ranges-for-console-and-mobile-games),
  [MCV — ear fatigue](https://mcvuk.com/development-news/audio-loudness-for-gaming-the-battle-against-ear-fatigue).

## O que foi feito
- **Passos** (`audio/sfx/passo_<superfície>_N.mp3`, 66 arquivos, mono 64 kbps): 21 tomadas ElevenLabs (5 s, ~8 passos),
  fatiadas por ataque (calcanhar+ponta = 1 passo), EQ (HP 60 Hz, LP 7,5 kHz), pico −1,8 dBFS, variações fora de ±3 dB do
  RMS mediano descartadas; seleção pelo CLAP local (rótulo da superfície) + proeminência do ataque.
- **Camadas** (`audio/amb/amb_*.mp3`, ~51 s, estéreo 96 kbps): 2 tomadas de 30 s por bioma emendadas por crossfade de
  potência igual e loop sem costura; novas: prado, vila à noite. Grilos: coro distante (centróide 2,9 kHz, sem ataques
  periódicos), passa-baixa 6,5 kHz, só à noite e onde há habitat.
- **Eventos pontuais** (`audio/amb/spot_*.mp3`): pássaros (5), folhas ao vento (2), coruja, tronco rangendo, gotas de
  caverna (3) — intervalos aleatórios (pássaros 6–16 s, coruja 38–90 s…), pan e altura sorteados, nunca pulso regular.
- **Trilha de exploração** (`audio/musica/exp_dia.mp3`, `exp_noite.mp3`, 2,5 min, ElevenLabs Music): dia — violão,
  flauta, cordas suaves; noite — piano e violoncelo. Toca uma vez e deixa 1,5–3 min só com o ambiente; some no combate,
  na caverna e nas dimensões; baixada só na hora e liberada da memória depois.
- **Removido** de `audio3d.js`: vento, folhas, lago, rio, cachoeira, chuva e tom de caverna em ruído filtrado; grilos e
  pássaros em tons; pads de exploração; ruído sintético de passos. **Preservado**: combate Mod 378, espada, dash, impacto,
  bloqueio/parry, magias, trilhas de batalha das dimensões, percussão procedural de combate, portal, carroça, torcida.

## Medido depois
| item | antes | depois |
|---|---|---|
| passos correndo | ~10/s | ~4/s (pisada real) |
| variações por superfície | 1–2 | 7–10 |
| loop da floresta à noite | 12 s, 9,9 kHz, pulso a cada 0,24 s | 51 s, 2,9 kHz, sem pulso |
| nível das camadas | −17,6 dBFS RMS | −26 a −28 dBFS RMS |

CLAP (LAION clap-htsat-unfused, local) confirmou o conteúdo de cada camada (ex.: floresta noturna “crickets” 0,92;
chuva 0,95; vila 0,99) e dos pontuais (coruja 1,00, gotas 0,87–0,92); a tomada de caverna classificada como pássaros foi
descartada. **Não é audição humana**: o juízo final de conforto é do criador, num fone e no alto-falante do celular.

Custo: ~9 700 créditos de efeitos (incluindo testes de receita); música sem débito no saldo. Log em `audio/audio-manifest.json`.

## Pisada real — validação
- Detecção por limiar com histerese (pé a ≤ 5 cm do ponto mais baixo da passada; rearma acima de 10 cm). Simulação de
  marcha (apoio 40 % do ciclo, ruído ±4 mm): pisadas/s corretas de 6 a 60 FPS (2,05 para 2,04 esperadas andando;
  4,0 para 4,0 correndo). No jogo real (Chromium sem GPU, 1–2 FPS) o esqueleto foi encontrado e as pisadas dispararam
  com o herói andando e correndo; ritmo real precisa ser ouvido num aparelho.
