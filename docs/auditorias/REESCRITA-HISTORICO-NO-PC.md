# Reescrita do histórico no PC do criador (instruções para o Claude Code local)

Briefing temporário: remover do `main` depois de executado (ver `AGENTS.md`).
Contexto: `LIMPEZA-NOTURNA-2026-12-02.md`. Os 1069 + 126 arquivos já saíram da árvore atual (Mods 383/384);
falta tirá-los do **histórico**. Nada no jogo depende deles (conferido em 03/12/2026: sem referências no runtime,
release local verificado 6/6).

## Regras
- Trabalhar só em `C:\Jogos`. Usar Git Bash (Git for Windows) e `git-filter-repo` (`pip install git-filter-repo`).
- **Nunca** reescrever o backup. **Nunca** usar `git push --mirror` (apagaria branches remotos e falha em `refs/pull`).
- Não apagar branches/repositórios, não mudar visibilidade, não publicar.
- Parar e perguntar ao criador antes do passo 6 (force push). Se qualquer verificação falhar, parar e explicar.
- Não mexer no repositório público `Jogo-2-2.5D-Backup` (está desatualizado; não serve de backup).

## Passos
1. Backup completo:
   `git clone --mirror https://github.com/PHBritoDev/Jogo-2-2.5D.git backup.git` e `git -C backup.git fsck --full`.
2. Teste de restauração: `git clone backup.git restaurado`; conferir que `git -C restaurado branch -r | wc -l`
   bate com `git ls-remote --heads https://github.com/PHBritoDev/Jogo-2-2.5D | wc -l` e que a `main` abre.
   Pedir ao criador para copiar `backup.git` para HD externo/nuvem pessoal.
3. Anotar antes: `git -C backup.git rev-parse main^{tree}` e `git -C backup.git count-objects -vH`.
4. Cópia de trabalho: `git clone --mirror backup.git limpo.git`. Juntar as listas:
   `cat restaurado/docs/auditorias/limpeza-noturna-2026-12-02/{midias-removidas,arquivos-sem-uso-mod384}.txt > lista.txt`
   e rodar `git -C limpo.git filter-repo --paths-from-file ../lista.txt --invert-paths --force`.
5. Verificar: `git -C limpo.git rev-parse main^{tree}` **igual** ao do passo 3 (a árvore atual não muda);
   `git -C limpo.git fsck --full`; tamanho novo com `count-objects -vH`; mesma quantidade de branches.
   Mostrar ao criador: tamanho antes/depois e branches com árvore alterada.
6. **Só com "pode enviar" do criador**: `git -C limpo.git remote add origin https://github.com/PHBritoDev/Jogo-2-2.5D.git`
   e `git -C limpo.git push --force origin 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*'`.
   Se a `main` tiver proteção contra force push, parar e explicar ao criador.
7. Depois: avisar que agentes/sessões com clones antigos precisam reclonar. O GitHub mantém `refs/pull/*`
   (só leitura), então o tamanho no site pode só cair após o criador pedir GC ao suporte do GitHub.
   Guardar `backup.git` por pelo menos alguns meses.
