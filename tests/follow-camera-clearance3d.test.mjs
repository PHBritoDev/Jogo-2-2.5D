import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWalkables } from '../eldoria-walkable.js';
import { SHELTER } from '../eldoria-shelter3d.js';
import { chooseShelterCameraShoulder, SHELTER_CAMERA_PREFERRED_DISTANCE } from '../follow-camera-clearance3d.js';

const target = { x: 7.0639, y: 1.15, z: -78.7448 };
const yaw = -0.2629, pitch = 0.12, distance = 6;
const offset = {
  x: Math.sin(yaw) * distance * Math.cos(pitch),
  y: distance * Math.sin(pitch),
  z: Math.cos(yaw) * distance * Math.cos(pitch),
};
function pointAt(angle, t) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const ox = offset.x * c + offset.z * s;
  const oz = -offset.x * s + offset.z * c;
  return { x: target.x + ox * t, y: target.y + offset.y * t, z: target.z + oz * t };
}
function hash(i, seed) {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function realShelterWalkables() {
  const walk = createWalkables(), seed = 2, shelterYaw = 0.7, x = 6.5, z = -79, y = 0.888;
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2 + (hash(seed, k) - 0.5) * 0.12 + shelterYaw;
    const broken = k === seed % 4;
    const h = broken ? SHELTER.pillarH * 0.46 : SHELTER.pillarH * (0.92 + hash(seed, k + 9) * 0.1);
    walk.addPillar(
      x + Math.sin(a) * SHELTER.pillarR,
      z + Math.cos(a) * SHELTER.pillarR,
      0.42, y - 1, y + h + 0.4, 'abrigo-pilar'
    );
  }
  return walk;
}
const walkBlocker = walk => (x, y, z) => walk.blocked(x, z, y - 0.9, () => 0);

test('contorna um dos quatro colliders reais do abrigo e recupera o braço de 6 m', () => {
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt: walkBlocker(realShelterWalkables()) });
  assert.equal(result.direct.triggerBlocker.name, 'abrigo-pilar');
  assert.equal(result.angle, 0.24);
  assert.equal(result.chosen.blocker, null);
  assert.equal(result.chosen.clearance, distance);
  assert.ok(result.chosen.clearance >= result.requiredClearance);
});

test('contorna árvore no braço direto mesmo sem pilar e recupera folga lateral', () => {
  const tree = pointAt(0, 0.2);
  const blockedAt = (x, y, z) => Math.hypot(x - tree.x, z - tree.z) < 0.16 ? { name: 'tree' } : null;
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt, visibleAt: () => true });
  assert.equal(result.direct.blocker.name, 'tree');
  assert.equal(result.direct.triggerBlocker, null);
  assert.notEqual(result.angle, 0);
  assert.equal(result.chosen.blocker, null);
  assert.equal(result.chosen.visible, true);
  assert.ok(result.chosen.clearance >= result.requiredClearance);
});

test('detecta pilar atrás de uma árvore e escolhe um corredor que libera ambos', () => {
  const walk = realShelterWalkables(), tree = pointAt(0, 0.18);
  const blockedAt = (x, y, z) => {
    if (Math.hypot(x - tree.x, z - tree.z) < 0.16) return { name: 'tree' };
    return walk.blocked(x, z, y - 0.9, () => 0);
  };
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt });
  assert.equal(result.direct.blocker.name, 'tree');
  assert.equal(result.direct.triggerBlocker.name, 'abrigo-pilar');
  assert.equal(result.angle, 0.24);
  assert.equal(result.chosen.blocker, null);
});

test('procura ângulo maior quando os dois desvios curtos continuam obstruídos', () => {
  const walk = realShelterWalkables();
  const shortSideTrees = [pointAt(0.24, 0.55), pointAt(-0.24, 0.55)];
  const blockedAt = (x, y, z) => {
    const tree = shortSideTrees.find(p => Math.hypot(x - p.x, z - p.z) < 0.17);
    if (tree) return { name: 'tree' };
    return walk.blocked(x, z, y - 0.9, () => 0);
  };
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt });
  assert.equal(result.direct.triggerBlocker.name, 'abrigo-pilar');
  assert.ok(Math.abs(result.angle) >= 0.42);
  assert.equal(result.chosen.blocker, null);
});

