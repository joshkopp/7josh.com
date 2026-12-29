# 7josh.com

What I'm working on, how it works, and where to find me: [7josh.com](https://7josh.com).

The logo is a 7 with a dot, which makes it a j. The home page has the same black and white design as [joshkoppanalil.com](https://joshkoppanalil.com), with the ice-blue dot of the logo as its only color:

1. The opening: the dot drops in, bounces, and draws the 7 behind it. The two snap together, a tile bursts out of the dot and spreads into a sheet, and the camera dives through the dot to the page. It takes 3.2 seconds, and about half that when you come back in the same session.
2. My name, a few words about me and three numbers. "Users" is GoatCounter's visitors, accounts and YouTube subscribers.
3. A card each for Pincer V2, Spacion and Beam, with the real thing running in it, a button to the demo and one to a page about how it works. A fourth card leads to all projects.
4. My links.

Plain HTML, CSS and JavaScript with no build step and no libraries, hosted on GitHub Pages. In `home/`:

- `home.css` and `home.js` are the page.
- `intro.js` is the opening. Every frame is worked out from the time alone, so it looks the same on every screen.
- `displays.js` runs the three displays, each only while it's on screen. `display-pincer.js` plays back a chase from the real engine (recorded by `bake/pincer.mjs`), `display-spacion.js` a stretch of the real sensor fusion, and `display-beam.js` sends a small file through Beam's fountain code. `display-kit.js` is what they share.

The pages behind "How it works" are in `how/`. Every number on them comes from the code or from a test in this repo or in [joshkoppanalil.com](https://github.com/joshkopp/joshkoppanalil.com). The results have the command that reproduces them next to them.

[7josh.com/allproj](https://7josh.com/allproj/) has all 22 projects, the most impressive ones first, and it gets smaller on the way down: three big cards like on the home page, eight medium ones and eleven rows. It's in `allproj/`. The styles come from `home/home.css`, with what's new in `allproj.css`. `previews.js` runs the small animations, each only while it's on screen, and the `preview-*.js` files draw them, from the projects' own rules or data where that's practical.

The files the page loads itself have a `?v=` behind their name. Change one of them and count it up everywhere, or browsers keep the old one for a while.

The fonts are Tanker and Switzer from Fontshare, and Instrument Serif and Martian Mono from Google Fonts. The link icons are Bootstrap Icons (MIT License). With reduced motion on, there's no opening and the displays stand still.

## Beam

[7josh.com/beam](https://7josh.com/beam/) sends a file from a screen to a phone's camera as flashing codes, with no Wi-Fi, cable or app. It works offline after the first visit. A short message opens straight from the scanned link, without the camera.

In the color modes the phone measures where each color lands in every picture, and the heavy loops run in WebAssembly SIMD (`beam/color/`). On a simulated handheld phone Turbo reads 72% of the packets instead of 26%, in about a quarter of the time. Hyper and Ludicrous still need the phone to be held very still. [How Beam works](https://7josh.com/how/beam/) has the rest.

The page's script is in six parts, loaded in this order: `core.js`, `ui.js`, `send.js`, `receive.js`, `audio-mode.js`, `start.js`. The tests are in `beam/tests/`. `beam-sw.js` keeps the offline copy: raise the version in it whenever something in `beam/` changes.

## The glass version

The home page used to be made of glass, and it's still at [7josh.com/glass](https://7josh.com/glass/). Nothing in it turns into something else by magic:

1. You arrive in front of a pane that says "go on, break it". Four hits do, with a tap, a click, a key or the wheel. The cracks run out from where you hit it, short ones join them up like in real glass, and they stop where they meet an older one. The last crack runs around every letter of "hey, i'm josh". So when the pane lets go and falls down, the letters are what's left of it, still flat and full of cracks. Then heat goes over them: the glass glows, the cracks close, the edges go round, and it cools down clear.
2. Scroll down and the name breaks into exactly as many pieces as there are people in the count, one for everybody. They fall, fill up the number from the bottom and get melted together. This one step is the only place where scrolling is taken over, and it always plays to its end. The count is live: when somebody new opens the page, everybody else sees the number melt again with one piece more in it.
3. After that it's an ordinary page. **Pincer V2** and **Spacion** are two slabs of glass with the real thing running in them: Pincer V2 plays back a chase from `pincerv2/engine.js`, drawn by the same code, and Spacion a stretch of its real engine. Clicking anywhere on a slab opens it.
4. The contacts are five heavy glass marbles that drop onto a table and pile up. You can push them, throw them or pick them up, and a tap opens one. Like any glass ball they turn what's behind them upside down, and that's what the big "say hi" is for.
5. Tap a letter and it cracks open around your finger and melts shut again. Every letter has its own note. "put the glass back" at the end puts the pane back up.

The pane only shows when you arrive or reload. Coming back from one of the pages, or with a link like [7josh.com/glass/#links](https://7josh.com/glass/#links), you're straight in.

Every colour is one of the logo's three (ink, ice `#a9c6d8`, foam `#e6e9e9`) or a shade between them, with two exceptions: light that goes through glass comes apart a little, like in a prism, and hot glass is orange. The big letters are Gabarito and the text is Figtree. Pincer V2 uses B612, which was made for cockpit screens, and Familjen Grotesk and Martian Mono are there for the other pages. All are SIL Open Font License and self-hosted in `/fonts`. The link icons are Bootstrap Icons (MIT License). The knock in the sound of a hit is from Kenney's Impact Sounds (CC0).

In `glass/`:

- `light.js` is the studio. Glass only shows what's around it, so this is a dark wall with a band of light, lamps behind the glass on both sides, one above and a window in front. The same file bends light on its way through, each colour a bit differently, and knows how glass glows at which heat.
- `shaders.js` draws the wall, the letters, the pieces, the slabs, the marbles, the pane, and the glow around whatever is very bright. `stage.js` runs those passes.
- `crack.js` works out the cracks. `pane.js` is the pane: 3D pieces with a thickness and a weight, each hit dents it a bit more. A piece that's half letter gets cut in two along the outline, and only the outer half falls.
- `shapes.js` breaks a word into exactly as many pieces as there are people, a few big ones and a lot of small ones, and gives every piece its way from the name to the number: when it lets go, how it falls, and when it lands, the lowest ones first.
- `marbles.js` is the table: five balls that fall, bump, roll and come to rest. The text inside always finds its way back up.
- `app.js` runs it. All the glass stands where its text stands on the page. The canvas is a bit taller than the screen and scrolls along with the page, so the two can't slide against each other. For the one forced step the page is locked and moved from one end to the other, and then the start is lifted out above the top, where you can't scroll to by accident.
- `sound.js` plays `glass.mp3`. `bake/sounds.py` makes it out of thousands of little ringing pieces, thrown together at the same times as in the picture. The button at the top turns it off, and it remembers that.
- `page.js` is the page around it: links, the count, leaving. The count is GoatCounter's visitors, accounts and YouTube subscribers, asked for again every minute. GoatCounter's total can be four hours old, so whoever walks in while the page is open is counted on top until it has caught up. That goes over a Supabase Realtime channel where everybody is just a random number.
- `demos.js` plays the demo from the recording in `demo-data.js` (made by `bake/pincer.mjs`), only while it's on screen. `demo-spacion.js` does the same for Spacion (`bake/spacion.mjs`).
- `bake/letters.py` turns the letters and digits into rounded glass (`letters.webp`, `letters.js`): for every pixel, which way the surface leans and how far it is from the edge, and the outline for the last crack.

The scripts, `letters.webp` and `glass.mp3` have a `?v=` behind their name. Change one of them and count it up everywhere, or browsers keep the old one for a while.

It lowers its own resolution to stay smooth (not on a phone that's only saving power) and stops when the tab is hidden. With reduced motion or data saver on, or without WebGL2 or JavaScript, the same page shows as a still, with glass made of CSS.

## Dot Runner

[7josh.com/dr](https://7josh.com/dr/) is a 3D studio where a pan-tilt camera tries to keep a runaway red dot centered on a wall. Every load gives a new random path. Pick a tracker (Basic pixel PID, Predictive Kalman filter with feedforward, or You), pick a camera rig, tune the gains or hit Auto-tune, then record a scored 60 second take.

- `dr/engine.js` is the whole simulation with no DOM: dot paths, camera delay, noise and dropped frames, motor limits, the trackers, scoring and auto-tune. It runs at 1 kHz.
- `dr/app.js` is the three.js scene, viewfinder overlay and controls. `dr/tune-worker.js` runs auto-tune off the main thread.
- `dr/three.min.js` is a trimmed build of three.js r188 (MIT License).

## Pincer V2

[7josh.com/pincerv2](https://7josh.com/pincerv2/) is two drones, A and B, guarding a landing spot from a third one that's faster than both of them, live in the browser. Red wins if it gets inside the ring of light, 7 m around it. A and B win if one of them gets within 3 m of it, or if its battery runs out. There's no wall and no ceiling. You watch it like in a chase game: first right behind red with the landing spot ahead, then on the tail of whichever of the two is nearest. Dots of light on the ring show every way red could still get in, blue or green once A or B shuts it, with a line to each from red. Up close you see twelve guesses at red's next second. You can also press **Get past them** and fly red yourself. It grew out of Autonomous Tag, the first Pincer and The Tell, and their old links (`/tag`, `/tag/pincer`, `/tell`) end up here.

### The idea

It used to be a chase in a box. The edge of the sky was the fakest thing about it: without it red would just have flown away, and with it nobody could win, only last longer. Now red wants something, so there's no need for a wall, and it can really beat them.

A faster drone can't be run down, but it has to come to the landing spot. So they stay there, one on either side of the way red is coming in, and shut every door (`guard.js`). There are 49 of them on a ring around and over the light. For each one: what's the first moment red could be there if it gave everything its motors have? And then for A and for B: if I push one way for a tenth of a second and only then find out which door it is, would I still get within 3 m of red in time? That gives a chance that red gets past each of them there, and

    what's open = sum over all doors of (how much that door counts) x P(past A) x P(past B)

Red has to get past both, so the two chances get multiplied. Up to 60 times a second each of them tries 36 pushes of its own with 36 of its partner's, then again finer around the best pair, and takes the one that leaves the least open. Both do the same sum with nearly the same numbers, so nobody has to be the boss. They also keep far enough apart not to fly into each other, and if one of them lies on the ground or is too far off to be back in time, it says so and the other one stands alone.

They don't only block. Whenever red is near, each of them also looks for the push that would catch it right there, and takes it if the same sum says that less than 10% would be open afterwards. If red takes its time they come out for it, but only as far as they can both be back before it's in. For that they go by what its motors could do, not by how fast it has flown so far. Otherwise you could hover until they're right in front of you and then bolt.

When they lose sight of it, it becomes 56 guesses. Each of those flies on and swerves at random, every picture crosses off the ones it should have shown, and what's left is where they look.

Catching it is harder than being in the way. A camera shows the world a tenth of a second late, and a dodge copied that late ends about 3 m off, which is as near as they need to get. So inside 43 m these two stop reacting and read what gives a dodge away (`tell.js`):

1. **It leans.** A quadcopter can only push along its own up, so it has to roll before it can turn. Each of them keeps up to 24 stories of which way red wants to go and since when, flies each one with the real flight physics, and drops the ones that would have red leaning differently from what its camera saw.
2. **It reacts.** What red does now is its answer to what it saw a quarter second ago. What it saw was A and B, and they know where they were. Their own past is what predicts it.
3. **It has habits.** How likely it is to change its mind, and which of 24 ways it then goes, was learned by watching 6,423 changes of mind through A's own camera, starting from knowing nothing (`pincerv2/learn/`).
4. **They split its futures.** The stories fly on into twelve futures of 1.2 s. Each of them takes the push that meets the most of the ones its partner leaves open. Filling in around each other like that always covers at least half of what the best pair on their lists could.

Why that beats reacting: red needs 0.25 s to react, their cameras only 0.1 s. So everything red's next move is based on has already happened, and they've already seen it. All that's left to guess is which of its habits wins.

None of the parts is new by itself. There are papers on guarding a target from something faster, on covering ground as a team and on guessing an opponent's plan. We didn't find one that puts them together like this, which isn't proof that there is none.

### Is the physics real?

Every drone is a rigid body with four motors, stepped 480 times a second, and since the landing spot came in its numbers are from measurements (the sources are at the top of `drone.js`). Before that a few were made up to feel right: motors that turned 41,000 rpm, props that kept their grip far too long, and half a kilo with the inertia of something heavier.

- **Thrust** is from a 2207.5 1950KV motor with a 5.1 inch prop on [its maker's test stand](https://www.ligpower.com/product/christmas-edition-2207_5-fpv-motor.html): 1586 g at 33,459 rpm. The formula is within 4.5% of their table from 40% throttle up, and 10% at 20%.
- **How it fades with speed** is from a three-blade 5 inch prop in the wind tunnel of the [UIUC propeller database](https://m-selig.ae.illinois.edu/props/volume-2/propDB-volume-2.html), together with what the motor's voltage, current and resistance still allow. At 55 m/s 47% of the thrust is left.
- **Mass, inertia and motor lag** are about those of the drone in the [NeuroBEM paper](https://arxiv.org/abs/2106.08015): 0.7 kg, 33 ms.
- **Drag** depends on which side the air comes from. The part from the props is what [Faessler, Franchi and Scaramuzza](https://arxiv.org/abs/1712.02402) measured on a racer.
- **The battery** is a 6S 1300 mAh pack, and the motors draw what those on the test stand did.

What comes out is 198 km/h flat out at a lean of 76°, 8 minutes of hovering, and an empty battery after 27 seconds flat out. `node pincerv2/drone-test.mjs` checks all of it against the measurements.

One number is a guess: nobody publishes how much air a racing quad catches (CdA). It's set to 140 cm² flat on, which gives it the top speed real ones have. What's missing: wind, the air the props stir up for each other and for the next drone, the battery getting weaker as it empties, and air getting thinner with height (1% at 100 m).

### Does it work?

How many reds get through with A and B at 45 m/s, the same reds in the same twelve skies for both, five minutes each (`node pincerv2/race.mjs`). On the page the first Pincer also guards its own copy of the sky you're watching, so you can see them race.

<!-- race -->
| red's top speed | get past the first Pincer | get past V2 |
| --- | --- | --- |
| 35 m/s | 0.3 ± 0.3% | 0.4 ± 0.4% |
| 45 m/s | 38.3 ± 3.1% | **0 of 285** |
| 50 m/s | 42.0 ± 3.1% | **0 of 291** |
| 55 m/s | 39.7 ± 3.1% | **0 of 299** |

When the two don't work together, at 55 m/s 84% get past the first Pincer and 6.4% past V2. With no habits learned the doors stay just about shut as well (2.1 ± 0.9% get in), but they catch red less often: 16% fly until their battery is empty, instead of 0.3%. It takes about 50 ms of computing for a second in the sky, so a twentieth of one laptop core.

Red's own pilot isn't the only one that tries. `learn/lab/gaunt.mjs` sends in fourteen kinds of nasty ones: some that know where A and B are and think two moves ahead, some that dive in from above, some that hover just over the grass and then bolt, and some that fly out of sight and come in from behind. Of 1,680 of those 2 got in.

<!-- /race -->

### Several at once

In the settings you can send three or six reds at once. That's a lot harder, and it's not the flying: two cameras can't watch everybody.

| reds up at once | get past the first Pincer | get past V2 |
| --- | --- | --- |
| 3 | 65.4 ± 2.0% | **9.7 ± 1.0%** |
| 6 | 72.9 ± 1.4% | **27.5 ± 1.2%** |

If both of them had a camera on every red all the time, it would be 3.9 ± 0.8% and 13.5 ± 1.4%. So most of what still gets in does because nobody was looking, and that's what they mind the most with more than one up:

- **Every red out of sight is 56 guesses of its own.** They're told when one takes off, so they also know how near it can be by now at the very best.
- **A look has a price.** Not knowing where a red is costs something every second, and more the sooner it could be in. Looking at one they know starts that clock again, looking where one might be may find it, and whatever isn't in the picture gets older. Each of them takes the look that saves the most per second, there and back again.
- **They tell each other where they're looking**, so they don't both watch the same one. Pictures that are taken but not here yet count as taken.
- **Two near at once?** Then each of them takes one. Otherwise they stay together, because alone they're a lot worse.

### Red learns too

Red's own pilot used to have the same habits forever, written by hand, and A and B counted on them. Now `red.js` picks the best of 29 ways to go by adding up 11 reasons, like toward the landing spot, far from both, or against the way the nearest one slides. How much each counts, how close it lets them come before it dodges and how long it sticks with something are 16 numbers, and those come from practice (`learn/arms.mjs`):

1. Fifteen versions of red fly the same twenty skies. The best four decide where the next fifteen start from (the cross-entropy method).
2. After six rounds of that, A and B watch the new red through their own cameras and learn its habits from scratch.
3. And again.

The last time that got it anywhere was before they shut every door: 15% of its flights got through before it practised, 19% after, and 11% once A and B knew its new habits (150 flights each, so give or take 3). That's still the pilot you see, after 7,200 flights. Since then six more reds have trained against that (`learn/lab/train.mjs`), and none of them found a way. Against the final version they got in 4 times in 1,800 flights (`learn/lab/collect.mjs`). What did help A and B was red finding holes, because every hole was something real. They lost sight of it early and then searched the empty sky, or the one going out to meet it forgot that it can't stop on the spot.

It goes on in your browser. Every red on the page flies with slightly different numbers, and they move toward whatever got it further than usual (evolution strategies, `Lessons` in `red.js`). It's stored in the browser and only counts with the usual settings. That part is slow, though: in a test (`node pincerv2/learn/live.mjs`) 400 flights of it made no difference you could measure, 13.7 ± 2.0% before and 12.3 ± 1.9% after.

### What they don't get for free

- **They don't know red's build.** Every red is built a little differently: up to 18% more or less thrust, 30% more or less drag, slower or quicker motors, and up to 18% bigger or smaller. All they have is the usual one as a guess. How big and how draggy this one is are two more states in the Kalman filter, because if it's bigger than you think it's also further away, and only two cameras together can tell. How strong its motors are comes from the hardest push they've seen.
- **Their radio fails.** It takes 50 to 80 ms, loses one message in twelve, and now and then the whole link drops out for up to 0.7 s.
- **They don't always see which way red leans.** A small flat thing looks the same whether it leans toward you or away from you. They get that wrong up to half the time from far away, and have to work out from its flight which it was.
- **You don't get slow motion.** When you're the one flying, it's real speed all the way, like for a real pilot.

What's still simpler than outside: no wind, nothing to hide behind, a net that always works within 3 m, and once red is inside the ring its autopilot gets to brake and land in peace. A and B know where the landing spot is, and they're told when a red has landed or run out of battery. They start every red with a full battery too, but they use less than a third of it. And whoever flies red sees it from behind, with arrows to A and B and the ways they expect, which a real pilot wouldn't.

### Watching them

Under the picture you pick where to watch from. **Auto** finds the best spot by itself, **Above** stays high up, and **Chase** shows what A and B see, in big: one of them, or both, with a line in between that you can drag. The slider starts right on red, goes to the whole picture the camera takes, then out of the drone and up to 42 m behind it. Drag the picture to look around, double click to look straight ahead again.

Through a camera, everything is a tenth of a second old, because that's how late the two of them get it. So when one of them fires its net, red flies on in the picture for a moment before you see it.

### Get past them

[7josh.com/pincerv2/?escape](https://7josh.com/pincerv2/?escape) puts you in red's seat, with the camera right behind you. On a phone you drag anywhere to steer and hold Brake to turn on the spot. On a computer it's the arrow keys or WASD, or dragging with the mouse, and Space brakes. Red keeps the motors, limits and flight controller it always had: `stick.js` only turns a thumb into the direction and speed that red's own pilot would otherwise ask for.

Afterwards it tells you **why they got you**, and what to try instead. `why.js` writes down your flight twenty times a second and looks for the one thing that cost you the most: too slow because you kept turning, straight for too long, dodging too late to get 3 m out of the way, in between the two of them, slowing down when you were already past. Every number in it is measured from your own flight. `node pincerv2/learn/why-test.mjs` prints what simulated people would have been told.

They know that a person is flying, because a drone that's flown by hand has a radio link you can listen for. So on top of what they always do, they ask where you're going (`people.js`). From wherever you are there are 60 ways to go over the next four seconds: swing round to somewhere and fly on, hold a turn, keep doing this, brake, or go for the landing spot, straight or round one side. Each gets points for 30 reasons, like staying on course, whether somebody's in between, the side you usually take or how long you've been doing the same thing, and `e^points` over the sum of all of them is its chance. A way in then counts for more the likelier it is that people start off like that (`plan.js`), but never less than half of what it would count otherwise, so an unlikely one doesn't stay wide open. You see the likeliest ways as lines while you fly, with a dot where one of them could be waiting.

Up close they read you just like red's own pilot. You don't have its habits, but everybody has to lean before they turn, everybody reacts late, and there are only so many ways out. In tests that stopped a strong player far more often than leaving the habits out, and made no difference for weaker ones.

### They learn from real flights

How much each of those 30 reasons counts is all there is to know about people, and it comes from real flights only. The book started out empty again when the landing spot came in, because before that it was another game. All it begins with is common sense: things mostly go on the way they're going, and whoever flies red wants to land.

While you fly, A keeps notes. Ten times a second it writes down where it thinks red, itself and its partner are. That's its own guess from what the cameras saw, never the real thing, and never the stick (`cheat-test.mjs` checks that too). When the flight is over, `learn.js` goes through the notes. For three moments of every second it looks up where you really were 0.8, 1.2, 1.7 and 2.3 s later and gives the credit to the ways that ended up closest. Then the 30 numbers move to where those ways would have been likelier. What was known before is a bell curve around the old numbers, so one flight can only move them as far as it has something to say against all the others, and the curve gets a bit narrower each time. It takes a few milliseconds per flight.

The same code runs in two places:

- **In your browser**, right after your flight, so they're wiser the very next time. Your last eight flights are kept there and count extra: everybody else together is only worth three of yours.
- **On the server** (`learn/server.ts`, a Supabase Edge Function, with `learn/database.sql` behind it). It checks that a flight could be real, learns from it and keeps the result for everybody. One person who flies a lot counts less and less, so nobody can teach them nonsense by flying it a hundred times. The page can read the book but never write it. Opening the function's address runs a made-up flight through all of it and undoes it again, to see if everything still works.

What gets saved is A's notes, how the flight ended, how long it took, how close it got and a random number that says it's the same browser again. No name, no address, and there's a switch in the settings. Only flights with the usual settings where somebody really steered count. The numbers on the page (how many landed, how close the others got, how well they get guessed) come from those flights and nothing else, and as long as there are fewer than ten it just says how many there are.

Before they learn from a flight, they have to guess it. How many times better than chance that went is the honest score, because they'd never seen that flight, and the page draws it over time.

Does learning like this help? You can't measure that on real people beforehand, so `node pincerv2/learn/school.mjs` does it with twelve kinds of simulated ones, with the same stick and eyes that are 0.3 s late (`learn/pilots.mjs`). They never go into the real book. In skies none of them has been in:

| what they know about people | landed | ran out of battery |
| --- | --- | --- |
| common sense only | 1 of 288 | 19% |
| and 12 flights by all kinds | 2 of 288 | 19% |
| and 60 flights by all kinds | 1 of 288 | 20% |
| and six flights by the same pilot | 0 of 288 | 19% |

So not in a way that shows, because hardly anybody gets through to begin with. What does get better is the guessing: the first twelve flights they guessed 2.7 times better than chance, the next 48 it was 3.4 times. Whether it matters against real people is something only real flights can tell.

### The files

- `pincerv2/drone.js` is one quadcopter as a rigid body: four motors with lag, thrust that fades as air rushes through the props, drag, gravity, a battery and `I^-1 (torque - w x Iw)`, stepped 480 times a second. A flight controller turns a wanted velocity into lean, torque and motor speeds. They may roll upside down to pull themselves into a dive. A and B are the same model with a 45 m/s limit, reds vary.
- `pincerv2/engine.js` is the world: the ground, the landing spot and nothing else in the way. Red comes from about 390 m off. A picture holds only where in the frame something is and how many pixels wide, plus which way it leans once it's big enough to tell. Under three pixels it's mostly missed, and fast ones smear. A and B also get motion sensors that drift, late GPS fixes that are a few centimeters off (there's a base station at the landing spot), and a radio that's late and loses things. Reds look around ten times a second, only see what's in range, and react a quarter second late. Within 3 m a net takes it down. After a crash a drone has to flip itself upright before it can fly on.
- `pincerv2/red.js` is red's own pilot and how it learns, `skill.js` what it learned so far.
- `pincerv2/brain.js` is one of the two, walled off from the world. A Kalman filter for itself, one per red (position, velocity, acceleration, size and drag, full covariance, fed with directions and pixel sizes), 56 loose guesses for a red it has lost, where to wait, when to go for it, and where to point the camera. `guard.js` keeps the doors shut. While searching it knows that a picture taken mid-swing is too blurred to rule anything out, and it goes back for a second look at anything odd. `tell.js` is the up-close part, `habits.js` what they learned about red's own pilot, `fly.js` how they imagine a drone flying. `people.js`, `plan.js` and `learn.js` are the part about people.
- `pincerv2/escape.js` is for flying red yourself: thumbs, keys, the cards and how you compare. `why.js` works out why they got you. `stick.js` turns a thumb into a flight path, `memory.js` is what they remember between flights and talks to the server, `likely.js` draws the ways they expect.
- `pincerv2/pincer.css` is the page's look, `shaders.js` the light and materials, and `models.js` the shapes of the drones and everything on the ground.
- `pincerv2/scene.js` draws everything in plain WebGL2 with no library: the night, the ground, trees, houses, the drones, the bubble and every line. `land.js` grows the countryside from a seed, `dome.js` draws the doors, `bubble.js` is the skin the first Pincer's ways in make, `show.js` is the landing spot, trails, futures, nets, parachutes and the dust that streaks past, `view.js` the cameras: from above, on a tail, round a catch, and flying from one to the next. `ride.js` is the chase view. `sound.js` makes the sound out of the motor speeds, with Doppler and slow motion (it's off until you turn it on).
- `pincerv2/hud.js` writes the names, lock marks and camera readouts, `panel.js` draws the instruments, `results.js` holds the measurements and the chart, and `app.js` runs it all. The chance of a catch in the next second is measured too: how often one really came after each score (`learn/odds.mjs`).
- `node pincerv2/cheat-test.mjs` secretly moves drones that neither camera can see and confirms A and B do exactly the same thing anyway. With a person flying it also moves the stick the other way while nobody can see it, and what A writes down to learn from has to stay the same too. It also checks that no file they're made of loads the ones the reds are programmed in. `node pincerv2/drone-test.mjs` checks the flight physics against hand calculations and measurements of real parts.
- `pincerv2/learn/lab/` is what I measured with while working on it: many skies at once, with one setting changed, or with every setting changed a bit at random to see which ones matter (`shake.mjs`), and replays of the ones that got away.
- Add `?seed=123` to the URL to replay a sky.

## Spacion

[7josh.com/spacion](https://7josh.com/spacion/) is nine sensors watching the same sky, and one engine working out what's really there. Drones, birds and cars move around a small valley in real weather, and the sensors get fooled the way real ones do. Drag the line to compare the world with what the sensors made of it, or switch to *Objects only* to see where each drone really went against where the engine thought it was going. Every drone has a box with its track, its forecast, what gives it away and which sensors can see it. Every sensor opens to its own live view and raw data. *Knock a sensor* turns one a few degrees without telling the engine, so you can watch it work out which one it was.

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
- `spacion/js/heal.js` notices when a sensor has been knocked out of place and corrects it, from nothing but where the other sensors say the objects were. With 5 of 8 knocked, that takes the error from 6.60 m to 2.84 m.
- `spacion/js/witness.js` and `witness-net.js` are the second opinion: a recurrent network with 5,674 weights (`witness-weights.js`) that says once a second how likely each sensor is to have been knocked. Nothing is repaired unless it agrees. It was trained on knocks that were only pretended, so it never saw the truth. `spacion/learn/` has the data generator (`gen.mjs`), the trainer (`train.py`, needs PyTorch) and a check that Python and the page agree (`parity.mjs`).
- `spacion/js/calibrate.js` works out where a knocked sensor really points, from known spots.
- `spacion/js/view.js` is the 3D side, `feeds.js` draws what each sensor sees, `app.js` is the page, `lab.js` is the Lab, `metrics.js` keeps score. `three.min.js` is a trimmed build of three.js r188 (MIT License).
- `node spacion/knock.mjs` knocks sensors out of place without telling the engine, and measures how far off it gets without repair, with it, and with the network agreeing first. It takes about ten minutes.
- To train the network again: `node spacion/learn/gen.mjs DIR/train_p 1000 1080 3 pretend 1 2`, the same with `train_p2 1080 1200`, then `val_r 3000 3050 1 real` and `test_r 4000 4080 1 real`, then `python3 spacion/learn/train.py DIR`.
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

[7josh.com/horror](https://7josh.com/horror/) is a table of twenty matchboxes, and every box is a short horror game. You can play any of them alone or with friends, who join with a four letter code or a link. The first ten take up to four people. The other ten take between four and eight, with bots for the empty seats in most of them. You hold a lit match over the table, pick a box and strike to start.

With friends, getting caught isn't the end. You're strung up in the corn, stood in the sea, shut in the boot or sat inside the dollhouse, and somebody has to come and get you. Microphones are off until you turn yours on. After that people hear you from wherever you're standing, and so does whatever is after you. Some of them do impressions: they play back a second or two of something one of you said earlier. Those clips are only ever in memory on the machines in the room, and they go when it closes. Whoever made the room can turn any of that off, or add rules like one torch between everybody.

Every box has five nights. Each one brings in something the last one didn't have (a second monster, a new rule, a power cut), and beating a night opens the next. Losing the same night three times opens it too. After the fifth there's an endless night with a record to beat. Loose matches are hidden around every map, and the tin on the table trades them for charms, up to two at a time. The tin also has curses, which make a night harder and pay better.

It runs on keyboard and mouse, touch or a gamepad, and lowers its own resolution to stay smooth.

Phones get their own controls and their own layout, held upright or sideways. One thumb walks and runs if you push it further, and a shove straight up keeps you running when you let go. The other looks, and a flick turns you most of the way round. You tap a thing to use it, or keep your finger on it if it takes a while, and the words sit on the thing they're about. The buttons go round the big one under your thumb, with their names on. The car has a wheel, the exam puts the answers under your other thumb, the waxworks have a row of poses, and the house in House Rules turns its floor plan to fit. Settings can swap the sides, resize the buttons, or turn your head when you move the phone.

- `horror/js/table.js` is the 3D table. `horror/js/hub.js` is the paper slips, rooms, settings and everything between games. `horror/js/list.js` is the list of games with their rules, fonts and label inks.
- `horror/js/games/` has one file per game. Each builds its map, its characters and its rules, and only loads when you open its box. The `nights` and `long` tables at the top of each class are the five nights and the endless one.
- `horror/js/engine/` is shared. `core.js` renders (fog, bloom, grain, adaptive resolution), `mats.js` paints every texture on the GPU and bakes the light in each map into a 3D texture, `build.js` builds rooms, `sculpt.js` and `people.js` make the clay puppets, `audio.js` synthesizes every sound, `nav.js` and `hunt.js` are how things find you (`hunt.js` also has the director, which calls them off when they've been on top of you for too long and sends them your way when it's been too quiet), and `run.js` is what carries over between nights: matches, charms, curses and which nights are open.
- `horror/js/engine/input.js` turns keys, mouse, fingers, gamepads and the gyroscope into the same few numbers, and draws the thumb controls. `phone.js` is what else a phone needs: a screen that stays on, full screen where the browser allows it, a back button that pauses first, and somebody to show you where your thumbs go. Anything touch with a short side under 540 px counts as a phone, and the layout for it is at the end of `style.css`, upright first, then `.side`.
- `horror/js/engine/net.js` is the rooms. Players find each other through Supabase Realtime, then connect straight to whoever made the room over WebRTC, and fall back to Supabase if they can't. The room's host runs the game and the bots.
- `horror/js/engine/mp.js` is what every game with other people in it shares: who's where, chat, pointing, dancing, ghosts and who gets which award at the end. `coop.js` adds getting caught and being fetched back, for the first ten. `voice.js` is the microphones, straight from person to person over WebRTC, and the impressions. `double.js` is the one who looks like one of you and isn't.
- No downloaded models, sounds or textures. The labels in `horror/labels` are drawn by code and printed one ink at a time, slightly out of line.
- `horror/js/three.js` is a trimmed build of three.js r188 (MIT License). Font licenses are in `horror/fonts/LICENSES.txt`.
- Add `?test` to step frames by hand from the console through `__H`, and `?net=local` to try rooms between tabs without the internet.
