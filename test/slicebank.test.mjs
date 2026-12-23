import test from 'node:test';
import assert from 'node:assert/strict';
import { loadComponent, renderStep } from './harness.mjs';

const FILE = 'SampleCircuit Guide.dc.html';
const ALLOWED_SOURCES = new Set([
  'cc0',
  'mit_licensed',
  'musicradar_free',
  'giantsteps',
  'original_synthesis',
  'field_recording',
  'public_domain',
]);

function db(value) {
  return value > 0 ? 20 * Math.log10(value) : -Infinity;
}

test('Sample & Circuit course has eight complete weeks and exposes both labs', () => {
  const { inst } = loadComponent(FILE);
  const intros = inst.STEPS.filter(step => step.kind === 'weekintro');
  assert.deepEqual(intros.map(step => step.weekTag), [
    'Week 1', 'Week 2', 'Week 3', 'Week 4',
    'Week 5', 'Week 6', 'Week 7', 'Week 8',
  ]);
  assert.equal(inst.STEPS.filter(step => step.kind === 'content').length, 40);
  assert.ok(inst.STEPS.some(step => step.widget === 'sliceBank'));
  assert.ok(inst.STEPS.some(step => step.widget === 'patternGrid'));
  assert.equal(inst.STEPS[0].id, 'overview');
  assert.equal(inst.STEPS.at(-1).id, 'complete');
});

test('Slice Bank contains 15 original generated cards with explicit provenance', () => {
  const { inst, html } = loadComponent(FILE);
  assert.equal(inst.SLICE_CARDS.length, 15);
  assert.equal(new Set(inst.SLICE_CARDS.map(card => card.id)).size, 15);
  for (const card of inst.SLICE_CARDS) {
    assert.match(card.id, /^SL-\d{3}$/);
    assert.ok(ALLOWED_SOURCES.has(card.sourceType), card.id + ': invalid sourceType');
    assert.equal(card.sourceType, 'original_synthesis');
    assert.match(card.provenance, /generated locally/i);
    assert.equal(card.license, 'Repository original');
    assert.ok([44100, 48000].includes(card.sampleRate));
    assert.ok([16, 24].includes(card.bitDepth));
    assert.ok(card.waveform.length >= 64);
  }
  assert.doesNotMatch(html, /Funky Drummer|Amen Break|MusicRadar/i,
    'the browser pack must not imply that an external recording is bundled');
});

test('No Empty Slices: every region is ordered, bounded and at least 5 ms', () => {
  const { inst } = loadComponent(FILE);
  for (const card of inst.SLICE_CARDS) {
    assert.ok(card.slices.length > 0, card.id + ': no slices');
    card.slices.forEach((slice, index) => {
      assert.equal(slice.index, index, card.id + ': non-sequential slice index');
      assert.ok(slice.start >= 0, card.id + ': negative slice start');
      assert.ok(slice.end <= card.duration + 0.000001, card.id + ': slice exceeds buffer');
      assert.ok(slice.end - slice.start >= 0.005, card.id + ': slice shorter than 5 ms');
      if (index) assert.equal(slice.start, card.slices[index - 1].end,
        card.id + ': adjacent slices must share a boundary');
    });
  }
});

test('Tempo Provenance: confirmed tempos are plausible and one-shots do not invent BPM', () => {
  const { inst } = loadComponent(FILE);
  for (const card of inst.SLICE_CARDS) {
    if (card.bpmConfirmed === true) {
      assert.equal(typeof card.originalBpm, 'number', card.id);
      assert.ok(card.originalBpm > 20 && card.originalBpm < 300, card.id);
    }
    if (card.originalBpm === null) {
      assert.ok(card.bpmConfirmed === false || card.bpmConfirmed === null, card.id);
    }
    if (card.autoSliced) {
      assert.equal(card.algorithm, 'transient_detection', card.id);
      assert.ok(card.sensitivity >= 0 && card.sensitivity <= 100, card.id);
    }
  }
});

