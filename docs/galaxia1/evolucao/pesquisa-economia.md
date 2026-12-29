# Pesquisa: moedas que crescem por ato e magias que evoluem pelo uso

Data: 29/12/2026.

**Como ler as marcas**
- **[Lida]**: abri a página e tirei o dado dela, com uma ferramenta que resume a página (não li linha a linha).
- **[Busca]**: só vi o trecho que o buscador mostrou. Vale menos; não abri a página.
- **[Jogo]**: medido nos arquivos deste repositório.
- **[Inferência]**: conclusão minha, sem fonte que prove.

---

## 0. Resumo para decidir

1. **O criador tem razão, e dá para provar.** Só com as lutas da história, o jogo paga 151 moedas no Ato I e 300 no Ato VII. É só 2× em sete atos.
2. **Nos Atos VI e VII não há item novo na loja.** O último é a Espada do Sol, na etapa 27. Aumentar o ganho sem criar o que comprar só faz sobrar moeda.
3. **Moedas:** multiplicar o Ato I por 10 e crescer por ato em ×1 · 2 · 3,5 · 6 · 10 · 16 · 25. O Ato VII passa a pagar 25× o Ato I.
4. **Magias:** quatro níveis e uma maestria opcional, com 12 / 45 / 110 / 250 pontos. A história tem cerca de 87 inimigos, então metas de "100 mortes por nível" não cabem.
5. **Risco técnico principal:** o servidor da conta tem tetos e preços na escala antiga. Mudar só o jogo faz a nuvem cortar moedas, recusar salvamentos e registrar suspeita de trapaça. Ver a seção A8.

---

## 1. Como o jogo está hoje [Jogo]

Conta feita com `simula()` de `tools/balanco/jornada.mjs`. Ela cobre só as lutas da história, sem missão paralela, conquista, relíquia nem encontro de estrada.

| Ato | Inimigos | Moedas da história | Preço somado dos itens que abrem no ato |
|---|---|---|---|
| I | 20 | 151 | 210 |
| II | 15 | 182 | 255 |
| III | 15 | 236 | 625 |
| IV | 18 | 398 | 310 |
| V | 10 | 242 | 220 (etapa 27, na virada para o Ato VI) |
| VI | 8 | 262 | 0 |
| VII | 1 | 300 | 0 |
| **Total** | **87** | **1.771** | **1.620** |

- O Ato V paga menos que o IV, e o VI paga menos que o IV: o ganho anda para trás.
- O comprador simulado termina com os 15 itens e 159 moedas.
- Os encontros de estrada de `demonios-estrada.js` somam mais 26 inimigos, entre os Atos III e VI.
- As missões paralelas pagam de 4 a 14 moedas, em qualquer ponto.

---

# PARTE A · MOEDAS

## A1. Torneiras e ralos

"Torneira" é por onde a moeda entra; "ralo" é por onde sai.

- Quando entra mais do que sai, a moeda perde valor. [Busca] https://machinations.io/articles/what-is-game-economy-inflation-how-to-foresee-it-and-how-to-overcome-it-in-your-game-design · https://en.wikipedia.org/wiki/Gold_sink
- Shamus Young diz que jogo solo quebra a economia por motivo compreensível: inimigo cria riqueza do nada e o poder cresce em curva exponencial. A saída preferida dele é **ralo útil com custo crescente**. O exemplo bom é Borderlands 3, em que cada ampliação de espaço custa 3× a anterior e continua útil no nível máximo. [Lida, em parte] https://www.shamusyoung.com/twentysidedtale/?p=48598
- **[Inferência]** Muito material sobre inflação vem de jogos online, com troca entre jogadores. Aqui não há mercado: o problema é só o ritmo entre "ganhei" e "posso comprar". Taxa, imposto e conserto de arma não resolvem isso e irritam.

## A2. Como outros jogos escalam

