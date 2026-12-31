/**
 * Mod 474 — conta e save na nuvem, sem biblioteca de fora (menos código de terceiro = menos porta).
 * O navegador só pede; quem decide é o servidor (supabase/migrations). Aqui não há nenhuma regra em que se possa confiar.
 */
import { SUPABASE_URL, SUPABASE_CHAVE_PUBLICA } from './conta-config.js';

export const SESSAO_KEY = 'setePecadosConta', REV_KEY = 'setePecadosContaRev', ZERA_KEY = 'setePecadosContaZera';
export const LIMPA_KEY = 'setePecadosContaLimpa', PKCE_KEY = 'setePecadosContaIda', ESPERA_KEY = 'setePecadosContaEspera';
export const PROGRESSO_KEY = 'sevenSins3DCampaignV6';
/** Entradas por outra conta, na ordem da tela. Só aparecem as que o servidor diz que estão ligadas. */
export const PROVEDORES = Object.freeze([{ id: 'google', nome: 'Google' }, { id: 'facebook', nome: 'Facebook' }, { id: 'discord', nome: 'Discord' }]);
const b64url = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** Mesma lista do servidor (jogo.limpa_extras): o teste compara as duas. */
export const EXTRA_RE = /^(seven-sins-3d-(map-v6|side|coliseum|road|brasa-v1|gelo-v[12]|cartas-v1|via-v1|rio-v1|lugar-v1|clock|clima|posto-vigia|memorial-torre|prologo-ceu|cenas-vistas|mirante-posto|oratorio-limpo|lira-trail|village-talk|secret-ruin|guide-wings|pelagem|relicario-v1|relicario-ato3-[a-z0-9_-]{1,40}|caverna-reliquia-[a-z0-9_-]{1,40}|deserto-[a-z0-9_-]{1,40})|seven-sins-(hearts|galaxies))$/;
/** Parâmetros de teste do criador: no site público só abrem para conta de administrador. */
export const PARAM_ADM = /^(adm|debug3d|todasHabilidades|treino.*|teste?[A-Z].*|testar|vfx.*|jornadaInicio|qa|lab|asas|solidos|vale|rio|praca|fachadas|luzesTodas|perfFloresta|rafBg|esquadraLegada|vzSemPostura|galaxias)$/;
export const ehLocal = h => /^(localhost|127\.0\.0\.1|\[::1\]|[a-z0-9-]+\.local|)$/i.test(h);

const ERROS = {
  invalid_credentials: 'E-mail ou senha não conferem.', email_not_confirmed: 'Falta confirmar: abra o link que enviamos ao seu e-mail.',
  user_already_exists: 'Este e-mail já tem conta. Toque em ENTRAR.', weak_password: 'Senha fraca. Use 10 caracteres ou mais, misturando letras e números.',
  over_email_send_rate_limit: 'Muitos e-mails enviados agora. Tente de novo em uma hora.', over_request_rate_limit: 'Muitas tentativas. Espere um pouco.',
  signup_disabled: 'O cadastro está fechado no momento.', validation_failed: 'Confira o e-mail digitado.', email_address_invalid: 'Confira o e-mail digitado.', same_password: 'A senha nova precisa ser diferente da atual.'
};
export const MOTIVOS = {
  devagar: 'O servidor pediu calma. O jogo tenta de novo sozinho.', formato: 'O progresso deste aparelho está corrompido e não foi aceito.', outro_aparelho: 'Você jogou em outro aparelho.',
  etapa_volta: 'Este progresso está atrás do que já está na sua conta.', etapa_depressa: 'O avanço foi rápido demais para ser aceito.', item_proibido: 'Há um item que ainda não pode ser seu.', item_sumiu: 'Este progresso está atrás do que já está na sua conta.',
  nivel_baixo: 'Há um item acima do seu nível.', gastou_demais: 'As compras passam do que dá para ganhar até aqui.', conquista_falsa: 'Há uma conquista que não foi cumprida.', bispo_falso: 'Há um Bispo vencido fora de hora.', vitorias_demais: 'Vitórias demais em pouco tempo.', xp_volta: 'Este progresso está atrás do que já está na sua conta.',
  suspensa: 'Esta conta está suspensa.', texto_curto: 'Conte um pouco mais: pelo menos 10 letras.', ja_contestada: 'Sua contestação já foi enviada.'
};
/** Suspensão que o servidor mandou, conferida. Qualquer coisa estranha (ou falta de rede) nunca vira suspensão. */
export function leSuspensao(s, agora = Date.now()) {
  if (!s || typeof s !== 'object' || !(Number(s.falta) > 0) || !Number.isFinite(Date.parse(s.ate))) return null;
  return { nivel: Math.max(1, Math.trunc(Number(s.nivel)) || 1), motivo: s.motivo === 'prova' ? 'prova' : 'indicios', ate: Date.parse(s.ate), acaba: agora + Number(s.falta) * 1000, contestada: s.contestada === true };
}
export const senhaBoa = s => typeof s === 'string' && s.length >= 10 && s.length <= 72 && /\p{L}/u.test(s) && /\d/.test(s);

