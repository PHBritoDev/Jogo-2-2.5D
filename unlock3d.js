/**
 * Mod 445 (N5) — SUBIU DE NÍVEL · PODER NOVO NA LOJA · ATALHO.
 *
 * Pedido do criador: o herói começa só com a espada; em certos níveis libera poderes e espadas, aparece o aviso de que ele
 * pode comprar e uma setinha que leva à loja, e a loja ensina como o poder funciona. Vida e mana crescem com o nível.
 *
 * Regras de apresentação (feedback pela importância, sem atrapalhar a luta): o nível aparece na hora, pequeno e curto; o
 * cartão de poder novo espera a luta/conversa/cena acabar, vem um por vez, nunca trava o controle e some sozinho. A setinha
 * fica enquanto houver algo liberado que o jogador ainda não viu na loja ou que já dá para pagar.
 * A primeira metade é pura (testes em tests/progressao-mod445.test.mjs); a segunda só mexe no DOM.
 */
import { num } from './moedas3d.js';
import { SHOP_ITEMS, shopStatus, statsForLevel } from './progression3d.js';

/** Liberado = etapa, nível e pré-requisito cumpridos (o dinheiro é outra história). */
export function unlockedItems({ questStep = 0, level = 1, owned = new Set() } = {}) {
  return SHOP_ITEMS.filter(i => !i.disabled && shopStatus(i, { questStep, level, coins: Number.MAX_SAFE_INTEGER, owned }).state === 'buyable');
}
/** Só o que acabou de ser liberado em relação ao que já foi anunciado. */
export function freshUnlocks(ctx, seen = new Set()) { return unlockedItems(ctx).filter(i => !seen.has(i.id)); }
/** O que mudou entre dois níveis, em números que o jogador entende. */
export function levelGains(before, after, despertar = 0, antes = despertar) {
  const a = statsForLevel(before, antes), b = statsForLevel(after, despertar);
  return { level: after, hp: b.maxHP - a.maxHP, mana: b.maxMana - a.maxMana, damage: Math.round((b.damageBonus - a.damageBonus) * 100) };
}
/** Próximo poder/espada pela frente: dá ao jogador um motivo para subir de nível. */
export function nextGoal({ questStep = 0, level = 1, owned = new Set() } = {}) {
  return SHOP_ITEMS.filter(i => !i.disabled && !i.premio && !owned.has(i.id) && i.level > level && i.step <= questStep + 4 && (!i.requires || owned.has(i.requires))).sort((a, b) => a.level - b.level || a.cost - b.cost)[0] || null;
}
/** Contador da setinha: liberados que o jogador ainda não viu na loja, ou que já consegue pagar. */
export function shopBadge(ctx, visited = new Set()) {
  const list = unlockedItems(ctx), hot = list.filter(i => !visited.has(i.id) || (ctx.coins || 0) >= i.cost);
  return { count: hot.length, affordable: list.filter(i => (ctx.coins || 0) >= i.cost).length, sector: (hot.find(i => (ctx.coins || 0) >= i.cost) || hot[0] || {}).sector || 'escrituras' };
}

/** COMO FUNCIONA: o que a loja ensina de cada poder. {K} vira a tecla do espaço onde o poder está. */
export const HOWTO = Object.freeze({
  magic: ['Aperte {K}: cinco espadas descem em volta do inimigo.', 'Elas partem todas juntas, e o lugar explode.', 'A explosão pega quem está perto: use quando eles estiverem juntos.'],
  magic2: ['Aperte {K}: um círculo se abre no céu e as estrelas caem por 10 segundos.', 'Elas seguem o inimigo, no chão ou voando.', 'Use de longe, ou logo antes de um inimigo grande atacar.'],
  magic3: ['Aperte {K}: o tornado puxa e prende o inimigo por 3 segundos.', 'A fênix dá duas voltas, sobe e cai em cima dele. O fogo continua queimando.', 'Enquanto ele está preso, bata à vontade.'],
  ultimate: ['Aperte {K}: é o golpe mais forte do herói e gasta quase toda a mana.', 'Você não leva dano durante a cena.', 'Guarde para o chefe com pouca vida ou para quando estiver cercado.'],
  skill_x_rupture: ['Aperte {K}: dois cortes em X saem em linha reta.', 'É o poder mais rápido: serve para acertar quem está recuando ou voando.', 'Para trocar de botão, abra o inventário (I).'],
  skill_twin_portals: ['Aperte {K}: dois portais disparam energia sem parar no alvo.', 'A explosão vem no fim, quando as duas se juntam.', 'Melhor contra um inimigo parado ou preso.'],
  skill_judgment_dragon: ['Aperte {K}: o dragão avança, engole o alvo e explode.', 'Acerta também quem estiver no caminho.', 'Use quando os inimigos estiverem em fila.'],
  skill_storm_eye: ['Aperte {K}: um ciclone nasce no alvo e puxa quem estiver em volta.', 'Quando ele aperta, falta menos de um segundo para o raio.', 'Use quando estiver cercado: junte todos e bata enquanto estão presos.'],
  magic_plus: ['Não tem tecla nova: melhora o Cerco que você já usa.', 'Cada lâmina passa de 14 para 16 de dano.'],
  magic2_plus: ['Não tem tecla nova: melhora a Chuva de Estrelas.', 'Cada estrela passa de 4 para 5 de dano.'],
  magic3_plus: ['Não tem tecla nova: melhora a Fênix.', 'Quando ela cai, uma espada gigante sobe do chão no mesmo lugar.', 'São mais 60 de dano em quem estiver ali.'],
  aurora: ['Equipe na loja ou no inventário (I).', 'Os golpes são lentos e pegam vários inimigos de uma vez. Comece um pouco antes de chegar perto.', 'O botão do rito solta quatro cortes de fogo que atravessam a luta.'],
  vigilia: ['Equipe na loja ou no inventário (I).', 'Alguns golpes acertam duas ou três vezes. Fique colado no inimigo e não pare de bater.', 'O botão do rito corta em volta de você: use quando estiver cercado.'],
  quantum: ['Equipe na loja ou no inventário (I).', 'Cada corte fere de novo um instante depois. Dá para bater e já sair de perto.', 'O botão do rito chama dois dragões em volta do alvo.'],
  sakura: ['Equipe na loja ou no inventário (I).', 'Emende os cinco golpes: no último, as pétalas ficam no ar e cortam de novo.', 'O botão do rito derruba cinco lâminas em volta do alvo. Depois elas se abrem.'],
  celeste: ['Equipe na loja ou no inventário (I).', 'É a mais forte e a que alcança mais longe. Espere a hora certa: errar custa tempo.', 'O botão do rito faz o sol cair no alvo e em quem estiver perto dele.']
});
/** Linhas prontas para o cartão da loja. slotKey = tecla do espaço (null quando ainda não está equipado). */
export function howTo(id, slotKey = null) {
  const L = HOWTO[id]; if (!L) return [];
  return L.map(s => s.replace('Aperte {K}', slotKey ? 'Aperte ' + slotKey : 'Equipe no inventário (I) e use pelo botão em que ficar').replace('na tecla {K}', slotKey ? 'na tecla ' + slotKey : 'na mesma tecla'));
}