test('rejeita desvio que melhora a folga mas ainda deixa o braço curto', () => {
  const walk = realShelterWalkables();
  const blockedAt = (x, y, z) => {
    const wall = walk.blocked(x, z, y - 0.9, () => 0);
    if (wall) return wall;
    if (Math.hypot(x - target.x, z - target.z) > 3.1) return { name: 'tree' };
    return null;
  };
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt });
  assert.equal(result.angle, 0);
  assert.ok(result.chosen.clearance < result.requiredClearance);
});

test('mantém um ombro quando o braço direto está livre, mas a linha de visão do herói continua bloqueada', () => {
  const visibleAt = (_camera, candidate) => Math.abs(candidate.angle) > 0.1;
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt: () => null, visibleAt });
  assert.equal(result.angle, 0.24);
  assert.equal(result.triggered, true);
  assert.equal(result.chosen.visible, true);
});

test('preserva o ombro anterior seguro mesmo quando o lado oposto tem mais folga', () => {
  const horizontal = Math.hypot(offset.x, offset.z);
  const baseX = offset.x / horizontal, baseZ = offset.z / horizontal;
  const blockedAt = (x, _y, z) => {
    const dx = x - target.x, dz = z - target.z, radius = Math.hypot(dx, dz);
    if (radius < 0.01) return null;
    const nx = dx / radius, nz = dz / radius;
    const angle = Math.atan2(baseZ * nx - baseX * nz, baseX * nx + baseZ * nz);
    const t = radius / horizontal;
    if (Math.abs(angle) < 0.08 && t > 0.34 && t < 0.42) return { name: 'abrigo-pilar' };
    if (Math.abs(angle + 0.24) < 0.08 && t > 0.68 && t < 0.78) return { name: 'tree' };
    return null;
  };
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt, visibleAt: () => true, previous: -0.24
  });
  assert.equal(result.angle, -0.24);
  assert.ok(result.chosen.clearance >= SHELTER_CAMERA_PREFERRED_DISTANCE);
});

test('libera o ombro quando a câmera direta recupera a linha de visão', () => {
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt: () => null, visibleAt: () => true, previous: -0.24
  });
  assert.equal(result.angle, 0);
  assert.equal(result.triggered, false);
});

test('não altera a câmera quando o braço direto está livre', () => {
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt: () => null });
  assert.equal(result.angle, 0);
  assert.equal(result.chosen.clearance, distance);
  assert.equal(result.triggered, false);
});

test('mantém o lado anterior quando ambos têm folga equivalente', () => {
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt: walkBlocker(realShelterWalkables()), previous: -0.24
  });
  assert.equal(result.angle, -0.24);
});

test('exige ganho mínimo de folga antes de deslocar a câmera', () => {
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt: walkBlocker(realShelterWalkables()), minGain: 4
  });
  assert.equal(result.angle, 0);
});

test('rejeita coordenadas não finitas', () => {
  assert.throws(() => chooseShelterCameraShoulder({
    target: { ...target, x: NaN }, offset, blockedAt: walkBlocker(realShelterWalkables())
  }), TypeError);
});

