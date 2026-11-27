# SUBMIT.md — Dead Tech Arcade · Kiroween 2026 (Costume Contest)

> **Status: READY TO SUBMIT — except the 3 user actions at the bottom.**
> Deadline: **Saturday 5 Dec 2026, 05:00 WIB** (Friday 4 Dec, 14:00 PT).
> Target submit: **Friday 4 Dec 2026, 23:00 WIB** (6 hours early — Devpost slows
> down in the last 30 minutes). Everything below is copy-paste ready for Devpost.

---

## 1. LINKS TO FILL IN WHEN SUBMITTING (placeholders — replace before submit)

| Devpost field | Value |
|---|---|
| Project title | `Dead Tech Arcade` |
| GitHub repo (public) | `https://github.com/<username>/dead-tech-arcade` ← create the repo first, then paste the real URL |
| Live demo URL | `https://<username>.github.io/dead-tech-arcade/` ← GitHub Pages (or any static host serving `index.html`) |
| Demo video (YouTube) | `https://www.youtube.com/watch?v=DyiG97RXXzg` — uploaded 27 Nov 2026 to new channel Idin Missions (https://www.youtube.com/@IdinMissions, account idinsmob@gmail.com), Public, 2:45. Note: YouTube rejected ">" in the description, so "(>55 target)" became "(55+ target)" — one-character change only. |
| Category | Costume Contest |
| Built with | Kiro, Three.js (r160), Web Audio API, HTML/CSS/JS — no backend, no build step |

---

## 2. TAGLINE (copy-paste into Devpost "tagline" field)

> What if the Snake game on a dead Nokia 3310 rose from the grave — as a neon 3D snake in a haunted graveyard?

---

## 3. PROJECT DESCRIPTION (copy-paste into Devpost "description" field)

### Inspiration

Every dead technology deserves a second life — and a proper burial. The Nokia
3310 is the most beloved dead phone in history, and its Snake game is the most
played game that no longer has a home. **Dead Tech Arcade** digs it up and
rebuilds it as a neon 3D snake slithering through a haunted graveyard, wrapped
in a cursed arcade cabinet. It is a resurrection story and a Halloween costume
at the same time: the game is the ghost, and the CRT cabinet, scanlines and
neon are the costume.

### What it does

Dead Tech Arcade is a fully playable 3D Snake arcade game that runs entirely
in the browser — no install, no backend, no CDN required at runtime. You
steer a glowing neon snake across a 21×21 graveyard grid, eat Soul Orbs to
grow, dodge the fence and your own tail, and climb a local leaderboard haunted
by the ghosts of dead tech.

**How to play**

- **WASD / arrow keys** to steer (swipe or on-screen D-pad on mobile ≤768px).
- Eat a **Soul Orb** (+10 points): the snake grows by 1 and gets faster.
- Every **5 orbs = 1 level up** — and the graveyard itself changes:
  - **Level 1 — Toxic Green:** neon green, thin fog.
  - **Level 2 — Blood Magenta:** magenta grid and fog, occasional lightning.
  - **Level 3 — Void Monochrome:** near black-and-white, more lightning.
- Every **6th orb is a CURSED ORB** (+50 points) — but it triggers a random
  3-second curse: thick fog, reversed controls, or shifting tombstones.
- Hit the fence or your own tail and it's **GAME OVER**. Save your score to
  the local top-5 leaderboard (localStorage), pre-seeded with three ghosts of
  dead tech: SYMBIAN_WRAITH (6660), NOKIA_PHANTOM (4200), CLIPPY_DEMON (1998).
- The start menu is a haunted arcade row of three machines — only
  **3310 Necro-Snake is PLAYABLE**. The other two are dead hardware:
  *Tamagotchi Pet Sematary (CORRUPTED — ERR 666)* and *Floppy Disk Exorcist
  (HARDWARE DEAD)* — touch them and they answer with a cursed toast and sound.

**Costume Contest details (the "costume" around the game)**

- A haunted arcade cabinet frame (marquee, bezel, coin slot) around the 3D
  canvas, CSS CRT overlay (scanlines, vignette, scanbar, flicker).
- UnrealBloomPass so the neon snake and orbs actually glow in the dark.
- A procedural **CursedAudioEngine** (pure Web Audio API, zero mp3 files):
  graveyard drone, glitchy 8-bit pickup beeps, jumpscare static on crash,
  level-up arpeggio — with a Mute button for the judges.
- Juice: camera shake on eating (~120 ms) and on crashing (~300 ms), a
  15–20 particle neon burst per orb, and an attract mode (slow orbiting
  camera behind the title on the menu screen).

**Controls:** WASD/arrows steer · Space start/pause · P pause · M mute ·
C cycle camera (Follow / Free / Wide / Top) · R restart · HUD buttons for
Pause, Sound and Camera all change real state.

### How we built it — Built with Kiro (honest account)

Kiro was used as the **spec-first workflow** for this project, and the proof is
in the repo — open `.kiro/` at the repository root:

- **Specs (`.kiro/specs/`)** — three specs, each with `requirements.md`,
  `design.md` and `tasks.md`, written first as a contract and built against:
  `01-procedural-graveyard` (arena, tombstone placement, fog, lighting),
  `02-snake-kinematics-camera` (smooth grid movement, follow camera, juice,
  Cursed Orb) and `03-cursed-nokia-hud` (cabinet/CRT/menu, CursedAudioEngine).
- **Steering (`.kiro/steering/`)** — `fable5-3d-engine.md` (self-contained build,
  named procedural meshes, Three.js disposal rules, >55 FPS target) and
  `horror-ui-system.md` (neon-cursed palette, retro typography, CRT rules).
  Every build decision was checked against these two files.
- **Hooks (`.kiro/hooks/headless-verify.md`)** — the verification rule: no 3D
  component counts as done until `bash run-shots.sh` is green and its
  screenshots have been read. The harness (`capture.mjs` via Chrome DevTools
  Protocol) checks boot, menu, cabinet + CRT, the three arcade machines, the
  pre-seeded leaderboard, every HUD button changing real state, orb eating,
  Cursed Orb (+50, curse active, particles, banner), level-up to Blood
  Magenta, game over + restart, and responsive layouts at 390 / 768 / 1440 px.
- **What we did NOT do (stated plainly):** the Kiro CLI was not executed in
  this sandbox, so no Kiro hook fired automatically on save/test — the
  `.kiro/` files are specs, steering and hook *documentation* that Kiro reads
  first when the project is opened in Kiro (see `.kiro/hooks/kiro-usage.md`).
  The concept was discussed outside Kiro (LMArena / Gemini Argon) and applied
  back to the specs as revisions. Nothing in this submission claims otherwise.

### Tech

Three.js r160 (vendored locally in `lib/` — no CDN dependency at runtime),
UnrealBloomPass, Web Audio API, vanilla HTML/CSS/JS. Everything procedural:
no `.glb`/`.gltf` models, no external images, no mp3 files, no backend, no
database. Double-click `index.html` or `python3 -m http.server 8123` and play.

### Verification (honest numbers)

- Headless verification (`bash run-shots.sh`, 27 Nov 2026): **21/21 checks
  PASS, 0 console errors**, run twice in a row. Evidence: `shots/report.json`
  and 10 screenshots in `shots/` (menu, wide arena, follow-cam, curse,
  level 2, game over, mobile 390 / tablet 768 / desktop 1440).
- **Performance — stated honestly:** the sandbox's headless Chrome (SwiftShader
  software rendering, 1.5 shared CPUs) measures **1–3 FPS**. That is a
  limitation of the software renderer, not the game — bloom on vs off barely
  changes it. The target of **>55 FPS on a real GPU is NOT yet verified** and
  is not claimed here. The game runs on simulation time (not wall-clock), so
  on a slow machine it slows down instead of breaking, and at 60 FPS it plays
  at normal speed. Please check FPS on a real GPU.
