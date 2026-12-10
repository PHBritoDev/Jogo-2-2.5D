# A2 — Combate, animação e VFX

**Primeiro leia [`00-CONTRATO-ATUAL.md`](00-CONTRATO-ATUAL.md)** (regras, como testar, o que é entrega). Este arquivo só diz o foco e a fila.
O texto antigo deste agente está no histórico do Git e não vale mais.

## Foco
Sensação de luta: golpe que acerta o que parece acertar, inimigo que avisa antes de bater, chefes com padrão legível, VFX que não pesa no celular.

## Fila (de cima para baixo; tire o item quando a PR entrar)
1. **Salto do Demônio 1 (PR #468, nunca testado):** a branch da #468 deixa o salto do Demônio 1 mais alto. Teste no jogo (`squadInfo`, `combatQA`), compare com a main e porte só se ficar melhor e sem atravessar teto/parede. A própria PR pedia teste antes.
2. **Cobradores (bandidos) em grupo:** prólogo (Mod 412, 3 Cobradores) e oratório do Santo (Mod 415, 2 Cobradores). Verifique se avisam antes do golpe e se não batem os dois no mesmo quadro sem chance de defesa. Ajuste o perfil `bandit1` com teste.
3. **Custo de VFX no celular:** meça `rinfo()` durante as técnicas dos Bispos e da Ganância; o que passar muito do resto do jogo, otimize sem mudar o visual.
