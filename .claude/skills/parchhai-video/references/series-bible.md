# Series bible: Mann Ke Monster (working name)

## Channel promise
This is a Hindi/Hinglish animated channel for Indian youth (17 to 28) about problems they live with every day:
- procrastination and broken consistency;
- phone addiction;
- starting things and quitting midway;
- no clarity about the future;
- junk food, late nights and health;
- "log kya kahenge" and family pressure;
- job stress.

In every episode, Arjun first loses to one form of his own shadow. He then finds one small trick and wins one small round. The viewer leaves with one thing they can try today.

Core message: **tumhara dushman tum khud ho, aur khud ko ek chhote round mein haraya ja sakta hai** (your enemy is you, and you can beat yourself one small round at a time).

## Cast

### Arjun (21)
- **Look:** mustard hoodie `#f2b33d`, the only warm, bright colour in a frame. Dark jeans, white sneakers, short black hair.
- **Code:** `HERO` in `projects/mkm/scenes/cast.js`.
- **Behaviour:** he speaks little; his face and body tell the story. His hands stay small (rig default `handK 0.78`).
- **Expressions (rig name, with the sheet label in brackets):**
  - `determined` (JOSH)
  - `sleepy` (NEEND)
  - `worried` (TENSION)
  - `sad` (UDAAS)
  - `big` (KHUSHI)
  - `grit` (ZID)
  - `surprised` (SHOCK)
  - `confident` (SMART)
  - also `happy`, `angry`, `tired`, `cry`, `neutral`

### Rohan
- Arjun's friend: teal cap, white tee (`FRIEND`).
- He brings the trick in one line ("Bhai, sirf 2 minute. Bas joote pehen.").
- He appears in person or on a phone or video call, with at most 1 or 2 lines per episode.

### Chhotu (Aadat)
- A habit plant in a terracotta pot, with a face: `chhotu(g, x, y, R, t, {stage 0-3, label, wilt, expr})`.
- He grows when Arjun shows up and wilts when he skips. He is the progress meter, and viewers will want to save him.

### Others
Mummy, Papa, Sharma ji, the boss and the coaching sir appear as busts or silhouettes. They speak rarely, and mostly in LKK episodes.

## The parchhai and its 6 forms (roop)
The shadow always has Arjun's body (hoodie, height and build) and is drawn by hand:
- dense charcoal core;
- pencil hatching;
- scribbly fur on the outline;
- smoke wisps;
- glowing eyes.

In dark scenes it gets a rim glow in its form colour (`{ night: true }`).

| Form | Problem | Eyes (colour) | Pose and prop | Catchphrase | Code |
|---|---|---|---|---|---|
| KAL | procrastination, broken consistency | sleepy, lavender `#c9a8ff` | slumped, melting into a puddle, holds the KAL alarm clock | "Kal se pakka..." | `pKal` |
| SCROLLU | phone addiction, doom-scrolling | spiral, cyan `#5ee7f0` | hunched over a glowing phone, hearts float up | "Bas ek aur reel." | `pScrollu` |
| ADHOORA | starting and quitting midway | one glowing, one empty ring, coral `#ff8a6a` | half Arjun sketch, half shadow; holds a "12%" board; dropped pencil | "Chhod na, kuch naya karte hain!" | `pAdhoora` |
| DHUNDH | no clarity, overthinking | two pale eyes looking different ways, `#dfe8ff` | hands on head, legs fade into fog, paper tags UPSC? MBA? CODING? JOB? | "Pehle sab soch lo... phir dekhenge." | `pDhundh` |
| CHATORA | junk food, late nights, no exercise | greedy, amber `#ffb347`, glowing jagged grin | big belly, chips jar and samosa | "Ek aur kha le... diet kal se." | `pChatora` |
| LKK (Log Kya Kahenge, the boss) | comparison, society and job pressure | slit, pink `#ff7ab6` | points at you; a crowd of smaller shadows behind; whispers | "Log kya kahenge?" | `pLkk` |