export function criaConta({ url = SUPABASE_URL, chave = SUPABASE_CHAVE_PUBLICA, loja = globalThis.localStorage, busca = (...a) => fetch(...a), agora = () => Date.now() } = {}) {
  const le = (k, d = null) => { try { return JSON.parse(loja.getItem(k) || 'null') ?? d; } catch (_) { return d; } };
  const poe = (k, v) => { try { v === null ? loja.removeItem(k) : loja.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };
  let sessao = le(SESSAO_KEY), renovando = null, suspensa = null, adm = false;
  if (!sessao || typeof sessao.at !== 'string' || typeof sessao.rt !== 'string') sessao = null;
  const guarda = j => { sessao = { at: j.access_token, rt: j.refresh_token, fim: agora() + (Number(j.expires_in) || 3600) * 1000, id: j.user?.id || sessao?.id || '', email: j.user?.email || sessao?.email || '', ...(sessao?.numero && (!j.user?.id || j.user.id === sessao.id) ? { numero: sessao.numero } : {}) }; poe(SESSAO_KEY, sessao); return sessao; };
  const esquece = () => { sessao = null; suspensa = null; adm = false; poe(SESSAO_KEY, null); poe(REV_KEY, null); };
  async function pede(caminho, corpo, { token = null, metodo = 'POST', solto = false } = {}) {
    let r; try { r = await busca(url + caminho, { method: metodo, headers: { apikey: chave, 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: corpo === undefined ? undefined : JSON.stringify(corpo), keepalive: solto, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }); }
    catch (_) { return { ok: false, rede: true, erro: 'Sem conexão. Seu progresso continua salvo neste aparelho.' }; }
    let j = null; try { j = await r.json(); } catch (_) {}
    if (r.ok) return { ok: true, j };
    return { ok: false, status: r.status, codigo: j?.error_code || j?.code || '', erro: ERROS[j?.error_code] || (r.status === 429 ? 'Muitos pedidos. Espere um pouco.' : 'Não deu certo agora. Tente de novo.') };
  }
  async function renova() {
    if (!sessao) return false;
    return renovando ||= (async () => {
      // outra aba pode ter renovado: o token de renovação só vale uma vez
      const outra = le(SESSAO_KEY); if (outra?.rt && outra.rt !== sessao.rt && outra.fim > agora() + 60000) { sessao = outra; return true; }
      const r = await pede('/auth/v1/token?grant_type=refresh_token', { refresh_token: sessao.rt });
      if (r.ok && r.j?.access_token) { guarda(r.j); return true; }
      if (!r.rede && r.status >= 400 && r.status < 500 && r.status !== 429) esquece();
      return false;
    })().finally(() => { renovando = null; });
  }
  async function token() { if (!sessao) return null; if (sessao.fim < agora() + 60000 && !(await renova())) return null; return sessao?.at || null; }
  async function chama(fn, corpo = {}, op = {}) {
    let t = op.solto ? sessao?.at : await token(); if (!t) return { ok: false, motivo: 'sem_conta', erro: 'Entre na sua conta.' };
    let r = await pede('/rest/v1/rpc/' + fn, corpo, { token: t, ...op });
    if (!r.ok && r.status === 401 && !op.solto && await renova()) r = await pede('/rest/v1/rpc/' + fn, corpo, { token: sessao.at });
    if (!r.ok) return { ok: false, motivo: r.rede ? 'rede' : 'erro', erro: r.erro };
    const j = r.j || {}; if ('suspensao' in j || j.ok === true) suspensa = leSuspensao(j.suspensao, agora());
    return j.ok === false ? { ...j, erro: MOTIVOS[j.motivo] || 'O servidor não aceitou.' } : { ok: true, ...j };
  }
  return {
    get logado() { return !!sessao; }, get email() { return sessao?.email || ''; }, get id() { return sessao?.id || ''; }, get numero() { return sessao?.numero || ''; }, get ehAdm() { return adm; },
    /** null, ou { nivel, motivo, ate, acaba, contestada }. Só existe se o servidor disse, e some sozinha no fim do prazo. */
    get suspensao() { return sessao && suspensa && suspensa.acaba > agora() ? suspensa : null; },
    contesta: texto => chama('contestar_suspensao', { p_texto: String(texto).slice(0, 600) }), suspensoes: () => chama('adm_suspensoes'), perdoa: id => chama('adm_perdoa', { p_id: id }),
    /** Quais entradas estão ligadas no servidor (Google, Facebook, Discord). Sem rede, nenhuma: o e-mail continua valendo. */
    async provedores() { const r = await pede('/auth/v1/settings', undefined, { metodo: 'GET' }); const e = r.ok && r.j?.external || {}; return PROVEDORES.filter(p => e[p.id] === true); },
    /** Endereço para entrar pelo provedor (PKCE): o segredo fica neste aparelho e o código que volta não serve sem ele. */
    async ida(provedor, volta) {
      if (!PROVEDORES.some(p => p.id === provedor)) return null; const segredo = b64url(crypto.getRandomValues(new Uint8Array(48)));
      const prova = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segredo)))); if (!poe(PKCE_KEY, { segredo, t: agora() })) return null;
      return url + '/auth/v1/authorize?' + new URLSearchParams({ provider: provedor, redirect_to: volta, code_challenge: prova, code_challenge_method: 's256', ...(provedor === 'google' ? { prompt: 'select_account' } : {}) });
    },
    async volta(codigo) {
      const g = le(PKCE_KEY); poe(PKCE_KEY, null); if (!g?.segredo || agora() - g.t > 900000 || !/^[\w-]{8,200}$/.test(codigo || '')) return { ok: false, erro: 'A entrada demorou demais. Tente de novo.' };
      const r = await pede('/auth/v1/token?grant_type=pkce', { auth_code: codigo, code_verifier: g.segredo }); if (!r.ok || !r.j?.access_token) return { ok: false, erro: r.rede ? r.erro : 'A entrada não foi concluída. Tente de novo.' };
      poe(REV_KEY, null); sessao = null; guarda(r.j); return { ok: true };
    },
    /** Pergunta ao servidor quem é a conta e guarda o ID para mostrar mesmo sem rede. */
    async quem() { const r = await chama('minha_conta'); if (r.ok) adm = r.adm === true; if (r.ok && /^\d{9}$/.test(r.numero || '') && sessao) { sessao.numero = r.numero; poe(SESSAO_KEY, sessao); } return r; },
    async entra(email, senha) { const r = await pede('/auth/v1/token?grant_type=password', { email: String(email).trim(), password: senha }); if (r.ok && r.j?.access_token) { poe(REV_KEY, null); guarda(r.j); return { ok: true }; } return { ok: false, erro: r.erro || 'Não deu certo agora.' }; },
    async cria(email, senha, volta) {
      if (!senhaBoa(senha)) return { ok: false, erro: ERROS.weak_password };
      poe(ESPERA_KEY, { email: String(email).trim().toLowerCase(), t: agora() });
      const r = await pede('/auth/v1/signup' + (volta ? '?redirect_to=' + encodeURIComponent(volta) : ''), { email: String(email).trim(), password: senha });
      if (!r.ok) return { ok: false, erro: r.erro }; if (r.j?.access_token) { guarda(r.j); return { ok: true }; } return { ok: true, confirmar: true };
    },
    /** A resposta é sempre a mesma: não revela se o e-mail tem conta. */
    async esqueci(email, volta) { const r = await pede('/auth/v1/recover' + (volta ? '?redirect_to=' + encodeURIComponent(volta) : ''), { email: String(email).trim() }); return r.rede || r.status === 429 ? { ok: false, erro: r.erro } : { ok: true }; },
    async trocaSenha(senha) { if (!senhaBoa(senha)) return { ok: false, erro: ERROS.weak_password }; const t = await token(); if (!t) return { ok: false, erro: 'O link venceu. Peça outro.' }; const r = await pede('/auth/v1/user', { password: senha }, { token: t, metodo: 'PUT' }); return r.ok ? { ok: true } : { ok: false, erro: r.erro }; },
    /** Link do e-mail: o crachá vem depois do #, é conferido no servidor e sai da barra de endereço. */
    async doLink(hash) {
      const p = new URLSearchParams(String(hash || '').replace(/^#/, '')), at = p.get('access_token'), rt = p.get('refresh_token'); if (!at || !rt) return null;
      const r = await pede('/auth/v1/user', undefined, { token: at, metodo: 'GET' }); if (!r.ok || !r.j?.id) return null;
      // Um link feito por outra pessoa abriria a conta DELA aqui. Só entra sozinho o e-mail que foi cadastrado neste aparelho.
      const espera = le(ESPERA_KEY), meu = espera && agora() - espera.t < 172800000 && espera.email === String(r.j.email || '').toLowerCase(); poe(ESPERA_KEY, null);
      if (!meu && p.get('type') !== 'recovery') return 'confirmado';
      poe(REV_KEY, null); guarda({ access_token: at, refresh_token: rt, expires_in: p.get('expires_in'), user: r.j }); return p.get('type') === 'recovery' ? 'senha' : 'entrou';
    },
    async sai() { const t = sessao?.at; esquece(); if (t) await pede('/auth/v1/logout?scope=local', {}, { token: t }); },
    async adm() { const r = await this.quem(); return r.ok === true && r.adm === true; },
    async apaga() { const r = await chama('apagar_minha_conta'); if (r.ok) esquece(); return r.motivo === 'entre_de_novo' ? { ok: false, erro: 'Por segurança, saia, entre de novo e repita.' } : r; },
    chama, le, poe
  };
}

