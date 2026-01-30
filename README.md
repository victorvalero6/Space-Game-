# Nascent Blazar — *Blasting Thru Space*

A fast arcade-style space shooter built with **vanilla JavaScript** and the **HTML5 Canvas**. You pilot a ship, shoot incoming enemies, grab power-ups, and try to survive long enough to defeat the boss.

---

### Run locally

Because the game loads audio files, it’s best to run it from a local HTTP server (instead of opening `index.html` directly as a `file://` URL).

From the project root:

```bash
python3 -m http.server 5173 --bind 127.0.0.1
```

Then open:

- `http://127.0.0.1:5173/`

---

### Controls

- **Move**: Arrow keys or **WASD**
- **Shoot**: **Space**

Holding **Space** fires continuously at the configured fire rate.

---

### Gameplay rules (what matters)

- **Health**: You start at **100 HP**.
- **Enemy bullets**: Deal **50 damage** per hit.
- **Colliding with an enemy**: Ends the run (unless you’re invincible).
- **Score**: Increases when you destroy enemies:
  - Small: +10
  - Medium: +25
  - Large: +50

---

### Enemies & hazards

Enemy types are defined in `js/config.js` and rendered/updated in `js/enemies.js`.

- **Small**: Fast, does not shoot.
- **Medium**: Shoots occasionally.
- **Large**: Shoots faster and is harder to avoid.

After ~60 seconds, a **Boss** spawns and fires a radial bullet pattern. If you destroy the boss, you get a **victory** screen.

---

### Pickups / power-ups

Pickups are defined in `js/objects.js` and spawned/handled in `js/main.js`.

- **Star**: Heals **+20 HP**.
- **Comet**: Restores you to **full HP**.
- **Black hole**: When collected, **destroys all current enemies** and enemy bullets, and plays an explosion effect/sound.
- **Weapon power-ups**:
  - **Satellite**: Temporary **triple-shot**
  - **Supernova**: Temporary **radial-shot**

Weapon power-ups last **~15 seconds**, then revert to normal shots.

---

### How the code is organized

This is a “script tag” game (no bundler). `index.html` loads files in a specific order so globals like `CONFIG`, `gameState`, `canvas`, and `ctx` exist when later scripts run.

Entry point + module roles:

- **`index.html`**: UI screens (start/game over), HUD, `<canvas>`, and `<audio>` elements. Loads scripts in order.
- **`js/config.js`**: All tuning constants (player speed, fire rate, enemy sizes/speeds, spawn intervals, boss stats, etc.).
- **`js/state.js`**: The central mutable `gameState` object (score, timers, power-up timers, boss flags, etc.).
- **`js/utils.js`**: Canvas setup (`canvas`, `ctx`, resize handler) + AABB collision helper (`checkCollision`).
- **`js/background.js`**: `SpaceBackground` starfield/nebula/planet parallax renderer (drawn every frame).
- **`js/objects.js`**: “Entities” like `Bullet`, `Star`, `BlackHole`, `Comet`, and weapon pickups.
- **`js/player.js`**: `Player` movement, drawing, shooting patterns, and health management.
- **`js/enemies.js`**: `Enemy`, `EnemyBullet`, plus the `Boss` and `BossBullet` logic.
- **`js/main.js`**: The game loop:
  - Reads input and updates entities
  - Spawns enemies/pickups
  - Checks collisions (player vs enemies/bullets/pickups)
  - Updates HUD + game over/victory screens

---

### Tuning / hacking the game

Start here:

- **Difficulty & pacing**: `js/main.js` (spawn rates, max enemies, boss spawn time) and `js/config.js` (speeds, intervals, damage).
- **Player feel**: `CONFIG.player` in `js/config.js` (speed, radius, fireRate).
- **Enemy behavior**: `CONFIG.enemies` in `js/config.js` + enemy update/draw in `js/enemies.js`.
- **Audio**: Files in `assets/` and audio elements in `index.html`.
- **Styling**: `css/style.css`.

---

### Notes

- There’s also a `game.js` file in the repo; the current game is driven by the scripts loaded by `index.html` under `js/`.