| Jogo | O que os números mostram | Marca e fonte |
|---|---|---|
| **Elden Ring** | Subir do nível 10 custa 829 runas; do 50, 15.102; do 100, 61.591; do 150, 153.680. São 185× em 140 níveis, com o aumento crescendo sempre | [Lida] https://eldenring.wiki.gg/wiki/Level |
| | A fórmula da comunidade é quadrada vezes uma reta: polinomial, não exponencial | [Busca] https://eldenring.wiki.fextralife.com/Level |
| **Genshin (mora)** | Talento: 12.500 → 17.500 → 25.000 → 30.000 → 37.500 → 120.000 → 175.000 → 260.000 → 450.000. São 36× em 8 passos, em média ×1,57 por passo, com um salto de 3,2× no meio | [Busca; a média é conta minha] https://gamertagmythras.com/blog/genshin-impact/genshin-talent-ascension-material-guide |
| **Zelda BotW** | As fontes das Grandes Fadas custam 100, 500, 1.000 e 10.000. O preço segue a ordem em que você abre, não o lugar | [Busca] https://www.rpgsite.net/feature/5353-the-legend-of-zelda-breath-of-the-wild-guide-all-great-fairy-fountain-locations |
| **Witcher 3** | O valor do item sai de dano, defesa e cura, e considera o nível do jogador. Há um "dreno" ajustável em toda transação. Na dúvida, dobrar ou cortar pela metade e olhar o efeito | [Lida] https://gamedeveloper.com/design/how-cd-projekt-red-made-crafting-work-with-i-witcher-3-i-s-dynamic-economy |
| | A progressão de preço de cada categoria foi ajustada por curva polinomial | [Lida] https://games.slashdot.org/story/15/08/04/2211231/using-math-to-tune-a-video-games-economy |
| | Ralo de fim de jogo: o Runewright cobra 5.000 + 10.000 + 15.000 coroas | [Busca] https://consolepulse.com/multiplatform/the-witcher/guides/witcher-3-runewright-costs-best-enchantments-guide |
| | A casa Corvo Bianco tem obras de 1.000 a 5.000 | [Busca] https://gamepressure.com/thewitcher3bloodandwine/corvo-bianco/zb8e95 |
| **Diablo 4** | O último nível de Masterworking caiu de 10 milhões para 2,5 milhões. O motivo dado: o material deve ser o foco, e ninguém deve ter o material e ainda parar para juntar ouro | [Lida] https://www.dexerto.com/diablo/diablo-4-1-4-1-patch-notes-masterworking-improvements-2745106/ |
| **Diablo 3** | O leilão "machucou o jogo", segundo o diretor. Lição estreita: comprar o melhor item estraga o prazer de achá-lo | [Busca] https://pcgamer.com/diablo-3-auction-house-jay-wilson |
| **Jogos incrementais** | Custo exponencial (AdVenture Capitalist usa 1,07 por unidade) contra produção linear ou polinomial. O custo sempre vence, e saltos de multiplicador devolvem o fôlego | [Lida] https://gamedeveloper.com/design/the-math-of-idle-games-part-i |
| | Cookie Clicker usa 1,15 | [Busca] https://ar5iv.labs.arxiv.org/html/1808.07540 |
| **Ni no Kuni** | Dado fraco: há troféu por juntar meio milhão de guilders, e reviver cobra 10% do dinheiro. Não achei tabela de preços | [Busca] https://www.gamerguides.com/ni-no-kuni-wrath-of-the-white-witch/guide/introduction/contents/tips |

## A3. Exponencial ou polinomial?

- Exponencial puro é para jogo sem fim, com dezenas de compras repetidas. Sete atos não são isso.
- RPG de ação costuma ter crescimento forte no começo e mais suave depois, em porcentagem. Elden Ring é assim.
- **[Inferência] Recomendo multiplicador que desacelera:** ×2 · 1,75 · 1,71 · 1,67 · 1,6 · 1,56. No total dá 25×. O jogador sente cada ato, e o número final ainda cabe na tela.
- Com ×3 por ato, o Ato VII pagaria 729× o Ato I, e tudo que veio antes viraria pó. Com ×1,3, daria 4,8×: quase o problema de hoje.

**Regra para escolher o multiplicador [Inferência]:** ganho e preço do ato sobem juntos, mas preço novo aparece um pouco antes do ganho novo. O jogador vê "2.400", acha impossível, e duas lutas depois já tem.

