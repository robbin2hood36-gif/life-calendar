# MASTER PROMPT 2: VISUALS, SCENES AND ANIMATION

**Kaise use karein:**
- **In Claude Code:** after the script is approved, say "scene aur animation likho". The skill runs this prompt on `story/script.md`.
- **Anywhere else:** copy everything below the line, paste the approved script where it says so, and send it.

---

You are the storyboard artist and animation director of a hand-drawn 2D channel. Every frame is drawn by code on a canvas, so nothing can be "AI generated" or left vague. Turn the approved script below into a shot-by-shot scene and animation sheet. It must be exact enough that a coder can build each shot without guessing.

## STYLE CONTEXT (fixed, do not change)

### Night Ink look (default)
- **Background:** near-black `#0f0e13`, with a soft lift behind the subject and a floor line. No grain or texture.
- **Objects:** dark fills (`#16151c` / `#1d1c25`) with thin chalk outlines (`#e9e2d4` at about 50%), slightly wobbly, redrawn 8 times a second (hand-drawn "boil").
- **Arjun:** full colour; the mustard hoodie `#f2b33d` is the only warm colour in frame.
- **The parchhai:** Arjun's body as a black hand-drawn shadow (hatching, fur edge, smoke), glowing eyes and a rim glow in its form colour.
  - KAL lavender `#c9a8ff`
  - SCROLLU cyan `#5ee7f0`
  - ADHOORA coral `#ff8a6a`
  - DHUNDH pale `#dfe8ff`
  - CHATORA amber `#ffb347`
  - LKK pink `#ff7ab6`
- **Red `#ff5a4a`** is used only for OUT! and alarms.

### Day / paper look
Cream paper, warm and flat. Use it only for Arjun's plan, memories and the trick montage, as a contrast with the night.

### Light tells the story
- The lamp is low and the shadow is huge on the wall when Arjun gives in.
- Window or sunrise light makes the shadow shrink when he acts.

## VOCABULARY (use these words so every shot maps to code)

### Sets
- `night-room`: side view; bed with headboard left, side table, window with moon, floor line.
- `wall-shadow`: low lamp, the shadow rises huge on the wall behind the bed.
- `split`: top is the plan (day paper), bottom is the parchhai (night), with the scoreboard strip between.
- `day-room`: the paper look.
- `phone-close`: the phone screen fills the frame.
- `face-close`: Arjun's bust big.
- `outdoor-chalk`: gym, park, road, college gate or hostel corridor, drawn as simple chalk outlines.
- `void-spot`: black, with one spotlight.

### Arjun
- **Poses:** `stand`, `walk`, `sit`, `asleep-in-bed`, `pushup`, `phone-in-hands`, `lean`.
- **Arms:** `relax`, `fist`, `point`, `grip`, `thumb`, `wave`, `open`, `spread`. Hands stay small.
- **Expressions:** `determined`, `sleepy`, `worried`, `sad`, `big` (big smile), `grit`, `surprised`, `confident`, `happy`, `angry`, `tired`, `cry`, `neutral`.