test('Resampling Integrity: offline rendering retains buffer shape and RMS within 3 dB', async () => {
  const { inst, offlineRenders } = loadComponent(FILE, { offline: true });
  const card = inst.SLICE_CARDS.find(entry => entry.id === 'SL-005');
  inst.state.selectedCardId = card.id;
  const sampler = inst.ensureSampler();
  const source = sampler.createGenerated(card);
  const result = await inst.resampleSelected();
  assert.equal(result.length, source.length);
  assert.equal(result.sampleRate, source.sampleRate);
  assert.equal(result.numberOfChannels, source.numberOfChannels);
  assert.deepEqual(offlineRenders, [{ channels:source.numberOfChannels, length:source.length, sampleRate:source.sampleRate }]);
  const loss = db(sampler.rms(result)) - db(sampler.rms(source));
  assert.ok(loss >= -3, 'RMS dropped by ' + loss.toFixed(2) + ' dB');
});

test('stopping the transport cancels samples already scheduled ahead of the clock', () => {
  const { inst, audioCtx } = loadComponent(FILE);
  inst.state.pattern[0][0] = true;
  inst.startTransport();
  assert.equal(audioCtx.__starts.length, 1);
  inst.stopTransport();
  assert.ok(audioCtx.__starts.every(source => source.stopAt <= source.when));
});

test('imported samples identify their user-provided provenance', async () => {
  const { inst } = loadComponent(FILE);
  await inst.importSample({ target:{ files:[{ name:'my-loop.wav', arrayBuffer:async () => new ArrayBuffer() }] } });
  const card = inst.selectedCard();
  assert.equal(card.sourceType, 'user_import');
  assert.equal(card.license, 'User-provided; rights not verified');
  assert.equal(card.originalBpm, null);
  assert.equal(card.bpmConfirmed, false);
});

test('Export Sample Rate: generated WAV is stereo PCM at an allowed rate and depth', () => {
  const { inst } = loadComponent(FILE);
  const card = inst.SLICE_CARDS.find(entry => entry.id === 'SL-013');
  inst.state.selectedCardId = card.id;
  const exported = inst.exportSelectedWav();
  const view = new DataView(exported.buffer);
  const text = (offset, length) => Array.from({ length }, (_, i) =>
    String.fromCharCode(view.getUint8(offset + i))).join('');
  assert.equal(text(0, 4), 'RIFF');
  assert.equal(text(8, 4), 'WAVE');
  assert.equal(view.getUint16(20, true), 1, 'must be PCM');
  assert.equal(view.getUint16(22, true), 2, 'must be stereo');
  assert.ok([44100, 48000].includes(view.getUint32(24, true)));
  assert.ok([16, 24].includes(view.getUint16(34, true)));
});

test('Pattern Chain Continuity: boundaries have no gap over 5 ms or click over -6 dB', () => {
  const { inst } = loadComponent(FILE);
  const timeline = inst.patternChainTimeline(['Pattern 1', 'Pattern 2'], 120, 1);
  assert.equal(timeline[1].start - timeline[0].end, 0);
  assert.ok(timeline[1].start - timeline[0].end <= 0.005);

  const sampler = inst.ensureSampler();
  const a = sampler.createGenerated(inst.SLICE_CARDS[0]);
  const b = sampler.cloneBuffer(a);
  const metrics = sampler.transitionMetrics(a, b, timeline[1].start - timeline[0].end);
  assert.ok(metrics.gapSeconds <= 0.005);
  assert.ok(metrics.clickDb <= -6, 'boundary click was ' + metrics.clickDb + ' dB');
});

test('Slice Mapping: pad number maps directly to the matching buffer offset', () => {
  const { inst, audioCtx } = loadComponent(FILE);
  const card = inst.SLICE_CARDS.find(entry => entry.id === 'SL-001');
  inst.state.selectedCardId = card.id;
  const trigger = inst.playSlice(1, 1.25);
  assert.equal(trigger.pad, 2);
  assert.equal(trigger.offset, card.slices[1].start);
  const scheduled = audioCtx.__starts.at(-1);
  assert.equal(scheduled.when, 1.25);
  assert.equal(scheduled.offset, card.slices[1].start);
  assert.equal(scheduled.duration, card.slices[1].end - card.slices[1].start);

  const bankStep = inst.STEPS.findIndex(step => step.widget === 'sliceBank');
  const view = renderStep(inst, bankStep);
  assert.match(view.slicePads[0].ariaLabel, /^Play pad 1:/);
});