/* ------------------------------------------------------------------ DOM */
/** hooks: { calm() → pode mostrar cartão, icon(id) → svg, coins(), open(sector), badge() → shopBadge } */
export function createUnlockHud(hooks, doc = globalThis.document) {
  if (!doc || !doc.body) return { level() {}, unlock() {}, tick() {}, refresh() {} };
  const el = (tag, cls, html) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const lv = el('div'); lv.id = 'level-up'; lv.setAttribute('aria-live', 'polite'); lv.hidden = true;
  const card = el('section'); card.id = 'unlock-card'; card.hidden = true; card.setAttribute('aria-live', 'polite');
  const arrow = el('button', '', '<span class="ua-txt">LOJA</span><b class="ua-n">1</b><kbd>L</kbd><span class="ua-go" aria-hidden="true"></span>'); arrow.id = 'shop-arrow'; arrow.type = 'button'; arrow.hidden = true; arrow.setAttribute('aria-label', 'Ir para a loja (L)');
  doc.body.append(lv, card, arrow);
  const queue = []; let shown = null, left = 0, lvT = 0, polled = 0, key = '';
  const go = sector => { close(); hooks.open(sector); };
  arrow.addEventListener('click', () => go(hooks.badge().sector));
  function close() { card.hidden = true; card.classList.remove('in'); shown = null; }
  function level(g) {
    lv.innerHTML = '<span class="lu-k">NÍVEL</span><b class="lu-n">' + g.level + '</b><span class="lu-s"><i>+' + g.hp + ' vida</i><i>+' + g.mana + ' mana</i><i>+' + g.damage + '% dano</i></span>' + (g.next ? '<span class="lu-next">' + g.next + '</span>' : '');
    lv.hidden = false; lv.classList.remove('in'); void lv.offsetWidth; lv.classList.add('in'); lvT = 4.2;
  }
  function unlock(items) { for (const i of items) if (!queue.includes(i) && shown !== i) queue.push(i); }
  function show(item) {
    shown = item; left = 11; const have = hooks.coins(), ok = have >= item.cost, what = item.kind === 'sword' ? 'NOVA ESPADA NA LOJA' : item.kind === 'upgrade' ? 'MELHORIA NA LOJA' : 'NOVO PODER NA LOJA';
    card.innerHTML = '<div class="uc-art">' + hooks.icon(item.id) + '</div><div class="uc-body"><span class="uc-k">' + what + '</span><strong>' + item.name + '</strong><span class="uc-c">' + num(item.cost) + ' moedas · ' + (ok ? 'você já pode comprar' : 'faltam ' + (item.cost - have)) + '</span><div class="uc-b"><button type="button" class="go">IR PARA A LOJA</button><button type="button" class="later">DEPOIS</button></div></div><i class="uc-t"></i>';
    card.querySelector('.go').addEventListener('click', () => go(item.sector)); card.querySelector('.later').addEventListener('click', close);
    card.hidden = false; void card.offsetWidth; card.classList.add('in');
  }
  function tick(dt) {
    if (lvT > 0 && (lvT -= dt) <= 0) { lv.hidden = true; lv.classList.remove('in'); }
    if ((polled -= dt) > 0) return; const step = .25; polled = step; const calm = hooks.calm();
    while (queue.length && hooks.tem && hooks.tem(queue[0].id)) queue.shift(); if (shown && hooks.tem && hooks.tem(shown.id)) close(); // Mod 561: não anuncia o que já foi comprado
    if (shown) { if (!calm) { if (left > 7) queue.unshift(shown); close(); } else if ((left -= step) <= 0) close(); else card.style.setProperty('--left', (left / 11).toFixed(3)); }
    else if (calm && queue.length && lvT <= 0) show(queue.shift());
    const b = hooks.badge(), on = calm && b.count > 0 && !shown, k = on + ':' + b.count + ':' + (b.affordable > 0); if (k !== key) { key = k; arrow.hidden = !on; arrow.querySelector('.ua-n').textContent = String(b.count); arrow.classList.toggle('pay', b.affordable > 0); }
  }
  return { level, unlock, tick, go, close, get pending() { return queue.length; }, get shown() { return shown && shown.id; } };
}
