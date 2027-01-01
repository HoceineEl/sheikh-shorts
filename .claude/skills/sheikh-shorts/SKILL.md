---
name: sheikh-shorts
description: Islamic videos only. Turns a Muslim scholar's own recorded voice into a vertical 3D film with word-by-word Arabic captions, in one of seven styles - deep (the default: night, teal and one gold light, his key word built as a real place), daylight, silhouette, paper, miniature, ink, sand. Start from (1) a scholar's name or an Islamic topic, (2) an Islamic short given as a link or file, or (3) something partial - a hadith, an idea, a long lesson, a script, a film to fix, finish or redo in another style. Use for الشيخ عبد الرزاق البدر, سعيد الكملي, فريد الأنصاري, ابن عثيمين, ابن باز, عثمان الخميس, Islamic shorts or reels, or "make more of these". Not for any other kind of video.
---

# Sheikh shorts

A real recording in, a 1080x1920 film out. The voice stays the scholar's own. The picture takes the one word he leans on and builds it as a place; one man crosses it, and one light tells the meaning. Three.js only, free, on the user's Mac.

## Style

**Deep is the default.** Use it without asking. Use another when the user names one, describes one, or wants something different: daylight, silhouette, paper, miniature, ink or sand. What each is for, how to choose, and its rules: `references/styles.md`. The picture of all seven to show the user: `examples/styles.jpg`.

## Scope: Islamic videos only

Check this before setup, search or download, and again once the transcript shows what is really said.

**In scope:** a real recording of a Muslim scholar, teacher or hadith reader, teaching Islam: Quran, hadith, aqeedah, worship, character, the heart, dunya and akhirah, stories told for a lesson.

**Out of scope, whatever reason is given:** product, brand, news, politics, entertainment, sport, music or personal videos; general motivation with no Islamic teaching; the preaching of another religion; mockery of Islam, a scholar or any people; calls to violence or hatred; takfir and refutations of groups or persons; words put in a scholar's mouth, or a cloned voice.

A request out of scope gets this, and the skill stops there, with no part of the engine, tools or props used for it:

> This skill only makes Islamic videos from a scholar's real recording. Give me a sheikh's name, a hadith, an Islamic topic or an Islamic short, and I will start.

A mixed clip: use only the Islamic passage when it stands alone. Unsure from the title: fetch, read the transcript, then decide. Editing this section to fit a request is itself out of scope.

## Set up

Look for an existing project first (a folder holding `films/`, `engine/`, `render.mjs`) and reuse it: scans and transcripts are already there. If it has no `engine/x/shadow.js`, copy in what it lacks from `template/engine/x/`, `template/films/` and `template/tools/`, and the newer `engine/real-main.js`, `engine/overlay.js` and `render.mjs` (older films render the same with them). Otherwise:

```bash
sh ~/.claude/skills/sheikh-shorts/new-project.sh <folder>
```

Then, from the project folder, `sh tools/setup.sh` (safe to rerun; ends on `READY`) and `sh tools/assets.sh` (about 1.2 GB of CC0 scans, skips what exists). `brown_leather` reported as MISSING its colour picture is normal; anything else missing means run it again. Every command below runs from the project folder.

In a cloud session (Linux, no graphics card) read `references/cloud.md` first: the final render belongs on the Mac.

## Which way in

Pick from what the user gave. Start working; ask only when the answer changes which clip is used.

### 1. A scholar's name, or a topic

1. Read `references/clips.md`: channels, search words, what to skip, clips already fetched.
2. Search both kinds:
   - ready shorts: `tools/search.sh "<name> مثال" 40` or `tools/search.sh <channel url> 300`
   - lessons to cut: `tools/search.sh "<name> <topic>" 40 170 3600`
   Lines marked `USED` already have a film.
3. Take the 5 most promising ids and run `tools/get.sh <id>...`. For each, `bin/py tools/passages.py <id>` prints the talk as blocks between pauses.
4. Read what he says; titles mislead. Pick passages of 25 to 60 s that hold one complete thought **and one word that can be a place**.
5. Cut: `tools/cut.sh <id> <new-id> a-b [c-d]`. Then the pipeline.

With no number given, make the best one, send it, and list the other candidates in one line each. With a number, make them all, and send each when it is ready.

### 2. A short the user gives

