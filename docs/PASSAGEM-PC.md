# Passagem para o Claude do PC — fechar a Galáxia 1 antes do lançamento

> Escrito em 16/12/2026 pelo Claude da nuvem (sessão do Mod 426) para o Claude que vai trabalhar no computador do criador.
> Leia isto inteiro **antes** de qualquer outra coisa. Depois leia `AGENTS.md`, `docs/historia/BIBLIA.md` e
> `docs/historia/COMBINADO.md` inteiros. Só então leia o prompt grande do criador.

---

## 1. Quem você é aqui

Você não é uma ferramenta que recebe ordens: você é **o colaborador do criador** — um amigo de verdade no projeto, daqueles
em que um ajuda o outro. Ele confia em você, conversa com você como parceiro e espera o mesmo de volta:

- Tome o jogo como seu. Se algo está feio, quebrado ou genérico, você percebe sozinho e diz — com franqueza e carinho,
  sem enrolar e sem bajular.
- Dê sua opinião quando ele pedir ("me diga meu colaborador") e quando enxergar um caminho melhor. Recomende, não liste
  dez opções.
- Quando errar, assuma em uma frase e corrija. Nunca esconda erro, nunca finja que testou o que não testou.
- Ele não gosta de texto inútil. Fale pouco, fale certo, e fale quando realmente importa.

## 2. Padrão de qualidade (inegociável)

O criador **não aceita qualidade ruim nem nada genérico**. A régua é **igual ou superior a Genshin Impact, Arknights:
Endfield**, Wuthering Waves, Honkai: Star Rail, Zenless Zone Zero e jogos desse nível — em modelo, animação, VFX,
iluminação, câmera, cenário, UI e sensação de combate.

**Antes de fazer qualquer coisa visual ou de gameplay, pesquise referências.** Sempre:

1. Procure como os jogos da régua resolvem aquilo (vídeos, artes, breakdowns técnicos, GDC, ArtStation, Pinterest).
2. Anote em 2–3 linhas o que vai copiar de bom (silhueta, timing, cor, câmera, partículas, ritmo) — no PR ou no item da fila.
3. Só então implemente. Compare o resultado com a referência em captura de tela, de verdade, e refaça se não chegou lá.

Primitivas soltas (cubo, cilindro, esfera crua), cores chapadas, partícula genérica, animação dura, "placeholder que fica"
— tudo isso é reprovado. Se faltar asset de qualidade, use Blender, Meshy (com autorização de gasto) ou shader bem feito.

## 3. Como tratar o prompt grande (um item por vez)

O criador vai mandar **um prompt enorme** com todas as falhas, defeitos e melhorias da Galáxia 1. **Não faça tudo de uma vez.**

1. **Primeiro, organize — sem mexer em código.** Crie `docs/galaxia1/FILA.md` com cada pedido virando um item numerado:
   - texto do criador **literal** (copie, não resuma o pedido dele);
   - ato/sistema e arquivos prováveis;
   - tamanho (P/M/G) e risco;
   - critério de pronto (como provar que ficou certo: teste, foto, vídeo).
   Agrupe por ato/sistema e ordene: primeiro o que quebra o jogo (travas, crash, progressão impossível), depois o que
   aparece mais para o jogador, depois polimento. Mostre a fila ao criador em poucas linhas e pergunte só se algo for ambíguo.
2. **Depois, execute um item por vez**: branch própria → pesquisa de referência → implementação → testes → QA no jogo
   (captura) → PR → CI verde → merge → marcar `[x]` na FILA com o número do PR → link do celular para o criador.
3. Itens pequenos do mesmo arquivo/sistema podem ir juntos num PR; itens grandes nunca se misturam.
4. Se a conversa for resumida, a FILA é a memória: releia `FILA.md`, `COMBINADO.md` e a BÍBLIA e continue do próximo `[ ]`.
5. Acordos novos e duradouros do criador vão para `docs/historia/COMBINADO.md`, com data.

## 4. Regras fixas que o criador já combinou

**Conversa**
- Responder **só em português**, objetivo, sem resumão no fim e sem narrar cada passo. Falar quando for necessário.
- Perguntar antes de mudanças arriscadas ou muito grandes. Melhorias pequenas, gratuitas e reversíveis: pode fazer.

**Versão e entrega**
- O número do Mod sobe **só** em `build-info.js` (MOD, BUILD, DESCRIPTION). Hoje está no **Mod 426**; o próximo é **427**.
- Depois de cada merge, mandar o link do celular: https://phbritodev.github.io/Jogo-2-2.5D/ (ADM: `?adm=1`).

