import test from 'node:test';
import assert from 'node:assert/strict';
import { makeAudioContext } from './harness.mjs';
import '../studio/project.js';
import '../studio/banks.js';
import '../studio/audio.js';
import '../ear-exercises.js';

const P = globalThis.DCStudioProject;
const banks = globalThis.DCStudioBanks;
const { exercises, createProject } = globalThis.DCEarExercises;

// An independent answer key. Each entry names the correct text, exactly which
// musical events may change, and the first step where the player should hear it.
// A minus removes a step. Within a notes edit the two pitches are before and after.
const key = {
  'platform-one': ['The last hi-hat', 'ch -15', 15],
  'violet-hour': ['On beats one and three', 'notes 1:D2>D3 9:D2>D3', 1],
  'paper-moon': ['Between the beats', 'accent -1 -5 -9 -13 +3 +7 +11 +15', 1],
  'glass-house': ['Low to high', 'slide +1 +9', 1],
  'low-tide': ['The bassline', 'muteDrums true', 1],
  'south-pier': ['One step earlier', 'cp -13 +12', 12],
  'blue-room': ['It falls', 'notes 10:A2>E3 14:E3>A2', 10],
  'corner-shop': ['The second hit', 'ac +5 +13', 5],
  'signal-hill': ['The notes separate', 'slide -4 -11', 4],
  'amber-line': ['A bass riff', 'muteBass false', 2],
  'market-street': ['Four', 'bd +7 +15', 7],
  'cedar-park': ['Beat two', 'notes 5:C3>null 7:D#3>null', 5],
  'green-light': ['All four sound even', 'accent -3 -11', 3],
  'after-dark': ['The last two beats', 'slide +9 +13', 9],
  'red-brick': ['Closed hi-hat', 'bd -1 -4 -7 -12, sd -9', 1],
  orbit: ['Beat four', 'sd +14 +15 +16', 14],
  'north-window': ['Down an octave', 'notes 1:A2>A1 4:C3>C2 6:E3>E2 8:D3>D2 9:C3>C2 12:A2>A1 15:G2>G1', 1],
  'east-bank': ['The first', 'ac -3 -11 +1 +9', 1],
  'night-ferry': ['Two', 'slide +13 +14', 13],
  sandstone: ['A hi-hat pattern', 'oh +4 +12, ch +1 +3 +5 +7 +9 +11 +13 +15', 1],
  'district-five': ['They ring longer', 'oh +7 +15, ch -7 -15', 7],
  'twin-lakes': ['The same pitch', 'notes 7:G2>C2 15:G2>C2', 7],
  satin: ['The middle note', 'accent +3 +11', 3],
  'rain-check': ['The falling pairs', 'slide -2 -10 +6 +14', 2],
  'silver-city': ['The bassline', 'muteBass true', 1],
  terracotta: ['Low to high', 'lt -15 +13, ht -13 +15', 13],
  opal: ['It repeats one pitch', 'notes 4:A#2>G2 7:D3>G2 12:A#2>G2 15:D3>G2', 4],
  midtown: ['Two and four', 'ac -1 -9 +5 +13', 1],
  daybreak: ['All three notes', 'slide +2 +10', 2],
  horizon: ['Claps and hi-hats', 'muteDrums false', 1],
};

function changes(a, b) {
  const edits = [];
  function row(name, from, to) {
    const hits = [...from.filter(i => !to.includes(i)).map(i => '-' + (i + 1)),
      ...to.filter(i => !from.includes(i)).map(i => '+' + (i + 1))];
    if (hits.length) edits.push([name, ...hits].join(' '));
  }
  for (const voice of P.VOICES) row(voice, a.drums.rows[voice], b.drums.rows[voice]);
  for (const name of ['accent', 'slide']) row(name, a.bass[name], b.bass[name]);
  const notes = a.bass.notes.flatMap((n, i) => n === b.bass.notes[i] ? [] : [`${i + 1}:${n}>${b.bass.notes[i]}`]);
  if (notes.length) edits.push('notes ' + notes.join(' '));
  for (const name of Object.keys(a.mix)) if (a.mix[name] !== b.mix[name]) edits.push(name + ' ' + b.mix[name]);
  assert.equal(a.bass.waveform, b.bass.waveform);
  assert.deepEqual(a.drums.pair, b.drums.pair);
  return edits.join(', ');
}