test('auto-slice records its algorithm and respects the 5 ms minimum', () => {
  const { inst } = loadComponent(FILE);
  inst.state.selectedCardId = 'SL-006';
  inst.setSensitivity(85);
  inst.autoSliceSelected();
  const card = inst.selectedCard();
  assert.equal(card.algorithm, 'transient_detection');
  assert.equal(card.sensitivity, 85);
  assert.ok(card.slices.length >= 2);
  assert.ok(card.slices.every(slice => slice.end - slice.start >= 0.005));
});

test('auto-slice refuses files too short for two valid slices', () => {
  const { inst } = loadComponent(FILE);
  const card = inst.selectedCard();
  card.duration = 0.009;
  inst.autoSliceSelected();
  assert.match(inst.state.status, /at least 10 ms/);
});

function fakeFile(name) {
  return { name, type:'audio/wav', arrayBuffer:async () => new ArrayBuffer(16) };
}

// An in-memory stand-in for the IndexedDB import store, attached at the same
// methods the component uses, so the round trip exercises the real
// import/restore code with only the storage swapped out.
function memoryImportStore() {
  const records = new Map();
  return {
    records,
    attach(inst) {
      inst.saveStoredImport = async record => { records.set(record.id, record); return true; };
      inst.readStoredImports = async () => Array.from(records.values());
      inst.clearStoredImports = async () => { records.clear(); return true; };
      inst.deleteStoredImport = async card => records.delete(card.id);
      inst.updateImportStore = async change => {
        let active = true;
        const request = {};
        change({
          get(id) { request.result = records.get(id); return request; },
          put(record) { records.set(record.id, record); }
        }, { abort() { active = false; } });
        request.onsuccess();
        return active;
      };
    },
  };
}

test('multi-file import fills successive slots from the selected card, wrapping at the bank end', async () => {
  const { inst, html, dispose } = loadComponent(FILE);
  try {
    assert.match(html, /<input type="file" multiple /);
    inst.state.selectedCardId = 'SL-014';
    await inst.importSample({ target:{ files:[fakeFile('a.wav'), fakeFile('b.mp3'), fakeFile('c.aif')] } });
    const byId = Object.fromEntries(inst.SLICE_CARDS.map(card => [card.id, card]));
    assert.equal(byId['SL-014'].sourceType, 'user_import');
    assert.equal(byId['SL-015'].sourceType, 'user_import');
    assert.equal(byId['SL-001'].sourceType, 'user_import');
    assert.equal(byId['SL-002'].sourceType, 'original_synthesis');
    assert.equal(byId['SL-014'].title, 'a.wav');
    assert.equal(byId['SL-015'].title, 'b.mp3');
    assert.equal(byId['SL-001'].title, 'c.aif');
    assert.match(inst.state.status, /Imported 3 samples/);
  } finally { dispose(); }
});