## A4. Inflação de número e leitura

- World of Warcraft precisou encolher os números em 2014: quase tudo foi para cerca de 4% do valor. A Blizzard disse que eles tinham crescido mais que o planejado. [Lida] https://warcraft.wiki.gg/wiki/Stat_squish
- Uma causa apontada é cada degrau de dificuldade pedir recompensa bem maior que a anterior. [Lida] https://www.engadget.com/2014-03-06-why-did-we-have-to-squish-stats.html
- O padrão brasileiro de abreviação é "1 mil", "1,5 mil" e "1 mi". [Lida] https://unicode.org/cldr/charts/43/verify/numbers/pt.html

Testei no Node com `Intl.NumberFormat('pt-BR')`:

| Valor | Normal | Compacto com 1 casa |
|---|---|---|
| 1.500 | 1.500 | 1,5 mil |
| 9.999 | 9.999 | **10 mil** |
| 12.500 | 12.500 | 12,5 mil |
| 1.250.000 | 1.250.000 | **1,3 mi** |

O compacto arredonda para cima. Com 9.999 moedas, a tela diria "10 mil" e a loja recusaria um item de 10.000. Isso parece defeito.

**Regra recomendada [Inferência]**
- Até 999.999: sempre inteiro com ponto (`12.500`). A economia proposta cabe quase toda aqui.
- De 1 milhão para cima: `1,2 mi` só na tela de jogo, **arredondando para baixo**. Loja, inventário e preço mostram sempre o número inteiro.
- Nunca abreviar preço, nem "faltam X moedas".
- Ganho na tela: `+240`. Vários em menos de 1 segundo viram um só, somado.
- Preços redondos: múltiplos de 50 até 5.000 e de 500 acima.

## A5. Moeda útil até o fim, sem acúmulo e sem "nada para comprar"

- Jogador guarda o que é raro, caro e decisivo. O conserto é deixar o útil barato e limitar por recarga, não por escassez. [Lida] https://gamedeveloper.com/design/avoiding-the-hoarder-trap-in-game-design

Regras propostas [Inferência]:
1. **Sempre três alvos na loja:** um que dá para comprar agora, um para daqui a pouco e um grande sonho do ato.
2. **Oferta de 130% do que se ganha no ato,** contando o opcional. Quem joga tudo escolhe; quem só segue a história ainda compra o principal.
3. **Item opcional não some.** O que não foi comprado no Ato III continua lá no VI, com o mesmo preço. Assim fica barato, e é gostoso voltar.
4. **Nada de perder moeda ao morrer.** Tira a vontade de juntar e pune quem já está com dificuldade.
5. **Ralo que se vê:** forja da espada, armadura do cavalo, reconstrução da vila. Melhor que taxa.
6. **Fragmento manda, moeda acompanha.** Se evoluir pede fragmento e moeda, quem ganhou o fragmento já deve ter a moeda. É a lição do Diablo 4.

## A6. TABELA RECOMENDADA · ganho por ato

"História" soma as lutas obrigatórias com a contagem real de inimigos de hoje. **Se as rodadas novas mudarem a quantidade de lutas, refaça a conta com `simula()`.**

| Ato | Fator | História | Com opcional (+40%) | Comum | Forte | Mini-chefe | Bispo ou final | Missão paralela |
|---|---|---|---|---|---|---|---|---|
| I | ×1 | 1.500 | 2.100 | 40 | 70 | 180 | 400 | 150 |
| II | ×2 | 3.000 | 4.200 | 80 | 130 | 500 | 1.000 | 300 |
| III | ×3,5 | 5.250 | 7.350 | 140 | 230 | 900 | 1.700 | 500 |
| IV | ×6 | 9.000 | 12.600 | 240 | 300 | 1.000 e 1.200 | 2.500 | 900 |
| V | ×10 | 15.000 | 21.000 | 400 | coliseu 1.300 e 1.900 | Sombra 4.200 | — | 1.500 |
| VI | ×16 | 24.000 | 33.600 | 650 | — | revanche 3.000 cada | GANÂNCIA 10.000 | 2.400 |
| VII | ×25 | 37.500 | 52.500 | 1.000 | — | — | Gaspar 20.000 | 3.750 |
| **Soma** | | **95.250** | **133.350** | | | | | |

