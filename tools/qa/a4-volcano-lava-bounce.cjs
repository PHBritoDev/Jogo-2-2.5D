const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

const baseDir = process.env.BASE_DIR;
const candidateDir = process.env.CANDIDATE_DIR;
const outputDir = process.env.OUTPUT_DIR || path.join(candidateDir, 'artifacts', 'a4-volcano-lava-bounce');
if (!baseDir || !candidateDir) throw new Error('BASE_DIR e CANDIDATE_DIR são obrigatórios.');
fs.mkdirSync(outputDir, { recursive: true });
const videoDir = path.join(outputDir, 'video');
fs.mkdirSync(videoDir, { recursive: true });

const harness = path.join(candidateDir, 'tools', 'qa', 'a4-volcano-lava-bounce.html');
const baselineHarness = path.join(baseDir, 'tools', 'qa', 'a4-volcano-lava-bounce.html');
fs.mkdirSync(path.dirname(baselineHarness), { recursive: true });
fs.copyFileSync(harness, baselineHarness);

function startServer(directory, port) {
  const child = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', directory], { stdio: 'ignore' });
  child.on('error', error => { throw error; });
  return child;
}
async function waitForServer(url) {
  for (let i = 0; i < 80; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 125));
  }
  throw new Error('Servidor local não iniciou: ' + url);
}
function imageDiff(aPath, bPath) {
  const a = PNG.sync.read(fs.readFileSync(aPath));
  const b = PNG.sync.read(fs.readFileSync(bPath));
  if (a.width !== b.width || a.height !== b.height) throw new Error('Resoluções A/B diferentes.');
  const values = new Float32Array(a.width * a.height);
  let sum = 0, max = 0, changed = 0;
  for (let p = 0, i = 0; p < a.data.length; p += 4, i++) {
    const d = (Math.abs(a.data[p] - b.data[p]) + Math.abs(a.data[p + 1] - b.data[p + 1]) + Math.abs(a.data[p + 2] - b.data[p + 2])) / 3;
    values[i] = d;
    sum += d;
    if (d > 1) changed++;
    if (d > max) max = d;
  }
  values.sort();
  return {
    meanRGB: Number((sum / values.length).toFixed(5)),
    p95RGB: Number(values[Math.floor(values.length * .95)].toFixed(3)),
    maxRGB: Number(max.toFixed(3)),
    changedPixelsPct: Number((changed / values.length * 100).toFixed(3))
  };
}
async function runVersion(browser, label, port, threeRoot) {
  const context = await browser.newContext({
    viewport: { width: 960, height: 540 },
    recordVideo: label === 'control' ? undefined : { dir: videoDir, size: { width: 960, height: 540 } }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('requestfailed', request => {
    const failure = request.failure();
    if (failure && failure.errorText && !failure.errorText.includes('ERR_ABORTED')) errors.push(request.url() + ' — ' + failure.errorText);
  });
  const prefix = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
  await page.route(prefix + '**', route => {
    const url = new URL(route.request().url());
    const relative = url.pathname.split('/three@0.160.0/')[1];
    const file = path.join(threeRoot, relative || '');
    if (!relative || !fs.existsSync(file)) {
      errors.push('Three.js local asset ausente: ' + relative);
      return route.abort();
    }
    return route.fulfill({ path: file, contentType: relative.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' });
  });
  // The published baseline may already contain bounce lighting. For the
  // optical control, build the same masonry without its optional lava clock.
  if (label === 'control') {
    await page.route(/\/volcano-cave-masonry\.js(?:\?|$)/, async route => {
      const original = new URL(route.request().url());
      if (original.searchParams.has('with-clock')) return route.continue();
      original.searchParams.set('with-clock', '1');
      const source = JSON.stringify(original.href);
      await route.fulfill({
        contentType: 'text/javascript',
        body: `export * from ${source};
          import { masonry as build } from ${source};
          export function masonry(T, group, seed, palette) {
            return build(T, group, seed, { ...palette, clock: null });
          }`
      });
    });
  }
  const video = page.video();
  try {
    await page.goto('http://127.0.0.1:' + port + '/tools/qa/a4-volcano-lava-bounce.html', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.a4VolcanoReady === true || !!window.a4VolcanoError, null, { timeout: 60000 });
    const harnessError = await page.evaluate(() => window.a4VolcanoError);
    if (harnessError) throw new Error(label + ' harness: ' + harnessError);
    const captured = await page.evaluate(() => window.a4VolcanoCaptureFrames());
    const metrics = [];
    for (const frame of captured.frames) {
      const file = path.join(outputDir, label + '-' + frame.key + '-' + frame.now + '.png');
      fs.writeFileSync(file, Buffer.from(frame.data.split(',')[1], 'base64'));
      metrics.push({ key: frame.key, now: frame.now, file, metrics: frame.metrics });
    }
    if (video) await page.evaluate(() => window.a4VolcanoAnimate(2400));
    return { label, report: captured.report, frames: metrics, errors };
  } finally {
    await context.close();
    if (video) await video.saveAs(path.join(outputDir, label + '.webm'));
  }
}
async function main() {
  const baseSha = process.env.BASE_SHA && process.env.BASE_SHA !== 'main' ? process.env.BASE_SHA : execFileSync('git', ['-C', baseDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const candidateSha = process.env.CANDIDATE_SHA || execFileSync('git', ['-C', candidateDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const baseServer = startServer(baseDir, 4263);
  const candidateServer = startServer(candidateDir, 4264);
  let browser;
  try {
    await Promise.all([
      waitForServer('http://127.0.0.1:4263/tools/qa/a4-volcano-lava-bounce.html'),
      waitForServer('http://127.0.0.1:4264/tools/qa/a4-volcano-lava-bounce.html')
    ]);
    const threeRoot = path.resolve(path.dirname(require.resolve('three')), '..');
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const baseline = await runVersion(browser, 'baseline', 4263, threeRoot);
    const candidate = await runVersion(browser, 'candidate', 4264, threeRoot);
    const control = await runVersion(browser, 'control', 4264, threeRoot);
    const comparisons = {};
    const publishedDelta = {};
    const budget = {};
    const gateFailures = [];
    for (const key of ['overlook-1000', 'overlook-1500', 'upper-gallery-2000', 'grove-2500', 'spine-3000', 'falls-3500', 'stair-4000', 'seam-lower-4500', 'seam-center-4500', 'seam-upper-4500']) {
      const a = baseline.frames.find(frame => frame.key + '-' + frame.now === key);
      const b = candidate.frames.find(frame => frame.key + '-' + frame.now === key);
      const unlit = control.frames.find(frame => frame.key + '-' + frame.now === key);
      if (!a || !b || !unlit) throw new Error('Captura ausente: ' + key);
      comparisons[key] = imageDiff(unlit.file, b.file);
      publishedDelta[key] = imageDiff(a.file, b.file);
      // O reflexo não pode custar nada: mesma cena com e sem ele (controle) tem que dar números iguais.
      // Contra a base vale um teto de crescimento, porque o cenário da caverna pode mudar de propósito (Mod 462).
      const c = unlit.metrics, m = b.metrics, o = a.metrics;
      budget[key] = {
        callsEqual: c.calls === m.calls,
        trianglesEqual: c.triangles === m.triangles,
        geometriesEqual: c.geometries === m.geometries,
        texturesEqual: c.textures === m.textures,
        growthOk: m.calls <= o.calls + 3 && m.triangles <= o.triangles * 1.15 && m.geometries <= o.geometries + 3 && m.textures <= o.textures + 1,
        baseline: o,
        control: c,
        candidate: m
      };
      if (!budget[key].callsEqual || !budget[key].trianglesEqual || !budget[key].geometriesEqual || !budget[key].texturesEqual || !budget[key].growthOk) {
        gateFailures.push('Orçamento de renderização mudou em ' + key + ': ' + JSON.stringify(budget[key]));
      }
    }
    const pulseDelta = version => imageDiff(
      version.frames.find(frame => frame.key === 'overlook' && frame.now === 1000).file,
      version.frames.find(frame => frame.key === 'overlook' && frame.now === 1500).file
    );
    const temporal = { baseline: pulseDelta(baseline), candidate: pulseDelta(candidate), control: pulseDelta(control) };
    const temporalGainRGB = Number((temporal.candidate.meanRGB - temporal.control.meanRGB).toFixed(5));
    if (comparisons['overlook-1000'].meanRGB < 5.5 || comparisons['overlook-1000'].changedPixelsPct < 30) {
      gateFailures.push('Bounce localizado ainda pouco legível no Santuário: ' + JSON.stringify(comparisons['overlook-1000']));
    }
    if (comparisons['upper-gallery-2000'].meanRGB < 4.3 || comparisons['upper-gallery-2000'].changedPixelsPct < 20) {
      gateFailures.push('Bounce insuficiente na galeria superior: ' + JSON.stringify(comparisons['upper-gallery-2000']));
    }
    if (comparisons['grove-2500'].meanRGB > .03 || comparisons['grove-2500'].changedPixelsPct > .05 ||
        comparisons['spine-3000'].meanRGB > .03 || comparisons['spine-3000'].changedPixelsPct > .05) {
      gateFailures.push('Bounce escapou do Santuário: ' + JSON.stringify({ grove: comparisons['grove-2500'], spine: comparisons['spine-3000'] }));
    }
    const litFrames = ['overlook-1000', 'overlook-1500', 'upper-gallery-2000', 'falls-3500', 'stair-4000', 'seam-lower-4500', 'seam-center-4500', 'seam-upper-4500'];
    const excessiveFrames = litFrames.filter(key => comparisons[key].p95RGB > 20);
    if (excessiveFrames.length) {
      gateFailures.push('P95 de bounce excede 20 em: ' + JSON.stringify(Object.fromEntries(excessiveFrames.map(key => [key, comparisons[key]]))));
    }
    if (temporalGainRGB < .08) {
      gateFailures.push('Pulsação dinâmica insuficiente frente ao controle sem pulso: ' + temporalGainRGB);
    }
    if (baseline.errors.length || candidate.errors.length || control.errors.length) {
      gateFailures.push('Erros de browser/GLSL: ' + JSON.stringify({ baseline: baseline.errors, candidate: candidate.errors, control: control.errors }));
    }
    const report = {
      baseSha,
      candidateSha,
      renderer: 'Chromium WebGL / SwiftShader',
      viewport: '960x540',
      baseline: { report: baseline.report, errors: baseline.errors },
      candidate: { report: candidate.report, errors: candidate.errors },
      control: { report: control.report, errors: control.errors },
      gateThresholds: { overlookMeanRGB: 5.5, upperGalleryMeanRGB: 4.3, temporalGainRGB: .08, maxP95RGB: 20, sourceBlendZ: [127, 143], changedPixelsPct: { overlook: 30, upperGallery: 20 } },
      imageDelta: publishedDelta,
      bounceAgainstControl: comparisons,
      temporalDelta: temporal,
      temporalGainRGB,
      renderBudget: budget,
      gateFailures,
      ok: gateFailures.length === 0
    };
    fs.writeFileSync(path.join(outputDir, 'report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (gateFailures.length) throw new Error('A/B gate failure: ' + gateFailures.join(' | '));
  } finally {
    if (browser) await browser.close();
    baseServer.kill();
    candidateServer.kill();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
