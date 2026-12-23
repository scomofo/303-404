# DJ-404 performance guide for the DDJ-FLX4

The entry point is [DDJ-FLX4 Guide.dc.html](../DDJ-FLX4%20Guide.dc.html). The guide contains **56 screens** including an overview, nine week introductions, five days per week and a final review. The first eight weeks form the core. Week 9 covers optional scratch drills.

| Week | Practice | Evidence to keep |
| --- | --- | --- |
| 1 | Wiring, software, cueing and library preparation | A private cue with a clean master |
| 2 | Tempo, phase, nudging and manual beatmatching | Two minutes of manual alignment |
| 3 | Faders, EQ, filters and gain | Three eight-bar handoffs across four tracks |
| 4 | Hot cues, loops and phrasing | A loop entry and 32-bar handoff |
| 5 | Echo, reverb and transitions | Three controlled FX transitions across four tracks |
| 6 | Harmonic listening | A five-track journey with listener feedback |
| 7 | Planning a full mix | A 28–32 minute recording and time-stamped notes |
| 8 | Re-recording and export | The final master, artwork, tracklist and self-assessment |
| 9, optional | Scratch technique | One minute of recorded practice on real equipment |

Course Map stays open to all lessons. The final review counts the eight core milestones separately from the optional scratch milestone. Shared progress shows 120 core and 18 optional checklist items, including milestone and watch checks. These are learner reports. Opening the last screen does not demonstrate proficiency.

## Recording and equipment

Check the recording path in Week 1. Use permitted local tracks, record ten seconds and listen back before preparing a long mix. [Serato's FLX4 page](https://serato.com/dj/hardware/pioneer-ddj-flx4) explains the free Lite tier and the Pro upgrade for internal recording. The [rekordbox streaming FAQ](https://rekordbox.com/en/support/faq/streaming-7/#faq-q700037) lists recording restrictions. Use a compatible DJ recording setup or an external recorder for hardware milestones.

The [FLX4 manual](https://downloads.support.alphatheta.com/manuals/dj-controllers/DDJ-FLX4/DDJ-FLX4_DRI1804A_manual.pdf) identifies the rear device port as USB 2 in the diagram and the power-supply port as 1 on p. 34. The numbers identify the connectors in that illustration. Page 36 specifies a 3.5 mm stereo headphone plug and at least 32 Ω. A ¼-inch plug needs an adapter. The controller provides Beat FX, Smart CFX and Smart Fader. Check software and mapping support before assigning effects.

### Browser takes

**Record browser mix** becomes available when the practice decks run. The guide sends its live master to `DCStudioAudio.TakeRecorder` from [studio/audio.js](../studio/audio.js). That helper uses a media-stream destination and the browser's MediaRecorder. The recording includes the browser's fader, filter, EQ and effect changes. It cannot hear the room, headphones, microphone or external controller.

- The guide requests a stop after three minutes. Stopping the decks or changing lessons also finishes a take. Returning to a deck lesson exposes the last completed take.
- The browser selects the recording format, usually WebM, Ogg or M4A. The guide provides playback and a download. A successful new recording replaces the previous one. Download before recording again, starting over or leaving the page.
- Empty takes and unsupported capture produce a message. Starting over or unmounting releases the playback URL and ignores late callbacks. No audio goes into course storage.
- The former timer-generated PCM WAV has been removed. The 44.1 kHz, 16-bit WAV instruction belongs to final delivery when required.

## Browser exercises

The guide's inline `Component` owns the Web Audio graph. [support.js](../support.js) supplies scheduling, navigation and storage. Decks use independent clocks. Deck A starts at 124 BPM and Deck B defaults to 4% faster. Sync matches tempo and phase. Nudge shifts one sixteenth without changing the tempo grid. The jog images are visual cues. Physical jog technique requires hardware.

- The phase meter displays both step positions. The Cut setting requests −60 dB at each simulated EQ band. The filter provides low-pass, centre and high-pass settings.
- Hot cues use Deck A step positions. The zero-crossing helper is tested independently of the active cue path.
- The browser's Deck A repeats span 2, 4 or 8 sixteenths. An extra hit on step 8 makes the switch from 8 to 4 audible. On desktop rekordbox, 4 BEAT/EXIT starts a four-beat loop. In 4/4, press CUE/LOOP CALL right two, three or four times for 4, 8 or 16 bars. See the FLX4 manual, pp. 54–55.
- Deck A sends a quarter-note echo at 124 BPM, about 484 ms between repeats. Feedback is 0.15. After four feedback passes the theoretical level is below −60 dB.
- Week 6 adds two pitched phrases. **Try a blind pair** matches tempos and hides both keys. **Reveal keys and guidance** shows the selected pair. The calculator recognizes exact keys, same-number A/B moves and adjacent numbers with the same letter, including 12↔1. Other moves get an advisory warning. Playback remains available.
- The 12 Transition Bank cards contain `id`, `title`, `type`, `bpmRange`, `difficulty`, `sourceAttribution`, `steps` and `videoSearch`. A null range permits any tempo. A two-number range offers guidance. Video references open YouTube searches. The cards teach techniques without distributing recordings.

## Learner state

The shared adapter stores a versioned record in `303-404/ddj-flx4/v1`. It keeps the current step, checklist entries, cable toggles, mixer settings, hot cues, loop and FX settings, performance map selection, transition filters and Camelot keys. Each lesson owns its task array and any `:watch` and `:milestone` arrays. Keep those suffixes when changing the course catalog.

Playback flags, playheads, audio nodes, takes, object URLs and timers stay outside the saved record. Saves debounce for 250 ms. Clean tabs skip writes. A conflict or failed write raises a warning. Keep the last usable record intact when handling a stale tab. Run `npm run catalog` after changing lesson titles, IDs or item counts.

## Verification

Run the focused checks from the repository root.

```sh
node --test test/curriculum.test.mjs test/transitionbank.test.mjs test/timing.test.mjs \
  test/regression.test.mjs test/structure.test.mjs test/home.test.mjs
```

These tests check lesson structure, independent milestones, card filtering, scheduler behavior, effect settings, pitched notes, blind comparison, recording lifecycle and the shared runtime. The recorder regression uses a MediaRecorder double. Use the following checks in a real browser before release.

1. Serve the root on one origin. Visit each screen, including optional Week 9, at desktop and narrow widths. Check Course Map focus and phase canvas movement.
2. Check a task, a video and a milestone. Reload, change lessons and reload again. Confirm the checks survived and the optional count remains separate.
3. In Week 3 Day 1, verify that recording is disabled before playback. Start the decks, record for a moment, lower both faders to zero and wait for tails to decay. Stop and download. The decoded audio should change from signal to silence. A second take made entirely at zero should be silent.
4. Test navigation during capture, playback and download of the last take, an unavailable recorder, and Start Over during finalization.
5. In Week 4 compare the two short repeats. In Week 5 cut the source and listen for the echo. In Week 6 compare a blind pair, reveal it and change keys while playing.
6. On a real controller verify the data port, headphone monitoring, private cue, software tier, loop lengths and external recording path. Document the controller firmware, host software version, audio device and observed outcome.

The local headless Chromium check covered all 56 screens at 320 CSS pixels. It also exercised blind reveal and downloaded WebM takes. Decoding showed signal before the fader cut, silence afterward and a silent muted take. Physical hardware, mobile device audio and other MediaRecorder formats remain unverified.