test('desvio permanece no braço da câmera e não altera o referencial do joystick', () => {
  const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(world, /import\s*\{\s*chooseShelterCameraShoulder\s*,\s*SHELTER_CAMERA_PREFERRED_DISTANCE\s*\}\s*from\s*['"]\.\/follow-camera-clearance3d\.js['"];/);
  assert.ok(world.includes('shelterCameraYawOffset=0'));
  assert.ok(world.includes('const orbitYaw=cameraYaw+shelterCameraYawOffset+'));
  assert.ok(world.includes('const nearbyTrees=treeObstacles.filter'));
  assert.ok(world.includes('rocksBlock(rockObstacles,x,z,y-.25,terrainHeightAt)'));
  assert.ok(world.includes('samples:24,minClearance:3.2'));
  assert.ok(world.includes('shelterCameraState(){return a1ShelterCameraDiagnostics;}'));
  assert.ok(world.includes('const visibleAt=(cameraPoint,candidate)=>'));
  assert.ok(world.includes('chosenVisible:shelterDecision?.chosen?.visible??null'));
  assert.ok(!world.includes('cameraYaw=baseYaw+shelterCameraYawOffset'));
  const movementStart = world.indexOf('function updatePlayerMovement(dt,now){');
  const movementEnd = world.indexOf('function protaLocomotion', movementStart);
  assert.ok(movementStart >= 0 && movementEnd > movementStart);
  const movement = world.slice(movementStart, movementEnd);
  assert.ok(movement.includes('let worldX=axisX*Math.cos(cameraYaw)+axisZ*Math.sin(cameraYaw);'));
  assert.ok(movement.includes('let worldZ=-axisX*Math.sin(cameraYaw)+axisZ*Math.cos(cameraYaw);'));
  assert.ok(!movement.includes('shelterCameraYawOffset'));
});

test('A/B atualiza a câmera após teleporte de fixture antes de medir o braço', () => {
  const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  const qa = readFileSync(new URL('../tools/qa/a1-shelter-camera-qa.cjs', import.meta.url), 'utf8');
  assert.ok(world.includes('snapCam(){for(let i=0;i<10;i++)updatePlayerCamera(1);'));
  assert.ok(qa.includes('api.snapCam()'));
  assert.ok(qa.includes('assert.equal(b.diagnostics.chosenVisible, true'));
  assert.ok(qa.indexOf('api.snapCam()') > qa.indexOf('api.viewQA(false, pose.yaw, pose.pitch)'));
});

test('prefere o lado que mantém o tronco do protagonista visível, não só o braço livre', () => {
  const walk = realShelterWalkables();
  const hero = { x: target.x - Math.cos(yaw) * 0.42, z: target.z + Math.sin(yaw) * 0.42 };
  const visibleAt = camera => {
    let visible = 0;
    for (const height of [0.95, 1.15, 1.55]) {
      let blocked = false;
      for (let i = 1; i < 20; i++) {
        const t = i / 20, x = camera.x + (hero.x - camera.x) * t;
        const y = camera.y + (height - camera.y) * t, z = camera.z + (hero.z - camera.z) * t, queryY = y - 0.9;
        const visualPillar = walk.walls.find(w => w.name === 'abrigo-pilar' &&
          queryY >= w.yb - 0.05 && queryY <= w.yt + 0.05 &&
          Math.hypot(x - w.cx, z - w.cz) < (w.r || 0.42) + 0.12);
        if (visualPillar || walk.blocked(x, z, queryY, () => 0)) { blocked = true; break; }
      }
      if (!blocked) visible++;
    }
    return visible >= 2;
  };
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt: walkBlocker(walk), visibleAt });
  assert.equal(result.direct.triggerBlocker.name, 'abrigo-pilar');
  assert.equal(result.angle, -0.24);
  assert.equal(result.chosen.visible, true);
  assert.equal(result.visibilityFailed, false);
});

test('não aplica shoulder se nenhum candidato mantém o protagonista visível', () => {
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt: walkBlocker(realShelterWalkables()), visibleAt: () => false
  });
  assert.equal(result.angle, 0);
  assert.equal(result.visibilityFailed, true);
});

test('raycast de visibilidade usa a posição efetiva da câmera após a redução de distância', () => {
  const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.ok(world.includes('const visibleCamera={'));
  assert.ok(world.includes('blockedAt(x,y,z,visibleCamera,.12)'));
  assert.ok(!world.includes('blockedAt(x,y,z,cameraPoint,.12)'));
});

test('distância preferida da câmera do abrigo preserva enquadramento legível', () => {
  assert.equal(SHELTER_CAMERA_PREFERRED_DISTANCE, 4.0);
});


