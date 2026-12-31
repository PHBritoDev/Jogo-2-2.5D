/**
 * Mod 565 — A PARTILHA: o Bispo caiu e um poder dele passa para o herói.
 *
 * A roda é honesta: o tamanho de cada fatia É a chance de verdade (100 entalhes, um por ponto de chance) e a lista ao lado diz o número.
 * O resultado já vem sorteado e guardado no save antes de a roda aparecer: fechar o jogo no meio não perde nem troca o poder.
 * Passos: chega (os pedaços do Bispo se juntam) → espera (o jogador gira) → gira (freia sozinha, a lâmina bate em cada entalhe) → queima (os outros
 * viram cinza) → premio (o quadro do poder sai da roda e vira cartão). Apertar durante o giro pula direto para o fim.
 */
import { doBispo, paraEm, danoEscrito, LEGADO_ID } from './legado.js';
const PI2 = Math.PI * 2, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x); return x * x * (3 - 2 * x); }, cor = n => '#' + n.toString(16).padStart(6, '0');
export const PASSOS = Object.freeze({ chega: 1.5, gira: 5.2, queima: 1.5, voltas: 6 });
/** Fatias da roda, em voltas (0..1), na ordem da lista. Pura, para teste. */
export function fatias(bispo) { let a = 0; return doBispo(bispo).map(q => { const f = { q, de: a / 100, ate: (a + q.chance) / 100 }; a += q.chance; return f; }); }
/** Quanto a roda já girou (em voltas) no tempo t: arranca, corre e freia devagar até a fatia sorteada ficar embaixo da lâmina. Pura, para teste. */
export function giro(t, alvo, { gira, voltas } = PASSOS) { const k = lim(t / gira), v = k < .12 ? k * k / .24 : 1 - Math.pow(1 - (k - .12) / .88, 3.4) * .94; return (voltas + 1 - alvo) * lim(v); }
/** Qual fatia está embaixo da lâmina (no alto) com a roda girada em g voltas. Pura, para teste. */
export function fatiaNoAlto(lista, g) { const x = ((-g % 1) + 1) % 1; return lista.findIndex(f => x >= f.de && x < f.ate); }

