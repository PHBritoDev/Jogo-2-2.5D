/**
 * Mod 479 — o jogo e o aparelho: tela cheia, tela acesa, zoom do navegador e queda da placa de vídeo.
 *
 * Tela cheia: o navegador só aceita o pedido quando o dedo SOLTA (pointerup/touchend/click). O jogo pedia no toque
 * (pointerdown), o pedido falhava e não era repetido; por isso era preciso achar o botão ⛶.
 * Tela acesa: sem toque, o celular apaga a tela, a aba vai para o fundo e o sistema fecha o jogo.
 * Zoom: o iPhone ignora `user-scalable=no`; quem manda é `touch-action` e segurar o gesto de pinça.
 * Placa: se a imagem cai (falta de memória), o jogo salva e volta sozinho, com imagens mais leves da próxima vez.
 */
export const FORA_KEY = 'seven-sins-tela-cheia-nao', VIVO_KEY = 'seven-sins-vivo', QUEDA_KEY = 'seven-sins-caiu', VOLTAS_KEY = 'seven-sins-voltas';
/** Mouse só entra em tela cheia nos botões de começar; dedo, em qualquer toque. */
export const COMECAR = '#start-gate-go,.gx-enter,.ti-toque,.ti-jogar,[data-comeca]';
export const TELA_ACESA_MS = 10 * 60000;

/** Pedir tela cheia agora? `quis` = o jogador saiu dela por conta própria nesta visita. */
export function pedeTelaCheia({ toque, noBotaoDeComecar, jaCheia, quisSair, naLoja = false, robo = false }) {
  if (jaCheia || quisSair || naLoja || robo) return false;
  return !!toque || !!noBotaoDeComecar;
}
/** O jogo anterior terminou mal? Havia sinal de vida e nenhuma outra aba com o jogo aberto. */
export function caiuDaUltimaVez({ vivo, outraAba, agora = Date.now() }) {
  const t = Number(vivo); return Number.isFinite(t) && t > 0 && !outraAba && agora - t < 24 * 3600000;
}
/** Volta sozinho no máximo duas vezes em cinco minutos; depois disso espera o jogador, para não ficar recarregando. */
export function podeVoltarSozinho(lista, agora = Date.now()) { return (Array.isArray(lista) ? lista : []).filter(t => agora - t < 300000).length < 2; }

const guarda = (l, k, v) => { try { v === null ? l.removeItem(k) : l.setItem(k, v); } catch (_) { } };
const le = (l, k) => { try { return l.getItem(k); } catch (_) { return null; } };

export function ligaTelaCheia(doc = document, win = window) {
  const raiz = doc.documentElement, pede = raiz.requestFullscreen || raiz.webkitRequestFullscreen, cheia = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  const app = win.matchMedia?.('(display-mode: fullscreen),(display-mode: standalone)').matches, robo = !!win.navigator.webdriver && !/[?&]telacheia=1/.test(win.location.search);
  let estava = false, tentando = false;
  const solta = e => {
    if (!pede || tentando || e.target?.closest?.('#fullscreen')) return;
    if (!pedeTelaCheia({ toque: e.pointerType ? e.pointerType !== 'mouse' : false, noBotaoDeComecar: !!e.target?.closest?.(COMECAR), jaCheia: cheia(), quisSair: le(win.sessionStorage, FORA_KEY) === '1', naLoja: app, robo })) return;
    tentando = true; let r; try { r = pede.call(raiz, { navigationUI: 'hide' }); } catch (_) { }
    Promise.resolve(r).catch(() => { }).finally(() => { tentando = false; });
  };
  doc.addEventListener('pointerup', solta, { capture: true, passive: true });
  const mudou = () => {
    if (cheia()) { estava = true; guarda(win.sessionStorage, FORA_KEY, null); } else if (estava) { estava = false; if (doc.visibilityState === 'visible') guarda(win.sessionStorage, FORA_KEY, '1'); }
    for (const ms of [60, 350]) setTimeout(() => win.dispatchEvent(new Event('resize')), ms); // o Android avisa o tamanho novo depois do evento
  };
  doc.addEventListener('fullscreenchange', mudou); doc.addEventListener('webkitfullscreenchange', mudou);
}

