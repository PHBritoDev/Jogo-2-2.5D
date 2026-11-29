# Mod 378 — identidade sonora do combate (definitiva)

## O que foi substituído no jogo
Antes, todos os chefes usavam o mesmo `whoosh`/`hit` genérico, e só o VHAZRAEL tinha arquivos próprios (`vz:*`). Agora:

| combatente (arma real) | corte | pesado | contato | dash | música da dimensão |
|---|---|---|---|---|---|
| Protagonista (espada fina) | 4 | 2 (finalizador/launcher/descida) | 3 | 3 | — |
| VHAZRAEL (espada longa amaldiçoada) | 3 | 2 (`move.heavy`) | 3 | 3 | `cb_mus_vhazrael` · 128 BPM, sinos/metais/tambores de guerra |
| VORGAZHEK (machado de duas lâminas) | 3 | — | 3 | 3 | `cb_mus_vorgazhek` · 96 BPM, caixinha de música desafinada → tambores |
| ZAR'KHAEL (foice de duas mãos) | 3 | — | 3 | 3 | `cb_mus_zarkhael` · 100 BPM, marimba/kalimba, tambores de mão, flauta |
| VÉRAXION (duas espadas) | 3 | — | 3 | 3 | `cb_mus_veraxion` · 135 BPM, cravo barroco, órgão, cordas |
| Ganância (foices/lança telecinéticas) | 3 | — | 3 | 3 | `cb_mus_greed` · 120 BPM, santur, flauta de junco, sinos de ouro (nova) |

- **Eventos reais**
  - Corte do herói: no frame ativo (`'active'`), não mais no início do gesto.
  - Corte dos chefes: agendado no 1º frame de dano do golpe (`windup` + `d.at`).
  - Contato: só quando acerta (`meleeHit` com `result==='hit'` / `impact` do herói).
  - Dash: evento novo `dashStart` emitido pelo motor em todo dash de chefe. Vários caminhos de dash eram mudos, inclusive o
    da Ganância. Os eventos antigos `dodge/lunge/vzClose` não repetem o som (`dashSoundJust`).
- **Sem camadas concorrentes**
  - Nesses eventos o som antigo não toca mais. O procedural só toca se a amostra ainda não decodificou (1ª vez).
  - `vz_*.mp3`, `mus_batalha_*.mp3` e os protótipos `p378_*` saíram de `audio/`; ficam no histórico do Git.
  - Fora do escopo (passos, bloqueio, parry, UI, ambientes, aurora, poderes) nada mudou.
- **Anti-repetição**: sorteio que evita as 2 últimas variações, cooldown de 70 ms por evento e combatente, e altura de ±4 %.
- **Mixagem**
  - Variações niveladas em loudness por família (corte −18, pesado −16,5, contato −17, dash −20 LUFS; ≤ 3 LU entre variações).
  - Pico ≤ −1,3 dBFS, grave cortado (≥ 80–160 Hz) e agudo > 8 kHz suavizado.
  - Ganho por distância e pan pelo lado do chefe em relação à câmera.
  - Música em −17 LUFS no bus de música (abaixo dos SFX).
- **Carregamento**
  - Os 59 SFX de combate só baixam quando a luta começa; nada pesa no carregamento do mundo.
  - Música: só a da dimensão atual, liberada depois do fade.

## Música adaptativa (resequenciamento horizontal)
- **Seções**
  - Cada faixa foi composta (Eleven Music `music_v2_5`, *composition plan*) em 4 seções contíguas em compassos inteiros:
    entrada → duelo → escalada → clímax.
  - O jogo começa na entrada e faz o loop no duelo.
- **Intensidade** (`musicLevel()`)
  - HP do chefe: > 66 % = duelo, 33–66 % = escalada, < 33 % = clímax.
  - Na Ganância vale a fase: I, II ou III.
- **Troca de seção**
  - Ao subir de nível, só a janela de loop avança. A música termina a seção em curso e entra na próxima no ponto em que foi composta.
  - Não há corte no meio do compasso nem crossfade artificial, e ela nunca volta atrás.
- **Medição** (RMS por janela de 8 s, ataques/s): a escalada vem do arranjo, não do volume nem do andamento.
  - VORGAZHEK: −26 → −17 dB e 0 → 12 ataques/s.
  - VÉRAXION: −28 → −20 dB e 0,5 → 11,8 ataques/s.
  - VHAZRAEL: 3,6 → 8,2 ataques/s.
