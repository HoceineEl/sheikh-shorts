# Checks before and after the render

## Every sheet

Give `tools/sheet.sh` one time per shot, plus the moment just before each event. Open the picture and go through all of it:

- [ ] No face, no eye, no blank head filling the frame or staring at the lens.
- [ ] Forbidden seconds show landscape only, from 0.3 s before the line (`religious-care.md`).
- [ ] The subject is above the caption and clear of the hook.
- [ ] Every hand and foot opened at full size: left and right not swapped, thumb on the correct side, no finger through an object or another finger.
- [ ] Feet on the ground, hands not inside bodies, nothing cutting through anything, no torn sleeve.
- [ ] One world: every shot belongs to the same place, and the accent colour means the same thing in all of them.
- [ ] The style is named from any one still, and he stands out from what is behind him at phone size. Deep: about 70% black, yet readable.
- [ ] No hook or caption over something of its own brightness (sun, moon, white sky, white robe).
- [ ] Every phrase has its own event, understood without the caption. Two neighbours do not look alike.
- [ ] Nothing from `mistakes.md`.
- [ ] Caption words, spelling and times agree with the transcript, and none is missing.
- [ ] End card readable, quote unbroken, name and source right.

Fix everything in one go, then look again only at the shots you changed. **A shot edited after its last still is unchecked**: a torn sleeve got into a film marked finished that way.

Good enough goes out: fix broken rules and visible faults, leave taste alone.

## After the render

`make.sh` prints `OK` or `BAD`, the length, loudness and peak, then two lists.

1. **`BAD loudness`:** the voice is peaky. `voice.md`, then `tools/remix.sh <id>`.
2. **`timing`:** a caption far from the heard word. Many words sharing one time means the recogniser lost its place under water or wind: check pauses with `silencedetect` before moving captions.
3. **`words to check by reading`:** spelling variants (الصراط/السراط) are noise. A different word is either your mistake or an unsure one: correct it or list it for the user's ear.
4. Open `stills/final-<id>.jpg` (24 frames). Then take frames from the **finished file** half a second around each sensitive line: `ffmpeg -ss <t> -i videos/<id>-v1.mp4 -frames:v 1 stills/check.jpg`. Previews miss cuts that come a few frames late; five films were re-made for this.

**A second pair of eyes, for a batch or a first film in a style:** give a fresh agent only the final sheet, the transcript with times, `religious-care.md` and this page, without your reasons or history, and ask what is wrong. Fix what it finds that you can see too.

A fault means a fix, a new version, and the same checks. A few seconds only: `tools/patch.sh <id> a-b`.

## Delivering

Run `tools/deliver.py <id>` and send the titled file, then say: speaker, source link, length, hadith reference and what page confirmed it, the exact words to listen to with their seconds, and anything cut from his talk. For the Desktop, `cp -c` copies cost no disk space.

## When something breaks

| Sign | Cause and fix |
|---|---|
| `window.seek is not a function` | The page reloaded, usually memory. Render again with 1 worker |
| A sheet stops on a 30 s screenshot timeout | Heavy load. Run it again |
| `bin/py: No such file` or speech tools missing | The shared environment was deleted. `sh tools/setup.sh` |
| Browser missing | `setup.sh` again; the renderer falls back to Google Chrome |
| Disk shrinking by gigabytes | An idle `transcribe.py --serve` (about 10 GB of swap). Stop it when the transcripts exist |
| `ENOTFOUND` | The network dropped a name. Run it again in a minute |
| A film shows an old sound setting | `out/<id>.json` is stale: `node render.mjs meta <id>` |
| Killing a waiting job leaves it running | Kill the `lock.sh` process itself, by its id |