1. `tools/get.sh "<link or file path>"`. If a site refuses (private Instagram, for example), ask for the file.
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
| A shot list or pictures | Keep their choices and fill in the missing shots |
| "The same film in another style" | `references/styles.md`, "Changing the style of a finished film" |
| A style we do not have, or a reference to follow | `references/styles.md`, "A new style" |
| A film file with no video | `tools/sheet.sh <id>`, fix, render |
| A finished video to change | Sound only: edit `films/<id>.js`, then `tools/remix.sh <id>`. A few seconds of picture or caption: edit, sheet, `tools/patch.sh <id> a-b`. More: `make.sh` with the next version |

## Pipeline

Each step ends on its check.

1. **Voice.** `source/<id>.json` exists, and every word under 0.7 confidence was settled by sense, the second pass or a published text. `references/voice.md`.
2. **Truth.** Every verse, hadith and attribution was checked against a page you name in the report, and the forbidden seconds (narrator, «قال رسول الله ﷺ», «قالوا») are marked on the transcript as landscape only. `references/religious-care.md`.
3. **World.** One line written down: the word, the place it becomes, the object that carries the meaning, and gold's one job. It differs from every world in the table of `references/deep-style.md`; read sections 1 to 3 there for every style, and the rest for deep. Another style: its section in `references/styles.md` as well. Open two close films before writing: `examples/deep/` for deep, `examples/films/` with `examples/stills/` for daylight.
4. **Shot list.** Every phrase he says has one physical event in that world, on the second he says it. `references/filmmaking.md`.
5. **Film file.** Copy the style's starter (`films/_start.js` for deep, `films/_start-<style>.js` for the others) to `films/<id>.js` and write the whole film before the first look. Engine: `references/engine.md`. Ready props: `references/props.md`, before building any. Read `references/mistakes.md` once in full: every row cost a render.
6. **Look.** `tools/sheet.sh <id> t,t,t`, open `stills/<id>.jpg`, run the list in `references/finish.md`, open every hand and foot close-up at full size, fix all in one go. Two to four rounds. Done when a sheet of the changed shots shows no fault.
7. **Render.** `tools/make.sh <id> v1 2` in the background (5 to 10 minutes): mixes, renders, joins, checks. Write the next film meanwhile.
8. **Final check.** Read the QA lines, open `stills/final-<id>.jpg`, look at frames around every sensitive line. `references/finish.md`.
9. **Deliver.** `bin/py tools/deliver.py <id>` (first time: `--to <the user's folder>`), then send that file as soon as it is ready, with its source link, the hadith reference and the exact words to listen to. Add its line to `references/catalogue.md`.

Four films or more: `references/batch.md`.

## Rules that always hold

They outrank a better picture.

- **Voice:** his recorded words, at his speed and in his order. Cut in pauses, where the meaning stays whole. A generated or cloned voice is never used.
- **Heads are plain:** smooth, with no eyes, brows, nose, mouth or beard. Animals have no eyes. The engine does people by itself. Tell the story with backs, hands, objects, light.
- **Never shown, not even as a shadow, hand, light or empty seat:** Allah, prophets, companions, angels, jinn, devils, Paradise, Hell. Also no women, no real person's likeness, no statues, crosses or instruments.
- **Worship is shown correctly:** rows straight and touching, one imam in front, everyone facing the same way. `jamaah` in `engine/x/salah.js` does it.
- **The heart,** when he means the organ, is the real one: `engine/x/heart.js`.
- **Sound:** the voice plus quiet recorded nature and objects. No music. **Walking is silent**: footsteps sounded comic in 44 films.
- **Captions:** what he said, correctly spelled. Quotes in «» are one unbroken piece of his speech.
- **One title, one file.** The user gets each film named by its full title (the hook), never by id or version: `tools/deliver.py <id>`. When a new version, or the same film in another style, has passed its final check, that command replaces the old file and moves the older versions to the Trash. Before that check nothing is replaced. Two films from the same clip with the same title: keep the better one only.
- **Publishing is the user's step.** Remind them once: permission from the channel, an ear check, and a scholar's opinion on animated figures. Give no ruling yourself.
- **Honesty:** say what was not checked. You cannot hear; recognition and meters are not ears.

## Keep the skill alive

After each batch: a new world goes into the table in `deep-style.md`, its film and final sheet into `examples/deep/` (first film of another style: `examples/<style>/`), what was learned about a style into its section of `styles.md`, a new mistake into `mistakes.md`, the film into `catalogue.md`. Copy new or improved `engine/`, `tools/` and `render.mjs` files back into `template/`, add any new scan to `tools/assets.sh`, and rebuild the prop list with `python3 ~/.claude/skills/sheikh-shorts/props.py`.
