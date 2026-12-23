(() => {
  const P = globalThis.DCStudioProject, A = globalThis.DCStudioAudio, banks = globalThis.DCStudioBanks;
  const $ = id => document.getElementById(id);
  const make = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
  const option = (value, label) => make('option', label, { value });
  const filename = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'groove';
  let store = null, projects = new Map(), project, selectedScene = 'B', voice = 'bd', selectedNote = 0;
  let dirty = false, saveTimer = null, history = [], future = [], undoGroup = null, lastBackup = '';
  let ctx = null, transport = null, starting = false, audioRequest = 0, lastEvent = null;
  let recorder = null, recordLimit = null, exporting = false, preparingTake = false;

  const takes = new A.TakeHistory(() => stopPlayback('Listening to your recorded take.'), 'Groove Studio');
  function status(message) { $('status').textContent = message; }
  function error(message) { $('error').textContent = message; $('error').hidden = !message; }
  function scene() { return project.scenes.find(scene => scene.id === selectedScene); }
  function download(blob, name) {
    const url = URL.createObjectURL(blob), link = make('a', '', { href: url, download: name });
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const session = globalThis.DCStudioSession = {
    mission: null,
    saved: () => !dirty && projects.has(project.id) && store?.isCurrent(project.id) ? { projectId: project.id, scene: selectedScene } : null,
    save() {
      if (!projects.has(project.id) || P.defaultScene(project) !== selectedScene || !store?.isCurrent(project.id)) dirty = true;
      return save();
    },
    prepareSwitch: canLeaveProject,
    enter(mission, record) {
      this.mission = mission;
      if (record.projectId) {
        const target = projects.get(record.projectId);
        if (target) {
          if (project.id !== target.id || selectedScene !== record.scene) useProject(target, record.scene);
        } else {
          useProject(P.createProject(banks));
          error('Your linked project is missing or unreadable. A fresh starter is open. Choose a project in Projects & backups, then Save for later to reconnect it.');
          $('library').open = true;
        }
      }
      renderBassHelp();
    },
  };
  function renderBassHelp() {
    const s = scene();
    const required = session.mission === 'bass-space' ? 3 : session.mission === 'breakdown' && s.id === 'C' ? 1 : 0;
    $('bass-help-text').textContent = required === 3 ? 'Choose at least three sounding bass notes to compare the rests and an accent.' : 'Add a sounding bass line before muting drums in the breakdown.';
    $('bass-help').hidden = !required ||
      (project.master > 0 && !s.mix.muteBass && s.mix.bass > 0 && s.bass.notes.filter(Boolean).length >= required);
  }
  function save() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!dirty) return true;
    try {
      if (!store) throw new Error('Storage unavailable');
      project.lastScene = selectedScene;
      store.save(project); projects.set(project.id, P.copy(project)); dirty = false;
      $('save-state').textContent = 'Saved in this browser';
      renderLibrary();
      if (project.master && project.scenes.some(P.canHear)) globalThis.DCActivity?.mark();
      session.onSaved?.(false);
      return true;
    } catch (err) {
      $('save-state').textContent = 'Not saved in this browser';
      error(err.message.includes('another tab') ? err.message : 'Could not save in this browser. Download a project backup to keep your changes.');
      return false;
    }
  }
  function changed() {
    dirty = true; $('save-state').textContent = 'Unsaved changes';
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 300);
    $('undo').disabled = !history.length; $('redo').disabled = !future.length;
  }
  function mutate(fn, { group = null, view = 'editor', stop = false } = {}) {
    const before = P.copy(project);
    try {
      if (stop) stopPlayback();
      fn(project); project = P.validateProject(project);
      if (group === null || undoGroup !== group) { history.push(before); if (history.length > 40) history.shift(); }
      undoGroup = group; future = []; changed();
      if (view === 'mix') renderMix();
      // Renaming fires on blur. Preserve the button receiving the next click.
      else if (view === 'name') {
        $('project-name').value = project.name;
        $('scene-name').value = scene().name;
        const tab = $('scene-tabs').querySelector(`[data-scene="${selectedScene}"]`);
        tab.children[1].textContent = scene().name;
        tab.setAttribute('aria-label', `Edit scene ${selectedScene}: ${scene().name}`);
        for (const list of $('arrangement').querySelectorAll('select')) {
          list.children[P.SCENES.indexOf(selectedScene)].textContent = `${selectedScene} · ${scene().name}`;
        }
      } else { renderEditor(); renderArrangement(); }
    } catch (err) { project = before; error(err.message); renderEditor(); renderArrangement(); }
  }
  function canLeaveProject() {
    if (!dirty || save() || lastBackup === JSON.stringify(project)) return true;
    error('Keep this project first: download a project backup, or save a copy if another tab changed it.');
    return false;
  }
  function useProject(next, id = P.defaultScene(next)) {
    stopPlayback(); clearTimeout(saveTimer); saveTimer = null;
    project = P.validateProject(next); dirty = false; history = []; future = []; undoGroup = null; lastBackup = '';
    selectedScene = id; selectedNote = 0; lastEvent = null;
    originalRequested = false;
    $('save-state').textContent = project.updatedAt ? 'Loaded from this browser' : 'Ready to save';
    error(''); renderAll();
  }
  function renderLibrary() {
    const select = $('project-list'), previous = select.value;
    const items = [...projects.values()].sort((a, b) => b.updatedAt - a.updatedAt);
    select.replaceChildren(...items.map(item => option(item.id, `${item.name} · ${item.bpm} BPM · ${new Date(item.updatedAt).toLocaleDateString()}`)));
    if (items.some(item => item.id === previous)) select.value = previous;
    else if (items.some(item => item.id === project.id)) select.value = project.id;
    $('open-project').disabled = !items.length; $('delete-project').disabled = !items.length;
  }
  function sourceLabel(source) {
    return `${source.edited ? 'Edited from' : 'Source'}: ${source.title} · ${source.type}${source.detail ? ' · ' + source.detail : ''}${source.review ? ' · Accent/slide transcription still needs source review.' : ''}`;
  }
  function selectScene(id) {
    if (!project.scenes.some(s => s.id === id)) return;
    selectedScene = id; selectedNote = 0; undoGroup = null;
    originalRequested = false;
    if (transport?.running && transport.mode === 'scene') { transport.queueScene(id); status(`Scene ${id} queued. It will launch on a bar boundary.`); }
    renderEditor();
    $('scene-tabs').querySelector(`[data-scene="${id}"]`)?.focus();
  }
  function renderSceneTabs() {
    const tabs = project.scenes.map(s => {
      const button = make('button', '', { type: 'button', className: 'scene-tab' });
      button.dataset.scene = s.id; button.setAttribute('aria-pressed', String(selectedScene === s.id));
      button.setAttribute('aria-label', `Edit scene ${s.id}: ${s.name}`);
      button.append(make('strong', s.id), make('span', s.name));
      button.addEventListener('click', () => selectScene(s.id));
      return button;
    });
    $('scene-tabs').replaceChildren(...tabs);
  }
  // The reference scene lives in the project, independent of undo history.
  // Auditioning it never swaps data into the editor or the arrangement.
  let originalRequested = false, auditionOriginal = false;
  function renderComparison() {
    const comparing = project.original?.id === selectedScene;
    $('capture-original').hidden = !!project.original;
    $('mini-compare').textContent = comparing ? (originalRequested ? 'Hear edit' : 'Hear original')
      : project.original ? 'Scene ' + project.original.id : 'Capture original';
    $('compare-choices').hidden = !comparing;
    $('hear-original').setAttribute('aria-pressed', String(comparing && originalRequested));
    $('hear-edit').setAttribute('aria-pressed', String(comparing && !originalRequested));
    $('compare-tip').textContent = comparing
      ? 'The grid and arrangement use the edit. Switch versions on the next bar.'
      : project.original ? `Select scene ${project.original.id} to finish comparing.` : 'Hear this scene before and after an edit.';
  }
  function compare(original) {
    if (project.original?.id !== selectedScene) return;
    originalRequested = original;
    renderComparison();
    if (transport?.running && transport.mode === 'scene') {
      transport.queueScene(selectedScene);
      status(`${original ? 'Original' : 'Edit'} queued for the next bar.`);
    } else play('scene');
  }
  function finishComparison(restore) {
    originalRequested = false;
    mutate(p => {
      if (restore) p.scenes[P.SCENES.indexOf(selectedScene)] = p.original;
      delete p.original;
    }, { stop: true });
    status(restore ? 'Original restored. Undo brings back your edit.' : 'Edit kept. Undo reopens the comparison.');
  }
  function renderMix() {
    renderBassHelp();
    const s = scene();
    $('drums-level').value = s.mix.drums; $('drums-value').textContent = `${Math.round(s.mix.drums * 100)}%`;
    $('bass-level').value = s.mix.bass; $('bass-value').textContent = `${Math.round(s.mix.bass * 100)}%`;
    $('cutoff').value = s.mix.cutoff; $('cutoff-value').textContent = `${s.mix.cutoff} Hz`;
    $('resonance').value = s.mix.resonance; $('resonance-value').textContent = s.mix.resonance.toFixed(1);
    $('waveform').value = s.bass.waveform;
    for (const [part, key] of [['drums', 'muteDrums'], ['bass', 'muteBass']]) {
      $(`mute-${part}`).setAttribute('aria-pressed', String(s.mix[key]));
      $(`mute-${part}`).textContent = s.mix[key] ? `Unmute ${part}` : `Mute ${part}`;
    }
    $('master').value = project.master; $('master-value').textContent = `${Math.round(project.master * 100)}%`;
  }
  function renderEditor() {
    const focused = document.activeElement;
    const focusGrid = focused?.parentElement?.id, focusIndex = focused?.dataset?.index;
    const s = scene(); selectedNote = Math.min(selectedNote, s.bass.notes.length - 1);
    $('project-name').value = project.name; $('tempo').value = project.bpm; $('scene-name').value = s.name;
    $('drum-length').value = s.drums.steps; $('bass-length').value = s.bass.notes.length;
    $('drum-bank').value = s.drums.source.id; $('bass-bank').value = s.bass.source.id;
    $('drum-source').textContent = sourceLabel(s.drums.source); $('bass-source').textContent = sourceLabel(s.bass.source);
    $('drum-voice').replaceChildren(...banks.voices.map(v => option(v.key,
      `${s.drums.pair[v.key] || v.label} · ${s.drums.pair[v.key] ? v.altName : v.name} (${s.drums.rows[v.key].length})`)));
    $('drum-voice').value = voice;
    $('drum-grid').replaceChildren(...Array.from({ length: s.drums.steps }, (_, i) => {
      const on = s.drums.rows[voice].includes(i), button = make('button', String(i + 1), { type: 'button', className: 'step' });
      button.dataset.index = i; button.dataset.on = on;
      button.setAttribute('aria-label', `${voice.toUpperCase()} step ${i + 1}`); button.setAttribute('aria-pressed', String(on));
      button.addEventListener('click', () => mutate(() => {
        const row = scene().drums.rows[voice], index = row.indexOf(i);
        if (index < 0) row.push(i); else row.splice(index, 1);
        scene().drums.source.edited = true;
      }));
      return button;
    }));
    $('bass-grid').replaceChildren(...s.bass.notes.map((note, i) => {
      const accent = s.bass.accent.includes(i), slide = s.bass.slide.includes(i);
      const button = make('button', '', { type: 'button', className: 'step bass-step' });
      button.dataset.index = i; button.setAttribute('aria-pressed', String(selectedNote === i));
      button.setAttribute('aria-label', `Bass step ${i + 1}: ${note || 'rest'}${accent ? ', accent' : ''}${slide ? ', slide' : ''}`);
      button.append(make('small', String(i + 1)), make('span', note || '—'), make('small', `${accent ? 'AC' : ''}${accent && slide ? ' ' : ''}${slide ? 'SL' : ''}` || '·'));
      button.addEventListener('click', () => { selectedNote = i; renderEditor(); $('bass-grid').children[i].focus(); });
      return button;
    }));
    const note = s.bass.notes[selectedNote];
    $('note-legend').textContent = `Edit bass step ${selectedNote + 1}`;
    $('note-pitch').value = note === null ? 'rest' : note.slice(0, -1);
    if (note !== null) $('note-octave').value = note.slice(-1);
    $('note-octave').disabled = note === null;
    $('note-accent').checked = s.bass.accent.includes(selectedNote); $('note-slide').checked = s.bass.slide.includes(selectedNote);
    $('note-accent').disabled = note === null; $('note-slide').disabled = note === null;
    renderMix(); renderComparison(); renderSceneTabs(); renderPlayhead(lastEvent);
    $('undo').disabled = !history.length; $('redo').disabled = !future.length;
    if (['drum-grid', 'bass-grid'].includes(focusGrid) && focusIndex !== undefined) $(focusGrid).children[Number(focusIndex)]?.focus();
  }
  function renderArrangement() {
    $('arrangement-length').textContent = `${P.totalBars(project)} bars · ${P.duration(project).toFixed(1)} seconds`;
    const active = document.activeElement, selectedPart = active?.dataset?.part, selectedField = active?.dataset?.field;
    $('arrangement').replaceChildren(...project.arrangement.map((part, i) => {
      const li = make('li', '', { className: 'arrangement-part' }); li.dataset.section = i;
      const sceneLabel = make('label', `Section ${i + 1}`), select = make('select', '');
      select.dataset.part = i; select.dataset.field = 'scene'; select.setAttribute('aria-label', `Section ${i + 1} scene`);
      select.append(...project.scenes.map(s => option(s.id, `${s.id} · ${s.name}`))); select.value = part.scene;
      select.addEventListener('change', () => mutate(p => { p.arrangement[i].scene = select.value; }, { stop: true })); sceneLabel.append(select);
      const barsLabel = make('label', 'Bars'), bars = make('input', '', { type: 'number', min: '1', max: '16', step: '1', value: part.bars });
      bars.dataset.part = i; bars.dataset.field = 'bars'; bars.setAttribute('aria-label', `Section ${i + 1} bars`);
      bars.addEventListener('change', () => mutate(p => { p.arrangement[i].bars = Number(bars.value); }, { stop: true })); barsLabel.append(bars);
      const actions = make('div', '', { className: 'part-actions' });
      for (const [label, delta] of [['Move earlier', -1], ['Move later', 1]]) {
        const button = make('button', delta < 0 ? '←' : '→', { type: 'button', disabled: i + delta < 0 || i + delta >= project.arrangement.length });
        button.setAttribute('aria-label', `${label}: section ${i + 1}`);
        button.addEventListener('click', () => mutate(p => { [p.arrangement[i], p.arrangement[i + delta]] = [p.arrangement[i + delta], p.arrangement[i]]; }, { stop: true })); actions.append(button);
      }
      const remove = make('button', 'Remove', { type: 'button', disabled: project.arrangement.length === 1 });
      remove.setAttribute('aria-label', `Remove section ${i + 1}`); remove.addEventListener('click', () => mutate(p => { p.arrangement.splice(i, 1); }, { stop: true })); actions.append(remove);
      li.append(sceneLabel, barsLabel, actions); return li;
    }));
    $('add-section').disabled = project.arrangement.length >= 8 || P.totalBars(project) >= 32;
    if (selectedPart !== undefined) $('arrangement').querySelector(`[data-part="${selectedPart}"][data-field="${selectedField}"]`)?.focus();
    renderPlayhead(lastEvent);
  }
  function renderPlayhead(event) {
    const running = transport?.running && event;
    for (const tab of $('scene-tabs').children) tab.dataset.playing = !!running && tab.dataset.scene === event.sceneId;
    for (const part of $('arrangement').children) part.dataset.playing = !!running && transport.mode === 'arrangement' && Number(part.dataset.section) === event.section;
    const editingPlaying = running && event.sceneId === selectedScene;
    for (const button of $('drum-grid').children) button.dataset.current = !!editingPlaying && Number(button.dataset.index) === event.tick % scene().drums.steps;
    for (const button of $('bass-grid').children) button.dataset.current = !!editingPlaying && Number(button.dataset.index) === event.tick % scene().bass.notes.length;
    if (running) $('position').textContent = `${event.sceneId} · Bar ${event.bar + 1} · Step ${event.tick % 16 + 1}`;
  }
  function renderAll() { renderEditor(); renderArrangement(); renderLibrary(); }
  function stopped(message = '') {
    $('mini-play').textContent = 'Play';
    $('stop').disabled = true; $('position').textContent = 'Stopped'; lastEvent = null; renderPlayhead(null);
    $('play-scene').setAttribute('aria-pressed', 'false'); $('play-arrangement').setAttribute('aria-pressed', 'false');
    if (recorder) stopRecording();
    if (message) status(message);
  }
  function stopPlayback(message = '') {
    audioRequest++;
    if (transport?.running) transport.stop(message); else stopped(message);
  }
  async function play(mode = 'scene') {
    if (starting) return false;
    takes.pause();
    stopPlayback();
    const request = ++audioRequest; starting = true; error('');
    $('play-scene').disabled = true; $('play-arrangement').disabled = true;
    try {
      ctx = await A.ensureAudioContext({
        get: () => ctx,
        set: next => { ctx = next; },
        unavailableMessage: 'Web Audio is unavailable in this browser. You can still edit and download a project.',
        pausedMessage: 'Audio could not start. Check browser audio permissions and try Play again.',
      });
      if (request !== audioRequest) return false;
      transport = new A.Transport(ctx, () => project, {
        sceneForStep: (edited, event) => {
          if (event.first) auditionOriginal = originalRequested && project.original?.id === edited.id;
          event.original = !!auditionOriginal;
          return auditionOriginal ? project.original : edited;
        },
        onVisual: event => {
          if (event.first && project.original?.id === event.sceneId && mode === 'scene')
            status(`Playing ${event.original ? 'the original' : 'your edit'} · Scene ${event.sceneId}`);
          lastEvent = event; renderPlayhead(event);
        },
        onStop: stopped, onError: err => error(err.message),
      });
      transport.start(mode, selectedScene);
      if (!transport.running) return false;
      $('mini-play').textContent = 'Stop';
      $('stop').disabled = false; $(`play-${mode}`).setAttribute('aria-pressed', 'true');
      status(mode === 'arrangement' ? 'Playing the arrangement. Mix edits affect the scene you are editing.' : `Looping scene ${selectedScene}. Select another scene to queue it.`);
      return true;
    } catch (err) { transport?.stop(); error(err.message); return false; }
    finally { starting = false; $('play-scene').disabled = false; $('play-arrangement').disabled = false; }
  }
  function stopRecording() {
    if (!recorder) return;
    clearTimeout(recordLimit); recordLimit = null;
    $('record').disabled = true; $('record').textContent = 'Finishing take…'; recorder.stop();
  }
  async function recordTake() {
    if (preparingTake) return;
    if (recorder) { stopRecording(); return; }
    if (!takes.allowRecording()) return;
    preparingTake = true;
    try {
      if (!transport?.running && !(await play('scene'))) return;
      takes.pause();
      const take = new A.TakeRecorder(ctx, transport.engine.output), name = project.name;
      recorder = take; error(''); $('record').textContent = 'Stop recording'; $('record').setAttribute('aria-pressed', 'true');
      status('Recording the live studio output. Scene changes, mutes and sound edits are captured.');
      take.start().then(({ blob, extension }) => {
        takes.add(blob, extension, name);
        globalThis.DCActivity?.mark();
        status('Take ready. Listen back, then keep it in My Music or download it.');
      }).catch(err => error(err.message)).finally(() => {
        clearTimeout(recordLimit); recordLimit = null;
        if (recorder === take) recorder = null;
        $('record').textContent = 'Record take'; $('record').disabled = false; $('record').setAttribute('aria-pressed', 'false');
      });
      recordLimit = setTimeout(() => { stopRecording(); status('The three-minute recording limit was reached. Finishing your take.'); }, 180000);
    } catch (err) { error(err.message); }
    finally { preparingTake = false; }
  }

  try {
    store = new P.ProjectStore(window.localStorage);
    const saved = store.list(); projects = new Map(saved.projects.map(p => [p.id, p]));
    if (saved.projects[0]) project = P.copy(saved.projects[0]);
    if (saved.damaged.length) error('Some saved projects could not be read. Valid projects are still available; unreadable entries were left untouched.');
  } catch { store = null; error('Browser storage is unavailable. Download project backups to keep your work.'); }
  const params = new URLSearchParams(window.location.search);
  const selections = { bass: params.get('bass'), drums: params.get('drums'), bpm: Number(params.get('bpm')) };
  const fromBank = banks.bass.some(c => c.id === selections.bass) || banks.drums.some(c => c.id === selections.drums);
  // Guided links are resolved by practice-path after it reads the session save.
  const requestedProject = globalThis.DCPracticeSessions?.getSession(params.get('mission')) ? null : params.get('project');
  if (requestedProject && !fromBank) {
    const requested = projects.get(requestedProject);
    if (requested) {
      project = P.copy(requested);
      status('Your saved beat is ready. Press Play scene, then add bass or make a variation.');
      try { const url = new URL(window.location.href); url.searchParams.delete('project'); url.searchParams.delete('scene'); url.searchParams.delete('bpm'); window.history.replaceState(null, '', url); } catch {}
    } else error('That project could not be found in this browser. Your latest available project or the starter is open.');
  }
  if (!project || fromBank) project = P.createProject(banks, selections);
  selectedScene = projects.has(requestedProject) && !fromBank && P.SCENES.includes(params.get('scene'))
    ? params.get('scene') : P.defaultScene(project);
  if (fromBank) {
    const card = banks.bass.find(c => c.id === selections.bass) || banks.drums.find(c => c.id === selections.drums);
    status(`New project · ${card.title} · ${project.bpm} BPM${card.bpmConfirmed ? '' : ' (suggested tempo)'}. Change Tempo to try another speed.`);
    try { const url = new URL(window.location.href); url.searchParams.delete('bass'); url.searchParams.delete('drums'); url.searchParams.delete('project'); url.searchParams.delete('scene'); url.searchParams.delete('bpm'); window.history.replaceState(null, '', url); } catch {}
  }
  $('drum-bank').append(...banks.drums.map(card => option(card.id, card.title)));
  $('bass-bank').append(...banks.bass.map(card => option(card.id, card.title)));
  renderAll();
  if (project.updatedAt) $('save-state').textContent = 'Loaded from this browser';
  if (fromBank) { dirty = true; save(); }

  $('capture-original').addEventListener('click', () => {
    originalRequested = false;
    mutate(p => { p.original = P.copy(scene()); });
    status('Original captured. Edit this scene, then switch between Original and Edit.');
  });
  $('hear-original').addEventListener('click', () => compare(true));
  $('hear-edit').addEventListener('click', () => compare(false));
  $('restore-original').addEventListener('click', () => finishComparison(true));
  $('keep-edit').addEventListener('click', () => finishComparison(false));
  $('add-bass-copy').addEventListener('click', () => {
    if (!canLeaveProject()) return;
    const next = P.copy(project), s = next.scenes[P.SCENES.indexOf(selectedScene)];
    next.id = P.newId(); next.name = next.name.slice(0, 70) + ' · Bass'; next.updatedAt = 0;
    if (s.bass.notes.filter(Boolean).length < 3) {
      const groove = next.scenes[1].bass;
      s.bass = groove.notes.filter(Boolean).length >= 3 ? P.copy(groove) : P.bassFromCard(banks.bass.find(c => c.id === 'practice-1'));
    }
    s.mix.muteBass = false; s.mix.bass ||= 0.65; next.master ||= 0.7;
    delete next.original;
    useProject(next, selectedScene); dirty = true;
    if (save()) { session.onSaved?.(true); status('Bass copy saved. Your original project is unchanged.'); }
  });
  $('project-name').addEventListener('change', event => mutate(p => { p.name = event.target.value; }, { view: 'name' }));
  $('scene-name').addEventListener('change', event => mutate(() => { scene().name = event.target.value; }, { view: 'name' }));
  $('tempo').addEventListener('change', event => mutate(p => { p.bpm = Number(event.target.value); }, { stop: true }));
  $('master').addEventListener('input', event => mutate(p => { p.master = Number(event.target.value); transport?.engine?.setMaster(p.master); }, { group: 'master', view: 'mix' }));
  for (const [id, key] of [['drums-level', 'drums'], ['bass-level', 'bass'], ['cutoff', 'cutoff'], ['resonance', 'resonance']]) {
    $(id).addEventListener('input', event => mutate(() => { scene().mix[key] = Number(event.target.value); }, { group: `${selectedScene}-${id}`, view: 'mix' }));
    $(id).addEventListener('blur', () => { undoGroup = null; });
  }
  $('master').addEventListener('blur', () => { undoGroup = null; });
  $('waveform').addEventListener('change', event => mutate(() => { scene().bass.waveform = event.target.value; scene().bass.source.edited = true; }));
  for (const [id, key] of [['mute-drums', 'muteDrums'], ['mute-bass', 'muteBass']]) $(id).addEventListener('click', () => mutate(() => { scene().mix[key] = !scene().mix[key]; }, { view: 'mix' }));
  $('drum-voice').addEventListener('change', event => { voice = event.target.value; renderEditor(); });
  $('clear-drum').addEventListener('click', () => mutate(() => { scene().drums.rows[voice] = []; scene().drums.source.edited = true; }));
  $('load-drums').addEventListener('click', () => {
    const card = banks.drums.find(card => card.id === $('drum-bank').value);
    if (card) mutate(() => { scene().drums = P.drumsFromCard(card); });
  });
  $('load-bass').addEventListener('click', () => {
    const card = banks.bass.find(card => card.id === $('bass-bank').value);
    if (card) mutate(() => { scene().bass = P.bassFromCard(card); if (card.filter?.cutoff !== undefined) scene().mix.cutoff = Math.round(200 + card.filter.cutoff * 2600); });
  });
  $('drum-length').addEventListener('change', event => mutate(() => {
    const drums = scene().drums; drums.steps = Number(event.target.value);
    for (const key of P.VOICES) drums.rows[key] = drums.rows[key].filter(i => i < drums.steps);
    drums.source.edited = true;
  }));
  $('bass-length').addEventListener('change', event => mutate(() => {
    const length = Number(event.target.value);
    if (!Number.isInteger(length) || length < 2 || length > 32) throw new Error('Bass patterns need 2–32 steps.');
    const bass = scene().bass;
    bass.notes = Array.from({ length }, (_, i) => bass.notes[i] ?? null);
    bass.accent = bass.accent.filter(i => i < length); bass.slide = bass.slide.filter(i => i < length); bass.source.edited = true;
  }));
  for (const id of ['note-pitch', 'note-octave', 'note-accent', 'note-slide']) $(id).addEventListener('change', () => mutate(() => {
    const bass = scene().bass, pitch = $('note-pitch').value;
    bass.notes[selectedNote] = pitch === 'rest' ? null : pitch + $('note-octave').value;
    for (const key of ['accent', 'slide']) {
      bass[key] = bass[key].filter(i => i !== selectedNote);
      if (pitch !== 'rest' && $(`note-${key}`).checked) bass[key].push(selectedNote);
    }
    bass.source.edited = true;
  }));
  $('copy-scene').addEventListener('click', () => {
    const id = $('copy-target').value;
    if (id === selectedScene) { status('Choose a different scene to copy into.'); return; }
    mutate(p => { const index = p.scenes.findIndex(s => s.id === id), name = p.scenes[index].name; p.scenes[index] = { ...P.copy(scene()), id, name }; });
    status(`Copied scene ${selectedScene} into ${id}. Undo restores the previous version.`);
  });
  $('add-section').addEventListener('click', () => mutate(p => { p.arrangement.push({ scene: selectedScene, bars: 1 }); }, { stop: true }));
  $('undo').addEventListener('click', () => {
    if (!history.length) return; stopPlayback(); future.push(P.copy(project)); project = history.pop(); undoGroup = null; changed(); renderAll();
  });
  $('redo').addEventListener('click', () => {
    if (!future.length) return; stopPlayback(); history.push(P.copy(project)); project = future.pop(); undoGroup = null; changed(); renderAll();
  });
  $('save-project').addEventListener('click', () => { if (session.save()) { error(''); session.onSaved?.(true); status('Project saved in this browser.'); } });
  $('perform-project').addEventListener('click', () => {
    if (!canLeaveProject()) return;
    try {
      if (!store) throw new Error('Storage unavailable');
      const next = P.copy(project); next.id = P.newId(); next.updatedAt = 0;
      const saved = store.save(next); stopPlayback();
      window.location.assign(`./drop-lab.html?project=${encodeURIComponent(saved.id)}`);
    } catch { error('Could not save a performance copy. Your project is still here. Download a backup or try saving again.'); }
  });
  $('copy-project').addEventListener('click', () => {
    const next = P.copy(project); next.id = P.newId(); next.name = `${next.name.slice(0, 73)} (copy)`; next.updatedAt = 0;
    useProject(next, selectedScene); dirty = true; if (save()) session.onSaved?.(true);
  });
  $('new-project').addEventListener('click', () => { if (canLeaveProject()) useProject(P.createProject(banks)); });
  $('open-project').addEventListener('click', () => { const next = projects.get($('project-list').value); if (next && canLeaveProject()) useProject(P.copy(next)); });
  $('delete-project').addEventListener('click', () => {
    const id = $('project-list').value, saved = projects.get(id);
    if (!saved || !window.confirm(`Delete “${saved.name}” from this browser? Download a project backup first if you want to keep it.`)) return;
    try {
      store.remove(id); projects.delete(id);
      try { globalThis.DCMusicStorage?.setFavorite(window.localStorage, id, false); }
      catch { /* A missing project is always excluded from favorites. */ }
      if (project.id === id) useProject(P.createProject(banks)); else renderLibrary();
      status('Project deleted from this browser.');
    }
    catch (err) { error(err.message || 'The project could not be deleted.'); }
  });
  $('export-project').addEventListener('click', () => {
    try { const data = P.validateProject(project); download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `${filename(data.name)}.groove.json`); lastBackup = JSON.stringify(project); status('Project backup downloaded. It contains patterns and arrangement settings; live takes are separate.'); }
    catch (err) { error(err.message); }
  });
  $('import-project').addEventListener('change', async event => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    try {
      if (file.size > 512 * 1024) throw new Error('Project files must be smaller than 512 KB.');
      const next = P.validateProject(JSON.parse(await file.text()));
      if (!canLeaveProject()) return;
      next.id = P.newId(); next.updatedAt = 0; useProject(next); dirty = true; save(); status('Project imported as a new copy.');
    } catch (err) { error(`Could not import project: ${err.message}`); }
  });
  $('mini-play').addEventListener('click', () => {
    if (transport?.running || starting) stopPlayback('Stopped.');
    else play('scene');
  });
  $('mini-compare').addEventListener('click', () => {
    if (!project.original) $('capture-original').click();
    else if (project.original.id === selectedScene) compare(!originalRequested);
    else selectScene(project.original.id);
  });
  $('play-scene').addEventListener('click', () => play('scene'));
  $('play-arrangement').addEventListener('click', () => play('arrangement'));
  $('stop').addEventListener('click', () => stopPlayback('Stopped.'));
  $('record').addEventListener('click', recordTake);
  $('export-wav').addEventListener('click', async () => {
    if (exporting) return;
    exporting = true; $('export-wav').disabled = true; stopPlayback();
    const snapshot = P.copy(project); error(''); status('Rendering your arrangement…');
    try { const result = await A.renderArrangement(snapshot);
      if (result.peak === 0) throw new Error('This arrangement is silent. Check the master, scene mutes and note patterns before exporting.');
      download(new Blob([result.buffer], { type: 'audio/wav' }), `${filename(snapshot.name)}-arrangement.wav`); status(`Exported ${result.musicDuration.toFixed(1)} seconds of music plus release tails as a stereo WAV.`); }
    catch (err) { error(err.message); }
    finally { exporting = false; $('export-wav').disabled = false; }
  });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target || {}, tag = target.tagName;
    // Form fields keep every key; focused buttons keep their native Space
    // activation, while digit shortcuts still work from a focused control.
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
    if (event.key === ' ') {
      if (tag === 'BUTTON') return;
      event.preventDefault();
      if (transport?.running) stopPlayback('Stopped.');
      else play('scene');
      return;
    }
    if (/^[1-4]$/.test(event.key)) {
      const next = project.scenes[Number(event.key) - 1];
      if (next) { event.preventDefault(); selectScene(next.id); }
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { takes.pause(); stopPlayback('Playback stopped while this tab was hidden.'); if (dirty) save(); } });
  window.addEventListener('pagehide', event => { stopPlayback(); if (dirty) save(); takes.pause(); if (!event.persisted) takes.close(); });
  window.addEventListener('beforeunload', event => {
    if ((dirty && !save() && lastBackup !== JSON.stringify(project)) || takes.unsaved || recorder) { event.preventDefault(); event.returnValue = ''; }
  });
})();
