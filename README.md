# Experience Leonida

An unofficial GTA 6 travel site. Plan a day, take a tour, or explore a map of over 5,400 places.

It's a static site. There's no server, account or build step needed to host it.

## Put it online with GitHub Pages

1. Create a repository and add everything in this folder to it. `index.html` has to sit at the top level.
2. Open Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`. Save.
4. After a minute or two the site is at `https://YOUR-NAME.github.io/YOUR-REPO/`.

## Run it on your computer

The page loads its data files, so opening `index.html` directly won't work. From this folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | The finished page |
| `places.json` | Places, tours and the interiors guide |
| `net.json` | Streets and transit, used for directions |
| `coarse.json` | The zoomed-out map |
| `hw.json` | Highways |
| `detail.json` | Metro lines, bridges, piers, wetland, helipads and runways |
| `tiles/` | The detailed map, loaded as you zoom in |
| `preview.png` | The picture people see when you post the site's link |
| `src/` | The parts `index.html` is made from |

## Making changes

Edit the files in `src/`, then run `python3 src/build.py` to rebuild `index.html`. Changes made straight to `index.html` are lost the next time you build.

- `page.html`: layout, wording and styles
- `app.js`: tabs, planner, tours and Explore
- `map.js`: how the map is drawn, including its colors
- `art.js`: the little landmark drawings, and which place gets which
- `share.js`: postcards, stories, printed directions, the route video and share links
- `qr.js`: the codes on shared pictures
- `engine.js`: how a day gets planned
- `nav.js`: directions
- `life.js`: careers and lifestyles
- `scenes.js`: roleplay prompts

Places, tours and interiors are in `places.json`, which needs no rebuild.

## Share links

Links and codes on shared pictures use whatever address the site is running on. If you move it, change the address in the `og:url` and `og:image` lines near the top of `src/page.html` too, then rebuild.

Links point at places by a short code made from each place's id in `places.json`. Changing an id breaks links people have already sent.

## Credits

Place data comes from [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) by fbritoferreira, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with changes and additions. Keep this credit and the one in the site footer.

The map was traced from the in-game map and redrawn for this site.

This is a fan project. It isn't connected to or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and the game's map and artwork belong to their owners.
