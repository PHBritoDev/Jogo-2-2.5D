# Abertura de ato, ataque aos mineiros e horda (Mod 526)

**Fontes**
- Dissolver com ruído, borda acesa e partículas saindo da borda: https://tympanus.net/codrops/2025/02/17/implementing-a-dissolve-effect-with-shaders-and-particles-in-three-js/ e https://godotshaders.com/shader/2d-dissolve-with-burn-edge/
- Cartela de capítulo: não achei material técnico específico de Genshin ou God of War; ficou só a hierarquia que os dois usam (número pequeno, nome enorme, uma linha de apoio).

**O que entrou**
- Uma cartela de tela cheia por ato (`abertura-ato.js`): retrato do inimigo do ato, cor própria, uma frase do herói e os sete atos em sequência. A mesma lâmina de luz abre a arte e corta a tela para devolver o jogo. A do Ato I nunca aparecia; III e VII não tinham.
- O ataque da trilha usa o golpe real do Demônio 2 (Colapso): primeiro a pessoa sobe e se desfaz à vista, só depois vem a coluna. Coluna antes escondia tudo.
- A horda avança, golpeia e é empurrada; a luz acende no ponto do golpe. O muro tem teto de brilho baixo porque o jogador olha através dele.

**Lições**
- Efeito de cena (`storyFx`) só chama `finish` no fim da cena; quem termina antes precisa se limpar sozinho.
- Quem fala na cena precisa estar nela: o Téo falava sem estar na trilha.