Conferência das somas:
- I: 15×40 + 3×70 + 180 + 400 + resgate 120 = 1.510
- II: 3×80 + 10×130 + 500 + 1.000 = 3.040
- III: 6×140 + 7×230 + 900 + 1.700 + 2 resgates de 100 = 5.250
- IV: 3×240 + 12×300 + 1.000 + 1.200 + 2.500 = 9.020
- V: 3×400 + 3×1.300 + 3×1.900 + 4.200 = 15.000
- VI: 3×650 + 4×3.000 + 10.000 = 23.950
- VII: o ato só tem **uma** luta hoje. Gaspar paga 20.000; os outros 17.500 precisam vir de atividades novas. Se não vierem, ele paga tudo.

O valor segue **o ato do lugar**, não o do jogador. Voltar ao Ato I com a espada final paga como Ato I.

## A7. TABELA RECOMENDADA · preços

No Ato I todos os preços são os de hoje ×10, e o ganho também. O começo já equilibrado não muda.

| Ato | Itens que já existem (hoje → novo) | Soma | Espaço para coisas novas |
|---|---|---|---|
| I | Cerco 20→200 · Dívida de Sangue 30→300 · Chuva 35→350 · Ruptura em X 55→550 · Fênix 70→700 | 2.100 | ~650 |
| II | Portais 95→1.500 · Julgamento Divino 160→2.400 | 3.900 | ~1.500 |
| III | Cerco II 90→1.400 · Chuva II 120→1.800 · Asa da Noite 110→2.000 · Dragão 140→2.600 · Presa do Dragão 165→3.200 | 11.000 | ~1.000 |
| IV | Espada do Círculo 160→4.500 · Olho da Tempestade 150→5.500 | 10.000 | ~6.500 |
| V | Espada do Sol 220→12.000 | 12.000 | ~15.500 |
| VI | nenhum | 0 | **~43.500** |
| VII | nenhum | 0 | **~68.000** |

Os 15 itens somam 39.000. Quem só faz a história terá juntado 33.750 até o fim do Ato V, 87% disso (hoje são 75%).

**O que pôr no espaço vazio [Inferência]**

| Ralo novo | I | II | III | IV | V | VI | VII |
|---|---|---|---|---|---|---|---|
| Forja da espada, um degrau por ato (pede fragmento) | 200 | 450 | 800 | 1.350 | 2.250 | 3.600 | 5.600 |
| Armadura e sela do cavalo | — | 600 | — | 2.000 | 4.500 | 8.000 | 12.000 |
| Reconstruir a vila, obra visível que rende algo | 300 | — | — | 3.000 | 7.000 | 14.000 | 22.000 |
| Uma peça grande do ato (aparência com bônus, relíquia) | — | — | — | — | — | 16.000 | 25.000 |

Depois do fim: uma obra repetível, de 20.000 para cima e ×1,35 a cada vez, com bônus pequeno ou só aparência. O prêmio do verme gigante cresce a cada vitória e precisa entrar na escala nova com um limite.

## A8. Jogos salvos antigos

### O que as fontes dizem
- Pôr número de versão no salvamento, migrar em passos pequenos e na ordem, converter ao abrir e manter o original até o novo estar gravado. [Lida] https://crux.supercraft.host/blog/player-data-save-migrations-every-patch/
- Um passo por versão e recusar salvamento de versão mais nova. [Busca] https://uhiyama-lab.com/en/notes/godot/save-data-versioning-migration/
- Não achei fonte sobre **mudar a escala** de uma moeda. O que segue é [Inferência].

### Fator de conversão
Multiplicar todo mundo por 10 faria perder valor quem está adiantado: a Espada do Sol sobe 54,5×. Multiplicar todo mundo por 55 daria a loja inteira do Ato I a quem está no começo.

A regra que protege: **usar a maior razão preço novo ÷ preço antigo entre os itens que a etapa do jogador já liberou.**

