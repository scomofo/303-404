/* One user gesture to hear the exact saved scene, or a four-bar ear exercise. */
(() => {
  const P = globalThis.DCStudioProject, A = globalThis.DCStudioAudio, G = globalThis.DCBeatArcade;
  const S = globalThis.DCPracticeSessions, banks = globalThis.DCStudioBanks;
  const E = globalThis.DCEarExercises, T = globalThis.DCEarPractice;
  if (!P || !A || !G || !S || !banks || !E || !T) return;
  const $ = id => document.getElementById(id);
  const feedback = text => { $('room-feedback').textContent = text; };
  let storage;
  try { storage = window.localStorage; } catch { /* Play without persistence. */ }
  const log = new T.History(storage);
  const requested = new URLSearchParams(location.search).get('listen');
  const linked = E.exercises.find(e => e.id === requested);
  let day = T.dayNumber(), exercise = linked || T.daily(day), demo, suggestion;
  let viewingQuiz = !!linked || location.hash === '#listening', currentRecords, currentSession;
  let ready = false, solved = false;
  const lights = Array.from({ length: 16 }, () => document.createElement('i'));
  $('room-steps').append(...lights);
  let ctx, transport, sample, request = 0, key, playText;
  function reset() {
    $('room-play').textContent = playText;
    $('room-play').setAttribute('aria-pressed', 'false');
    $('room-position').textContent = sample === demo ? 'A → B' : 'Ready';
    for (const light of lights) light.classList.remove('current');
  }
  function stop() {
    request++;
    transport?.stop();
    reset();
  }
  function nextMove(saved, scene) {
    if (saved.original) return `Compare your changes to scene ${saved.original.id} and choose which version to keep.`;
    const hats = scene.drums.rows.ch;
    if (!scene.mix.muteDrums && scene.mix.drums && scene.drums.steps === 16 && hats.length) {
      if (hats.includes(14) && !hats.includes(15)) return 'Try moving the hi-hat on step 15 to step 16. Does the later hit pull you into the downbeat?';
      if (!hats.includes(14) && !hats.includes(15)) return 'Try a hi-hat on step 16. Compare that pickup with the space before the next downbeat.';
      return `Remove the hi-hat on step ${hats.at(-1) + 1}. Does the extra space help the rhythm?`;
    }
    return 'Capture the original in Studio and change one sounding step. Compare both versions before you keep the edit.';
  }

  function choose(next) {
    if (!next) return;
    exercise = next;
    viewingQuiz = true;
    key = null;
    $('ear-browse').open = false;
    refresh(currentRecords, currentSession);
    $('room-title').focus({ preventScroll: true });
    $('listening').scrollIntoView({ block: 'start' });
  }
  const drills = new Map(), stats = new Map();
  for (const skill of T.skills) {
    const row = document.createElement('div'), title = document.createElement('strong');
    title.textContent = skill;
    const count = document.createElement('small');
    stats.set(skill, count);
    title.append(count);
    row.append(title);
    E.exercises.forEach((item, i) => {
      if (item.skill !== skill) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.exercise = item.id;
      button.textContent = String(i + 1).padStart(2, '0');
      button.addEventListener('click', () => choose(item));
      drills.set(item.id, button);
      row.append(button);
    });
    $('ear-skills').append(row);
  }
  $('ear-train').addEventListener('click', () => choose(suggestion));
  $('room-next').addEventListener('click', () => choose(suggestion));
  $('ear-today').addEventListener('click', () => choose(T.daily(day)));
  $('ear-download').addEventListener('click', () => {
    const activity = (globalThis.DCActivity?.days() || []).concat(Object.values(currentRecords).flatMap(r => r.days));
    const data = T.report(log.snapshot(T.dayNumber()), activity);
    const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = '303-404-week-' + data.activity.at(-1).date + '.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  function showProgress() {
    const snapshot = log.snapshot(day);
    const week = T.week(snapshot), previous = T.week(snapshot, 1);
    const tried = snapshot.items.some(item => item.last);
    const solvedCount = snapshot.items.filter(item => item.rows.some(r => r.solved)).length;
    const today = T.daily(day);
    const dailyDone = snapshot.items.find(item => item.exercise === today).today?.solved;
    $('ear-tools').hidden = false;
    $('ear-storage').hidden = !snapshot.unavailable;
    $('ear-score').textContent = solvedCount + '/30 solved';
    $('ear-week').textContent = week.tried
      ? `Last 7 days · ${week.days} listening ${week.days === 1 ? 'day' : 'days'} · ${week.first}/${week.tried} right first time` +
        (previous.tried ? ` · Previous week ${previous.first}/${previous.tried}` : '')
      : 'Choose any number to listen. Green checks show challenges you’ve solved.';
    for (const result of week.skills) {
      stats.get(result.skill).textContent = result.tried ? ' · ' + result.first + '/' + result.tried + ' first try' : '';
    }
    for (const { exercise: item, rows, last } of snapshot.items) {
      const button = drills.get(item.id);
      const done = rows.some(r => r.solved);
      button.dataset.done = done;
      button.setAttribute('aria-pressed', String(sample === demo && exercise === item));
      button.title = item.skill + ' · ' + item.title + (item === today ? ' · Today' : '') +
        (done ? ' · Solved' : last ? ' · Try again' : '');
      button.setAttribute('aria-label', button.textContent + ' · ' + button.title);
    }
    $('ear-today').hidden = sample === demo && exercise === today;
    $('room-switch').textContent = viewingQuiz ? 'Back to my groove'
      : (dailyDone ? 'Today’s challenge ✓' : 'Today’s challenge') + ' · ' + today.skill + ' →';
    const next = T.coach(snapshot, exercise);
    suggestion = next?.exercise;
    $('ear-coach').hidden = !tried || !next;
    $('room-next').hidden = !next;
    $('ear-train').hidden = solved;
    if (next) {
      $('ear-suggestion').textContent = 'Coach pick · ' + suggestion.skill + ' / ' + suggestion.title;
      $('ear-reason').textContent = next.reason;
    }
    return snapshot.items.find(item => item.exercise === exercise).today;
  }
  $('room-switch').addEventListener('click', () => {
    if (!viewingQuiz) { choose(T.daily(day)); return; }
    viewingQuiz = false;
    refresh(currentRecords, currentSession);
    $('room-play').focus();
  });
  function refresh(records, session) {
    currentRecords = records;
    currentSession = session;
    if (day !== T.dayNumber() && !transport?.running) {
      day = T.dayNumber();
      exercise = T.daily(day);
    }
    let projects = [], retry;
    try {
      projects = new P.ProjectStore(window.localStorage).list().projects;
      retry = G.nextPractice(window.localStorage);
    } catch { /* The demo also works without storage. */ }
    $('room-retry').hidden = !retry;
    if (retry) {
      $('retry-copy').textContent = retry.prompt;
      $('retry-link').textContent = 'Practise ' + retry.title + ' →';
      $('retry-link').href = `./beat-arcade.html?beat=${retry.id}&solo=${retry.solo}#arcade`;
    }
    const record = records[session.id], ref = S.referenceFor(records, session);
    const recent = ref.projectId ? projects.find(p => p.id === ref.projectId) : projects[0];
    const saved = viewingQuiz ? null : recent;
    $('room-switch').hidden = !recent;
    const nextKey = JSON.stringify([day, saved ? null : exercise.id, saved?.id, saved?.updatedAt, session.id, ref, record.note, record.reflection]);
    if (nextKey === key) { showProgress(); return; }
    key = nextKey;
    if (sample) stop();
    ready = solved = false;
    $('room-display').hidden = false;
    $('room-quiz').hidden = !!saved;
    $('room-choices').hidden = true;
    $('room-play').hidden = false;
    $('room-play').disabled = false;
    $('room-note').hidden = true;
    feedback('');
    if (saved) {
      const preferred = saved.scenes.find(s => s.id === (ref.scene || P.defaultScene(saved)));
      const scene = (ref.scene || P.canHear(preferred)) ? preferred : saved.scenes.find(P.canHear) || preferred;
      sample = { ...saved, arrangement: [{ scene: scene.id, bars: 4 }] };
      const guided = !!ref.projectId;
      playText = 'Play last version';
      $('room-title').textContent = saved.name;
      $('room-label').textContent = `Continue this groove · Scene ${scene.id} · ${saved.bpm} BPM`;
      $('room-prompt').textContent = guided ? `${session.title} · ${session.listen}`
        : nextMove(saved, scene);
      $('room-note').hidden = !guided || !record.note;
      $('room-note').textContent = record.note;
      $('room-continue').textContent = guided ? 'Continue session →' : 'Edit in Studio →';
      $('room-continue').href = guided ? sessionHref(session, ref) : `./groove-studio.html?project=${saved.id}&scene=${scene.id}`;
      $('room-track').textContent = scene.name + ' · 4 bars';
      $('room-hint').textContent = `${scene.drums.source.title} · Saved ${new Date(saved.updatedAt).toLocaleDateString()}`;
      if (!saved.master || !P.canHear(scene)) {
        $('room-play').disabled = true;
        feedback('This scene is silent. Open Studio to check levels and add notes.');
      }
    } else {
      demo = E.createProject(banks, exercise);
      sample = demo;
      playText = 'Play A and B';
      $('room-title').textContent = exercise.question;
      $('room-label').textContent = (exercise === T.daily(day) ? 'Daily listen' : 'Ear training') +
        ' · ' + exercise.skill + ' · ' + exercise.bpm + ' BPM';
      $('room-track').textContent = exercise.title;
      $('room-prompt').textContent = exercise.prompt;
      $('room-hint').textContent = 'Listen to A, then B. Choose your answer in the last bar.';
      $('room-continue').textContent = 'I have my gear ↓';
      $('room-continue').href = '#courses';
      $('room-quiz').replaceChildren(...exercise.choices.map((label, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.disabled = true;
        button.dataset.answer = i; button.textContent = label;
        button.addEventListener('click', () => answer(button, i));
        return button;
      }));
      if (ref.projectId && !recent) {
        feedback('The linked project is missing or unreadable. Continue the session to choose another project.');
        $('room-continue').href = sessionHref(session, ref);
        $('room-continue').textContent = 'Reconnect session →';
      }
    }
    const result = showProgress();
    if (!saved && result?.solved) $('room-label').textContent += ' · Solved today';
    reset();
  }
  function sessionHref(session, ref) {
    return './groove-studio.html?mission=' + session.id + '&project=' + ref.projectId + '&scene=' + ref.scene;
  }
  $('room-play').addEventListener('click', () => {
    if ($('room-play').getAttribute('aria-pressed') === 'true') stop();
    else play(sample);
  });
  async function play(project) {
    stop();
    const token = request;
    const bars = P.totalBars(project);
    $('room-play').textContent = '■ Stop';
    $('room-play').setAttribute('aria-pressed', 'true');
    try {
      ctx = await A.ensureAudioContext({ get: () => ctx, set: next => { ctx = next; }, onPaused: stop });
      if (token !== request || document.hidden) return;
      transport = new A.Transport(ctx, () => project, {
        onVisual(event) {
          $('room-position').textContent = event.sceneId + ' · Bar ' + (event.bar + 1) + '/' + bars;
          for (const [i, light] of lights.entries()) light.classList.toggle('current', i === event.tick % 16);
          if (project === demo && event.bar >= 3 && !ready) {
            ready = true;
            for (const button of $('room-quiz').children) button.disabled = false;
            $('room-hint').textContent = 'Choose what changed. Each answer replays one bar of A and B.';
          }
        },
        onStop(message) { reset(); if (message && !message.includes('finished')) feedback(message); },
        onError(err) { feedback(err.message); },
      });
      transport.start('arrangement');
    } catch (error) {
      if (token === request) { stop(); feedback(error.message); }
    }
  }
  function answer(button, i) {
    if (sample !== demo || !ready || solved || button.disabled) return;
    solved = i === exercise.answer;
    const result = log.answer(exercise, T.dayNumber(), solved);
    globalThis.DCActivity?.mark();
    if (!solved) {
      button.disabled = true;
      button.dataset.missed = 'true';
      button.textContent += ' ×';
      feedback('Try again. ' + exercise.hint);
      $('room-quiz').querySelector('button:enabled')?.focus({ preventScroll: true });
    } else {
      feedback((result.first ? 'Correct. ' : 'Got it. ') + exercise.explanation);
      $('room-quiz').hidden = true;
      $('room-choices').hidden = false;
      $('room-hint').textContent = 'Keep a version to open it in Studio. Both scenes stay editable.';
      $('room-a').focus({ preventScroll: true });
    }
    play({ ...demo, arrangement: [{ scene: 'A', bars: 1 }, { scene: 'B', bars: 1 }] });
    window.dispatchEvent(new Event('practice-activity'));
  }
  for (const id of ['A', 'B']) $('room-' + id.toLowerCase()).addEventListener('click', () => {
    const next = P.copy(demo);
    next.id = P.newId();
    next.name = exercise.title + ' · ' + id;
    next.lastScene = id;
    next.arrangement = [{ scene: id, bars: 4 }];
    try {
      new P.ProjectStore(window.localStorage).save(next);
      globalThis.DCActivity?.mark();
      stop();
      window.location.assign(`./groove-studio.html?project=${next.id}&scene=${id}`);
    } catch { feedback('Could not save this groove. Check browser storage and try again.'); }
  });
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  function checkDate() {
    if (day !== T.dayNumber() && currentSession && !document.hidden && !transport?.running) refresh(currentRecords, currentSession);
  }
  setInterval(checkDate, 30000);
  document.addEventListener('visibilitychange', checkDate);
  globalThis.DCPracticeRoom = { refresh };
})();
