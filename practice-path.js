/* The same session brief follows the learner from Home into Groove Studio. */
(() => {
  const P = globalThis.DCPracticeSessions;
  if (!P || typeof document === 'undefined') return;
  const $ = id => document.getElementById(id);
  const make = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
  let store;
  try { store = new P.PracticeStore(window.localStorage); }
  catch { store = new P.PracticeStore({ getItem() { throw new Error('Storage unavailable'); } }); }
  const sessionHref = (session, ref) => `./groove-studio.html?mission=${encodeURIComponent(session.id)}` +
    (ref.projectId ? `&project=${ref.projectId}&scene=${ref.scene}` : '');

  function mountHome() {
    const panel = document.querySelector('[data-practice-home]');
    if (!panel) return;
    let selected = null;
    // Returning from a launched session should offer the next unfinished one,
    // including when the browser restores this page from its Back/Forward cache.
    $('practice-session-link').addEventListener('click', () => { selected = null; });
    const buttons = new Map();
    const list = $('practice-path-list');
    for (const [i, session] of P.sessions.entries()) {
      const item = make('li', '');
      const button = make('button', '', { type: 'button', className: 'path-step' });
      const state = make('span', 'Not yet completed', { className: 'path-step-state' });
      button.append(make('span', String(i + 1).padStart(2, '0'), { className: 'path-number', ariaHidden: 'true' }), make('span', session.title), state);
      button.addEventListener('click', () => { selected = session.id; refresh(); $('practice-session-title').focus(); });
      item.append(button); list.append(item); buttons.set(session.id, { button, state });
    }
    function refresh() {
      const { records, errors } = store.readAll();
      const summary = P.summarize(records, new Date(), globalThis.DCActivity?.days());
      const session = P.getSession(selected) || P.recommended(records);
      $('path-count').textContent = `${summary.completed} of ${P.sessions.length} sessions completed`;
      $('path-progress').value = summary.completed;
      $('practice-days').textContent = `${summary.practiceDays} practice ${summary.practiceDays === 1 ? 'day' : 'days'} in the last 7 days`;
      $('path-storage').hidden = !errors.length;
      $('path-storage').textContent = errors.length ? 'Some session saves are unavailable. You can still open every session and course.' : '';
      for (const candidate of P.sessions) {
        const { button, state } = buttons.get(candidate.id), record = records[candidate.id];
        button.setAttribute('aria-pressed', String(candidate.id === session.id));
        button.dataset.complete = !!record.completedAt;
        state.textContent = record.completedAt ? record.reflection === 'revisit' ? 'Completed · Revisit' : 'Completed' : P.hasDraft(record) ? 'In progress' : 'Not yet completed';
      }
      $('practice-session-title').textContent = session.title;
      $('practice-session-meta').textContent = `Session ${P.sessions.indexOf(session) + 1} · About ${session.minutes} min · ${session.skill}`;
      $('practice-session-outcome').textContent = session.outcome;
      $('practice-session-goals').replaceChildren(...session.checks.map(check => make('li', check)));
      $('practice-session-listen').textContent = session.listen;
      const record = records[session.id];
      $('practice-session-note').hidden = !record.note;
      $('practice-session-note').textContent = record.note ? `Your note: ${record.note}` : '';
      $('practice-session-link').href = sessionHref(session, P.referenceFor(records, session));
      globalThis.DCPracticeRoom?.refresh(records, P.recommended(records));
      $('practice-session-link').textContent = record.completedAt ? 'Practise this again' : P.hasDraft(record) ? 'Continue session' : 'Start this session';
      $('path-complete').hidden = summary.completed !== P.sessions.length;
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('practice-activity', refresh);
    window.addEventListener('storage', event => { if (event.key === null || event.key.startsWith('303-404/')) refresh(); });
  }

  function mountStudio() {
    const panel = document.querySelector('[data-practice-studio]');
    if (!panel) return;
    const params = new URLSearchParams(window.location.search);
    const initial = P.getSession(params.get('mission'));
    if (!initial) return; // Free play and unknown links leave the studio usable.
    const studio = globalThis.DCStudioSession;
    // Keep a handoff on this history entry until the session has its own save.
    // Opening the brief alone must not create a draft or count as practice.
    const launch = params.has('project')
      ? P.musicRef({ projectId: params.get('project'), scene: params.get('scene') })
      : P.musicRef(window.history.state?.practiceMusic);
    if (params.has('project')) {
      const url = new URL(window.location.href);
      for (const key of ['project', 'scene', 'bpm']) url.searchParams.delete(key);
      try { window.history.replaceState({ practiceMusic: launch }, '', url); } catch { /* The original link still works on reload. */ }
    }
    let current, unsaved = false;
    $('mini-brief').hidden = false;
    $('mini-brief').addEventListener('click', () => { panel.open = true; });
    $('return-to-session').hidden = false;
    $('return-to-session').addEventListener('click', () => { panel.open = true; });
    function open(session, inherited, focus = false) {
      current = session;
      unsaved = false;
      let record, readError = false;
      try { record = store.read(session); }
      catch { record = P.emptyRecord(session); readError = true; }
      panel.hidden = false;
      panel.open = true;
      $('guided-session-heading').textContent = `Session ${P.sessions.indexOf(session) + 1} · ${session.title}`;
      const body = $('guided-session-body');
      const navigation = make('div', '', { className: 'session-switcher' });
      const choiceLabel = make('label', 'Practice session');
      const choice = make('select', '', { className: 'session-choice' });
      P.sessions.forEach((candidate, index) => choice.append(make('option', `${index + 1}. ${candidate.title}`, { value: candidate.id })));
      choice.value = session.id;
      choice.addEventListener('change', () => {
        if (!switchSession(P.getSession(choice.value))) choice.value = session.id;
      });
      choiceLabel.append(choice);
      navigation.append(choiceLabel, make('p', 'Every session is open. Saved sessions reopen their linked music. A new session keeps your current groove.', { className: 'session-meta' }));
      const brief = make('div', '', { className: 'session-brief' });
      brief.append(make('p', `About ${session.minutes} min · ${session.skill}`, { className: 'session-meta' }), make('h2', session.outcome));
      const steps = make('ol', '', { className: 'session-instructions' });
      session.steps.forEach(step => steps.append(make('li', step)));
      const jump = make('a', 'Edit and compare scenes ↓', { href: '#scenes', className: 'session-return' });
      brief.append(steps, jump, make('p', `Listen for: ${session.listen}`, { className: 'session-listen' }));
      const stretch = make('details', '', { className: 'session-stretch' });
      stretch.append(make('summary', 'Want another challenge?'), make('p', session.stretch)); brief.append(stretch);

      const form = make('form', '', { className: 'session-reflection' });
      const goals = make('fieldset', ''); goals.append(make('legend', 'After listening, check your goals'));
      const feedback = make('p', '', { className: 'session-feedback', role: 'status' });
      const failure = make('p', '', { className: 'session-error', role: 'alert', hidden: !readError });
      if (readError) failure.textContent = 'Saved session data is unavailable. You can follow the brief; existing data has been kept.';
      const submit = make('button', 'Save completed session', { type: 'submit', className: 'session-primary' });
      const saveLater = make('button', 'Save for later', { type: 'button', className: 'session-save-later' });
      const next = make('button', '', { type: 'button', className: 'session-next', hidden: true });
      const directions = make('nav', '', { className: 'session-directions', hidden: true });
      directions.setAttribute('aria-label', 'Keep learning after your groove');
      directions.append(make('strong', 'Choose your next direction'));
      for (const [href, title, description] of [
        ['./SampleCircuit%20Guide.dc.html', 'Explore sampling', 'Slice sounds, resample and build a fresh groove.'],
        ['./MPK%20Mini%20MK4%20Guide.dc.html', 'Add chords and melody', 'Learn expressive pads, chords and arpeggios.'],
        ['./index.html#courses', 'Browse all six courses', 'Choose a course for your gear.'],
      ]) {
        const link = make('a', '', { href });
        link.append(make('span', title), make('span', description, { className: 'session-meta' }));
        directions.append(link);
      }
      const hint = make('p', 'Check all three goals and choose how it felt to complete a session.', { className: 'session-meta', id: 'session-completion-hint' });
      submit.setAttribute('aria-describedby', hint.id);
      function update() {
        submit.disabled = !record.checks.every(Boolean) || !record.reflection;
        submit.textContent = record.completedAt ? 'Save another practice' : 'Save completed session';
        const index = P.sessions.indexOf(session), following = P.sessions[index + 1];
        next.hidden = !record.completedAt || !following;
        next.disabled = unsaved;
        saveLater.textContent = unsaved ? 'Retry saving practice' : 'Save for later';
        directions.hidden = session.id !== 'finish' || !record.completedAt || unsaved;
        if (following) next.textContent = `Next: ${following.title}`;
      }
      function attachMusic(explicit = false) {
        const ref = studio?.saved();
        if (ref && (explicit || !record.projectId || record.projectId === ref.projectId)) record = { ...record, ...ref };
      }
      function saveDraft(explicit = false) {
        attachMusic(explicit);
        unsaved = true;
        try {
          record = store.save(session, record); unsaved = false; failure.hidden = true;
          if (feedback.textContent !== 'Checklist and reflection saved.') feedback.textContent = 'Checklist and reflection saved.';
        } catch (error) {
          feedback.textContent = 'Changes are not saved.';
          failure.hidden = false;
          failure.textContent = /another tab|existing|Existing/.test(error.message) ? error.message : 'Could not save your session in this browser. Keep your note elsewhere and try saving again.';
        }
        update();
        return !unsaved;
      }
      if (studio) {
        studio.onSaved = explicit => {
          const ref = studio.saved();
          if (!ref || unsaved || readError || (record.projectId && ref.projectId !== record.projectId && !explicit)) return;
          if (ref.projectId !== record.projectId || ref.scene !== record.scene) saveDraft(explicit);
        };
        studio.enter(session.id, record.projectId ? record : inherited);
      }
      saveLater.addEventListener('click', () => {
        const kept = studio?.save();
        if (saveDraft(kept)) feedback.textContent = kept
          ? 'Session, project and scene saved. Continue from Home whenever you like.'
          : 'Session progress saved. The current music was not saved with it.';
      });
      function switchSession(target) {
        if (!target || (unsaved && !saveDraft())) return false;
        if (studio && !studio.prepareSwitch()) return false;
        const url = new URL(window.location.href); url.searchParams.set('mission', target.id);
        url.searchParams.delete('project'); url.searchParams.delete('scene');
        const music = P.musicRef(studio?.saved());
        window.history.replaceState({ practiceMusic: music }, '', url);
        open(target, music, true);
        return true;
      }
      session.checks.forEach((text, i) => {
        const label = make('label', '', { className: 'session-check' });
        const input = make('input', '', { type: 'checkbox', checked: record.checks[i] });
        input.addEventListener('change', () => { record = { ...record, checks: record.checks.map((checked, index) => index === i ? input.checked : checked) }; saveDraft(); });
        label.append(input, make('span', text)); goals.append(label);
      });
      const feeling = make('label', 'How did it feel?');
      const select = make('select', '');
      for (const [value, label] of [['', 'Choose after practising'], ['ready', 'Ready to build on this'], ['revisit', 'Worth another pass']]) select.append(make('option', label, { value }));
      select.value = record.reflection;
      select.addEventListener('change', () => { record = { ...record, reflection: select.value }; saveDraft(); });
      feeling.append(select);
      const noteLabel = make('label', 'What worked? What will you try next? (optional)');
      const note = make('textarea', '', { maxLength: 500, rows: 3, value: record.note, placeholder: 'The quieter hats helped. Next time, leave more room before the return.' });
      note.addEventListener('input', () => { record = { ...record, note: note.value }; saveDraft(); });
      noteLabel.append(note);
      form.addEventListener('submit', event => {
        event.preventDefault();
        try {
          if (studio && !studio.save()) throw new Error('Music not saved. Resolve the project warning or save a copy before saving this session.');
          attachMusic(true);
          const completed = P.complete(session, record);
          record = store.save(session, completed); unsaved = false;
          failure.hidden = true;
          feedback.textContent = session.id === 'finish' ? 'Session complete. Keep your finished groove and bring one idea into your next project.' : 'Session complete. Your listening goals and reflection are saved.';
          update();
        } catch (error) {
          unsaved = true;
          feedback.textContent = 'Session completion is not saved.';
          failure.hidden = false;
          failure.textContent = /another tab|before saving|existing|Existing/.test(error.message) ? error.message : 'Session completion was not saved. Keep your note elsewhere and try again.';
          update();
        }
      });
      next.addEventListener('click', () => {
        const following = P.sessions[P.sessions.indexOf(session) + 1];
        if (!following) return;
        switchSession(following);
      });
      form.append(goals, feeling, noteLabel, hint, submit, saveLater, feedback, failure, next, directions,
        make('p', 'These are your listening checks. Save for later links this session to the current project and scene. Download live takes separately.', { className: 'session-meta' }));
      body.replaceChildren(navigation, brief, form);
      update();
      if (record.completedAt) feedback.textContent = 'Completed before. Practise again or move to the next session.';
      if (focus) $('guided-session-heading').focus();
    }
    open(initial, launch);
    window.addEventListener('beforeunload', event => {
      if (unsaved) { event.preventDefault(); event.returnValue = ''; }
    });
    window.addEventListener('storage', event => {
      if (event.key === null || event.key === P.PREFIX + current.id) {
        const failure = panel.querySelector('.session-error');
        failure.hidden = false;
        failure.textContent = 'This session changed in another tab. Copy your note, then reload before saving again.';
      }
    });
  }
  mountHome();
  mountStudio();
})();