/** Junta o que está salvo neste aparelho. */
export function pacoteLocal(loja) {
  let dados = null; try { dados = JSON.parse(loja.getItem(PROGRESSO_KEY) || 'null'); } catch (_) {}
  const extras = {}; for (let i = 0; i < loja.length; i++) { const k = loja.key(i); if (EXTRA_RE.test(k)) { const v = loja.getItem(k); if (v && v.length <= 24000) extras[k] = v; } }
  return dados && typeof dados === 'object' && !Array.isArray(dados) ? { dados, extras } : null;
}
export function aplicaLocal(loja, save) {
  const some = []; for (let i = 0; i < loja.length; i++) { const k = loja.key(i); if (EXTRA_RE.test(k)) some.push(k); } for (const k of some) loja.removeItem(k);
  for (const [k, v] of Object.entries(save.extras || {})) if (EXTRA_RE.test(k) && typeof v === 'string') loja.setItem(k, v);
  loja.setItem(PROGRESSO_KEY, JSON.stringify(save.dados));
}
/** Ao sair da conta o progresso dela sai do aparelho (já está na nuvem): quem entrar depois não leva o jogo dos outros. */
export function limpaLocal(loja) { const some = [PROGRESSO_KEY]; for (let i = 0; i < loja.length; i++) { const k = loja.key(i); if (EXTRA_RE.test(k)) some.push(k); } for (const k of some) loja.removeItem(k); }
/** Marca do conteúdo (sem o relógio), para não gravar o que não mudou. */
export function marca(p) { const { updatedAt, playSeconds, ...d } = p.dados; const s = JSON.stringify([d, Object.keys(p.extras).filter(k => !/clock|clima|lugar/.test(k)).sort().map(k => [k, p.extras[k]])]); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + ':' + s.length; }

