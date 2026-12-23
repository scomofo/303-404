import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readGuide } from './harness.mjs';
import { dom } from './dom-fixture.mjs';

function run(scope, ...files) {
  for (const file of files) runInNewContext(readGuide(file), scope);
  return scope;
}
const blob = new Blob(['a live take'], { type: 'audio/webm' });
const take = { blob, extension: 'webm', source: 'Drop Lab', name: 'Night drive', number: 1, createdAt: Date.now() };

for (const page of ['groove-studio.html', 'drop-lab.html']) {
  test(page + ' keeps only on request, tracks the precise recording across rotation and leaves downloads usable', async () => {
    const document = dom(readGuide(page)), $ = id => document.getElementById(id);
    const scope = run({ document, URL }, 'studio/audio.js');
    let writes = 0, commit;
    scope.DCMusicStorage = { keepTake(recording) {
      writes++; assert.equal(recording.blob, blob);
      return new Promise(resolve => { commit = resolve; });
    } };
    const history = new scope.DCStudioAudio.TakeHistory(() => {}, 'Drop Lab');
    history.add(blob, 'webm', 'My groove');
    assert.equal(writes, 0);
    assert.equal(history.unsaved, true);
    const saving = $('keep-take').fire('click');
    await $('keep-take').fire('click');
    assert.equal(writes, 1);
    assert.equal(history.unsaved, true);
    history.add(new Blob(['second']), 'ogg', 'Another');
    commit(1); await saving;
    assert.equal($('keep-take-previous').textContent, 'Kept in My Music');
    assert.equal($('keep-take').disabled, false);
    assert.equal(history.unsaved, true);
    scope.DCMusicStorage.keepTake = async () => { throw new Error('Quota exceeded'); };
    await $('keep-take').fire('click');
    assert.match($('keep-status').textContent, /Download/);
    assert.equal($('keep-take').disabled, false);
    assert.match($('download-take').download, /\.ogg$/);
    assert.match($('download-take-previous').download, /\.webm$/);
    await $('download-take').fire('click');
    assert.equal(history.unsaved, false);
    scope.DCMusicStorage.hasTake = async () => false;
    await history.checkKept(history.takes[1]);
    assert.equal($('keep-take-previous').disabled, false);
    assert.equal(history.unsaved, true);
    assert.match($('keep-status-previous').textContent, /save this copy again/);
    history.close();
  });
}

test('IndexedDB failure after request success cannot report a kept take', async () => {
  let closing = 0, writes = 0;
  const tx = { objectStore: () => ({ add() { writes++; return { result: 1 }; } }) };
  const open = { result: { close() { closing++; }, transaction: () => tx } };
  const storage = run({ Blob, indexedDB: { open: () => open } }, 'music-storage.js').DCMusicStorage;
  const saving = storage.keepTake(take);
  open.onsuccess();
  assert.equal(writes, 1);
  tx.error = new Error('Quota exceeded'); tx.onabort();
  await assert.rejects(saving, /Quota/);
  assert.equal(closing, 1);
  const blocked = storage.keepTake(take);
  open.onblocked(); open.onsuccess();
  await assert.rejects(blocked, /blocked/);
  assert.equal(writes, 1);
  assert.equal(closing, 2);
  await assert.rejects(storage.keepTake({ ...take, blob: new Blob() }), /Invalid/);
});

test('kept recordings list newest first, skip damaged data and delete only the requested ID', async () => {
  let removed;
  const records = [{ ...take, id: 1 }, { ...take, id: 2 }, { id: 9, blob: null }];
  const store = { getAll: () => ({ result: records }), delete(id) { removed = id; return {}; } };
  const tx = { objectStore: () => store };
  const open = { result: { close() {}, transaction: () => tx } };
  const storage = run({ Blob, indexedDB: { open: () => open } }, 'music-storage.js').DCMusicStorage;
  const read = storage.listTakes();
  open.onsuccess(); tx.oncomplete();
  const result = await read;
  assert.equal(result.damaged, 1);
  assert.deepEqual(Array.from(result.takes, r => r.id), [2, 1]);
  assert.equal(removed, undefined);
  const deletion = storage.removeTake(2);
  open.onsuccess(); tx.oncomplete();
  await deletion;
  assert.equal(removed, 2);
});

