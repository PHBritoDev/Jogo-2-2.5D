import test from 'node:test';
import assert from 'node:assert/strict';
import { bindMovementKeys } from '../desktop-movement.js';

function harness() {
  const win = new EventTarget();
  const doc = new EventTarget();
  doc.pointerLockElement = null;
  doc.fullscreenElement = null;
  doc.hidden = false;
  const state = bindMovementKeys(win, doc);
  const key = (type, code, repeat = false) => {
    const event = new Event(type);
    Object.defineProperties(event, {
      code: { value: code },
      isComposing: { value: false },
      ctrlKey: { value: false },
      metaKey: { value: false },
      altKey: { value: false },
      repeat: { value: repeat },
      target: { value: null },
      preventDefault: { value: () => { event.wasPrevented = true; } },
      wasPrevented: { value: false, writable: true }
    });
    win.dispatchEvent(event);
    return event;
  };
  const lock = target => {
    doc.pointerLockElement = target;
    doc.dispatchEvent(new Event('pointerlockchange'));
  };
  return { state, key, lock, doc, win };
}

test('A1: trocar diretamente o alvo do pointer lock libera WASD antigo', () => {
  const h = harness(), canvasA = {}, canvasB = {};
  h.lock(canvasA);
  h.key('keydown', 'KeyW');
  h.key('keydown', 'KeyD');
  assert.equal(h.state.w, true);
  assert.equal(h.state.d, true);
  h.lock(canvasB);
  assert.equal(h.state.w, false, 'W antigo não pode andar no novo canvas');
  assert.equal(h.state.d, false, 'D antigo não pode andar no novo canvas');
  h.key('keyup', 'KeyW');
  h.key('keydown', 'KeyW');
  assert.equal(h.state.w, true, 'novo pressionamento após keyup deve responder imediatamente');
  h.lock(canvasB);
  assert.equal(h.state.w, true, 'notificação repetida do mesmo alvo não apaga tecla nova');
  h.lock(null);
  assert.equal(h.state.w, false, 'sair do pointer lock também libera movimento');
});

test('A1: duas teclas Shift mantêm sprint até ambas serem soltas', () => {
  const h = harness();
  h.key('keydown', 'ShiftLeft');
  h.key('keydown', 'ShiftRight');
  h.key('keyup', 'ShiftLeft');
  assert.equal(h.state.shift, true);
  h.key('keyup', 'ShiftRight');
  assert.equal(h.state.shift, false);
});

test('MOD 391: capturar o mouse no meio da corrida NÃO para o herói; soltar a captura ainda libera', () => {
  const h = harness();
  h.key('keydown', 'KeyS');
  assert.equal(h.state.s, true);
  h.lock({});
  assert.equal(h.state.s, true, 'clicar para atacar/olhar enquanto corre mantém o movimento');
  h.lock(null);
  assert.equal(h.state.s, false, 'sair da captura (Esc/menu) libera');
});


test('A1: keydown duplicado não transfere uma tecla antiga para o novo contexto', () => {
  const h = harness(), canvasA = {}, canvasB = {};
  h.lock(canvasA);
  h.key('keydown', 'KeyW');
  // Browser may deliver a duplicate keydown before the pointerlockchange event.
  h.doc.pointerLockElement = canvasB;
  h.key('keydown', 'KeyW');
  h.doc.dispatchEvent(new Event('pointerlockchange'));
  assert.equal(h.state.w, false, 'a tecla do canvas antigo deve ser liberada');
});


test('A1: keydown duplicado depois de pointerlockchange fica bloqueado até keyup', () => {
  const h = harness(), canvasA = {}, canvasB = {};
  h.lock(canvasA);
  h.key('keydown', 'KeyW');
  h.lock(canvasB);
  assert.equal(h.state.w, false);
  h.key('keydown', 'KeyW', false);
  assert.equal(h.state.w, false, 'duplicado tardio não pode reiniciar o movimento');
  h.key('keyup', 'KeyW');
  h.key('keydown', 'KeyW');
  assert.equal(h.state.w, true, 'um novo pressionamento após keyup deve funcionar');
});

test('A1: keydown duplicado depois de fullscreenchange fica bloqueado até keyup', () => {
  const h = harness();
  h.doc.fullscreenElement = {};
  h.key('keydown', 'KeyW');
  h.doc.fullscreenElement = null;
  h.doc.dispatchEvent(new Event('fullscreenchange'));
  assert.equal(h.state.w, false);
  h.key('keydown', 'KeyW', false);
  assert.equal(h.state.w, false, 'duplicado tardio não pode reiniciar o movimento');
  h.key('keyup', 'KeyW');
  h.key('keydown', 'KeyW');
  assert.equal(h.state.w, true, 'um novo pressionamento após keyup deve funcionar');
});


test('A1: blur limpa quarentena antiga para não perder a próxima tecla após Alt-Tab', () => {
  const h = harness(), canvasA = {}, canvasB = {};
  h.lock(canvasA);
  h.key('keydown', 'KeyW');
  h.lock(canvasB);
  assert.equal(h.state.w, false);
  h.win.dispatchEvent(new Event('blur'));
  h.key('keydown', 'KeyW');
  assert.equal(h.state.w, true, 'uma nova pressão após recuperar foco deve responder');
});

test('A1: repetição de seta após blur não rola a página nem reativa movimento', () => {
  const mapping = { ArrowUp:'arrowup', ArrowDown:'arrowdown', ArrowLeft:'arrowleft', ArrowRight:'arrowright' };
  for (const [code, key] of Object.entries(mapping)) {
    const h = harness();
    h.key('keydown', code);
    assert.equal(h.state[key], true);
    h.win.dispatchEvent(new Event('blur'));
    assert.equal(h.state[key], false);
    const repeat = h.key('keydown', code, true);
    assert.equal(repeat.wasPrevented, true, code + ' deve impedir scroll após blur');
    assert.equal(h.state[key], false, code + ' repetido não deve reativar movimento');
  }
});
