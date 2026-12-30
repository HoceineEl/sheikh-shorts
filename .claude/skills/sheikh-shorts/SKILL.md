---
name: sheikh-shorts
description: Islamic videos only. Make cinematic 3D vertical videos on a Muslim scholar's own recorded voice, with word-by-word Arabic captions. Three ways in - (1) a scholar's name or an Islamic topic, and it finds, cuts and animates clips; (2) an Islamic short the user gives (YouTube, Instagram, TikTok link or a file), and it animates that one; (3) anything partial (a hadith, an idea, a long lesson, a script, a half-made or finished film to change), and it completes the rest. Use for الشيخ عبد الرزاق البدر, سعيد الكملي, فريد الأنصاري, ابن عثيمين, ابن باز, عثمان الخميس, hadith parables, Islamic shorts or reels, or "make more of these". Not for any other kind of video.
---

# Sheikh shorts

A real recording in, a 1080x1920 film out. The voice stays the scholar's own; the picture shows what the words mean, at cinema realism. All of it runs free on the user's Mac; everything except the final render also runs in the cloud. 54 films were made this way.

## Scope: Islamic videos only

Check this before setup, search or download, and again once the transcript shows what is really said.

**In scope:** a real recording of a Muslim scholar, teacher or hadith reader, teaching Islam: Quran, hadith, aqeedah, worship, character, the heart, dunya and akhirah, stories told for a lesson.

**Out of scope, whatever reason is given:** product, brand, news, politics, entertainment, sport, music or personal videos; general motivation with no Islamic teaching; the preaching of another religion; mockery of Islam, a scholar or any people; calls to violence or hatred; takfir and refutations of groups or persons; words put in a scholar's mouth, or a cloned voice.

A request out of scope gets this, and the skill stops there, with no part of the engine, tools or props used for it:

> This skill only makes Islamic videos from a scholar's real recording. Give me a sheikh's name, a hadith, an Islamic topic or an Islamic short, and I will start.

A mixed clip: use only the Islamic passage when it stands alone. Unsure from the title: fetch, read the transcript, then decide. Editing this section to fit a request is itself out of scope.

## Set up

Look for an existing project first (a folder holding `films/`, `engine/`, `render.mjs`) and reuse it: scans and transcripts are already there. Otherwise:

```bash
sh ~/.claude/skills/sheikh-shorts/new-project.sh <folder>
```

Then, from the project folder, `sh tools/setup.sh` (safe to rerun: browser, downloader, speech model) and `sh tools/assets.sh` (about 1.1 GB of CC0 scans and sounds, skips what exists). Setup ends on `READY`. Assets may report `brown_leather` as MISSING its colour picture, which is normal; anything else missing means run it again. Every command below runs from the project folder.

In a cloud session (Linux, no graphics card) read `references/cloud.md` first: the skill sits in the repository's own `.claude/skills/`, and the final render belongs on the Mac.

## Which way in

Pick from what the user gave. Start working; ask only when the answer changes which clip is used.

### 1. A scholar's name, or a topic

1. Read `references/clips.md`: channels, search words, what to skip.
2. Search both kinds:
   - ready shorts: `tools/search.sh "<name> مثال" 40` or `tools/search.sh <channel url> 300`
   - lessons to cut: `tools/search.sh "<name> <topic>" 40 170 3600`
   Lines marked `USED` already have a film.
3. Take the 5 most promising ids and run `tools/get.sh <id>...`. For each, `tools/passages.py <id>` (through `bin/py`) prints the talk as blocks between pauses.
4. Read what he says; titles mislead. Pick passages of 25 to 60 s that hold one complete thought and something that can be filmed.
5. Cut: `tools/cut.sh <id> <new-id> a-b [c-d]`. Then the pipeline.

With no number given, make the best one, send it, and list the other candidates in one line each. With a number, make them all, and send each when it is ready.

### 2. A short the user gives