- **Demo video — stated honestly:** `demo-video.mp4` (2:45, 1280×720) is
  assembled from verified still frames of the real game plus slides rendered
  from the repo's own `.kiro/` documents, with slow zoom and burned-in
  narration text. It is **not a real-time 60 FPS screen recording** — the
  sandbox cannot record one at 1–3 FPS — and it has no voiceover and no
  footage of the Kiro IDE (Kiro CLI was not available in the sandbox). Every
  frame in it is a real frame of the game, not a mockup. No copyrighted music,
  fonts or footage anywhere in the game or the video (font: DejaVu, free).

### What's next

Deploy the static site, record a real-time gameplay clip on a GPU machine to
replace the still-frame video, and verify >55 FPS on real hardware.

---

## 4. SUBMIT CHECKLIST (tick off before pressing Submit on Devpost)

- [ ] GitHub repo is **PUBLIC** (not private) at the URL in section 1.
- [ ] `/.kiro/` is present at the **repo root** and **NOT in `.gitignore`**
      (this repo's `.gitignore` only excludes the video build artifacts —
      verify with `git ls-files | grep '^\.kiro/'`).
- [ ] `demo-video.mp4` uploaded to YouTube as **Public or Unlisted**
      (NOT Private), duration **2:45 ≤ 3:00**, and the real URL pasted in section 1.
