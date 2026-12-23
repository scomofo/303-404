# Sample & Circuit Guide handoff

The course spans eight weeks, with an overview, eight week introductions, 40 daily exercises and a final review. The browser assignment is a four-bar stereo pattern. The optional longer performance needs an external recorder, a DAW or suitable hardware. The guide does not listen to the learner’s instrument. Checks are self-reported.

## Routes and sources

Use the practice route selector in a lesson to see device notes. Check the manual again when changing a procedure or switching firmware.

| Route | Procedure and source |
| --- | --- |
| Browser | Choose a sound, tap a pad to select its row, program a bar and export the pattern. Every exercise can be attempted with the generated sounds. |
| Circuit Tracks | Export individual pad WAVs, load hits through Components, sequence on the four drum tracks and record the stereo output externally. See [Circuit Tracks manual, p. 6](https://fael-downloads-prod.focusrite.com/customer/prod/downloads/circuit_tracks_user_guide_v3_en.pdf). |
| Circuit Rhythm | Use equal divisions or record live slice points. Pad 31 in Sample Rec selects internal resampling. On firmware 2.0, choose an empty slot and use pad 17 for fixed length. Select 64 steps for four bars at sixteenths. See [manual, pp. 33–35 and 78](https://fael-downloads-prod.focusrite.com/customer/prod/s3fs-public/downloads/Circuit%20Rhythm%20User%20Guide%20v1.0%20English%20-%20EN.pdf) and [firmware addendum, pp. 4–5](https://fael-downloads-prod.focusrite.com/customer/prod/downloads/circuit_rhythm_2.0_firmware_update_addendum_v1_english_en.pdf). |
| Model:Samples | Use Elektron Transfer for 48 kHz, 16-bit mono samples. Record the output externally. Keep a written cue sheet because chains disappear after a bank or pattern change or power-off. See [OS 1.13 manual, §§8.13, 9.2 and 12.6.1](https://www.elektron.se/media/2024/10/Model-Samples-User-Manual_ENG_OS1.13_241030.pdf). |
| SP-404MKII | Try chopping live or automatically and converting a pattern or chain to a sample. Internal audio is 16-bit linear at 48 kHz. See [Roland’s sampling overview and specifications](https://www.roland.com/global/products/sp-404mk2/). |

## Source, transport and WAVs

The inline SamplerEngine in `SampleCircuit Guide.dc.html` uses Web Audio. It generates all 15 default sounds locally from repository-original synthesis. Never treat a chart, software license or free download as permission to redistribute an audio recording. Imported audio is user-provided and its rights are unverified.

Source events stay independent of editable markers. The cached waveform uses the same generated left-channel PCM as the player. After auto-slicing, a manual adjustment or a reload, the source WAV should have identical bytes. Original sections are authored equal regions. Auto-slice uses window peaks and a rise threshold, with equal slices as a labelled fallback. Every slice must be contiguous, inside its buffer and at least 5 ms long. Two pages of eight pads map to sixteen grid rows. Unavailable rows stay silent while their edits remain intact for other sounds.

The grid follows the selected sound. It schedules sixteenths at 60 / BPM / 4 and restarts on tempo change. Both live play and four-bar rendering use `forEachHit`. The one-bar grid repeats four times in the pattern export. Rendering reduces peaks if necessary and fades the final millisecond, trimming tails at the end. It excludes live pad taps and control moves.

| Action | Result |
| --- | --- |
| Export selected sample | Full source PCM WAV, mono or stereo at the browser buffer rate. Original cards specify 16- or 24-bit output. Imported sources use 16-bit output. |
| Export pad WAV | Only the selected slice, 16-bit PCM at the source buffer rate. |
| Export pattern WAV | Current programmed groove, stereo 16-bit PCM at the source buffer rate. Four bars at 100 BPM last 9.6 seconds. |
| Bounce pattern to new pad | Independent four-bar render for playback and download. |
| Print tone to pad | A copy of the full source, processed with soft saturation and a 12 kHz low-pass filter in an OfflineAudioContext. A dry copy is labelled when offline rendering is unavailable. |

Each of the four temporary bounce pads holds its own audio. Download a pad to keep it before leaving or removing it. Import its WAV to slice it again.

## Storage

The shared localStorage adapter keeps the lesson, checks, device selection, grid, tempo, source slot and generated sound markers under `303-404/sample-circuit/v1`. Legacy eight-row grids get eight additional empty rows. Marker locations on older rounded loops are adjusted proportionally. Undo clear, bounces, audio nodes, playback indicators and the retention checkbox are temporary.

File import uses the browser’s audio decoder. Try PCM WAV when a browser rejects an MP3 or AIFF. By default, imports are temporary. Checking **Keep new imports in this browser** stores the bytes, name and markers in IndexedDB under `303-404/sample-circuit-imports`. Previously saved files are restored if they can be decoded. Imports skip occupied slots. With storage unavailable, successfully decoded files remain playable temporarily. Removing one import restores its generated card and removes its temporary bounces. Start Over clears the entire import store and resets the course.

## Verification

Run `node --test test/slicebank.test.mjs` and the complete `npm test` command. The Node harness exercises scheduling, generated PCM, WAV headers and event positions, marker persistence, storage choices and reset. It uses doubles for audio and storage. Repeat these checks in a browser before release.

1. Program pad 1 on step 1 and pad 2 on step 6 at 100 BPM. Download the four-bar pattern and its bounce. Compare duration, bytes and onsets. Check a changed grid produces different audio.
2. Export Pocket Funk Break, auto-slice, reload and export the selected sample again. Compare the two original WAVs. Move a marker by touch and keyboard, then verify it survives reload.
3. Create sixteen equal slices, select pad 16 and edit its row. Switch to a one-shot. Verify absent rows are silent and Enter followed by an arrow on its waveform does nothing.
4. Import a temporary file and reload. Opt in to retention, import a file, edit markers and reload. Remove it, reload again, and verify its original card returns. Test quota failure and Start Over separately.
5. Check narrow screens, headphones at a safe listening level, transport stop and navigation. Validate hardware instructions on the named firmware before claiming physical acceptance.
