# A3 — Mundo, mapa e level design

**Primeiro leia [`00-CONTRATO-ATUAL.md`](00-CONTRATO-ATUAL.md)** (regras, como testar, o que é entrega). Este arquivo só diz o foco e a fila.
O texto antigo deste agente está no histórico do Git e não vale mais.

## Foco
Lugares que fazem sentido na história, caminhos legíveis, nenhum trecho vazio sem motivo, terreno e objetos sem defeito.

## Fila (de cima para baixo; tire o item quando a PR entrar)
1. **Custo dos lugares mais pesados** (vigia do mapa, 10/12, gráfico baixo): Trono de Gelo 318 chamadas de desenho / 637 mil triângulos; Passagem do Incenso 168 / 493 mil; Clareira do Tronco 577 mil triângulos; Abrigo da Vila 136 / 459 mil. O resto do mapa fica em 35–140 chamadas. Junte malhas iguais (instancing/merge) e corte o que não se vê, sem mudar o visual. Meça antes/depois com `rinfo()` no mesmo ponto.
2. **Árvore e objeto em cima de lugar de pisar:** o Abrigo da Fronteira tinha uma árvore no centro (corrigido no Mod 416). Procure o mesmo em pontes, portas e entradas de casa com `whyBlocked`.
3. **Trechos vazios do Ato II:** só depois que o criador aprovar a história do Ato II na Bíblia. Até lá, não invente conteúdo.
