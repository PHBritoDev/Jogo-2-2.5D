/**
 * Mod 484 — do mestre gravado por renderiza.mjs aos arquivos do jogo: brilho em volta das luzes, cor de cinema, bordas mais
 * escuras e as duas versões (1080p a 60 quadros e 720p a 30, com o borrado natural de movimento), mais a capa.
 *
 *   node tools/abertura/exporta.mjs <node_modules> <mestre.mp4> <som.wav> [segundo da capa]
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
const [nm, mestre, som, capa = '40'] = process.argv.slice(2), ffmpeg = createRequire(path.resolve(nm) + '/')('ffmpeg-static'), pasta = 'assets/abertura/';
const roda = a => new Promise((ok, no) => spawn(ffmpeg, ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' }).on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()));
// brilho: só o que passa de ~62% de luz, borrado em dois tamanhos, somado como luz (screen)
const COR = "format=gbrp,split=3[a][b][c];[b]scale=iw/4:-2,curves=all='0/0 .58/0 1/1',gblur=sigma=7,scale=1920:1080:flags=bicubic[b1];[c]scale=iw/8:-2,curves=all='0/0 .66/0 1/1',gblur=sigma=16,scale=1920:1080:flags=bicubic[c1];[a][b1]blend=all_mode=screen:all_opacity=.5[d];[d][c1]blend=all_mode=screen:all_opacity=.42,curves=all='0/0 .1/.105 .3/.33 .65/.7 1/1',vignette=angle=PI/6.2";
const h264 = ['-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', '-c:a', 'aac', '-ar', '48000', '-shortest'];
await roda(['-i', mestre, '-i', som, '-filter_complex', `[0:v]${COR},split=2[g][p];[g]format=yuv420p[g1];[p]tmix=frames=2,fps=30,scale=1280:720:flags=lanczos,format=yuv420p[p1]`,
  '-map', '[g1]', '-map', '1:a', ...h264, '-b:a', '160k', '-level', '4.2', '-crf', '26', '-maxrate', '4600k', '-bufsize', '9200k', '-g', '120', pasta + 'abertura-1080.mp4',
  '-map', '[p1]', '-map', '1:a', ...h264, '-b:a', '112k', '-level', '3.1', '-crf', '27', '-maxrate', '1700k', '-bufsize', '3400k', '-g', '60', pasta + 'abertura-720.mp4']);
await roda(['-ss', capa, '-i', pasta + 'abertura-1080.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', pasta + 'capa.webp']);
