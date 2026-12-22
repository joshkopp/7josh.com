# 7josh.com

All my links in one place: [7josh.com](https://7josh.com).

The logo is a 7 with a dot, which makes it a j. The site is deep-water navy with ice-blue accents, and faint water lines across the page ripple wherever you move or tap. On first load the dot drops in, rings spread out and the 7 draws itself, then the mark glides into place. Hovering a link frames it with detection-style corner brackets.

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages. Fonts are Gloock, Martian Mono and Familjen Grotesk (SIL Open Font License), self-hosted in `/fonts`.

## Dot Runner

[7josh.com/dr](https://7josh.com/dr/) is a 3D studio where a pan-tilt camera tries to keep a runaway red dot centered on a wall. Every load gives a new random path. Pick a tracker (Basic pixel PID, Predictive Kalman filter with feedforward, or You), pick a camera rig, tune the gains or hit Auto-tune, then record a scored 60 second take.

- `dr/engine.js` is the whole simulation with no DOM: dot paths, camera delay, noise and dropped frames, motor limits, the trackers, scoring and auto-tune. It runs at 1 kHz.
- `dr/app.js` is the three.js scene, viewfinder overlay and controls. `dr/tune-worker.js` runs auto-tune off the main thread.
- `dr/three.min.js` is a trimmed build of three.js r188 (MIT License).

## Autonomous Tag

[7josh.com/tag](https://7josh.com/tag/) is tag between quadcopters in a 3D room. Red drones wander on random paths. Two tagger drones hunt them using only their own cameras and a radio. The arena and both camera views are on screen together (tap one to make it big), with the selected tagger's math running live.

- `tag/drone.js` is one quadcopter as a rigid body: four motors with lag, thrust `kf * w^2` along its own up, yaw torque `km * w^2` against each motor's spin, drag, gravity and `I^-1 (torque - w x Iw)`, stepped 480 times a second. A flight controller turns a wanted velocity into lean, torque and motor speeds, so a drone has to tilt to move and tilt back to stop. Every drone uses the same body. No wind.
- `tag/brain.js` is a whole tagger. It is handed only its own position, the room map, its camera's late and noisy sightings, radio messages and a bump when it touches a drone, never the real positions. Three Kalman filters per drone (steady, changing speed, turning) are blended by how well each fits, rolled forward with braking at walls and obstacles, and searched for the first point it can reach in time. It flies there with 3D A*. The camera is on a gimbal, so it can look one way and fly another.
- The taggers radio each other every sighting. Late ones are slotted into the right moment by rewinding and replaying. They split the drones with the Hungarian algorithm and search different places.
- `tag/engine.js` is the world: the drones, collisions, cameras and radio delay. A tagged drone's motors cut out and it falls. `tag/geom.js` is the shared geometry. `tag/app.js` draws it all and shares `dr/three.min.js`.
- Two places, set up in `SIZES` in `tag/geom.js`: a 12 x 8 x 6 m room, and an open sky 400 x 260 x 120 m. The sky uses racing drones (nine times their weight in thrust, slimmer body) that reach 60 m/s. Clouds there block cameras but not drones, only the ground is solid, and passing within 3 m counts as a tag. Blue and red top speeds have their own sliders on screen. A tagged drone bursts in its tagger's color, trails smoke as it falls and leaves a cross where it lands.
- `node tag/drone-test.mjs` checks the flight physics against hand calculations. `node tag/cheat-test.mjs` moves drones no camera could have reached and confirms the taggers don't react.
- Add `?seed=123` to the URL to replay a round.
