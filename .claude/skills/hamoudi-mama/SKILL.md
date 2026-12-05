---
name: hamoudi-mama
description: Make a new "حمودي وماما" (Hamoudi & Mama) episode — a short 9:16 Iraqi comedy cartoon about games (Clash Royale, Clash of Clans, PUBG, Free Fire, GTA…) in the original flat orange-room style, with lighting, camera work, real in-game art, Iraqi ElevenLabs voices and synced SFX. Use whenever the user asks for a Hamoudi/Mama episode, a sample, or another part of the series.
---

# حمودي وماما: episode pipeline

The reference project is `studio/hamoudi-clash/` (Clash Royale chest, 13.6s). **Copy it to a new folder and replace the story; don't start from scratch.**

```bash
cp -r studio/hamoudi-clash studio/hamoudi-<topic>   # keeps engine/, film.js, song.js, score.js
```

## The look (keep it)
- Flat colours, thick dark outline `#2B1A12`, orange living room (scanline wall, red sofa, TV cabinet, clock, AC "16°", window with curtains, red carpet with diamonds).
- Hamoudi: spiky black hair, big eyes with highlights, beard (grows with `beard` 0..1), red tee, jeans, blue slippers. Moods: `normal | shock | sad | cry | tired | hit`.
- Mama: black abaya + hijab, angry brows, blue slipper (النعال), can glow her eyes.
- Subtitles: big white Naskh with a dark outline, keyword in yellow (`hi` in score.js), words light up as spoken, inside the safe area (baseline ≈ y 1385–1480).
- "بعد X..." title card: navy box with a yellow border + the orange `x1000` fast-forward badge.

## The professional layer (keep it)
- `LIGHT = {dir, k, rim}` per shot → cel shading + rim light on every shape (`stroke()` helper).
- `glow()` additive lights (TV purple, phone cyan, lamp warm), `softShadow()` under characters, `grade()` colour grading, `vignette()`, `motes()` dust in light beams, day/night in `room({day, lamp, hours})`.
- Camera: `cam(ctx, zoom, cx, cy, rot, dx, dy)`: POV, close-ups (s=2), punch-in + dutch angle on the joke word, low angle for Mama, shakes on hits, `whip()` streak transitions on cuts, flashes on big hits.
- 6–7 shots in ~13s: hook in the first 2s (POV of the game screen).

