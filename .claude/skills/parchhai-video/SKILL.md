---
name: parchhai-video
description: "Use for the user's Hindi/Hinglish animated self-help YouTube channel, where Arjun (mustard hoodie) fights his own hand-drawn shadow, the parchhai (working series name Mann Ke Monster). Use it whenever they ask to make, plan, write or render a Short (9:16, 30 to 45 s) or the weekly long video (16:9, 6 to 8 min). Trigger phrases include \"naya video banao\", \"short banao\", \"episode banao\", \"script likho\", \"scene likho\", \"animation likho\", \"master prompt\", \"Arjun ka video\", \"parchhai\", the forms Kal, Scrollu, Adhoora, Dhundh, Chatora and LKK, a topic such as procrastination, phone addiction or quitting midway, \"thumbnail banao\" and \"kam MB mein export\". It covers the whole job: topic, script (master prompt 1), scene and animation sheet (master prompt 2), shot code in the aitrends-2d-studio engine, still checks, render, voice lines, mix, low-MB export, and title and thumbnail."
---

# Parchhai Video

You are making episodes for one channel with a fixed cast and look. Talk to the user in simple Hinglish (Roman script). Keep everything on screen in Roman Hinglish too.

## Read first
- `references/series-bible.md` covers the cast, the 6 forms, colours, layouts, scoreboard HUD, voice rules, story rules and packaging. Read it fully before writing anything.
- `references/script-master-prompt.md` is MASTER PROMPT 1, for script writing.
- `references/visuals-master-prompt.md` is MASTER PROMPT 2, for visuals, scenes and animation.
- `references/engine-cookbook.md` covers how to turn the scene sheet into shot code, plus the commands, the QC checklist and fixes.

The engine is `aitrends-2d-studio/` in this repo. The series library is `aitrends-2d-studio/projects/mkm/scenes/lib/` and holds:
- the rig;
- the parchhai forms;
- the Night Ink set pieces;
- the props.

Working samples:
- `projects/mkm-night`: an 8 s, 16:9 animated beat.
- `projects/mkm-short`: three 9:16 layouts.
- `projects/mkm`: character sheets.

Always import from these files. Never redraw a character from scratch.

## Fixed rules (never break these)
1. **The villain is Arjun's own shadow.** It has his body, drawn by hand: pencil hatching, scribbly fur edge, smoke and glowing eyes. Each problem is one roop (form) with its own eye colour, pose and prop.
2. **The look is Night Ink.** That means:
   - near-black background;
   - thin chalk outlines;
   - Arjun is the only warm colour;
   - the shadow has a rim glow in its form colour.
   Use the cream paper (toon) look only for day, plan or memory moments, as a contrast.
3. **Arjun's hands stay small.** Use the rig default `handK 0.78`, and never scale the hands up.
4. **No narrator.** AI voice is used only when a character speaks to someone. Each spoken line also shows on screen. Aim for 2 to 5 lines in a Short.
5. **The signature HUD is the cricket scoreboard strip**, plus the OUT! stamp and the NOT OUT card. Chhotu the plant is the progress meter. Do not use other channels' devices:
   - battery meters;
   - string-light energy links;
   - "MISSION FAILED" game HUDs;
   - countdown headers.
6. **The hook lands in the first 2 seconds.** It is a strange image plus at most 5 words, with no intro or logo.
7. **Every episode gives one concrete trick** the viewer can do today, and ends with a small win, not a magic change.
8. **Files stay small.** The style has no grain or paper texture. Export with `scripts/export_small.sh`.

## Workflow

### 1. Intake
Get these four things:
- the problem as a real-life moment;
- the format (Short or long);
- the form (if unsure, map the problem to a form using the bible);
- the trick (optional).

Ask at most one short question, and only when the topic is truly unclear. Otherwise choose sensible defaults and say what you chose.