/**
 * Mantém aparelho e nuvem iguais. `pergunta({nuvem, aqui})` resolve 'nuvem' ou 'aqui' quando os dois andaram separados.
 * `corrige({coins,xp})` avisa o jogo quando o servidor cortou valores; `recarrega()` reinicia o jogo com o save da nuvem.
 */
export function criaSincronia({ conta, loja = globalThis.localStorage, pergunta, corrige = () => {}, recarrega = () => {}, avisa = () => {}, agora = () => Date.now() }) {
  let ocupado = false, proximo = 0, recusas = 0;
  const rev = () => { const r = conta.le(REV_KEY); return r && r.id === conta.id ? r : null; }, poeRev = (n, m) => conta.poe(REV_KEY, { id: conta.id, rev: n, marca: m });
  const usaNuvem = s => { aplicaLocal(loja, s); const p = pacoteLocal(loja); poeRev(s.revisao, marca(p)); recarrega(); return 'nuvem'; };
  async function manda(p, r, op) {
    const q = await conta.chama('salvar_save', { p_dados: p.dados, p_extras: p.extras, p_revisao: r }, op);
    if (q.ok) { recusas = 0; const cortou = Number(p.dados.coins) > q.moedas || Number(p.dados.xp) > q.xp; if (cortou) { p.dados.coins = q.moedas; p.dados.xp = q.xp; try { loja.setItem(PROGRESSO_KEY, JSON.stringify({ ...JSON.parse(loja.getItem(PROGRESSO_KEY)), coins: q.moedas, xp: q.xp })); } catch (_) {} corrige({ coins: q.moedas, xp: q.xp }); } poeRev(q.revisao, marca(p)); avisa(q.suspensao ? 'suspensa' : 'salvo'); return 'salvo'; }
    if (q.motivo === 'suspensa') { proximo = agora() + 60000; avisa('suspensa', q.erro); return 'suspensa'; }
    if (q.motivo === 'outro_aparelho' && q.save) return decide(q.save);
    if (!['rede', 'devagar', 'sem_conta', 'erro'].includes(q.motivo)) recusas++;
    proximo = agora() + Math.min(600000, 30000 * 2 ** Math.min(recusas, 5)); avisa(q.motivo === 'rede' ? 'rede' : 'recusado', q.erro); return q.motivo;
  }
  async function decide(nuvem) {
    const aqui = pacoteLocal(loja); if (!aqui || !(Number(aqui.dados.questStep) > 0)) return usaNuvem(nuvem);
    if (marca(aqui) === marca({ dados: { ...aqui.dados, ...nuvem.dados }, extras: { ...aqui.extras, ...nuvem.extras } })) { poeRev(nuvem.revisao, marca(aqui)); return 'igual'; }
    return (await pergunta({ nuvem: nuvem.dados, aqui: aqui.dados })) === 'aqui' ? manda(aqui, nuvem.revisao) : usaNuvem(nuvem);
  }
  return {
    /** Ao abrir o jogo ou entrar na conta. */
    async abre() {
      if (!conta.logado || ocupado) return 'fora'; ocupado = true;
      try {
        const q = await conta.chama('carregar_save'); if (!q.ok) { avisa(q.motivo === 'rede' || q.motivo === 'suspensa' ? q.motivo : 'recusado', q.erro); return q.motivo; }
        if (loja.getItem(ZERA_KEY) && q.save) { const z = await conta.chama('recomecar_save', { p_revisao: q.save.revisao }); if (z.ok) { loja.removeItem(ZERA_KEY); poeRev(z.revisao, ''); return 'zerado'; } }
        loja.removeItem(ZERA_KEY);
        const p = pacoteLocal(loja); if (!q.save) return p ? manda(p, null) : 'vazio';
        const r = rev(); if (r && r.rev === q.save.revisao && p) return marca(p) === r.marca ? 'igual' : manda(p, r.rev);
        return decide(q.save);
      } finally { ocupado = false; }
    },
    /** De tempos em tempos e ao sair da página. */
    async grava({ solto = false, ja = false } = {}) {
      if (!conta.logado || ocupado || (!ja && agora() < proximo)) return 'espera'; const p = pacoteLocal(loja), r = rev(); if (!p || !r) return 'espera';
      if (marca(p) === r.marca) return 'igual'; if (solto && JSON.stringify(p).length > 60000) return 'espera';
      ocupado = true; proximo = agora() + 45000; try { return await manda(p, r.rev, { solto }); } finally { ocupado = false; }
    }
  };
}

/** Tira da barra de endereço os parâmetros de teste de quem não é administrador. Devolve true se tirou algo. */
export async function guardaParametros({ local = location, historia = history, conta = criaConta() } = {}) {
  const p = new URLSearchParams(local.search), ruins = [...p.keys()].filter(k => PARAM_ADM.test(k));
  if (!ruins.length || ehLocal(local.hostname)) return false;
  if (conta.logado && await conta.adm()) return false;
  for (const k of ruins) p.delete(k);
  historia.replaceState(historia.state, '', local.pathname + (p.toString() ? '?' + p : '')); return true;
}
