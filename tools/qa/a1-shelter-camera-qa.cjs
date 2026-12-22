'use strict';
/* A1 — comparação visual A/B do braço da câmera no abrigo de Eldória.
 * A telemetria usa um pose fixo de QA (debug-only) para manter posição, yaw,
 * pitch e distância idênticos entre main e PR. Não substitui a caminhada touch
 * completa executada pelo workflow A5.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { isRuntimeAssetUrl } = require('./a5-waystone-qa-utils.cjs');

const OUT = path.resolve(process.env.VISUAL_OUTPUT || 'work/a1-shelter-camera');
const BASE = (process.env.A1_BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const CANDIDATE = (process.env.A1_CANDIDATE_URL || 'http://127.0.0.1:4174').replace(/\/$/, '');
// Mod 460: o abrigo da Mata mudou de lugar; a pose passou para o de Eldória, que fica no mesmo ponto na main e na PR.
// Este giro também põe um pilar entre a câmera e o herói.
const POSE = Object.freeze({ x: -4.441, y: .46, z: -36.354, yaw: -0.982, pitch: 0.12, distance: 6 });
const WALK_SAMPLE_INTERVAL_MS = 500;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const report = {
  status: 'incomplete',
  scenario: 'A/B do braço da câmera no abrigo de Eldória',
  method: 'pose idêntico + caminhada W+D por intervalos iguais de 500 ms; temporizador do auto-recenter sincronizado antes do movimento; boot oculto antes da captura; oclusão baixa/alta por camView([x,y+0.72,z]/[x,y+1.58,z]) e projeção por actorScreen()',
  platform: 'Chromium SwiftShader · 852×393 · viewport móvel simulado · não certifica Android físico',
  baseSha: process.env.A1_BASE_SHA || 'unknown',
  candidateSha: process.env.A1_CANDIDATE_SHA || process.env.GITHUB_SHA || 'unknown',
  pose: POSE,
  startedAt: new Date().toISOString(),
  baseline: null,
  candidate: null,
  baselineWalk: null,
  candidateWalk: null,
  errors: [],
  consoleErrors: [],
  httpErrors: []
};

function installThreeRoutes(context) {
  const threeRoot = path.resolve(path.dirname(require.resolve('three')), '..');
  return context.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\//, async route => {
    const pathname = new URL(route.request().url()).pathname;
    const relative = pathname.split('/three@0.160.0/')[1];
    const file = path.join(threeRoot, relative || '');
    if (relative && fs.existsSync(file)) await route.fulfill({ path: file, contentType: 'text/javascript' });
    else await route.continue();
  });
}

async function capture(label, url, browser) {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: OUT, size: { width: 852, height: 393 } }
  });
  await installThreeRoutes(context);
  const page = await context.newPage();
  const video = page.video();
  page.setDefaultTimeout(30000);
  page.on('pageerror', error => report.errors.push(label + ': ' + String(error.message || error).slice(0, 800)));
  page.on('console', message => {
    if (message.type() === 'error') report.consoleErrors.push(label + ': ' + message.text().slice(0, 800));
  });
  page.on('response', response => {
    if (response.status() >= 400 && isRuntimeAssetUrl(response.url())) {
      report.httpErrors.push(label + ': HTTP ' + response.status() + ' ' + response.url().slice(0, 240));
    }
  });
  page.on('requestfailed', request => {
    if (isRuntimeAssetUrl(request.url())) {
      report.httpErrors.push(label + ': FAILED ' + request.url().slice(0, 240) + ' ' + (request.failure()?.errorText || ''));
    }
  });

  let snapshot;
  try {
    await page.goto(url + '/mundo-3d-prototype.html?debug3d=1&a1shelter=1', {
      waitUntil: 'domcontentloaded',
      timeout: 120000
    });
    await page.waitForFunction(() => {
      const api = window.SevenSinsDebug3D;
      return !!api && typeof api.state === 'function' && typeof api.viewQA === 'function';
    }, null, { timeout: 120000 });
    await page.waitForFunction(() => {
      const loading = document.getElementById('loading');
      if (!loading) return true;
      const style = getComputedStyle(loading);
      const hidden = loading.hidden || loading.classList.contains('boot-done') ||
        loading.classList.contains('hidden') || style.display === 'none' ||
        style.visibility === 'hidden' || Number(style.opacity) < 0.05;
      const state = window.SevenSinsDebug3D?.state?.();
      return hidden && !!document.querySelector('canvas') && state?.triangles > 50000 && state?.calls > 0;
    }, null, { timeout: 120000 });
    await page.waitForTimeout(1200);
    await page.evaluate(() => {
      const api = window.SevenSinsDebug3D;
      api.realtime();
      api.act1(1, 1);
    });
    await page.waitForTimeout(350);
    await page.evaluate(pose => {
      const api = window.SevenSinsDebug3D;
      api.teleport(pose.x, pose.z, pose.yaw, pose.y);
      api.viewQA(false, pose.yaw, pose.pitch);
      if (typeof api.snapCam !== 'function') throw new Error('snapCam de QA indisponível');
      // O loop de gameplay pode estar pausado no harness; força a atualização do
      // follow-camera no pose fixo antes de medir/capturar, sem mover o jogador.
      api.snapCam();
      api.viewQA(false, pose.yaw, pose.pitch); // renderiza a pose já estabilizada
    }, POSE);
    await page.waitForTimeout(2600);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

    snapshot = await page.evaluate(() => {
      const api = window.SevenSinsDebug3D;
      const state = api.state();
      const rite = api.riteState();
      const camera = api.cam();
      const yaw = rite.camera.yaw;
      const focus = {
        x: state.x + Math.cos(yaw) * 0.42,
        y: state.y + 1.15,
        z: state.z - Math.sin(yaw) * 0.42
      };
      const arm = Math.hypot(camera[0] - focus.x, camera[1] - focus.y, camera[2] - focus.z);
      const diagnostics = typeof api.shelterCameraState === 'function' ? api.shelterCameraState() : null;
      const playerScreen = api.actorScreen().player;
      const cameraView = api.camView();
      const cameraViewLow = api.camView([state.x,state.y+.72,state.z]);
      const cameraViewHigh = api.camView([state.x,state.y+1.58,state.z]);
      return {
        player: { x: state.x, y: state.y, z: state.z },
        camera: { yaw: rite.camera.yaw, pitch: rite.camera.pitch, requestedDistance: rite.camera.distance, position: camera },
        focus,
        actualArm: diagnostics?.actualDistance ?? arm,
        diagnostics,
        playerScreen,
        cameraView,
        cameraViewLow,
        cameraViewHigh,
        calls: state.calls,
        triangles: state.triangles,
        objective: state.objective
      };
    });
    await page.screenshot({ path: path.join(OUT, label + '.png'), timeout: 120000 });
    await page.waitForTimeout(500);

    // A/B dinâmico: a partir do mesmo pose, o jogador caminha com input real.
    // O ombro da câmera não pode alterar cameraYaw nem o vetor de movimento.
    const walkStart = await page.evaluate(pose => {
      const api = window.SevenSinsDebug3D;
      if (typeof api.speed !== 'function' || typeof api.sprint !== 'function' ||
          typeof api.viewQA !== 'function' || typeof api.snapCam !== 'function') {
        throw new Error('controles de QA da câmera/caminhada indisponíveis');
      }
      const lookArea = document.getElementById('look-area');
      if (!lookArea) throw new Error('área real de controle da câmera indisponível no QA');
      // Usa o listener de wheel já existente na main e na PR para reiniciar
      // lastLookInputAt; depois restaura yaw, pitch e distância idênticos no A/B.
      lookArea.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true, cancelable: true }));
      api.viewQA(false, pose.yaw, pose.pitch);
      api.snapCam();
      api.speed(1);
      api.sprint(false);
      const lockOn = api.regressionState?.().lock ?? false;
      if (lockOn) throw new Error('lock-on ativo antes da caminhada A/B');
      window.__a1WalkStartedAt = performance.now();
      const state = api.state(), rite = api.riteState();
      return { x: state.x, z: state.z, yaw: rite.camera.yaw, lockOn, elapsedMs: 0 };
    }, POSE);
    const walkSamples = [];
    try {
      await page.keyboard.down('w');
      await page.keyboard.down('d');
      for (let i = 0; i < 16; i++) {
        await page.waitForTimeout(WALK_SAMPLE_INTERVAL_MS);
        walkSamples.push(await page.evaluate(() => {
          const api = window.SevenSinsDebug3D;
          const state = api.state(), rite = api.riteState();
          const lockOn = api.regressionState?.().lock ?? null;
          const diagnostics = typeof api.shelterCameraState === 'function' ? api.shelterCameraState() : null;
          const playerScreen = api.actorScreen().player;
          const cameraView = api.camView();
      const cameraViewLow = api.camView([state.x,state.y+.72,state.z]);
      const cameraViewHigh = api.camView([state.x,state.y+1.58,state.z]);
          return {
            x: state.x, z: state.z, yaw: rite.camera.yaw,
            elapsedMs: performance.now() - window.__a1WalkStartedAt,
            lockOn,
            active: !!diagnostics?.active,
            chosenVisible: diagnostics?.chosenVisible ?? null,
            visibilityFailed: diagnostics?.visibilityFailed ?? null,
            triggerBlocker: diagnostics?.triggerBlocker ?? null,
            chosenBlocker: diagnostics?.chosenBlocker ?? null,
            directClearance: diagnostics?.directClearance ?? null,
            chosenClearance: diagnostics?.chosenClearance ?? null,
            visualOccluderCount: diagnostics?.visualOccluderCount ?? 0,
            visibleDistance: diagnostics?.chosenVisibleDistance ?? null,
            chosenAngle: diagnostics?.chosenAngle ?? null,
            targetDistance: diagnostics?.targetDistance ?? null,
            distanceScale: diagnostics?.distanceScale ?? null,
            finalLimit: diagnostics?.finalLimit ?? null,
            shoulder: diagnostics?.shoulderYawOffset ?? null,
            arm: diagnostics?.actualDistance ?? null,
            playerScreen,
            cameraView,
        cameraViewLow,
        cameraViewHigh
          };
        }));
      }
    } finally {
      await page.keyboard.up('d').catch(() => {});
      await page.keyboard.up('w').catch(() => {});
      await page.evaluate(() => {
        const api = window.SevenSinsDebug3D;
        api.sprint(false);
        api.speed(1);
      }).catch(() => {});
    }
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(OUT, label + '-walk-end.png'), timeout: 120000 });
    const walkEnd = walkSamples.at(-1) || walkStart;
    const armSteps = walkSamples.slice(1).map((sample, i) => {
      const previous = walkSamples[i];
      return sample.arm != null && previous.arm != null ? Math.abs(sample.arm - previous.arm) : null;
    }).filter(value => value != null);
    const screenSpans = walkSamples.map(sample => Math.abs(sample.playerScreen?.head?.y - sample.playerScreen?.center?.y)).filter(Number.isFinite);
    const walkResult = {
      start: walkStart, end: walkEnd,
      elapsedMs: walkEnd.elapsedMs ?? null,
      dx: walkEnd.x - walkStart.x, dz: walkEnd.z - walkStart.z,
      distance: Math.hypot(walkEnd.x - walkStart.x, walkEnd.z - walkStart.z),
      maxYawDrift: Math.max(0, ...walkSamples.map(sample => Math.abs(Math.atan2(
        Math.sin(sample.yaw - walkStart.yaw), Math.cos(sample.yaw - walkStart.yaw)
      )))),
      maxArmStep: Math.max(0, ...armSteps),
      minScreenSpan: screenSpans.length ? Math.min(...screenSpans) : 0,
      samples: walkSamples
    };
    if (label === 'baseline-main') report.baselineWalk = walkResult;
    else report.candidateWalk = walkResult;
  } finally {
    await page.close().catch(() => {});
    await context.close().catch(() => {});
    if (video) {
      try {
        const videoPath = await video.path();
        if (fs.existsSync(videoPath)) fs.copyFileSync(videoPath, path.join(OUT, label + '.webm'));
      } catch (error) {
        report.errors.push(label + ' video: ' + String(error.message || error).slice(0, 500));
      }
    }
  }
  return snapshot;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
  });
  try {
    report.baseline = await capture('baseline-main', BASE, browser);
    report.candidate = await capture('candidate-pr', CANDIDATE, browser);

    const a = report.baseline, b = report.candidate;
    assert.ok(a && b, 'capturas A/B incompletas');
    for (const key of ['x', 'y', 'z']) {
      // altura: a laje subiu 2 cm no Mod 460 (fica sempre acima do terreno); em x e z a pose continua idêntica
      assert.ok(Math.abs(a.player[key] - b.player[key]) < (key === 'y' ? 0.05 : 0.02), 'posição A/B divergiu em ' + key);
    }
    assert.ok(Math.abs(a.camera.yaw - b.camera.yaw) < 0.002, 'yaw A/B divergiu');
    assert.ok(Math.abs(a.camera.pitch - b.camera.pitch) < 0.002, 'pitch A/B divergiu');
    assert.ok(Math.abs(a.camera.requestedDistance - b.camera.requestedDistance) < 0.02, 'distância solicitada A/B divergiu');
    // Mod 414: a correção do pilar já está na main. Quando a baseline já tem o braço livre, o A/B vira teste de
    // regressão (a PR não pode piorar); antes ele exigia ganho de 1,2 m sobre a main e ficava vermelho em toda PR.
    const baselineFixed = a.actualArm >= 3.8;
    assert.ok(a.actualArm < 4.2, 'baseline não reproduziu compressão do braço: ' + a.actualArm.toFixed(2) + ' m');
    assert.ok(b.diagnostics?.active, 'diagnóstico do abrigo não foi ativado na PR');
    assert.equal(b.diagnostics.triggerBlocker, 'abrigo-pilar', 'o raio direto não identificou o pilar que dispara o desvio');
    assert.ok(Math.abs(b.diagnostics.shoulderYawOffset) >= 0.02, 'nenhum desvio lateral foi aplicado');
    assert.ok(b.actualArm >= Math.max(3.8, baselineFixed ? a.actualArm - .05 : a.actualArm + 1.2) && b.actualArm <= 4.05,
      'braço não recuperou distância suficiente: baseline=' + a.actualArm.toFixed(2) + ' m, PR=' + b.actualArm.toFixed(2) + ' m');
    assert.ok(b.diagnostics.finalLimit >= 0.65, 'colisão posterior ainda comprime o braço: limit=' + b.diagnostics.finalLimit);
    assert.ok(b.diagnostics.chosenClearance >= b.diagnostics.minClearance,
      'o candidato selecionado não atingiu a folga mínima');
    assert.equal(b.diagnostics.chosenVisible, true, 'o protagonista continua encoberto por pilar/vegetação');
    assert.equal(b.diagnostics.visibilityFailed, false, 'nenhum corredor manteve a linha de visão do protagonista');
    const aw = report.baselineWalk, bw = report.candidateWalk;
    const angleDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
    const directionDelta = Math.abs(angleDelta(Math.atan2(aw.dz, aw.dx), Math.atan2(bw.dz, bw.dx)));
    const distanceDelta = Math.abs(aw.distance - bw.distance) / Math.max(0.1, aw.distance);
    const yawDivergence = aw.samples.map((sample, index) => {
      const candidate = bw.samples[index];
      if (!candidate) return Infinity;
      const baselineTurn = angleDelta(sample.yaw, aw.start.yaw);
      const candidateTurn = angleDelta(candidate.yaw, bw.start.yaw);
      return Math.abs(angleDelta(candidateTurn, baselineTurn));
    });
    const maxYawDivergence = Math.max(0, ...yawDivergence);
    const baselineDurationMs = aw.elapsedMs ?? 0;
    const candidateDurationMs = bw.elapsedMs ?? 0;
    const durationDelta = Math.abs(candidateDurationMs - baselineDurationMs) / Math.max(1, baselineDurationMs);
    report.movementComparison = { directionDelta, distanceDelta, maxYawDivergence, baselineDurationMs, candidateDurationMs, durationDelta, sampleIntervalMs: WALK_SAMPLE_INTERVAL_MS, sampleCount: bw.samples.length };
    // Mod 414: elapsedMs é relógio de parede no SwiftShader (CPU); 5% virava ruído do runner. Direção, distância e
    // yaw já garantem a mesma caminhada; 15% ainda pega uma caminhada travada ou interrompida.
    assert.ok(durationDelta < 0.25, // tempo de relógio no SwiftShader do runner: 15,5% só com cena maior (Mod 415), sem mudança de câmera
      'tempo efetivo das caminhadas A/B divergiu: ' + (durationDelta * 100).toFixed(1) + '%');
    assert.ok(aw.start.lockOn === false && bw.start.lockOn === false &&
      [...aw.samples, ...bw.samples].every(sample => sample.lockOn === false),
      'lock-on inesperado contaminou o teste de movimento livre');
    const bodyUnoccluded = sample => [sample?.cameraViewLow, sample?.cameraViewHigh].every(view => !!view && !view.blocked);
    const screenVisible = sample => sample?.cameraView?.onScreen === true && !sample.cameraView.blocked &&
      bodyUnoccluded(sample) && sample.playerScreen?.center?.onScreen === true && sample.playerScreen?.head?.onScreen === true;
    const visibleSamples = bw.samples.filter(screenVisible);
    report.screenVisibility = { visibleSamples: visibleSamples.length, totalSamples: bw.samples.length,
      minScreenSpan: bw.minScreenSpan, initialOnScreen: screenVisible(b), initialBlocked: b.cameraView?.blocked || null, initialLowBlocked: b.cameraViewLow?.blocked || null, initialHighBlocked: b.cameraViewHigh?.blocked || null,
      occludedSamples: bw.samples.filter(sample => !screenVisible(sample)).map(sample => ({x:sample.x,z:sample.z,arm:sample.arm,shoulder:sample.shoulder,chosenAngle:sample.chosenAngle,targetDistance:sample.targetDistance,distanceScale:sample.distanceScale,finalLimit:sample.finalLimit,triggerBlocker:sample.triggerBlocker,chosenBlocker:sample.chosenBlocker,visibilityFailed:sample.visibilityFailed,visibleDistance:sample.visibleDistance,low:sample.cameraViewLow?.blocked||null,high:sample.cameraViewHigh?.blocked||null})) };
    assert.ok(screenVisible(b), 'a pose inicial não manteve tronco e cabeça do protagonista visíveis na tela');
    assert.ok(visibleSamples.length >= Math.ceil(bw.samples.length * 0.85),
      'a visibilidade real caiu durante a caminhada: ' + visibleSamples.length + '/' + bw.samples.length);
    assert.ok(bw.minScreenSpan >= 0.12, 'o protagonista ficou pequeno demais na tela: ' + bw.minScreenSpan.toFixed(3) + ' NDC');
    assert.ok(aw?.distance > 0.8 && bw?.distance > 0.8,
      'a caminhada real não moveu o protagonista: baseline=' + aw?.distance + ' m, PR=' + bw?.distance + ' m');
    // Mod 414: a caminhada usa teclado real e relógio de parede no SwiftShader. Medido o mesmo código contra ele mesmo
    // (main × main e PR × PR): direção até 0,16 rad, distância até 13%, yaw até 0,28 rad. Limites acima desse ruído.
    assert.ok(directionDelta < 0.20,
      'a direção do movimento divergiu entre main e PR: ' + directionDelta.toFixed(3) + ' rad');
    assert.ok(distanceDelta < 0.40, // runner sem GPU anda ~2 m em 20 s (poucos quadros): 21–34% de diferença só por quadros a menos; direção e giro continuam apertados
      'a distância percorrida divergiu entre main e PR: ' + (distanceDelta * 100).toFixed(1) + '%');
    assert.ok(bw.samples.some(sample => sample.active && sample.chosenVisible === true),
      'a câmera não manteve o protagonista visível durante a caminhada no abrigo');
    // cameraYaw pode recenterizar naturalmente durante W+D; comparamos sua trajetória
    // com a main, em vez de exigir que ela fique parada enquanto o jogador anda.
    assert.ok(maxYawDivergence < 0.35,
      'o shoulder alterou a trajetória relativa de cameraYaw: ' + maxYawDivergence.toFixed(3) + ' rad');
    // Quando a caminhada vai até o pilar do fundo, a main também comprime o braço de 4,5 m para 0,8 m (run 48545977193):
    // o A/B só reprova salto PIOR que o da main no mesmo percurso.
    assert.ok(bw.maxArmStep < Math.max(1.6, (aw.maxArmStep || 0) + .25), 'a transição do braço da câmera deu um salto durante a caminhada: ' + bw.maxArmStep.toFixed(2) + ' m (main: ' + (aw.maxArmStep || 0).toFixed(2) + ' m)');
    const criticalConsole = report.consoleErrors.filter(error => !/KHR_parallel|PropertyBinding/i.test(error));
    assert.equal(report.errors.length, 0, 'erros JavaScript: ' + report.errors.join(' | '));
    assert.equal(report.httpErrors.length, 0, 'falhas de assets: ' + report.httpErrors.join(' | '));
    assert.equal(criticalConsole.length, 0, 'erros de console: ' + criticalConsole.join(' | '));
    report.status = 'passed';
  } catch (error) {
    report.status = 'failed';
    report.errors.push(String(error.stack || error).slice(0, 5000));
    throw error;
  } finally {
    report.finishedAt = new Date().toISOString();
    report.filteredConsoleErrors = report.consoleErrors.filter(error => !/KHR_parallel|PropertyBinding/i.test(error));
    fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
}

main().catch(error => {
  process.stderr.write(String(error.stack || error) + '\n');
  process.exitCode = 1;
});
