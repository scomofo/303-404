# 303-404 — Hardware Music Guides

Six single-page interactive courses that share one runtime and design system, plus three connected play spaces — Groove Studio, Beat Arcade and Drop Lab — and a guided practice home. Bundled sounds are synthesized in the browser. There are no accounts or build steps for the shipped pages.

| Course | Hardware | Length |
| --- | --- | --- |
| TD-3 & RD-6 Guide (`Behringer Setup Guide.dc.html`) | Behringer TD-3 / TD-3-MO, RD-6 | 10 weeks, 39 steps |
| TR-06 Guide (`TR-06 Guide.dc.html`) | Roland TR-06 Boutique Drumatix | 5 weeks |
| DDJ-FLX4 Guide (`DDJ-FLX4 Guide.dc.html`) | Pioneer DDJ-FLX4 (the "DJ-404" curriculum) | 8 weeks, plus optional scratch week |
| MPK Mini MK4 Guide (`MPK Mini MK4 Guide.dc.html`) | Akai MPK Mini MK4 | 6 weeks |
| Hybrid Live Set Guide (`Hybrid Live Set.dc.html`) | TD-3-MO / RD-6-BK + DDJ-FLX4 combined | 6 weeks |
| Sample & Circuit Guide (`SampleCircuit Guide.dc.html`) | Novation Circuit Tracks/Rhythm, Elektron Model:Samples, Roland SP-404MKII, or the built-in browser sampler | 8 weeks |

## The courses

- **TD-3 & RD-6** — starts with wiring and basic drum sequencing, then moves through acid-bass programming, sync, pattern chaining, performance and troubleshooting. You can play and pin bank cards in place, compare two patterns, and open a card at its selected tempo in Studio. Week 8 is a **Song Bank** of 31 TD-3 pattern cards (original practice patterns, written-out step tables, and patterns transcribed from fan-made charts, each labelled by source type). Week 9 is a **Drum Bank** of 11 patterns drawn as TR-808 rhythm pattern sheets across the AC, BD, SD, LT, MT, HT, RS, CP, CB, CY, OH and CH rows, each one loading into a synthesized drum engine at its own tempo. Provenance is spelled out: unknown tempos are labelled as estimates, and six legacy chart entries stay flagged `needsAccentSlideReview` until their source rows can be checked again.
- **TR-06** — Pattern Write first, then the sequencer features the original 606 never had (velocity, sub-step, probability, Step Loop), the Inst locker, analog trigger I/O into a 303, and a USB / Mix In session. Week 1 ships a visual 16-step paper grid for copying patterns onto the hardware. Choose a Beat Arcade reference to copy onto the TR-06, then hide a row and rebuild it by ear. The sheet is visual only.
- **DDJ-FLX4** — one eight-week intensive, five applied sessions a week, each week ending in a recorded milestone: wiring and cueing, manual beatmatching, mixer and EQ work, hot cues and loops, FX-led transitions, Camelot harmonic mixing, a planned 28–32 minute energy arc, and a final week of re-recording, export and self-assessment. The **Transition Bank** holds 12 technique cards (not audio), filterable by type and difficulty. Video references are YouTube *search* links. Record up to three minutes of the browser mixer output, including fader changes, with MediaRecorder. Hardware and full-length sets need a separate recording route.
- **MPK Mini MK4** — the only keyboard/pad-controller course. The physical controller has eight pads and two banks. Browser style presets have separate preview, play and undo controls. The MK4 makes no sound of its own, and the course says so plainly: part of learning it is learning MPC Beats or a DAW. In the browser, five parameterized drum voices and one subtractive synth voice stand in for the real thing. Grid cells store a velocity, not a boolean. Three guarantees are enforced by tests: no key can produce an out-of-scale note, chords stack only scale tones (with the Roman numeral read off the intervals actually produced), and Arpeggiator Mutate never leaves the held chord.
- **Hybrid Live Set** — a follow-on for learners who've finished both hardware guides: shared signal flow and clocking, layer roles, coordinated transitions, a 10–12 minute full arrangement, stage-readiness and recovery drills, and genre variants. Week 4 has a dual-pane performance timeline showing the TD-3/RD-6 role and the DDJ-FLX4 role side by side, and it's keyboard-navigable on narrow screens.
- **Sample & Circuit** — follow separate routes for Circuit Rhythm, Circuit Tracks, Model:Samples and SP-404MKII, or make a four-bar loop in Pattern Lab. The **Slice Bank** has 15 cards with `sourceType: original_synthesis`. The sampler exports the selected sample, a single pad or a four-bar stereo pattern WAV. A bounce creates a temporary pad. Download it before leaving. Longer arrangements use a DAW or external recorder. WAV, AIFF and MP3 import depends on the browser decoder. Imported audio is temporary by default. Enabling **Keep new imports in this browser** stores new files and markers in IndexedDB. Remove a file individually, or use sampler **Start Over** to clear all imports.

