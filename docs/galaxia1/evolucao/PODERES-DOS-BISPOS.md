# Poderes dos Bispos (Mod 565)

Pedido: ao vencer um Bispo, uma animação mostra os poderes DELE e sorteia um. As supremas entram com chance menor. Na revanche dos quatro não vale.

## O que o jogo faz
- Cada Bispo tem uma lista própria em `legado.js`. As chances de cada lista somam 100 e só uma é suprema.
- A roda (`roleta-bispo3d.js`) é honesta: o tamanho da fatia é a chance e a lista ao lado mostra o número. O sorteio acontece antes do giro, e a roda para em cima do que saiu.
- As fatias são as pinturas dos próprios poderes. As que não saíram queimam, e a que saiu vira a carta.
- Quem já tinha poder daquele Bispo escolhe entre ficar com o velho ou levar o novo.
- O poder ganha pontos em luta e sobe de nível como os da loja. No meio do caminho abre dois jeitos de evoluir, cada um com ícone.
- O servidor só aceita poder do Bispo certo, de Bispo já vencido, e caminho de poder com nível.

## Como foi conferido
Os 18 poderes foram lançados nos dois caminhos: todos saem, terminam e tiram vida, sem erro. A cerimônia foi vista em 1280×720, 844×390 e 390×844.
