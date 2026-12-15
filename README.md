# akifabbas.com

## Deploy
Drag this whole folder onto the Netlify **Deploys** tab, the same as before.

## Where to edit
| What | File |
|---|---|
| Email, LinkedIn, SoundCloud, CV link | `assets/config.js` (top) |
| Project titles, category, one-line summary, key number, colour, specs | `assets/config.js` → `projects` |
| The full story of each project | `work/project-1.html` to `work/project-4.html` |
| Crate items (music, uni projects, coded sites) | `assets/config.js` → `crate` |
| Bio, tools, languages | `index.html` (About) and `radio.html` |

Titles and numbers set in `config.js` update the home page, the timeline, the radio edit and each project header automatically.

## Adding images
1. Make a folder `img/` and put your screens in it, ideally as `.webp`, about 1600px wide.
2. In a project page, find a slot and add an image inside it:
   `<div class="slot"><img src="../img/project-1/interface-final.webp" alt="Describe the screen"></div>`
   You can delete the `<div class="ph">…</div>` placeholder text next to it.
3. Dry / wet frames have two slots: `.dry` for the before or wireframe, `.wet` for the final.
4. Home page cover images: set `cover: 'img/project-1/cover.webp'` on the project in `config.js`.
5. Crate sleeves: set `cover: 'img/crate/release-1.webp'` in `config.js`.

## Shortcuts built in
Space plays the loop, 1 to 4 open projects, ← → move between sections or projects, R switches radio edit and extended mix, ? shows the list.

## Logo
- `assets/logo.svg` is the Eye contact mark on a transparent background, for your CV, LinkedIn banner or email signature.
- `assets/favicon.svg` is the browser tab icon.
- On the site the mark is drawn by `assets/brand.js`. Put `<span data-mark></span>` anywhere to add one, and its eyes will follow the cursor. `<div data-label></div>` adds the spinning record label and `<div data-tracklist></div>` adds the A1 / A2 sticker.

## About photo
- `assets/img/akif.webp` is your portrait, with a 900px version for phones. The site cuts it into strips in the browser, so you only ever replace this one image.
- To swap the photo, replace both files (same names, full size and 900px) with a new portrait on a dark background.
- The tracklist lines and the full notes text live in the About section of `index.html`.

## Recruiter details (config.js)
- `lookingFor` sets the three boxes above the contact buttons and on the radio edit.
- `timelineYears` writes the years along the top of the Work timeline.
- `quote` shows a short quote in About once `text` is filled in. Leave it empty and the block stays hidden.
- LinkedIn, CV and SoundCloud buttons stay hidden until you replace `#` with a real link, so visitors never hit a dead end.
- `assets/og-image.png` is the preview image LinkedIn, WhatsApp and email show when someone shares your link.

## Light and dark mode
- Everyone starts in dark mode. The sun and moon button switches to light, and the choice is remembered.
- Light mode colours live in `assets/site.css` under `[data-theme="light"]`.

## Languages
- English is at the site root. Dutch, Azerbaijani and Russian are generated into `nl/`, `az/` and `ru/`.
- Do not edit the files inside `nl/`, `az/` or `ru/` by hand. Edit the English pages and `translations.py`, then rebuild (ask Claude, or run `python3 build_i18n.py path/to/site`).
- Project case study text stays in English until you add translated versions to `translations.py`.
- Russian uses the Roboto Flex font, because Archivo has no Cyrillic letters.
