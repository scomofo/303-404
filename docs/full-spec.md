# Hardware Music Guides

Six single-page interactive courses share one runtime and design system: the **TD-3 & RD-6 Guide**, the **TR-06 Guide**, **DDJ-FLX4 Guide**, **MPK Mini MK4 Guide**, **Hybrid Live Set Guide**, and the eight-week **Sample & Circuit Guide** for grooveboxes and samplers.

**Groove Studio** connects the lessons to a creative workspace: build a drum
and bass groove, make variations, perform an arrangement and keep the result.

## Beat Arcade

Open **Beat Arcade** from Home or Groove Studio for six short, original
drum-pattern challenges. Hear a reference loop, rebuild it on three rows of
16 pads, then **Check my beat**. Each exactly matching instrument earns one
star; missing and extra hits receive text and pad feedback. This checks the
programmed pattern, not performance timing or a recording of your playing.

- All six beats are open immediately. Solo the kick, snare or hi-hat, slow both
  playback modes to 75%, or reveal the reference with **Show the pattern**.
  Hints carry no penalty. No timer, daily streak or course-completion credit.
- Listen to the reference and your beat through the existing Studio synthesis
  and transport. Edit your pads while your loop plays; target playback remains
  independent. Stop, round changes, listening-setting changes and hiding the
  tab cancel playback and pending audio starts.
- Best stars persist under immutable `303-404/arcade/v1/<beat-id>/<stars>`
  award keys. Lesser attempts cannot replace a better score. Unreadable values
  remain untouched; failed saves keep stars for the current visit with a notice
  and retry through **Check my beat**. Course and guided-practice saves stay separate.
- Draft beats survive switching rounds while the page is open, but not a
  reload. Empty grids cannot be handed off. **Make this yours in Studio** saves the player's current steps as a
  separate project and opens that exact project. All four scenes contain the
  player's drums, with bass empty and muted; the initial arrangement loops B
  for four bars. Other projects remain intact. Failed saving keeps the player
  on the Arcade page with the beat available for retry.
- Pads support touch, Space/Enter, arrow keys and Home/End. Playhead changes
  do not flood screen readers, and celebrations respect reduced motion.

The first nonempty check per challenge and visit records the challenge, weakest lane, hint use and number of matches in `303-404/arcade/v1/listening`. Home suggests a related challenge at the same level. Scores stay independent. **Copy the reference on TR-06** opens the target in the hardware guide, separately from the editable paper grid.

### Remix Mode

Switch on a few pads, then choose **Remix this beat**. You can remix any
attempt; completing a challenge is optional. The player's current drum pattern
becomes **A · Your original**, with an independent copy in **B · Your remix**.
The original Arcade draft and its checked result stay intact.

- **Add a fill** puts snare and hi-hat hits on the last beat. **Make it sparse**
  removes alternate existing hats while retaining the kick and snare. **Add acid
  bass** cycles through three original C-minor phrases with rests, accents and
  slides. The bass is audible immediately in B; A remains the starting drum beat.
- Edit B with the pads, compare A/B using the existing bar-queued transport,
  and use **Undo**, **Redo**, or **Reset to your original**. Undo restores the
  entire remix scene, including bass and mix, for up to 40 changes. Applying an
  already-present fill or thinning a single remaining hat uses no undo slot.
  The controls distinguish queued requests from the version actually playing.
- Remix mode also offers **Bass only** listening. Solo and 75% listening speed
  apply to playback copies and never change the saved musical settings.
- **Keep this version** saves both A and B in a new Studio project without
  leaving the Arcade. Keep experimenting to save other versions. Repeated saves
  of unchanged music reuse its saved project; if that project was changed,
  removed or damaged in Studio, keeping it again saves a fresh copy. Existing
  projects are never replaced. A failed save keeps the remix available for retry.
- **Open remix in Studio** opens that exact version for deeper editing and
  recording. Its arrangement plays four bars of A, then four of B; C and D hold
  independent copies of A and B. Project backups use the existing v1 format.
- Return to the beat challenge or switch rounds without losing your remix
  during this visit. Unsaved remixes and undo history do not survive a reload.
  Remix actions award no stars and do not claim to judge creative quality.

