/**
 * Mod 480 — menus com vida: cor própria em cada tela, foto de lugar e de poder tirada do próprio jogo e partículas leves no fundo.
 * As fotos dos poderes (assets/ui/poderes) e dos lugares (assets/ui/cenas) são capturas do jogo.
 * Só as seis pinturas de assets/ui/artes (Mod 493) foram geradas, no Leonardo, com o OK do criador.
 */
export const FOTO_PODER = Object.freeze({
  magic: 'cerco', magic_plus: 'cerco-2', magic2: 'chuva-estrelas', magic2_plus: 'chuva-estrelas-2', magic3: 'fenix-2', magic3_plus: 'fenix', ultimate: 'buraco-branco',
  skill_x_rupture: 'ruptura', skill_twin_portals: 'portais', skill_judgment_dragon: 'dragao', skill_storm_eye: 'tempestade'
});
const FOTO_ESPADA = { prota: 'poderes/espada-chamado', aurora: 'espadas/caveira', vigilia: 'espadas/asa', quantum: 'espadas/dragao', sakura: 'espadas/florada', celeste: 'espadas/sol' };
export const fotoDoPoder = id => FOTO_PODER[id] ? './assets/ui/poderes/' + FOTO_PODER[id] + '.webp' : '';
export const fotoDaEspada = id => './assets/ui/' + (FOTO_ESPADA[id] || FOTO_ESPADA.prota) + '.webp';
/** Cor de destaque de cada carta: segue a cor do próprio efeito. */
export const COR_ITEM = Object.freeze({ prota: '#e0a93a', aurora: '#e2563a', vigilia: '#d43a68', quantum: '#c23a4c', sakura: '#ff7fb0', celeste: '#f0b52e', magic: '#e0a93a', magic_plus: '#d9723a', magic2: '#4a78ff', magic2_plus: '#7a5cff', magic3: '#ff7a2e', magic3_plus: '#ff5a2a', ultimate: '#9a5cff', skill_x_rupture: '#ff3a62', skill_twin_portals: '#b04cff', skill_judgment_dragon: '#ff8a2e', skill_storm_eye: '#3fb0e0' });

/** O que flutua em cada tela: sobe, cai ou atravessa. */
export const CLIMA = Object.freeze({
  brasa: { cores: ['#ffd27a', '#ff9a3c', '#ff6a4a'], vx: 6, vy: -22, tam: [1.2, 3.2] }, neve: { cores: ['#ffffff', '#d5ecff'], vx: 10, vy: 18, tam: [1.4, 3] },
  folha: { cores: ['#c9f27a', '#8fe08a', '#fff0a8'], vx: 14, vy: 9, tam: [1.6, 3.4] }, areia: { cores: ['#ffe0a0', '#f6bf6a'], vx: 46, vy: 3, tam: [1, 2.2] }, estrela: { cores: ['#ffffff', '#cdb6ff', '#9fd0ff'], vx: 3, vy: -7, tam: [1, 2.6] }
});
const parado = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
/** Partículas atrás do conteúdo. Só trabalha com a tela aberta e a 30 quadros; devolve { clima, para }. */
export function vidaDoMenu(painel, clima = 'brasa', quantas = 26) {
  const c = document.createElement('canvas'); c.className = 'mv-vida'; c.setAttribute('aria-hidden', 'true'); painel.prepend(c);
  const g = c.getContext('2d'); let tipo = CLIMA[clima] || CLIMA.brasa, vivo = 0, antes = 0, W = 0, H = 0;
  const P = Array.from({ length: quantas }, () => ({ x: Math.random(), y: Math.random(), k: Math.random(), f: Math.random() * 6.28 }));
  const pinta = agora => {
    vivo = 0; if (!painel.isConnected || painel.hidden || document.hidden) return; vivo = requestAnimationFrame(pinta); if (agora - antes < 32) return;
    const dt = Math.min(.1, (agora - antes) / 1000); antes = agora; if (W !== painel.clientWidth || H !== painel.clientHeight) { W = c.width = painel.clientWidth; H = c.height = painel.clientHeight; }
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (const p of P) {
      const v = .5 + p.k; p.f += dt * (.6 + p.k); p.x += (tipo.vx * v + Math.sin(p.f) * 9) * dt / W; p.y += tipo.vy * v * dt / H; p.x = (p.x + 1.04) % 1.04; p.y = (p.y + 1.04) % 1.04;
      const r = tipo.tam[0] + p.k * (tipo.tam[1] - tipo.tam[0]), a = .35 + .4 * Math.sin(p.f * 1.3), x = p.x * W, y = p.y * H; g.fillStyle = tipo.cores[p.k * tipo.cores.length | 0];
      g.globalAlpha = Math.max(0, a) * .22; g.beginPath(); g.arc(x, y, r * 3.4, 0, 6.3); g.fill(); g.globalAlpha = Math.max(.08, a); g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
    }
  };
  const liga = () => { if (!vivo && !painel.hidden && !parado()) { antes = performance.now(); vivo = requestAnimationFrame(pinta); } };
  const olho = new MutationObserver(liga); olho.observe(painel, { attributes: true, attributeFilter: ['hidden'] }); document.addEventListener('visibilitychange', liga); liga();
  return { clima(n) { tipo = CLIMA[n] || tipo; }, para() { cancelAnimationFrame(vivo); vivo = 0; olho.disconnect(); document.removeEventListener('visibilitychange', liga); c.remove(); } };
}

/** Cada ato: lugar ao fundo, quem manda nele, cor e o que flutua no ar. */
export const ARTE_ATO = Object.freeze({
  I: ['eldoria', 'Vhazrael-vs', '#c8372d', 'folha'], II: ['cinzaria', 'Vorgazhek-vs', '#e0761c', 'brasa'], III: ['invernalia', 'Zarkhael-vs', '#7d55e6', 'neve'], IV: ['ruinas', 'Veraxion-vs', '#2f8fd6', 'estrela'],
  V: ['ruinas', 'Ganancia-vs', '#dc9a1c', 'brasa'], VI: ['ruinas', '', '#cf8a3a', 'areia'], VII: ['eldoria', '', '#3fae7c', 'folha'], pedidos: ['eldoria', '', '#3fae7c', 'folha']
});

const TRACO = { // glifos simples dos botões da pausa
  'pause-resume': 'M9 5v14l11-7z', 'pause-map': 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', 'pause-missoes': 'M6 3h12v18l-6-4-6 4zM9 8h6M9 12h6', 'pause-inventario': 'M5 9h14l-1 12H6zM8 9V7a4 4 0 018 0v2',
  'pause-galaxies': 'M12 8a4 4 0 100 8 4 4 0 000-8zM3 15c-1-2 4-6 9-8s10-2 10 0-4 6-9 8-9 2-10 0z', 'pause-conta': 'M12 4a4 4 0 110 8 4 4 0 010-8zM4 21c0-5 4-7 8-7s8 2 8 7', 'graphics-toggle-3d': 'M4 7h9M17 7h3M15 4v6M4 17h3M11 17h9M9 14v6', 'daynight-toggle-3d': 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'
};
/** Ícone e placa colorida em cada botão da pausa. O texto do botão do dia muda durante o jogo, por isso o ícone é fundo e não filho. */
export function vestePausa() {
  for (const [id, d] of Object.entries(TRACO)) { const b = document.getElementById(id); if (!b) continue; b.classList.add('mv-placa'); b.style.setProperty('--ic', 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>') + '")'); }
  const p = document.getElementById('pause-panel'); return p ? vidaDoMenu(p, 'brasa', 18) : null;
}
