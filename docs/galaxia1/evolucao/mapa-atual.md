# Mapa da progressão atual (levantado em 29/12/2026, só leitura)
M = mundo-3d-prototype.js, P = progression3d.js
- Níveis P:7 (15 níveis, até 6600 XP). statsForLevel: vida 500→1200, mana 100→184, dano +4%/nível. Nível NÃO aumenta recompensa. Só o XP é salvo.
- XP_REWARDS P:8; KILL_REWARDS P:12-32 (captor 22/4 … demon4 55/12, mini 40-60, Bispo 40-100). registerEnemyDefeat M:1872.
- Moedas por ato (história): I 155, II 239, III 245, IV 414, V 242, VI 262, VII 300 = ~1850; opcionais ~700. Loja inteira 1620. Sobram 159 e nada para comprar.
- Loja P:72-106; compra M:4592. Espadas P:109-115.
- Magias skills3d.js:11-44; dano aplicado em M 2252 2262 2285 2303 2364 2375 2465 2468 2470 2479; ritos 11384 11394 11402; espada 1406 6303.
- Atribuir morte à magia: hoje não dá. hurtEnemy M:10464 só baixa enemyHP; M:6645 junta tudo como melee/by hero. Criar campo novo (skill), NÃO trocar by:'hero'. Guardar no ator (morte adiada).
- Cavalo: montaria.js, cavalo3d.js (ALTURA 2.3), pelagens só cor, sem bônus, save só local (seven-sins-3d-pelagem). Some em luta M:3109/3145; golpe ignorado montado (pedido do criador no Mod 497).
- Missões paralelas: 7, todas no Ato I (sidequests3d.js). Recibos settleSideReward reaproveitáveis.
- Erros achados: 1) prêmio de libertar as crianças nunca é pago (childrenCleared M:7387); 2) conquista Libertador impossível (stats.rescues nunca sobe); 3) loadout pode se perder ao recarregar (migrateProgress não devolve; não testado); 4) pelagem não vai para a nuvem; 5) campo novo no save some em migrateProgress/progressionFields e em jogo.limpa (SQL); 6) jornada.mjs atrasada (carroças, portal, propósitos).
- Servidor 20261225030000: teto de moedas/XP por etapa corta; XP menor que o salvo recusa (NÃO gastar XP para subir); item fora da lista recusa. Migração NOVA com tools/seguranca/tabelas.mjs; nunca editar a aplicada; aplicar junto da publicação.
- Testes que travam números: equilibrio-mod472, progressao-mod445, progression3d.test, seguranca-mod474, mod482, ato3-relicarios, cavalo-mod485 (5 pelagens), verme-luta-mod464.