- **Correções**
  - A entrada do VORGAZHEK (caixinha de música) saiu a −37 dB e foi elevada em +11 dB nos primeiros 20 s.
  - O clímax faz o loop em 80–105 s, antes do fade final do arquivo.

## Avaliação de áudio (o que é e o que não é)
- **Ferramenta**: `tools/audio/clap-avaliar.mjs` — **CLAP** (LAION `clap-htsat-unfused`, ONNX, local e offline).
  - É um modelo treinado em pares áudio↔texto: classifica o **som** contra rótulos em linguagem natural.
  - **Não é audição humana** nem juízo estético. Tende a rotular sopros graves largos como "explosion".
  - Rótulos e resultados de todos os arquivos estão em `docs/audio/producao-378/avaliacao-clap.json`.
- **Uso real**
  - Confirmou o problema dos sons antigos: o `dash_sombra` foi classificado como "axe impact/explosion" e o `vz_corte_pesado` como
    "explosion" (0,98).
  - Reprovou 24 dos 54 SFX novos, todos refeitos com prompts de ação única. Ficaram as melhores variações por família.
  - Música por seção: VORGAZHEK entrada = "creepy music box" (0,77); ZAR'KHAEL entrada = "tribal drums and marimba" (0,84);
    a probabilidade de "epic climax" sobe nas seções finais.
- **Ambíguos para o CLAP** (sopro grave e pesado lido como impacto/explosão):
  - corte do machado do VORGAZHEK;
  - dash do VORGAZHEK;
  - corte da foice do ZAR'KHAEL;
  - 1 dash do herói.

  Ficaram com a melhor variação disponível. **São os primeiros a ouvir.**
- **Medições objetivas**: LUFS/true-peak (EBU R128), bandas, ataques/s, BPM por autocorrelação e emendas de loop.
- **Escuta humana**: pendente. O Claude não ouviu nenhum arquivo.

## Pesquisa aplicada
Detalhes em `MOD378-AUDITORIA-E-PLANO.md`.
- **ElevenLabs**: OpenAPI e documentação de SFX v3, Music v2.5, composition plan e Music Terms. O plano Starter cobre *Indie Game*, sem atribuição.
- **Shadow Fight 2**: 7 faixas de chefe analisadas só localmente, sem cópia. O que se aplicou:
  - andamento moderado e fixo;
  - pulso já no início;
  - escalada por densidade e brilho;
  - fim pensado para loop.
- **Música adaptativa**: horizontal resequencing × vertical layering. A escolha foi o resequenciamento, mais barato e sem risco de dessincronizar camadas.
- **Diário do Shadow Fight 3 (YouTube)**: só o título foi lido; o conteúdo ficou bloqueado por captcha.

## Custos (créditos ElevenLabs; saldo verificado por `/v1/user/subscription`)
| item | créditos |
|---|---|
| protótipos (1 faixa + 6 SFX) | 1.700 |
| 54 SFX de produção (50 cada, `character-cost`) | 2.700 |
| 4 faixas dos Bispos (pelo saldo) | 5.442 |
| 25 SFX refeitos após o CLAP | 1.250 |
| 1 chamada de verificação de 0,5 s | 20 |
| **total da Mod 378** | **11.112** |

Registros por chamada (prompt, modelo, request-id, hash, custo) estão em `docs/audio/prototipos-378/log.json` e
`docs/audio/producao-378/log*.json`. Os brutos ficam em `docs/audio/producao-378/bruto/`.

O RPG Audio Forge continua respondendo 401: `/api/studio/session` exige o código no corpo e a credencial do ambiente vai no cabeçalho.
Por isso foi usada a API oficial, um resultado por chamada.

## Como testar
- Entre numa dimensão de Bispo ou da Ganância, ou use o ADM › Dimensões.
- Ataque (J/X ou botão), use o dash (F) e deixe o chefe atacar e dar dash.
- Para ouvir a escalada da música, baixe o HP do chefe: 66 % e 33 %, ou as fases da Ganância.

## Verificação
- `tests/som-combate-mod378.test.mjs` cobre cobertura, unicidade, nivelamento, anti-repetição, roteamento, dash, compassos e janela adaptativa.
- Os testes de áudio antigos foram atualizados.
- O QA no navegador (Chromium + SwiftShader, emulado) rodou nas 5 dimensões: `docs/audio/producao-378/qa-in-game.json`.
- **Não testado**: Android físico e escuta humana.
