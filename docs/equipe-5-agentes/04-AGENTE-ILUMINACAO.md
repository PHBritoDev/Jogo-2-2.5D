# A4 — Luz, sombra, céu e atmosfera

**Primeiro leia [`00-CONTRATO-ATUAL.md`](00-CONTRATO-ATUAL.md)** (regras, como testar, o que é entrega). Este arquivo só diz o foco e a fila.
O texto antigo deste agente está no histórico do Git e não vale mais.

## Foco
Clima de cada ato (Bíblia, seção 4) sem pesar no celular: noite legível, dia com contraste, água e céu bonitos e baratos.

## Fila (de cima para baixo; tire o item quando a PR entrar)
1. **Noite da mata no Ato I (passos 2 e 3):** com `act1(2,0)` e `act1(3,0)` a noite é mantida ao recarregar (Mod 414). Veja se o caminho e os inimigos são legíveis sem lanterna falsa; ajuste com teste.
2. **Sombras nos lugares pesados:** no Trono de Gelo e na Passagem do Incenso, meça quanto custa a sombra (`renderStats`) e reduza sem perder a leitura.
3. **Água e aurora:** o A/B da água (`a4-eldoria-water-profile-ab.yml`) teve as margens ajustadas no Mod 414. Se voltar a falhar, ache a causa no shader, não aumente a margem.
