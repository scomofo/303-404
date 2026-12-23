/* One user gesture to hear the exact saved scene, or a four-bar ear exercise. */
(() => {
  const P = globalThis.DCStudioProject, A = globalThis.DCStudioAudio, G = globalThis.DCBeatArcade;
  const S = globalThis.DCPracticeSessions, banks = globalThis.DCStudioBanks;
  if (!P || !A || !G || !S || !banks) return;
  const $ = id => document.getElementById(id);
  const feedback = text => { $('room-feedback').textContent = text; };
  const challenge = G.CHALLENGES[0];
  const demo = G.createProject(banks, challenge, challenge.rows);
  demo.name = 'Last hat';
  demo.scenes[0].name = 'Original';
  demo.scenes[1].name = 'More space';
  demo.scenes[1].drums.rows.ch = challenge.rows.ch.filter(i => i !== 14);
  demo.arrangement = [{ scene: 'A', bars: 2 }, { scene: 'B', bars: 2 }];
  $('room-begin').href = './beat-arcade.html?start=snare#arcade';
  const lights = Array.from({ length: 16 }, () => document.createElement('i'));
  $('room-steps').append(...lights);
  let ctx, transport, sample, request = 0, key, playText, ready = false;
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
  let quickListen = false, currentRecords, currentSession;
  $('room-switch').addEventListener('click', () => {
    quickListen = !quickListen;
    refresh(currentRecords, currentSession);
    $('room-play').focus();
  });
  function refresh(records, session) {
    currentRecords = records;
    currentSession = session;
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
    if (!recent) quickListen = false;
    const saved = quickListen ? null : recent;
    $('room-switch').hidden = !recent;
    $('room-switch').textContent = quickListen ? 'Back to my groove' : 'Try the listening challenge';
    const nextKey = JSON.stringify([saved?.id, saved?.updatedAt, session.id, ref, record.note, record.reflection]);
    if (nextKey === key) return;
    key = nextKey;
    if (sample) stop();
    sample = demo;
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
      $('room-continue').href = `./groove-studio.html?${guided ? 'mission=' + session.id + '&' : ''}project=${saved.id}&scene=${scene.id}`;
      $('room-track').textContent = scene.name + ' · 4 bars';
      $('room-hint').textContent = `${scene.drums.source.title} · Saved ${new Date(saved.updatedAt).toLocaleDateString()}`;
      if (!saved.master || !P.canHear(scene)) {
        $('room-play').disabled = true;
        feedback('This scene is silent. Open Studio to check levels and add notes.');
      }
    } else {
      ready = false;
      playText = 'Play both versions';
      $('room-title').textContent = 'Which sound drops out?';
      $('room-label').textContent = 'Quick listen · 108 BPM';
      $('room-track').textContent = challenge.title;
      $('room-prompt').textContent = 'Four bars. One change halfway through. Count along and listen for the missing hit.';
      $('room-hint').textContent = 'A plays for two bars, then B takes over.';
      $('room-continue').textContent = 'I have my gear ↓';
      $('room-continue').href = '#courses';
      for (const button of document.querySelectorAll('[data-answer]')) button.disabled = true;
      if (ref.projectId && !recent) {
        feedback('The linked project is missing or unreadable. Continue the session to choose another project.');
        $('room-continue').href = `./groove-studio.html?mission=${session.id}`;
        $('room-continue').textContent = 'Reconnect session →';
      }
    }
    reset();
  }
  $('room-play').addEventListener('click', async () => {
    if ($('room-play').getAttribute('aria-pressed') === 'true') { stop(); return; }
    const token = ++request;
    feedback('');
    $('room-play').textContent = '■ Stop';
    $('room-play').setAttribute('aria-pressed', 'true');
    try {
      ctx = await A.ensureAudioContext({ get: () => ctx, set: next => { ctx = next; }, onPaused: stop });
      if (token !== request || document.hidden) return;
      transport = new A.Transport(ctx, () => sample, {
        onVisual(event) {
          $('room-position').textContent = `${event.sceneId} · Bar ${event.bar + 1}/4`;
          for (const [i, light] of lights.entries()) light.classList.toggle('current', i === event.tick % 16);
          if (sample === demo && event.bar >= 2 && event.tick >= 14 && !ready) {
            ready = true;
            for (const button of document.querySelectorAll('[data-answer]')) button.disabled = false;
            $('room-hint').textContent = 'Which instrument lost one hit in B?';
          }
        },
        onStop(message) { reset(); if (message && !message.includes('finished')) feedback(message); },
        onError(err) { feedback(err.message); },
      });
      transport.start('arrangement');
    } catch (error) {
      if (token === request) { stop(); feedback(error.message); }
    }
  });
  for (const button of document.querySelectorAll('[data-answer]')) button.addEventListener('click', () => {
    if (!ready || sample !== demo) return;
    if (button.dataset.answer !== 'ch') { feedback('That part stays steady. Listen to the last offbeat before the kick comes back.'); return; }
    feedback('Yes. B leaves out the hi-hat on step 15, the “and” of beat four.');
    $('room-quiz').hidden = true;
    $('room-choices').hidden = false;
    $('room-hint').textContent = 'Keep your favourite in Studio. Both scenes stay editable.';
    $('room-a').focus();
  });
  for (const id of ['A', 'B']) $('room-' + id.toLowerCase()).addEventListener('click', () => {
    const next = P.copy(demo);
    next.id = P.newId();
    next.name += ' · ' + (id === 'A' ? 'Original' : 'More space');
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
  globalThis.DCPracticeRoom = { refresh };
})();