test('A/B inclui caminhada real e prova que o ombro não altera movimento nem cameraYaw', () => {
  const qa = readFileSync(new URL('../tools/qa/a1-shelter-camera-qa.cjs', import.meta.url), 'utf8');
  assert.ok(qa.includes("await page.keyboard.down('w')"));
  assert.ok(qa.includes("await page.keyboard.down('d')"));
  assert.ok(qa.includes('report.baselineWalk = walkResult'));
  assert.ok(qa.includes('report.candidateWalk = walkResult'));
  assert.ok(qa.includes('api.speed(1)'));
  assert.ok(qa.includes('i < 16'));
  assert.ok(qa.includes('directionDelta < 0.20'));
  assert.ok(qa.includes('distanceDelta < 0.40'));
  assert.ok(qa.includes('maxYawDivergence < 0.35'));
  assert.ok(!qa.includes('bw.maxYawDrift < 0.06'));
  assert.ok(qa.includes('bw.maxArmStep < Math.max(1.6, (aw.maxArmStep || 0) + .25)'));
  assert.ok(qa.includes('api.camView()'));
  assert.ok(qa.includes('api.camView([state.x,state.y+.72,state.z])'));
  assert.ok(qa.includes('api.camView([state.x,state.y+1.58,state.z])'));
  assert.ok(qa.includes('chosenAngle: diagnostics?.chosenAngle ?? null'));
  assert.ok(qa.includes('distanceScale: diagnostics?.distanceScale ?? null'));
  assert.ok(qa.includes('finalLimit: diagnostics?.finalLimit ?? null'));
  assert.ok(!qa.includes('api.camView(true)') && !qa.includes('api.camView(false)'));
  assert.ok(qa.includes('requestAnimationFrame(() => requestAnimationFrame(resolve))')); // estabilização inicial da pose
  assert.ok(qa.includes('const WALK_SAMPLE_INTERVAL_MS = 500;'));
  assert.ok(qa.includes("const lookArea = document.getElementById('look-area');"));
  assert.ok(qa.includes("lookArea.dispatchEvent(new WheelEvent('wheel'"));
  assert.ok(qa.includes('api.viewQA(false, pose.yaw, pose.pitch);'));
  assert.ok(!qa.includes('api.resetAutoCameraDelay()'));
  assert.ok(qa.includes('await page.waitForTimeout(WALK_SAMPLE_INTERVAL_MS)'));
  assert.ok(qa.includes('durationDelta < 0.25'));
  assert.ok(qa.includes('sampleIntervalMs: WALK_SAMPLE_INTERVAL_MS'));
  assert.ok(!qa.includes('framesPerSample: 2'));
  assert.ok(qa.includes("document.getElementById('loading')"));
  assert.ok(qa.includes('cameraViewLow') && qa.includes('cameraViewHigh'));
  assert.ok(qa.includes('api.actorScreen().player'));
  assert.ok(qa.includes('visibleSamples.length >= Math.ceil(bw.samples.length * 0.85)'));
  assert.ok(qa.includes('bw.minScreenSpan >= 0.12'));
});

test('câmera e teste de visibilidade consultam a malha visual real dos abrigos', () => {
  const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.ok(world.includes('const cameraOccluders=[],camRay=new THREE.Raycaster(),camRayO=new THREE.Vector3(),camRayD=new THREE.Vector3();const shelterCameraVisuals=[];'));
  assert.ok(world.includes('cameraOccluders.push(oc);shelterCameraVisuals.push(oc);'));
  assert.ok(world.includes('const nearbyShelterVisuals=shelterCameraVisuals.filter'));
  assert.ok(world.includes('const visualRayBlocked=(from,to)=>'));
  assert.ok(world.includes('camRay.intersectObject(oc.obj,true)[0]'));
  assert.ok(world.includes('visualRayBlocked(target,visibleCamera)'));
  assert.ok(world.includes('visualRayBlocked(visibleCamera,anchor)'));
});

