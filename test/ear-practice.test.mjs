import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readGuide } from './harness.mjs';

const env = {};
for (const script of ['ear-exercises.js', 'ear-practice.js']) runInNewContext(readGuide(script), env);
const T = env.DCEarPractice;
const items = env.DCEarExercises.exercises;
const [rhythm, bass, accents] = items;
function history() {
  const data = new Map();
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  return { data, storage, log: new T.History(storage) };
}

test('the civil calendar gives one challenge each day across weekends, leap days and clock changes', () => {
  const start = T.dayNumber(new Date(2024, 1, 27, 23, 59));
  const cycle = new Set();
  for (let day = 0; day < 30; day++) {
    assert.equal(T.dayNumber(new Date(2024, 1, 27 + day, 0, 1)), start + day);
    cycle.add(T.daily(start + day).id);
  }
  assert.equal(cycle.size, 30);
  assert.equal(T.daily(start + 30), T.daily(start));
  assert.equal(T.daily(-1), items[29]);
});

test('a retry solves the question but cannot inflate first answers, even across tabs and reload', () => {
  const { storage, log, data } = history();
  const tab = new T.History(storage);
  assert.equal(tab.snapshot(40).items[0].last, undefined);
  assert.equal(data.size, 0);
  log.answer(rhythm, 40, false);
  tab.answer(rhythm, 40, true);
  log.answer(rhythm, 40, false);
  const saved = new T.History(storage).snapshot(40).items[0];
  assert.equal(saved.today.first, false);
  assert.equal(saved.today.solved, true);
  assert.equal(saved.rows.length, 1);
  log.answer(rhythm, 41, true);
  assert.equal(T.week(tab.snapshot(41)).first, 1);
  assert.equal(T.week(tab.snapshot(41)).days, 2);
  assert.equal(T.week(tab.snapshot(41)).solved, 2);
});

test('the coach prioritizes unfinished work, same-skill transfer and delayed review', () => {
  const { log } = history();
  log.answer(bass, 90, false);
  assert.equal(T.coach(log.snapshot(90), rhythm).exercise, bass);
  log.answer(bass, 90, true);
  const next = T.coach(log.snapshot(90), bass);
  assert.equal(next.exercise.skill, 'bass');
  assert.notEqual(next.exercise, bass);
  assert.equal(T.coach(log.snapshot(91), accents).exercise, bass);
  log.answer(bass, 91, true);
  assert.notEqual(T.coach(log.snapshot(92), accents).exercise, bass);
  for (const e of items) log.answer(e, 92, true);
  assert.equal(T.coach(log.snapshot(92), bass), null);
  assert.ok(T.coach(log.snapshot(93), bass));
});

test('a seven-day report excludes prior days, project data and per-question identifiers', () => {
  const { log, data } = history();
  data.set('303-404/studio/project/private', 'secret');
  for (const day of [1, 7, 8, 14]) log.answer(rhythm, day, day !== 14);
  log.answer(bass, 14, true);
  log.answer(accents, 15, true);
  const snapshot = log.snapshot(14);
  const report = T.report(snapshot, ['1970-01-10', 'unrelated private data']);
  assert.equal(report.activity.length, 7);
  assert.equal(report.activity[0].date, '1970-01-09');
  assert.equal(report.activity.filter(d => d.practised).length, 3);
  assert.equal(report.listening.days, 2);
  assert.equal(report.listening.tried, 3);
  assert.equal(report.listening.first, 2);
  assert.equal(T.week(snapshot, 1).tried, 2);
  assert.doesNotMatch(JSON.stringify(report), /secret|private|platform-one|violet-hour|project/);
});

test('history is bounded and isolates unreadable entries, blocked storage and quota errors', () => {
  const { log, data, storage } = history();
  for (let day = 0; day < 45; day++) log.answer(rhythm, day, true);
  assert.equal(log.snapshot(45).items[0].rows.length, 30);
  for (const bad of ['{', '[]x', '{}', '[{"first":true,"solved":false,"day":45}]']) {
    data.set(T.prefix + bass.id, bad);
    const reader = new T.History(storage);
    reader.answer(bass, 45, false);
    assert.equal(reader.snapshot(45).unavailable, true);
    assert.equal(reader.snapshot(45).items[1].today.solved, false);
    assert.equal(data.get(T.prefix + bass.id), bad);
  }
  for (const store of [undefined, { getItem: () => null, setItem() { throw new Error('quota'); } }]) {
    const blocked = new T.History(store);
    blocked.answer(rhythm, 45, false);
    blocked.answer(rhythm, 45, true);
    assert.equal(blocked.snapshot(45).unavailable, true);
    assert.equal(T.week(blocked.snapshot(45)).first, 0);
    assert.equal(T.week(blocked.snapshot(45)).solved, 1);
  }
});
