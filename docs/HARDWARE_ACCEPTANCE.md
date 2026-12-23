# Hardware and chart accuracy

## Evidence reviewed

This pass checked selected instructions against the manuals below, including the printed clock-setting instructions for both Behringer models. The controls and counts in these rows agree with the cited manuals. The final column lists checks that still need a player and the actual device. No hardware result has been recorded.

| Lesson | Manual check | Physical check still needed |
| --- | --- | --- |
| RD-6 and TD-3-MO, setup and hybrid clock | [RD-6 pp. 34–35, 52–53](https://cdn-media.empowertribe.com/c0380d2b03584de98e96f57f6c8b99b4/RD-6_QSG_WW.pdf) and [TD-3-MO pp. 38–39](https://cdn-media.empowertribe.com/0bb5115060fa46eabc939cefcac50001/QSG_BE_0718-ABX_TD-3-MO_WW.pdf). Stop playback and press FUNCTION. RD-6 uses PATTERN GROUP + WRITE/NEXT, then 1 for INT. TD-3-MO uses BACK + WRITE/NEXT, then 4 for TRIG. Both use selector 7 for 24 PPQ. The RD-6 specifications put clock on the tip and start on the ring. | Check cable type, first downbeat, start order and drift over 32 bars. Repeat after a stop. A shared pulse alone does not establish simultaneous starts. Test the DJ deck separately. |
| TD-3-MO, pattern entry | [TD-3-MO pp. 56–59](https://cdn-media.empowertribe.com/0bb5115060fa46eabc939cefcac50001/QSG_BE_0718-ABX_TD-3-MO_WW.pdf). TIME MODE uses note, tie and rest. ACCENT and SLIDE are distinct pitch programming operations. | On an expendable copy, compare a tied note with two different pitches connected by a slide. Check that the accent knob affects the marked notes. Record the pattern length and what happens on wrap. |
| TR-06, week two | [Roland TR-06 owner’s manual, both sides](https://static.roland.com/assets/media/pdf/TR-06_eng02_W.pdf). During playback hold a step and turn ACCENT for velocity or VALUE for probability. Hold MENU and press the step repeatedly for OFF, 1/2, 1/3, 1/4 and FLAM. Master probability requires individual probability. | Compare a closed hat at two velocities, then cycle its subdivisions. Compare an individually varied hat with a fixed kick over several repeats. Restore the initial settings. |
| DDJ-FLX4 and hybrid routing | [FLX4 manual pp. 34–36](https://downloads.support.alphatheta.com/manuals/dj-controllers/DDJ-FLX4/DDJ-FLX4_DRI1804A_manual.pdf). The drawing labels port 1 for power supply and port 2 for device connection. PHONES uses 3.5 mm stereo headphones rated at least 32 Ω. | Check cue isolation from master at low level with local audio. Verify a short recording on the intended software and licence. Test loss of one deck and recovery at the next phrase. |
| MPK mini IV, pads | [Akai guide p. 9, control 18](https://cdn.inmusicbrands.com/akai/mpk-mini-4/MPK%20mini%20IV%20-%20User%20Guide%20-%20v1.0.pdf). BANK A/B toggles the two hardware pad banks. The browser offers four sound kits. | Log the two sets of pad note numbers in the selected DAW preset. Confirm the destination kit receives the intended notes. |
| Sample & Circuit | [Circuit Tracks pp. 5–6](https://fael-downloads-prod.focusrite.com/customer/prod/downloads/circuit_tracks_user_guide_v3_en.pdf) lists four drum tracks. [Circuit Rhythm p. 78](https://fael-downloads-prod.focusrite.com/customer/prod/s3fs-public/downloads/Circuit%20Rhythm%20User%20Guide%20v1.0%20English%20-%20EN.pdf) describes pad 31 in Sample Rec for internal recording, indicated by RSP. | Try an exported pad on Tracks and an internal bounce into an empty Rhythm slot. Compare the loaded sound and timing against the original. Repeat on any other supported sampler using its [own route](HANDOFF_SAMPLE_CIRCUIT.md). |

### Safe bench check

Back up patterns, use empty slots, lower monitoring levels and power down before patching. Use compatible sync ports and voltage levels. The RD-6 low and high tom trigger outputs deliver positive 15 V pulses. Keep those outputs away from audio, headphone and sync connections. Check the exact model and firmware before applying a diagram.

For each trial log the commit, model, firmware, computer and software versions, cable type, clock source and rate, actions, expected result, observed result and a pass or discrepancy. Record an audio clip or a panel photo only with permission. A discrepancy needs a repeatable procedure and a check against the corresponding manual edition before changing the lesson.

## Six charts still need their original worksheets

The [Song Bank source](../banks/song-cards.js#L55-L79) records a merge of the labelled accent and slide row with the lower timing symbols. The manual explains the distinction but cannot recover the markings on a particular fan chart. The repository and its reachable Git history contain two hardware photos and no worksheet scans. A targeted search of accessible Drive files did not locate matching originals.

The table reports the **current data under review**. Counts are included to identify the exact version a reviewer is looking at. Zero means an empty array in this copy. None of these counts establishes the original marks.

| Artist and pattern | Steps | Accent marks | Slide marks |
| --- | ---: | ---: | ---: |
| Fatboy Slim · Everybody Needs a 303 | 16 | 16 | 1 |
| Josh Wink · Higher State of Consciousness | 16 | 16 | 6 |
| Josh Wink · Are You There | 10 | 10 | 4 |
| Christopher Just · I'm a Disco Dancer, part 1 | 16 | 0 | 6 |
| Christopher Just · I'm a Disco Dancer, part 2 | 16 | 0 | 0 |
| The Prodigy · Claustrophobic Sting | 8 | 7 | 3 |

To close a chart, identify its original ML-303 worksheet by title, part, length and pitch sequence. Preserve a source reference. Transcribe only the labelled accent and slide marks, separately from note, tie and rest symbols. Have a second reader check each step. Convert step 1 to index 0 only once. Change the verified entry and its review flag in `banks/song-cards.js`, update the [review list](HANDOFF_MODULES_1_4.md#pending-accentslide-source-review) and tests, then run `npm run studio:banks` and `npm test`. Check the Song Bank, My Music favourites and Studio source labels. Existing saved projects retain their own source snapshot.
