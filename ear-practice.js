/* One result per exercise and local calendar day. Retries never change the first answer. */
(() => {
  const { exercises } = globalThis.DCEarExercises;
  const skills = [...new Set(exercises.map(e => e.skill))];
  const prefix = '303-404/ear/v1/';
  const dayLength = 86400000;
  // Project the local calendar onto UTC midnight so daylight-saving changes cannot skip a lesson.
  const dayNumber = (date = new Date()) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayLength;
  const daily = day => exercises[((day % exercises.length) + exercises.length) % exercises.length];
  const dateText = day => new Date(day * dayLength).toISOString().slice(0, 10);

  function decode(raw) {
    if (raw === null) return [];
    const rows = JSON.parse(raw);
    if (!Array.isArray(rows) || rows.length > 30 ||
        rows.some((r, i) => !Number.isSafeInteger(r?.day) || Math.abs(r.day) > 1000000 ||
          (i && r.day <= rows[i - 1].day) || typeof r.first !== 'boolean' ||
          typeof r.solved !== 'boolean' || (r.first && !r.solved))) throw Error('Unreadable listening history.');
    return rows;
  }
  class History {
    constructor(storage) { this.storage = storage; this.temporary = new Map(); }
    read(exercise) {
      if (this.temporary.has(exercise.id)) return this.temporary.get(exercise.id);
      return decode(this.storage.getItem(prefix + exercise.id));
    }
    answer(exercise, day, correct) {
      let rows, writable = !this.temporary.has(exercise.id);
      try { rows = this.read(exercise); } catch { rows = []; writable = false; }
      let result = rows.find(r => r.day === day);
      if (!result) {
        result = { day, first: correct, solved: correct };
        rows.push(result);
        rows.sort((a, b) => a.day - b.day);
        rows = rows.slice(-30);
      } else if (correct) result.solved = true;
      if (writable) {
        try { this.storage.setItem(prefix + exercise.id, JSON.stringify(rows)); }
        catch { writable = false; }
      }
      if (!writable) this.temporary.set(exercise.id, rows);
      return result;
    }
    snapshot(day) {
      let unavailable = !this.storage || this.temporary.size > 0;
      const items = exercises.map(exercise => {
        let rows;
        try { rows = this.read(exercise).filter(r => r.day <= day); }
        catch { unavailable = true; rows = []; }
        const last = rows.at(-1);
        return { exercise, rows, last, today: last?.day === day ? last : null };
      });
      return { day, items, unavailable };
    }
  }

  function tally(rows) {
    return { tried: rows.length, first: rows.filter(r => r.first).length, solved: rows.filter(r => r.solved).length };
  }
  function week(snapshot, offset = 0) {
    const end = snapshot.day - offset * 7;
    const inWeek = row => row.day <= end && row.day > end - 7;
    const results = snapshot.items.flatMap(item => item.rows.filter(inWeek));
    return { ...tally(results), days: new Set(results.map(r => r.day)).size,
      skills: skills.map(skill => ({ skill, ...tally(snapshot.items
        .filter(item => item.exercise.skill === skill).flatMap(item => item.rows.filter(inWeek))) })) };
  }

  // An unfinished question comes first. Recheck a miss on a later day, then offer
  // another example of the skill with the most recent first-answer misses.
  function coach(snapshot, current) {
    const { day, items } = snapshot;
    const candidates = items.filter(item => item.exercise.id !== current.id && !item.today?.solved);
    const missed = candidates.filter(item => item.last && !item.last.first)
      .sort((a, b) => Number(a.last.solved) - Number(b.last.solved) || a.last.day - b.last.day);
    const retry = missed.find(item => !item.last.solved || item.last.day < day);
    if (retry) return { exercise: retry.exercise, reason: retry.last.solved
      ? 'You got this one after a retry. Can you hear it on the first pass today?'
      : 'You left this question open. Listen for the change again.' };
    const fresh = candidates.filter(item => !item.last);
    const focus = skills.map(skill => {
      const group = items.filter(item => item.exercise.skill === skill);
      const recent = group.flatMap(item => item.rows.filter(r => r.day > day - 14))
        .sort((a, b) => b.day - a.day).slice(0, 6);
      const misses = recent.filter(r => !r.first).length;
      return { skill, misses, n: recent.length, score: misses / (recent.length + 1) };
    }).filter(f => f.misses && fresh.some(item => item.exercise.skill === f.skill))
      .sort((a, b) => b.score - a.score)[0];
    if (focus) return { exercise: fresh.find(item => item.exercise.skill === focus.skill).exercise,
      reason: focus.n === 1 ? 'Try the same skill in a new groove while the difference is fresh.'
        : 'You missed ' + focus.misses + ' of your last ' + focus.n + ' on the first try. Practise that skill in a new groove.' };
    const next = fresh[0] || candidates.sort((a, b) => a.last.day - b.last.day)[0];
    if (!next) return null;
    return { exercise: next.exercise, reason: !next.last ? 'Try a new pattern and listen for one change.'
      : 'Revisit a pattern you haven’t tried today.' };
  }

  // Only aggregates leave the page, and only when the player asks for the file.
  function report(snapshot, practiceDays) {
    const rows = snapshot.items.flatMap(item => item.rows);
    const activity = Array.from({ length: 7 }, (_, index) => {
      const day = snapshot.day - 6 + index;
      const totals = tally(rows.filter(row => row.day === day));
      return { date: dateText(day), practised: totals.tried > 0 || practiceDays.includes(dateText(day)), ...totals };
    });
    return { version: 1, partial: snapshot.unavailable, activity, listening: week(snapshot) };
  }
  globalThis.DCEarPractice = { skills, prefix, dayNumber, daily, History, week, coach, report };
})();
