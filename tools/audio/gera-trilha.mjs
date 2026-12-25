/**
 * Mod 471 — pede as faixas que faltam ao ElevenLabs, uma vez cada, e guarda o original em work/trilha/ (fora do Git).
 *   node tools/audio/gera-trilha.mjs                mostra o plano e os minutos, SEM gastar
 *   node tools/audio/gera-trilha.mjs tema gelo      gera só essas (gasta crédito)
 * A chave vem da variável ELEVENLABS_API_KEY; nunca de arquivo, argumento ou chat. Faixa que já existe não é refeita.
 * As referências do criador entram como descrição (instrumento, andamento, espaço), nunca pelo nome: nada é copiado.
 */
import fs from 'node:fs'; import path from 'node:path';
const NAO = ['vocals', 'singing', 'lyrics', 'choir words', 'EDM drop', 'risers every bar', 'clipping', 'brickwall limiting', 'harsh highs', 'generic epic trailer', 'cheesy orchestral hits', 'constant cymbal crashes', 'stock music'];
const MOTIVO = 'recurring six-note motif D F E A G E, stated clearly then varied';
const c = (nome, s, pos, neg = []) => ({ text: `[${nome}]`, duration_ms: s * 1000, positive_styles: ['instrumental', ...pos], negative_styles: [...NAO, ...neg] });
export const FAIXAS = {
  // menu: mistério com calor, melodia que se assobia
  tema: { bpm: 84, laco: true, chunks: [
    c('Intro', 14, ['mysterious folk-tale theme', '84 bpm', 'D minor', 'solo felt piano and plucked nylon guitar', 'upright bass', 'music box far away', 'warm room, intimate, lots of space', 'soft dynamics']),
    c('Theme', 34, [MOTIVO, 'melody on low whistle-like flute', 'pizzicato strings answering', 'brushed hand percussion', 'curious and slightly dangerous', 'memorable hummable melody']),
    c('Variation', 34, ['same motif lower on cello', 'nostalgic analog synth pad with slow tape wobble', 'harmony moves to B flat major then A', 'bittersweet', 'gentle build']),
    c('Return', 28, ['theme returns with full small ensemble', 'then thins out to guitar and piano', 'ends on the same texture as the intro, loopable'])] },
  // loja: capela na mata, conversa por cima
  loja: { bpm: 72, laco: true, chunks: [
    c('A', 40, ['small forest chapel, night', '72 bpm', 'A dorian', 'harmonium drone', 'kalimba and nylon guitar', 'sparse, room for dialogue', 'cozy but secretive', 'low dynamics', 'no drums']),
    c('B', 40, ['six-note motif hinted by celesta', 'soft bowed psaltery', 'warm double bass', 'little pauses and breaths', 'returns to opening texture, loopable'])] },
  // lutas: percussão de mão e corda pinçada, com respiros; duas de caráter diferente
  luta1: { bpm: 104, laco: true, chunks: [
    c('Groove', 28, ['martial duel music', '104 bpm', 'D phrygian', 'deep frame drums and taiko played tight', 'plucked lute riff with swagger', 'dry punchy low percussion', 'syncopated groove', 'dark bass drone']),
    c('Lead', 36, ['bamboo flute melody with bends', 'call and response with the lute', 'electronic sub bass underneath', 'tension with space between phrases']),
    c('Break', 18, ['drums drop to a single frame drum', 'low bowed string tension', 'breathing space']),
    c('Return', 34, ['full groove returns with a new counter-melody', 'steady energy', 'ends exactly like the opening groove, loopable'])] },
  luta2: { bpm: 92, laco: true, chunks: [
    c('Riff', 30, ['shadow duel', '92 bpm half-time', 'E minor', 'distorted low cello ostinato', 'wood blocks and metal scrapes as percussion', 'heavy but uncluttered', 'nostalgic detuned synth lead', 'tape saturation, warm not harsh']),
    c('Melody', 36, ['aching synth melody over halftime drums', 'plucked zither countermelody', 'dark hopeful harmony']),
    c('Void', 16, ['drums stop, reversed piano and breath-like textures']),
    c('Return', 34, ['riff and melody together, slightly bigger', 'ends like the opening riff, loopable'])] },
  elite: { bpm: 116, laco: true, chunks: [
    c('Threat', 24, ['mini-boss duel', '116 bpm', 'C minor', 'relentless low hand drums', 'growling bass clarinet and contrabass', 'anvil accents, rare', 'menacing ostinato in 7 and 5']),
    c('Clash', 38, ['bold brass-like synth theme based on the six-note motif in minor', 'fast plucked lute runs', 'strong downbeats', 'no clutter in the highs']),
    c('Turn', 20, ['sudden half-time, single drum and low choir-like pad without voices']),
    c('Return', 34, ['full intensity, new harmony', 'ends like the opening threat, loopable'])] },
  // lugares: tocam uma vez e dão lugar ao silêncio
  brasa: { bpm: 66, laco: false, chunks: [c('Ash', 45, ['volcanic mining town, people in debt', '66 bpm', 'F minor', 'bowed metal, duduk-like reed', 'slow heartbeat drum', 'warm low strings', 'sorrowful and dignified', 'very sparse']), c('Ember', 40, ['reed melody opens into major for a moment', 'soft guitar', 'fades into silence'])] },
  gelo: { bpm: 60, laco: false, chunks: [c('Snow', 45, ['snowed-in silent city', '60 bpm', 'B minor', 'glass harmonica, felt piano single notes', 'far cello', 'long reverb', 'lonely, beautiful', 'long silences between notes']), c('Breath', 40, ['six-note motif on celesta, very slow', 'thin string harmonics', 'fades into silence'])] },
  areia: { bpm: 76, laco: false, chunks: [c('Road', 45, ['endless desert road at dusk', '76 bpm', 'G phrygian dominant', 'oud and frame drum', 'warm analog synth drone', 'wide stereo, hopeful fatigue', 'sparse']), c('Horizon', 45, ['fretless bass melody', 'ney-like flute answers', 'subtle nostalgic synth', 'fades into silence'])] }
};
export const segundos = f => f.chunks.reduce((n, x) => n + x.duration_ms / 1000, 0);
if (process.argv[1] && /gera-trilha\.mjs$/.test(process.argv[1])) {
  const pedidas = process.argv.slice(2), dir = path.resolve('work/trilha'); let tot = 0;
  for (const [n, f] of Object.entries(FAIXAS)) { tot += segundos(f); console.log(n.padEnd(6), segundos(f) + ' s', f.bpm + ' bpm', fs.existsSync(path.join(dir, n + '.mp3')) ? 'já gerada' : 'falta'); }
  console.log('total', (tot / 60).toFixed(1), 'min'); if (!pedidas.length) process.exit(0);
  const chave = process.env.ELEVENLABS_API_KEY; if (!chave) throw Error('falta a variável ELEVENLABS_API_KEY'); fs.mkdirSync(dir, { recursive: true });
  for (const n of pedidas) {
    const f = FAIXAS[n], sai = path.join(dir, n + '.mp3'); if (!f) throw Error('faixa desconhecida: ' + n); if (fs.existsSync(sai)) { console.log(n, 'já existe, não gasta de novo'); continue; }
    const r = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_48000_192', { method: 'POST', headers: { 'xi-api-key': chave, 'content-type': 'application/json' }, body: JSON.stringify({ model_id: 'music_v2_5', composition_plan: { chunks: f.chunks } }) });
    if (!r.ok) { console.error(n, r.status, (await r.text()).slice(0, 400)); process.exitCode = 1; break; } // para na primeira falha: não insiste gastando
    fs.writeFileSync(sai, Buffer.from(await r.arrayBuffer())); console.log(n, 'ok', Math.round(fs.statSync(sai).size / 1024) + ' KB');
  }
}
