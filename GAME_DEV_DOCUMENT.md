# BALLI-SCAPE — Game Development Document (GDD)

---

## 1. Executive Summary & Overview
- **Project Title:** BALLI-SCAPE
- **Genre:** 2D Retro Arcade / Physics Slingshot Maze Escape
- **Target Platform:** Web (Desktop & Mobile Responsive)
- **Art Style:** Cozy 8-Bit Retro Pixel Art (`image-rendering: pixelated`)
- **Core Technology Stack:**
  - **Framework:** React 18 (Hooks-driven game loop & modular UI)
  - **Graphics Engine:** HTML5 Canvas API (2D Context)
  - **Audio System:** Web Audio API (procedural retro synthesis)
  - **Styling:** CSS3 & Tailwind design paradigms

---

## 2. Core Game Mechanics

### 2.1 Slingshot Aim & Launch Physics
- **Controls:** Click/touch and drag back from the ball to build launch velocity.
- **Trajectory Projection:** A dynamic rubber band line and a forward-projecting 14-step dotted preview curve calculate the predicted path.
- **Power Calculation:** Normalized pull distance capped at `MAX_PULL_DIST = 140px` with a dampening divisor of `7.2`.
- **Friction & Restitution:**
  - Floor friction coefficient: `0.98` per frame.
  - Wall collision restitution: `0.78` (elastic rebound).
  - Stop speed threshold: `0.06 px/frame` for clean rest detection.

### 2.2 Heart Shield Protection Mechanic
- **Aura Indicator:** Collecting a floating heart envelopes the player ball in a pulsing red protective circular aura.
- **Spike Absorption:**
  - When colliding with a spike hazard while shielded, the shield absorbs the hit.
  - The protective aura shatters with a 24-piece pixel particle burst.
  - The ball is softly repelled by a subtle **2-pixel nudge** (`pushX: ±2px`, `pushY: ±2px`) and damped residual velocity (`0.2x`), preventing the player from ricocheting uncontrollably into adjacent spikes.
  - Grants `invulnerableFrames = 45` (~0.75s) immunity to prevent multi-frame re-trigger deaths.
  - A lethal hit without a shield triggers an explosion and resets the player to the `START` zone.

### 2.3 Multi-Directional Spring Pads
- Metallic zig-zag coil pads with red impact caps mounted along walls:
  - **Up-Spring (`dir: 'up'`):** Launches the ball vertically (`vy: -14`).
  - **Down-Spring (`dir: 'down'`):** Propels downwards (`vy: 14`).
  - **Side-Springs (`dir: 'left'`, `dir: 'right'`):** High-speed horizontal propulsion (`vx: ±14`).
  - Real-time compression animation (`squish: 10`) and dedicated sound synthesis.

---

## 3. Game Modes

### 3.1 Solo Play (`mode="solo"`)
- Single player piloting the Blue Ball (`P1`).
- Fast re-aiming loop.
- Dedicated HUD displaying **DRAGS**, **RESETS**, and **SHIELD** status.

### 3.2 2-Player Turn-Based Multiplayer (`mode="multi"`)
- **Participants:** Player 1 (Blue Ball) vs. Player 2 (Red Ball).
- **Turn-by-Turn Execution:**
  - Players take turns launching their ball.
  - Control automatically passes to the other player only after both balls come to a complete standstill.
  - Active turn indicator with a pulsing dashed ring around the current player's ball.
- **Ball-to-Ball Physics (`resolvePlayerVsPlayer`):**
  - Players can bump each other with a subtle 2px separation and soft momentum transfer (`0.22x`).
  - Allows tactical shoves into spikes or out of optimal pathways.
- **Win Condition & Scoring:**
  - When a player reaches the checkered finish line, the match ends and compares total drag launches.
  - The player with the **fewest drag releases wins**.
  - Identical drag counts result in a **Draw**.

---

## 4. Level Architecture

### Level 1: "The Pixel Maze"
- Introduces fundamental slingshot drag controls, corner wall bounces, and hazard navigation.
- 8 red spike hazard clusters along the perimeter.
- Checkered finish line at top-right corridor.

### Level 2: "Spring & Heart"
- Complex multi-corridor track featuring:
  - Bottom starting corridor leading to an upward spring.
  - Top-left alcove pocket with a floating heart shielded by perimeter spikes.
  - Central vertical shaft with left/right wall spikes and a horizontal launcher spring.
  - High corridor leading to a downward drop with directional wall springs.
  - Checkered finish line at bottom-right.

---

## 5. Visuals & Audio Design

### Visual Assets & Pixel Art
- Crisp pixel art canvas (`image-rendering: pixelated`).
- Deep green grass backdrop with subtle grid dots.
- Custom pixel tree sprite (`public/assets/tree.png`) rendered across level greenspaces.
- Slate-grey border walls with beveled highlights and dark slate-blue corridors.
- Checkered 16px black-and-white finish line with golden border.

### Procedural Web Audio API Synthesis (`src/game/audio.js`)
Zero external sound files required; all SFX are generated mathematically in real-time:
- **Launch (`shoot`):** Ascending triangle wave (160Hz → 650Hz).
- **Wall Rebound (`bounce`):** Square wave (240Hz → 110Hz).
- **Spring Launch (`spring`):** Linear sine sweep (320Hz → 880Hz).
- **Heart Collect (`heart`):** Two-tone chime (587Hz → 880Hz).
- **Shield Shatter (`shield`):** Damped triangle wave (400Hz → 120Hz).
- **Spike Death (`death`):** Low-pass filtered white noise burst.
- **Stage Clear (`win`):** 4-note ascending fanfare (440Hz → 880Hz).

---

## 6. Project Architecture & File Hierarchy

```
gemini-game/
├── index.html                    # HTML shell & font references
├── package.json                  # Dependencies & scripts
├── vite.config.js                # Vite build config
├── public/
│   └── assets/
│       └── tree.png              # Custom pixel tree sprite
└── src/
    ├── main.jsx                  # React 18 bootstrap
    ├── App.jsx                   # Main screen coordinator (Menu vs Game)
    ├── index.css                 # Viewport centering & global styling
    ├── components/
    │   ├── MainMenu.jsx          # Retro UI (Play, Multiplayer, Options)
    │   ├── MainMenu.css          # Menu styling
    │   ├── GameCanvas.jsx        # 60fps game loop, HUD, & inputs
    │   └── GameCanvas.css        # Arcade cabinet & HUD styling
    └── game/
        ├── constants.js          # Track layouts, spikes, springs & hearts
        ├── physics.js            # Slingshot math, collisions & particles
        ├── renderer.js           # 2D pixel art drawing routines
        └── audio.js              # Procedural Web Audio API sound engine
```