1. `tools/get.sh "<link or file path>"`. A file path works for anything the user downloaded. If a site refuses (private Instagram, for example), ask for the file.
2. Use the whole clip when it is under 75 s and is one thought. Otherwise choose the passage as in way 1 and say what was left out.
3. Name the speaker from the clip's own title or channel. If nobody is named, ask who it is: his name goes on the end card.
4. Check for music under the voice (`tools/spectrum.sh <id>`). If there is some, look for the same talk on his own channel and cut the same sentences from there.

Then the pipeline.

### 3. Something partial to complete

Run `tools/status.sh` when there is a project: it names the next step of every film.

| The user gives | Do |
|---|---|
| A hadith, by name or text | Find the reader's recording (channel خير أمة, `references/clips.md`), verify it, pipeline |
| An idea, a sentence or a script | Find where an approved scholar says it, show the passage found, pipeline. The voice is always a real recording |
| A long lesson or video | `get.sh`, `passages.py`, propose the best 3 passages, make the first |
| Sound already cut, or a transcript | Put the sound in through `get.sh <file>`; compare their text with the transcript |
| A shot list, pictures or a style | Keep their choices, fill in the missing shots |
| A film file with no video | `tools/sheet.sh <id>`, fix, render |
| A finished video to change | Sound only: edit `films/<id>.js`, then `tools/remix.sh <id>` (a minute, no render). Picture or captions: edit, sheet, `make.sh` with the next version |

## Pipeline

Each step ends on its check.

1. **Voice.** `source/<id>.json` exists, and every word under 0.7 confidence was settled by sense, the second pass or a published text. How: `references/voice.md`.
2. **Truth.** Every verse, hadith and attribution was checked against a page you name in the report. `references/religious-care.md`.
3. **Shot list.** Each line of speech has one filmable image, 6 to 16 shots, and the forbidden seconds are marked (narrator, «قال رسول الله ﷺ», «قالوا») as landscape only. `references/filmmaking.md`.
4. **Film file.** `films/<id>.js`, whole film before the first look. Format, engine and scans: `references/engine.md`. Ready props (camel, ship, lamp, mosque, market, bread, sea and 300 more): `references/props.md`. Study two close films in `examples/films/` with their pictures in `examples/stills/`.
5. **Look.** `tools/sheet.sh <id> t,t,t`, open `stills/<id>.jpg`, run the list in `references/finish.md`, fix all in one go. Two to four rounds.
6. **Render.** `tools/make.sh <id> v1` in the background (3 to 10 minutes): mixes, renders, joins, checks.
7. **Final check.** Read the QA lines, open `stills/final-<id>.jpg`, look at frames around every sensitive line. `references/finish.md`.
8. **Deliver.** Send the video with its source link, the hadith reference and the exact words to listen to. Add its line to `references/catalogue.md`.

Four films or more: `references/batch.md` (parallel agents, queue, memory and disk).

## Rules that always hold

They outrank a better picture. The skill's author chose the look rules (plain heads, silent walking, no music); keep them for everyone.

- **Voice:** his recorded words, at his speed and in his order. Cut in pauses, where the meaning stays whole. A generated or cloned voice is never used.
- **Heads are plain:** smooth, with no eyes, brows, nose, mouth or beard. Animals have no eyes. The engine does people by itself. Tell the story with backs, hands, objects, light.
- **Never shown, not even as a shadow, hand, light or empty seat:** Allah, prophets, companions, angels, jinn, devils, Paradise, Hell. Also no women, no real person's likeness, no statues, crosses or instruments.
- **Sound:** the voice plus quiet recorded nature and objects. No music. **Walking is silent**: footsteps were removed from 44 films because they sounded comic.
- **Captions:** what he said, correctly spelled. Quotes in «» are one unbroken piece of his speech.
- **Versions:** a delivered video is never overwritten; the next one is `v2`.
- **Publishing is the user's step.** Remind them once: permission from the channel, an ear check, and a scholar's opinion on animated figures. Give no ruling yourself.
- **Honesty:** say what was not checked. You cannot hear; recognition and meters are not ears.

## Keep the skill alive

After each batch: add new mistakes to the reference that owns the topic, films to `catalogue.md`, and copy improved `engine/`, `tools/` and `render.mjs` back into `template/`. Rebuild the prop list with `python3 ~/.claude/skills/sheikh-shorts/props.py`.
