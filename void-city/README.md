# VOID CITY

An original, procedural Three.js 3D arcade game. Swallow a colorful low-poly city, grow, stack combos, collect power-ups and unlock permanent upgrades.

## Run locally

```bash
npm install
npm run dev
```

Open `/game.html` at the local address printed by Vite. The repository's root `index.html` is the compiled standalone page served by GitHub Pages; edit `game.html` and `src/` instead. `npm run build` generates the self-contained static application in `dist/` (all runtime game resources except the optional platform SDK are included). Serve `dist/` over HTTP(S). `npm test` runs deterministic gameplay and save-system tests.

## Publishing updates to GitHub Pages

Run `npm run publish:static` after changing the game, then commit the generated root `index.html`, `assets/` and `favicon.svg` along with your source changes. This keeps direct branch-based Pages hosting working even if the Actions-built deployment is replaced by a normal branch deployment. The existing Pages workflow can still build and publish the application automatically. Do not use the Poki variant for the checked-in static release.

## Controls

WASD or arrow keys move. Hold and drag with a mouse, finger, or stylus to steer; drag distance controls speed. Esc or Space pauses/resumes. Start with small props and cars, grow big enough to eat buildings. Earn coins each run, equip skins and buy upgrades in the shop.

## Modes

- **Classic:** 120 seconds, maximize score.
- **Endless:** unlimited time; finish the run via the pause menu to bank coins.
- **Speedrun:** destroy 10 towers inside 90 seconds. Movement is 20% faster, score is multiplied 1.5×, and remaining seconds become a completion bonus.

## Poki packaging

The **standalone build** does not request any platform SDK or advertising. For a **Poki-specific build**, run `VITE_POKI=true npm run build`. Only this variant dynamically loads Poki's official SDK at `https://game-cdn.poki.com/scripts/v2/poki-sdk.js`; offline and blocked-SDK cases are handled gracefully. The adapter waits for initialization, reports `gameLoadingFinished`, alternates `gameplayStart`/`gameplayStop`, and offers SDK-controlled `commercialBreak` on pause/resume. The game pauses simulation and input while a platform break is pending. No third-party ads, fonts, tracking libraries, game asset downloads, logins, or in-app purchases are used. Browser-generated sounds are unlocked on a user gesture. Saves fail safely in private mode.

The Poki developer dashboard and Inspector must be used for final platform QA and approvals; repository publication does not by itself constitute Poki acceptance. If deploying in a subpath, Vite's `base: './'` is set in `vite.config.js`.

## Tech and implementation

- Vite, ECMAScript modules, Three.js WebGL 2, with a Canvas 2D software renderer that projects the same 3D scene if GPU rendering is unavailable.
- Seeded procedurally assembled low-poly city; geometry reuse, simple lighting, color materials and pooled particles.
- Generated Web Audio oscillator effects and optional ambient procedural music.
- Accelerated attraction, sink-and-shrink animation, camera easing, responsive HUD and touch joystick feedback.
- Save data in `localStorage`, guarded for restricted/private browser environments.
- All gameplay and controls are single-player and work without accounts.

## Playtest checklist

Test using Chrome/Firefox/Safari on desktop and on real iOS/Android devices: keyboard, mouse drag, multi-touch cancellation, back-to-menu, timers, leveling, sound toggles, shop purchasing, save/restore, incognito storage denial, low graphics, and resize/orientation change. Test SDK sequencing and advertisement resume with the Poki Inspector on the Poki-specific build.
