# Fight Arena – Prototype 01

A small browser-based 3D fighting-game prototype built with Three.js.

## Included
- Side-view 3D arena
- Two original placeholder fighters (procedural low-poly models)
- Player vs simple AI
- Health bars and 60-second timer
- Touch buttons and keyboard controls
- PWA manifest and basic app-shell service worker

## Controls
- Desktop: A/D move, W jump, J punch, K kick, L block, R restart
- Mobile: use the on-screen buttons

## Run locally
Because this uses JavaScript modules, serve the folder through a local web server rather than opening `index.html` directly.
For example, with Python installed:
`python -m http.server 8000`
Then open `http://localhost:8000`.

Three.js is loaded from jsDelivr, so the first load requires an internet connection. The service worker caches the local app files; full offline operation is not yet guaranteed because the Three.js module is external.

## Publish with GitHub Pages
1. Create a new GitHub repository.
2. Upload all files in this folder to the repository root.
3. In Settings → Pages, choose Deploy from a branch.
4. Select `main` and `/ (root)`, then Save.
5. Open the Pages URL on your phone.

## Prototype limitations
The fighters are simple generated placeholder meshes, not finished rigged anime characters. Combat is intentionally simple and non-graphic. Replace them later with properly licensed rigged GLB assets and animation clips. Tune performance and test on target devices before release.
