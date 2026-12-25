# Conta, save na nuvem e proteção contra trapaça (Mod 474)

**Regra que manda:** o navegador do jogador é território dele. Nada que roda lá é prova de nada. Por isso o jogo só *pede*, e o servidor decide.

## As camadas
1. **Nada público por padrão.** O Supabase novo libera tabela e função para todo mundo; as migrações desligam isso.
2. **Tabelas escondidas.** Ficam no esquema `jogo`, fora da API, com RLS ligada e nenhuma política: ninguém lê nem grava direto.
3. **Cinco funções e só.** `carregar_save`, `salvar_save`, `recomecar_save`, `minha_conta`, `apagar_minha_conta`, só para quem entrou na conta, sempre sobre a própria conta.
4. **Regras do jogo no servidor.** Etapa não volta nem corre mais que um jogador perfeito; item exige etapa, nível e preço; conquista e Bispo exigem o feito; moedas e XP têm teto por etapa e por tempo contado no relógio do servidor (o que passa é cortado). Campo desconhecido é jogado fora.
5. **Freio.** 12 gravações por minuto e 300 por hora por conta; 240 pedidos a cada 5 minutos por endereço. Endereço forjado é ignorado.
6. **Recusas registradas** em `jogo.recusa` e cinco saves antigos guardados em `jogo.save_antigo`.
7. **Página travada (CSP).** Só rodam os scripts com a marca certa; a conta não abre dentro de site alheio.
8. **ADM só com conta.** `?adm=1`, `?debug3d=1` e todos os parâmetros de teste somem da barra no site público para quem não é administrador. O papel mora no servidor.

## O que continua possível
- Mudar o próprio jogo no próprio aparelho, sem conta ou sem salvar. Todo jogo de navegador tem isso; o resultado não entra na conta se não for plausível.
- Quem cria a conta já com progresso local (importação) entra com moedas e XP cortados no teto e fica marcado com `importado`. Um ranking futuro deve ignorar esses saves.
- Um robô que imite um jogador honesto no ritmo certo.

## Ao mudar regra do jogo
Preço, nível, etapa ou prêmio novos: o teste `tests/seguranca-mod474.test.mjs` acusa. Faça uma **migração nova** com os valores de `node tools/seguranca/tabelas.mjs`; nunca edite migração já aplicada.
Mudou `<script>` embutido em `index.html` ou `mundo-3d-prototype.html`: `node tools/seguranca/csp.mjs`.

## Como atacar de novo
- `node tools/seguranca/ataque-local.mjs`: 79 tentativas num Postgres local, incluindo a jornada honesta inteira.
- `node tools/seguranca/ataque-remoto.mjs`: bate na API de verdade só com a chave pública.
- `node tools/seguranca/navegador.cjs <porta> <pasta>`: conta no jogo, no navegador.

## No painel do Supabase (só o dono da conta)
- Authentication → URL Configuration: Site URL e Redirect URL `https://phbritodev.github.io/Jogo-2-2.5D/`.
- Authentication → Sign In / Providers → Email: senha mínima 10, com letras e números; confirmação de e-mail ligada.
- Authentication → Attack Protection: CAPTCHA (Turnstile) antes de divulgar o jogo. Precisa de ajuste no código junto.
- Verificação em duas etapas na conta do Supabase e na do GitHub.
- A chave secreta (`sb_secret_…`) nunca entra no projeto, no chat ou em print.

## Entrada social, ID e troca de conta (Mod 475)

- Google, Facebook e Discord usam PKCE: o código que volta no endereço só vale com o segredo guardado neste aparelho, uma vez, por 15 minutos.
- O botão de cada um só aparece quando ele está ligado no painel do Supabase. Para ligar: criar o aplicativo no provedor com o retorno
  `https://gmrejeyrvxtgwolbdbkb.supabase.co/auth/v1/callback` e colar o ID e o segredo no painel. O Facebook também pede endereço de política de privacidade.
- O ID (9 números) é sorteado pelo servidor e não muda. Não dá acesso a nada.
- Link de e-mail pedido em outro aparelho confirma o cadastro, mas não abre a conta aqui.
- Sair ou trocar guarda o progresso na nuvem e tira do aparelho o progresso daquela conta.
- A página proíbe `eval` e `<script>` injetado. Teste que precise disso roda a conta do lado de fora, nunca afrouxa a trava.

## Antitrapaça e suspensão (Mod 476)

A trapaça continua recusada pelas regras do save. A suspensão é um castigo por cima, por isso pode ser exigente com a prova.

- **Escada:** 1, 7, 30, 90, 180 e 365 dias. Um ano limpo volta ao começo. Nunca é para sempre e nunca apaga o progresso.
- **Prova** (suspende na hora): chamar `dar_moedas` ou `virar_adm`, funções isca que o jogo nunca chama.
- **Indício** (valores, item, compras, bispo, campo): só exagero grande. Suspende com 3 tipos diferentes, com 10 minutos ou mais entre o primeiro e o último, em até 7 dias.
- **Nunca conta:** save atrasado, outro aparelho, avanço rápido, vitórias demais, conquista sem estatística, item que o servidor não conhece, primeiro envio da conta, falta de rede. O mesmo save repetido vale um.
- **Disjuntor:** 3 contas ou mais (e mais de 5% das ativas) na mesma regra em um dia: a regra desliga e as suspensões dela nos últimos 7 dias caem. Religar depois de corrigir o defeito: `update jogo.regra set ativa = true, desligada_em = null where motivo = '…'` e, junto, `delete from jogo.indicio where motivo = '…'`, para o defeito antigo não contar.
- **Desligar tudo numa emergência:** `update jogo.regra set ativa = false`.
- **Perdoar:** no jogo, com a conta do criador, Conta > Suspensões. A perdoada não conta para a próxima.
- **Limite:** a suspensão fecha a conta, não o aparelho. A pessoa ainda joga sem conta, e quem apaga a conta perde tudo e começa outra.

Ao criar item, preço ou etapa: rode `ataque-local.mjs`, que joga a jornada honesta inteira e exige zero indícios.