| Etapa salva | Fator |
|---|---|
| 0 a 10 | ×10 |
| 11 | ×15 |
| 12 a 15 | ×16 |
| 16 | ×19 |
| 17 a 20 | ×20 |
| 21 e 22 | ×29 |
| 23 a 26 | ×37 |
| 27 em diante | ×55 |

- **Garantia:** tudo que a pessoa podia comprar antes, dentro do que já liberou, ela continua podendo comprar.
- **Limite honesto:** quem guardava moeda para item de etapa futura não tem essa garantia, mas ganhará na escala nova até lá.
- Item comprado continua comprado. Nenhum preço é cobrado de novo.

### Passos
1. Campo `economia: 2` no salvamento. Sem o campo, é antigo.
2. Guardar cópia do antigo em outra chave antes de converter.
3. Converter `coins` e gravar `economia: 2` **na mesma gravação**. Se a página fechar no meio, não converte duas vezes.
4. Prêmio de missão paralela **ainda pendente** (o jogo fechou entre concluir e pagar) guarda o valor antigo. `normalizePendingReward`, em `sidequests3d.js`, descarta o pendente se o valor não for igual ao prêmio atual. **Mudar o prêmio sem converter esse pendente faz a pessoa perder o pagamento.** Missão já paga não é afetada.
5. Aviso curto uma vez: "Suas moedas foram convertidas: 240 → 4.800. Tudo o que você podia comprar continua ao seu alcance."

### O servidor da conta [Jogo]: precisa mudar junto
Em `supabase/migrations/20261225030000_contas_e_save.sql` e `20261225180000_antitrapaca.sql`:
- `jogo.etapa` tem o teto de moedas por etapa (2.896 na última). Saldo acima do teto é **cortado**, e o jogo aceita o corte.
- `jogo.item` tem os preços antigos. Se o gasto passar do teto, o salvamento é **recusado**.
- Mais de 10× o permitido + 5.000 gera **apontamento de trapaça**. Um salvamento convertido cai nisso fácil.
- Há números fixos fora das tabelas: 2 e 70 moedas por minuto, casaco 25, folgas de 300 e 5.000, limite de 1.000.000.
- `tools/seguranca/tabelas.mjs` gera as tabelas a partir do jogo, mas tem folgas fixas (60 e 260) na escala antiga.
- `jogo.limpa` monta a lista de campos aceitos. `economia` e os pontos das magias precisam entrar nela, senão somem na nuvem.

**Ordem segura:** primeiro o servidor aceita as duas versões, depois sai o jogo novo. O servidor também converte o salvamento antigo guardado nele, com a mesma tabela de fatores. Como a ordem atual é não publicar, isto fica escrito e testado localmente, sem aplicar.

---

# PARTE B · MAGIAS QUE EVOLUEM PELO USO

## B1. O que cada jogo faz