test('30 unique questions cover all five skills and balance answer positions within each skill', () => {
  assert.equal(exercises.length, 30);
  assert.deepEqual(exercises.map(e => e.id).sort(), Object.keys(key).sort());
  for (const field of ['title', 'question', 'hint', 'explanation', 'prompt']) {
    assert.ok(exercises.every(e => e[field].trim()));
    assert.equal(new Set(exercises.map(e => e[field])).size, 30, field);
  }
  for (const skill of ['rhythm', 'bass', 'accents', 'slides', 'arrangement']) {
    assert.deepEqual(exercises.filter(e => e.skill === skill).map(e => e.answer).sort(), [0, 0, 1, 1, 2, 2]);
  }
  for (const item of exercises) {
    assert.equal(item.choices.length, 3);
    assert.equal(new Set(item.choices).size, 3);
    assert.equal(item.choices[item.answer], key[item.id][0], item.id);
  }
});

test('each editable exercise starts fresh, keeps A and B independent and changes exactly the keyed events', () => {
  const unmodified = JSON.stringify(banks);
  for (const item of exercises) {
    const project = createProject(banks, item);
    assert.deepEqual(project, P.validateProject(project));
    assert.equal(project.name, item.title);
    assert.equal(project.bpm, item.bpm);
    assert.equal(project.lastScene, 'B');
    assert.deepEqual(project.arrangement, [{ scene:'A', bars:2 }, { scene:'B', bars:2 }]);
    assert.ok(project.scenes.every(P.canHear), item.id);
    const [a, b] = project.scenes;
    assert.equal(changes(a, b), key[item.id][1], item.id);
    for (const { bass, drums } of [a, b]) {
      assert.ok(bass.accent.every(i => bass.notes[i]));
      assert.ok(bass.slide.every(i => bass.notes[i] && bass.notes[i + 1] && bass.notes[i] !== bass.notes[i + 1]));
      assert.ok(drums.rows.ac.every(i => P.VOICES.some(v => v !== 'ac' && drums.rows[v].includes(i))));
    }
    const original = structuredClone(project.scenes);
    b.bass.notes[0] = 'C5';
    b.drums.rows.bd.push(15);
    assert.deepEqual(a, original[0]);
    assert.deepEqual(project.scenes[3], original[3]);
    const again = createProject(banks, item);
    assert.notEqual(again.id, project.id);
    assert.deepEqual(again.scenes, original);
  }
  assert.equal(JSON.stringify(banks), unmodified);
  assert.throws(() => createProject(banks, { id:'unknown' }), /Unknown/);
});

// Use the real Studio engine with the Web Audio stub. Compare audible drum
// triggers and the pitch, filter and amplitude envelopes it actually schedules.
// Exclude absolute time so repeated bars of the same music compare equal.
function trace(project) {
  const engine = new globalThis.DCStudioAudio.Engine(makeAudioContext(), project.master);
  const hits = [];
  const drum = engine.drum.bind(engine);
  engine.drum = (voice, time, volume) => { hits.push([voice, volume]); return drum(voice, time, volume); };
  const params = [engine.oscillators[0].osc.frequency, engine.filter.frequency, engine.envelope.gain];
  const events = P.arrangementEvents(project).map(event => {
    const scene = project.scenes.find(s => s.id === event.sceneId);
    const starts = params.map(param => param.calls.length);
    hits.length = 0;
    engine.scheduleStep(scene, event, event.time, project.bpm);
    const bass = params.map((param, i) => param.calls.slice(starts[i]).map(c => [c.op, c.v]));
    return JSON.stringify([
      engine.drums.gain.calls.at(-1).v ? hits : [],
      engine.bass.gain.calls.at(-1).v && bass[0].length ? bass : [],
    ]);
  });
  engine.stop();
  return events;
}

test('Studio schedules 30 distinct comparisons and the first audible edit occurs on the intended step of both B bars', () => {
  const unique = new Set();
  for (const item of exercises) {
    const events = trace(createProject(banks, item));
    assert.equal(events.length, 64);
    const a = events.slice(0, 16), b = events.slice(32, 48);
    assert.deepEqual(events.slice(16, 32), a, item.id);
    assert.deepEqual(events.slice(48), b, item.id);
    assert.equal(a.findIndex((value, i) => value !== b[i]) + 1, key[item.id][2], item.id);
    unique.add(JSON.stringify([a, b]));
  }
  assert.equal(unique.size, 30);
});
