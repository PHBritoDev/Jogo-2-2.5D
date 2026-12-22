/** Painel ADM (Mod 388): apenas para ?adm=1. Ferramenta de teste — não é sistema de autenticação e nada aqui grava save.
 * Três abas curtas (Combate · Teleporte · Dimensões); liga/desliga mostram o estado no próprio botão; layout de 2 colunas
 * com alvos de toque ≥ 46 px, que vira folha inferior no celular em pé e coluna lateral em paisagem/PC. */
export const ADM_TABS = Object.freeze([['combate', '⚔ Combate'], ['tp', '🧭 Teleporte'], ['dim', '🌀 Dimensões']]);
export function createAdmPanel({ getState, onTeleport, onDimension, onSummon, onPause, onKill, onPowers, onGod } = {}) {
  if (document.getElementById('adm-panel')) return null;
  const style = document.createElement('style'); style.id = 'adm-panel-styles'; style.textContent = `
 #adm-panel{position:fixed;z-index:82;right:max(8px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 96px);display:flex;flex-direction:column;align-items:flex-end;gap:6px;width:min(360px,calc(100vw - 16px));font:600 13px/1.3 system-ui,sans-serif;pointer-events:none;color:#f7eaf2}
 body.usura-cine #adm-panel{visibility:hidden}
 #cine:not([hidden]) ~ #adm-panel{visibility:hidden} /* abertura cinematográfica em tela: o ADM não cobre a cena */
 #adm-panel *{box-sizing:border-box}
 #adm-panel button{width:auto;height:auto;box-shadow:none;letter-spacing:normal;text-transform:none;font:inherit;color:inherit;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
 #adm-panel button:focus-visible{outline:2px solid #ffd08d;outline-offset:2px}
 #adm-toggle{pointer-events:auto;width:auto!important;height:auto!important;min-height:44px;min-width:92px;padding:8px 14px;border:1px solid #dab16e;border-radius:12px;background:linear-gradient(145deg,#342116,#140f16);color:#ffe5ad;font-weight:800;box-shadow:0 4px 18px #0009}
 #adm-toggle.god{border-color:#7fe0a0;box-shadow:0 0 0 2px #2f7d4d,0 4px 18px #0009}
 #adm-content{pointer-events:auto;display:flex;flex-direction:column;width:100%;max-height:min(72dvh,560px);overflow:hidden;border:1px solid #a97b52;border-radius:16px;background:#151019f2;box-shadow:0 14px 44px #000b}
 #adm-content[hidden]{display:none!important}
 .adm-head{display:flex;align-items:center;gap:8px;padding:10px 10px 0 14px}
 .adm-head strong{flex:1;font-size:15px;color:#ffda99}
 .adm-close{width:44px!important;height:44px!important;min-width:44px;min-height:44px;border:1px solid #66515b;border-radius:10px;background:#2a202c}
 .adm-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px 10px}
 .adm-tab{width:100%!important;min-height:44px;border:1px solid #5a4652;border-radius:10px;background:#231a26;font-size:12.5px}
 .adm-tab[aria-selected="true"]{background:#5a3328;border-color:#e0a070;color:#fff}
 .adm-scroll{overflow-y:auto;overscroll-behavior:contain;padding:2px 10px 10px;min-height:0}
 .adm-page[hidden]{display:none!important}
 .adm-label{margin:8px 2px 6px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#d8b48a}
 .adm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .adm-btn{width:100%!important;min-height:48px;padding:8px 10px;border:1px solid #795d64;border-radius:12px;background:#30222e;text-align:left;line-height:1.2;overflow-wrap:anywhere}
 .adm-btn:active{background:#5b3a44}
 .adm-btn.wide{grid-column:1/-1}
 .adm-btn small{display:block;font-weight:500;font-size:10.5px;color:#cdb3a4;margin-top:2px}
 .adm-btn.toggle[aria-pressed="true"]{background:#1f4a33;border-color:#7fe0a0;color:#eafff1}
 .adm-btn.toggle[aria-pressed="true"] small{color:#b7f0c9}
 .adm-btn.danger{border-color:#c0645a}
 .adm-btn.gold{background:linear-gradient(135deg,#7a3a2c,#4c2438);border-color:#e09b78}
 .adm-status{border-top:1px solid #493541;padding:9px 14px 11px;min-height:38px;font-weight:500;font-size:12px;color:#f0d3bd}
 @media(max-width:700px) and (orientation:portrait){
  #adm-panel{left:0;right:0;top:auto;bottom:0;width:auto;align-items:stretch;padding:0 8px max(8px,env(safe-area-inset-bottom))}
  #adm-toggle{position:fixed;right:max(6px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 250px);min-width:0;padding:8px 10px} /* abaixo da coluna de botões do HUD */
  #adm-content{max-height:58dvh;border-radius:18px 18px 14px 14px}}
 @media(max-height:520px){#adm-panel{top:calc(env(safe-area-inset-top) + 56px)}#adm-content{max-height:calc(100dvh - 120px)}.adm-btn{min-height:46px}}
 `; document.head.append(style);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const panel = el('div'); panel.id = 'adm-panel'; panel.setAttribute('aria-label', 'Ferramentas ADM de teste');
  const toggle = el('button', '', '⚙ ADM'); toggle.id = 'adm-toggle'; toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', 'adm-content');
  const box = el('section'); box.id = 'adm-content'; box.hidden = true; box.setAttribute('aria-label', 'Painel ADM');
  const head = el('div', 'adm-head'); head.append(el('strong', '', '⚙ Painel ADM'));
  const close = el('button', 'adm-close', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'Fechar painel'); head.append(close);
  const tabs = el('div', 'adm-tabs'); tabs.setAttribute('role', 'tablist');
  const scroll = el('div', 'adm-scroll'); const status = el('div', 'adm-status', 'Escolha uma ferramenta. Nada aqui altera o progresso salvo.'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const pages = new Map(), tabBtns = new Map();
  let TAB = 'combate'; try { TAB = localStorage.getItem('adm-tab') || 'combate'; } catch (_) {}
  function show(id) { if (!pages.has(id)) id = 'combate'; TAB = id; for (const [k, p] of pages) p.hidden = k !== id; for (const [k, b] of tabBtns) b.setAttribute('aria-selected', String(k === id)); try { localStorage.setItem('adm-tab', id); } catch (_) {} }
  for (const [id, label] of ADM_TABS) {
    const b = el('button', 'adm-tab', label); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.tab = id; b.addEventListener('click', e => { e.stopPropagation(); show(id); }); tabs.append(b); tabBtns.set(id, b);
    const p = el('div', 'adm-page'); p.id = 'adm-p-' + id; p.setAttribute('role', 'tabpanel'); scroll.append(p); pages.set(id, p);
  }
  const say = t => { status.textContent = String(t || 'Ação enviada ao jogo.'); };
  function section(page, label) { const p = pages.get(page); p.append(el('div', 'adm-label', label)); const g = el('div', 'adm-grid'); p.append(g); return g; }
  function btn(grid, title, sub, fn, { cls = '', id = '' } = {}) {
    const b = el('button', 'adm-btn ' + cls); b.type = 'button'; if (id) b.id = id; b.append(document.createTextNode(title)); if (sub) b.append(el('small', '', sub));
    b.addEventListener('click', e => { e.stopPropagation(); try { const r = fn && fn(); say(typeof r === 'string' ? r : r === false ? 'Indisponível neste momento.' : 'Feito.'); } catch (err) { say('Erro: ' + err.message); } refresh(); });
    grid.append(b); return b;
  }
  // ---- Combate
  const ctl = section('combate', 'Controle');
  const godB = btn(ctl, '❤ Modo ADM', 'vida infinita', () => onGod && onGod(), { cls: 'toggle', id: 'adm-god' });
  const pauseB = btn(ctl, '⏸ Pausa', 'congela inimigos', () => onPause && onPause(), { cls: 'toggle', id: 'adm-pause' });
  btn(ctl, '☠ Kill', 'inimigos até 15 m', () => onKill && onKill(), { cls: 'danger', id: 'adm-kill' });
  btn(ctl, '✦ Poderes', 'liga/desliga por inimigo (15 m)', () => onPowers && onPowers(), { id: 'adm-powers' });
  const sum = section('combate', 'Invocar perto de você');
  for (const [k, t] of [['d1', 'Demônio 1'], ['d2', 'Demônio 2'], ['d3', 'Demônio 3'], ['e4', 'Demônio 4']]) btn(sum, '👹 ' + t, null, () => onSummon && onSummon(k), { id: 'adm-sum-' + k });
  // ---- Teleporte
  const tp = section('tp', 'Teleporte');
  for (const [k, t, s] of [['caverna1', 'Caverna Ato 1', 'o celeiro de VHAZRAEL'], ['caverna2', 'Caverna Ato 2', 'interior do vulcão'], ['vale', 'Vale do Entardecer', 'planície com montanhas'], ['cinzaria', 'Cidade do Vulcão', 'Cinzária'], ['ato3', 'Início do Ato III', 'jornada das cerejeiras'], ['invernalia', 'Cidade do Ato 3', 'Invernália'], ['ato4', 'Ato IV', 'estrada da serra'], ['torre', 'Torre de VÉRAXION', 'porta da torre'], ['ato5', 'Ato V', 'feira do coliseu'], ['coliseu', 'Coliseu', 'portão oeste'], ['ato6', 'Ato VI', 'portão do deserto'], ['deserto', 'Deserto profundo', 'chegada (3 km)'], ['ato7', 'Ato VII', 'a volta a Eldória'], ['prado', 'Dragão · Gaspar', 'o prado do Ato VII']])
    btn(tp, t, s, () => onTeleport && onTeleport(k), { id: 'adm-tp-' + k, cls: k === 'invernalia' || k === 'ato3' ? 'wide' : '' });
  // ---- Dimensões
  const dim = section('dim', 'Batalha de teste (não salva)');
  for (const [k, t] of [['bishop1', 'I · VHAZRAEL'], ['bishop2', 'II · VORGAZHEK'], ['bishop3', 'III · ZAR’KHAEL'], ['bishop4', 'IV · VÉRAXION']]) btn(dim, t, null, () => onDimension && onDimension(k), { id: 'adm-dim-' + k });
  btn(dim, 'V · GANÂNCIA', null, () => onDimension && onDimension('greed'), { id: 'adm-dim-greed', cls: 'wide gold' });
  function setToggle(b, on, onTxt, offTxt) { b.setAttribute('aria-pressed', String(!!on)); b.querySelector('small').textContent = on ? onTxt : offTxt; }
  function refresh() {
    const s = (getState && getState()) || {};
    setToggle(godB, s.god, 'LIGADO · vida infinita', 'vida infinita');
    setToggle(pauseB, s.paused, 'LIGADA · toque para soltar', 'congela inimigos');
    toggle.classList.toggle('god', !!s.god);
  }
  function open(yes) { box.hidden = !yes; toggle.setAttribute('aria-expanded', String(yes)); toggle.textContent = yes ? '⚙ ADM ▴' : '⚙ ADM'; if (yes) refresh(); }
  toggle.addEventListener('click', e => { e.stopPropagation(); open(box.hidden); }); close.addEventListener('click', e => { e.stopPropagation(); open(false); });
  box.append(head, tabs, scroll, status); panel.append(toggle, box); document.body.append(panel);
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) panel.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  // MOD 402: antes TODA tecla parava no painel (o botão clicado ficava com o foco) e W/A/S/D não andavam com o ADM aberto.
  // Só Esc (fecha) e Enter/Espaço/Tab (acionam o botão focado) ficam no painel; depois de um clique o foco sai do botão.
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); return; } if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space' || e.code === 'Tab') e.stopPropagation(); });
  panel.addEventListener('click', () => { const a = document.activeElement; if (a && panel.contains(a) && a.blur) setTimeout(() => a.blur(), 0); });
  show(TAB); refresh();
  return { open, refresh, show, element: panel };
}