Rules:
- **Fixed identity.** A form never changes its eye colour, pose family or prop.
- **Size is power.** The shadow grows each time Arjun gives in and shrinks with each small win.
- **It never dies, because it is his shadow.** At the end it is a normal, small shadow at his feet.
- **Combos are allowed in later episodes,** for example KAL + SCROLLU on exam night.

## Look: Night Ink (default)
- **Background:** near-black `#0f0e13`, with a soft lift behind the subject and a floor line. No grain, no paper texture, no noise. That is why the files stay small.
- **Set objects:** dark fills (`#16151c`, `#1d1c25`) with thin chalk outlines (`#e9e2d4` at about 50%). Lines wobble slightly and "boil" at 8 drawings a second, which gives the hand-drawn feel.
- **Arjun:** full colour, slightly dimmed at night (brightness 0.9).
- **The parchhai:** a black hand-drawn body with a rim glow and eye glow in the form colour.
- **Light tells the story:**
  - the lamp is low and the shadow is huge on the wall when Arjun makes excuses;
  - window light at sunrise makes the shadow shrink;
  - light grows as Arjun acts.
- **Accents:**
  - mustard for Arjun and the score;
  - the form colour;
  - red `#ff5a4a` only for OUT! and the alarm;
  - nothing else saturated.
- **Day, paper (toon) look:** cream paper and warm colours, used only for "Arjun ka plan", memories and the trick montage. It gives contrast with the night.

## Layouts
### 9:16 (Shorts)
1. **Deewar wali parchhai (hook).** Arjun is small at the bottom, sleeping or sitting. His shadow rises huge on the wall, its eyes open, and 3 to 5 words of hook text sit above the eyes. Sample: `mkm-short` shot `v_wall`.
2. **Plan vs Parchhai split.** The top half is Arjun's plan (day, paper look). The bottom half is what the shadow does (night). A scoreboard strip divides them. Sample: `v_split`.
3. **Night room.** A side view of the room with the shadow beside the bed, the scoreboard strip at the top and the caption at the bottom. Sample: `v_night` (`nightKal(g, t, L916)`).
4. **Close-up.** Arjun's face (bust) fills the frame and the shadow's eyes appear behind him. Use it for emotional beats and the thumbnail.

Safe area: keep text between y = 180 and y = 1650 (of 1920). The bottom 280 px are covered by YouTube's UI.

### 16:9 (long video)
- The wide night room (`L169`), close-ups, and a split for plan vs parchhai.
- The strip sits at the top left.

## Signature HUD: life ka scorecard
- **The strip:**
  - Layout: `ARJUN 0/1 | b KAL | 6:00 AM` (navy `#14233f`, chalk edge, Fredoka bold).
  - Code: `scoreStrip(g, x, y, fontSize, parts, t, align)`.
  - Scoring: runs are days Arjun showed up; wickets are times he gave in. "b KAL" means bowled by Kal.
- **OUT!** is a red stamp (`stamp()`) when the shadow wins a round. "1* NOT OUT" means Arjun survived the day.
- **The goal line** states the episode's target: "TARGET: 30 DIN GYM".
- **End card:** a scorecard with days, wickets, the shadow's size in % and Chhotu's stage.
- The time of day lives inside the strip, never as loose corner text.

## Text on screen
- **Script and length:** Roman Hinglish, short. In a Short, show at most about 6 words at once; the hook is at most 5 words.
- **Captions and spoken lines:** Kalam handwriting (`hand()`), in chalk colour or the speaker's colour (the parchhai uses its form colour, with a glow).
- **Hook and labels:** Fredoka bold, mustard or white, with a dark stroke.

## Voice
- **No narrator.** AI voice is used only when a character speaks to someone. Use 2 to 5 lines in a Short and 15 to 30 in a long video.
- **Parchhai voice:** Arjun's voice, pitched down with a slight echo. Each form has its own delivery:
  - KAL: slow and lazy
  - SCROLLU: quick and sweet
  - ADHOORA: excited, then bored
  - DHUNDH: whispery and confused
  - CHATORA: greedy and chewing
  - LKK: many voices overlapping
