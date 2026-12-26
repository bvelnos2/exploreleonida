# Experience Leonida

Plan a day out in GTA 6 like you're on vacation there.

**[bvelnos2.github.io/exploreleonida](https://bvelnos2.github.io/exploreleonida/)**

![Experience Leonida](preview.png)

Pick the safehouse you're staying at and how long you've got. You get a day of stops around Leonida, with street directions between them and a reason to be at each one.

## What you can do

**My day.** Plans around your safehouse and chapter, so nothing sends you somewhere that isn't open yet. Go by car, on foot, by bus, metro or ferry. You can also play the day as someone: a talent scout, a corporate fixer, old money, a private investigator.

**Tours.** 23 routes with a guide talking the whole way. Shipwrecks, ghost stories, street art, stolen gold.

**Explore.** The full map with 5,464 places. Start with Wonders: 112 landmarks, stages and oddities. The gummy bears floating off Bayside are in there. So is the piano on the desert island. Tags mark the standouts. Every other place is a small dot, so busy streets stand out, and in dark mode they light up. The number beside an area name is how many places are there. Tap a name to go there. Scenery waits until you zoom in.

**Interiors.** 98 places you can get inside, room by room, with how you get in.

**Share.** Send your day as a postcard, story, post or route video, or print the directions. The code on it opens the same day on someone else's phone.

## Is it worth the drive?

Every place has one of three labels:

- **Things to do:** an activity, a counter or a job. Colored tag on the map.
- **Walk around:** open to explore, but nothing to play. Pale grey tag.
- **Just for looks:** scenery. White tag. The movie theaters and casinos are here, because you can't go in.

Pink tags are shops, food and nightlife, blue is something to play, and purple is side tasks and crime. Plans keep the scenery to short detours, and there's a setting to skip it.

## The map

It's traced from the in-game map and redrawn in the site's own colors. Buildings with a known way in are a warmer color than the rest.

A few things to know:

- The game doesn't say which roads are dirt. Narrow country roads are drawn as dirt, so a few will be wrong.
- Venue spots come from fan maps, checked against the game map.
- Melody Theater in Crosstown is missing. If you know the exact spot, open an issue.
- Lucretia Law Group comes up in search but never in a plan or tour, because walking in can start the finale.

## Fixing a place

Everything is in `places.json`, under `p`. This is Fort Acid:

```json
{"i": "v-fort-acid", "n": "Fort Acid", "k": "show", "q": 3, "x": 304.4, "y": 486.9, "a": "cp", "d": "A bar on the sand near Capri..."}
```

| Field | Meaning |
| --- | --- |
| `i` | Id. Don't change it, shared links depend on it |
| `n`, `d` | Name and description |
| `k` | Kind of place. The full list is at the top of `src/engine.js` |
| `q` | 1 to 5. Higher shows up sooner on the map and more often in plans |
| `x`, `y` | Position. One unit is 32 meters, and y goes up as you head south |
| `a` | Area |
| `z` | 1 for outside only, 2 for story only |

Save the file and reload. There's nothing to rebuild.

To give a place its own symbol, add its id to the list in `src/art.js`. Tag colors are in `TINT` in `src/app.js`. To correct what it says you can do there, add it to `KNOWN` in `src/engine.js` and rebuild.

## Working on the site

It's plain HTML and JavaScript. No framework and nothing to install.

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` by itself won't work, because the page has to load the map files.

`index.html` is built from `src/`, so edit there and then run:

```
python3 src/build.py
```

| File | What's in it |
| --- | --- |
| `src/page.html` | Pages, wording, styles |
| `src/app.js` | My day, Tours and Explore |
| `src/engine.js` | How a day gets picked, what you can do at each place, safehouses and chapters |
| `src/nav.js` | Directions and transit |
| `src/map.js` | Tags, area counts, labels and moving around |
| `src/scene.js` | Map colors, land, roads, buildings and place lights |
| `src/art.js` | Map symbols |
| `src/life.js`, `src/scenes.js` | The characters you can play and their lines |
| `src/share.js`, `src/qr.js` | Postcards, videos, printouts and codes |
| `places.json` | Places, tours and interiors |
| `net.json` | Streets for directions |
| `coarse.json`, `hw.json`, `detail.json`, `tiles/` | The map |

GitHub Pages serves it straight from `main`. If the address ever changes, update `og:url` and `og:image` in `src/page.html` and rebuild, or link previews will point at the old one.

## Credits

Place data is from [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) by fbritoferreira, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with changes and additions. Please keep this credit if you reuse it.

Fan project, not connected to Rockstar Games or Take-Two. GTA and the game's map belong to them.