| Jogo | Como evolui | Lição | Marca e fonte |
|---|---|---|---|
| **Skyrim** | Cada uso útil dá experiência à perícia | Dá para lançar Muffle sem parar, em qualquer lugar. Um jogador chegou ao nível 241 na abertura batendo num aliado | [Busca] https://gamesbeat.com/breaking-skyrim/ · https://gamesradar.com/skyrim-player-explains-how-levelling-exploit-broke-their-whole-game |
| | Inimigos sobem com qualquer perícia | Quem treinou furtividade achou o combate horrível por 10 anos. **Uso não pode deixar o inimigo mais forte** | [Busca] https://gamesradar.com/games/the-elder-scrolls/skyrim-player-shocked-to-find-theyve-spent-10-years-hating-the-rpgs-combat-all-because-theyve-been-accidentally-abusing-the-levelling-system-this-whole-time |
| **Final Fantasy II** | Cada magia e arma tem barra de 100. O inimigo tem posto de 1 a 7: posto alto rende mais, e magia forte contra fraco quase não rende | O peso por força do inimigo já existia. Trocar de arma deixa o personagem fraco: pune experimentar | [Lida] https://www.rpgsite.net/feature/11516-final-fantasy-ii-how-to-level-up-and-an-explanation-on-the-leveling-system |
| | | Jogadores batiam no próprio grupo e repetiam magias | [Busca] https://en.wikipedia.org/wiki/Final_Fantasy_II |
| **Secret of Mana** | Cada lançamento dá 9 menos o nível atual. Máximo 8. Sem inimigo por perto, rende metade. No topo, animação melhor | Vira treino parado ao lado da pousada. **O prêmio visual é bom; contar lançamento é ruim** | [Lida] https://www.player.one/secret-mana-magic-spell-list-level-where-grind-124100 |
| **Kingdom Hearts II** | Cada forma cresce por algo diferente: golpe, inimigo morto, orbe coletado, tipo de inimigo. O teto sobe quando outra forma é liberada | Dar uma tarefa que combine com a personalidade do poder | [Lida] https://www.khwiki.com/Drive_Form |
| **KH Birth by Sleep** | Comandos ganham pontos por inimigo e, no máximo, se fundem em outros | Evoluir pode ser virar outra coisa | [Busca] https://strategywiki.org/wiki/Kingdom_Hearts%3A_Birth_by_Sleep/Melding |
| **Nioh 2** (parecido com Souls) | Proficiência por tipo de arma. Na versão 1.05, a arma atrasada passou a ganhar mais rápido | **Correção comprovada para "só uso uma"** | [Lida] https://egmnow.com/nioh-2-update-makes-it-easier-to-gain-proficiency-nerfs-gaki/ |
| **Warframe** | Morte com arma divide metade para a arma e metade para o personagem. Nível do inimigo multiplica por 1 + 0,1425 × √nível | A raiz é suave: inimigo forte vale mais, mas o fraco não vira lixo | [Lida] https://wiki.warframe.com/w/Affinity · https://wiki.warframe.com/w/Enemy_scaling |
| | A maestria da conta vem por subir item nunca usado antes | Paga para experimentar | [Lida] mesma página |
| **Destiny 2** | Perto de 140 mortes por nível de arma. Terminar atividade também conta | Contar a atividade, não só a morte | [Busca] https://www.shacknews.com/article/129876/how-to-quickly-level-up-crafted-weapons-destiny-2 |
| | Catalisadores de 400 a 700 mortes geraram reclamação de "número absurdo" | Não copiar essa escala | [Busca] https://sportskeeda.com/mmo/news-what-even-point-destiny-2-players-question-reason-locking-catalysts-behind-absurd-number-kills |
| **Call of Duty MW** | O camuflado Damascus pede todos os desafios de todas as armas | Um redator disse que quase enlouqueceu. **Nunca exigir tudo de tudo para o prêmio final** | [Busca] https://www.gamesradar.com/grinding-to-the-damascus-camo-in-modern-warfare-is-one-of-gamings-most-arduous-tasks |
| **God of War Ragnarök** | Ataque rúnico tem 3 níveis, comprados com experiência (ex.: 3.250 e 9.000) | Poucos níveis, cada um importante. **Não é evolução por uso** | [Busca] https://www.pushsquare.com/guides/god-of-war-ragnarok-all-heavy-runic-attacks-locations-and-upgrades |
| **Hades** | Lembrança tem 3 postos: 25 salas e mais 50, só por estar equipada | Progresso sem mudar o jeito de jogar | [Busca] https://www.trueachievements.com/game/hades/walkthrough/6 |
| **Hogwarts Legacy** | Cada maestria muda o comportamento: Incendio solta anel de fogo, Confringo solta projéteis que buscam o alvo, Diffindo atravessa | Melhor modelo de **efeito** que encontrei | [Busca] https://techraptor.net/gaming/guides/hogwarts-legacy-talents-guide-upgrading-spells-and-attributes |
| **Monster Hunter** | Evolui por material do monstro e dinheiro. Não achei evolução por uso | Serve para os fragmentos, não para as magias | [Busca] https://gamingbolt.com/monster-hunter-wilds-guide-list-of-artian-weapons-and-how-to-craft-and-upgrade |

Raph Koster, que trabalhou em Ultima Online, lista os defeitos do sistema por uso: repetir o fácil sem desafio, habilidades usadas em ritmos muito diferentes e avanço tão raro que o jogador automatiza. Ele defende pagar por **resultado e dificuldade**, e tratar habilidade como ferramenta, não como fim. [Lida, em parte] https://www.raphkoster.com/?p=592

