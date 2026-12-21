# 7josh.com

All my links in one place: [7josh.com](https://7josh.com).

The logo is a 7 with a red dot, which makes it a j. On first load the dot draws the 7, flicks out of the hook and lands as the tittle, and the impact floods the page white. After that the dot is the cursor: every link icon has an empty socket, and when you hover or tap a link the dot flies over and completes that icon. You can also drag, fling or tap it.

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages. Fonts are Anybody and Schibsted Grotesk (SIL Open Font License), self-hosted in `/fonts`.

## Dot Runner

[7josh.com/dr](https://7josh.com/dr/) is a 3D studio where a pan-tilt camera tries to keep a runaway red dot centered on a wall. Every load gives a new random path. Pick a tracker (Basic pixel PID, Predictive Kalman filter with feedforward, or You), pick a camera rig, tune the gains or hit Auto-tune, then record a scored 60 second take.

- `dr/engine.js` is the whole simulation with no DOM: dot paths, camera delay, noise and dropped frames, motor limits, the trackers, scoring and auto-tune. It runs at 1 kHz.
- `dr/app.js` is the three.js scene, viewfinder overlay and controls. `dr/tune-worker.js` runs auto-tune off the main thread.
- `dr/three.min.js` is a trimmed build of three.js r188 (MIT License).

## Tag

[7josh.com/tag](https://7josh.com/tag/) is a 3D game of tag. Red dots wander on random paths with speeds that keep changing along curves. Blue chasers hunt them using only their own camera feed, which is late, noisy and blocked by pillars. The math of the selected chaser runs live beside the arena.

- `tag/engine.js` is the whole game with no DOM. Each chaser runs three Kalman filters per dot (steady, changing speed, turning) and blends them by how well each fits, rolls the motion forward off walls and pillars, finds the first point it can reach in time, and drives there with A*. Chasers share what they see and split the dots with the Hungarian algorithm.
- `tag/app.js` is the three.js scene, the live math and the settings. It shares `dr/three.min.js`.
- Add `?seed=123` to the URL to replay a round.