No new runtime dependency or engine migration is required. Godot remains an
option for a future standalone game, but this feature reuses the app's existing
browser audio, Studio project format and course navigation. Godot's default
web sample playback does not support procedural synthesis; stream playback
supports more features with latency trade-offs. See the official
[Godot web audio documentation](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html#audio-playback).

### Guided remix: change the hats, hear the feel

Choose **Guide my remix** inside Remix Mode for a short, optional listening
experiment. Hear A, change a hi-hat pad while keeping the other sounds in place,
hear B, reflect on the difference, and **Keep mission version**. The pad hint
adapts to your original: remove a hat from a busy pattern or add an offbeat hat
to a sparse one. Any hat change qualifies; there is no prescribed answer.

- The guide shows one next action. It tracks one uninterrupted bar of each
  version through the playback events, with all instruments selected. A queued
  version or a listen button click does not count as playback.
- During the guide, a musical edit stops playback and clears the remix listen
  and reflection. Listen again after edits, Undo or Reset to compare the version
  you are actually keeping. Changing listening speed asks you to compare A and
  B again at the new speed. Free Remix retains the usual live editing behavior.
- **More space**, **More movement**, and **Still exploring** are equally valid
  reflections. The app checks the hat edit and playback, not hearing, taste,
  musical quality or physical performance. No stars or course credit are added.
- Completion appears only after the A/B project saves successfully. A failed
  save leaves the mission ready for retry. The existing Studio/Drop Lab handoff
  preserves both versions and keeps listening speed and solo settings separate.
- **Free remix** leaves the guide without changing your music. The guide and
  its reflection last for this visit, including switching beats and returning;
  kept projects survive reload. Starting the guide again starts a fresh comparison.

See `docs/HANDOFF_REMIX_MISSION.md` for validation and the short browser check.

## Drop Lab

Open **Drop Lab** from Home for a ready-to-play intro, groove, breakdown and
return. Tap the four large scene pads or keys **1–4** to perform; changes queue
on the next bar, with separate indicators for the scene you hear and the one
coming next. Mute drums or bass, sweep the bass filter, or reset the current
scene's controls. Optional prompts suggest a few live moves to try. **Make the return land** is a guided four-scene challenge: play each scene in order for one full bar. It follows playback events, counts a practice date on completion, adds no score, and uses the current scene names. Record a take afterward if you want to keep the performance; see `docs/HANDOFF_DROP_LAB_GUIDED_SET.md` for the progression contract and browser acceptance steps.

- **Build a Drop Lab set** in Arcade builds four contrasting scenes from your
  current beat or remix B. **Perform in Drop Lab** in Studio and **Load scenes**
  in Drop Lab preserve your existing four scenes exactly. Every import is an
  independent copy and retains pattern lengths and source notes.
- **Record a take** captures the live output for up to 60 seconds, including
  scene launches, mutes and filter moves. Finish early, listen back, and download
  the recording in the browser-supported format. Live playback and listen-back
  pause each other. Stop or hiding the tab finishes an active recording.
- Studio and Drop Lab each retain the two latest successful takes until page exit. Failed recordings leave both intact. Starting a third take prompts before replacing a recording without a download or library copy. Download or keep each take separately.

- **Keep scene settings** saves a separate Studio project; repeated unchanged
  saves reuse the saved copy. **Edit in Studio** opens that exact project. These
  saves retain the final scene settings and arrangement, not a replay of live
  gestures. Storage failures keep your set available for retry or audio capture.
- Tempo changes stop playback, and tempo/project changes wait until recording
  finishes. Playback and pending audio starts stop when the tab hides.

## Groove Studio

Open `groove-studio.html` from the practice home or any course. **Use in Groove
Studio** on a Song Bank or Drum Bank card starts a separate project with that
pattern at the selected tempo. The starter contains an intro, groove, breakdown and return; press
**Play arrangement** to hear the complete one-minute form at 128 BPM.

- **Capture original** stores a validated copy of one scene. A/B playback changes at a bar boundary and always leaves the editable scene in the arrangement. Optional v1 fields `original` and `lastScene` preserve the comparison and editor position.
- Edit four independent scenes, each with drum hits, bass notes, rests, accents,
  slides, mutes, track levels, cutoff, resonance and waveform.
- Combine all 31 bass patterns and 11 drum patterns. Drums retain 16/32-step
  lengths and RS/CL or CP/MA switch pairs; bass patterns retain their own cycle,
  including the shorter 8- and 10-step patterns. Source notes and the six
  unresolved accent/slide transcription flags stay visible and travel with backups.
- Loop a scene and queue another on a bar boundary, or reorder up to eight
  arrangement sections with a total of 32 bars. Both lanes share an audio clock;
  a new section resets their cycles. Tempo and arrangement edits stop playback.
- Export the actual arrangement as a stereo 44.1 kHz / 16-bit WAV, including
  1.1 seconds of release tails. Offline export and playback share the same
  synthesis engine and step events. Export renders the saved musical settings;
  use a live take to capture gestures made during a performance.
- Record the studio's live output, including scene launches, mutes and sound
  changes, through `MediaStreamAudioDestinationNode` and `MediaRecorder`.
  Takes stop after three minutes and download in the browser-supported WebM,
  Ogg or M4A format. Listen back and choose **Keep in My Music** or download the take before leaving.
- Autosave edits to separate browser-local projects, save copies, undo/redo,
  and import/export portable `.groove.json` backups. Invalid imports do not
  replace current work. Quota failures and conflicting edits in another tab
  are surfaced instead of silently overwriting data. No account or cloud sync.

The studio synthesizes its own sounds; it is an approximation of the instruments,
not a hardware-audio input or a sample player. The existing course labs remain
independent. Playback stops when the tab is hidden or the clock scheduler falls
behind. Unsupported recording or offline rendering APIs show an actionable error.

`studio/banks.js` is generated from the bank files in `banks/`, preserving their source
metadata. After changing either bank, run `npm run studio:banks` and commit the
output. The studio uses plain JavaScript and the existing design tokens, with
no added runtime dependency. See `docs/HANDOFF_GROOVE_STUDIO.md` for the project
format, audio lifecycle and remaining browser checks.

## Your practice home

The root URL (`index.html`) is the app's **Home / Main menu**. It has clear
routes into guided practice, all six courses and free play in Groove Studio.
Every guide and the studio have a **Home** link; **All courses** jumps straight
to the course list. Older `index.dc.html` bookmarks redirect to Home.

The listening panel selects one of 30 original four-bar comparisons by local civil date. Six rounds each cover rhythm, bass, accents, slides and arrangement. **All 30 challenges** lets a player switch questions at any time. The Studio transport plays two bars of A followed by two of B. Answer controls become active in the fourth bar. Each answer replays a short comparison of one bar each. A miss gets a listening cue. A correct choice reveals the explanation and **Keep A** and **Keep B**. Both scenes remain editable in a new project. The chosen version loops for four bars. Returning players can preview their linked groove or newest project and switch to the daily question.

One key per exercise under `303-404/ear/v1/` keeps up to 30 answered dates with first-answer accuracy and eventual success. A retry never overwrites the first result. Blocked writes fall back to memory with a warning. The coach prioritises an unfinished question, a delayed retry, a different example of a skill with recent misses, a fresh question and finally an older question. The skill comparison uses up to six recent first answers within 14 local dates. The separate seven-day download contains dates, practice indicators and aggregate listening results. It excludes IDs, recordings, individual answers and project content. See [the trial protocol](PLAYER_TRIAL.md).

### My Music

`my-music.html` reads projects, unfinished listening challenges, unfinished courses, guided drafts, revisits and pinned patterns from their existing stores. A project star writes a separate `303-404/music/favorite/<id>` key. The library previews four bars of a saved scene, pauses other playback and preserves the scene when opening Studio. Studio and Drop Lab each expose two temporary recording slots. **Keep in My Music** explicitly stores the selected Blob and metadata in the `takes` store of the `303-404/music` IndexedDB database. Storage failures leave the download available. A user can listen, download and remove individual recordings in the library. Audio stays separate from portable project JSON.

### Your first finished groove

Seven original, browser-first sessions connect a short practice to a musical
result. Each takes about 10–15 minutes and includes three actions, three
listening goals, an optional stretch challenge and a brief reflection:

| Session | Result |
| --- | --- |
| Find the pocket | A clear drum pulse and a deliberate hat variation |
| Give the bass room | A bass phrase with rests and an intentional accent |
| Make an answer | Two related scenes with audible contrast |
| Create some space | A breakdown that sets up the full groove |
| Shape a short set | An intro, groove, breakdown and return |
| Rehearse the return | A repeatable live scene sequence and sound change |
| Keep a finished take | A heard audio export, project backup and next idea |

Opening a brief loads the associated project and scene. An untouched next session can continue the preceding completed project. A missing or damaged reference opens a fresh starter and offers the library. Choose another project and use **Save for later** to reconnect. A bass exercise with insufficient sounding notes offers a playable copy. Switching sessions preserves the current take in the tab.

Home prioritizes unfinished drafts, then completed skills marked **Worth another pass**, then the first untouched session. Completion requires all three listening checks, a self-assessment and a successful project save. The seven-day count combines completed session dates with one date per weekday stored under `303-404/practice-day/`. Answering a listening challenge, checking a course task or nonempty beat, keeping a playable project, completing the four-scene set or recording a Studio or Drop Lab take also counts. The separate course counters measure tasks, with the 18 optional DJ scratch tasks shown apart from the 120 core tasks.

Session records use separate `303-404/practice-sessions/v1/<session-id>` keys;
course and studio saves stay independent. Optional `projectId` and `scene` fields link to the music. The optional `updatedAt` field orders
unfinished drafts; older v1 records remain readable without rewriting them.
Notes are limited to 500 characters
and rendered as text. Storage errors are visible, corrupt or incompatible records
are preserved, and stale same-session writes from another tab are rejected.
Failed saves keep the current brief open, block in-page session changes and offer
**Retry saving practice**; leaving the page also requests the browser's unsaved-change warning.
Session progress contains no audio and is not included in `.groove.json` backups.
Download project backups and audio exports separately to keep your music.

Course cards retain accurate course lengths, saved checklist counts and a
**Continue lesson** link for the most recently saved active course. The home
reads existing v1 course saves without changing them. Progress meters count
checked items in the current curriculum; the last opened lesson is shown
separately, so jumping to the last page does not imply completion. Cards refresh
when you return to the tab or another course tab saves. Missing, incompatible
or malformed saves cannot block the course links.

Home uses plain HTML and local scripts. Its course and studio links remain
usable without React, Babel or JavaScript. The individual interactive guides
retain their shared runtime. Lesson titles and checklist sizes come from
`course-catalog.js`, generated from the actual course logic. After changing
course steps, run `npm run catalog` and commit the updated catalog; `npm test`
detects drift.

## TD-3 & RD-6 Guide

The Behringer guide takes an absolute beginner from wiring and basic drum sequencing through acid-bass programming, sync, pattern chaining, performance, troubleshooting, a TD-3 Song Bank, and a Drum Bank over **ten weeks**. A progress bar covers **39 steps** and the Course map can jump to any step.

| Week | Covers |
| --- | --- |
| 1 | Connections and basic drum sequencing |
| 2 | TD-3-MO synthesis and pitch entry |
| 3 | Hardware syncing and MO features |
| 4 | Five-minute live arrangement |
| 5 | RD-6 banks, chaining and routing |
| 6 | TD-3 sound design and external clock |
| 7 | Care, troubleshooting and backups |
| 8 | Song Bank — load ready-made TD-3 patterns |
| 9 | Drum Bank — rhythm pattern sheets |
| 10 | Advanced tone shaping and live modulation |

### Song Bank

The Song Bank contains **31 cards by default** across three source types: **original practice patterns**, **written-out step tables**, and patterns **transcribed from real fan-made** TD-3/TB-303 charts. The common pattern-chart layout is a visualization and **does not claim that every pattern originated on a Roland sheet**.

The cards live in `banks/song-cards.js`, which opens with a commented template card to copy; the guide loads them as `SONG_CARDS`. Each entry can include `sourceType`, `needsAccentSlideReview`, `homeOctave`, `overdrive`, tempo/provenance fields, filter settings, note names, accents and slides. Notes use names such as `C2` and `F#3`, with **`null` for a rest**. Unknown source details remain blank or explicitly estimated rather than being invented. Six legacy chart entries remain marked with `needsAccentSlideReview: true` until their original source rows can be revalidated.

### Drum Bank

Week 9 adds a bank of found drum patterns, each rendered as a **TR-808 rhythm pattern sheet** across AC, BD, SD, LT, MT, HT, RS, CP, CB, CY, OH and CH. Cards are 16 or 32 steps and load into an independent synthesized drum engine at the card's own tempo. **11 pattern sheets ship by default**.

Three record transcriptions come from the MIT-licensed `tr808r` package: "Sexual Healing", the "Beat It" intro, and "Confusion". Seven patterns come from the public **GiantSteps** `drum-pattern-datasets` collection, including Funky Drummer, Impeach the President, When the Levee Breaks, Electro, House, Classic House and Minimal Techno. One card is the course's own Week 1 four-on-the-floor pattern.

The Drum Bank keeps provenance explicit. Outside sources that do not record accents, machine slots or tempos do not gain invented values; unknown tempos are labelled estimates. RS/CL and CP/MA are switch pairs and a card's `pair` field controls both the printed row and the voice that sounds.

Add a card in `banks/drum-cards.js` — the guide loads its cards as `DRUM_CARDS`, and the file opens with a commented template — with fields such as `{ id, title, artist?, sourceType, steps, bpm, bpmConfirmed?, patternNo?, variation?, preScale?, pair?, voicing, tag, source, rows }`. `sourceType` is `record`, `literature` or `practice`; `bpmConfirmed` distinguishes a stated tempo from an estimate; `voicing` explains whether the source was written for this machine or mapped onto it; and `pair` selects CL or MA where applicable.

## TR-06 Guide

`TR-06 Guide.dc.html` is a five-week course for the **Roland TR-06** Boutique Drumatix — the drum companion to the TD-3, in place of the analog RD-6 clone. It takes an owner from Pattern Write through the sequencer the 606 never had (velocity, sub-step, probability, Step Loop), the Inst locker, analog trigger I/O into a 303, and a USB / Mix In session.

Video titles are listed as YouTube **search** links, not upload IDs, matching the DJ-404 rule.

| Week | Covers |
| --- | --- |
| 1 | Hardware, Pattern Write, a 16-step paper grid, length to 32 and a fill |
| 2 | Accent vs velocity, sub-step / flam, probability, master probability, Step Loop |
| 3 | ACB menu (tune, decay, pan, gain), Inst variations including clap, per-voice FX sends |
| 4 | Five trigger outs and one in, accent as clock, TD-3 / TB-03 handshake |
| 5 | USB audio/MIDI, Mix In, Track mode, and why this path is not an RD-6 |

A visual **16-step paper grid** (AC, BD, SD, LT, HT, CY, OH, CH) ships with the Week 1 four-on-the-floor drill already loaded. It does not play audio; it is for copying onto the hardware. Start Over restores the default pattern.

## DDJ-FLX4 Guide

The **DJ-404 performance curriculum** in `DDJ-FLX4 Guide.dc.html` is one eight-week intensive rather than separate beginner and practice plans. Each week contains five applied sessions and ends with a recorded milestone. An optional ninth week adds scratch technique in the same five-day shape.

| Week | Covers |
| --- | --- |
| 1 | Wiring, software, cueing, controller anatomy and library preparation |
| 2 | Jog nudging, tempo ranges, pitch riding and manual beatmatching |
| 3 | Channel faders, EQ, filters, gain staging and eight-bar transitions |
| 4 | Hot cues, loops, phrase counting and loop rolls |
| 5 | Echo, reverb, filters and controlled FX-led transitions |
| 6 | Camelot guidance, harmonic listening and a five-track key journey |
| 7 | A planned 28–32 minute energy arc and critical playback notes |
| 8 | Re-recording, safe export, artwork, tracklist and self-assessment |
| 9 | Optional: scratch technique — baby scratch, stab, chirp, tear and transform |

The existing cable, jog, tempo, mixer, beatmatch, cue, loop, FX and performance-map widgets remain part of the course. New labs add a phase-meter canvas, harmonic-compatibility guidance and a short practice recorder. The browser recorder captures up to three minutes of actual browser mixer output in a MediaRecorder-supported format. Download before replacing a take or leaving. Use a verified hardware or software recording route for external audio and full sets. Check software licensing and streaming restrictions first.

### Transition Bank

The Transition Bank contains **12 technique cards**, not sample audio. Each card records `id`, `title`, `type`, optional `bpmRange`, `difficulty`, `sourceAttribution`, four instructional `steps`, and a `videoSearch`. Cards can be filtered by type and difficulty. Video references remain YouTube **search** links rather than guessed upload IDs.

The practice engine uses two original synthesized reference grooves with millisecond beat-grid offsets. EQ kill reaches -60 dB in the simulation; echo feedback decays below -60 dB within four beats; hot-cue analysis can snap to a local zero crossing; and Camelot mismatches warn without blocking playback. The FLX4 has no physical FX paddles, so lessons refer to Beat FX, Smart CFX, Smart Fader and software mappings actually available to the selected setup.

## Hybrid Live Set Guide

`Hybrid Live Set.dc.html` is a six-week follow-on course for learners who have completed both hardware guides. It combines the TD-3-MO / RD-6-BK and DDJ-FLX4 into one staged performance workflow.

| Week | Covers |
| --- | --- |
| 1 | Shared signal flow, gain staging and clocking choices |
| 2 | Layer roles and 8-bar phrase practice |
| 3 | Coordinated transitions, drops, hot cues and loops |
| 4 | A 10–12 minute full hybrid arrangement |
| 5 | Stage-readiness checklist and recovery drills |
| 6 | Genre variants — the same rig in house, techno and breaks |

Week 4 includes a dual-pane performance timeline that shows the **TD-3/RD-6 role and DDJ-FLX4 role side by side** across Intro, Hardware Groove, Breakdown, Drop and Outro. The timeline is horizontally scrollable and keyboard-focusable on narrow screens; Left/Right Arrow, Home and End select sections without requiring a pointer. Checklist state is saved in this browser and Start Over restores the guide to its initial state.

## MPK Mini MK4 Guide

`MPK Mini MK4 Guide.dc.html` is a six-week production course for the **Akai MPK Mini MK4** (Akai also calls it the MPK Mini IV). It is the only guide here covering a keyboard and pad controller rather than DJ or hardware-synth gear, and the MK4 makes no sound of its own — it sends MIDI and software makes the noise — so the course says plainly that part of learning the unit is learning MPC Beats or a DAW.

| Week | Covers |
| --- | --- |
| — | Lessons and resources, each tagged with the week it belongs to |
| 1 | USB-C setup, registration, the bundled software and a twelve-control panel map |
| 2 | Pad banks, velocity, Note Repeat and a velocity-storing 16-step grid |
| 3 | Scale Mode and Chord Mode across seven scales and twelve roots, plus a four-bar progression |
| 4 | Arpeggiator (mode, rate, range, Pattern, Freeze, Mutate), eight assignable knobs and DAW mapping |
| 5 | A 20-bar arrangement layering the drum grid, progression and arp by section |
| 6 | Four style presets, practice rhythm and choosing what to study next |

The physical controller has eight pads in banks A and B. In the browser, style previews keep a recoverable copy and Play starts the edited arrangement. Everything is synthesized in the browser — five parameterised drum voices and one subtractive synth voice shared by the keys, chords and arpeggiator — so the mechanics can be practised before any software is installed. Grid cells store a **velocity** rather than a boolean and are shaded by it, because "every hit at full" is the habit Week 2 exists to break.

Three guarantees the guide states in its own copy are enforced by tests rather than left to trust: **no key can produce an out-of-scale note**, and none snaps further than the nearest scale tone; a chord stacks **only scale tones**, with its Roman numeral read off the intervals the stack produced rather than assumed from the degree; and **Mutate never leaves the held chord**, abandoning an octave jump at the edge of the playable range rather than clamping onto a note outside the chord. The eight knobs edit a live filter, waveshaper and tempo-synced delay while the loop plays, and an unassigned knob target falls back to its own default rather than to zero, so reassigning a knob never silently mutes the instrument.

Lessons are listed by **title rather than link**, for the same reason the DDJ Practice Plan uses searches: the source names videos and channels but no authoritative IDs. The pad-practice entry names both Melodics and padlab.

## Sample & Circuit Guide

`SampleCircuit Guide.dc.html` is an eight-week, beginner-friendly curriculum for Novation Circuit Tracks / Rhythm, Elektron Model:Samples, Roland SP-404MKII, or the built-in browser sampler. The eight weeks cover signal routing, hand and grid timing, slicing, movement, four-section arrangement, resampling, performance and balance, and export. The browser goal is a four-bar WAV. Use a DAW or recorder for a longer arrangement.

### Slice Bank and browser sampler

The Slice Bank contains **15 cards**. Every bundled sound is deterministically generated in the browser and uses `sourceType: original_synthesis`; the repository does not embed or download commercial recordings. This keeps the default experience immediately playable while making its provenance exact. The browser may support WAV, AIFF or MP3 decoding. Imports are temporary by default. Opting into retention stores new files with names and markers in local IndexedDB. Individual removal restores the bundled sample. Start Over clears all retained imports.

Each card keeps `id`, `title`, `sourceType`, `originalBpm`, `bpmConfirmed`, `bitDepth`, `sampleRate`, `duration`, `slices`, `autoSliced`, `algorithm`, `sensitivity`, `waveform`, `provenance` and `license`. One-shots use `originalBpm: null` and do not claim a tempo. Auto-sliced loops record `algorithm: transient_detection` and a 0–100 sensitivity value. Slice indices are zero-based in data and map directly to one-based pad labels.

The raw Web Audio `SamplerEngine` is authored inside the guide, not in generated `support.js`. It provides `loadSample()`, transient-based `slice()`, `playSlice()`, OfflineAudioContext-backed `resample()`, and stereo PCM `exportWav()`. The internal WAV writer supports 44.1/48 kHz at 16 or 24 bit. Source synthesis uses its original events independently of slice marker edits. Pattern export and bounce render four repeats of the current 16-step bar at the selected BPM with a hard cut at the end. Pad and source exports are separate. Download temporary bounces before leaving. The 16-step Pattern Lab schedules against the audio clock; a tempo change stops and restarts transport before using the new grid.

A symbolic rhythm chart and an audio sample are not the same asset. A properly sourced chart may describe a rhythm such as the Amen pattern without bundling the original recording. Any future audio card must still document a redistribution-compatible recording license; a software or pattern-dataset license must not be reused as an audio-sample license.

## Running the guides

Serve the repository to use the practice home and courses on the same origin:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`. Keep the same hostname and port to keep
using the same browser saves. Individual `.dc.html` files can still be opened
directly, but browsers may isolate or block `file:` storage, so the home may
not see saves made in other local files.

The shipped guides use local React 18, ReactDOM and font assets. Only optional JSX extensions require Babel from the CDN. Audio starts only after a user gesture, as required by browsers.

For an optional auto-refresh development preview, run `npm ci` and `npm run dev`.
This uses the pinned Vite development dependency and requires Node 20.19+ or
22.12+. Production remains plain static files, and `npm test` still needs no
install step. `test/manual-viewport.html` embeds the actual studio at 390 px and
320 px for repeatable responsive checks; it is not a mobile-device emulator.


## Persistence contract

Every guide persists serializable learner state to versioned, namespaced
`localStorage` through the shared `DCCourseLogic` adapter in `support.js`:
each component sets `persistenceKey = '303-404/<module>/v1'` and calls
`enablePersistence()` at the end of its constructor. The keys are
`303-404/behringer/v1`, `303-404/tr06/v1`, `303-404/ddj-flx4/v1`,
`303-404/mpk-mini-mk4/v1`, `303-404/hybrid/v1` and `303-404/sample-circuit/v1`.

Stored: only `initialState()` keys outside `PERSIST_OMIT` — step, checklists,
patterns, mixer and knob settings, tempo, selections and, in Sample & Circuit,
slice edits to the bundled cards. Never stored: `dialogOpen`, playing flags,
playheads, recorder state, transient labels, the audio-unavailable notice,
audio nodes, contexts, timers, imported audio or object URLs. Saves are
debounced, skipped when the snapshot is unchanged, flushed on
`pagehide`/`visibilitychange`, and the listeners are removed on unmount. Unreadable or conflicting saves are left untouched and `step` is normalized to an integer within the
course length. Checklist hydration keeps existing tasks, watch resources and milestones, truncating each to its current length. Saved sessions can still be read when storage is
full; reading never depends on a successful probe write. Start Over resets
in-memory state via `initialState()`. Dismissing a restored-session notice does
not delete saved work. `test/regression.test.mjs` and `test/home.test.mjs`
guards the key names, the transient exclusions and the round trip.

A clean tab skips unload writes. Failed writes show an actionable warning. Opted-in sampler imports and explicitly kept Studio and Drop Lab takes use separate IndexedDB databases.

## Tests

Run:

```bash
npm test
```

There is no install step. The suite uses Node's built-in `node:test` and `node:assert` and runs on Node 20+; GitHub Actions runs it on Node 20 and 22 for pushes to `main` and pull requests.

| File | Guards |
| --- | --- |
| `test/structure.test.mjs` | Step rendering, unique ids/nav labels, Course Map behavior, restart state, accessibility and design-system rules across all six guides |
| `test/songbank.test.mjs` | Song-card notes, rests, tempo provenance, schema, chart/engine agreement, source types and audio behavior |
| `test/drumbank.test.mjs` | Drum-card row sets and lengths, provenance, source omissions, switch pairs, accent behavior, per-card tempo/length, navigation cleanup and sheet/engine agreement |
| `test/mpk.test.mjs` | Scale snapping and its nearest-tone claim, scale-only chord stacks and interval-derived numerals, arp orderings, Mutate staying inside the held chord, knob assignment and default fallback, style-preset and arrangement integrity, and every widget a step names rendering (and only those) |
| `test/slicebank.test.mjs` | Eight-week curriculum, 15-card schema and provenance, minimum slice length, tempo rules, resampling RMS, WAV format, chain continuity, pad mapping and transient metadata |
| `test/transitionbank.test.mjs` | Twelve-card transition schema and filters, phase lock, EQ kill depth, echo decay, recording WAV format and peak, hot-cue zero crossing, Camelot warnings and beat-grid offsets |
| `test/timing.test.mjs` | Lookahead scheduling, exact grids, stop cleanup, shuffle and swing, filter envelopes, Note Repeat rolls and arrangement layers, Drum/Slice Bank tempo grids, pattern-chain boundaries and DDJ phase behavior |
| `test/curriculum.test.mjs` | Eight five-day DJ-404 weeks, independent recorded milestones, search-only learning resources, widget coverage and README consistency |
| `test/hybrid.test.mjs` | Six-week hybrid structure, dual-pane scrollable timeline and keyboard controls, independent checklists, reset behavior and Course Map grouping |
| `test/tr06.test.mjs` | Five-week TR-06 structure, search-only watch links, 8×16 paper grid, default Week 1 pattern, Start Over, README week table |
| `test/regression.test.mjs` | Handoff count sync, CSP/SRI presence, noise-buffer duration, shared-runtime markers, license/attribution files |
| `test/home.test.mjs` | Course discovery and return links, generated catalog consistency, honest checklist progress, latest-session selection, existing-save round trips across all six guides, corrupt checklists, fractional steps, full storage quota and non-destructive notice dismissal |
| `test/practice-sessions.test.mjs` | Listening-goal completion, local practice dates, repeat deduplication, corrupt-save isolation, quota failure, cross-tab conflicts, recent-draft recommendations and legacy record compatibility |
| `test/practice-path.test.mjs` | Home resume, partial saves, in-page session switching, failed-save navigation guards and retries, final course links and free-play fallback against a small DOM double; does not test browser layout or audio |
| `test/studio.test.mjs` | Bank fidelity and handoff links, portable project validation and isolation, quota and cross-tab recovery, shared musical timing, slides/rests, drum switch pairs and hat choking, transport cleanup, rendered WAV data and live recording connections |
| `test/arcade.test.mjs` | Exact-lane scoring, target/draft isolation, immutable best scores, failed-save recovery, keyboard events, pending-audio cancellation, remix variations and full-scene undo, A/B comparison state, solo/export isolation and exact Studio project handoff using a DOM/audio double; does not test visual layout or browser sound |
| `test/mission.test.mjs` | Guided remix progression, hats-only edits, uninterrupted comparison bars, stale-listen invalidation, adaptive hints, ungraded reflections and save-gated completion |
| `test/drop.test.mjs` | Independent scene generation, queued/audible controls, capture limits and finalization, cancellation, listen-back cleanup, project save/import recovery and handoffs using DOM/audio doubles; no browser layout or sound assessment |
| `test/ear-exercises.test.mjs` | Independent answer key, score differences and synthesis events for every exercise |
| `test/ear-practice.test.mjs` | Local rotation, daily accuracy, coach selection, corrupt saves and week report boundaries |
| `test/my-music.test.mjs` | Opt-in take storage and rotation, quota failures, previews, unfinished questions, favourites and source warnings |
| `test/boot.test.mjs` | Playwright CI job for page startup, project recovery, listening, recording, library, trial report review and sampler export. Skipped when Playwright is absent locally. |

The test harness loads each guide's inline component logic against a stub runtime and stub Web Audio API. Timing tests wait for the data they need instead of depending on a fixed wall-clock window, and every engine started by a test is disposed during cleanup.

## Layout

```text
index.html                     home, main menu, guided practice and all six courses
index.dc.html                  legacy bookmark redirect to Home
practice-home.css / .js         home styling and read-only course progress summary
practice-room.js                A/B listening and saved scene previews
ear-exercises.js                original ear-training scores and question content
ear-practice.js                 local history, rotation, coach and week export
my-music.html / .css / .js      library search, playback and navigation
music-storage.js                opt-in recordings and project favourites
practice-sessions.js            original seven-session curriculum and local progress store
practice-path.css / .js         shared guided-practice interface for Home and Studio
course-catalog.js               generated lesson labels and checklist sizes
scripts/build-course-catalog.mjs catalog generator (npm run catalog)
groove-studio.html              connected drum/bass scene editor and performance workspace
beat-arcade.html                short listen-and-rebuild drum challenges
drop-lab.html                  four-pad live performance and take recording
drop/project.js                independent imports and generated performance scenes
drop/app.js / drop.css          scene pads, live mix controls, take replay and saving
arcade/game.js                  original targets, scoring and isolated Studio handoff data
arcade/remix.js                 original-preserving variations, undo and A/B project data
arcade/mission.js               optional guided remix and listening-state checks
arcade/app.js / arcade.css      playable pads, comparison controls and local best stars
studio/project.js              portable project schema and browser-local project store
studio/audio.js                shared playback/export synthesis and live capture
studio/app.js / studio.css      studio controls and responsive styling
studio/banks.js                 generated course pattern data (npm run studio:banks)
scripts/build-studio-banks.mjs  studio bank generator
banks/song-cards.js             Song Bank cards the Behringer guide loads (add cards here)
banks/drum-cards.js             Drum Bank voices and cards the Behringer guide loads
Behringer Setup Guide.dc.html   TD-3/RD-6 course and audio engines
TR-06 Guide.dc.html             Roland TR-06 Boutique drums course
DDJ-FLX4 Guide.dc.html          DDJ-FLX4 course and Practice Plan
MPK Mini MK4 Guide.dc.html      MPK Mini MK4 production course and its synth engines
Hybrid Live Set.dc.html         Combined hardware/controller performance course
SampleCircuit Guide.dc.html     Groovebox/sampler course, Slice Bank and sampler engine
support.js                      shared generated runtime
_ds/                            shared Organic design system
uploads/                        retained hardware reference images (not embedded; keeps guides light/offline-friendly)
test/                           dependency-free harness and regression suites
LICENSE                         MIT license for original course code
THIRD-PARTY-NOTICES.md          dataset, library and font attributions (not re-licensed)
package.json                    test script and Node engine requirement
```

The six guides keep independent component state but share the runtime and design system. Prefer the design-system tokens in `_ds/.../styles.css` over hard-coded visual values. Maintainer notes live in `docs/HANDOFF_MODULES_1_4.md`, `docs/HANDOFF_SAMPLE_CIRCUIT.md`, and `docs/HANDOFF_DJ_404.md`.

**`support.js` provenance:** the file is generated from the external `dc-runtime` TypeScript repo (rebuild with `cd dc-runtime && bun run build`; the repo's location is not recorded here, so confirm the source checkout before regenerating). The `DCCourseLogic` block between the `__DC_COURSE_SHARED_START__`/`__END__` markers is hand-maintained in this repo and must be re-inserted after any rebuild — a blind regeneration drops it. Retain local React paths and integrity values on rebuild.