## Groove Studio

`groove-studio.html` is the creative workspace the lessons feed into. **Use in Groove Studio** on a Song Bank or Drum Bank card starts a separate project from that pattern; the starter project is an intro, groove, breakdown and return that plays as a one-minute form at 128 BPM.

- Four independent scenes, each with drum hits, bass notes, rests, accents, slides, mutes, track levels, cutoff, resonance and waveform.
- All 31 bass patterns and 11 drum patterns can be combined. Drums keep 16/32-step lengths and RS/CL or CP/MA switch pairs; bass patterns keep their own cycle, including the shorter 8- and 10-step patterns.
- Loop a scene and queue the next one on a bar boundary, or reorder up to eight arrangement sections totalling 32 bars.
- **Capture original** keeps a copy of a scene alongside your edits. Audition either version on a bar boundary, then keep the edit or restore the original. The comparison survives a save and reload.
- Export the arrangement as stereo 44.1 kHz / 16-bit WAV, including 1.1 seconds of release tails. Offline export and playback share the same synthesis engine and step events.
- Record live output (scene launches, mutes, sound changes) via `MediaStreamAudioDestinationNode` and `MediaRecorder`; takes stop after three minutes. Keep a recording in My Music or download it before leaving.
- Projects autosave to browser-local storage, with undo/redo, save-as-copy, and portable `.groove.json` import/export. An invalid import won't replace your current work, and quota failures and conflicting edits in another tab are surfaced instead of silently overwriting.

The studio synthesizes its own sounds — an approximation of the instruments, not a hardware input or a sample player.

## Beat Arcade

Six short drum-pattern challenges, open from Home or Groove Studio. You hear a reference loop, rebuild it on three rows of 16 pads, then hit **Check my beat**: each instrument that matches exactly earns one star, with text and pad feedback for missing and extra hits. It checks the programmed pattern, not your performance timing. All six beats are open right away; you can solo the kick, snare or hi-hat, slow playback to 75%, or reveal the reference — hints carry no penalty, and there's no timer, streak or course credit. Best stars persist under immutable `303-404/arcade/v1/<beat-id>/<stars>` keys, and a worse attempt can't replace a better score.

Home uses the first nonempty check of each challenge during a visit to suggest a different beat at the same level. Reveal and starter use stay separate from stars. Send the target to the TR-06 reference sheet or save your nonempty beat in Studio.

**Remix Mode** turns any attempt into an A/B pair: A is your original, B an independent copy you can edit, with one-click variations (**Add a fill**, **Make it sparse**, **Add acid bass** — three original C-minor phrases), full-scene undo/redo for up to 40 changes, and bar-queued A/B comparison. **Keep this version** saves both scenes as a new Studio project; existing projects are never replaced. **Guide my remix** is an optional guided variant: hear A, change one hi-hat pad, hear B, pick a reflection (**More space**, **More movement**, **Still exploring** — all equally valid), and save. It checks the hat edit and the playback, not your taste.

## Drop Lab

A ready-to-play intro, groove, breakdown and return on four large scene pads (or keys 1–4). Scene changes queue on the next bar, with separate indicators for the scene you're hearing and the one coming next. Mute drums or bass, sweep the bass filter, or reset the current scene. **Make the return land** is a guided challenge: play each scene in order for one full bar — no score. Finishing the set counts as a practice day. **Record a take** captures up to 60 seconds of live output, including scene launches, mutes and filter moves; Studio and Drop Lab each keep the latest two takes for the visit. Choose **Keep in My Music** or download each take separately before leaving or replacing it. Sets can be built from an Arcade beat, imported from Studio, and saved back to Studio as a separate project.

## Practice home

Home offers a daily four-bar listening challenge. A plays twice, then B plays twice. Identify the change and hear a shorter comparison after each answer. **Keep A** or **Keep B** opens a separate Studio project with both versions editable. A returning player can preview the linked practice scene or latest saved project, then switch to the daily challenge.

**All 30 challenges** opens six examples each of rhythm, bass, accents, slides and arrangement. Each local day brings a new question. The coach suggests unfinished questions, a delayed retry or a new example of a skill that needs practice. Only the first answer to each exercise per day affects accuracy. A correct retry still counts as a solve. **Download week** exports seven local dates, activity indicators and listening totals, including counts by skill. See the [five-player trial](docs/PLAYER_TRIAL.md) and [offline report viewer](docs/trial-review.html).

