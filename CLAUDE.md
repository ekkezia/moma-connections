# Notes for Claude sessions working in this repo

Two people work here at the same time, each with their own Claude: **Sofi** (the game and the simulation) and **Kezia** (the sound and the presentation). Read this before editing. Pull before every push and merge with `git pull --no-rebase`; never reset or force-push.

## Who edits what

| Area | Files | Owner |
|---|---|---|
| The game (phones and big screen) | `variations/line/index.html`, `variations/line/onboard.js` | Sofi |
| The simulations | `sim/index.html`, `ui/index.html` | Sofi |
| **All sound** | `variations/line/sound.js` | Kezia |
| The presentation | `present/` (short link `/talk`) | Kezia |

Short links: `/l` phones, `/ls` big screen, `/d` and `/ds` the dot-to-dot version (Kezia's copy of the game, `variations/dot/`), `/dui` the full interface for the dots (a copy of `/ui`; `?artist=miro|kandinsky|picasso`), `/q` the latest game without the tutorial (the welcome screen, then straight into the waiting circle: `?quick` in `onboard.js`), `/sim` automatic simulation, `/ui` full interface, `/talk` presentation.

## Sound lives in `variations/line/sound.js` (since 3 Dec)

The sound used to be inside `variations/line/index.html`. It is now its own file, so Kezia can change the sound without touching the game.

- `index.html` loads it near the top, with a cache-busting version, before the game script:
  `<script>document.write('<script src="sound.js?v='+...+'"><\/script>')</script>`
  The game then uses `const SND=window.SND;`. **Don't paste sound code back into `index.html`**; call `SND.something()` and leave the sound itself to `sound.js`.
- `sound.js` finds its recorded instruments (`variations/brush/samples/`) from its own location, so any page can load it with `<script src="../variations/line/sound.js"></script>`.
- What the sound needs from the game, and where it gets it:
  - `window.__me.id` and `window.__lobby` (the ids in arrival order): this decides which instrument this phone plays. The leader (first in `__lobby`) is always the drums; everyone else gets an instrument at random for each game, the same shuffle on every phone (seeded by the leader's id; `/sim` sets `window.__bandSeed` in `newGame()`).
  - The `playing` and `ended` classes on `<body>` (already set by the game): the waiting band plays before the game, only the leader's drums play during it, and everything is silent after the end.
  - **One-line hooks. Please keep them when editing:**
    1. `onboard.js`, at the start of `go(n)`: `window.SND.step(n,step)`. Each tutorial step rings a triangle tuned to the band's current chord: two notes rising going forward, falling going back (`?steps=turnaround` brings back the old jazz turnaround).
    2. `index.html`, the shake handler before the game (`if(GAME()&&!roundOn){…`): `SND.lobbyShake(isLeaderStarting)`. A shake in the circle plays your instrument; the leader's start plays a count-off.
    3. The game's existing calls `SND.setChord`, `SND.shape` and `SND.right` also set the pace of the leader's drums. Keep calling them as before.
    4. On the phones, `SND.cross()` (I pass the line) and `SND.arrive()` (the line reaches me) play a duet: the passer plays a short swung question on their instrument, the receiver answers on theirs. Keep calling both, in the same places.
- **Since 3 Dec, 18:35: the sound effects are back on, over the quartet** (`?nosfx`: the band alone, as it was from 17:50; `?fullband`: the earlier random seven-piece band with the tempo building). The band plays as an arranged quartet in a fixed order: 1 drums (the leader), 2 bass, 3 piano, 4 vibraphone (5th phone on: the same four again). Nothing random: a walking bass in one register, voice-led rootless piano voicings on the Charleston, a one-note-a-bar guide-tone line on vibes, steady tempo. `/sim` silences its own effects in this mode (`M.gain` in its `ctx()`).
- **One clock for the room** (`sound.js`): one phone keeps the clock (the first in the room; it stays the keeper whatever the circle's numbering, and another takes over only if it goes quiet). Every phone syncs to it through its own small realtime channel (`take-clock-<room>`), and each phone makes up for its own audio delay, so the band stays in time. `?sync` shows a readout and flashes each bar; `?trim=30` plays one phone 30 ms later; `?loud=3` sets the level. It uses `window.__sb` and `window.supabase`; please keep exposing `window.__sb`.
- **The welcome card** (`sound.js`, bottom; **off by default since 4 Dec 09:40, `?gate` brings it back**: the welcome screen's own tap starts the sound and asks for motion, and iPhone shows its own box): on phones, a small card over the cover with a Sound switch (on by default) and Start. It takes the first touch, so that touch starts the sound and asks for motion without moving the cover on. It isn't shown on the big screen, inside `/ui` or `/sim`, or with `?nogate`. If you change how the cover asks for motion, keep this in mind.
- URL switches: `?band=5` plays five instruments on one phone, to hear the whole band. `?nodrums` turns off the drums during the game. `?noband` turns off the waiting band.
- **Since 3 Dec, 13:40 the game uses the current sound** (it used to be behind `?try`; `?old` brings back the earlier one):
  - the harmony walks through a jazz standard's changes, **a different one each game, at random** (the same on every phone: seeded by the leader's id; `/sim` uses `window.__bandSeed`). `?song=atrain` forces one (`autumn`, `fly`, `bossa`, `rhythm`, `allthings`, `blues`, `tea`, `another`, `four`, `solar`, `twofive`);
  - **every stamp plays the next chord, and every pass plays the next chord on both phones**. The chord number travels with each pass: the game already sends `ch:SND.chordIdx()` in every `turn`, and `SND.setChord(p.ch)` on arrival keeps all phones on the same chord. Keep sending `ch` with turns;
  - a hall and a tempo echo on everything but the drums; the drummer plays chimes in passes and stamps;
  - **since 3 Dec, 15:50 the song follows the clock in the game too** (`?nointime` brings back one chord per move). **Every phone keeps playing its own part softly during the game** (comping, walking bass, the leader's drums…), all on that clock; stamps and passes are the accents and melodies on top. Before the game the band is very soft on the cover, a little louder in the tutorial, fuller in the circle. The first touch anywhere starts the sound; on iPhone it plays even with the silent switch on.
  - (how the clock works:) The tune moves at its own tempo (112, building to about 140 over the game) whatever people do; every phone works out where it is from the same start (the first shared bar line after the game begins), so no messages are needed. A stamp or pass plays the chord of the bar the song is in, on the next swung eighth, and the leader's drums keep that time.
  - **the ending:** when `body.ended` appears, every phone plays one chorus of the song on its own instrument, in time from the clock, then the last chord rings (`?noend` turns it off). The old `SND.end()` lick is silenced on phones for this.

- **Since 4 Dec, 01:00: music styles** (`sound.js`, `STYLES`): the leader picks one in Settings → Music, and it is sent to every phone (`cfg` with `mus`, read as `window.__style`; `?style=house` forces one). `kezia` is the arranged quartet with the standards, exactly as before 4 Dec 00:45; `raw`, `modal` (default), `free` and `ballad` are jazz variations (tempo, swing and song set); `house` and `electro` are synthesized (`PART_HOUSE`, `PART_ELEC`). The music still fades out during the tutorial and the game. **Music picker in `/sim`** (4 Dec, 03:10, Kezia): a Music menu next to Pass sets `window.__style` (remembered), and "music in the game" sets `window.__gamemusic` so the band keeps playing through the game there. `?style=` in the address now wins over the room's setting.
  - **`chord` ("One chord", 4 Dec, Kezia): each phone holds ONE note of a chord, so the chord is only whole when everyone is there.** Made for phone speakers (no bass, no beat, no swing to drift). Phone #1 (by `__lobby` order) holds the root an octave up, #2 the 3rd, #3 the 7th, #4 the 9th, #5 the 5th, then the same an octave higher (MIDI 58–88), voice-led to the nearest note. A soft sustained sine tone with a slow tremolo (`hold()`), re-struck with a soft vibraphone every two bars on the room's clock at 66 bpm (alternate phones on alternate bars, each a few ms apart). **The chord changes only on a pass** (`hk`, carried by `SND.setChord(p.ch)` as before; never on the clock): the notes crossfade to the next chord, the passer plays one soft bell. A stamp adds one high note (two octaves up); the line is silent and the other effects are gentle (`cFx()`). In the circle the chord builds as phones join; at `body.ended` every phone swells the home chord once (~4 s) and fades. Its own songs (`SONGS` with `c:1`: `chordF`, `chordEb`, `chordD`, `chordAb`), picked only by this style. Code: `// ---- ONE CHORD` in `sound.js` (`chordTick()`, branched at the top of `tick()`). Try it: `/sim` → Music: One chord (tick "music in the game"), or `/l/?style=chord`. Not yet in the game's Settings list (Sofi's file). In the real game the held chord fades out during the tutorial and the game like all music (`mWant()`), unless `?gamemusic`; the pass bell, landing note and stamps are effects and stay.

## The simulation has sound (`/sim/?v=8` and later)

**Kezia's order of work for sound:** every new sound is tried in `/sim` first (Sound on, or From the welcome), and only then reaches the game. So `/sim` should always be able to play everything `sound.js` does.

- **Sound on** in `/sim` now also plays the game's band from `sound.js`. Before the start, every simulated phone adds its instrument. During the game, only the leader's drums play, and they speed up as the line passes and outlines fill.
- The parts in `sim/index.html` that connect it, which need to stay working:
  - the `<script>` that sets `window.__me` and `window.__lobby` and loads `../variations/line/sound.js`;
  - `bandSync()` calls `SND.band.preview(N)` once the game starts, so every simulated phone plays its part in the game and at the end;
  - `bandSync()`, called from `draw()`, which sets `body.playing` and `body.ended` and how many instruments play;
  - `SND.band.bump(...)` at the start of `arrive()` (a pass) and `fill()` (an outline filled), and in `arrive()` the pass duet: `SND.band.duet('call', from, turnK)`, then `SND.band.duet('answer', to, turnK+1)`.
  - If you rename these functions or change how the game starts, ends or pauses, keep `bandSync()` setting those two body classes.
- **From the welcome** button (or `?journey`):
  - The simulation starts at the welcome screen. Phones arrive one by one, each goes through the cover and the four tutorial steps, then waits in the circle.
  - Phone #1 plays the step sounds, and the band grows with each arrival.
  - When everyone is in, the leader shakes (the count-off) and the game starts.
  - The code is `jStep`, `jScreen`, `jPhase` and `jArrived`, just above `// ---------- a game ----------`. If you change the tutorial's steps or wording in `onboard.js`, update `J.steps` and `J.subs` to match.
- With `?embed` (the presentation's demo slide), Sound stays off, so the simulation is silent there.

## Production address and the demo slide's live mirror (4 Dec, 02:45, Kezia's session)

- **`ekkezia.github.io/moma-connections/`** is the production address. It opens the stable game: phones go to `/l`, and `/?screen` goes to `/ls`; the rest of the address is passed on. Which game is stable is set by `STABLE` in the root `index.html` (`'line'` or `'dots'`). The old list of prototypes moved to `/prototypes/`.
- **The demo slide mirrors the real game live** (`present/`, `LIVE`): it draws every phone in the circle with its part of the line as it is drawn, who holds the line, then "Out of ink!" with who has tapped to reveal, then the reveal (the phones wipe away #1 first, 0.45 s apart, line up in a row, and the big screen replays at 4×). `?simdemo` brings back the simulation there. After the reveal it plays the phones' own finish, not the big screen's replay: `mirrorFinish()` (in the big screen's code, exposed in `__live()`) replays every panel on one clock with the phones' rules (gaps over 0.4 s shortened, 4×), then the mirror draws the drawing coming alive as `drawFinish()` does (flash, waving line, spinning stamps). If you change `startFinish()`, `celebrateEnd()` or `drawFinish()` on the phones, change `mirrorFinish()` and the deck's `LIVE` to match.
- It reads the hidden big screen through **`window.__live()`**, defined at the top of the big screen's code in `variations/line/index.html`, plus two screen handlers, `revOk` and `reveal`. Please keep them.
- **Fixed in the big screen (Sofi's file, small changes):** the big screen stopped drawing at the first stroke of a game, because its drawing code touched phone-only variables that don't exist on the screen (`LINE_INK`, `inkF`, `wrongB`, `holding`, `FIN`). `LINE_INK` and `inkF` are now declared before the screen's code, the other two checks skip the screen (`!isScreen`), and `draw()` catches an error so one bad frame can't freeze the screen. If you add phone variables to shared drawing code (`drawPts`, `drawGhost`, `onOp`), declare them before `if(isScreen){` or guard them.
- **Photo mode** (4 Dec, 09:20, Kezia): at the end of a game, a small round button in the phone's bottom-right corner (`#photoB`, block at the bottom of `variations/line/index.html`, also in `variations/dot/`) hides every button and label (`body.photo`), so the phones side by side show only the drawing for a group photo. It fades to a faint dot in the corner; tap it again to bring the buttons back. A new game turns it off. If you add buttons to the end screen, add them to the `body.photo` list.
- **How to play button** (4 Dec, 09:35, Kezia): `#helpB` shows on the welcome screen and in the waiting circle only (`body.cover`, `body.naming` not playing or ended). It and its dialog `#help` are moved to `<body>` at load so they sit above the welcome overlay.
- **No flash before the welcome screen** (4 Dec, 09:40, Kezia): `index.html` hides the page (`html.obpre`, a script right after `<body>`) until `onboard.js` has put its welcome overlay in, then onboard.js lifts it (at most 6 s). Before this, the old start sheet flashed for a moment on every load. Not with `?screen`, `?classic`, `?retired` or `?embed`.
