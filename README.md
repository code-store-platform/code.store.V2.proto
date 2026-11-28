# code.store V2 prototype: the homepage hero

One first screen: the headline "AI writes code. We build software that runs your business." over 130 years of business software in 3D (punched cards, mainframes, personal computers, the Internet, SaaS, Paris run by AI agents), ending on code.store. Plain JavaScript and Three.js r160, no framework, no npm.

## Deploy on Render

The repository carries a Blueprint, `render.yaml`: one static site, built by `python3 build.py` into `dist/`.

1. Render Dashboard → **New** → **Blueprint** → pick this repository → **Apply**.
2. Every push to `main` redeploys.

The site is kept out of search engines while it is a prototype. To change that, set `ALLOW_INDEXING` to `true` (in `render.yaml` or in the service's environment) and redeploy. Link previews use the onrender.com address; set `SITE_URL` to a custom domain once there is one.

## Work on it

- `index.html` + `hero.css` + the scripts are the page as authored. `kit.js` holds the shared helpers, `hero.js` the engine (one playhead, transitions, music), `s-*.js` one set per era, `feast.js` the figures that eat the previous era.
- Look at it locally: `python3 -m http.server` in this folder, then open `index.html`. Or build and serve what Render serves: `python3 build.py && python3 -m http.server -d dist`.
- Load any new picture or sound through `K.url('img/…')` (or `K.img`, `K.cutout`, `K.flat`, which do it already): the build renames every file after its content, and that is how the code finds it.

## Credits and caution

Photographs, maps and portraits are credited at the foot of the page. Portraits of living people need legal clearance before this becomes the public homepage.
