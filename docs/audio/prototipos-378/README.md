# Protótipos Mod 378 — aguardando aprovação do criador (etapa C)

## Testar no jogo (modo reversível)
- Abra o jogo com `?som378=1` no fim do endereço (fica salvo no aparelho). `?som378=0` desliga.
- Também dá pelo ADM (`?adm=1`): **🔊 Som · Mod 378 › Sons Mod 378**.
- Quando o modo está desligado, todos os sons atuais ficam intactos.

| ligado → toca | evento real |
|---|---|
| corte do herói | frame ativo do golpe (antes tocava no início do gesto) |
| dash do herói | início do dash |
| corte do VORGAZHEK e do VÉRAXION | agendado no 1º frame de dano do golpe |
| dash do ZAR'KHAEL | evento `dashStart` (novo): todo dash de chefe agora tem evento real, e o dash da Ganância era mudo |
| impacto da Ganância | contato que acertou (`meleeHit`) |
| música da Ganância | só dentro da dimensão; volta ao duelo (16 s, fronteira de compasso) |

Sem protótipo para o evento (VHAZRAEL, impactos dos Bispos etc.), o som atual continua tocando.

Ouça os arquivos `pos_*`, que são a versão pós-produzida. O arquivo `proto_*` é a geração bruta. Toque no link e depois em **View raw** / **Download**.
Custo: **1.700 créditos** (1.400 da música e 6 SFX × 50). Saldo livre: 30.717. Prompts, modelos, IDs e custos estão em `log.json`.
O Claude não tem audição: a avaliação abaixo é só objetiva. A aprovação é sua.

| arquivo | o quê | medição (pós) |
|---|---|---|
| [pos_mus_ganancia.mp3](pos_mus_ganancia.mp3) | Ganância, 120 BPM, 4 seções: entrada 0–16 s · duelo 16–48 · escalada 48–80 · clímax 80–112 | −16,5 LUFS; −2,4 dBTP; pulso de 120 BPM estável; emendas de loop 48→16 / 112→16 com diferença espectral igual à de uma passagem contínua |
| [pos_prota_corte.mp3](pos_prota_corte.mp3) | protagonista: corte leve de espada fina | 0,81 s; energia em 2–6 kHz (ar/metal), sem grave |
| [pos_vorgazhek_corte_pesado.mp3](pos_vorgazhek_corte_pesado.mp3) | VORGAZHEK: machado pesado em arco | 3,5 s; corpo em 80–300 Hz (subgrave cortado para o celular) |
| [pos_veraxion_corte_duplo.mp3](pos_veraxion_corte_duplo.mp3) | VÉRAXION: duas espadas em sequência | 1,75 s; dois ataques |
| [pos_ganancia_impacto.mp3](pos_ganancia_impacto.mp3) | Ganância: contato da foice com brilho de moedas | 2,5 s; agudo atenuado em −7 dB (era 84 % > 8 kHz) |
| [pos_prota_dash.mp3](pos_prota_dash.mp3) | protagonista: dash de sombra | 1,15 s |
| [pos_zarkhael_dash.mp3](pos_zarkhael_dash.mp3) | ZAR'KHAEL: dash arrastando a foice | 2,35 s |

Para comparar com o som atual: `audio/sfx/prota_corte_1.mp3`, `vz_corte_leve.mp3`, `impacto_lamina_1.mp3`, `dash_sombra.mp3` e
`audio/musica/mus_batalha_*.mp3`. A auditoria está em `docs/audio/MOD378-AUDITORIA-E-PLANO.md`.

**Para seguir para a produção final**, responda no PR: “aprovado”, ou diga o que mudar (por arquivo). Sem aprovação, nada é
gerado em escala e nenhum asset do jogo é substituído.
