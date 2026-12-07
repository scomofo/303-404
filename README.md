# 303-404 — Hardware Music Guides

Six single-page interactive courses share one runtime and design system:
the **TD-3 & RD-6 Guide**, the **TR-06 Guide**, the **DDJ-FLX4 Guide**, the
**MPK Mini MK4 Guide**, the **Hybrid Live Set Guide**, and the eight-week
**Sample & Circuit Guide** for grooveboxes and samplers.

**Groove Studio** connects the lessons to a creative workspace: build a drum
and bass groove, make variations, perform an arrangement and keep the
result. **Beat Arcade** adds six short drum-pattern challenges — hear a
reference loop, rebuild it on the pads, and check your beat.

## Run it

The guides are static pages. Serve the repo root with any static file
server and open `index.html`:

```sh
npx serve .
```

## Tests

```sh
npm test
```

## Full specification

The complete feature specification — course contracts, Groove Studio and
Slice Bank behaviour, Beat Arcade rules and persistence details — lives in
[docs/full-spec.md](docs/full-spec.md). It is the design record for the
project; this README is only the front door.
