# Working in a cloud session

The skill is in the repository at `.claude/skills/sheikh-shorts/`. `sh .claude/skills/sheikh-shorts/new-project.sh work` makes the project and links the skill to `~/.claude/skills/`, where every other path in these pages points. `setup.sh` installs the Linux versions (faster-whisper in place of mlx-whisper, Chromium with software graphics).

## What the cloud can and cannot do

| Step | Cloud |
|---|---|
| Search, transcripts, cutting, checking texts, shot list, film file | Yes |
| Stills with `tools/sheet.sh` | Yes, but about 5 minutes for the first still of a short film (seconds on the Mac). Run it in the background, one sheet per film |
| Final video with `tools/make.sh` | **No.** Without a graphics card one film takes many hours. Hand it to the Mac |

Copy finished work out of `work/` before the session ends: put `films/<id>.js` and any new `engine/x/<name>.js` in `cloud-films/<id>/`, with a `source.txt` holding the clip's link and the exact `cut.sh` line. Commit and push when the user asks. Recordings and videos stay out of git.

On the Mac: pull, copy the files into the project, run `get.sh` and the `cut.sh` line, then `make.sh <id> v1`.

## Network

The cloud environment must allow these addresses (its network setting on claude.ai/code; the default list is not enough):
`youtube.com`, `*.youtube.com`, `*.googlevideo.com`, `*.ytimg.com`, `*.polyhaven.org`, `polyhaven.com`, `*.freesound.org`, `freesound.org`, `huggingface.co`, `*.hf.co`, `cdn.playwright.dev`, `*.prss.microsoft.com`, `github.com`, `*.githubusercontent.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`.

YouTube often refuses data-centre machines ("Sign in to confirm you're not a bot"). Then ask the user to attach the sound or video file and use `tools/get.sh <file>`. Never ask for their YouTube password or cookies.