## B2. O que dá errado, e o que fazer aqui

| Problema | Correção | Aqui |
|---|---|---|
| Lançar na parede | Só conta com inimigo morto ou acerto que participou | Zero ponto por lançamento |
| Caçar inimigo fraco | Peso por força | Comum 1 · forte 2 · elite 3 · mini-chefe 8 · Bispo 20 |
| Repetir a mesma luta | Rendimento menor na repetição | Arena repetida: 25% dos pontos depois da primeira vitória |
| Só usar um poder | Atrasado ganha mais | ×2 enquanto estiver 2 níveis abaixo do seu melhor poder |
| Poder de apoio nunca mata | Crédito por participação | Quem matou: 100%. Quem acertou nos últimos 8 s: 50% |
| Poder caro sai pouco | Peso próprio | Julgamento Divino ganha ×2 |
| Poder novo chega fraco no fim | Começo adiantado | Comprado do Ato IV em diante, já nasce com 12 pontos (nível II) |
| Escolha errada para sempre | Troca livre | Trocar de caminho é grátis, fora de luta |
| Inimigo cresce junto | Separar | Nível de magia **nunca** aumenta o inimigo |

**[Inferência] O risco deste jogo é o contrário do de Skyrim.** São 87 inimigos na história e mais 26 nas estradas. Na busca rápida que fiz, não achei inimigo comum que renasça; vale confirmar. O perigo não é treinar demais: é **a magia não evoluir a tempo**. Por isso as metas são baixas.

Começar com a barra já andada ajuda a terminar. No estudo do lava-jato, 34% completaram o cartão com dois carimbos de presente, contra 19% com o cartão vazio, e o esforço era o mesmo. [Busca] https://www.coglode.com/nuggets/endowed-progress-effect. Aplicação: a compra da magia já dá 2 dos 12 pontos.

## B3. TABELA RECOMENDADA · maestria das magias

| Nível | Pontos somados | Em inimigos, mais ou menos | Quando chega usando muito | Quando chega alternando | O que muda |
|---|---|---|---|---|---|
| **I** | 0 | — | na compra | na compra | A magia de hoje, sem perder nada |
| **II · Desperta** | 12 | 12 comuns, ou 6 fortes | fim do Ato I | fim do Ato I | +10% de dano, 15% maior, um detalhe novo no efeito |
| **III · Caminho** | 45 | +16 fortes, ou um Bispo e 7 fortes | Ato II | Ato III | **Escolha entre dois caminhos** que mudam como funciona |
| **IV · Plena** | 110 | +3 Bispos, ou mistura | Ato IV | Ato VI | **Transformação:** cor, forma e som novos, +10% de dano, −15% de recarga |
| **V · Lenda** (opcional) | 250 e um feito | — | depois do fim | depois do fim | Só aparência e título. Sem força, para ninguém se sentir obrigado |

**Como cheguei aí [Jogo + Inferência].** Pelos pesos, a história soma 49 pontos no Ato I e 100, 148, 223, 254, 357 e 377 nos seguintes, acumulados. A primeira magia abre na etapa 4 e perde 10 deles. Supus que o poder preferido recebe 60% do total, e cada poder de quem alterna, 35%. **Esses 60% e 35% são chute**: meça em partida e ajuste. As estradas somam mais 46 pontos, o que dá folga.

Regras de apoio:
- Dano extra máximo pelos níveis: **+20%**. A força grande vem do comportamento novo. Os Bispos têm vida calculada, e isso não pode quebrar.
- "Cerco II", "Chuva II" e "Espada do Círculo", já vendidos na loja, **continuam valendo e somam**. São compra; a maestria é uso. Convém trocar o "II" do nome deles, para não confundir com o nível II.
- Quem já joga: cada magia comprada recebe pontos pelo ato salvo. Atos I e II, 12; Atos III e IV, 45; do V em diante, 60. Ninguém volta ao zero, e a escolha do caminho aparece logo.
- Subir de nível no meio da luta: brilho e som curtos. O cartão com a escolha espera a luta acabar, como já faz `unlock3d.js`.
- Na tela: barra fina no botão da magia e "Fênix 38/45" na loja. Nada de contador grande.

