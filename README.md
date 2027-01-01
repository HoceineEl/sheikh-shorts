# sheikh-shorts

A Claude Code skill that turns a Muslim scholar's real recording into a cinematic 3D vertical video, with word-by-word Arabic captions.

The default look is the deep style: night, cold teal light, a single gold light, and the scholar's key word built as a real place. Six more can be asked for: daylight, silhouette, paper, miniature, ink and sand.

![The seven styles side by side: deep, daylight, silhouette, paper, miniature, ink, sand](.claude/skills/sheikh-shorts/examples/styles.jpg)

**It is for Islamic videos only**: lessons, reminders and hadith parables. It is written to decline anything else.

## Three ways to use it

| You give | It does |
|---|---|
| A sheikh's name or a topic | Finds clips, cuts the best passage, makes the film |
| An Islamic short (link or file) | Keeps the voice, adds captions and the film |
| A hadith, an idea, a long lesson or a half-made film | Completes the rest |

```
/sheikh-shorts عبد الرزاق البدر, one video about الصبر
```

## Install

```bash
git clone https://github.com/HoceineEl/sheikh-shorts.git
ln -s "$PWD/sheikh-shorts/.claude/skills/sheikh-shorts" ~/.claude/skills/sheikh-shorts
```

Needs Node, Python and ffmpeg, and about 3 GB of disk for scans and the speech model. Built and tested on an Apple silicon Mac. In a cloud session everything works except the final render, which needs a graphics card; YouTube may also refuse the download there, so attach the file.

## What it never does

- Generate or clone a voice, or put words in a scholar's mouth.
- Show Allah, prophets, companions, angels, or any face.
- Add music.

## Before you publish a video

- Listen to it: captions come from speech recognition.
- Check every verse and hadith yourself.
- Get permission from the channel that owns the recording.
- Ask a scholar you trust about animated figures.

## Terms

The code and texts are shared for making Islamic videos. No open-source licence is given; all other rights are reserved. Third-party files keep their own licences: see [CREDITS.md](CREDITS.md).