test('encontra um corredor lateral amplo quando todos os ombros curtos continuam bloqueados', () => {
  const horizontal = Math.hypot(offset.x, offset.z);
  const blockedAt = (x, _y, z) => {
    const dx = x - target.x, dz = z - target.z, radius = Math.hypot(dx, dz);
    if (radius < 0.6) return null;
    const dot = (dx * offset.x + dz * offset.z) / (radius * horizontal);
    const cross = (offset.z * dx - offset.x * dz) / (radius * horizontal);
    const angle = Math.atan2(cross, dot);
    return Math.abs(angle) < 0.9 ? { name: 'abrigo-pilar' } : null;
  };
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt, minClearance: 3.2,
    visibleAt: (_camera, candidate) => Math.abs(candidate.angle) >= 0.96
  });
  assert.ok(Math.abs(result.angle) >= 1.02);
  assert.equal(result.chosen.visible, true);
});

test('aceita corredor visível de 3,2 m quando o de 4 m está bloqueado', () => {
  const horizontal = Math.hypot(offset.x, offset.z);
  const blockedAt = (x, _y, z) => {
    const dx = x - target.x, dz = z - target.z, radius = Math.hypot(dx, dz);
    if (radius < 0.6) return null;
    const dot = (dx * offset.x + dz * offset.z) / (radius * horizontal);
    const cross = (offset.z * dx - offset.x * dz) / (radius * horizontal);
    const angle = Math.atan2(cross, dot);
    if (Math.abs(angle) < 0.08) return { name: 'abrigo-pilar' };
    return radius > 3.5 ? { name: 'tree' } : null;
  };
  const visibleAt = (_camera, candidate) => {
    candidate.visibleDistance = 3.2;
    return true;
  };
  const result = chooseShelterCameraShoulder({
    target, offset, blockedAt, visibleAt, minClearance: 3.2
  });
  assert.equal(result.chosen.visible, true);
  assert.equal(result.chosen.visibleDistance, 3.2);
  assert.ok(result.chosen.clearance >= 3.2 && result.chosen.clearance < 4.0);
});

test('a validação visual exige os três níveis e aplica o corredor já validado', () => {
  const world = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.ok(world.includes('if(visible===3){candidate.visibleDistance=visibilityDistance;return true;}'));
  assert.ok(world.includes('const wanted=shelterDecision?.angle||0,shelterResponseRate=8;'));
  assert.ok(world.includes('if(shelterNearPillar&&shelterDecision?.chosen?.visible===true)shelterCameraYawOffset=wanted;'));
  assert.ok(world.includes('if(shelterCameraDistanceScale>wantedDistanceScale)shelterCameraDistanceScale=wantedDistanceScale;'));
  assert.ok(world.includes('chosenAngle:shelterDecision?.angle??null'));
  assert.ok(world.includes('if(shelterNearPillar)camera.position.copy(desired);'));
  assert.ok(world.includes('else camera.position.lerp(desired,1-Math.exp(-8*dt));'));
  const desiredAt = world.indexOf('const desired=target.clone().add(camOffset);');
  const collisionAt = world.indexOf('if(limit<1)desired.copy(target).addScaledVector(camOffset,limit);', desiredAt);
  const shelterSnapAt = world.indexOf('if(shelterNearPillar)camera.position.copy(desired);', desiredAt);
  assert.ok(desiredAt >= 0 && collisionAt > desiredAt && shelterSnapAt > collisionAt);
  assert.ok(world.includes('chosenVisibleDistance:shelterDecision?.chosen?.visibleDistance??null'));
});


test('procura um corredor além de 1,5 rad quando todos os corredores anteriores estão bloqueados', () => {
  const horizontal = Math.hypot(offset.x, offset.z);
  const blockedAt = (x, _y, z) => {
    const dx = x - target.x, dz = z - target.z, radius = Math.hypot(dx, dz);
    if (radius < 0.6) return null;
    const dot = (dx * offset.x + dz * offset.z) / (radius * horizontal);
    const cross = (offset.z * dx - offset.x * dz) / (radius * horizontal);
    const angle = Math.atan2(cross, dot);
    return Math.abs(angle) < 1.6 ? { name: 'abrigo-pilar' } : null;
  };
  const result = chooseShelterCameraShoulder({ target, offset, blockedAt, minClearance: 3.2, visibleAt: () => true });
  assert.ok(Math.abs(result.angle) >= 1.72);
  assert.equal(result.chosen.visible, true);
});