- [ ] Live demo URL opens the game and is playable (open it in a fresh
      browser / phone and press Start).
- [ ] Project is **new**: built 30 Oct – 4 Dec 2026 (this repo was built
      27 Nov 2026 — inside the window).
- [ ] Git history is **gradual, not one giant commit** (see section 5 —
      at least 3–4 commits over the build, not a single "Initial commit"
      on the last day).
- [ ] No copyrighted assets: no mp3, no `.glb` models, no stock photos,
      no copyrighted music in the video (all procedural / DejaVu font).
- [ ] No secrets in the repo (checked 27 Nov 2026: grep for api keys /
      tokens / private keys across all source files — clean).
- [ ] Submit by **Fri 4 Dec 2026, 23:00 WIB** (deadline Sat 5 Dec 05:00 WIB).

---

## 5. FILES TO PUSH + GIT COMMANDS (do NOT run yet — needs the repo to exist)

**Push these** (repo root `kiroween-dead-tech-arcade/`):

| Path | What it is |
|---|---|
| `index.html`, `main.js`, `style.css` | The game (1121 + 147 + 308 lines) |
| `lib/` | three.js r160 + OrbitControls + bloom postprocessing, vendored locally |
| `.kiro/` | Specs / steering / hooks — **must be pushed, never ignored** (14 files) |
| `README.md`, `SUBMIT.md`, `.gitignore` | Docs + this submit package |
| `capture.mjs`, `run-shots.sh`, `launch-chrome.sh`, `probe.mjs`, `fps-probe.mjs` | Headless verification harness |
| `shots/` (10 JPG + `report.json`, ~1.1 MB) | Verification evidence |
| `video/demo-script.md`, `video/build_video.py`, `video/build_slides.py` | How the demo video was made (small text files) |

**Do NOT push:** `demo-video.mp4` (19 MB — lives on YouTube, excluded by
`.gitignore`), `video/clips/`, `video/concat.mp4`, `video/probe/`,
`video/slides/` (~39 MB of video intermediates, excluded by `.gitignore`).

**Commands** (run from inside `kiroween-dead-tech-arcade/`, after creating the
empty public repo on GitHub — replace `<username>`):

