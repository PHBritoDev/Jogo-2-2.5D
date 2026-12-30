/**
 * Mod 539 — a tela "Galáxia 1", entre o menu e o começo da história: "tá muito simples e feia, dá um visual, uma identidade própria".
 *
 * É a cara do primeiro pecado: a Ganância enorme atrás de um morro de moedas e o herói pequeno diante dela. A arte sai dos modelos do
 * jogo (tools/blender/m539_capa_galaxia1.py) em duas camadas, que andam em ritmos diferentes com o mouse ou com o celular na mão.
 * Tudo que se mexe é só posição e transparência: a placa de vídeo faz sozinha, e nada trava enquanto o mundo termina de abrir.
 */
export const ENTRA_MS = 720;
const e = (n, c) => { const x = document.createElement(n); x.className = c; x.setAttribute('aria-hidden', 'true'); return x; };
export function montaPortao(gate, { calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, moedas = 16 } = {}) {
  if (gate.dataset.pronto) return gate.__portao; gate.dataset.pronto = '1';
  const pequeno = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) <= 1400, camada = n => { const c = e('div', 'sg-camada sg-' + n), i = new Image(); i.alt = ''; i.decoding = 'async'; i.draggable = false; i.src = `./assets/ui/galaxia1/${n}${pequeno ? '-m' : ''}.webp`; c.append(i); return [c, i]; };
  const [fundo, a] = camada('fundo'), [frente, b] = camada('frente'), brilho = e('div', 'sg-brilho'), chuva = e('div', 'sg-chuva'), sombra = e('div', 'sg-sombra'), clarao = e('div', 'sg-clarao');
  // moedas caindo entre a Ganância e o herói; cada uma com tamanho, lugar, giro e demora próprios (sempre os mesmos)
  if (!calmo) for (let k = 0; k < moedas; k++) { const r = n => { const v = Math.sin((k + 1) * n) * 43758.5453; return v - Math.floor(v); }, m = e('i', ''), g = e('b', ''); m.style.cssText = `left:${(8 + 88 * r(12.9)).toFixed(1)}%;--k:${(.45 + .9 * r(7.7)).toFixed(2)};animation-duration:${(6 + 7 * r(3.1)).toFixed(1)}s;animation-delay:-${(13 * r(5.3)).toFixed(1)}s`; g.style.animationDuration = (1.1 + 1.5 * r(9.1)).toFixed(2) + 's'; m.append(g); chuva.append(m); }
  gate.prepend(fundo, brilho, chuva, frente, sombra); gate.append(clarao);
  Promise.all([a, b].map(i => i.decode().catch(() => {}))).then(() => gate.classList.add('com-arte'));
  let g0 = null; const olha = (x, y) => { gate.style.setProperty('--x', Math.max(-1, Math.min(1, x)).toFixed(3)); gate.style.setProperty('--y', Math.max(-1, Math.min(1, y)).toFixed(3)); };
  const move = ev => { if (ev.pointerType !== 'touch') olha(ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1); }, gira = ev => { if (ev.gamma === null) return; const d = innerWidth > innerHeight, p = d ? ev.beta : ev.gamma, q = d ? ev.gamma : ev.beta; g0 ||= [p, q]; olha((p - g0[0]) / 18, (q - g0[1]) / 18); };
  if (!calmo) { gate.addEventListener('pointermove', move); addEventListener('deviceorientation', gira); }
  return gate.__portao = { /** A câmera avança sobre o ouro e a luz cobre a tela. Chama `depois` quando a luz está no alto. */
    entra(depois) { gate.classList.add('sai'); setTimeout(depois, calmo ? 0 : ENTRA_MS); },
    desmonta() { removeEventListener('deviceorientation', gira); for (const x of [fundo, brilho, chuva, frente, sombra, clarao]) x.remove(); gate.classList.remove('com-arte', 'sai'); delete gate.dataset.pronto; delete gate.__portao; } };
}