### My Music

Open [My Music](my-music.html) to search projects, preview the last saved scene, star favourites and resume unfinished practice. Unfinished listening questions reopen at the exact challenge. The library also shows pinned Song Bank and Drum Bank patterns with their source warnings. A take goes into the library only when you choose **Keep in My Music** in Studio or Drop Lab. Play, download or delete individual recordings there. Clearing browser data can remove local saves. Use separate project backups and audio downloads for permanent copies.

Seven guided sessions each take 10–15 minutes. Complete three listening goals and a self-assessment or use **Save for later**. The session record keeps the project ID, scene, checks, reflection and note. Missing projects open a fresh starter with a recovery message. A draft takes priority, followed by a skill marked **Worth another pass** and the next unfinished session. Hardware course cards have a separate **Continue lesson** link. Optional DJ scratch drills have their own count.

The seven-day indicator counts distinct local dates. Answer a listening challenge, check a task or nonempty beat, keep a playable groove, finish a guided session or guided set, or record a Studio or Drop Lab take. The separate `303-404/practice-day/` store holds one date per weekday. No analytics are sent off-device.

## Run it

Serve the repo root on one origin and open `index.html`:

```sh
python -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000/`. Keep the same hostname and port if you want to keep using the same browser saves. Individual `.dc.html` files can be opened directly, but browsers may isolate or block `file:` storage, so Home may not see saves made that way. The shipped guides load React 18, ReactDOM and the design fonts locally. Audio starts after a user gesture.

Optional auto-refresh dev preview (the shipped pages need no build):

```sh
npm ci
npm run dev        # Vite; requires Node 20.19+ or 22.12+
```

<!-- course-reference:start -->

## TD-3 and RD-6 reference

The course covers **39 steps**. The Song Bank has 31 cards by default. The Drum Bank contains `DRUM_CARDS`, from which 11 pattern sheets ship by default.

Song cards identify original practice patterns, written-out step tables and patterns transcribed from real fan-made charts using `sourceType`. The common layout does not claim that every pattern originated on a Roland sheet. Notes use `null` for a rest. Check `homeOctave` and `overdrive` for playback and `needsAccentSlideReview` for entries with unverified articulations.

Drum cards identify their sources, including tr808r and GiantSteps. Check `bpmConfirmed` before treating the displayed tempo as authoritative. The `pair` and `voicing` fields describe paired patterns and instrument voicing.

## Hybrid Live Set Guide

| Week | Topic |
| --- | --- |
| 1 | Signal Flow & Clocking |
| 2 | Layer Roles |
| 3 | Transitions & Drops |
| 4 | Full Hybrid Arrangement |
| 5 | Stage Readiness |
| 6 | Genre Variants |

## TR-06 Guide

| Week | Topic |
| --- | --- |
| 1 | Write the first 16 |
| 2 | The sequencer the 606 never had |
| 3 | ACB parameters and the Inst locker |
| 4 | Five outs, one in, a 303 on the other end |
| 5 | USB, Mix In, and a session with the 303 |

<!-- course-reference:end -->

## Persistence contract

Every guide persists serializable learner state to versioned, namespaced `localStorage` through the shared `DCCourseLogic` adapter in `support.js`, under keys `303-404/behringer/v1`, `303-404/tr06/v1`, `303-404/ddj-flx4/v1`, `303-404/mpk-mini-mk4/v1`, `303-404/hybrid/v1` and `303-404/sample-circuit/v1`. Stored: step, checklists, patterns, mixer and knob settings, tempo, selections. Playing flags, playheads, recorder state, audio nodes, contexts, imported audio bytes and object URLs stay out of localStorage. IndexedDB holds opted-in sampler imports and explicitly kept Studio and Drop Lab recordings in separate databases. Listening history keeps the last 30 answered dates per exercise under `303-404/ear/v1/`. Project stars use `303-404/music/favorite/`. Saves are debounced, skipped when nothing changed, and flushed on `pagehide`/`visibilitychange`. Existing unreadable or conflicting saves are protected. A clean tab skips the final write. Start Over resets the course after confirmation. Studio projects, Arcade scores, practice sessions and course saves are all separate stores.

## Tests

```sh
npm test
```

There's no install step: the suite uses Node's built-in `node:test` and `node:assert` on Node 20+, and GitHub Actions runs it on Node 20 and 22 for pushes to `main` and pull requests. The suites cover the following areas.

