# 7josh.com

All my links in one place: [7josh.com](https://7josh.com).

The logo is a 7 with a dot, which makes it a j. The site is deep-water navy with ice-blue accents, and faint water lines across the page ripple wherever you move or tap. On first load the dot draws the 7, flicks out of the hook and lands as the tittle, and the impact floods the page white. After that the dot is the cursor: every link icon has an empty socket, and when you hover or tap a link the dot flies over and completes that icon. You can also drag, fling or tap it.

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages. Fonts are Gloock, Martian Mono and Familjen Grotesk (SIL Open Font License), self-hosted in `/fonts`.

## Dot Runner

[7josh.com/dr](https://7josh.com/dr/) is a 3D studio where a pan-tilt camera tries to keep a runaway red dot centered on a wall. Every load gives a new random path. Pick a tracker (Basic pixel PID, Predictive Kalman filter with feedforward, or You), pick a camera rig, tune the gains or hit Auto-tune, then record a scored 60 second take.

- `dr/engine.js` is the whole simulation with no DOM: dot paths, camera delay, noise and dropped frames, motor limits, the trackers, scoring and auto-tune. It runs at 1 kHz.
- `dr/app.js` is the three.js scene, viewfinder overlay and controls. `dr/tune-worker.js` runs auto-tune off the main thread.
- `dr/three.min.js` is a trimmed build of three.js r188 (MIT License).

## Tag

[7josh.com/tag](https://7josh.com/tag/) is tag in a 3D room. Red dots fly random paths, up and down too, with speeds that keep changing along curves. Two flying taggers hunt them using only their own cameras and a radio. The arena and both camera views are on screen together (tap one to make it big), with the selected tagger's math running live.

- `tag/brain.js` is a whole tagger. It is handed only its own position, the room map, its camera's late and noisy sightings, radio messages and a bump when it touches a dot, never the real dots. Three Kalman filters per dot (steady, changing speed, turning) are blended by how well each fits, rolled forward off walls and obstacles, and searched for the first point it can reach in time. It flies there with 3D A*.
- The taggers radio each other every sighting. Late ones are slotted into the right moment by rewinding and replaying. They split the dots with the Hungarian algorithm and search different places.
- `tag/engine.js` is the world: real dots, physics, cameras and radio delay. `tag/geom.js` is the shared geometry. `tag/app.js` draws it all and shares `dr/three.min.js`.
- `node tag/cheat-test.mjs` checks for cheating by moving dots no camera could have reached and confirming the taggers don't react.
- Add `?seed=123` to the URL to replay a round.
