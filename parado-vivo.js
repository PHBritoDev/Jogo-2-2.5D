/**
 * Parado de verdade para chefe sem clipe de parado (Mod 523). Antes, o "parado" do VORGAZHEK, do ZAR'KHAEL e da Ganância era o
 * começo de um golpe repetido 4 ou 5 vezes por segundo: a espada tremia sem parar. Aqui a pose fica firme e só o corpo respira:
 * dois fôlegos por volta, peito e ombros primeiro, braços e cabeça com atraso, e um olhar lento de lado.
 */
const OSSOS = [ // [osso, eixo x, eixo y, eixo z (graus), atraso]
  [/^(mixamorig)?(chest|spine1|spine01)$/i, 1.7, .5, 0, 0], [/^(mixamorig)?(upperchest|spine2|spine02)$/i, 1.3, .7, 0, .08],
  [/^(mixamorig)?neck$/i, -.9, .8, 0, .16], [/^(mixamorig)?head$/i, -1.1, 2.6, .5, .22],
  [/^(mixamorig)?leftshoulder$/i, .5, 0, 1.3, .06], [/^(mixamorig)?rightshoulder$/i, .5, 0, -1.3, .06],
  [/^(mixamorig)?(leftupperarm|leftarm)$/i, 1.6, 0, .7, .14], [/^(mixamorig)?(rightupperarm|rightarm)$/i, 1.1, 0, -.6, .14],
  [/^(mixamorig)?(leftlowerarm|leftforearm)$/i, 1.3, 0, 0, .24], [/^(mixamorig)?(rightlowerarm|rightforearm)$/i, .8, 0, 0, .24]];
/** `quadro` = quadro (30 por segundo) do clipe `de` que vira a pose; `volta` em segundos. */
export function paradoVivo(T, de, nome, quadro = 0, { volta = 7.2, forca = 1 } = {}) {
  if (!de) return null;
  const N = 36, tempos = Array.from({ length: N + 1 }, (_, i) => i / N * volta), q = new T.Quaternion(), d = new T.Quaternion(), e = new T.Euler(), R = Math.PI / 180 * forca;
  const trilhas = de.tracks.map(t => {
    const base = Array.from(t.createInterpolant ? t.createInterpolant(new Float32Array(t.getValueSize())).evaluate(quadro / 30) : t.values.slice(0, t.getValueSize()));
    const m = /^(.*)\.quaternion$/.exec(t.name), osso = m && OSSOS.find(o => o[0].test(m[1].replace(/[:_]/g, '')));
    if (!osso) return new t.constructor(t.name, [0, volta], [...base, ...base]);
    const v = [];
    for (let i = 0; i <= N; i++) { const f = i / N * Math.PI * 2, ar = Math.sin(f * 2 - osso[4] * 6.283), lado = Math.sin(f - osso[4] * 3.1); e.set(osso[1] * ar * R, osso[2] * lado * R, osso[3] * ar * R); q.fromArray(base).normalize().multiply(d.setFromEuler(e)); v.push(q.x, q.y, q.z, q.w); }
    return new T.QuaternionKeyframeTrack(t.name, tempos, v);
  });
  return new T.AnimationClip(nome, volta, trilhas);
}
