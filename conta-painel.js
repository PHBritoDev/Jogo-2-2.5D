/** Mod 474 — a tela da conta: entrar, criar, recuperar senha, save na nuvem. Todo texto entra como texto, nunca como HTML. */
import { criaConta, criaSincronia, senhaBoa, limpaLocal, PROGRESSO_KEY, LIMPA_KEY } from './conta-nuvem.js';
import { levelFromXp } from './progression3d.js';

const CSS = `
#conta-painel{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:radial-gradient(ellipse at 50% 40%,#1a0c0ce0,#040204f2 75%);color:#e9d6b2;font-family:"Cinzel Menu",Georgia,serif;overflow:auto;touch-action:pan-y}
#conta-painel[hidden]{display:none}
#conta-painel .cp{position:relative;box-sizing:border-box;width:min(430px,100%);max-height:100%;overflow:auto;padding:24px 26px 20px;border:1px solid #a9895270;background:linear-gradient(180deg,#171015f5,#0b080cf5);box-shadow:0 24px 70px #000c,inset 0 0 0 4px #0a0709,inset 0 0 0 5px #a9895233}
#conta-painel h2{margin:0 36px 4px 0;font-size:22px;font-weight:500;letter-spacing:.04em;color:#f4e3c0}
#conta-painel p{margin:0 0 14px;font:15px/1.5 Georgia,serif;color:#cdb795}
#conta-painel label{display:block;margin:0 0 12px;font-size:13px;color:#d8c39c}
#conta-painel input{box-sizing:border-box;width:100%;height:46px;margin-top:5px;padding:0 12px;border:1px solid #a9895266;border-radius:2px;background:#070508;color:#fff3d8;font:16px system-ui,sans-serif}
#conta-painel input:focus-visible,#conta-painel button:focus-visible{outline:2px solid #f0c66f;outline-offset:2px}
#conta-painel button{position:static;width:100%;height:auto;margin:0;min-height:46px;padding:0 14px;border:1px solid #a9895266;border-radius:2px;background:#140e12;color:#ead7b0;font:500 14px "Cinzel Menu",Georgia,serif;cursor:pointer}
#conta-painel button.forte{border-color:#d1412199;background:linear-gradient(180deg,#8d1a10,#5b0f0a);color:#fff0d6}
#conta-painel button:disabled{opacity:.5;cursor:default}
#conta-painel button.fio{width:auto;min-height:44px;border:0;background:none;color:#c9ae80;text-decoration:underline;text-underline-offset:3px;padding:0 6px}
#conta-painel .fecha{position:absolute;right:8px;top:8px;width:44px;height:44px;min-height:44px;padding:0;border:0;background:none;font-size:24px}
#conta-painel .linha{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}
#conta-painel .aviso{min-height:22px;margin:12px 0 0;font-size:14px;color:#f0c66f}#conta-painel .aviso.ruim{color:#ff9a84}
#conta-painel .id{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px;padding:0 0 0 14px;border:1px solid #a9895240;background:#07050899;font:16px/1 Georgia,serif;font-variant-numeric:tabular-nums;letter-spacing:.03em;color:#f4e3c0}#conta-painel .id button{width:auto;border:0;background:none;color:#e4be78;font-size:13px}
#conta-painel .saves{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#conta-painel .saves button{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:14px;height:auto;text-align:left}
#conta-painel .saves b{font-weight:500;color:#fff0d6}#conta-painel .saves span{font:14px/1.35 Georgia,serif;color:#cdb795}
@media (max-height:460px){#conta-painel .cp{width:min(620px,100%);padding:16px 22px 12px}#conta-painel p{margin-bottom:8px}#conta-painel .campos{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
`;
const e = (tag, props = {}, ...filhos) => { const n = Object.assign(document.createElement(tag), props); n.append(...filhos); return n; };