test('favorites are independent of projects and safely fail on unwritable storage', () => {
  const scope = run({}, 'studio/banks.js', 'studio/project.js', 'music-storage.js');
  const P = scope.DCStudioProject, M = scope.DCMusicStorage, data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
  const project = P.createProject(scope.DCStudioBanks);
  new P.ProjectStore(storage).save(project);
  const raw = storage.getItem(P.PREFIX + project.id);
  M.setFavorite(storage, project.id, true);
  assert.equal(M.favorite(storage, project.id), true);
  M.setFavorite(storage, project.id, false);
  assert.equal(M.favorite(storage, project.id), false);
  assert.equal(storage.getItem(P.PREFIX + project.id), raw);
  assert.equal(data.size, 1);
  storage.setItem = () => { throw new Error('Storage blocked'); };
  assert.throws(() => M.setFavorite(storage, project.id, true), /blocked/);
});

test('the library previews four bars of the stored scene and stops when hidden, filtered or superseded', async () => {
  const scope = run({}, 'studio/banks.js', 'studio/project.js', 'practice-sessions.js',
    'course-catalog.js', 'practice-home.js', 'ear-exercises.js', 'ear-practice.js', 'music-storage.js');
  const P = scope.DCStudioProject, data = new Map();
  const storage = {
    get length() { return data.size; }, key: i => [...data.keys()][i],
    getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value),
  };
  const project = P.createProject(scope.DCStudioBanks);
  project.lastScene = 'D';
  const store = new P.ProjectStore(storage);
  const T = scope.DCEarPractice;
  const log = new T.History(storage);
  log.answer(scope.DCEarExercises.exercises[0], T.dayNumber(), false);
  log.answer(scope.DCEarExercises.exercises[1], T.dayNumber(), true);
  const course = scope.DCCourseCatalog.find(c => c.id === 'behringer');
  const pinned = scope.DCStudioBanks.bass.filter(c => c.needsAccentSlideReview).map(c => c.id);
  storage.setItem(course.storageKey, JSON.stringify({ version: course.version, state: { sbPinned: pinned } }));
  store.save(project);
  store.save({ ...project, id: 'silent', master: 0 });
  store.save({ ...project, id: 'second' });
  const document = dom(readGuide('my-music.html'));
  const create = document.createElement;
  document.createElement = tag => {
    const node = create(tag);
    node.insertBefore = (child, before) => node.children.splice(node.children.indexOf(before), 0, child);
    return node;
  };
  const window = { localStorage: storage, addEventListener() {} };
  const transports = [];
  const audio = {
    ensureAudioContext: async () => ({}),
    Transport: class {
      constructor(_, getClip) { this.clip = getClip(); transports.push(this); }
      start(mode) { this.mode = mode; this.running = true; }
      stop() { this.running = false; }
    },
  };
  Object.assign(scope, { document, window, DCStudioAudio: audio });
  run(scope, 'my-music.js');
  const practice = document.getElementById('practice-list');
  assert.equal(practice.children.length, 1);
  assert.equal(practice.querySelector('a').href, './index.html?listen=platform-one#listening');
  const pins = document.getElementById('favorites-list').children;
  assert.equal(pins.length, 6);
  for (const pin of pins) assert.match(pin.querySelector('p').textContent, /Unverified accent and slide/);
  const projects = document.getElementById('projects-list');
  const controls = projects.querySelectorAll('button').filter(el => el.dataset.previewProject);
  const find = id => controls.find(c => c.dataset.previewProject === id);
  const first = find(project.id);
  assert.equal(find('silent').disabled, true);
  assert.equal(transports.length, 0);
  await first.fire('click');
  assert.equal(transports[0].mode, 'arrangement');
  assert.equal(JSON.stringify(transports[0].clip.arrangement), '[{"scene":"D","bars":4}]');
  assert.equal(first.getAttribute('aria-pressed'), 'true');
  await find('second').fire('click');
  assert.equal(transports[0].running, false);
  document.hidden = true; await document.fire('visibilitychange');
  assert.equal(transports[1].running, false);
  document.hidden = false;
  await first.fire('click');
  const search = document.getElementById('music-search');
  search.value = 'no such project'; await search.fire('input');
  assert.equal(transports[2].running, false);
  assert.equal(first.getAttribute('aria-pressed'), 'false');
  assert.equal(store.isCurrent(project.id), true);
  assert.equal(store.isCurrent('silent'), true);
});
