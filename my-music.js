(() => {
  const P = globalThis.DCStudioProject, S = globalThis.DCPracticeSessions;
  const M = globalThis.DCMusicStorage, banks = globalThis.DCStudioBanks;
  const $ = id => document.getElementById(id);
  const make = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
  const sections = ['projects', 'takes', 'practice', 'favorites'];
  const date = time => new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  const chartWarning = 'Unverified accent and slide marks in the source chart.';
  const studio = './groove-studio.html?';
  const link = (title, href) => Object.assign(make('a', title, 'home-action'), { href });
  const button = title => Object.assign(make('button', title, 'home-action'), { type: 'button' });
  function card(group, label, name, detail, time) {
    const item = make('article', '', 'music-card'), top = make('div', '', 'music-top');
    const actions = make('div', '', 'music-actions');
    top.append(make('span', label));
    item.append(top, make('h3', name));
    if (detail) item.append(make('p', detail));
    if (time) item.append(make('p', date(time), 'music-date'));
    item.append(actions);
    $(group + '-list').append(item);
    return { item, actions, top };
  }

  function filter(announce = false) {
    const query = $('music-search').value.trim().toLowerCase();
    let total = 0;
    for (const group of sections) {
      let count = 0;
      for (const item of $(group + '-list').children) {
        item.hidden = !item.textContent.toLowerCase().includes(query);
        if (!item.hidden) count++;
        else {
          item.querySelector('audio')?.pause();
          if (playing?.item === item) stopPreview();
        }
      }
      $(group + '-empty').hidden = !!count || !!query || !!(group === 'takes' && $('take-warning').textContent);
      $(group).hidden = !!query && !count && !(group === 'takes' && $('take-warning').textContent);
      $(group + '-count').parentElement.hidden = $(group).hidden;
      $(group + '-count').textContent = String(count);
      total += count;
    }
    $('clear-search').hidden = !query;
    $('library-links').hidden = !!query && !total;
    if (announce || query) $('music-status').textContent = !query ? '' :
      total ? 'Matches are shown in each collection.' : 'No matches. Try a shorter title or another tempo.';
  }

  // Only a user gesture starts playback. A newer request invalidates a pending
  // context resume, including when the learner switches to a recorded take.
  let ctx, playing;
  function stopPreview(message = '') {
    if (!playing) return;
    const current = playing;
    playing = null;
    current.transport?.stop();
    current.control.textContent = '▶ Play 4 bars';
    current.control.setAttribute('aria-label', current.label);
    current.control.setAttribute('aria-pressed', 'false');
    $('preview-status').textContent = message;
  }
  async function preview(project, sceneId, item, control) {
    const wasPlaying = playing?.control === control;
    stopPreview();
    if (wasPlaying) return;
    for (const { audio } of players.values()) audio.pause();
    const current = playing = { control, item, label: control.getAttribute('aria-label') };
    control.setAttribute('aria-label', 'Stop ' + project.name);
    control.textContent = '■ Stop';
    control.setAttribute('aria-pressed', 'true');
    $('preview-status').textContent = 'Starting ' + project.name + '…';
    try {
      const A = globalThis.DCStudioAudio;
      ctx = await A.ensureAudioContext({
        get: () => ctx, set: next => { ctx = next; },
        onPaused: () => stopPreview('Playback paused by your browser.'),
      });
      if (playing !== current) return;
      if (document.hidden || item.hidden) { stopPreview(); return; }
      const clip = { ...project, arrangement: [{ scene: sceneId, bars: 4 }] };
      current.transport = new A.Transport(ctx, () => clip, {
        onVisual(event) {
          if (event.tick % 16 === 0 && playing === current)
            $('preview-status').textContent = project.name + ' · Scene ' + sceneId + ' · Bar ' + (event.bar + 1) + '/4';
        },
        onStop(message) {
          if (playing === current) stopPreview(message === 'Arrangement finished.' ? 'Preview finished.' : message);
        },
        onError(error) { $('preview-status').textContent = error.message; },
      });
      current.transport.start('arrangement');
    } catch (error) {
      if (playing === current) stopPreview(error.message || 'Could not start playback. Try again.');
    }
  }

  function projectCard(project, favorite) {
    const sceneId = P.defaultScene(project), scene = project.scenes.find(s => s.id === sceneId);
    const url = studio + 'project=' + project.id + '&scene=' + sceneId;
    const titles = [scene.drums.source.title, scene.bass.notes.some(Boolean) && scene.bass.source.title];
    const ear = scene.drums.source.id.startsWith('ear-') ? scene.drums.source.title : null;
    const sounds = [...new Set(titles)].filter(title => title && title !== scene.name && title !== project.name &&
      !(title === ear && project.name.startsWith(ear + ' · ')));
    const showName = scene.name !== project.name && !(ear && scene.name === ear + ' ' + sceneId);
    const detail = ['Scene ' + sceneId, showName && scene.name, sounds.join(' / '),
      scene.bass.source.review && chartWarning].filter(Boolean).join(' · ');
    const bars = P.totalBars(project);
    const { item, actions, top } = card('projects', project.bpm + ' BPM · ' + bars + (bars === 1 ? ' bar' : ' bars'),
      project.name, detail, project.updatedAt);
    const grid = make('div', '', 'music-groove');
    grid.setAttribute('aria-hidden', 'true');
    grid.title = 'First bar · drum hits above, bass notes below';
    for (let i = 0; i < 16; i++) grid.append(make('i', '', P.VOICES.some(v => v !== 'ac' && scene.drums.rows[v].includes(i)) ? 'hit' : ''));
    for (let i = 0; i < 16; i++) grid.append(make('i', '', scene.bass.notes[i % scene.bass.notes.length] ? 'note' : ''));
    item.insertBefore(grid, actions);
    const play = button('▶ Play 4 bars');
    play.dataset.previewProject = project.id;
    play.setAttribute('aria-pressed', 'false');
    play.setAttribute('aria-label', 'Play 4 bars of ' + project.name + ' · Scene ' + sceneId);
    play.disabled = !project.master || !P.canHear(scene);
    if (play.disabled) item.insertBefore(make('p', 'Silent scene. Check notes, mutes and levels in Studio.'), actions);
    play.addEventListener('click', () => preview(project, sceneId, item, play));
    actions.append(play, link('Open in Studio', url), link('Drop Lab', './drop-lab.html?project=' + project.id));
    const star = button(favorite ? '★ Starred' : '☆ Star');
    star.dataset.favorite = project.id;
    star.setAttribute('aria-label', 'Favorite ' + project.name);
    star.setAttribute('aria-pressed', String(favorite));
    top.append(star);
    star.addEventListener('click', () => {
      try {
        M.setFavorite(window.localStorage, project.id, !favorite);
        refreshLocal();
        $('projects-list').querySelector('[data-favorite="' + project.id + '"]')?.focus();
        $('music-status').textContent = favorite ? 'Removed from favorites.' : 'Added to favorites.';
      } catch { $('local-warning').textContent = 'Could not change favorites. Check your browser storage.'; }
    });
    if (favorite) card('favorites', 'Starred project · ' + project.bpm + ' BPM', project.name, detail)
      .actions.append(link('Open in Studio', url));
  }

  function pinnedCards(storage) {
    const course = globalThis.DCCourseCatalog.find(c => c.id === 'behringer');
    const record = JSON.parse(storage.getItem(course.storageKey));
    if (record?.version !== course.version) return;
    for (const [key, kind, label] of [['sbPinned', 'bass', 'Song Bank'], ['dbPinned', 'drums', 'Drum Bank']]) {
      const pins = record.state?.[key];
      if (!Array.isArray(pins)) continue;
      for (const pattern of banks[kind].filter(p => pins.includes(p.id))) {
        const tempo = pattern.bpmDisplay || (pattern.bpm + ' BPM' + (pattern.bpmConfirmed ? '' : ' suggested'));
        const detail = [pattern.artist || pattern.tag || 'Pinned pattern', pattern.needsAccentSlideReview && chartWarning];
        const { actions } = card('favorites', label + ' · ' + tempo, pattern.title, detail.filter(Boolean).join(' · '));
        actions.append(link('New project in Studio', studio + kind + '=' + encodeURIComponent(pattern.id)));
      }
    }
  }

  function practiceCards(storage, projects) {
    const { records, errors } = new S.PracticeStore(storage).readAll();
    const courses = globalThis.DCPracticeHome.readProgress(globalThis.DCCourseCatalog, storage);
    const T = globalThis.DCEarPractice;
    const listening = new T.History(storage).snapshot(T.dayNumber());
    for (const { exercise, last } of listening.items) {
      if (!last || last.solved) continue;
      const { actions } = card('practice', 'Ear training · ' + exercise.skill, exercise.title, exercise.question);
      actions.append(link('Try again', './index.html?listen=' + exercise.id + '#listening'));
    }
    for (const session of S.sessions) {
      const draft = records[session.id];
      if (!S.hasDraft(draft) || (draft.completedAt && draft.reflection !== 'revisit')) continue;
      const ref = S.musicRef(draft), project = projects.find(p => p.id === ref.projectId);
      const info = project ? project.name + ' · Scene ' + ref.scene : ref.projectId ? 'Linked project unavailable' : 'No linked project';
      const query = 'mission=' + session.id + (project ? '&project=' + project.id + '&scene=' + ref.scene : '');
      const { actions } = card('practice', draft.completedAt ? 'Revisit' : 'Guided session', session.title,
        [info, draft.note].filter(Boolean).join(' · '), draft.updatedAt);
      actions.append(link(project || !ref.projectId ? 'Continue session' : 'Reconnect project', studio + query));
    }
    for (const entry of courses.sessions) {
      if (!entry.started || entry.checked === entry.total) continue;
      const { course, lesson } = entry;
      card('practice', entry.checked + ' / ' + entry.total + ' checks', course.file.replace(/\.dc\.html$/, ''),
        lesson.week + ' · ' + lesson.title, entry.savedAt).actions.append(link('Continue course', './' + encodeURIComponent(course.file)));
    }
    return errors.length || courses.unavailable || listening.unavailable;
  }
  function refreshLocal() {
    stopPreview();
    for (const id of ['projects-list', 'favorites-list', 'practice-list']) $(id).replaceChildren();
    let warning = '';
    try {
      const storage = window.localStorage;
      const { projects, damaged } = new P.ProjectStore(storage).list();
      projects.forEach(project => projectCard(project, M.favorite(storage, project.id)));
      if (practiceCards(storage, projects) || damaged.length) warning = 'Some saves could not be read. Existing data has been left in place.';
      pinnedCards(storage);
    } catch { warning = 'Some local saves are unavailable. Check browser storage or reload to try again.'; }
    $('local-warning').textContent = warning;
    filter();
  }

  const players = new Map();
  function release(id) {
    const player = players.get(id);
    if (!player) return;
    player.audio.pause();
    URL.revokeObjectURL(player.url);
    players.delete(id);
    player.item.remove();
  }
  function takeCard(take) {
    const title = take.name + ' · Take ' + take.number;
    const { item, actions } = card('takes', take.source + ' · ' + take.extension.toUpperCase(), title, '', take.createdAt);
    const url = URL.createObjectURL(take.blob);
    const audio = Object.assign(document.createElement('audio'), { controls: true, preload: 'none', src: url });
    audio.setAttribute('aria-label', title);
    audio.addEventListener('play', () => {
      if (audio.paused) return;
      stopPreview();
      for (const player of players.values()) if (player.audio !== audio) player.audio.pause();
    });
    audio.addEventListener('error', () => { $('take-warning').textContent = 'This browser could not play the recording. Download it to try another player.'; });
    item.insertBefore(audio, actions);
    const download = link('Download', url), remove = button('Delete');
    const filename = take.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'groove';
    download.download = filename + '-take-' + take.number + '.' + take.extension;
    remove.dataset.deleteTake = take.id;
    remove.setAttribute('aria-label', 'Delete ' + title);
    remove.addEventListener('click', async () => {
      if (!window.confirm('Delete “' + title + '” from this browser? Download a copy first if you want to keep it.')) return;
      remove.disabled = true;
      try {
        await M.removeTake(take.id);
        release(take.id);
        filter();
        $('music-status').textContent = 'Recording deleted.';
        ($('takes').hidden ? $('music-search') : $('takes-heading')).focus();
      } catch {
        remove.disabled = false;
        $('take-warning').textContent = 'Could not delete this recording. Check browser storage and try again.';
      }
    });
    actions.append(download, remove);
    players.set(take.id, { audio, url, item });
  }
  let request = 0;
  async function refreshTakes() {
    const token = ++request;
    try {
      const { takes, damaged } = await M.listTakes();
      if (token !== request) return;
      const current = new Set(takes.map(t => t.id));
      for (const id of players.keys()) if (!current.has(id)) release(id);
      const list = $('takes-list');
      for (const [index, take] of takes.entries()) {
        if (!players.has(take.id)) takeCard(take);
        const item = players.get(take.id).item;
        if (list.children[index] !== item) list.insertBefore(item, list.children[index] || null);
      }
      $('take-warning').textContent = damaged ? 'Some recordings could not be read. They remain in browser storage.' : '';
    } catch {
      if (token === request) $('take-warning').textContent = 'Recordings are unavailable. Check browser storage and reload to try again.';
    }
    filter();
  }
  $('music-search').addEventListener('input', () => filter(true));
  $('clear-search').addEventListener('click', () => {
    $('music-search').value = ''; filter(true); $('music-search').focus();
  });
  window.addEventListener('storage', event => {
    const key = event.key;
    if (!key || [P.PREFIX, S.PREFIX, M.FAVORITE].some(prefix => key.startsWith(prefix)) ||
        globalThis.DCCourseCatalog.some(c => c.storageKey === key)) refreshLocal();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) { refreshLocal(); refreshTakes(); } });
  window.addEventListener('pagehide', () => { stopPreview(); request++; for (const id of players.keys()) release(id); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopPreview(); for (const player of players.values()) player.audio.pause(); }
    else refreshTakes();
  });
  refreshLocal();
  refreshTakes();
})();