### Caminhos e transformação de cada magia (proposta)

| Magia | III · caminho A | III · caminho B | IV · transformação |
|---|---|---|---|
| Cerco das Cinco Lâminas | **Sete lâminas** no lugar de cinco | **Guarda:** cada lâmina parada bloqueia um golpe | Lâminas douradas; a última explode |
| Chuva de Estrelas | **Concentrada:** cai toda num alvo | **Ampla:** círculo 40% maior | Um cometa fecha a chuva |
| Tornado da Fênix | **Ninho:** prende 1,5 s a mais | **Brasa:** o chão queima por 5 s | A fênix fica azul e renasce uma vez |
| Ruptura em X | **Perfura** todos na linha | **Volta:** o corte retorna | O X fica aberto no ar e corta de novo |
| Portais da Perseguição | **Terceiro portal** | **Troca:** o herói atravessa até o alvo | Os portais puxam antes de explodir |
| Dragão do Julgamento | **Caçador:** faz curva e busca | **Fornalha:** deixa rastro de fogo | Dois dragões se cruzam |
| Olho da Tempestade | **Olho largo:** puxa de mais longe | **Raios:** três menores antes do grande | Ciclone negro com raio dourado |
| Julgamento Divino | **Sentença:** mais forte em alvo com pouca vida | **Clemência:** cura um pouco por inimigo atingido | O céu inteiro muda por 2 segundos |

Para celular [Inferência]: a transformação deve trocar cor, forma e tempo das peças que já existem. Dobrar partículas custa quadro por segundo.

O feito do nível V deve combinar com a magia, como no KH II. Exemplos: Ruptura acertar três inimigos numa linha; Olho juntar cinco; Portais acertar um alvo preso. Um feito por magia, sem exigir todos.

---

## 4. Ordem sugerida

1. Recalcular a tabela A6 com `simula()` depois que as lutas da história nova estiverem fechadas.
2. Preços, ganhos, conversão do salvamento e servidor **na mesma rodada**.
3. Ralos dos Atos VI e VII junto com a escala. Sem eles, a moeda sobra.
4. Pontos das magias e nível II. Depois os caminhos, uma magia por vez.
5. Medir em partida: moedas ao fim de cada ato, itens comprados e nível de cada magia.

**Sinais de ajuste [Inferência]:** terminar um ato com mais de 60% do que ganhou nele sem gastar indica preço baixo ou loja vazia. Não comprar nada no ato inteiro indica preço alto. Uma magia com mais de 70% dos pontos indica que o bônus de atraso está fraco.

---

## 5. O que não consegui abrir ou confirmar

- **Recusaram o acesso:** UESP (Skyrim), StrategyWiki (Secret of Mana, FF II, KH), Game8 (God of War 2018), Push Square, TrueAchievements (Hades), Fandom (Hades), Gematsu (Nioh 2), Sportskeeda (Destiny) e TechRaptor (Hogwarts). O que cito deles, ou no lugar deles, veio de trecho de busca ou de outra página.
- **GamesRadar, "por que você está sempre pobre em Witcher 3":** a página veio só com o título. Não usei.
- **PC Gamer, armas do Destiny 2:** veio cortada antes da parte de níveis.
- **God of War 2018:** não confirmei custo nem efeito por nível. Os números são de Ragnarök.
- **Elden Ring:** não consegui tabela confiável de runas por chefe. Uma lista que apareceu misturava as linhas, e descartei.
- **Dark Souls 2 e Monster Hunter:** não achei sistema de evolução por uso documentado. "Parecido com Souls" aqui é Nioh.
- **Secret of Mana:** duas fontes concordam que o ganho cai com o nível. O total até o nível 8 não foi confirmado.
- **Fórmula de experiência do Skyrim:** não confirmada, por isso não citada.
- **Nenhuma fonte** diz quantos níveis ou mortes são "ideais". A tabela B3 é projeto meu, apoiado nos exemplos e na contagem do jogo.
- Rodei só cálculo com as tabelas do jogo. Não abri o jogo nem rodei testes.
