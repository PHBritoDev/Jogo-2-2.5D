/**
 * Continuação legítima de combo do VÉRAXION.
 * Autoriza SOMENTE furar a graça de 850 ms criada por golpe anterior do MESMO ataque.
 * Dash/i-frames reais, esquiva perfeita, escudo e invulnerabilidade de habilidades seguem protegidos no mundo.
 */
export function vxComboFollowupAllowed(last, info, { now, until, dash, perfectDodge } = {}) {
  return !!(
    last && info && info.kind === 'melee' && info.attackToken &&
    last.attackToken === info.attackToken && last.actor === info.actor &&
    Number.isInteger(info.combo) && info.combo === last.combo + 1 && info.combo >= 2 &&
    Number.isFinite(now) && now >= last.at && now - last.at <= 2300 &&
    until === last.until && now < until &&
    !dash && !perfectDodge
  );
}

/**
 * 22/11 — SEQUÊNCIA de dano declarada pelo atacante (`seqKey`/`seqN`): a 2ª janela de um giro da arma autônoma da Ganância e os
 * golpes de uma corrente (o 1º corte do golpe seguinte continua a contagem). Só fura a graça criada pelo contato ANTERIOR da MESMA
 * sequência, em ordem crescente e em até 2,3 s; dash e esquiva perfeita continuam protegendo.
 */
export function seqFollowupAllowed(last, info, { now, until, dash, perfectDodge } = {}) {
  return !!(
    last && info && info.seqKey && last.seqKey === info.seqKey &&
    Number.isFinite(info.seqN) && Number.isFinite(last.seqN) && info.seqN > last.seqN &&
    Number.isFinite(now) && now >= last.at && now - last.at <= 2300 &&
    until === last.until && now < until && !dash && !perfectDodge
  );
}

/**
 * Mod 432 (B3) — GOLPE NOVO de corpo a corpo dentro da graça de 850 ms. A graça existia contra "stunlock" de vários
 * contatos no mesmo instante, mas engolia cortes inteiros e visíveis: o 2º corte de um combo cujo 1º caiu na graça do golpe
 * anterior, a Riposta logo depois do Moinho, a cruz da Mandíbula etc. (medido com o herói parado: 13 de 34 contatos do
 * Bispo 2 e 20 de 51 da Ganância saíam sem dano). Agora um corte diferente do último que feriu (outro ataque, ou outra
 * janela do mesmo ataque) fere desde que já tenham passado `gap` ms do último dano. Dash, esquiva perfeita e
 * invulnerabilidade de habilidades continuam protegendo (checados no mundo).
 */
export function swingFollowupAllowed(last, info, { now, until, hurtAt, dash, perfectDodge, gap = 300 } = {}) {
  if (!info || info.kind !== 'melee' || !info.attackToken) return false;
  if (!Number.isFinite(now) || !Number.isFinite(until) || now >= until || dash || perfectDodge) return false;
  if (!Number.isFinite(hurtAt) || now - hurtAt < gap) return false;
  return !(last && last.attackToken === info.attackToken && last.combo === info.combo);
}

/** Mod 433 (B4): postura do herói — quebra com ~3 golpes leves (ou 1 pesado ≥12 % da vida); 3 acertos em 2 s abrem um respiro. */
export function heroPoiseHit(P,now,scaled,maxHp){
 if(now-P.t>1400)P.v=100;P.t=now;
 const heavy=scaled>=maxHp*.12;P.v-=heavy?999:22+Math.min(30,scaled*.6);const broke=P.v<=0;if(broke)P.v=100;
 P.streak=now-P.streakT<2000?P.streak+1:1;P.streakT=now;const breath=P.streak>=3;if(breath){P.streak=0;P.breathUntil=now+1100;}
 return{broke,breath};
}