export function criaPainelConta({ conta = criaConta(), corrige, pausa = () => {}, ativo = true, recarrega = () => location.reload(), urlJogo = null } = {}) {
  // quem saiu da conta não deixa o jogo dela para o próximo (antes de a tela inicial olhar o save)
  try { if (localStorage.getItem(LIMPA_KEY)) { limpaLocal(localStorage); localStorage.removeItem(LIMPA_KEY); } } catch (_) {}
  let raiz = null, caixa = null, estado = '', nuvem = conta.logado ? 'Conectado' : '', ouvintes = new Set();
  const volta = urlJogo || new URL('./', location.href).href;
  const muda = t => { nuvem = t; for (const f of ouvintes) f(rotulo()); };
  const rotulo = () => (conta.logado ? 'CONTA' : 'ENTRAR');
  function monta() {
    if (raiz) return; document.head.append(e('style', { textContent: CSS }));
    caixa = e('div', { className: 'cp' }); raiz = e('section', { id: 'conta-painel', hidden: true }, caixa); raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'Sua conta');
    // o jogo escuta teclado e toque no documento inteiro: aqui dentro nada disso pode chegar nele
    for (const t of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'wheel', 'click']) raiz.addEventListener(t, ev => { ev.stopPropagation(); if (t === 'keydown' && ev.key === 'Escape' && estado !== 'escolha') fecha(); });
    document.body.append(raiz);
  }
  function fecha() { if (raiz) raiz.hidden = true; estado = ''; }
  function tela(nome, titulo, texto, ...corpo) {
    monta(); estado = nome; const x = e('button', { type: 'button', className: 'fecha', textContent: '×', onclick: fecha }); x.setAttribute('aria-label', 'Fechar');
    caixa.replaceChildren(e('h2', { textContent: titulo }), e('p', { textContent: texto }), ...corpo, ...(nome === 'escolha' ? [] : [x])); raiz.hidden = false; caixa.scrollTop = 0; caixa.querySelector('input,button.forte')?.focus({ preventScroll: true });
  }
  const campo = (nome, tipo, auto) => { const i = e('input', { type: tipo, autocomplete: auto, required: true, maxLength: tipo === 'email' ? 254 : 72, spellcheck: false }); i.setAttribute('autocapitalize', 'none'); return [e('label', {}, nome, i), i]; };
  const aviso = () => { const p = e('p', { className: 'aviso' }); p.setAttribute('role', 'status'); p.diz = (t, ruim) => { p.textContent = t; p.classList.toggle('ruim', !!ruim); }; return p; };
  const ocupa = (f, ...bs) => async () => { bs.forEach(b => b.disabled = true); try { await f(); } finally { bs.forEach(b => b.disabled = false); } };
  function entrar() {
    let mesmaCasa = true; try { mesmaCasa = top.location.origin === location.origin; } catch (_) { mesmaCasa = false; }
    if (!mesmaCasa) return tela('aviso', 'Abra o site do jogo', 'Por segurança, a conta só abre no site oficial.');
    const [le, email] = campo('E-mail', 'email', 'username'), [ls, senha] = campo('Senha', 'password', 'current-password'), av = aviso();
    const ok = e('button', { type: 'submit', className: 'forte', textContent: 'Entrar' }), novo = e('button', { type: 'button', textContent: 'Criar conta' }), esq = e('button', { type: 'button', className: 'fio', textContent: 'Esqueci a senha' });
    const vale = () => { if (!email.checkValidity()) { av.diz('Confira o e-mail digitado.', true); email.focus(); return false; } return true; };
    const form = e('form', { noValidate: true }, e('div', { className: 'campos' }, le, ls), e('div', { className: 'linha' }, ok, novo), esq, av);
    form.onsubmit = ev => { ev.preventDefault(); if (vale()) ocupa(async () => { av.diz('Entrando…'); const r = await conta.entra(email.value, senha.value); if (!r.ok) return av.diz(r.erro, true); senha.value = ''; muda('Conectado'); await depois(); }, ok, novo)(); };
    novo.onclick = () => { if (!vale()) return; if (!senhaBoa(senha.value)) return av.diz('Escolha uma senha com 10 caracteres ou mais, com letras e números.', true); ocupa(async () => { av.diz('Criando…'); const r = await conta.cria(email.value, senha.value, volta); if (!r.ok) return av.diz(r.erro, true); senha.value = ''; if (r.confirmar) return av.diz('Enviamos um link ao seu e-mail. Abra o link e depois toque em Entrar.'); await depois(); }, ok, novo)(); };
    esq.onclick = () => { if (vale()) ocupa(async () => { const r = await conta.esqueci(email.value, volta); av.diz(r.ok ? 'Se este e-mail tiver conta, o link para trocar a senha chega em instantes.' : r.erro, !r.ok); }, esq)(); };
    tela('entrar', 'Sua conta', 'Guarde seu progresso na nuvem e continue em qualquer aparelho. Sem conta, o jogo salva só aqui.', form);
  }
  function dentro(msg) {
    const av = aviso(); av.diz(msg || nuvem); const salva = e('button', { type: 'button', className: 'forte', textContent: 'Salvar agora' }), troca = e('button', { type: 'button', textContent: 'Trocar de conta' }), sair = e('button', { type: 'button', className: 'fio', textContent: 'Sair da conta' }), apaga = e('button', { type: 'button', className: 'fio', textContent: 'Apagar minha conta' });
    salva.onclick = ocupa(async () => { const r = await sinc.grava({ ja: true }); if (r === 'igual') av.diz('Já está tudo salvo.'); else if (r === 'salvo') av.diz('Progresso salvo na nuvem.'); else av.diz(nuvem, true); }, salva);
    troca.onclick = () => despedida(); sair.onclick = () => despedida(true);
    let certeza = false; apaga.onclick = ocupa(async () => { if (!certeza) { certeza = true; apaga.textContent = 'Toque de novo para apagar para sempre'; return av.diz('A conta e o progresso na nuvem serão apagados. Não dá para desfazer.', true); } const r = await conta.apaga(); if (!r.ok) return av.diz(r.erro, true); muda(''); entrar(); }, apaga);
    const num = e('div', { className: 'id' }); const poeId = () => { if (!conta.numero) return num.replaceChildren('ID do jogador aparece com internet'); const c = e('button', { type: 'button', textContent: 'Copiar' }); c.onclick = async () => { try { await navigator.clipboard.writeText(conta.numero); c.textContent = 'Copiado'; } catch (_) { c.textContent = conta.numero; } }; num.replaceChildren('ID ' + conta.numero.replace(/(\d{3})(?=\d)/g, '$1 '), c); }; poeId(); if (!conta.numero) conta.quem().then(poeId).catch(() => {});
    tela('dentro', 'Sua conta', conta.email, num, e('div', { className: 'linha' }, salva, troca), sair, apaga, av);
  }
  /** Sair ou trocar: grava na nuvem, tira o progresso deste aparelho e volta à tela inicial. Sem gravar, avisa antes. */
  function despedida(so = false) {
    const av = aviso(), vai = e('button', { type: 'button', className: 'forte', textContent: 'Sair desta conta' }), fica = e('button', { type: 'button', textContent: 'Continuar nela' }); let forca = false; fica.onclick = () => (api.naTela ? fecha() : dentro());
    vai.onclick = ocupa(async () => { if (!forca) { av.diz('Salvando antes de sair…'); const r = await sinc.grava({ ja: true }); if (!['igual', 'salvo'].includes(r) && localStorage.getItem(PROGRESSO_KEY)) { forca = true; vai.textContent = 'Sair mesmo assim'; return av.diz('Não deu para salvar agora. Se sair, o que você jogou depois do último salvamento se perde.', true); } }
      try { localStorage.setItem(LIMPA_KEY, '1'); } catch (_) {} await conta.sai(); muda(''); fecha(); location.reload(); }, vai, fica);
    tela('sair', so ? 'Sair da conta' : 'Trocar de conta', 'Seu progresso fica guardado em ' + conta.email + '. Este aparelho volta à tela inicial' + (so ? '.' : ', e você escolhe a outra conta.'), e('div', { className: 'linha' }, vai, fica), av);
  }
  function novaSenha() {
    const [l, s] = campo('Senha nova', 'password', 'new-password'), av = aviso(), ok = e('button', { type: 'submit', className: 'forte', textContent: 'Trocar senha' }), f = e('form', {}, l, ok, av);
    f.onsubmit = ev => { ev.preventDefault(); ocupa(async () => { const r = await conta.trocaSenha(s.value); if (!r.ok) return av.diz(r.erro, true); s.value = ''; dentro('Senha trocada.'); }, ok)(); };
    tela('senha', 'Escolha a senha nova', 'Conta: ' + conta.email + '. Use 10 caracteres ou mais, com letras e números.', f);
  }
  const resumo = d => ['Nível ' + levelFromXp(d.xp), 'Etapa ' + (Number(d.questStep) || 0) + ' de 35', (Number(d.coins) || 0) + ' moedas'];
  const pergunta = ({ nuvem: n, aqui }) => new Promise(res => {
    pausa();
    const op = (t, d, v, forte) => { const b = e('button', { type: 'button', className: forte ? 'forte' : '' }, e('b', { textContent: t }), ...resumo(d).map(x => e('span', { textContent: x }))); b.onclick = () => { fecha(); res(v); }; return b; };
    const nuvemNaFrente = (Number(n.questStep) || 0) >= (Number(aqui.questStep) || 0);
    tela('escolha', 'Qual jogo continuar?', 'O progresso deste aparelho é diferente do que está na sua conta. O outro será substituído.', e('div', { className: 'saves' }, op('Da sua conta', n, 'nuvem', nuvemNaFrente), op('Deste aparelho', aqui, 'aqui', !nuvemNaFrente)));
  });
  const sinc = criaSincronia({ conta, pergunta, corrige, recarrega, avisa: (t, erro) => muda(t === 'salvo' ? 'Salvo na nuvem às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : erro || '') });
  async function depois() { const r = ativo ? await sinc.abre() : 'fora'; conta.quem().then(() => muda(nuvem)).catch(() => {}); if (estado !== 'escolha' && r !== 'nuvem') { if (api.naTela) { fecha(); muda('Conectado'); } else dentro(r === 'salvo' ? 'Progresso salvo na nuvem.' : undefined); } }
  const api = {
    conta, sinc, rotulo, volta, naTela: false, troca() { conta.logado ? despedida() : entrar(); },
    /** Parte "Conta" dentro das configurações do jogo. */
    poeNosAjustes(casa) {
      if (!casa || casa.querySelector('#ajustes-conta')) return; const cx = e('div', { id: 'ajustes-conta' }), bt = (t, f, c = '') => { const b = e('button', { type: 'button', textContent: t, className: c }); b.onclick = ev => { ev.stopPropagation(); f(); }; return b; };
      const pinta = () => { const id = conta.numero.replace(/(\d{3})(?=\d)/g, '$1 '); cx.replaceChildren(e('h2', { textContent: 'Conta' }), ...(conta.logado ? [e('p', { textContent: conta.email }), ...(id ? [e('p', { textContent: 'ID ' + id })] : []), bt('Sua conta', () => api.abre()), bt('Trocar de conta', () => despedida()), bt('Sair da conta', () => despedida(true))] : [e('p', { textContent: 'Você joga sem conta. O progresso fica só neste aparelho.' }), bt('Entrar ou criar conta', () => api.abre())])); };
      casa.insertBefore(cx, casa.querySelector('.panel-close')); api.aoMudar(pinta);
    }, abre() { conta.logado ? dentro() : entrar(); }, aberto: () => !!raiz && !raiz.hidden, aoMudar(f) { ouvintes.add(f); f(rotulo()); },
    /** Começo do jogo: link do e-mail, comparação com a nuvem e gravação periódica. */
    async inicia(hash) {
      const h = new URLSearchParams(String(hash || '').replace(/^#/, '')), codigo = h.get('conta_code'); let link = null, falha = '';
      if (codigo) { const r = await conta.volta(codigo); if (r.ok) link = 'social'; else falha = r.erro; } else if (h.has('conta_erro')) falha = 'A entrada foi cancelada. Você pode tentar de novo.'; else if (hash) link = await conta.doLink(hash);
      if (link && link !== 'confirmado') { muda('Conectado'); conta.quem().then(() => muda(nuvem)).catch(() => {}); }
      if (falha) tela('aviso', 'Não deu para entrar', falha, e('button', { type: 'button', className: 'forte', textContent: 'Voltar', onclick: fecha })); if (link === 'confirmado') tela('aviso', 'E-mail confirmado', 'Agora entre com seu e-mail e sua senha.', e('button', { type: 'button', className: 'forte', textContent: 'Entrar', onclick: entrar }));
      if (link === 'senha') novaSenha(); else if (/error_code=/.test(hash || '')) tela('aviso', 'Este link venceu', 'Entre com seu e-mail e senha ou peça um link novo.', e('button', { type: 'button', className: 'forte', textContent: 'Entrar', onclick: entrar }));
      if (!ativo) return link;
      const r = await sinc.abre(); if (link === 'entrou' && estado !== 'escolha' && r !== 'nuvem' && !api.naTela) dentro('Conta confirmada.'); muda(nuvem);
      let etapa = null; setInterval(() => { let q = null; try { q = JSON.parse(localStorage.getItem(PROGRESSO_KEY) || '{}').questStep; } catch (_) {} const virou = etapa !== null && q !== etapa; etapa = q; sinc.grava({ ja: virou }); }, 15000);
      addEventListener('pagehide', () => sinc.grava({ solto: true, ja: true })); document.addEventListener('visibilitychange', () => { if (document.hidden) sinc.grava({ solto: true, ja: true }); });
      return link;
    }
  };
  return api;
}