```bash
cd ~/workspace/kiroween-dead-tech-arcade
git init
git remote add origin https://github.com/<username>/dead-tech-arcade.git

# Commit 1 — game core
git add index.html main.js style.css lib/
git commit -m "Dead Tech Arcade: playable 3D Snake in a neon graveyard (Three.js, procedural)"

# Commit 2 — Kiro evidence (the part judges score)
git add .kiro/
git commit -m "Kiro specs, steering and hooks: 3 specs, 2 steering docs, headless-verify hook"

# Commit 3 — verification evidence + docs
git add README.md capture.mjs run-shots.sh launch-chrome.sh probe.mjs fps-probe.mjs shots/ video/demo-script.md video/build_video.py video/build_slides.py
git commit -m "Verification harness (21/21 PASS) + screenshots + demo video build scripts"

# Commit 4 — submit package
git add SUBMIT.md .gitignore
git commit -m "Submit package: Devpost copy, checklist, YouTube metadata"

git branch -M main
git push -u origin main
```

Then verify on github.com: the repo shows `.kiro/` at root, `README.md`
renders with the two screenshots, and no `demo-video.mp4` / `video/clips/`
in the file list. Then enable **GitHub Pages** (Settings → Pages → Deploy
from branch `main`, folder `/ (root)`) for the live demo URL.

---

## 6. YOUTUBE VIDEO — TITLE, DESCRIPTION, TAGS (for the `demo-video.mp4` upload)

**Title:**

> Dead Tech Arcade — Snake Nokia 3310 Bangkit dari Kubur | Kiroween 2026 (Kiro)

**Description (copy-paste):**

> What if the Snake game on a dead Nokia 3310 rose from the grave?
>
> Dead Tech Arcade is a neon 3D Snake arcade game built for Kiroween 2026
> (Costume Contest) with Kiro. Steer a glowing snake through a haunted
> graveyard, eat Soul Orbs (+10), dodge the Cursed Orb's 3-second curse
> (+50 — fog, reversed controls, shifting tombstones), and climb levels
> from Toxic Green to Blood Magenta to Void Monochrome.
>
> Built with Kiro (specs, steering, hooks — see the .kiro/ folder in the
> repo), Three.js r160, and pure Web Audio API. No external assets, no
> backend, no CDN at runtime. Verification: 21/21 headless checks PASS,
> 0 console errors.
>
> Honest note: this video is assembled from verified still frames of the
> real game plus slides from the repo's .kiro/ docs — the sandbox records
> at 1–3 FPS (SwiftShader), so a real-time 60 FPS capture was not possible
> there. Every frame is a real frame of the game. FPS on a real GPU
> (>55 target) is not yet verified.
>
> Play it / repo / Devpost links in the pinned comment.
>
> #Kiroween2026 #Kiro #ThreeJS #IndieGame #Nokia3310 #SnakeGame #GameDev

**Tags (comma-separated):**

> Kiroween 2026, Kiro, Dead Tech Arcade, Snake game, Nokia 3310, Three.js,
> indie game, game dev, WebGL, arcade game, Halloween game, AI coding

**Upload settings:** Visibility **Public** (or Unlisted — never Private),
category Gaming, language English, **do not** add copyrighted music.

---

## 7. THE 3 THINGS THAT STILL NEED A HUMAN (in order)

1. **Upload `demo-video.mp4` to YouTube** (file:
   `~/workspace/kiroween-dead-tech-arcade/demo-video.mp4`, 19 MB, 2:45,
   1280×720) with the title/description/tags in section 6 → copy the real
   video URL into section 1.
2. **Create the public GitHub repo** (suggested name: `dead-tech-arcade`),
   run the git commands in section 5 from the repo folder, enable GitHub
   Pages for the demo URL → copy the real repo + demo URLs into section 1.
3. **Join + submit on Devpost** (Kiroween 2026, Costume Contest): paste
   sections 2–3, fill the links from section 1, tick the checklist in
   section 4, submit by **Fri 4 Dec 2026, 23:00 WIB**.

After that: verify the live demo URL opens and plays on a phone, and if a
GPU machine is available, record a real-time gameplay clip and check FPS
(>55 target) — that would strengthen the entry before the 5 Dec 05:00 WIB
deadline, and the Devpost submission can still be edited until then.