- **Text for TTS and screen:** every spoken line also shows on screen. Write the TTS text in Devanagari (better pronunciation) and the on-screen text in Roman Hinglish.

## Story rules (every episode)
1. **Hook (0 to 2 s).** A strange image (the shadow comes alive or does something) plus at most 5 words. No intro and no logo.
2. **Show, don't explain.** The viewer must recognise their own night or morning: exact time, place and object.
3. **The shadow wins first.** Show the OUT! and raise the stakes: the score, Chhotu wilting, the shadow growing.
4. **One trick.** A small, concrete action for today, shown visually and often brought by Rohan.
5. **Small win.** The shadow shrinks, Chhotu grows a leaf, "1* NOT OUT". No magic transformation.
6. **Loop or tease.**
   - In a Short, the last frame connects to the first so it loops.
   - In a long video, another form's eyes appear (the next episode).
7. **End question:** "Tumhari parchhai ka kaun sa roop hai? Comment karo."
8. **Vary the setting (user's rule).** Do not open every episode in bed or in Arjun's room. Start wherever the moment really happens: bus stop, park, college gate, result board, kitchen, metro, gym. Use the bedroom only when the problem truly lives there.
9. **Action over words (user's rule).** When a comparison can be shown, show it as two actions happening at the same moment. Never have Arjun explain it ("99% log kya karte hain...").

## Formats
- **Short:**
  - 30 to 45 s, 9:16 at 1080x1920, 24 fps.
  - 6 to 10 shots, 2 to 5 voice lines.
- **99% vs 1% Short (proven layout, s01):** 9:16 split LEFT | RIGHT. Left: a grey crowd (bheed) of about 20 people, all doing the easy thing together. Right: Arjun alone, doing the hard thing at the same time. Shared time chip on the divider; "99%" and "1%" in the header; no dialogue. 3 action rounds in different places, then "1 saal baad", then one crowd member steps out to join him. Code: `projects/s01-99-vs-1/scenes/shots/ep.js` (`crowd()`, `phoneCrowd()`, `pushCrowd()`, `failCrowd()`).
- **Long (weekly):** 6 to 8 min, 16:9 at 720p, 24 fps, built like a cricket match:
  1. Toss (0:00 to 0:40): the setup and the target.
  2. Innings 1: the shadow bowls; every excuse is a delivery; wickets fall.
  3. Strategic timeout: the trick.
  4. Innings 2: the comeback, with one real setback.
  5. Result: the scorecard and the tease for the next form.

## Packaging
- **Title:**
  - Roman Hinglish, under 50 characters.
  - A situation the viewer lives, plus the parchhai or form.
  - Never use the word "motivation".
  - Examples: "Meri parchhai mujhe gym nahi jaane deti", "5 minute ki reel, 3 ghante gayab", "DIN 1 (47vi baar)".
- **Thumbnail:** dark; Arjun's face big; the form's glowing eyes; at most 3 words; one red or mustard accent.
- **Schedule:**
  - Shorts on Mon, Wed, Fri and Sat; the long video on Sunday.
  - In the first 2 weeks, post one intro Short for each form.
- **Judging:**
  - Decide after 10 Shorts, not after one video.
  - For Shorts, look at "viewed vs swiped away".
  - For long videos, look at impressions CTR and average view duration.
- **Honesty:** nobody can guarantee a video goes viral. The plan gives YouTube many Shorts to test, and grows whatever works into long videos.

## File size targets
- Long video, 720p, crf 28: about 3 to 4 MB per minute including audio.
- Short, 1080x1920, crf 28: about 5 to 8 MB per minute.
- Copy for YouTube upload: crf 23 to 24 (a cleaner source survives YouTube's own compression better).