## Realistic heads on cartoon bodies (the "strong style", part 2+)
Reference project: `studio/hamoudi-minecraft/` (`realHead()`, `hamBody()`, `mamaBody()`; heads in `assets/heads/`).
- Generate ONE 2x2 expression sheet per character so the face stays the same: Canva `generate-image` (free) with a pure green (#00FF00) background prompt.
- Canva only gives a 200px preview: wrap the image with `create-design` (references: [media_id], "full-bleed, nothing else"), `export-design` PNG → download from `export-download.canva.com` (allowed host) at 1080².
- Key + crop with the Python snippet in NOTES.md (green dominance alpha, spill suppression, 8px seam trim). Reuse the existing `h_*` / `m_*` heads for new episodes: same faces = same characters.
- Talking = the lower jaw stretches down below `mouthY` (no dark gap), plus head bob/tilt. Light the face with `tint` (monitor cyan, candle orange, moon blue) and `rim`.
- Figma `generate_image` needs paid AI credits on this account; ElevenLabs images cost 150-800 credits (free plan: 10k/month).

## Real game art
Fetch real card/chest art from `https://raw.githubusercontent.com/RoyaleAPI/cr-api-assets/master/` (`cards/<name>.png` 302×363, `chests/chest-<type>.png`). Other CDNs are blocked by the proxy. Upscale 2× with Lanczos + unsharp into `assets/`, load in `init()` via `Studio.loadImage`. Fan content under Supercell's Fan Content Policy: no logos as our branding, no claims of being official.
Minecraft: `https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/1.20.4/assets/minecraft/textures/` (block/, item/, entity/creeper/creeper.png, gui/sprites/hud/, particle/explosion_N). Draw with `imageSmoothingEnabled = false` (no upscaling); grass_block_top and oak_leaves are grey (multiply green). Mojang's usage guidelines allow fan videos; don't present it as official.
PUBG: official `https://raw.githubusercontent.com/pubg/api-assets/master/Assets/` (Item/Weapon/Main/Item_Weapon_HK416_C.png = M416, Kar98k, AWM, Melee/Pan, Equipment Lv3 helmet/vest/bag, Use/Heal + Boost, Icons/Killfeed/Headshot.png, Maps/Erangel_Main_No_Text_Low_Res.png). List files with a blobless clone (`git clone --depth 1 --filter=blob:none --no-checkout` + `git ls-tree -r`); the GitHub API is not enabled for that repo. Reference project: `studio/hamoudi-pubg/` (phone game UI `pubgView()`, cleaner bodies with short sleeves, `tears` on realHead).

## Voices (ElevenLabs via the MCP Flows tools, not the REST API: the API returns 402 for these voices on the free plan)
- Hamoudi: `EHjxqqpt8CoDmTRHAP7P` (Osama, Iraqi). Mama: `AHbaqQt1RVWdzjGu18Q4` (Leen; there is no Iraqi female voice, so write her lines in Iraqi spelling).
- `creative_generate_speech` with `eleven_v3`, `generations_count: 1`, audio tags like `[excited]`, `[shocked]`, `[angry]`. Download from `elevenlabsusercontent.com` (allowed host), trim silence with ffmpeg into `audio/lN.wav`, put the measured durations in `score.js` `vo`.

## Build + verify
```bash
cd studio/hamoudi-<topic>
node song.js && node engine/render.js stills 1 3 5 7 9 11 13     # review stills (read the PNGs)
node engine/render.js video && node engine/render.js mux       # ~75s for 13s
node engine/render.js verify                                   # every 'av' marker must be ✓
cp out/hamoudi-<topic>.mp4 ../../videos/hamoudi/
```
If `verify` fails, move the event in `score.js` (both sides follow). Put hits on a voice syllable or away from it, never 0.1s apart; impact frames should be a decaying flash, not a 2-frame invert.

## Rules
- Never publish or schedule without the user's OK (see NOTES.md).
- The user is Iraqi: replies in Iraqi dialect, short.

## Cinematic level (part 4+): `studio/hamoudi-fifa/`
- Cinematic 3D Hamoudi: Canva generate-image with `imageReferences` = his realistic sheet (media MAHcfjVOrc0) → waist-up 2x2 sheet with a controller (`assets/chars/h3_*.png`, keyed). Draw with `hamoudi3d()` (talk = breath/scale pulse, tint/rim/shade lighting).
- Look kit: `flare()` (anamorphic streak + ghosts), `glint()`, `bokeh()`, `cine()` (teal/orange soft-light grade + vignette), drawn rooms blurred for depth of field (`roomBG`).
- Real FIFA art: official FC 26 screenshots from `drop-assets.ea.com` (URLs found in the page source of www.ea.com/games/ea-sports-fc/fc-26; hosts allowed). Real flags: raw.githubusercontent.com/lipis/flag-icons (SVG loads in canvas).
- Render 2K: `node engine/render.js video --res 1440 && node engine/render.js mux --res 1440 && node engine/render.js verify --res 1440` (~5 min, run in background) → `out/<name>-1440p.mp4`.
- Canva free AI quota runs out after ~5 generations a day (generate-image and create-design both count): generate sheets first, export later.

## Packaging + retention (from the user's prompt pack: `docs/youtube-growth-prompts.md`)
- **Hook 0–1.5 s = the thumbnail.** The first frame is the in-video thumbnail; the first line must say exactly what it
  promises (no greeting, no intro, no music-only opening). Open on the most extreme beat (the price, the scream, the slipper).
- **Escalate with a specific number/detail** in the next beat (110,000 IQD, 2,000 dinar, 5 stars), so leaving feels like a loss.
- **One twist at the midpoint** that reframes everything (the bootleg disc boots; the "news" is Hamoudi), then the payoff
  line. End on the unexpected punch, never a summary or a "subscribe" card dressed as the ending.
- **Thumbnail frame brief:** one dominant emotion (shock / disbelief / curiosity), max 4 words of overlay, 2–3 colours
  with strong contrast (e.g. orange room + yellow text + red accent), the face big and off-centre against the game art.
- **Titles:** write ~10 with the mix (curiosity gap, number, high stakes, story, contrast), keep the Iraqi words people
  search (قراند / ببجي / كلاش + العراق / باب الشرجي…), score the best 3–4 with vidIQ `score_title`, ship the top one.
- **Series planning:** before a new arc, run prompt 3 (channel DNA of the top Iraqi gaming-comedy channel) and prompt 4
  (keywords) with vidIQ data; alternate search-anchored episodes (a game name people search every month) with
  entertainment swings (trend topics like GTA 6).
- **Data-backed plan:** `docs/strategy/hamoudi-growth-plan.md` (Dec 2026 vidIQ data): Iraq searches gta 6 271k,
  ps5 54k, روبلوكس 37k, ببجي 30k, ماين كرافت 26k. Competitor "سوالف طافية" (Iraqi cartoon shorts): best hits 8–17 s,
  title = character name + strong verb + ".." + hidden shock, hashtags #كوميديا_عراقية #اكسبلور #تحشيش_عراقي,
  posts 6:30 pm / 10 pm Baghdad. Follow the 30-day calendar there for the next episodes.

## Real-time 3D game world (part 7: `studio/hamoudi-roblox/`)
- For a game with no free official art (Roblox), build the world in three.js: `world3d/index.html` (vendored three r181 +
  RoundedBox, bloom, RoomEnvironment) exposes `window.renderAt(shot, t)`; `node world3d/capture.js <shot> <from> <to> 30 assets/game/<shot>`
  renders deterministic 1080x1920 JPG frames with headless Chromium (SwiftShader, ~1 s/frame). film.js plays them with `seq()`
  and draws the 2D game UI on top (chat box, leaderboard, stage pops).
- Blocky R6 avatars: Hamoudi (red tee, jeans, spiky hair), Mama (black abaya skirt, hijab box framing the face, gold trim,
  blue slipper in hand; sunglasses + crown for "pro" mode), canvas-texture faces, Arabic sprite nametags.
- Keep clouds well below the course (they bloom white when the camera passes near), bloom threshold ~0.97.