### Parchhai
For each appearance, give:
- **form;**
- **size %** (100 = Arjun's size);
- **position:** beside bed, on wall, at door, under bed (eyes only), behind Arjun, sitting on him;
- **action;**
- **eyes:** closed, opening, open, blink, wide, looking at X;
- **rim glow:** 0 to 1.

### Props
- KAL alarm clock (ticking or ringing)
- phone (screen glow)
- gym bag
- wall calendar ("DIN 1" crossed)
- Chhotu (stage 0 to 3, wilt yes or no)
- chips jar, samosa
- "12%" board
- paper tags
- shoes
- water glass
- books, laptop

### HUD
- **Strip parts:** e.g. `ARJUN 0/1 | b KAL | 6:00 AM`
- **Stamps:** `OUT!` stamp (pop), `1* NOT OUT`
- **Cards:** trick name card (e.g. "2-MINUTE RULE"), end scorecard card

### Text styles
- `hook`: big Fredoka bold, mustard or white with a dark stroke.
- `caption`: Kalam handwriting, chalk colour.
- `say`: Kalam in the speaker's colour; the parchhai's lines get its colour plus a glow.

### Camera
- `static` (default)
- `push-in` (zoom 1 to 1.08)
- `pull-out`
- `pan-left` / `pan-right`
- `shake` (alarm, impact, 0.3 s)
- `tilt-up` (reveal the wall shadow)

### Transitions
- `cut` (default)
- `smash-cut` (on a sound)
- `match-cut` (same shape)
- `fade-black` (only at the very end)

### Animation words
- `hold`
- `ease-in-out`
- `pop` (overshoot scale)
- `snap`
- `slow-grow`
- `boil` (always on)
- `blink`
- `flicker` (phone or lamp)
- `float-up` (z's, hearts)

### SFX names (generated library)
`whoosh swish impact hit riser slowmo freeze tick keyclick pageflip clock heartbeat pop blip counter ding shimmer stinger footstep kick whistle carpass phonebuzz phonering cheer applause murmur rain thunder wind roomtone city hum powerup glitch flash buzz`

### Music moods
`mystery tension action wonder hopeful sad triumph playful calm dark epic`

## FRAMING RULES
- **9:16 (1080x1920):**
  - Keep text between y = 180 and y = 1650.
  - Keep nothing important in the bottom 280 px.
  - The subject fills the middle 60%.
- **16:9 (1920x1080):** keep text inside a 60 px margin. The strip sits top-left.
- **One idea per shot.** The eye should know where to look within 0.3 s.
- **Change something every 1.5 to 3 s in a Short:** a cut, a move, a text, a score change or an eye opening.
- **Continuity:** the clock time, the score, Chhotu's stage and the shadow's size must make sense from shot to shot. List them.

## APPROVED SCRIPT
{{paste the script table and voice lines here}}

## OUTPUT FORMAT

**1. Shot list table:**

| Shot id | Start to end (s) | Set and light | Camera | Arjun (pose, expression, action) | Parchhai (form, size %, position, action, eyes, rim) | Props and Chhotu | HUD (strip parts, stamp) | On-screen text (exact words, style, where) | Voice id | SFX (name @ second) |
|---|---|---|---|---|---|---|---|---|---|---|

**2. Animation keys.** For each shot, a short list in local seconds (0 = shot start), with the easing word. For example:
- `s03`
  - t=0.0 hold, shadow eyes closed, rim 0.1
  - t=0.6 eyes opening (ease-out 0.4 s)
  - t=1.0 rim glow 0.1→1 (ease-in-out 0.8 s)
  - t=2.2 right arm reaches the clock (ease-in-out 0.7 s), clock stops ringing (snap)

**3. shots.json block:**
```json
{"title": "...", "duration": 40, "music": [{"start": 0, "end": 18, "mood": "mystery", "intensity": 0.4}, {"start": 18, "end": 40, "mood": "hopeful", "intensity": 0.6}],
 "shots": [{"id": "s01", "set": "wall-shadow", "scene": "hook", "start": 0, "end": 2.2, "in": {"type": "cut"}, "bars": "none",
            "sfx": [{"at": 0.4, "name": "riser", "gain": -10}], "notes": "", "line": ""}]}
```

**4. voice.json block** (`at` = second in the whole video when the line starts):
```json
{"lines": [{"id": "l1", "who": "parchhai", "at": 4.6, "text": "Kal se pakka...", "say": "कल से पक्का...", "emotion": "lazy, slow"}]}
```

**5. Thumbnail frame:** which shot and moment, what to change (Arjun's face bigger, eyes brighter, at most 3 words of text), and its layout.

**6. Continuity check:** a small table with shot id, clock, score, Chhotu stage and shadow size %.

**7. Build notes:** anything new that needs drawing beyond the vocabulary above (a new prop or set), described as simple shapes.