export function criaRoleta({ doc = document, som = () => { }, calma = () => false, imagem = id => './assets/ui/bispos/' + id + '.webp', lamina = n => './assets/ui/bispos/lamina-' + n + '.webp' } = {}) {
  const el = doc.createElement('section'); el.id = 'partilha'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<canvas></canvas><header><small></small><h2></h2></header><ol></ol><button type="button" class="pt-gira"><b>GIRAR</b></button><article hidden><div class="pt-arte"><img alt=""></div><div class="pt-ficha"><small></small><h3></h3><p></p><dl></dl><div class="pt-escolha"><button type="button" class="sim"></button><button type="button" class="nao"></button></div></div></article>';
  doc.body.append(el); const $ = s => el.querySelector(s), cv = $('canvas'), c = cv.getContext('2d'), lista = $('ol'), botao = $('.pt-gira'), carta = $('article'), arte = $('.pt-arte');
  const artes = {}, pega = src => artes[src] || (artes[src] = Object.assign(new Image(), { src })); let S = null, raf = 0, W = 0, H = 0, D = 1, cx = 0, cy = 0, R = 0;
  const roda = doc.createElement('canvas'), rc = roda.getContext('2d'), furos = doc.createElement('canvas'), fc = furos.getContext('2d');
  function mede() {
    D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; const pe = H > W * 1.05; R = pe ? Math.min(W * .4, H * .215) : Math.min(H * .345, W * .235); cx = pe ? W / 2 : W * .315; cy = pe ? H * .4 : H * .62;
    el.style.setProperty('--r', R + 'px'); el.style.setProperty('--x', cx + 'px'); el.style.setProperty('--y', cy + 'px'); el.classList.toggle('pe', pe);
    if (pe && lista.children.length) { const h = $('header'), a = h.offsetTop + h.offsetHeight, b = lista.offsetTop - 14; R = Math.max(70, Math.min(W * .4, (b - a) * .43)); cy = b - R; el.style.setProperty('--r', R + 'px'); el.style.setProperty('--y', cy + 'px'); } /* em pé, a roda fica no vão entre o título e a lista */
    if (S) desenhaRoda();
  }
  /** Cada fatia é a própria pintura do poder, recortada. Fica pronta numa tela à parte: girar é só desenhar a tela virada. */
  function desenhaRoda() {
    const n = Math.ceil(R * 2.3 * D); for (const q of [roda, furos]) { q.width = q.height = n; } const m = n / 2, r = R * D; rc.save(); rc.translate(m, m);
    for (const f of S.fatias) { const a = f.de * PI2 - Math.PI / 2, b = f.ate * PI2 - Math.PI / 2, meio = (a + b) / 2, img = pega(imagem(f.q.id)), larg = Math.min(Math.PI, b - a), fundo = r * .3;
      rc.save(); rc.beginPath(); rc.arc(0, 0, r, a, b); rc.arc(0, 0, fundo, b, a, true); rc.closePath(); rc.fillStyle = '#0b0710'; rc.fill(); rc.clip();
      if (img.naturalWidth) { const d = r * .64, lado = Math.max(r * .8, 2 * r * Math.sin(larg / 2) * 1.06); rc.save(); rc.rotate(meio + Math.PI / 2); rc.drawImage(img, -lado / 2, -d - lado * .5, lado, lado); rc.restore(); }
      let g = rc.createRadialGradient(0, 0, fundo, 0, 0, r); g.addColorStop(0, '#05030af2'); g.addColorStop(.34, '#05030a40'); g.addColorStop(.8, '#05030a00'); g.addColorStop(1, '#05030acc'); rc.fillStyle = g; rc.fillRect(-r, -r, 2 * r, 2 * r); rc.restore();
      rc.lineWidth = r * .02; rc.strokeStyle = f.q.suprema ? '#ffd27a' : cor(f.q.cor); rc.shadowColor = rc.strokeStyle; rc.shadowBlur = r * (f.q.suprema ? .12 : .05); rc.beginPath(); rc.arc(0, 0, r * .985, a + .012, b - .012); rc.stroke(); rc.shadowBlur = 0; }
    /* rachaduras entre as fatias: nunca uma linha reta */
    S.fatias.forEach((f, i) => { const a = f.de * PI2 - Math.PI / 2; let s = 7 + i * 13; const al = () => (s = (s * 16807) % 2147483647) / 2147483647; const pts = []; for (let k = 0; k <= 9; k++) pts.push([r * (.29 + .72 * k / 9), a + (k % 9 ? (al() - .5) * .07 : 0)]);
      for (const [l, q] of [[.034, '#07040c'], [.009, '#ffe3a6']]) { rc.beginPath(); pts.forEach(([d, t], k) => rc[k ? 'lineTo' : 'moveTo'](Math.cos(t) * d, Math.sin(t) * d)); rc.lineWidth = r * l; rc.strokeStyle = q; rc.lineJoin = 'round'; rc.stroke(); } });
    for (let i = 0; i < 100; i++) { const a = i / 100 * PI2 - Math.PI / 2, g = i % 5 === 0; rc.beginPath(); rc.moveTo(Math.cos(a) * r * 1.025, Math.sin(a) * r * 1.025); rc.lineTo(Math.cos(a) * r * (g ? 1.085 : 1.055), Math.sin(a) * r * (g ? 1.085 : 1.055)); rc.lineWidth = r * (g ? .011 : .006); rc.strokeStyle = g ? '#f1d9a0' : '#a98f64'; rc.stroke(); }
    rc.restore();
  }
  const brasa = (x, y, vx, vy, vida, tam, q) => { if (S.pontos.length < 520) S.pontos.push({ x, y, vx, vy, t: 0, vida, tam, q }); };
  function quadro(agora) {
    raf = requestAnimationFrame(quadro); if (!S) return; const dt = Math.min(.05, (agora - S.antes) / 1000 || 0); S.antes = agora; S.t += dt; const P = PASSOS, tom = cor(S.cor);
    let g = 0, vel = 0, entra = 1, some = 0;
    if (S.passo === 'chega') { entra = sm(S.t / P.chega); g = -(1 - entra) * .6; if (S.t >= P.chega) vai('espera'); }
    if (S.passo === 'espera') { g = Math.sin(S.t * .9) * .004; }
    if (S.passo === 'gira') { g = giro(S.t, S.para); vel = (g - S.g) / Math.max(.001, dt); if (S.t >= P.gira) { g = giro(P.gira, S.para); vai('queima'); } }
    if (S.passo === 'queima') { g = giro(P.gira, S.para); some = lim(S.t / P.queima); if (S.t >= P.queima) vai('premio'); }
    if (S.passo === 'premio') { g = giro(P.gira, S.para); some = 1; }
    const no = fatiaNoAlto(S.fatias, g); if (S.passo === 'gira') { const entalhe = Math.floor(g * 100); if (entalhe !== S.entalhe) { const pulou = entalhe - S.entalhe; S.entalhe = entalhe; S.bate = Math.min(1, S.bate + .5); if (agora - S.somEm > 38) { S.somEm = agora; som('entalhe', lim(vel / 2.2)); } for (let i = Math.min(4, pulou); i-- > 0;) brasa(cx + (Math.random() - .5) * 8, cy - R * 1.05, -(60 + 240 * lim(vel / 2) * Math.random()), -30 - 90 * Math.random(), .35 + .4 * Math.random(), 1 + 2 * Math.random(), Math.random() < .5 ? '#ffd98a' : tom); } }
    if (no !== S.no) { S.no = no; [...lista.children].forEach((li, i) => li.classList.toggle('on', i === no && S.passo !== 'chega')); } S.g = g; S.bate *= Math.exp(-dt * 16);
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const fim = S.passo === 'premio' ? 1 - sm(S.t / .5) : 1;
    /* halo e fios de fumaça da cor do Bispo atrás da roda */
    c.globalCompositeOperation = 'lighter'; let h = c.createRadialGradient(cx, cy, R * .2, cx, cy, R * 2.1); h.addColorStop(0, tom + '66'); h.addColorStop(.45, tom + '22'); h.addColorStop(1, tom + '00'); c.globalAlpha = entra * (.75 + .25 * Math.sin(S.vida * 2)); S.vida += dt; c.fillStyle = h; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { const a0 = S.vida * (.18 + i * .05) * (i % 2 ? -1 : 1) + i * 1.3; c.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, a = a0 + u * 2.6, d = R * (1.14 + .1 * i * .5 + .07 * Math.sin(a * 3 + S.vida * 1.7 + i)); c[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * d, cy + Math.sin(a) * d); } c.lineCap = 'round'; c.strokeStyle = tom; for (const l of [.2, .11, .035]) { c.globalAlpha = .045 * entra * fim; c.lineWidth = R * l; c.stroke(); } }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (fim > .01) {
      const esc = .55 + .45 * entra, treme = S.passo === 'queima' && !S.calma ? (1 - some) * 5 : 0; c.save(); c.translate(cx + (Math.random() - .5) * treme, cy + (Math.random() - .5) * treme); c.scale(esc, esc);
      if (S.passo === 'chega') { /* as fatias chegam uma a uma, de fora, e se encaixam */
        S.fatias.forEach((f, i) => { const k = sm((S.t - i * .16) / .75), meio = (f.de + f.ate) / 2 * PI2 - Math.PI / 2 + g * PI2, fora = (1 - k) * R * 1.5; if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(Math.cos(meio) * fora, Math.sin(meio) * fora); c.rotate(g * PI2); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * 1.12, f.de * PI2 - Math.PI / 2, f.ate * PI2 - Math.PI / 2); c.closePath(); c.clip(); const m = roda.width / D; c.drawImage(roda, -m / 2, -m / 2, m, m); c.restore(); if (k > .97 && !S.encaixou[i]) { S.encaixou[i] = true; som('encaixa', i / S.fatias.length); for (let q = 0; q < 14; q++) { const a = meio + (Math.random() - .5) * .8; brasa(cx + Math.cos(a) * R, cy + Math.sin(a) * R, Math.cos(a) * 120 * Math.random(), Math.sin(a) * 120 * Math.random(), .5, 2, cor(f.q.cor)); } } });
      } else { c.globalAlpha = fim; if (some > 0) queima(some, dt); c.save(); c.rotate(g * PI2); const m = roda.width / D; if (vel > 1.1 && !S.calma) { c.globalAlpha = fim * .3; for (let i = 3; i > 0; i--) { c.save(); c.rotate(-i * .03 * lim(vel / 2.5)); c.drawImage(some > 0 ? furos : roda, -m / 2, -m / 2, m, m); c.restore(); } c.globalAlpha = fim; } c.drawImage(some > 0 ? furos : roda, -m / 2, -m / 2, m, m); c.restore(); }
      /* miolo: a marca do Bispo, um olho que abre quando a roda para */
      const ab = S.passo === 'queima' || S.passo === 'premio' ? sm(S.t * 3) : S.passo === 'gira' ? .25 : .55 + .1 * Math.sin(S.vida * 1.6), rr = R * .3; let q = c.createRadialGradient(0, 0, 0, 0, 0, rr); q.addColorStop(0, '#1a0d1c'); q.addColorStop(.8, '#07040c'); q.addColorStop(1, '#2a1c14'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, rr, 0, PI2); c.fill(); c.lineWidth = R * .022; c.strokeStyle = '#d9b878'; c.stroke(); c.lineWidth = R * .006; c.beginPath(); c.arc(0, 0, rr * .86, 0, PI2); c.stroke();
      c.save(); c.beginPath(); c.moveTo(-rr * .68, 0); c.quadraticCurveTo(0, -rr * .95 * ab, rr * .68, 0); c.quadraticCurveTo(0, rr * .95 * ab, -rr * .68, 0); c.closePath(); c.shadowColor = tom; c.shadowBlur = R * .14; q = c.createRadialGradient(0, 0, 0, 0, 0, rr * .6); q.addColorStop(0, '#fff4da'); q.addColorStop(.22, tom); q.addColorStop(1, '#14060f'); c.fillStyle = q; c.fill(); c.shadowBlur = 0; c.clip(); c.fillStyle = '#05020a'; c.beginPath(); c.ellipse(0, 0, rr * .07, rr * .36, 0, 0, PI2); c.fill(); c.restore();
      c.restore(); agulha(tom, entra, fim);
    }
    c.globalCompositeOperation = 'lighter'; for (let i = S.pontos.length - 1; i >= 0; i--) { const p = S.pontos[i]; p.t += dt; if (p.t >= p.vida) { S.pontos.splice(i, 1); continue; } p.vy += (p.sobe || 160) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.vida; c.globalAlpha = k; c.strokeStyle = p.q; c.lineWidth = p.tam * k; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); c.stroke(); }
    if (S.onda) { S.onda.t += dt; const k = S.onda.t / .7; if (k >= 1) S.onda = null; else { c.globalAlpha = (1 - k) * .8; c.lineWidth = R * .09 * (1 - k); c.strokeStyle = S.onda.q; c.beginPath(); c.arc(cx, cy, R * (1 + 1.5 * sm(k)), 0, PI2); c.stroke(); } }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  /** A lâmina do Bispo cai de ponta na roda e treme a cada entalhe. */
  function agulha(tom, entra, fim) {
    const img = pega(lamina(S.bispo)), alt = Math.min(R * .9, cy - R * .84 - 6), y = cy - R - (1 - entra) * R; c.save(); c.globalAlpha = entra * fim; c.translate(cx, y); c.rotate(-S.bate * .13); c.shadowColor = tom; c.shadowBlur = 18;
    if (img.naturalWidth) { const l = alt * img.naturalWidth / img.naturalHeight; c.drawImage(img, -l / 2, -alt + R * .16, l, alt); }
    else { const g = c.createLinearGradient(-R * .06, 0, R * .06, 0); g.addColorStop(0, '#2a2130'); g.addColorStop(.48, '#f6e7c8'); g.addColorStop(.52, tom); g.addColorStop(1, '#1a1020'); c.fillStyle = g; c.beginPath(); c.moveTo(0, R * .16); c.lineTo(R * .055, -R * .08); c.lineTo(R * .035, -R * .34); c.lineTo(-R * .035, -R * .34); c.lineTo(-R * .055, -R * .08); c.closePath(); c.fill(); }
    c.restore();
  }
  /** Borda de papel queimado: nunca um círculo. */
  const buraco = (b, m, r, k) => { for (let i = 0; i <= 12; i++) { const a = i / 12 * PI2 + b.i, d = b.r * r * k * (.62 + .38 * Math.sin(b.i * 7.3 + (i % 12) * 2.4) + .22 * Math.sin(b.i * 3.1 + (i % 12) * 5.2)); fc[i ? 'lineTo' : 'moveTo'](m + b.x * r + Math.cos(a) * d, m + b.y * r + Math.sin(a) * d); } };
  /** As fatias que perderam viram cinza: buracos de borda acesa que crescem até não sobrar nada. */
  function queima(k, dt) {
    const m = furos.width / 2, r = R * D; fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, furos.width, furos.height); fc.drawImage(roda, 0, 0); const q = S.buracos;
    fc.globalCompositeOperation = 'lighter'; for (const b of q) { const u = lim((k - b.em) / .4); if (u > 0 && u < 1) { fc.globalAlpha = 1 - u; fc.fillStyle = b.i % 2 ? '#ff8a3a' : '#ffd08a'; fc.beginPath(); buraco(b, m, r, sm(u) * 1.13); fc.fill(); } }
    fc.globalAlpha = 1; fc.globalCompositeOperation = 'destination-out'; if (k >= .97) fc.fillRect(0, 0, furos.width, furos.height); for (const b of q) { const u = lim((k - b.em) / .4); if (u <= 0) continue; fc.beginPath(); buraco(b, m, r, sm(u)); fc.fill(); if (u < 1 && Math.random() < dt * 5) { const a = S.g * PI2, x = b.x * Math.cos(a) - b.y * Math.sin(a), y = b.x * Math.sin(a) + b.y * Math.cos(a); brasa(cx + x * R, cy + y * R, (Math.random() - .5) * 50, -40 - 70 * Math.random(), .8 + .6 * Math.random(), 2.4, Math.random() < .4 ? '#ffb060' : '#8a7a90'); S.pontos.at(-1).sobe = -30; } }
    /* o que ficou de fora do buraco de um vizinho volta inteiro na fatia que ganhou */
    fc.globalCompositeOperation = 'source-over'; const f = S.fatias[S.ganhou]; fc.save(); fc.translate(m, m); fc.beginPath(); fc.moveTo(0, 0); fc.arc(0, 0, r * 1.02, f.de * PI2 - Math.PI / 2, f.ate * PI2 - Math.PI / 2); fc.closePath(); fc.clip(); fc.drawImage(roda, -m, -m); fc.globalCompositeOperation = 'lighter'; fc.globalAlpha = .28 * Math.max(0, 1 - k * 1.4); fc.fillStyle = '#fff0d0'; fc.fillRect(-m, -m, 2 * m, 2 * m); fc.restore(); fc.globalAlpha = 1;
  }
  function vai(passo) {
    S.passo = passo; S.t = 0; el.dataset.passo = passo;
    if (passo === 'espera') { botao.disabled = false; botao.focus({ preventScroll: true }); }
    if (passo === 'gira') { S.g = 0; S.entalhe = 0; som('solta', 1); }
    if (passo === 'queima') {
      const q = S.fatias[S.ganhou].q; S.bate = 0; S.onda = { t: 0, q: q.suprema ? '#ffd27a' : cor(q.cor) }; som(q.suprema ? 'suprema' : 'para', 1); [...lista.children].forEach((li, i) => li.classList.add(i === S.ganhou ? 'ganhou' : 'perdeu')); el.classList.toggle('suprema', !!q.suprema);
      if (!S.calma) for (let i = 0; i < 70; i++) { const a = Math.random() * PI2, v = 120 + 380 * Math.random(); brasa(cx, cy - R * .7, Math.cos(a) * v, Math.sin(a) * v, .5 + .7 * Math.random(), 2.6, Math.random() < .5 ? '#ffe6a8' : cor(q.cor)); }
    }
    if (passo === 'premio') mostra();
  }
  function mostra() {
    const q = S.fatias[S.ganhou].q, img = $('.pt-arte img'), usa = S.atual && S.atual.id !== q.id; img.src = imagem(q.id); carta.style.setProperty('--c', q.suprema ? '#ffd27a' : cor(q.cor)); $('.pt-ficha small').textContent = q.suprema ? 'PODER SUPREMO' : 'PODER NOVO'; $('h3').textContent = q.nome; $('.pt-ficha p').textContent = q.texto;
    $('dl').innerHTML = '<div><dt>DANO</dt><dd></dd></div><div><dt>ESPERA</dt><dd></dd></div><div><dt>CHANCE ERA</dt><dd></dd></div>'; const v = el.querySelectorAll('dd'); v[0].textContent = danoEscrito(q.id); v[1].textContent = Math.round(q.recarga / 1000) + ' s'; v[2].textContent = q.chance + '%';
    $('.sim').textContent = usa ? 'USAR ESTE' : 'CONTINUAR'; const nao = $('.nao'); nao.hidden = !usa; nao.textContent = usa ? 'FICAR COM ' + S.atual.nome.toUpperCase() : ''; carta.hidden = false;
    /* o quadro sai do lugar da fatia na roda e cresce até virar a arte do cartão */
    const b = arte.getBoundingClientRect(), x = cx - (b.left + b.width / 2), y = cy - R * .66 - (b.top + b.height / 2); if (arte.animate && !S.calma) arte.animate([{ transform: `translate(${x}px,${y}px) scale(${R * .6 / b.width})`, borderRadius: '50%' }, { transform: 'none', borderRadius: '6px 30px 6px 30px' }], { duration: 720, easing: 'cubic-bezier(.2,.9,.25,1)' });
    S.vale = performance.now() + 500; $('.sim').focus({ preventScroll: true });
  }
  function aperta() { if (!S) return; if (S.passo === 'espera') { botao.disabled = true; vai('gira'); } else if (S.passo === 'gira' && S.t > .4) { S.t = PASSOS.gira; } }
  function fecha(usar) { if (!S || S.passo !== 'premio' || performance.now() < S.vale) return; const s = S; S = null; cancelAnimationFrame(raf); el.classList.remove('in'); som('fecha', 1); setTimeout(() => { el.hidden = true; el.classList.remove('suprema'); s.ok(usar); }, 380); }
  botao.addEventListener('click', aperta); cv.addEventListener('pointerdown', aperta); $('.sim').addEventListener('click', () => fecha(true)); $('.nao').addEventListener('click', () => fecha(false)); addEventListener('resize', () => S && mede());
  addEventListener('keydown', e => { if (!S) return; if (e.key === 'Tab') return; e.stopImmediatePropagation(); if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (S.passo === 'premio') fecha(!doc.activeElement?.classList.contains('nao')); else aperta(); } if (S && S.passo === 'premio' && (e.key === '1' || e.key === '2') && !(e.key === '2' && $('.nao').hidden)) fecha(e.key === '1'); }, true);
  return {
    el, get aberta() { return !!S; }, get passo() { return S ? S.passo : ''; }, aperta, fecha,
    /** Baixa as pinturas antes, para a roda nascer inteira. */
    prepara: bispo => Promise.all([...doBispo(bispo).map(q => pega(imagem(q.id))), pega(lamina(bispo))].map(i => i.decode ? i.decode().catch(() => { }) : 0)),
    /** { bispo, nome, id (já sorteado), atual (poder em uso ou null), ok(usar) } */
    async abre({ bispo, nome, id, atual = null, ok }) {
      await this.prepara(bispo); const L = fatias(bispo), ganhou = L.findIndex(f => f.q.id === id), pts = [];
      L.forEach((f, i) => { if (i === ganhou) return; const n = Math.ceil((f.ate - f.de) * 330); for (let k = 0; k < n; k++) { const a = (f.de + (f.ate - f.de) * (k + .5) / n + (Math.random() - .5) * .02) * PI2 - Math.PI / 2, d = .26 + .84 * Math.random(); pts.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: .12 + .12 * Math.random(), em: Math.random() * .55, i: k }); } });
      S = { bispo, cor: L[ganhou >= 0 ? 0 : 0].q.cor, fatias: L, ganhou, para: paraEm(id), atual, ok, passo: 'chega', t: 0, g: 0, no: -1, entalhe: 0, bate: 0, somEm: 0, vida: 0, antes: performance.now(), pontos: [], encaixou: [], buracos: pts, onda: null, calma: calma() };
      el.dataset.passo = 'chega'; carta.hidden = true; botao.disabled = true; el.style.setProperty('--b', cor(S.cor)); el.setAttribute('aria-label', 'Um poder de ' + nome + ' vai ser seu'); $('header small').textContent = nome.toUpperCase() + ' CAIU'; $('h2').textContent = 'Um poder dele agora é seu';
      lista.innerHTML = ''; for (const f of L) { const li = doc.createElement('li'); li.style.setProperty('--c', f.q.suprema ? '#ffd27a' : cor(f.q.cor)); if (f.q.suprema) li.className = 'sup'; li.innerHTML = '<img alt=""><span></span><b></b>'; li.firstChild.src = imagem(f.q.id); li.children[1].textContent = f.q.nome; li.children[2].textContent = f.q.chance + '%'; lista.append(li); }
      el.hidden = false; mede(); void el.offsetWidth; el.classList.add('in'); som('abre', 1); cancelAnimationFrame(raf); raf = requestAnimationFrame(quadro); return true;
    }
  };
}
export const nomeDoPoder = id => LEGADO_ID[id]?.nome || '';
