# 🐈 Plan: "White Cat House" Hobonichi Techo A6 — Digital Gift Book for Suhani

> [!IMPORTANT]
> ## ⭐ v2 ADDENDUM (latest decisions — these OVERRIDE anything below that conflicts)
>
> ### A. Confirmed answers
> | Topic | Decision |
> |---|---|
> | Her birthday | **28 December** (born **2005**) → 28 Dec 2026 = **21st birthday**; 28 Dec 2027 also pre-marked. Birthday page gets a cake stamp, confetti on open, and a secret message. Age shown in her yearly index. |
> | Weekly spread | **Keep** (custom, in the same paper style). |
> | Paper sound | **Paper rustle on every page turn** (short, pitch/length varies with drag speed; muted by the music box mute toggle too). |
> | Build order | **Phase 1 = Login + Cover + A6 layout**, then pages, flip, ink, media. |
> | Reference photos | You supplied the real photos (cover front/back/spread, month, day, year-list pages). We use them as **the source of truth** (see section C). Copy them into `assets/ref/` in Phase 1; cover photos may be used as the cover texture (personal gift use). |
> | Credentials | Username/passcode are **never written anywhere in plain text** — not in the code, not in this plan, not in the repo (see section B). |
>
> ### B. Credentials & "change username / password" (no plaintext anywhere)
> - The source contains **only a salted hash** of the credentials: `PBKDF2-SHA256`, 310,000 iterations, random 16-byte salt, via `crypto.subtle` (WebCrypto). Hash is computed once by a local script on your PC (I will give you the file; the plain values are typed at that moment and are not saved to disk) and pasted in as constants.
> - The username and passcode are hashed **together** (`name.trim().toLowerCase() + "\u0000" + passcode`), so a leaked hash doesn't reveal either one individually.
> - **No hint button, no "forgot" text, no default values shown in UI.** After 5 wrong tries → 30 s cooldown (increasing).
> - **Change credentials (inside the book):** Settings (ribbon-tab ⚙) → *Change username / passcode* → asks **current** username+passcode → asks **new** username + new passcode (+ confirm) → we re-hash with a **new random salt** and store the new `{salt, hash, iterations}` in IndexedDB `meta`. Login checks IndexedDB first, falls back to the built-in hash. The plaintext only ever exists in the input fields and is cleared (`value=''`) right after hashing.
> - Not stored: no `localStorage` plaintext, no URL params, no console logs, no autofill-friendly `name` attributes (`autocomplete="off"`, `autocapitalize="none"`).
> - Honest limitation: on a public static site a determined person could brute-force the hash offline; the long passcode + 310k iterations makes that impractical, but this is still a "gift gate," not bank security. Her diary content lives only on her iPad.
>
> ### C. What the real reference photos tell us (fixes to the earlier plan)
> **The cover you pasted is the Original-size book with NO pen loops** — so drop the "butterfly pen-loop tabs" from v1 of the plan. Real details:
> - **Front:** bright red cloth cover, rounded outer corners, full art: a wavy-scalloped red border with tiny white/pink/blue flowers, pink grid wall, 3-storey dollhouse (yellow-green arched window with cat in bed, teal roof band, pink tower with blue roof, red teacup on chimney, white rabbit & cats around a red table, cat in a red coat at a teal-green door, white doves, white dog, **teal & cream checkerboard floor**), gold **"2027"** foil at bottom.
> - **Back:** yellow gingham wall in a wavy blue ribbon frame, navy bookcase-house with cats/rabbit and flowers, small **"Yumi Kitagishi"** + **"HOBONICHI"** logos bottom-right, tiny cat logo.
> - **Spine (open cover flat):** red with a small **diamond emblem** (cat logo) in the middle; back cover and front cover art are continuous across the spine.
> - **Ribbons (bookmarks):** **navy** and **cream/ivory** (not pink/red), long, flat, hanging below the book.
> - **Open book:** page block white with a **thin red cloth edge** all round, page corners slightly rounded, inner red cover visible as a narrow border.
> - **Inside pages (colour theme is soft sage/grey-green, not purple):**
>   - **Month spread (Nov):** each page = 3 columns × 5 rows of big boxes (Mon Tue Wed | Thu Fri | Sat Sun), weekday header strip (Japanese kanji + English: `月 MON`, `火 TUE`, `水 WED`, `木 THU`, `金 FRI`, `土 SAT` grey cell, `日 SUN` **red cell**), day numbers top-left of each box, **Saturday cells light grey, Sunday cells light salmon**, left month tab block "NOV" (grey rectangle, top-left) with tiny year/week label, faint grid inside boxes, light time-ticks along the left edge, small red marker for special days, next/previous-month days in grey.
>   - **Month intro page (left page of a month, Nov 11 view):** big month name (`NOVEMBER`) + number at top-left in soft green, big blank area (a "notes/photo" page), subtle vertical sage band at the left edge.
>   - **Daily spread (Nov 6/7 & Nov 1):** top-left **date box** with outline: `NOV` small, **big day number**, weekday cell (`SAT` / `SUN` / `MON`), **moon-phase circle** + moon age; **sage-green** text. A **filled green month-tab square** (`11`) on the outer edge at the right-lower area; checkbox column at top-right; **24h timeline** (`6 9 12 15 18 21 24 3` ticks) on the left; **3.7 mm sage-grey grid**; bottom **quote block** in green small text + attribution line; **mini calendar** at bottom-right with the day boxed. Sunday date box = solid green fill with white day name.
>   - **Year list pages (Aug–Nov):** four vertical columns (month names on top, `08 09 10 11` numbers right), each a **list of 28–31 rows**: day number + weekday letter (`月 M`, `火 T`…) with **Sat grey blocks and Sun red blocks**, left time ticks, month name at top. Page header `2027`.
> - **Colour tokens (sampled by eye from your photos):** cover red `#E8321E`, cover pink `#F3A6C0`, teal `#2F7F8C`, mustard-green `#C9C23B`, navy `#1F2B4D`, cream ribbon `#E9DFC4`, sage text `#6FA188`, grid `#C9D6CD`, Sat `#D5D8DB`, Sun `#F7B9A8`, Sun header `#E5412B`, paper `#FBFBF8`.
>
> ### D. 🎵 3D MUSIC BOX (rebuild of `what.html`) — only 2 songs
> Existing `what.html` is a small CSS-3D cube + WebAudio plinks. It gets **fully rewritten** as a proper 3D object.
> - **Tech:** `three.js` (ES module from a pinned CDN or vendored in `js/vendor/three.module.js` so it works offline) → single `<canvas>` overlay modal (opens from a floating "♪" button and from the cover). 60 fps on iPad Air M2, `devicePixelRatio` capped at 2, `antialias:true`, `ACESFilmic` tone mapping, soft shadows.
> - **Model (procedural, no external assets):** wooden music box (rounded box with brass hinges), **lid that opens** with a spring ease, red velvet interior, **steel comb with 30 tines** (lights/vibrates when its note plays), brass **cylinder with pins** that rotates at the song tempo and each pin plucks the correct tine, a tiny **ballerina cat** figurine spinning on a pole, **winding key** you can twist (drag) to wake it up, gold-dust particles + floating notes `♪` rising when playing, warm point light + soft environment (`RoomEnvironment`). Pencil/finger orbit with `OrbitControls` (damped, limited polar angle, pinch zoom).
> - **UI:** 2 big round buttons (title cards) → **① JUJUTSU KAISEN THEME** and **② HARRY POTTER THEME (Hedwig's Theme)**, play/pause, scrubber showing the full length, loop toggle, volume, mute (also mutes paper rustle). The cylinder & ballerina follow the song's progress, song plays **start → finish in full**.
> - **"Fully played" audio — honest implementation:**
>   1. **Primary:** a sequencer in `js/music.js` plays each song **end-to-end** as a **music-box style synthesis** (WebAudio: sine+triangle partials with fast decay and slight detune, convolution reverb for the wooden-box tail), driven by a **note array per song** (`[time, midi, duration, velocity]`) — the full melodies written out bar by bar (Hedwig's Theme in 3/4 with the celesta-style melody + bass; JJK theme as the main melodic motif of the opening/ending theme arranged for music box). Tempo and key stored in the data so the cylinder pins are generated from the very same notes.
>   2. **Optional upgrade ("real recordings"):** if you drop your own files at `assets/music/jjk.mp3` and `assets/music/hedwig.mp3`, the player prefers them automatically (`<audio>` + `AnalyserNode` for tine lights). **I will not download or commit commercial recordings myself** (copyright), so I'll ship the synthesized arrangements and the drop-in slot.
>   3. iOS Safari needs a user gesture to start audio → the "Open my book" / ♪ tap unlocks the `AudioContext`; `visibilitychange` pauses the music, `audioSession`/`mediaSession` metadata shows the title on the lock screen.
> - **Files:** `js/music/musicbox3d.js` (scene), `js/music/songs.js` (note data), `js/music/player.js` (sequencer/audio), `css/musicbox.css`. `what.html` is kept only as a reference and then deleted.
>
> ### E. Updated Phase list (replaces §9 order)
> 1. **P1 – Foundation + A6 geometry** (split files, `--mm` unit, PWA, copy reference photos to `assets/ref/`).
> 2. **P2 – Login** (gift UI, PBKDF2 hash check, cooldown, hidden Change-credentials flow).
> 3. **P3 – Cover** (real cover art from your photos as textured 3D front/back + spine diamond, navy & cream ribbons, rounded corners, cloth/twill overlay, open animation).
> 4. **P4 – Inside pages** per section C (year list, month spread, weekly spread (custom), daily spread, notes) — pixel-compare against your photos.
> 5. **P5 – Page flip + paper rustle** (WebAudio noise burst filtered, 180–350 ms, velocity-scaled).
> 6. **P6 – 3D Music box** (section D).
> 7. **P7 – Ink engine** → 8. **Media styles** → 9. **Persistence/backup** → 10. **Polish & deploy**.
>
> ### G. 🎵 Songs update (supersedes "only 2 songs" in D)
> Three real recordings are now in `asset/music/` (folder is `asset`, singular): `harrypottersthemesong.mp3` (~650 KB), `jujutsukaisenthemesong.mp3` (~648 KB), `spyxfamilythemesong.mp3` (~483 KB). So **no synthesized arrangement is needed** — the 3D music box plays these files in full.
> - Music box has **3 title cards**: Harry Potter · Jujutsu Kaisen · Spy x Family. She taps one, the lid opens, the cylinder turns, the song plays start→end; then it stops (or loops/next, toggle).
> - Playback: `<audio>` elements fed into a WebAudio `AnalyserNode` → drives tine glow, cylinder speed, ballerina and floating notes in real time. Preload `metadata` only (iPad data friendly), pause on `visibilitychange`, MediaSession lock-screen title.
> - Last-played song and volume are remembered (see H).
> - Files are small (<1 MB) so they are committed to the repo and hosted free on GitHub Pages (mind copyright: fine for a private gift, but the repo is public — consider making the music folder load only after login, or switch hosting to a private repo later).
>
> ### H. ☁️ Free online database + how the diary saves + "resume where she left"
> **Chosen service: Supabase (free tier)** — sign up with **email or the GitHub account you made for her, no phone number, no card**. Gives Postgres DB (500 MB), Auth, file Storage (1 GB), all free.
>
> **Important correction to the idea "DB stores the password":** we will **not** store the passcode in a table (that would be plaintext-risky). Instead we use **Supabase Auth**, which stores only a **bcrypt hash** server-side. The login screen's username+passcode map to an Auth account: email = `sha256(username)@suhanibook.app` (derived in the browser, so the username is never written anywhere), password = passcode. "Change username/passcode" calls `supabase.auth.updateUser(...)`. Email-confirmation is turned OFF for this project (single private user).
>
> **Tables (Row-Level Security: only `auth.uid()` can read/write own rows):**
> ```
> pages     (user_id, page_id text, data jsonb, updated_at timestamptz, PRIMARY KEY (user_id, page_id))
> media     (user_id, id uuid, page_id, storage_path, style jsonb, created_at)
> settings  (user_id PRIMARY KEY, last_page_id text, last_view text, bookmarks jsonb,
>            tool_prefs jsonb, last_song text, updated_at)
> Storage bucket: "photos" (private, RLS by user folder)
> ```
> The public **anon key** goes in the JS (it's designed to be public; RLS is what protects the data). The **service key is never put in the repo**.
>
> **How every day's writing gets saved (offline-first, 3 layers):**
> 1. **Instantly on the iPad:** every pen stroke/photo change is written to **IndexedDB** on `pointerup` (debounced 400 ms) → nothing is lost even with no internet.
> 2. **Sync queue:** each changed page is added to an outbox; when online (and every 15 s, on page-turn, on `visibilitychange:hidden`) we **upsert** just those pages (strokes JSON, compressed) to Supabase `pages`. Photos upload to Storage once, then only their path is referenced. Last-write-wins by `updated_at` per page.
> 3. **Restore:** on a new/cleared device after login, pages + settings are pulled down into IndexedDB (lazily: current month first, rest in background). So Raghav-proof backup is automatic; the manual export stays as a second safety.
>
> **Opens exactly where she left (resume):**
> - On every page turn / tab switch / app hide we save `{ page_id, view (year/month/week/day), spread index, which ribbon is open }` to `settings.last_page_id` (local immediately, cloud in the background).
> - After login: read local `last_page_id` (instant) → if the cloud copy is newer, use it → **cover opens straight to that spread** (skip to the exact page, with the ribbon lying there). If none (first time) → opens on today's date (or her birthday page on 28 Dec).
> - Optional "Jump to today" button + two ribbons act as manual bookmarks.
>
> **Free-tier gotchas & fixes:** Supabase **pauses a free project after ~7 days of no activity** → add a tiny **GitHub Action cron (every 3 days)** that pings the DB; app also works fully offline from IndexedDB if the project is paused. Storage 1 GB ≈ 500+ compressed photos (we resize to ≤2000 px WebP).
>
> ### F. Fix to the real-book facts in §1.1
> Your photos are the **HON-style Original (A6) layout in sage-green** with navy+cream ribbons; the earlier plan's "purple month tab" and "pink/red ribbons" and "pen-loop tabs" are **wrong for this cover** and are superseded by section C.

---

> Target device: **iPad Air 13" (M2)**, Safari, landscape, Apple Pencil (Pencil Pro / USB-C), hosted on GitHub Pages.
> Source file today: `index.html` (2,735 lines, single file, Tailwind CDN, IndexedDB, canvas ink).

---

## 0. Audit of what exists vs. what you asked for

| Area | Current state (from code + screenshot) | Problem | Target |
|---|---|---|---|
| Book model | "Hobonichi Techo **HON A5** — Life Book", `aspect-[148/210]`, spread `296/210` | Wrong book. She has the **Original A6** | A6 Original: page 105×148 mm, spread **210×148 mm** (1.419:1) |
| Cover art | Hand-drawn SVG of a house (lines ~550–880) | Doesn't match Yumi Kitagishi's gouache art | Rebuild art closer to the two reference photos (red felt-like cover, scalloped pink-wave border, dollhouse windows, white cat, pen-loop tabs, 2 ribbon bookmarks) |
| Login | Small desktop-style card, red grid header, text says A5, has "Set Custom Credentials" and "Show Gift Key Hint" exposed | Looks like a web form, not a gift; credential editor visible to anyone | Full-screen iPad-landscape "unwrap the gift" experience (section 3) |
| Sections | Yearly / Monthly / Weekly / Daily tabs | Layout is A5-HON style | Re-spec to A6 Original pages (section 4) |
| Ink | Canvas strokes, fountain pen, erasers, colors | Needs real-pen feel + Pencil-specific tuning | Section 6 |
| Storage | IndexedDB `pages` + `meta`, localStorage for creds | Safari can evict; no backup; creds trivially readable | Section 8 |
| Photos | Resizable/rotatable/draggable photo, sticky notes | Few "styles" | Section 7 (washi tape, Polaroid, stamps, masks, stickers) |
| Page turn | CSS `rotateY(±6deg)` fade | Not a real page turn | Section 5 (curl turn, thread-bound page stack, shadows) |

> [!IMPORTANT]
> **Real-book fact:** the Hobonichi **Original A6 has NO weekly pages** (that's the *Weeks* / Cousin line). You asked for years → months → weeks → days, so we will **keep a custom "Week" spread** as a gift-only addition, styled in the same paper language. Everything else mirrors the real Original.

---

## 1. Research: what the real book is

### 1.1 Hobonichi Techo Original (A6), 2027
- **Page size:** A6 = 105 × 148 mm. Open spread 210 × 148 mm. Thickness ≈ 15 mm, ≈ 195 g.
- **Paper:** Tomoe River 52 gsm — extremely thin, slightly translucent, smooth, takes fountain-pen ink with sheen/"shading", ink looks **darker and glossier where it pools**, slight show-through of the reverse side, subtle crinkle/ripple of the page.
- **Binding:** thread-sewn, lies **flat 180°**, so there's a visible *gutter* with a slight shadow, no hard hinge. Page edges are thin and stacked (hundreds of pages = a fat page block with lined edge).
- **Grid:** **3.7 mm** light-grey square grid (monthly calendar uses a 3.45 mm-ish grid), printed in pale grey-blue.
- **Order of content** (what our book should contain, in this order):
  1. Yearly calendar (2026-2027-2028) + yearly index (with an "important days / goals" block)
  2. **Monthly pages** Dec 2026 → Mar 2028 (we ship **Dec 2026 → Dec 2027** + Jan–Mar 2028 optional)
     - Left: monthly calendar (Mon-start grid, Sundays/holidays red, Saturdays blue-grey) and note area
     - Right: monthly schedule list (day number + weekday, one line per day)
  3. **Daily pages** Jan 1 → Dec 31 2027: **one day per page** (two days per spread)
  4. Back matter: free grid memo pages, info pages (we do: "Our memories", "Wish list", "Photos")
- **Daily page anatomy** (see photo 3, spread Oct 20/21):
  - Top-left **date box**: month number small (`10`), **big day number** (`20`), weekday kanji/Latin (`水` / `WED`), moon-phase icon + moon age (`29`), small line with lunar date/holiday under it.
  - Top-right: **checkbox column** (5 small squares) for to-dos.
  - Left margin: **24-hour timeline** (`6, 9, 12, 15, 18, 21, 24, 3` with dotted ticks) — the rest of the page is free 3.7 mm grid.
  - Bottom: **daily quote** (small, ~6–7 pt, in the page footer area, 3–4 lines, with attribution line).
  - Bottom outer corner: **mini month calendar** (current week/day highlighted).
  - Outer edge: **month tab** (coloured block with month number, e.g. purple `10`) that steps down the edge through the year.
  - Pages are **white/off-white** with slight warmth; grid very light.
- **Cover "Yumi Kitagishi: White Cat House" (from your photos & Hobonichi page):**
  - Deep **cherry red** base with a **wavy pink scalloped border** and tiny pink/white flowers all around.
  - Front: a 3-storey dollhouse cutaway — upper floor with cat/teddy bear in beds & a dormer window, middle: a cat painting at an easel (green room), bottom: purple stage-like room with animals, a pink arched front door with steps and a **white poodle/cat** by the stairs. Tiny signature text bottom-right ("Hobonichi 2027 / HOPE YOU HAVE A WONDERFUL DAY").
  - Back: cream/yellow facade, pink dormer with arched windows, **blue arched double door** with a black cat on the doorstep, window boxes with flowers, balloons window on the far edge.
  - **Spine/edge:** a vertical **pen-loop tab** ("butterfly stopper") with embroidered Tyrolean tape — red base, pink/yellow/navy flowers & green leaves — on the **front-right** and a second one on the left of the back; they overlap when the cover is closed.
  - **Two ribbon bookmarks (sori)**: one **pink**, one **red**, long, hanging out from the bottom of the spine, tips cut straight.
  - **Interior:** pale mint/green wallpaper motif on pockets, **red cloth** frame around the pages, pockets (card pockets) top & bottom with stitched edges, red thread **stitching** visible all around the cover (orange-red topstitch).
  - Texture: **fabric/twill weave**, matte, painted-gouache look — we must add a subtle twill noise + stitching shadows to feel like cloth, not flat vector.

### 1.2 Real-pen behaviour we must imitate
- **Fountain pen on Tomoe River:** thin line, ink sits on top, **wet edge darker than centre**, pools darker at stroke start/stop (blobs), slow strokes are **thicker & more saturated**, fast strokes thin/lighter.
- **Gel/ballpoint:** constant width, slight start/end dot, little pressure variance.
- **Pencil / mechanical pencil:** grainy graphite, lighter with low pressure, builds up when overdrawn.
- **Highlighter (Zebra Mildliner style):** translucent chisel stroke, `multiply` blend, doesn't hide grid.
- **Eraser:** removes whole strokes or partial segments (Pencil double-tap/squeeze toggles it).

---

## 2. Tech decisions (keep it one-folder, zero backend, GitHub Pages)

| Concern | Decision |
|---|---|
| Structure | Split single 2,735-line file into: `index.html`, `css/book.css`, `js/{main,state,db,book,pages,ink,media,flip,audio}.js`, `assets/` (cover art, textures, fonts). ES modules, no build step. |
| CSS | Keep Tailwind CDN only for quick utilities **or drop it** and ship hand-written CSS (faster load on iPad, no flash). Recommended: **drop Tailwind** → CSS variables + a few classes. |
| Fonts | **Self-host** (works offline): Cormorant Garamond (titles), Inter/SF-like system for UI, **Kalam** or a handwriting font for notes, Noto Sans JP for the Japanese weekday/quote look. |
| Rendering of pages | HTML/CSS for the printed layer (crisp at any zoom), **2 canvases per page** for ink (see §6), DOM layer for photos/stickers. |
| Storage | IndexedDB (pages, strokes, media blobs) + `navigator.storage.persist()` + JSON/zip export/import (§8). |
| PWA | `manifest.webmanifest` + service worker so "Add to Home Screen" gives a **full-screen app with no Safari bars** and offline use. Biggest quality win on iPad. |
| Perf target | 120 Hz ProMotion on iPad Air? (Air is 60 Hz; target steady **60 fps** while inking and flipping). |

---

## 3. Login screen ("the gift" experience) — iPad Air 13" landscape

**Viewport to design for:** 1366 × 1024 CSS px landscape (also supports portrait 1024 × 1366). Use `100dvh`, `env(safe-area-inset-*)`, `viewport-fit=cover`, `touch-action: manipulation`.

### 3.1 Concept
Instead of a form card: a **wrapped gift** → a lit desk with the **closed White Cat House book** lying on a cream linen/paper desk, a tiny cat peeking. She sees the book, a **tag** ("For Suhani 🐾 — Happy Birthday") and a **pen-loop with a lock**. She enters her details on the **elastic band / tag**, the cover **opens** into her book (continuity into §5).

### 3.2 Layout (landscape)
- Left 45%: floating closed book (front cover, soft shadow, slow idle "breathing" tilt using `deviceorientation` / pointer parallax, tiny sparkles).
- Right 55%: a **paper tag / notecard** with 2 fields:
  - `Name` (autofocus off — iPad keyboard shouldn't pop up on load)
  - `Our secret word / date` (4–6 digit passcode as dots, or a word).
  - Primary button: **"Open my book"** (red, rounded 14 px, 56 px tall — ≥ 44 pt touch target).
  - Small hint link: "Forgot? Ask Raghav 💌" → reveals the hint after 2 failed tries (not before).
- **Remove from the public screen:** "Set Custom Credentials", "Show Gift Key Hint" always visible, and the title text `happybirthdaysuhaniii`. Credentials are set in a hidden **Settings → Account** inside the book after login.
- Wrong password: tag **shakes**, the cat on the cover blinks sadly, haptic-like animation (iOS Safari has no `vibrate`).
- Success: confetti burst (canvas, 1.5 s), cover **unlatches the pen-loop**, book scales up and rotates to open (§5.1).
- Birthday touches: a small typed message "Happy Birthday, Suhani 🎂" with a handwriting-reveal (SVG `stroke-dashoffset`) + soft music box tune on first unlock (user-gesture-gated audio, mute button).
- Colour palette from the cover: `#D8261D` (red), `#F5A9B8` (pink), `#F6EBD3` (cream), `#6BA978` (green), `#2B3A67` (navy ink), `#FFF9EE` (paper).

### 3.3 Security reality check
> [!WARNING]
> This is a static site on a **public** GitHub repo: the passcode check happens in JavaScript, so anyone who views source can see/bypass it. It is a **sweet gate, not real security.** Mitigations: store only a **SHA-256 hash** (WebCrypto) of name+passcode, **no plaintext hint in source**, keep her private content **only in her iPad's storage** (never in the repo). If you later want real protection → use Cloudflare Pages + Access, or a private repo on Cloudflare Pages.

---

## 4. The book content (A6 Original spec → our pages)

### 4.1 Geometry / scale
- Define 1 design unit = **1 mm**. Page = **105 × 148**, spread = **210 × 148** inside a CSS container using `aspect-ratio: 210/148` and a CSS variable `--mm` = `bookWidthPx / 210`. All font sizes/grids derived from `--mm` so everything scales perfectly.
- **iPad Air 13" landscape** (1366×1024): spread height ≈ 880 px → `--mm ≈ 5.95 px`; grid cell 3.7 mm ≈ **22 px** (comfortable for Pencil writing, ~7 lines/inch equivalent). Cover/frame adds ≈ 4 mm margin on each side → total book ≈ 1,300 × 910 px, fits without scroll. Portrait mode → show **single page** (105×148) with swipe, same code.
- Paper is **drawn with CSS** (`background-image` of two repeating-linear gradients, grid colour `#d9dde3` @ 0.7 alpha, 0.5 px lines, crisp on Retina using `devicePixelRatio`-aware pattern).

### 4.2 Section breakdown (what the user navigates)
| Section | Pages | Contents |
|---|---|---|
| **Cover & inside cover** | 2 | Pockets, "This book belongs to Suhani", birthday dedication page from Raghav |
| **Years** | 2 spreads | 2026/2027/2028 year calendars; **Year index** (12-row grid with 2027 events, birthdays, goals) |
| **Months** | 13 spreads (Dec 2026 → Dec 2027) + Jan–Mar 2028 | Left = calendar grid (Mon–Sun, Sun red, Sat grey-blue, **✨ her birthday & special dates pre-marked**), Right = month schedule (1 row per date) |
| **Weeks (custom)** | 52–53 spreads | Mon–Sun, 7 horizontal bands with 3.7 mm grid, week number, mini-month, "this week's focus" box |
| **Days** | 365 pages (183 spreads) | Full daily page anatomy from §1.1 |
| **Free notes** | 6–8 pages | Blank grid, dot grid, "Our memories", "Wish list" |
| **Back pockets** | — | Digital "pocket": folder for photos/voice notes that don't belong to a date |

### 4.3 Daily page details (to be dot-perfect)
- Date box: month digits small (Cormorant), day numeral large (Cormorant, ~28 pt equiv), weekday in **Latin + JP** (`水 WED`), **moon phase icon** (computed — use the Conway/Synodic algorithm, no API) + **moon age**.
- Check column: 5 tappable boxes → drawn tick in pen style, saved per page.
- Time axis: tick labels `6 9 12 15 18 21 24 3` (JP-style numerals in small grey-blue), dotted tick per hour; left of the grid.
- Daily quote: ship a curated list of **365 short quotes** (cat/kindness/cosy themes, original/public-domain or written by Raghav — *don't copy Hobonichi's copyrighted daily quotes*). Option: leave tiny space for Raghav to write a **personal message per day** (secret messages that unlock on that date!).
- Mini calendar at bottom corner showing the month with today highlighted.
- Edge month tabs: stepped coloured tabs on right edge of the page block (and left edge of the left stack) like real divider tabs; tap → jump to that month.
- Special days (her birthday, anniversaries, festivals) get a tiny hand-drawn stamp.

### 4.4 Navigation
- Bottom floating **tool dock** (pen, pencil, highlighter, eraser, photo, sticker, undo/redo, bookmark, jump-to-date).
- **Ribbon bookmarks:** the pink & red ribbons are real draggable objects: tap a ribbon end to "save my place" (stores a page id), tap again to jump. Visible hanging out under the page block.
- **Jump to today / date picker** (calendar popup), swipe edge to flip, **tap a month tab** to jump, page-slider "scrubber" along the bottom showing months.
- Show **page number & date** in the footer margin only for orientation (like pencilled edge numbers).

---

## 5. Opening, page-turn, realism

### 5.1 Cover open (1.2 s)
1. Closed state: **front cover** with pen-loop tab (right) and ribbons dangling (CSS 3D, ribbons are 2 SVG paths animated by a little **spring/pendulum** — code already has `triggerThreadImpulse`, reuse).
2. On unlock: pen-loop tab **slides off**, cover pivots **left around the spine** (`transform-origin: left`, `rotateY(0 → -178°)`, `perspective: 2200px`, `backface-visibility: hidden`), the inside cover (red cloth + mint pocket) is the back face.
3. Book translates to centre as it opens so the open spread is centred on screen; page block drops its **thickness shadow**.
4. Ease: `cubic-bezier(.22,.8,.24,1)`, plus a **soft "foomp" sound** (optional).

### 5.2 Page turn — make it feel like Tomoe River
Approach (best fidelity/perf balance): **a per-leaf 3D flip with a curl simulated via a mesh of vertical strips** (or WebGL).
- **Option A (recommended): DOM strips.** Split the turning leaf into ~24 vertical slices; each gets `rotateY` increasing by a bend factor → page **curves** as it lifts (like a thin sheet). Add a moving **gradient shadow** on the page below and a **highlight** on the curl. Paper is thin so **make the leaf slightly translucent** (show faint reverse-side ink mirrored — signature Tomoe River look).
- **Option B (stretch):** a small **WebGL** quad-mesh shader (Safari 17 supports WebGL2) with vertex bend + real shadowing. Use only if Option A < 60 fps.
- **Interaction:**
  - **Drag from the outer edge/corner** with finger → leaf follows pointer, releases to complete/cancel based on velocity & 50 % threshold (spring physics, `requestAnimationFrame`).
  - Tap right/left margin → automated turn (≈ 650 ms).
  - Multi-page **fast-flip** when jumping months: rapid sequence of 4–6 leaves flicking, then land.
  - **Pencil touches never turn pages** (use `pointerType === 'pen'` for ink and `'touch'` for page-turn gestures) → palm rejection and accidental flip-proof.
- **Page block thickness:** left/right stacks drawn as many 1 px lines; thickness decreases on the side we've read, grows on the unread side (`box-shadow` stacked + `repeating-linear-gradient`).
- **Gutter:** centre shadow gradient (dark → transparent 7 mm each side), plus a **tiny thread-stitch** line at the exact middle.
- **Ambient detail:** subtle paper noise (SVG `feTurbulence` baked to a 256 px tile, reused), slight page-edge cream tone, very faint reverse-side show-through.

---

## 6. Ink engine — "pen feels real" on iPad

### 6.1 Input handling (Safari / iPadOS)
- Use **Pointer Events**: `pointerdown/move/up/cancel`, `pointerType === 'pen'` → ink; `'touch'` → page flip / pan / pinch; `'mouse'` → ink (for testing on laptop).
- `touch-action: none` on ink canvas; `event.preventDefault()`; CSS `-webkit-touch-callout: none; user-select: none`.
- **`getCoalescedEvents()`** → 240 Hz Apple Pencil samples (smooth fast lines) and **`getPredictedEvents()`** → draw 1–2 predicted points ahead and erase them on next frame (lowers perceived latency).
- Read **`pressure`**, **`tiltX/tiltY`**, **`altitudeAngle/azimuthAngle`** (Safari exposes them); **hover** (`pointerType==='pen'` with `buttons===0` hover events on M2 iPad Air + Pencil Pro/hover) → show a tiny **nib preview ring** under the pencil tip.
- **Pencil Pro squeeze / double-tap:** Safari doesn't expose these → provide an on-screen **eraser toggle**, and for hover-less iPads still works.
- **Palm rejection:** while a pen is "active" (pointerdown/move within 500 ms), ignore touch pointers on the ink layer.
- Low latency: `canvas.getContext('2d', { desynchronized: true, alpha: true })` (Safari ignores gracefully), render the **active stroke on a separate "live" canvas** and commit to the **"settled" canvas** on pointerup (so we don't redraw the entire page each frame).

### 6.2 Stroke model & smoothing
- Stroke = `{tool, color, size, points:[{x,y,p,t,tx,ty}], seed}` stored with **normalised coords (0–1 of page)** so it is resolution-independent (already how the file stores it).
- Smoothing: **One-Euro filter** (reduces jitter at slow speeds, low lag at speed) → Catmull-Rom → quadratic Bézier midpoints.
- Width: `w = base * f(pressure) * g(speed) * h(tilt)`; low-pass the width so it never jumps.
- Draw as a **variable-width polygon** (left/right offset outlines) rather than segments of `lineTo` with changing `lineWidth` (avoids joins/gaps) — or stamp circles along path with spacing = 0.25 × width for the soft tools.

### 6.3 Tool recipes
| Tool | Look & feel |
|---|---|
| **Fountain pen** (default) | Base 1.6–2.4 px (0.35–0.5 mm real equiv). Pressure 0.3–1.0 → 55–130 % width. Slow = thicker, fast = thinner (speed factor ±18 %). **Wet-edge effect:** draw stroke twice — outer at 100 % alpha .55 darker colour, inner 85 % width lighter → darker rim. **Ink pooling:** at stroke start & end & when speed ≈ 0, stamp a small radial-gradient blob (+10–20 % width, 0.35 alpha). **Shading:** `colour ± 6 % lightness` modulated by a low-freq noise keyed to `seed` + stroke speed. Slight sheen: 1 px highlight gradient on thick strokes. Composite `multiply`. |
| **Gel pen (0.38)** | Constant width, round caps, very small pooling at start, opaque. |
| **Pencil (HB/2B)** | Texture: stamp with a small **grain mask** (offscreen canvas noise tile 128 px, `destination-in`), alpha 0.15–0.7 by pressure, tilt → wider & lighter (side of lead). |
| **Mildliner highlighter** | 6–10 px chisel (rotated rectangle stamp, 45°), alpha 0.35, `globalCompositeOperation: multiply`, drawn **under** pen strokes (separate underlay canvas) so text stays dark. |
| **Eraser** | Stroke-eraser (remove whole stroke on hit) + **Pixel eraser** (`destination-out`) toggle. |
| **Colours** | Palette tied to Hobonichi-friendly inks: Tsuki-yo blue-black `#1e3a5f`, Sepia `#6b4a2f`, Rose `#c2445c`, Forest `#2f5d46`, Plum `#6a3d73`, Black `#232323`, plus custom picker; saved "favourite colours" row. |
| **Line stabilizer** | slider 0–10 → One-Euro `mincutoff`. Helps handwriting & drawing. |

### 6.4 Canvas architecture per page
- `underlayCanvas` (highlighter) → `inkCanvas` (settled strokes) → `liveCanvas` (current stroke) → DOM media layer is **between underlay and ink** (so pen writes **over** photos/stickers; stickers can also be set "on top" via z-order option).
- Canvas pixel size = `cssSize × min(devicePixelRatio, 2)`; re-render on resize/orientation change; offscreen cache bitmap per page to make page-turn flip texture instant.
- Page-turn uses a **bitmap snapshot** (`html-to-canvas` is expensive → instead composite: printed layer is static CSS, so snapshot only the ink canvas + render media layer as `<img>` clones) for smooth 60 fps.

### 6.5 Undo/redo
- Per-page stack of operations (add stroke, erase stroke, add/move/delete media), cap 200 ops, `Cmd+Z` support and on-screen buttons; **two-finger tap = undo, three-finger tap = redo** (iPad convention).

---

## 7. Photos & media (custom styles)

### 7.1 Adding
- Button **"+ Photo"** → `<input type="file" accept="image/*" multiple>` (iPad opens Photo Library / Files / Camera). Also support **drag-and-drop** from Files / Photos (Split View) and **paste**.
- Process: read → fix **EXIF orientation** (`createImageBitmap(file, {imageOrientation:'from-image'})`) → downscale to max **2000 px long edge**, WebP/JPEG q=0.85 (HEIC → decoded by Safari, re-encoded) → store **Blob in IndexedDB** (not base64) + a **512 px thumbnail**.
- Optional **colour treatment** (applied at render, non-destructive): *Original, Warm film, B&W, Faded, Vintage sepia, "Hobonichi print" (slight desaturate + grain).*

### 7.2 Styles ("frames")
1. **Polaroid** — white border (thick bottom), handwritten caption field, small tilt, soft drop shadow.
2. **Washi-tape corners** — 2 translucent tape strips (several patterns: pink gingham, cat paws, floral, kraft, checkered green) at randomised angles.
3. **Masking tape strip** across top.
4. **Photo-booth strip** (3-4 photos stacked vertically with white border).
5. **Stamp / postage** with perforated edge (CSS mask with radial-gradient holes) + postmark.
6. **Scalloped / wavy** border (matches cover!), **Circle**, **Heart**, **Cat-head**, **Arch window** mask shapes (SVG `clipPath`).
7. **Film strip** (sprocket holes).
8. **Torn-paper edge** (SVG turbulence displacement mask).
9. **Sticker (die-cut)** — outer white offset outline + shadow (CSS `drop-shadow` ×4 for the outline).
10. **Free (no frame)** with soft rounded corners.
- Controls on selection: **drag, pinch-resize, two-finger rotate (iOS gesture), snap-to-grid toggle (3.7 mm), bring-forward/back, duplicate, delete, flip, opacity, frame style picker, tape picker, caption edit, lock**.
- Shadows should be **very slight** (photo is *stuck onto* thin paper) + a faint **paper emboss** offset on ink-through (page appears to dent slightly under photo — a 1 px blurred inner-shadow).

### 7.3 Stickers & text
- Built-in **sticker pack** drawn as SVG to fit the cover: cats, flowers (from loop tape), little houses, stars, hearts, cake, balloons, ribbons.
- **Text box** (Kalam / handwriting fonts), **date stamp**, **washi label**.
- **Voice note / sticky memo** (stretch): 20-s `MediaRecorder` audio chip stored as blob. *(Safari supports MediaRecorder from 14.1.)*

---

## 8. Data model & saving ("how data of each page gets saved")

### 8.1 IndexedDB (DB v3, `suhani_hobonichi_a6`)
```
stores:
  meta      { key, value }                  // creds hash, settings, bookmarks, lastPage, tool prefs
  pages     { pageId (key), updatedAt, strokes[], media[], checks[], text{}, version }
  blobs     { id (key), type, blob, thumb, w, h, createdAt }   // photos/audio
  history   { id, pageId, ops[] }           // optional undo persistence
```
- **pageId scheme:** `year-2027-0`, `month-2027-03-L|R`, `week-2027-W14`, `day-2027-03-27`, `memo-12` (stable, human-readable → easy migration & export).
- **Save policy:** debounce **400 ms after last change** + **immediately on `pointerup`, page turn, `visibilitychange:hidden`, `pagehide`**. Writes are small (only that page's record) → never lag.
- **Migration:** existing DB is `happybirthdaysuhaniii_2027_db` with A5 pageIds (`monthly-2027-…`). Write a one-time migrator (or start fresh — since nothing is used yet **start fresh is fine**).
- **Persistence:** call `navigator.storage.persist()` and show a "Add to Home Screen so Safari never clears your diary" banner on first login. (Safari ITP can delete script-writable storage after **7 days of non-use in a tab**; **installed home-screen web apps are exempt**.)
- **Backup (very important):**
  - **Export** → single `.zip`/JSON (pages + blobs) via "Save backup" → Files/iCloud.
  - **Import** to restore.
  - **Auto-reminder** every 30 days ("Save a backup 💾").
  - Optional later: **cloud sync using the GitHub repo itself** (private repo + fine-grained token) so *Raghav can see/backup*, or a tiny free backend (Supabase/Firebase). Out of scope for v1 — noted as phase 6.

### 8.2 Stroke compression
- Points quantised to 16-bit ints in a typed array → base64/Blob; 1 page of dense handwriting ≈ 40–150 KB; 365 pages ≈ < 55 MB worst case — fine.

---

## 9. Implementation phases (suggested order)

| # | Phase | Deliverable | Verify by |
|---|---|---|---|
| 1 | **Foundations** | Split files, A6 geometry (`--mm`), tokens/palette, fonts, PWA manifest & icons | Layout matches 210×148 in iPad Simulator-size window (1366×1024) |
| 2 | **Login** | New gift-style login (§3), hashed passcode, shake/confetti, hidden settings | Screenshot at 1366×1024 and 1024×1366 |
| 3 | **Cover art** | SVG/CSS rebuild of front/back cover, twill texture, stitching, pen-loop tab, 2 ribbons, inside pockets | Side-by-side with the reference photos |
| 4 | **Pages** | Year, Month, Week, Daily templates exact to §1.1/§4.3; moon phase; mini calendars; edge tabs; quotes | Overlay screenshot on the real daily-page photo, 3.7 mm grid check |
| 5 | **Page-turn & open** | §5 3D open + curl flip + gestures + block thickness | 60 fps profile in Safari Web Inspector |
| 6 | **Ink engine** | §6 pens, smoothing, pressure, coalesced/predicted, hover ring, undo | Test with real Apple Pencil; latency feel |
| 7 | **Media** | §7 photo import, styles, tapes, stickers, text, gestures | Add 20 photos, check memory |
| 8 | **Persistence** | §8 save/restore, export/import, persist request, resume at last page | Kill app → reopen restores everything |
| 9 | **Polish** | Sounds (opt.), idle animations, accessibility (VoiceOver labels), icons, error toasts | Full manual test script |
| 10 | **Deploy** | Commit to `main` → GitHub Pages; Add-to-Home-Screen instructions for Suhani | Open live URL on her iPad |

---

## 10. Test checklist (on the real iPad Air 13")
- [ ] Landscape & portrait both fit, no scroll, no Safari rubber-band on book
- [ ] Pencil writes with pressure; finger/palm doesn't draw; finger swipe flips
- [ ] Hover ring appears (Pencil Pro/hover) and disappears when Pencil leaves
- [ ] Page flip ≥ 55 fps, no flicker, ink visible on flip texture
- [ ] Write on day 1, flip 200 pages, return → ink still there
- [ ] Close tab, reopen after reboot → data intact (installed PWA)
- [ ] Add HEIC photo from Photos; frames/tapes/resize/rotate; saved
- [ ] Backup export → import on a clean browser restores everything
- [ ] Offline (airplane mode) fully works after first load
- [ ] Lighthouse (PWA + perf) ≥ 90

---

## 11. Risks & decisions needing you

1. **Weekly pages:** keep as custom addition? (Real A6 Original doesn't have them.) *Recommended: keep.*
2. **Quotes:** I'll write original daily quotes instead of copying Hobonichi's. Want to supply your own love notes per date? 💌
3. **Public repo:** her photos/diary never go in the repo (only in her device storage) — OK. If you want a private repo, switch hosting to Cloudflare Pages.
4. **Data lives on one device only (v1).** Backup/export is how you recover. Do you want cloud sync later?
5. **Cover art:** I can't copy the official illustration pixel-for-pixel (copyright + vector rebuild). I will draw an *inspired* faithful vector/SVG recreation. If you have the licensed/official cover image file and are fine using it for personal gift use, you can drop it in `assets/` and I'll map it onto the cover.
6. **Language/dates:** English/JP weekday labels? Week starts **Monday** (as in Original)? Birthday & anniversary dates to pre-mark?

---

## 12. Questions to confirm before I start building
- Her **birthday & special dates** (to stamp in the calendar)?
- Keep **Monday-start** weeks and Japanese weekday characters?
- OK to use **hashed passcode** + hidden hint? What username/word should it be?
- Include **sound** (music box on unlock, paper rustle on flip)?
- Do you want me to start with **Phase 1–3 (login + cover + A6 geometry)** next?