- `structure` — step rendering, unique ids, Course Map behaviour, restart state, accessibility and design-system rules across all six guides
- `songbank` / `drumbank` / `slicebank` / `transitionbank` — card schemas, provenance, tempo rules, chart/engine agreement
- `mpk` — scale snapping, scale-only chord stacks, arp orderings, Mutate staying inside the held chord, knob fallback defaults
- `timing` — lookahead scheduling, exact grids, swing, filter envelopes, pattern-chain boundaries
- `studio` / `arcade` / `mission` / `drop` — project validation and isolation, exact-lane scoring, immutable best scores, guided-remix progression, scene generation and take capture, all against DOM/audio doubles (no browser layout or sound assessment)
- `home` / `practice-sessions` / `practice-path` — catalog consistency, honest checklist progress, corrupt-save isolation, quota failure, cross-tab conflicts
- `ear-exercises` / `ear-practice` — independent musical answer key, synthesis events, local day boundaries, retries, coach recommendations and weekly summary privacy
- `my-music` — opt-in takes, download safety, previews and saved project links
- `boot` — separate Playwright CI job for the entry points, cross-project resume, daily exercise, Studio recording, library, trial viewer, sampler slider and WAV. Skips locally without Playwright. Set `CHROMIUM_PATH` to select a Chromium executable.

The harness loads each guide's inline component logic against a stub runtime and a stub Web Audio API.

## Files

```text
index.html                       home, main menu, guided practice, course list
index.dc.html                    legacy bookmark redirect to Home
practice-home.css / .js          home styling and course progress summary
practice-room.js                 daily listening player and saved groove preview
ear-exercises.js                 30 original A/B scores and teaching prompts
ear-practice.js                  rotation, listening history, coaching and reports
my-music.html / .css / .js       searchable local library and previews
music-storage.js                 project stars and opt-in audio storage
practice-activity.js             seven local practice dates
vendor/                          React production files, Latin fonts and licenses
practice-sessions.js             seven-session curriculum and local progress store
practice-path.css / .js          guided-practice interface for Home and Studio
course-catalog.js                generated lesson labels and checklist sizes
groove-studio.html               drum/bass scene editor and performance workspace
beat-arcade.html                 listen-and-rebuild drum challenges
drop-lab.html                    four-pad live performance and take recording
studio/                          project schema/store, shared audio engine, app
arcade/                          game targets/scoring, remix, guided mission, app
drop/                            scene generation/imports, app
banks/song-cards.js              Song Bank cards (add cards here)
uploads/                         reference photos of the TD-3 and RD-6
banks/drum-cards.js              Drum Bank cards (add cards here)
Behringer Setup Guide.dc.html    TD-3/RD-6 course and audio engines
TR-06 Guide.dc.html              TR-06 course
DDJ-FLX4 Guide.dc.html           DDJ-FLX4 course and practice plan
MPK Mini MK4 Guide.dc.html       MPK Mini MK4 course and synth engines
Hybrid Live Set.dc.html          combined performance course
SampleCircuit Guide.dc.html      sampler course, Slice Bank, sampler engine
support.js                       shared generated runtime (see note below)
_ds/                             shared Organic design system
scripts/build-course-catalog.mjs catalog generator (npm run catalog)
scripts/build-studio-banks.mjs   studio bank generator (npm run studio:banks)
test/                            dependency-free harness and regression suites
docs/full-spec.md                the complete feature specification
docs/HARDWARE_ACCEPTANCE.md      source audit and hands-on checks
docs/PLAYER_TRIAL.md             week-long listening and return trial
docs/HANDOFF_*.md                maintainer handoff notes per feature
```

Two files are generated: after changing course steps, run `npm run catalog` and commit `course-catalog.js` (`npm test` detects drift); after changing either bank, run `npm run studio:banks` and commit `studio/banks.js`.

**`support.js` provenance:** it's generated from the external `dc-runtime` TypeScript repo. The `DCCourseLogic` block between the `__DC_COURSE_SHARED_START__`/`__END__` markers is hand-maintained in this repo and has to be re-inserted after any rebuild — a blind regeneration drops it. Preserve the local React paths and pinned hashes when rebuilding.

## Full specification

The complete feature specification — course contracts, Groove Studio and Slice Bank behaviour, Beat Arcade rules and persistence details — lives in [docs/full-spec.md](docs/full-spec.md). It's the design record for the project; this README is the front door.

Original course code is MIT-licensed (`LICENSE`); dataset, library and font attributions are in `THIRD-PARTY-NOTICES.md` and aren't re-licensed.
