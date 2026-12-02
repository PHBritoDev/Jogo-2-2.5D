# Limpeza noturna — 02/12/2026 (Mod 383)

## PRs
- **Integrados** (CI verde, 0 commits atrás da main, arquivos disjuntos, `node --test` combinado: 1573 ok / 11 falhas pré-existentes):
  #709 A3 trepadeiras do sub-bosque, #728 A7 luz solar na grama, #726 A2 passagem segura.
- **Não integrados (branch/PR preservados)**: #727 A4 (CI com falha), #714 A1 (3 falhas + 1 cancelado),
  #691 A5 (2 falhas; proposta marcada como não canônica), #665 Codex Ato III e #515 (plano/documento),
  antigos de out–nov (#468, #466/#465/#464/#463 variantes superadas da tocha, #459, #452 QA temporário, #436, #422,
  #420, #417, #411, #403, #400, #392, #295, #216, #118, #115, #37, #10): desatualizados ou superados, sem validação atual.

## Mídias removidas
- 1069 imagens/vídeos de QA/evidência (274,8 MB) em `docs/` (exceto `docs/roteiro/`), `assets/ui/qa/` e
  `tools/visual-lab/`. Lista completa: `limpeza-noturna-2026-12-02/midias-removidas.txt`.
- Critérios: nenhum arquivo de runtime (js/html/css/json do jogo) referencia esses nomes; os scripts de QA que os citam
  apenas os **gravam** (saídas, recriadas ao rodar); testes leem somente JSON, mantidos. Todos os arquivos não-mídia
  (JSON, MD, HTML, scripts) foram preservados para que as ferramentas continuem gravando nas mesmas pastas.
- Página antiga de galeria `docs/visual-lab/evidencias/agente-cenas-20261115/index.html` fica sem as imagens.
- Recuperar qualquer arquivo: `git checkout 31f54f1 -- <caminho>` (o histórico continua com tudo).
- `.gitignore`: novas mídias nessas pastas ficam fora do Git; evidência vai como artefato do Actions (`git add -f`
  só para exceção revisada).

## Reescrita do histórico — NÃO executada (pendente)
O `.git` continua com ~1,2 GB porque as mídias permanecem no histórico. A missão exige backup independente
**validado e com restauração testada** antes de qualquer reescrita/force push; o ambiente da nuvem é efêmero e não há
destino durável fora do repositório autorizado. Pela regra "se não conseguir criar e validar o backup, NÃO execute a
reescrita", nada foi reescrito. Para fazer depois, com backup local do criador:
1. `git clone --mirror https://github.com/PHBritoDev/Jogo-2-2.5D.git backup.git` e conferir `git -C backup.git fsck`.
2. Restaurar o backup num diretório novo e conferir branches/tags.
3. `git filter-repo --paths-from-file docs/auditorias/limpeza-noturna-2026-12-02/midias-removidas.txt --invert-paths`
   numa cópia mirror; comparar a árvore da main (sem diferença fora das mídias); avisar os agentes com branches abertos
   (eles precisam reclonar ou rebasear) e só então `git push --mirror --force`.

## Mod 384 — arquivos do jogo sem uso (segunda passada)
- 126 arquivos (~97 MB) sem nenhuma referência no runtime (js/html/css/json servidos, incluindo caminhos montados
  dinamicamente como `-lod1.glb` e retratos `-ui.webp`): GLBs substituídos (Ganancia3.glb → `Ganancia3-lod.glb`,
  AnjoGuia.glb → `AnjoGuiador-otimizado.glb`, GananciaAsas1 → `GananciaAsas2`, Protagonista-corrida/ritos-231 → 235/232,
  NpcEspecial, loja_mansao, GananciaChifres, Espada1, EspadaBispo4, MoradoresPose, bíblias), PNGs-fonte de textura já
  embutidas nos GLBs, retratos Ganancia2/3-ui e as tomadas brutas/protótipos de áudio de `docs/audio/*-378/`.
- Mantidos por teste ou fonte: `Moradores-216.glb`, `Protagonista-corrida-216.glb` (testes do Ato I), fontes Cinzel,
  texturas Poly Haven (referenciadas pelos `.gltf` do menu), roteiro PDF e `docs/roteiro/`.
- Guarda GLB: entradas removidas ganharam `removedBy` (mecanismo existente do `ci-verify.py`).
- Lista: `limpeza-noturna-2026-12-02/arquivos-sem-uso-mod384.txt`.
