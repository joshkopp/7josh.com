# 7josh.com

All my links in one place: [7josh.com](https://7josh.com).

The logo is a 7 with a dot, which makes it a j. On the home page that dot is a drop of water, and drops run through everything:

1. "hey, i'm josh" writes itself, and a drop falls in as the dot of the j.
2. Scroll and that drop hits the page as ink and bursts into one drop for every person in the "used by" count. They gather into the number itself. The count is live: when somebody new opens the page, everybody else sees a drop fall in and the number go up.
3. What I'm currently working on, **Pincer V2**, runs inside a big drop, and clicking anywhere on it opens it. The demo isn't made up: it plays back a real chase from `pincerv2/engine.js`, drawn by the same code. The other thing I'm working on, **Spacion**, is under it in a drop of its own, playing back a stretch of its real engine. Below them is a link to all my projects on [joshkoppanalil.com](https://joshkoppanalil.com/allproj/).
4. Every link has its icon in a drop, and the last drop dots the i in the signature.

Every colour is one of the logo's three (navy `#0a0f19`, ice `#a9c6d8`, foam `#e6e9e9`) or a shade between them. The handwriting is Nothing You Could Do, the plain text is Familjen Grotesk, Pincer V2 uses B612, which was made for cockpit screens, and Martian Mono is there for the other pages. All are SIL Open Font License and self-hosted in `/fonts`. The link icons are Bootstrap Icons (MIT License).

Plain HTML, CSS and JavaScript with no build step and no libraries, hosted on GitHub Pages. In `drops/`:

- `shaders.js` draws the page and the drops. Each drop is a lens that bends the page under it, with the light going in on one side and out on the other.
- `app.js` runs the scenes: the drop with a job, the crowd, and the few on the page that sometimes get heavy and run.
- `ink-words.js` writes the words, each into its own small picture in the page.
- `demos.js` plays the demo from the recording in `demo-data.js` (made by `bake/pincer.mjs`), only while it's on screen. `demo-spacion.js` does the same for Spacion (`bake/spacion.mjs`).
- `page.js` is the page around it: links, the "used by" count, moving around. The count is GoatCounter's visitors, accounts and YouTube subscribers, asked for again every minute. GoatCounter's total can be four hours old, so whoever walks in while the page is open is counted on top until it has caught up. That goes over a Supabase Realtime channel where everybody is just a random number.
- `bake/ink.py` works out how each word is written. It finds the middle line of every letter, walks it like a pen would and saves when each bit of ink appears (`ink.webp`, `ink.js`).

The opening scenes are timed moves, not tied to how far you've scrolled. One push starts a scene, the page travels with it, and it always plays to the end. Everyone's path is a formula of time worked out on the GPU, so it's smooth at any refresh rate. Below the project, scrolling is left alone. The handwriting and the drops sit in the page itself, so nothing slides against anything else when you scroll.

It lowers its own resolution to stay smooth and stops when the tab is hidden. With reduced motion or data saver on, or without WebGL2 or JavaScript, the same page shows as a still.

## Dot Runner

[7josh.com/dr](https://7josh.com/dr/) is a 3D studio where a pan-tilt camera tries to keep a runaway red dot centered on a wall. Every load gives a new random path. Pick a tracker (Basic pixel PID, Predictive Kalman filter with feedforward, or You), pick a camera rig, tune the gains or hit Auto-tune, then record a scored 60 second take.

- `dr/engine.js` is the whole simulation with no DOM: dot paths, camera delay, noise and dropped frames, motor limits, the trackers, scoring and auto-tune. It runs at 1 kHz.
- `dr/app.js` is the three.js scene, viewfinder overlay and controls. `dr/tune-worker.js` runs auto-tune off the main thread.
- `dr/three.min.js` is a trimmed build of three.js r188 (MIT License).

## Pincer V2

[7josh.com/pincerv2](https://7josh.com/pincerv2/) is two drones, A and B, working together to catch one that's faster than both of them, live in the browser. A bubble shows everywhere red can still get to first, and turns blue or green wherever A or B shuts it. Up close it gives way to twelve guesses at red's next second, in the colour of whoever can meet each one. You watch it from right behind whichever of the two is nearest, like in a chase game: it opens from above, drops in on its tail, slows down for close calls and goes once round every catch. Both of their cameras are on screen too, and tapping one shows what it sees. You can also press **Try to escape** and fly red yourself. It grew out of Autonomous Tag, the first Pincer and The Tell, and their old links (`/tag`, `/tag/pincer`, `/tell`) end up here.

### The idea

Two slower drones can trap a faster one by closing its ways out from both sides. That's a pincer, and people have done it before. From far away it still works like that: for 44 ways red could bolt they work out its head start (their flying time minus its own), and each flies whichever way shrinks the average fastest.

But up close a pincer keeps missing by a few meters. A camera shows the world a tenth of a second late, and a dodge copied that late ends about 3 m off, which is as near as they need to get. So inside 43 m these two stop reacting and read what gives a dodge away:

1. **It leans.** A quadcopter can only push along its own up, so it has to roll before it can turn. Each of them keeps up to 24 stories of which way red wants to go and since when, flies each one with the real flight physics, and drops the ones that would have red leaning differently from what its camera saw.
2. **It reacts.** What red does now is its answer to what it saw a quarter second ago. What it saw was A and B, and they know where they were. Their own past is what predicts it.
3. **It has habits.** How likely it is to change its mind, and which of 24 ways it then goes, was learned by watching 22,681 changes of mind through A's own camera, starting from knowing nothing (`pincerv2/learn/`). Even the quarter second was found that way.
4. **They split its futures.** The stories fly on into twelve futures of 1.2 s. Each of them takes the push that meets the most of the ones its partner leaves open. Filling in around each other like that always covers at least half of what the best pair on their lists could.

Why that beats reacting: red needs 0.25 s to react, their cameras only 0.1 s. So everything red's next move is based on has already happened, and they've already seen it. All that's left to guess is which of its habits wins.

None of the parts is new by itself. There are papers on covering ground as a team and on guessing an opponent's plan. We didn't find one that puts them together like this, which isn't proof that there is none.

Tried and dropped, because it cost more and caught nothing faster: playing out how red would answer each push before picking one, twice as many futures, picking both pushes together, a learned score for good positions, and waiting for the partner before going in.

### Does it work?

Seconds per catch with A and B at 45 m/s, the same twelve skies for both, five minutes each (`node pincerv2/race.mjs`). Red can't really go past 60 or so, that's all these motors have. On the page the first Pincer also hunts in its own copy of the sky you're watching, so you can see them race.

<!-- race -->
| red's top speed | first Pincer | Pincer V2 |
| --- | --- | --- |
| 35 m/s | 10.4 ± 0.3 | **6.9 ± 0.1** |
| 45 m/s | 14.9 ± 0.6 | **9.3 ± 0.3** |
| 55 m/s | 15.9 ± 0.7 | **11.6 ± 0.5** |
| 60 m/s | 17.3 ± 0.8 | **12.7 ± 0.7** |

When the two don't work together, red at 55 m/s: 60 s for the first Pincer, 17 s for V2. With no habits learned V2 needs 27 s, so without them it's worse than the first one. It costs about three times the computing, still under a tenth of one laptop core. Looking twice at anything odd and ignoring blurred pictures gets V2 onto a new red in 1.17 ± 0.04 s instead of 1.39 ± 0.05 s.
<!-- /race -->

### Try to escape

[7josh.com/pincerv2/?escape](https://7josh.com/pincerv2/?escape) puts you in red's seat, with the camera right behind you. On a phone you drag anywhere to steer and hold Brake to turn on the spot. On a computer it's the arrow keys or WASD, or dragging with the mouse, and Space brakes. Red keeps the motors, limits and flight controller it always had: `stick.js` only turns a thumb into the direction and speed that red's own pilot would otherwise ask for. You see both of their cameras, the ways out you have left, the twelve futures they expect of you, arrows to whichever of them you can't see (at the bottom means behind you), and a net of lines where the sky ends.

A and B are told that a person is flying and nothing else. That matters, because the habits they learned belong to one pilot, and people don't have them. The way they hunt that pilot was weak against anybody else: flying laps or gentle circles could go on for a minute. So against a person they do four things differently (`person` in `brain.js` and `tell.js`):

1. Nine of the twelve futures are plain physics: where it's rolling now, give or take a push. Only three come from what they learned.
2. They think in time instead of meters. Coming straight at each other there's no second try, so they read from 1.25 s and act from 0.95 s before they'd meet.
3. They notice when you hold the stick. How fast you're turning and for how long says where you'll be, and the longer it's been, the longer it'll go on.
4. When you run or go round in circles, nobody follows you. Whoever can be on your path first flies straight across and comes back along it, head-on. If you're sure to come round again, the other one waits at the next spot.

None of that is switched on when they hunt the usual red, because there it makes them slower. Its numbers above haven't changed.

How hard is it? Nine kinds of simple pilots flew red with the same stick and eyes that are 0.3 s late, 40 flights each, on skies nobody had tuned anything on (`node pincerv2/testers.mjs`). They lasted 9.6 s on average. Half were caught within 8.9 s, 95% within 18.2 s, and the longest flight took 44.4 s. That's what the page compares you to. A person learns from one flight to the next and these don't, so with some practice you can probably beat most of them.

| how it flies | caught after |
| --- | --- |
| holds the stick all the way | 4.9 s |
| random stick | 5.2 s |
| wide turns | 6.9 s |
| climbing turns | 9.0 s |
| runs away with a nervous thumb | 9.5 s |
| weaves | 10.8 s |
| dodges at the last moment | 12.5 s |
| runs from whoever is nearest | 13.2 s |
| straight on, turning at the edges | 14.2 s |

### The files

- `pincerv2/drone.js` is one quadcopter as a rigid body: four motors with lag, thrust `kf * w * (w - u / pitch)` along its own up (so the props lose grip as air rushes through them at `u`), drag, gravity and `I^-1 (torque - w x Iw)`, stepped 480 times a second. A flight controller turns a wanted velocity into lean, torque and motor speeds. They weigh half a kilo, push nine times their weight and may roll upside down to pull themselves into a dive. Everybody has the same hardware. No wind.
- `pincerv2/engine.js` is the world: 400 x 260 x 120 m of sky. A picture holds only where in the frame something is and how many pixels wide, plus which way it leans once it's big enough to tell. Under three pixels it's mostly missed, and fast ones smear. A and B also get motion sensors that drift, late GPS fixes that are a few meters off, and a radio that takes 0.06 s. Reds look around ten times a second, only see what's in range, and react a quarter second late. Within 3 m a net takes it down. After a crash a drone has to flip itself upright before it can fly on.
- `pincerv2/brain.js` is one of the two, walled off from the world. A Kalman filter for itself, one per red (position, velocity, acceleration, full 3D covariance, fed with directions and pixel sizes), 56 loose guesses for a red it has lost, the trap, and where to point the camera. While searching it knows that a picture taken mid-swing is too blurred to rule anything out, and it goes back for a second look at anything odd. `tell.js` is the up-close part, `habits.js` what they learned.
- `pincerv2/escape.js` is escape mode: thumbs, keys, the cards and how you compare. `stick.js` turns a thumb into a flight path.
- `pincerv2/scene.js` draws everything in plain WebGL2 with no library: the evening light, the ground, trees, houses, the drones, the bubble and every line. `land.js` grows the countryside from a seed, `bubble.js` stretches the skin over the 44 ways out, `show.js` is the trails, futures, nets, parachutes and the dust that streaks past, `view.js` the cameras: from above, on a tail, round a catch, and flying from one to the next. `sound.js` makes the sound out of the motor speeds, with Doppler and slow motion (it's off until you turn it on).
- `pincerv2/hud.js` writes the names, lock marks and camera readouts, `panel.js` draws the instruments, `results.js` holds the measurements and the chart, and `app.js` runs it all. The chance of a catch in the next second is measured too: how often one really came after each score, over an hour of chases.
- `node pincerv2/cheat-test.mjs` secretly moves drones that neither camera can see and confirms A and B do exactly the same thing anyway. With a person flying it also moves the stick the other way while nobody can see it. It also checks that no file they're made of loads the one the reds are programmed in. `node pincerv2/drone-test.mjs` checks the flight physics against hand calculations.
- Add `?seed=123` to the URL to replay a sky.

## Spacion

[7josh.com/spacion](https://7josh.com/spacion/) is nine sensors watching the same sky, and one engine working out what's really there. Drones, birds and cars move around a small valley in real weather, and the sensors get fooled the way real ones do. Drag the line to compare the world with what the sensors made of it, or switch to *Objects only* to see where each drone really went against where the engine thought it was going. Every drone has a box with its track, its forecast, what gives it away and which sensors can see it. Every sensor opens to its own live view and raw data.

The engine never knows what kind of sensor it's listening to. Each one has an adapter that turns its native output into the same observation (a direction, maybe a range, how unsure it is, whether it looks more like a drone or a bird, and when it was captured), so a new sensor needs an adapter and nothing else. The Lab has one to edit and plug in.

### What makes the data hard

- Everything is its real size. A camera drone is 40 cm across, which is about 6 pixels on a 4K camera at 200 m, and on radar it's as small as a gull.
- **Radar:** echoes fade with the fourth power of range and flicker from scan to scan. Hovering drones vanish. Branches in the wind look like slow movers, and height goes wrong near the ground.
- **LiDAR:** a small dark drone gets one or two laser points, inside about 90 m. Rain and fog send back false echoes.
- **Cameras:** sun glare, haze, raindrops on the lens, drones lost against trees. Far away, birds and drones get mixed up.
- **Thermal:** needs a cold sky behind the drone, and freezes for a second now and then to recalibrate.
- **Radio finder:** signals bounce off buildings, everyone's Wi-Fi is on, and a drone flying itself is silent.
- **Remote ID:** once a second, from the drone's own GPS, whose error drifts instead of averaging out. Messages get lost, and it can be faked.
- Masts sway, links drop, data arrives late and unevenly, gusts hit, flocks cross. *Let things go wrong* in Settings turns the bad luck off.

The LiDAR numbers follow the [Ouster OS1 datasheet](https://autonomoustuff.com/-/media/Images/Hexagon/Hexagon-Core/autonomousstuff/pdf/ouster-os1-rev7-datasheet.ashx), and the radar size of a small quadcopter (-17 dBsm) is the one quoted in [this drone detection paper](https://arxiv.org/pdf/2207.01927). The rest are sensible figures for that class of hardware, not measurements of one device.

### How it works

- `spacion/js/world.js` is the truth: terrain, drones, birds and cars. Only the sensors and the scoring may read it.
- `spacion/js/sensors.js` is what each device would really output. `adapters.js` turns that into observations. `sim.js` runs the clocks, the network and the bad luck.
- `spacion/js/engine.js` fuses them. Readings go back in the order they were captured, get matched to objects by probability, and run through one Kalman filter per object that loosens up when the object starts dodging. An object is only confirmed when two sensors that can really pin it down keep watching it, so a faked broadcast rarely gets there. What it is gets decided the same way, one capped vote per sensor.
- `spacion/js/map.js` is the evidence map, a sparse grid that keeps each sensor's evidence for *something here* and *empty* apart, which is how it can say two of them disagree (red, usually the glass building).
- `spacion/js/calibrate.js` works out where a knocked sensor really points, from known spots.
- `spacion/js/view.js` is the 3D side, `feeds.js` draws what each sensor sees, `app.js` is the page, `lab.js` is the Lab, `metrics.js` keeps score. `three.min.js` is a trimmed build of three.js r188 (MIT License).
- `node spacion/test.mjs` checks all the claims above. Add `?seed=123` to the URL to pick the flights.

## Spacion Live

[7josh.com/spacion/live](https://7josh.com/spacion/live/) is the same idea with real cameras. One device shows the map and a code. Phones and laptops scan it and become cameras, each one finds the people it can see, and the map works out where everybody is in 3D. Until a camera joins, it runs on made-up people.

**Video never leaves a camera.** Each device sends 19 points per person, about ten to thirty times a second, straight to the map over WebRTC (Supabase Realtime introduces them, and carries a few frames a second if there's no direct line). Nothing is recorded or stored, there are no faces and no names, and a camera always says on its own screen that it's on. Google's detector normally reports usage back to Google, so that's taken out of the copy here, and the page's security policy blocks every connection it doesn't need.

### Zero

The main camera (the laptop, if its camera is on) is the middle of the map, and every phone is measured from it. A phone is on the map from the second it joins, dimmed and marked "not placed yet". It finds its real place by itself once it and another camera have both seen one person for a couple of seconds. **Zero** does the same on purpose: it counts down on every screen, somebody turns around on the spot, and everything is placed from scratch. The ring under a phone is how unsure its spot is, and it shrinks as people move about.

`solve` in `geo.js` does it. It works out where every camera is, how it's tilted, how zoomed in it is, how much its lens bulges and how late its clock runs:

1. The detector gives a rough life-size body for every frame. The walker's height says how big it really is, so its size in the picture says how far away it is.
2. Two cameras' bodies are laid on top of each other, which says roughly where one stands from the other. A few versions of that are tried, because a body can be read back to front.
3. Then everything moves together (a bundle adjustment) until every joint lands in the right place in every picture. With only seconds to go on, how far away a body that size must be, what a normal zoom looks like and which way the phone says is down all keep it from talking itself into something silly.
4. Feet give the floor. If nobody's feet are in view, the main camera is taken to be a metre up.

If a phone is picked up, its motion sensor says so, the map forgets where it was, and it's found again once it's put down. A camera without one gets caught when the people it sees stop matching.

### Following people

- `see.js`: MoveNet looks at the whole picture a few times a second to find everybody, then each person gets a close-up with everybody else greyed out, and MediaPipe follows their joints in it. On its own MediaPipe found both people in a two-person room in 14 to 31% of frames, against about 73% this way.
- `track.js`: every joint of every person is its own Kalman filter. One camera only knows a direction, so it only narrows things down sideways, and a second one from another side does the rest. Limb lengths, body size and whether the views keep agreeing decide who is who.
- `body.js` fills in what a desk hides, so there's always a whole person. `view.js` draws bodies as level slices, and a limb that's a guess comes apart. `host.js` is the map, `cam.js` a camera, `net.js` the joining, `demo.js` the made-up room, `work.js` runs the solving off to the side.

`node spacion/live/test.mjs` checks all of it against the truth, on the made-up room and on what the real detector saw of filmed 3D figures (`test-data.json`). On those, 2.5 seconds puts a phone within about half a metre and 8 seconds within about 30 cm, and one or two people come out within about 20 cm. More people, or people standing in front of each other, is harder. `?j=CODE&pretend=1` (or 2, 3) joins as a pretend camera, and `?cpu` keeps the detector off the graphics chip.

In `pose/`: [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) 1.5.0 and its pose models, MoveNet MultiPose, and a trimmed build of TensorFlow.js 4.22 (all Apache License 2.0, Google). `qr.mjs` is [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT License).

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
