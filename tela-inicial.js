/**
 * Mod 475 — a tela inicial: primeira coisa que se vê ao abrir o jogo. O que a pesquisa pediu e como virou regra:
 *  - Uma ação principal só, grande e no lugar para onde o olho vai (JOGAR). O resto é pequeno.
 *  - Dá para jogar sem conta; a conta é oferecida dizendo o que se ganha com ela, e nunca trava ninguém.
 *  - Quem já tem conta vê o próprio nome e o ID, e entra com um toque. Trocar de conta fica à vista.
 *  - A tela já é o jogo: o mundo carrega por trás dela e a entrada continua na mesma escadaria.
 * Só aparecem as entradas (Google, Facebook, Discord) que o servidor diz que estão ligadas.
 */
import { PROGRESSO_KEY } from './conta-nuvem.js';
import { levelFromXp } from './progression3d.js';

export const PULA_KEY = 'setePecadosPulaTela';
const MARCAS = {
  google: "<path fill='%234285F4' d='M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-1.900 3.300-4.800 3.300-8.100z'/><path fill='%2334A853' d='M12 23c3 0 5.500-1 7.300-2.600l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z'/><path fill='%23FBBC05' d='M5.800 14.200a6.600 6.600 0 0 1 0-4.300V7H2.200a11 11 0 0 0 0 9.900z'/><path fill='%23EA4335' d='M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400z'/>",
  facebook: "<circle cx='12' cy='12' r='11' fill='%231877F2'/><path fill='%23fff' d='M15.500 15.300l.5-3.300h-3.100V9.900c0-.9.4-1.800 1.800-1.800h1.500V5.300s-1.300-.2-2.500-.2c-2.600 0-4.200 1.500-4.200 4.300V12H6.700v3.300h2.800v7.500a11 11 0 0 0 3.400 0v-7.500z'/>",
  discord: "<path fill='%23a5b0ff' d='M19.300 5.300A17 17 0 0 0 15.100 4l-.5 1.100a16 16 0 0 0-5.200 0L8.900 4a17 17 0 0 0-4.200 1.300C2 9.300 1.300 13.100 1.600 16.900A17 17 0 0 0 6.800 19.500l1.100-1.800-1.700-.8.400-.3a12 12 0 0 0 10.800 0l.4.3-1.700.8 1.100 1.800a17 17 0 0 0 5.200-2.600c.4-4.400-.7-8.200-3.100-11.600zM8.500 14.600c-1 0-1.900-.9-1.900-2.100s.8-2.100 1.900-2.100 1.900 1 1.900 2.100-.8 2.100-1.900 2.100zm7 0c-1 0-1.900-.9-1.900-2.100s.8-2.100 1.900-2.100 1.900 1 1.900 2.100-.8 2.100-1.900 2.100z'/>",
  email: "<path fill='none' stroke='%23e6cfa3' stroke-width='1.600' d='M3 6h18v12H3zM3 7l9 6.500L21 7'/>",
  tela: "<path fill='none' stroke='%23e6cfa3' stroke-width='1.700' d='M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'/>",
  copia: "<path fill='none' stroke='%23cdb795' stroke-width='1.700' d='M8 8h12v12H8zM4 16V4h12'/>"
};
export const marcaDe = n => 'data:image/svg+xml,' + `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${MARCAS[n]}</svg>`.replace(/</g, '%3C').replace(/>/g, '%3E');
const CSS = `
#tela-inicial{position:fixed;inset:0;z-index:10000;overflow:hidden;background:#07040a url("assets/ui/menu/cinematic/environment.webp") center/cover no-repeat;color:#efe0c4;font-family:"Cinzel Menu",Georgia,serif;transition:opacity .9s ease,visibility 0s linear .9s;touch-action:none;-webkit-user-select:none;user-select:none}
#tela-inicial.sai{opacity:0;visibility:hidden;pointer-events:none}
#tela-inicial canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s ease,transform .9s cubic-bezier(.2,.7,.2,1)}#tela-inicial.viva canvas{opacity:1}
#tela-inicial .ti-sombra{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#05030ab8,#05030a00 30%,#05030a00 66%,#05030ac7)}
#tela-inicial header{position:absolute;left:0;right:0;top:max(3.2vh,env(safe-area-inset-top));text-align:center;pointer-events:none;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
#tela-inicial header span{display:block;font-size:clamp(10px,2.1vh,17px);letter-spacing:.3em;margin-right:-.3em;color:#d8c39c;text-shadow:0 1px 4px #000}
#tela-inicial h1{margin:.1em 0 0;font-weight:500;font-size:clamp(25px,min(7.6vh,6.8vw),68px);line-height:1.08;letter-spacing:-.01em;color:#f0e4cd;text-shadow:0 2px 3px #000,0 0 34px #000b}
#tela-inicial h1 i{font-style:normal;font-size:1.55em;color:#c4261d;text-shadow:0 1px 0 #f7a07c,0 0 26px #ff3c1f66}
#tela-inicial button{position:static;width:auto;height:auto;margin:0;box-shadow:none;border-radius:2px;font-family:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
#tela-inicial button:focus-visible{outline:2px solid #fff2bf;outline-offset:3px}
#tela-inicial .ti-toque{position:absolute;left:50%;bottom:max(1.4vh,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1;min-height:52px;padding:0 34px;border:0;background:none;font-size:clamp(15px,2.7vh,22px);font-weight:500;color:#fff0d2;text-shadow:0 0 18px #ffb46a88,0 1px 5px #000;white-space:nowrap;animation:ti-pulsa 2.6s ease-in-out infinite}
#tela-inicial .ti-painel{position:absolute;right:max(5vw,env(safe-area-inset-right));top:54%;transform:translate(28px,-50%);box-sizing:border-box;width:min(360px,44vw);max-height:78vh;overflow:auto;padding:22px 24px 18px;opacity:0;visibility:hidden;border:1px solid #a9895270;background:linear-gradient(180deg,#130d13e8,#0a070be8);box-shadow:0 24px 70px #000c,inset 0 0 0 4px #0a0709b0,inset 0 0 0 5px #a9895230;transition:opacity .5s ease .12s,transform .6s cubic-bezier(.2,.7,.2,1) .12s,visibility 0s;touch-action:pan-y}
#tela-inicial.aberta .ti-painel{opacity:1;visibility:visible;transform:translate(0,-50%)}#tela-inicial.aberta .ti-toque{display:none}
#tela-inicial .ti-painel h2{margin:0 0 3px;font-size:21px;font-weight:500;color:#f6e6c5;overflow-wrap:anywhere}#tela-inicial .ti-painel p{margin:0 0 14px;font:15px/1.45 Georgia,serif;color:#cdb795}
#tela-inicial .ti-painel button{display:flex;align-items:center;justify-content:center;gap:11px;width:100%;min-height:48px;margin-top:9px;padding:0 14px;border:1px solid #a9895266;background:#130d12;font-size:15px;font-weight:500;color:#ead7b0;transition:border-color .16s,background .16s}
#tela-inicial .ti-painel button:hover{border-color:#e4be78;background:#1d1419}#tela-inicial .ti-painel button img{width:20px;height:20px;flex:none}
#tela-inicial .ti-painel .ti-jogar{position:relative;overflow:hidden;min-height:58px;border-color:#d1412199;background:#3c0c09;color:#fff0d6;font-size:20px}
#tela-inicial .ti-jogar::before{content:"";position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--p,0));background:linear-gradient(180deg,#a32114,#63100a);transition:transform .4s ease}#tela-inicial .ti-jogar span{position:relative}
#tela-inicial .ti-jogar:hover::before{filter:brightness(1.18)}
#tela-inicial .ti-painel .ti-fio{min-height:44px;margin-top:5px;border:0;background:none;color:#cdb27f;text-decoration:underline;text-underline-offset:4px;font-size:14px}#tela-inicial .ti-painel .ti-fio:hover{background:none;color:#ffe3ab}
#tela-inicial .ti-redes{display:grid;gap:0}#tela-inicial .ti-aviso{min-height:0;margin:10px 0 0!important;color:#f0c66f!important}#tela-inicial .ti-aviso:empty{display:none}#tela-inicial .ti-aviso.ruim{color:#ff9a84!important}
#tela-inicial footer{position:absolute;left:max(18px,env(safe-area-inset-left));right:max(18px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:space-between;min-height:44px;font:13px/1 Georgia,serif;color:#cdb795;text-shadow:0 1px 3px #000;pointer-events:none}
#tela-inicial footer button{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 4px;border:0;background:none;font:inherit;pointer-events:auto;font-variant-numeric:tabular-nums}#tela-inicial footer img{width:15px;height:15px}
#tela-inicial .ti-cheia{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;background:none}#tela-inicial .ti-cheia img{width:22px;height:22px;filter:drop-shadow(0 1px 3px #000)}
#tela-inicial .ti-nome{position:absolute;transform:translate(-50%,0);font-size:clamp(14px,2.4vh,20px);color:#fff0d2;text-shadow:0 0 16px #000,0 1px 4px #000;opacity:0;transition:opacity .35s;pointer-events:none}#tela-inicial .ti-nome.on{opacity:1}
@keyframes ti-pulsa{50%{opacity:.62}}
@media (max-aspect-ratio:1/1){#tela-inicial .ti-toque{bottom:max(64px,calc(env(safe-area-inset-bottom) + 56px))}#tela-inicial header{top:max(7vh,env(safe-area-inset-top))}#tela-inicial h1{font-size:min(8.4vw,52px)}#tela-inicial.aberta canvas{transform:translateY(-22vh)}
#tela-inicial .ti-painel{left:16px;right:16px;top:auto;bottom:max(58px,calc(env(safe-area-inset-bottom) + 52px));width:auto;max-height:56vh;transform:translateY(28px)}#tela-inicial.aberta .ti-painel{transform:none}}
@media (max-height:460px) and (min-aspect-ratio:1/1){#tela-inicial .ti-painel{top:50%;width:min(400px,50vw);max-height:92vh;padding:14px 18px 10px}#tela-inicial .ti-painel p{margin-bottom:6px;font-size:14px}#tela-inicial .ti-painel button{min-height:44px;margin-top:6px}#tela-inicial .ti-painel .ti-jogar{min-height:50px;font-size:18px}#tela-inicial.aberta header{transform:translateX(-24vw) scale(.82)}#tela-inicial.aberta .ti-redes.tres{grid-template-columns:repeat(3,1fr);gap:8px}#tela-inicial .ti-redes.tres button{padding:0 6px;font-size:13px;gap:7px}#tela-inicial .ti-cheia{right:auto;left:max(10px,env(safe-area-inset-left))}}
@media (prefers-reduced-motion:reduce){#tela-inicial *{animation:none!important;transition-duration:.01s!important}}
`;
const e = (tag, props = {}, ...filhos) => { const n = Object.assign(document.createElement(tag), props); n.append(...filhos.filter(x => x !== null && x !== undefined)); return n; };
export const idBonito = n => /^\d{9}$/.test(n || '') ? n.replace(/(\d{3})(?=\d)/g, '$1 ') : '';
/** O que o jogador tem neste aparelho, em uma linha. */
export function resumoDoSave(p) { const etapa = Number(p?.questStep) || 0; if (!p || !(etapa > 0 || p.playerName)) return null; const ato = etapa < 9 ? 'I' : etapa < 15 ? 'II' : etapa < 21 ? 'III' : etapa < 25 ? 'IV' : etapa < 27 ? 'V' : etapa < 31 ? 'VI' : 'VII'; return { nome: String(p.playerName || 'Herói').slice(0, 12), linha: `Ato ${ato} · nível ${levelFromXp(p.xp)}` }; }

