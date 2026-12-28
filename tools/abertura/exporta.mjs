/**
 * Mod 484 — do mestre gravado por renderiza.mjs aos arquivos do jogo: dissolve a sobra do começo no fim (a volta fica sem
 * emenda), põe brilho em volta das luzes, cor de cinema e bordas mais escuras, e gera três tamanhos mais a capa. Sem som: a
 * música é um arquivo à parte (som.mjs), para repetir sem buraco.
 *   node tools/abertura/exporta.mjs <node_modules> <mestre.mp4>
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { VOLTA } from './chefes-vivos.mjs';
const DOBRA = 2, [nm, mestre] = process.argv.slice(2), ffmpeg = createRequire(path.resolve(nm) + '/')('ffmpeg-static'), pasta = 'assets/abertura/';
const roda = a => new Promise((ok, no) => spawn(ffmpeg, ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' }).on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()));
const SEM_EMENDA = `split=2[x][y];[x]trim=start=${DOBRA},setpts=PTS-STARTPTS,settb=1/60[A];[y]trim=end=${DOBRA},setpts=PTS-STARTPTS,settb=1/60[B];[A][B]xfade=transition=fade:duration=${DOBRA}:offset=${VOLTA - DOBRA}`;
// brilho: só o que passa de ~60% de luz, borrado em dois tamanhos, somado como luz (screen)
const COR = "format=gbrp,split=3[a][b][c];[b]scale=iw/4:-2,curves=all='0/0 .56/0 1/1',gblur=sigma=7,scale=1920:1080:flags=bicubic[b1];[c]scale=iw/8:-2,curves=all='0/0 .62/0 1/1',gblur=sigma=16,scale=1920:1080:flags=bicubic[c1];[a][b1]blend=all_mode=screen:all_opacity=.55[d];[d][c1]blend=all_mode=screen:all_opacity=.45,curves=all='0/0 .08/.095 .3/.36 .65/.73 1/1',vignette=angle=PI/6.4";
const h264 = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart'];
await roda(['-i', mestre, '-filter_complex', `[0:v]${SEM_EMENDA},${COR},split=4[g][p][m][f];[g]format=yuv420p[g1];[p]tmix=frames=2,fps=30,scale=1280:720:flags=lanczos,format=yuv420p[p1];[m]tmix=frames=2,fps=30,scale=854:480:flags=lanczos,format=yuv420p[m1];[f]trim=end_frame=1[f1]`,
  '-map', '[g1]', ...h264, '-profile:v', 'high', '-level', '4.2', '-crf', '25', '-maxrate', '4600k', '-bufsize', '9200k', '-g', '120', pasta + 'abertura-1080.mp4',
  '-map', '[p1]', ...h264, '-profile:v', 'high', '-level', '3.1', '-crf', '26', '-maxrate', '1700k', '-bufsize', '3400k', '-g', '60', pasta + 'abertura-720.mp4',
  '-map', '[m1]', ...h264, '-profile:v', 'main', '-level', '3.0', '-crf', '27', '-maxrate', '750k', '-bufsize', '1500k', '-g', '60', pasta + 'abertura-480.mp4',
  '-map', '[f1]', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', pasta + 'capa.webp']);
