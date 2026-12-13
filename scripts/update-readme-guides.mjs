import { readFileSync, writeFileSync } from 'node:fs';
import { loadComponent } from '../test/harness.mjs';

const readme = new URL('../README.md', import.meta.url);
const begin = '<!-- course-reference:start -->';
const end = '<!-- course-reference:end -->';
const original = readFileSync(readme, 'utf8');
const from = original.indexOf(begin);
const to = original.indexOf(end);
if (from < 0 || to < from) throw new Error('Missing course reference markers in README.md');

function weekTable(name) {
  const { inst, dispose } = loadComponent(name + '.dc.html');
  try {
    const weeks = new Map();
    for (const step of inst.STEPS) {
      const match = /^Week (\d+)$/.exec(step.weekTag);
      if (match && !weeks.has(match[1])) {
        weeks.set(match[1], step.title.replace(/^Week \d+:\s*/, ''));
      }
    }
    return [`## ${name === 'Hybrid Live Set' ? name + ' Guide' : name}`, '',
      '| Week | Topic |', '| --- | --- |',
      ...[...weeks].map(([number, topic]) => `| ${number} | ${topic} |`),
    ].join('\n');
  } finally {
    dispose();
  }
}

const { inst, dispose } = loadComponent('Behringer Setup Guide.dc.html');
try {
  const sections = [
    '## TD-3 and RD-6 reference',
    `The course covers **${inst.STEPS.length} steps**. The Song Bank has ${inst.SONG_CARDS.length} cards by default. The Drum Bank contains \`DRUM_CARDS\`, from which ${inst.DRUM_CARDS.length} pattern sheets ship by default.`,
    'Song cards identify original practice patterns, written-out step tables and patterns transcribed from real fan-made charts using `sourceType`. The common layout does not claim that every pattern originated on a Roland sheet. Notes use `null` for a rest. Check `homeOctave` and `overdrive` for playback and `needsAccentSlideReview` for entries with unverified articulations.',
    'Drum cards identify their sources, including tr808r and GiantSteps. Check `bpmConfirmed` before treating the displayed tempo as authoritative. The `pair` and `voicing` fields describe paired patterns and instrument voicing.',
    weekTable('Hybrid Live Set'),
    weekTable('TR-06 Guide'),
  ];
  const replacement = [begin, ...sections, end].join('\n\n');
  writeFileSync(readme, original.slice(0, from) + replacement + original.slice(to + end.length));
} finally {
  dispose();
}