export function seguraZoom(doc = document) {
  const segura = e => e.preventDefault();
  for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) doc.addEventListener(t, segura, { passive: false });
  doc.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  doc.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}

export function telaAcesa(doc = document, nav = navigator) {
  if (!nav.wakeLock) return; let trava = null, pedindo = false, ultimo = Date.now();
  const pede = async () => { if (trava || pedindo || doc.visibilityState !== 'visible') return; pedindo = true; try { trava = await nav.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } catch (_) { } pedindo = false; };
  const mexeu = () => { ultimo = Date.now(); pede(); };
  for (const t of ['pointerup', 'keydown']) doc.addEventListener(t, mexeu, { capture: true, passive: true });
  doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'visible') mexeu(); });
  setInterval(() => { if (trava && Date.now() - ultimo > TELA_ACESA_MS) trava.release().catch(() => { }); }, 30000); pede();
}

/** Marca o jogo como vivo e descobre se a última vez terminou em queda. */
export async function sinalDeVida(win = window) {
  const l = win.localStorage, doc = win.document; let outraAba = false, dono = false;
  try { await new Promise(ok => { win.navigator.locks.request('sete-pecados-vivo', { ifAvailable: true }, t => { outraAba = !t; dono = !!t; ok(); return t ? new Promise(() => { }) : undefined; }).catch(ok); }); } catch (_) { dono = true; }
  const caiu = caiuDaUltimaVez({ vivo: le(l, VIVO_KEY), outraAba }); if (caiu) guarda(l, QUEDA_KEY, String(Date.now()));
  if (!dono) return caiu;
  const bate = () => { if (doc.visibilityState === 'visible') guarda(l, VIVO_KEY, String(Date.now())); }, para = () => guarda(l, VIVO_KEY, null);
  bate(); setInterval(bate, 4000); win.addEventListener('pagehide', para); win.addEventListener('pageshow', bate); doc.addEventListener('visibilitychange', () => doc.visibilityState === 'visible' ? bate() : para());
  return caiu;
}

/** A placa largou o desenho do jogo: guarda, avisa e recarrega no mesmo lugar. */
export function voltaDaQueda(tela, { salva = () => { }, win = window } = {}) {
  let caindo = false;
  tela.addEventListener('webglcontextlost', () => {
    if (caindo) return; caindo = true; try { salva(); } catch (_) { }
    guarda(win.localStorage, QUEDA_KEY, String(Date.now()));
    let voltas = []; try { voltas = JSON.parse(le(win.sessionStorage, VOLTAS_KEY) || '[]'); } catch (_) { }
    const sozinho = podeVoltarSozinho(voltas), aviso = win.document.createElement('div'); aviso.id = 'queda-aviso'; aviso.setAttribute('role', 'alert');
    aviso.innerHTML = '<div><b>O aparelho ficou sem memória de vídeo</b><p>Seu progresso está salvo. Vou voltar com imagens mais leves.</p><button type="button">VOLTAR AO JOGO</button></div>';
    const volta = () => { guarda(win.sessionStorage, VOLTAS_KEY, JSON.stringify([...voltas, Date.now()].slice(-5))); guarda(win.sessionStorage, 'setePecadosPulaTela', '1'); win.location.reload(); };
    aviso.querySelector('button').addEventListener('click', volta); win.document.body.appendChild(aviso); if (sozinho) setTimeout(volta, 2200);
  });
}

/** Começo da página: tudo que não depende do mundo. */
export async function ligaAparelho() { ligaTelaCheia(); seguraZoom(); telaAcesa(); try { return await sinalDeVida(); } catch (_) { return false; } }