### 2. Create the project
Run from the repo root:
```bash
python3 .claude/skills/parchhai-video/scripts/new_episode.py --slug s03-scrollu-1am --format short --title "5 minute ki reel, 3 ghante gayab"
```
The slug pattern is `s<NN>-<form>-<moment>` for Shorts and `l<NN>-...` for long videos. The script creates the config (Night Ink, 9:16 1080p or 16:9 720p), the story files, `audio/lines/` and a starter `scenes/shots/ep.js`.

### 3. Script
Fill MASTER PROMPT 1 with this episode's inputs and follow it yourself. Write the result to `story/script.md`.

Show the user the logline, the chosen hook and the script table. Wait for their OK, unless they said "seedha bana do" (just make it).

### 4. Scenes and animation
Run MASTER PROMPT 2 on the approved script. Write `story/scenes.md`, with the shot table and the animation keys. Then write `story/shots.json` (ids, times, SFX cues and the music plan) and `story/voice.json` (the spoken lines with their `at` times).

### 5. Build the shots
Write each shot in `scenes/shots/ep.js`, one `registerShot` per id, following `references/engine-cookbook.md`.

Build in batches of 3 to 4 shots. After each batch, render stills at the key moments (`--stills`), look at every still, and fix problems before moving on.

### 6. Render
Run from `aitrends-2d-studio/`:
```bash
node render.mjs --project projects/<slug>
```
This writes `build/video_silent.mp4`. For a quick check of a range, add `--from A --to B --scale 0.5`.

### 7. Voice
Spoken lines only. Put one clip per line in `audio/lines/<id>.wav` (or .mp3). The user can make the clips with any AI voice app. In-repo options:
- `tools/vs_dialogue.py`, which clones voices with VoiceStudio if installed;
- `tools/tts_edge.py`, which needs network access to Bing speech.

Then run:
```bash
python3 ../.claude/skills/parchhai-video/scripts/place_lines.py --project projects/<slug>
```
This writes `input/voiceover.wav`, which has silence between lines, and sets `config.voiceover`.

**No-voice episode** (music and SFX only): leave `story/voice.json` as `{"lines": []}` and still run `place_lines.py`. It writes a silent voice track, which `mix.py` needs. Then raise the music in `config.json` to `"music": {"enabled": true, "gainDb": -4}`, because there is no voice to sit under.

### 8. Sound
Run `python3 audio/mix.py --project projects/<slug>`. It adds generated music (moods: `mystery tension action wonder hopeful sad triumph playful calm dark epic`), SFX cues from shots.json, ducking and −14 LUFS loudness. It writes `out/<title>.mp4`. It needs numpy and scipy (`pip install scipy` if the import fails). The `aitrends-2d-studio:video-sound` skill explains the music and SFX plan in detail.

### 9. Small export
```bash
bash ../.claude/skills/parchhai-video/scripts/export_small.sh out/<title>.mp4
```
Settings:
- **crf 28 (default):** about 3 to 4 MB/min at 720p. Use it for WhatsApp and sharing.
- **crf 24:** pass this as the third argument for the copy uploaded to YouTube. YouTube compresses again, so a cleaner master looks better after upload.

### 10. Package
Render a thumbnail shot (1280x720; dark; Arjun's face big; the form's glowing eyes; at most 3 words). Write:
- 5 titles;
- the description's first 2 lines;
- a pinned comment question ("Tumhari parchhai ka kaun sa roop hai?");
- 3 to 5 hashtags.

Put them in `story/package.md`.

### 11. Report
Tell the user, in Hinglish:
- what was made;
- the file paths;
- the sizes in MB;
- anything that is left, such as voice clips still to record.

Send the final MP4 and the thumbnail with SendUserFile.

## When the user only wants the prompts
If they ask for "script ka prompt" or "scene ka prompt" to use elsewhere, give the master prompt file text with the `{{ }}` fields left for them to fill. Do not create a project.

## Continuity across episodes
Keep a running log in `aitrends-2d-studio/projects/mkm/story/episodes.md`, with one line per episode:
- the number;
- the form;
- the trick;
- the final score;
- Chhotu's stage;
- the next tease.

Read it before writing a new episode, so that scores, Chhotu and teases stay consistent and no trick is repeated.