test('multi-file import stops at the 15 slots and reports the rest as skipped', async () => {
  const { inst, dispose } = loadComponent(FILE);
  try {
    const files = Array.from({ length:17 }, (_, i) => fakeFile('f' + (i + 1) + '.wav'));
    await inst.importSample({ target:{ files } });
    assert.equal(inst.SLICE_CARDS.filter(card => card.sourceType === 'user_import').length, 15);
    assert.match(inst.state.status, /Imported 15 samples/);
    assert.match(inst.state.status, /Skipped 2: f16\.wav \(bank full/);
  } finally { dispose(); }
});

test('multi-file import skips a file under 5 ms without consuming its slot', async () => {
  const { inst, audioCtx, dispose } = loadComponent(FILE);
  try {
    let decodes = 0;
    const realDecode = audioCtx.decodeAudioData;
    audioCtx.decodeAudioData = async () => { decodes += 1; return audioCtx.createBuffer(2, decodes === 2 ? 100 : 48000, 48000); };
    await inst.importSample({ target:{ files:[fakeFile('good-1.wav'), fakeFile('tiny.wav'), fakeFile('good-2.wav')] } });
    audioCtx.decodeAudioData = realDecode;
    const byId = Object.fromEntries(inst.SLICE_CARDS.map(card => [card.id, card]));
    assert.equal(byId['SL-001'].title, 'good-1.wav');
    assert.equal(byId['SL-002'].title, 'good-2.wav');
    assert.equal(byId['SL-003'].sourceType, 'original_synthesis');
    assert.match(inst.state.status, /tiny\.wav \(shorter than 5 ms\)/);
  } finally { dispose(); }
});

test('imported samples survive a refresh: a new instance restores them from the store, playable', async () => {
  const store = memoryImportStore();
  const first = loadComponent(FILE);
  try {
    store.attach(first.inst);
    first.inst.state.keepImports = true;
    first.inst.state.selectedCardId = 'SL-003';
    await first.inst.importSample({ target:{ files:[fakeFile('kick.wav'), fakeFile('snare.wav')] } });
    assert.equal(store.records.size, 2);
    assert.match(first.inst.selectedCard().provenance, /Stored in this browser/);
  } finally { first.dispose(); }

  const second = loadComponent(FILE);
  try {
    store.attach(second.inst);
    const restored = await second.inst.restoreImports();
    assert.equal(restored, 2);
    const byId = Object.fromEntries(second.inst.SLICE_CARDS.map(card => [card.id, card]));
    assert.equal(byId['SL-003'].sourceType, 'user_import');
    assert.equal(byId['SL-003'].title, 'kick.wav');
    assert.equal(byId['SL-004'].title, 'snare.wav');
    assert.equal(byId['SL-005'].sourceType, 'original_synthesis');
    second.inst.state.selectedCardId = 'SL-003';
    const trigger = second.inst.playSlice(0);
    assert.equal(trigger.cardId, 'SL-003');
    assert.equal(trigger.offset, 0);
    assert.ok(trigger.duration > 0);
  } finally { second.dispose(); }
});

test('slice edits on an imported card are stored with the import and restored', async () => {
  const store = memoryImportStore();
  const first = loadComponent(FILE);
  let sliceCount;
  try {
    store.attach(first.inst);
    first.inst.state.keepImports = true;
    first.audioCtx.decodeAudioData = async () => {
      const buffer = first.audioCtx.createBuffer(2, 48000, 48000);
      buffer.getChannelData(0)[24000] = 0.8;
      return buffer;
    };
    await first.inst.importSample({ target:{ files:[fakeFile('loop.wav')] } });
    first.inst.setSensitivity(85);
    first.inst.autoSliceSelected();
    const card = first.inst.selectedCard();
    assert.equal(card.sourceType, 'user_import');
    assert.ok(card.slices.length >= 2, 'auto-slice should split the imported buffer');
    sliceCount = card.slices.length;
    await first.inst.saveStoredImportSlices(card);
    assert.equal(store.records.get('SL-001').slices.length, sliceCount);
  } finally { first.dispose(); }

  const second = loadComponent(FILE);
  try {
    store.attach(second.inst);
    await second.inst.restoreImports();
    const card = second.inst.SLICE_CARDS.find(entry => entry.id === 'SL-001');
    assert.equal(card.sourceType, 'user_import');
    assert.equal(card.slices.length, sliceCount);
    assert.equal(card.autoSliced, true);
    assert.equal(card.sensitivity, 85);
  } finally { second.dispose(); }
});

test('four bars of programmed audio have the right onsets and a bounce keeps its own mix', t => {
  const { inst, audioCtx, dispose } = loadComponent(FILE);
  t.after(dispose);
  inst.setTempo(100);
  assert.equal(inst.bouncePattern(), undefined);
  assert.equal(inst.bounces.length, 0);
  const card = inst.selectedCard();
  const buffer = audioCtx.createBuffer(1, 48000, 48000);
  buffer.getChannelData(0)[0] = 0.5;
  buffer.getChannelData(0)[24000] = -0.25;
  inst.ensureSampler().buffers.set(card.id, buffer);
  card.slices = inst.makeSlices(2,1);
  const source = inst.exportSelectedWav();
  inst.togglePatternStep(0);
  inst.selectTrack(1);
  inst.togglePatternStep(5);
  const bounced = inst.bouncePattern();
  const exported = inst.exportPatternWav();
  assert.equal(exported.buffer.byteLength, 44 + 460800 * 4);
  assert.deepEqual(exported.buffer, inst.sampler.encodeWav(bounced, 16));
  assert.equal(bounced.duration, 9.6);
  for (let ch = 0; ch < 2; ch++) {
    const samples = bounced.getChannelData(ch);
    assert.equal(samples.filter(Boolean).length, 8);
    for (let bar = 0; bar < 4; bar++) {
      assert.equal(samples[bar * 115200], 0.5);
      assert.equal(samples[bar * 115200 + 5 * 7200], -0.25);
    }
  }
  inst.togglePatternStep(5);
  assert.equal(inst.renderPattern().getChannelData(0)[36000], 0);
  assert.equal(inst.bounces[0].buffer.getChannelData(0)[36000], -0.25);
  assert.deepEqual(source.buffer, inst.exportSelectedWav().buffer);
  assert.equal(new DataView(source.buffer).getUint16(22,true), 1);
  inst.renderVals().bounces[0].play();
  assert.equal(audioCtx.__starts.at(-1).node.buffer, bounced);
  inst.renderVals().bounces[0].remove();
  assert.equal(inst.bounces.length, 0);
});

test('generated peaks use actual PCM, voices match the labels and slicing survives a fresh engine', t => {
  const first = loadComponent(FILE);
  t.after(first.dispose);
  const inst = first.inst, card = inst.selectedCard(), sampler = inst.ensureSampler();
  const original = inst.exportSelectedWav().buffer;
  assert.deepEqual(card.waveform, inst.SamplerEngineClass.peaks(sampler.buffers.get(card.id).getChannelData(0)));
  assert.deepEqual(card.events.map(event => event.voice), card.slices.map(s => s.label));
  assert.ok(Math.abs(card.duration - 240 / 82) <= 1 / card.sampleRate);
  assert.deepEqual(inst.SLICE_CARDS[14].notes, [130.81,164.81,196]);
  assert.deepEqual(inst.SLICE_CARDS[4].notes, [110,130.81,164.81,196]);
  inst.autoSliceSelected();
  inst.waveformKeydown({ key:'Enter', preventDefault() {} });
  inst.waveformKeydown({ key:'ArrowUp', preventDefault() {} });
  assert.deepEqual(inst.exportSelectedWav().buffer, original);
  const second = loadComponent(FILE);
  t.after(second.dispose);
  second.inst.state.sliceEdits = structuredClone(inst.state.sliceEdits);
  second.inst.applySliceEdits();
  assert.deepEqual(second.inst.selectedCard().slices, card.slices);
  assert.deepEqual(second.inst.exportSelectedWav().buffer, original);
});

test('all sixteen pads can be selected and one-shot rows cannot silently double up', t => {
  const { inst, audioCtx, dispose } = loadComponent(FILE);
  t.after(dispose);
  inst.equalSlices(16);
  inst.renderVals().nextPage();
  inst.renderVals().slicePads[7].play();
  assert.equal(inst.state.selectedTrack, 15);
  assert.equal(inst.sampler.lastTrigger.pad, 16);
  inst.togglePatternStep(0);
  inst.selectCard('SL-002');
  inst.waveformKeydown({ key:'Enter', preventDefault() {} });
  inst.waveformKeydown({ key:'ArrowUp', preventDefault() {} });
  assert.equal(inst.state.selectedSliceIndex, null);
  assert.ok(inst.renderVals().slicePads[1].empty);
  assert.equal(inst.renderVals().canBounce, false);
  inst.selectTrack(1);
  assert.equal(inst.state.selectedTrack, 0);
  inst.startTransport();
  assert.equal(audioCtx.__starts.length, 1, 'the old pad 16 hit must not play slice 1');
  inst.stopTransport();
  inst.togglePatternStep(0);
  assert.equal(inst.renderVals().canBounce, true);
  inst.clearPattern();
  inst.undoClear();
  assert.equal(inst.state.pattern[15][0], true);
  assert.equal(inst.state.pattern[0][0], true);
});

test('storage is opt-in and removal revives the source card without deleting other imports', async t => {
  const store = memoryImportStore();
  const { inst, dispose } = loadComponent(FILE);
  t.after(dispose);
  store.attach(inst);
  await inst.importSample({ target:{ files:[fakeFile('temporary.wav')] } });
  assert.equal(store.records.size, 0);
  assert.match(inst.selectedCard().provenance, /Temporary/);
  inst.renderVals().changeKeep({target:{checked:true}});
  assert.ok(!('keepImports' in inst.snapshotForPersist()));
  await inst.importSample({ target:{ files:[fakeFile('keep.wav'), fakeFile('other.wav')] } });
  assert.equal(inst.selectedCard().id, 'SL-002');
  assert.equal(store.records.size, 2);
  await inst.forgetSelected();
  assert.equal(inst.selectedCard().title, 'Classic House Kick');
  assert.equal(store.records.size, 1);
  assert.equal(store.records.get('SL-003').name, 'other.wav');
  inst.restart();
  assert.equal(store.records.size, 0);
});

test('failed storage retains temporary playback and reports the failure', async t => {
  const { inst, dispose } = loadComponent(FILE);
  t.after(dispose);
  inst.state.keepImports = true;
  inst.saveStoredImport = async () => false;
  await inst.importSample({target:{files:[fakeFile('still-here.wav')]}});
  assert.match(inst.state.status, /temporary/);
  assert.equal(inst.selectedCard().stored, false);
  assert.equal(inst.playSlice(0).duration, 1);
});

test('hardware notes distinguish device capabilities with references', () => {
  const { inst } = loadComponent(FILE);
  const route = (device, week) => {
    inst.state.device = device;
    const note = inst.deviceRoute({weekTag:'Week ' + week});
    assert.match(note.href, /^https:/);
    return note.tip;
  };
  assert.match(route('rhythm', 3), /4, 8 or 16/);
  assert.match(route('rhythm', 6), /pad 31.*pad 17.*64 steps/);
  assert.match(route('tracks', 6), /external/);
  assert.match(route('elektron', 5), /Chains disappear/);
  assert.match(route('roland', 6), /16-bit linear at 48 kHz/);
});

test('exporting an individual pad uses its own boundaries and leaves the source alone', t => {
  const { inst, dispose } = loadComponent(FILE);
  t.after(dispose);
  inst.equalSlices(16);
  inst.selectTrack(15);
  const { buffer } = inst.exportPadWav();
  const source = inst.ensureSampler().createGenerated(inst.selectedCard());
  const start = Math.round(inst.selectedCard().slices[15].start * source.sampleRate);
  assert.equal(buffer.byteLength, 44 + (source.length - start) * 4);
  assert.deepEqual(new Uint8Array(buffer,44), new Uint8Array(inst.exportSelectedWav().buffer,44 + start * 4));
});

test('legacy eight-row saves keep the old notes and gain eight playable empty rows', () => {
  const { inst } = loadComponent(FILE);
  inst.state.pattern = inst.state.pattern.slice(0,8);
  inst.state.pattern[7][15] = true;
  inst.normalizeGrid();
  assert.equal(inst.state.pattern.length,16);
  assert.equal(inst.state.pattern[7][15],true);
  assert.ok(inst.state.pattern.slice(8).every(row => row.every(on => !on)));
});
