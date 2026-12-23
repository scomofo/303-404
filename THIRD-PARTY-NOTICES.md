# Third-party notices

This repository's original course code, templates, engines, and tests are
MIT-licensed (see `LICENSE`). The following third-party sources informed
bank data or are loaded at runtime. They are **not** re-licensed by this
project.

## Drum Bank pattern sources (symbolic charts only — no audio redistributed)

* `coolbutuseless/tr808r` — MIT License, Copyright (c) 2022
  mikefc@coolbutuseless.com. Used for three transcribed TR-808 rhythm
  pattern sheets ("Sexual Healing", the "Beat It" intro, "Confusion").
  Only the symbolic step grid was transcribed; no package audio or code
  is vendored. See `test/drumbank.test.mjs` provenance guards.

* `GiantSteps/drum-pattern-datasets` — no LICENSE file ships upstream
  (2-line README only, accessed September 2026). Seven patterns
  (including Funky Drummer, Impeach the President, When the Levee Breaks,
  Electro, House, Classic House, Minimal Techno) are used as transcribed
  symbolic charts with explicit `sourceType`, `voicing`, and citation on
  each `DRUM_CARDS` entry. Unknown tempos stay estimates
  (`bpmConfirmed` absent/false). Do not treat this dataset license as
  permission for any audio recording.

Rule (enforced by README + tests): a software or pattern-dataset license
must never be reused as an audio-sample license. Any future audio card
needs its own redistribution-compatible recording license.

## Runtime libraries and fonts

* React and ReactDOM 18.3.1, MIT. The production UMD files in `vendor/`
  are the unmodified npm releases with their respective license texts.
  Their integrity hashes are pinned in `support.js`.
* The Latin WOFF2 files in `vendor/fonts/` come from Fontsource packages
  `@fontsource/chakra-petch`, `@fontsource/ibm-plex-sans`,
  `@fontsource/share-tech-mono` and `@fontsource/vt323` at 5.3.1,
  and `@fontsource/ibm-plex-mono` at 5.3.2. Each family includes its
  copyright notice and SIL Open Font License.
* The runtime supports optional JSX components through Babel Standalone
  7.29.0 on unpkg.com (MIT). The six courses use plain JavaScript.

`support.js` is generated from `dc-runtime` with local React paths and
the hand-maintained `__DC_COURSE_SHARED_*` block.