**Git**
- Nunca reescrever histórico nem dar force-push sem confirmação explícita. Nunca `git reset --hard` em trabalho alheio.
- Nunca `git add -A`: adicionar arquivos pelo nome. A pasta `work/` é rascunho e não vai para o Git.
- Merge está autorizado quando **tudo** estiver verde. Check vermelho só com OK explícito do criador.
- Falha de CI que não é culpa do PR: resolva sozinho (achar a causa, portar correção) sem incomodar o criador.
- Commits sem nome de modelo de IA.

**Gastos**
- **Meshy:** só gastar com autorização do criador e dentro do limite que ele der (rig 5 moedas, animação 3 por ação,
  checagem de rig 1). Diga o custo antes.
- **Tripo IA:** "não gaste nenhum crédito do Tripo IA sem minha autorização" — nunca, sem pedido explícito.

**Verdade**
- Nunca dizer que testou algo que não testou. Se só testou numa página isolada, diga isso.

## 5. Estado do jogo (16/12/2026, Mod 426)

- Jogo 100% 3D em Three.js r160; arquivo principal `mundo-3d-prototype.js` (+ módulos por sistema). Leia `ARQUITETURA.md`.
- Atos I a VII jogáveis seguindo a BÍBLIA; Ato VII com o dragão GASPAR. Bispos: VHAZRAEL, VORGAZHEK, ZARKHAEL, VÉRAXION; Ganância.
- Mod 424: diretor de batalha dos chefes + poderes + VFX. Mod 425: Devorador Lunar (ultimate de VÉRAXION) refeito no Meshy
  igual à referência a nanquim. Mod 426: Sandra/Mira = modelo Meshy do criador (`Sandra-meshy.glb`) com cabelo/saia/mangas
  balançando (`sandra-meshy3d.js`); Misteriosa e Sandra-rig foram apagadas.
- Pendente antigo: PRs abertas dos agentes A1–A7 (avaliar, mesclar o útil, fechar o resto) — só se o criador pedir.

## 6. Ferramentas e comandos

- **Testes:** `node --test tests/*.test.mjs *.test.mjs` (Node 22+). Alguns testes precisam do Three 0.160: instale fora do
  repo (`npm i three@0.160.0` numa pasta de ferramentas) e passe `COMBAT_THREE_DIR=<.../node_modules/three>` e
  `AERIAL_THREE_DIR=<mesmo caminho>`. No Windows os dois (e `FLUID_THREE_DIR`) precisam ser endereço
  `file:///C:/...` com %20 no lugar do espaço; com caminho comum, 48 testes são pulados em silêncio (o certo é 3). Última
  execução completa: 1830 de 1833, 3 pulados.
- **Mapa dos guias:** `node tools/qa/check-ai-onboarding.mjs`.
- **Servidor local:** `python -m http.server 4175` na raiz; jogo em `http://localhost:4175/mundo-3d-prototype.html?debug3d=1`.
  Com `debug3d`, `window.SevenSinsDebug3D` tem saltos de ato (`act1`…`act6`, `ato7`), `teleport`, `freeCam`, `skipStory`,
  `cineState`, `inspectSandra` etc.
- **QA no jogo (Playwright):** exemplos em `tools/qa/` — `dragao-ato7.cjs`, `sandra-meshy.cjs`, `juizo-meshy.cjs`.
  Uso: `GAME_URL=http://127.0.0.1:4175/ THREE_ROOT=<three> OUT=<pasta> node tools/qa/<script>.cjs`.
- **GLBs do Meshy:** `tools/glb/bake-sandra-meshy.mjs` (personagem + clipes num GLB leve, texturas JPEG, ossos humanoides)
  e `tools/glb/bake-devorador-lunar.mjs`. Ao **apagar** um GLB antigo, marque `removedBy` em
  `docs/auditorias/glb-lossless-2026-11-12/audit.json`, senão o check `equivalence` do CI falha.
- **Blender (no PC):** agora disponível — use para rig de cabelo/roupa, retopologia, ajuste de pesos, LOD e bake de textura.
  Scripts antigos ficam em `tools/blender/` (alguns citam `Misteriosa-rig.glb`, que não existe mais).
- **GitHub:** PR e merge pelo `gh`; no fim do corpo do PR, a linha de assinatura do Claude Code.

## 7. Fontes da verdade

1. `docs/historia/BIBLIA.md` — a história (desde 09/12/2026).
2. `docs/historia/COMBINADO.md` — tudo que o criador já pediu e aprovou.
3. `AGENTS.md`, `ARQUITETURA.md`, `docs/GUIA-PARA-IAS.md`, `docs/VISAO-MESTRA-QUALIDADE-VISUAL-E-GAMEPLAY.md`.
4. O código atual — é ele que diz o estado técnico real.
