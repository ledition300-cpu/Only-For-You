# A Rose for You

## Project layout

- `birthday.html` is the full birthday story; `index.html` is the standalone rose animation.
- `src/scripts/` contains birthday page behavior, and `src/styles/` contains page styles.
- `src/rose/` contains the rose animation and phrase scripts.
- `assets/rose/` contains the poster and fonts; `assets/gallery/` contains original and optimized photos.
- `data/` stores source phrase data, and `docs/` stores credits and project notes.
- `tests/` contains dependency-free Node smoke tests.
- `her-garden/` is a separate Vite/React Three Fiber app. Its self-contained `dist-single/` build is embedded in the birthday page; `dist/` and dependencies are build output.

## Run and test

Serve the project root with VS Code Live Server, then open `birthday.html`. Use `index.html` to open the rose by itself. The rose animation requires a WebGL 2 browser.

Run the root smoke tests with:

```powershell
npm test
```

To work on the garden, run `npm --prefix her-garden run dev`. Rebuild the embedded garden after changing its source:

```powershell
npm --prefix her-garden run build:single
```

Keep `her-garden/dist-single/` beside `birthday.html`.

## Deploy to Vercel

The root URL rewrites to `birthday.html`; the standalone rose remains available at `/index.html`. From the project root, authenticate with `vercel login`, then deploy with `vercel --prod`.

## Birthday sequence

The scenes run in this order: lock, rose, hello, letter, gallery, surprise, garden. Scrolling stays locked until the January 1, 2027 countdown (`C.target` in `src/scripts/birthday.js`) completes and the four-digit passcode (`BIRTHDAY_PIN`) is entered. Each scene fades around the 40% visibility threshold, holds for 10 seconds (`PAGE_DWELL_MS`), and smoothly advances. Scrolling unlocks after the garden's 10-second hold. Page navigation buttons are intentionally omitted; the photo viewer retains its own previous/next controls.

To inspect all scenes without waiting, open `birthday.html?preview=1` or choose **Preview all pages** on the lock screen. Preview mode skips the countdown, passcode, unlock intro, and timed holds; use **Exit preview** to return to the normal locked page. The legacy `#preview` URL is supported too.

After a correct passcode, a short heart intro leads into the rose scene; it can be skipped and respects reduced-motion preferences. The Surprise scene displays the unmodified image at `assets/download.png`. The letter's **Print letter** action prints the currently selected language without the rest of the site.

The embedded garden uses its low graphics setting for better performance on integrated GPUs. Gallery photos move independently across the scene, bounce off the edges and one another, and pause while the gallery is inactive or being interacted with. Thumbnails load from `assets/gallery/optimized/`; the viewer loads full-size photos from `assets/gallery/originals/`.

## Editing content

- Update the 143 phrase entries in `src/rose/languages.js`; keep their order to preserve the featured French, English, and Bengali lines. `data/143-languages.txt` is the companion source text.
- Rose geometry and phrase mapping live in `src/rose/garden.js`; animation and rendering are in `film.js`, `sky.js`, and `player.js`.
- Birthday copy, scene timing, and interactions live in `src/scripts/birthday.js`.
- The letter has an English/Romanized Nepali switch; the Nepali translation is written with English letters.
- The Surprise scene's portrait is `assets/download.png`.
- Garden source and textures live in `her-garden/src/` and `her-garden/public/`.
- See `docs/credits.txt` for content notes and sources. Keep the Instrument font license with its files in `assets/rose/fonts/`.

The Romanized Nepali letter translation has not been reviewed by a native speaker. The garden guide lists suggested times to pause; pause the rose at 23 seconds to read the center of the petal.
