# Four films or more

1. **Settle the worlds first.** Write the style and one-line world of every film yourself and check that no two worlds are alike. Deep unless the user wants variety; then at most three styles in a batch. Finish and send one film before starting the rest.
2. **Choose, fetch, cut and transcribe everything before launching.** One transcriber for all: `bin/py tools/transcribe.py --serve` in the background; `tools/transcribe.py <id>` then only waits for it. Stop it when the last transcript exists.
3. **Mark the forbidden seconds yourself** and put them in each brief. "Companions speaking inside a hadith" is the rule agents miss most.
4. **Brief each agent** with: the project path, `GUIDE.md`, its own film ids with one line on each, its own `engine/x/<name>.js`, and this:
   - write only your films and your prop file;
   - read `deep-style.md`, the style's section in `styles.md`, `mistakes.md` and two example films first, and `props.md` before building a prop;
   - look through `tools/sheet.sh` only, with a 600000 ms timeout, and write the next film while it waits;
   - mark a finished film with `touch out/ready/<id>`; never render, transcribe, publish or commit;
   - report per film: source, seconds, hook, reference and the page checked, words to hear, weakest shot, and every edit made after its last still.
5. **New agents run on Sonnet at medium effort** (it was enough, and cheaper). A running agent is never stopped or switched: message it instead.
6. **Six agents are enough.** On a 24 GB Mac pictures are the bottleneck: one sheet at a time, two renders at most. `lock.sh` keeps the line and pauses when under 2.5 GB of disk is left.
7. **Render with `tools/queue.sh`** in the background: oldest mark first (`touch -t 202001010000 out/ready/<id>` jumps the line), one worker, results in `out/queue.log`, details in `out/log-<id>.txt`.
8. **Review each finished film yourself** (`finish.md`) before sending. Agents judge stills and most of them edit after the last one.
9. **Send films as they finish**, the first one early, so the user can redirect.
10. At the end: `touch out/ready/STOP`, then remove it; delete scratch files you made; keep sources, scans and `videos/`.

A film took an agent roughly half an hour to write, a render 2 to 10 minutes. Swap eats disk, so watch both.
