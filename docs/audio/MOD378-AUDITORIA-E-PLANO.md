# Mod 378 — auditoria, pesquisa e plano (etapa A)

Estado: concluído. A integração definitiva está descrita em `MOD378-SOM-COMBATE.md`; este documento guarda a auditoria e a pesquisa iniciais.

## Limitação declarada
O Claude **não tem audição**. Toda avaliação abaixo é objetiva: loudness EBU R128/true-peak, bandas espectrais, densidade
de ataques, BPM por autocorrelação e emenda do loop. Nenhuma frase deste documento afirma escuta. Por isso a aprovação
subjetiva fica com o criador, e o critério 11.9 da missão bloqueia o merge automático.

## Pesquisa (fontes realmente lidas)
- ElevenLabs:
  - esquema OpenAPI oficial (`api.elevenlabs.io/openapi.json`) e as páginas de docs de Sound Effects, Music, Best practices,
    Music Terms e Pricing.
  - SFX: `eleven_text_to_sound_v3` (o v2 sai em 01/03/2027); `duration_seconds` aceita 0,5–30 s ou fica automático; `prompt_influence` vai de 0 a 1 (padrão 0,3);
    há um parâmetro `loop`; o custo vem no cabeçalho `character-cost` (a doc diz 40 créditos/s com duração fixa).
  - Music: `music_v2_5` (o `music_v1` sai em 31/01/2027). O `composition_plan` usa `chunks` com `text`, `duration_ms` (3–120 s),
    `positive_styles`, `negative_styles`, `context_adherence` e `conditioning_ref` (`song_id` + faixa). O plano (`/v1/music/plan`) não cobra créditos.
    Para o v2/v2.5, as durações dos chunks são sempre respeitadas; isso viabiliza cortes por compasso.
  - Licença (Exhibit A): o plano Starter permite uso comercial exceto film/TV/radio/**Studio Game**, e um *Indie Game*
    (receita < US$ 500 mil) está coberto. Sem atribuição obrigatória. Limites mensais: 17 min de geração e 30 min de download.
- Shadow Fight 2: wiki “Soundtrack (SF2)” via API — compositor Lind Erebros, uma faixa por chefe/ato, com faixas separadas
  para torneio/sobrevivência. Sete faixas de chefe (Black Warrior, Old Sensei, Sparring, Ship Battle, Shadow Lady,
  Burning Town, Gates of Shadows) foram analisadas **só localmente**. Nada foi copiado nem publicado.
- Shadow Fight 3 (“Developers diary #3 — Music and Sounds”): o YouTube devolveu captcha. Só o título foi confirmado,
  e o conteúdo **não foi lido**. A wiki do SF3 registra o mesmo compositor, com remixes de temas do SF2 (identidade recorrente).
- Música adaptativa: horizontal resequencing (segmentos trocados por gatilho) × vertical layering (camadas sobre uma base),
  conforme a doc Epic “horizontal composition” e Winifred Phillips/GDC 2021 (resumos). A página do FMOD respondeu só com um redirecionamento.

### Matriz SF2: princípio medido → efeito → tradução original
| princípio (medido nas 7 faixas de chefe) | efeito | nossa composição |
|---|---|---|
| andamento moderado, 99–136 BPM, nunca acelera | peso, legibilidade dos golpes | 104–132 BPM fixo por chefe |
| pulso estabelecido em ≤ 16 s, sem intro vazia | tensão imediata | entrada curta (8 compassos) já com ostinato |
| densidade de ataques sobe 5 → 11/s e o brilho (> 2 kHz) sobe 1 → 10 % | escalada sem tempo novo | chunks entrada → duelo → escalada → clímax |
| fim desenhado para loop (emenda −12/−12 dB) | ciclo invisível | último compasso de cada seção volta à textura da seguinte |
| loudness −10 a −16 LUFS, LRA 3–7 | constante e sem cansar | −16 LUFS na faixa, bus de música abaixo dos SFX |

## Auditoria do áudio atual (`audio/`)
| asset | medição | defeito objetivo |
|---|---|---|
| `mus_batalha_*` (4) | 85–89 s; os primeiros 8–16 s têm 0 ataques/s e 90–96 % da energia abaixo de 120 Hz | intro vazia; subgrave pesado demais para alto-falante de celular |
| `mus_batalha_*` | cauda termina em −54 a −69 dB e o loop volta ao início | buraco audível a cada ~87 s; o loop não é musical |
| `mus_batalha_zarkhael` | LRA 5,6, densidade plana | sem escalada |
| Ganância | **sem faixa** (`update()` só cobre `bishop1..4`) | dimensão sem identidade |
| `prota_corte_1..3` | true-peak +1,9/+2,6/−0,8 dBTP; o corte 1 tem 90 % da energia < 80 Hz e o 2 tem 66 % em 2–6 kHz | clipping entre amostras; os três cortes não são uma família |
| `impacto_lamina_1/2` | +2,8/+1,0 dBTP | clipping; impacto genérico usado por todos os personagens |
| `vz_corte_leve` | 85 % < 80 Hz, 0 % > 2 kHz | “corte” sem ar nem metal: soa como baque |
| `dash_sombra` | 95 % < 80 Hz, +1,4 dBTP | sopro grave genérico |

## Disparadores reais (código)
| combatente | arma real (modelo) | corte | contato | dash |
|---|---|---|---|---|
| Protagonista | espada `prota`/`aurora` | `swing(step)` no **início** do golpe (deveria cair no frame ativo `blade`); combo 3 passos + finalizador/launcher/plunge | `impact` → `hit()` | `protaDashStart` → `whoosh()` |
| VHAZRAEL | espada/katana (VHAZRAEL.glb) | `bossSwing(heavy)`, já sincronizado ao corte | `bossHit` | `dodge`/`lunge` → `whoosh()` |
| VORGAZHEK | machado de duas lâminas com haste | `windup` → `whoosh()` genérico | `hit()` genérico | `dodge`/`lunge` → `whoosh()` |
| ZAR'KHAEL | foice de duas mãos | idem | idem | idem |
| VÉRAXION | duas espadas | idem | idem | idem |
| Ganância | 4 armas telecinéticas (2 foices, lança solar, picareta gêmea) | `windup` → `whoosh()` | `hit()` | `dashTo` **não emite evento**: dash mudo |

`whoosh()` hoje cobre ao mesmo tempo o dash, projéteis, histórias e o teleporte. É o principal motivo do som “genérico”.

Frequência (combate real) → variantes e anti-repetição:
- Corte do herói: até ~3/s → 4 variantes por família (leve/finalizador), sem repetir as últimas 2.
- Corte de chefe: ~1/s → 3 por chefe, mais 1 pesado onde o código distingue (`m.heavy`).
- Contato: ~1–2/s → 3 por arma.
- Dash: a cada 1,5–2,7 s → 3 por combatente, com cooldown de 120 ms por ator.
- Pitch: ±3 %.

## Arquitetura proposta (sem sistema paralelo)
- `audio-banco3d.js`:
  - `pickVariant` passa a evitar as últimas N, mais cooldown por evento e ator. A API pública continua igual.
  - Música: cada faixa vira **uma** faixa com 4 seções de compassos inteiros (horizontal resequencing). O runtime troca a
    seção só na fronteira de compasso, com crossfade de 1 tempo, conforme a intensidade da luta (HP do chefe, fase).
    Só a faixa da dimensão atual é decodificada.
- `audio3d.js`: eventos por combatente, `weapon:<quem>:swing|heavy|hit` e `dash:<quem>`, com fallback para os atuais.
  `whoosh()` continua para os eventos fora do escopo.

## Orçamento
O saldo de 29/11 é 7.583/40.000 usados, ou seja, **32.417 créditos** livres, no plano Starter sem extensão possível.
- Protótipos: 1 faixa e 6 SFX (≈ 8 % do saldo).
- Produção estimada: 4 faixas e ~60 SFX. Recalcular depois de medir o custo real dos protótipos.