/**
 * Abre a tela. `fluxo` = game-flow (progresso real); `painel` = conta-painel; `aoEntrar` roda no toque em JOGAR, com o mundo pronto.
 */
export function abreTelaInicial({ painel, fluxo = null, versao = '', mod = '', aoEntrar = () => {} } = {}) {
  const conta = painel.conta, loja = globalThis.localStorage, leSave = () => { try { return JSON.parse(loja.getItem(PROGRESSO_KEY) || 'null'); } catch (_) { return null; } };
  const calmo = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, leve = !!globalThis.matchMedia?.('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4;
  let cena = null, aberta = false, querEntrar = false, acabou = false, redes = [], tick = 0;
  document.head.append(e('style', { id: 'tela-inicial-css', textContent: CSS }));
  let tela = e('canvas'); const nome = e('div', { className: 'ti-nome' }), cx = e('section', { className: 'ti-painel' }), pe = e('footer'), toque = e('button', { type: 'button', className: 'ti-toque', textContent: 'Toque para começar' });
  const cheia = e('button', { type: 'button', className: 'ti-cheia' }, e('img', { src: marcaDe('tela'), alt: '' })); cheia.setAttribute('aria-label', 'Tela cheia');
  const titulo = e('h1', {}, e('i', { textContent: '7' }), ' PECADOS CAPITAIS'), raiz = e('main', { id: 'tela-inicial' }, tela, e('div', { className: 'ti-sombra' }), e('header', {}, e('span', { textContent: 'A BATALHA CONTRA OS' }), titulo), nome, toque, cx, cheia, pe);
  raiz.setAttribute('aria-label', 'Tela inicial'); document.body.append(raiz);
  // nada daqui pode chegar ao jogo que está carregando por trás
  for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'wheel', 'click']) raiz.addEventListener(t, ev => ev.stopPropagation());
  const pronto = () => !fluxo || !fluxo.active || fluxo.step !== 'boot';
  const aviso = e('p', { className: 'ti-aviso' }); aviso.setAttribute('role', 'status'); const diz = (t, ruim) => { aviso.textContent = t || ''; aviso.classList.toggle('ruim', !!ruim); };
  const jogar = e('button', { type: 'button', className: 'ti-jogar' }, e('span')); jogar.onclick = () => { querEntrar = true; atualiza(); };
  function atualiza() {
    if (acabou) return; const p = pronto() ? 1 : Math.max(.03, Math.min(.97, (Number(fluxo?.progress) || 0) / 90)); jogar.style.setProperty('--p', p); jogar.firstChild.textContent = querEntrar && p < 1 ? `Preparando o mundo · ${Math.round(p * 100)}%` : textoJogar();
    if (querEntrar && p >= 1) entra();
  }
  const textoJogar = () => conta.logado || resumoDoSave(leSave()) ? 'Continuar' : 'Jogar sem conta';
  function entra() { if (acabou) return; acabou = true; clearInterval(tick); raiz.classList.add('sai'); removeEventListener('pointermove', move); removeEventListener('deviceorientation', gira); removeEventListener('keydown', tecla, true); try { aoEntrar(); } catch (err) { console.warn('[tela inicial]', err); } setTimeout(() => { cena?.fecha(); raiz.remove(); document.getElementById('tela-inicial-css')?.remove(); }, 1000); }
  const vaiPara = p => async ev => { const b = ev.currentTarget; b.disabled = true; diz('Abrindo ' + p.nome + '…'); const u = await conta.ida(p.id, painel.volta).catch(() => null); if (!u) { b.disabled = false; return diz('Não deu certo agora. Tente de novo.', true); } (painel.navega || (x => top.location.assign(x)))(u); };
  function monta() {
    const s = resumoDoSave(leSave()), botao = (txt, f, classe = '', img) => { const b = e('button', { type: 'button', className: classe }, img ? e('img', { src: marcaDe(img), alt: '' }) : null, txt); b.onclick = f; return b; };
    if (conta.logado) cx.replaceChildren(e('h2', { textContent: s ? s.nome : 'Bem-vindo' }), e('p', { textContent: s ? s.linha : conta.email }), jogar, botao('Sua conta', () => painel.abre(), ''), botao('Trocar de conta', () => painel.troca(), 'ti-fio'), aviso);
    else { const g = e('div', { className: 'ti-redes' + (redes.length === 3 ? ' tres' : '') }, ...redes.map(p => { const b = botao((redes.length === 3 && innerHeight <= 460 ? '' : 'Entrar com ') + p.nome, null, '', p.id); b.onclick = vaiPara(p); return b; }));
      const corpo = [g, botao('Entrar com e-mail', () => painel.abre(), '', 'email')], cab = s ? [e('h2', { textContent: s.nome }), e('p', { textContent: s.linha + ', salvo só neste aparelho.' })] : [e('h2', { textContent: 'Guarde sua jornada' }), e('p', { textContent: 'Com uma conta, seu progresso vai com você para qualquer aparelho.' })];
      cx.replaceChildren(...cab, ...(s ? [jogar, ...corpo] : [...corpo, jogar]), aviso); }
    const id = idBonito(conta.numero), bId = id ? e('button', { type: 'button' }, 'ID ' + id, e('img', { src: marcaDe('copia'), alt: '' })) : e('span', { textContent: conta.logado ? '' : 'Sem conta' });
    if (id) { bId.setAttribute('aria-label', 'Copiar ID ' + id); bId.onclick = async () => { try { await navigator.clipboard.writeText(conta.numero); bId.firstChild.textContent = 'ID copiado'; setTimeout(() => { bId.firstChild.textContent = 'ID ' + id; }, 1400); } catch (_) {} }; }
    pe.replaceChildren(e('span', { textContent: mod ? 'Mod ' + mod : '' }), bId); atualiza();
  }
  function abre() { if (aberta) return; aberta = true; raiz.classList.add('aberta'); cena?.aproxima(1); monta(); setTimeout(() => cx.querySelector('button')?.focus({ preventScroll: true }), 650); const D = globalThis.DeviceOrientationEvent; if (leve && D?.requestPermission) D.requestPermission().catch(() => {}); }
  toque.onclick = abre;
  let some = 0; raiz.addEventListener('pointerdown', ev => { if (ev.target.closest('button,.ti-painel')) return; const r = tela.getBoundingClientRect(), toque3d = cena?.toca((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); Promise.resolve(toque3d).then(n => { if (n) { nome.textContent = n; nome.style.left = Math.max(70, Math.min(innerWidth - 70, ev.clientX)) + 'px'; nome.style.top = Math.max(10, ev.clientY - 46) + 'px'; nome.classList.add('on'); clearTimeout(some); some = setTimeout(() => nome.classList.remove('on'), 1500); } else if (!aberta) abre(); }); });
  const move = ev => cena?.olha(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2); let g0 = null; raiz.addEventListener('pointermove', move);
  const gira = ev => { if (ev.gamma === null || calmo) return; const deitado = innerWidth > innerHeight, a = deitado ? ev.beta : ev.gamma, b = deitado ? ev.gamma : ev.beta; g0 ||= [a, b]; g0[0] += (a - g0[0]) * .01; g0[1] += (b - g0[1]) * .01; cena?.olha((a - g0[0]) / 16, (b - g0[1]) / 16); }; addEventListener('deviceorientation', gira);
  const tecla = ev => { if (painel.aberto()) return; if (!aberta && ['Enter', ' ', 'Spacebar'].includes(ev.key)) { ev.preventDefault(); ev.stopImmediatePropagation(); abre(); } else if (!raiz.contains(document.activeElement) || !['Enter', ' ', 'Tab'].includes(ev.key)) ev.stopImmediatePropagation(); }; addEventListener('keydown', tecla, true);
  cheia.onclick = () => { const d = document; try { d.fullscreenElement ? d.exitFullscreen() : (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen)?.call(d.documentElement)?.catch?.(() => {}); } catch (_) {} };
  if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) cheia.hidden = true;
  tick = setInterval(atualiza, 250); monta();
  conta.provedores().then(r => { redes = r; if (!acabou) monta(); }).catch(() => {}); if (conta.logado) conta.quem().then(() => !acabou && monta()).catch(() => {});
  painel.aoMudar(() => { if (!acabou) monta(); });
  const v = '?v=' + encodeURIComponent(versao), save = (s => ({ ...s, equippedSword: s.equippedSword ?? s.sword }))(leSave() || {}), avisa = err => console.warn('[tela inicial] cena 3D indisponível:', err && err.message);
  const naPagina = () => import('./tela-inicial-cena3d.js' + v).then(m => { if (acabou) return false; cena = m.criaCena({ tela, save, leve, calmo, versao, aoFalhar: avisa }); return cena.promessa; });
  // Mod 539: primeiro tenta fora da página, onde o mundo carregando não congela a cena; se não der, uma tela nova e o jeito antigo.
  const foraDaPagina = async () => { const m = await import('./tela-inicial-fora.js' + v); if (!m.podeFora()) return false; const { nivelAtual } = await import('./imagens-leves3d.js'); const c = await m.criaCenaFora({ tela, save, leve, calmo, versao, nivel: nivelAtual(), aoFalhar: avisa }); if (acabou) { c.fecha(); return false; } cena = c; if (await c.promessa) return true; c.fecha(); cena = null; return false; };
  const desenhada = foraDaPagina().catch(err => { avisa(err); return false; }).then(ok => { if (ok || acabou) return ok; const nova = e('canvas'); tela.replaceWith(nova); tela = nova; return naPagina(); }).then(ok => { if (ok) { raiz.classList.add('viva'); if (aberta) cena.aproxima(1); } return ok; }).catch(err => { console.warn('[tela inicial] sem 3D:', err && err.message); return false; });
  return { raiz, abre, entra, diz, desenhada, get cena() { return cena; }, get aberta() { return aberta; }, get acabou() { return acabou; } };
}
