# 7josh.com

All my links in one place: [7josh.com](https://7josh.com).

The logo is a 7 with a dot, which makes it a j. On the home page that dot is a drop of water, and drops run through everything:

1. "hey, i'm josh" writes itself, and a drop falls in as the dot of the j.
2. Scroll and that drop hits the page as ink and bursts into one drop for every person in the "used by" count. They gather into the number itself. The count is live, and the number of drops always matches it.
3. What I'm currently working on, **Autonomous Tag**, runs inside a big drop, and clicking anywhere on it opens it. The demo isn't made up: it plays back a real round from `tag/engine.js`. Under it is a link to all my projects on [joshkoppanalil.com](https://joshkoppanalil.com/allproj/).
4. Every link has its icon in a drop, and the last drop dots the i in the signature.

Every colour is one of the logo's three (navy `#0a0f19`, ice `#a9c6d8`, foam `#e6e9e9`) or a shade between them. The handwriting is Nothing You Could Do, the plain text is Familjen Grotesk, and Martian Mono is there for the other pages. All are SIL Open Font License and self-hosted in `/fonts`. The link icons are Bootstrap Icons (MIT License).

Plain HTML, CSS and JavaScript with no build step and no libraries, hosted on GitHub Pages. In `drops/`:

- `shaders.js` draws the page and the drops. Each drop is a lens that bends the page under it, with the light going in on one side and out on the other.
- `app.js` runs the scenes: the drop with a job, the crowd, and the few on the page that sometimes get heavy and run.
- `ink-words.js` writes the words, each into its own small picture in the page.
- `demos.js` draws the demo from the recording in `demo-data.js`, only while it's on screen.
- `page.js` is the page around it: links, the "used by" count, moving around.
- `bake/ink.py` works out how each word is written. It finds the middle line of every letter, walks it like a pen would and saves when each bit of ink appears (`ink.webp`, `ink.js`).

The opening scenes are timed moves, not tied to how far you've scrolled. One push starts a scene, the page travels with it, and it always plays to the end. Everyone's path is a formula of time worked out on the GPU, so it's smooth at any refresh rate. Below the project, scrolling is left alone. The handwriting and the drops sit in the page itself, so nothing slides against anything else when you scroll.

It lowers its own resolution to stay smooth and stops when the tab is hidden. With reduced motion or data saver on, or without WebGL2 or JavaScript, the same page shows as a still.

## Dot Runner

[7josh.com/dr](https://7josh.com/dr/) is a 3D studio where a pan-tilt camera tries to keep a runaway red dot centered on a wall. Every load gives a new random path. Pick a tracker (Basic pixel PID, Predictive Kalman filter with feedforward, or You), pick a camera rig, tune the gains or hit Auto-tune, then record a scored 60 second take.

- `dr/engine.js` is the whole simulation with no DOM: dot paths, camera delay, noise and dropped frames, motor limits, the trackers, scoring and auto-tune. It runs at 1 kHz.
- `dr/app.js` is the three.js scene, viewfinder overlay and controls. `dr/tune-worker.js` runs auto-tune off the main thread.
- `dr/three.min.js` is a trimmed build of three.js r188 (MIT License).

## Autonomous Tag

[7josh.com/tag](https://7josh.com/tag/) is tag between quadcopters in 3D. Two tagger drones hunt red ones using only their own cameras, motion sensors, a rough position fix and a radio. The reds notice them, run, dodge and hide. The arena and both camera views are on screen together (tap one to make it big), with the selected tagger's math running live.

- `tag/drone.js` is one quadcopter as a rigid body: four motors with lag, thrust `kf * w * (w - u / pitch)` along its own up (so the props lose grip as air rushes through them at `u`), yaw torque against each motor's spin, drag, gravity and `I^-1 (torque - w x Iw)`, stepped 480 times a second. A flight controller turns a wanted velocity into lean, torque and motor speeds. The sky's racing drones may roll upside down to pull themselves into a dive. Every drone uses the same hardware. No wind.
- `tag/engine.js` is the world. A picture holds only where in the frame something is and how many pixels wide, plus which way it leans once it's big enough to tell. Under three pixels it's mostly missed, fast ones smear, clouds block the view. Taggers also get motion sensors that drift and late GPS fixes that are off by a metre or two (wall beacons in the room, good to a few cm). Reds look around ten times a second, only see what's in range and not hidden, and react a quarter of a second late.
- `tag/brain.js` is a whole tagger, walled off from the world:
  - *Where am I?* A Kalman filter blends motion sensors with the late position fixes.
  - *Where is it?* One Kalman filter per drone (position, velocity, acceleration, full 3D covariance) fed with directions and pixel sizes, plus a second one for how it leans and how fast it's rolling. A quadcopter has to roll before it can turn, so this sees a dodge coming before the path shows it.
  - *Out of sight?* Its memory becomes 56 guesses that fly on by themselves. Every picture crosses off the ones it should have shown, and the tagger goes and looks where the rest are.
  - *Catching it.* Far away it searches the predicted path for the first point it can reach, counting its own momentum. Up close it matches the red's velocity and adds all the speed it has left, straight along the line between them.
  - *Working together.* They radio every sighting (late ones are slotted in by rewinding and replaying), work out how far apart their two maps are, and split the reds with the Hungarian algorithm, where going to look for new ones is an option with its own price. They are told how many reds there are, never where.
  - *Reds too fast for one of them.* Once a red outflies them they both take the same one, and stop chasing it. For 44 ways it could bolt they work out its head start (their fly time minus its own), and each flies whichever way shrinks the average fastest, counting on the other to do the same. Coming at it from two sides isn't programmed in, that's just where the ways out are. In the small room the walls already do half of that, so there they only gang up on the last two.
- Two places, set up in `SIZES` in `tag/geom.js`: a 12 x 8 x 6 m room, and an open sky 400 x 260 x 120 m with racing drones (nine times their weight in thrust, just under 60 m/s flat out), a zoom lens and clouds. Passing within 3 m counts as a tag there. Blue and red top speeds have their own sliders on screen.
- **Pincer** ([7josh.com/tag/pincer](https://7josh.com/tag/pincer/), or the third tab) shows only that move: open sky, one 55 m/s red at a time against two 45 m/s taggers. The bubble is everywhere the red can still get to first, in the colour of whoever closes that side, red where it's still open. *Together* and *Each on its own* compare the two. `tag/pincer/` is just its own link and preview card, the mode itself lives in `/tag/#pincer`.
- `node tag/drone-test.mjs` checks the flight physics against hand calculations. `node tag/cheat-test.mjs` secretly moves drones that neither camera can see and confirms the taggers do exactly the same thing anyway.

Average time to catch 12 reds, everything at its default (60 rounds each, 40 and 10 for the last row):

| | room | sky |
| --- | --- | --- |
| now | 15 s | 66 s |
| radio off | 18 s | 72 s |
| not reading the lean | 18 s | 123 s |
| perfect knowledge of every position, same camera delay (the limit) | 13 s | 37 s |
| the previous algorithm in this same world | 40 s | never finishes, about 10 of 12 left after 5 minutes |

Reds that are faster than the taggers, in the sky:

| | together | each on its own |
| --- | --- | --- |
| Pincer, blue 45 and red 55 m/s, catches in 5 minutes (80 minutes each) | 16.5 | 5.3 |
| 12 reds, blue 45 and red 55 m/s, caught within 5 minutes (14 and 16 rounds) | 11.9 | 8.4 |
| 12 reds, blue 30 and red 45 m/s, caught within 5 minutes (14 and 16 rounds) | 9.7 | 2.5 |

- Add `?seed=123` to the URL to replay a round.

## Spacion

[7josh.com/spacion](https://7josh.com/spacion/) is nine sensors watching the same drones over the same hills, and one engine working out what's really there. None of them sees everything: cameras don't know distance, radar misses anything hovering, LiDAR shines through glass, Remote ID believes whatever it's told. Drag the line to compare the world with what the sensors made of it, or switch to *Objects only*. Every sensor in the strip opens to its own live view, its raw data (and a recording of it), and how much to trust it.

The rule that holds it together is that the engine never knows what kind of sensor it's listening to. Each one has an adapter that turns its native output into the same observation (a direction, maybe a range, how unsure it is, and when it was captured), so a new sensor needs an adapter and nothing else. The Lab has one to edit and plug in.

- `spacion/js/world.js` is the truth: terrain, buildings, trees and drones. Only the sensors and the scoring may read it.
- `spacion/js/sensors.js` is what each device would really output: laser returns, pixel boxes, hot blobs, radar plots, changed pixels, radio bearings, broadcasts. `adapters.js` turns those into observations.
- `spacion/js/engine.js` fuses them. Readings are put back in the order they were captured, matched to objects by probability, and run through one Kalman filter per object. An object only counts as confirmed when two sensors that can really pin it down agree, so one sensor repeating itself, or a faked broadcast, never gets there alone.
- `spacion/js/map.js` is the evidence map, a sparse grid. Every cell keeps each sensor's evidence for *something here* and *empty* apart, which is how it can say that two of them disagree (red, usually the glass building). No evidence stays unknown, it's never treated as empty.
- `spacion/js/calibrate.js` works out where a knocked sensor really points from known spots, by least squares over shift and rotation, and checks itself on spots it didn't use.
- `spacion/js/view.js` is the 3D side, `feeds.js` draws what each sensor sees from its own data, `app.js` is the page, `lab.js` is the Lab, `metrics.js` keeps score.
- `spacion/js/three.min.js` is a trimmed build of three.js r188 (MIT License).
- `node spacion/test.mjs` checks that a seed always replays the same, that mixing beats every sensor alone, that a faked drone doesn't get confirmed and that a knocked sensor gets fixed.
- Add `?seed=123` to the URL to pick the flights.

## Twenty Matches

[7josh.com/horror](https://7josh.com/horror/) is a table of twenty matchboxes, and every box is a short horror game. Ten are for one player. Ten are for a room of friends, joined with a four letter code or a link, with bots for the empty seats in most of them. You hold a lit match over the table, pick a box and strike to start.

Every box has five nights. Each one brings in something the last one didn't have (a second monster, a new rule, a power cut), and beating a night opens the next. Losing the same night three times opens it too. After the fifth there's an endless night with a record to beat. Loose matches are hidden around every map, and the tin on the table trades them for charms, up to two at a time. The tin also has curses, which make a night harder and pay better.

It runs on keyboard and mouse, touch (left thumb walks, right thumb looks) or a gamepad, and lowers its own resolution to stay smooth.

- `horror/js/table.js` is the 3D table. `horror/js/hub.js` is the paper slips, rooms, settings and everything between games. `horror/js/list.js` is the list of games with their rules, fonts and label inks.
- `horror/js/games/` has one file per game. Each builds its map, its characters and its rules, and only loads when you open its box. The `nights` and `long` tables at the top of each class are the five nights and the endless one.
- `horror/js/engine/` is shared. `core.js` renders (fog, bloom, grain, adaptive resolution), `mats.js` paints every texture on the GPU and bakes the light in each map into a 3D texture, `build.js` builds rooms, `sculpt.js` and `people.js` make the clay puppets, `audio.js` synthesizes every sound, `nav.js` and `hunt.js` are how things find you, and `run.js` is what carries over between nights: matches, charms, curses and which nights are open.
- `horror/js/engine/net.js` is the rooms. Players find each other through Supabase Realtime, then connect straight to whoever made the room over WebRTC, and fall back to Supabase if they can't. `mp.js` is what the ten group games share. The room's host runs the game and the bots.
- No downloaded models, sounds or textures. The labels in `horror/labels` are drawn by code and printed one ink at a time, slightly out of line.
- `horror/js/three.js` is a trimmed build of three.js r188 (MIT License). Font licenses are in `horror/fonts/LICENSES.txt`.
- Add `?test` to step frames by hand from the console through `__H`, and `?net=local` to try rooms between tabs without the internet.
