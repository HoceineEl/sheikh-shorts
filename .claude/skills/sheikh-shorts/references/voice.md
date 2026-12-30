# Voice, captions and sound

## Transcript

`tools/get.sh` writes `source/<id>.wav` (48 kHz) and `source/<id>.json`: `{words: [[word, start, end, confidence]], second: "another pass"}`. Printed words marked `?` are under 0.55.

- **Settle every word under 0.7**: compare both passes, the sense, his usual phrasing, and the published text where one exists.
- Ibn Baz: read the fatwa on binbaz.org.sa. Recognition heard «كثرة» as «كذلك», and dropped «ظنه» four times in one film.
- The reader in the hadith lessons addresses radio listeners: «أيها الإخوة المستمعون الكرام», misheard as «المسلمون».
- Names: spell them from the clip's title.
- Verses and hadiths: the verified text decides the spelling; if his wording differs from the book, caption what he says and tell the user.
- A word nobody can make out: leave it uncaptioned and list it with its second. A guess is labelled a guess.
- An invented line such as «ترجمة نانسي قنقر» over silence is the recogniser's own noise.
- Transcriber busy or empty: `bin/yt --write-auto-subs --sub-langs ar-orig --sub-format json3 --skip-download <id>` gives word times within about 0.2 s. Good for planning; compare again later.

## Cutting

`tools/cut.sh <id> <new-id> a-b [c-d]...` joins whole passages in their original order and transcribes the result.

- Cut inside measured pauses: `ffmpeg -i source/<id>.wav -af silencedetect=n=-30dB:d=0.25 -f null -`, or read `passages.py`.
- Keep an "either" with its "or", a question with its answer, a condition with its result.
- **One narration at a time.** `tawba` was held back because «قال رسول الله ﷺ» came from one narration and the text from another.
- Read the new transcript against the old: a word can vanish at a join («الفرح» did).
- Joining many pieces (16 in `rizq`) needs an ear check; say so.
- Times after a cut are the source times minus what was removed.

## Captions

`'كلمة@12.3 كلمة@12.8'`: each word with its start second in source time. `_` joins words shown together (`الله_ﷺ`). 2 to 6 words a line, a new line where he pauses. Diacritics only where the meaning needs them; end punctuation is fine.

- **Hook:** 2 to 5 words, his own or a plain question he answers.
- **End card:** one short phrase of his in «», then the name; for hadith, the source, then «من دروس الشيخ عبد الرزاق البدر» small. `ref` is never drawn on screen, so the source goes in `end`.
- Names on cards: الشيخ عبد الرزاق البدر، الشيخ سعيد الكملي، الشيخ فريد الأنصاري رحمه الله، الشيخ ابن عثيمين رحمه الله، الشيخ ابن باز رحمه الله، الشيخ عثمان الخميس.
- For wording you write yourself (hooks), use the `fasih` skill if it is installed.

## Voice cleaning: `af`

| Recording | `af` |
|---|---|
| Normal | `highpass=f=80,afftdn=nr=6:nf=-45` |
| Hiss | raise `nr` to 8 |
| Peaky or old radio (quiet although the peak is near -4.8 dB) | add `,acompressor=threshold=-28dB:ratio=4:attack=5:release=120:makeup=4` |

`mix.py` adds that compressor by itself when the first mix lands under -16.4 LUFS. Target -15, accepted -16.5 to -13, true peak under -1 dB.

## Effects: `sfx: [[time, name, dB, holdSeconds?]]`

- Recorded CC0 sounds in `sfx/`; more with `python3 tools/sounds.py <name> "<query>" <min s> <max s>`. Check the title of what came back: plain ambience queries return music and bells.
- Ambience held under a scene -36 to -32 dB; an effect on its event -28 to -20.
- One ambience and two or three effects a scene are enough. Room tone under indoor scenes avoids dead silence.
- Water, fire, rain, wind, birds, cloth, page, door, coins and a clock all worked. `pop`, `plop`, `swish` and `snap` are synthetic, left from the cartoon films: use recordings.
- Walking figures are silent. `mix.py` drops `steps`, `gravel` and `sand` if a film names them.
- Changed only the sound of a finished film? `tools/remix.sh <id>`.
