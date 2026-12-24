<img src="logo.svg" width="96" alt="">

# Raceboard

**A typing race with tuk-tuks.** Type the words to drive your three-wheeler down a Colombo road, against three computer drivers, on a phone or a laptop.

![Four tuk-tuks racing past seaside shops, with a Tanglish text to type below](docs/race.jpg)

## How it works

- **Pick a text:** English, Tanglish or Singlish, written the way people chat.
- **Type to drive.** A wrong letter stalls you. There is nothing to delete: tap the right letter and go on.
- **Rivals match you.** They drive at about your own usual speed, slower or faster if you choose. Phone and laptop speeds are kept apart.
- **Day and night.** The road follows your device's light or dark theme, and movement calms down for people who ask their device for less motion.

Swipes, suggestions and pasted words do not count, so every letter is tapped.

Racing friends through a shared link is the next step and is not built yet.

## Privacy

There is no server, account or tracking. Your speeds and choices stay in your browser's storage, and the fonts are served from this repo.

## Run it

There is nothing to install or build.

```bash
npm start   # serves the folder at http://localhost:8080 (uses Python 3)
npm test    # needs Node 20 or later
```

| File | What it holds |
|---|---|
| `src/model.js` | The rules: reading taps, speed, rivals. No page code, fully tested |
| `src/texts.js` | The race texts |
| `src/scene.js` | Draws the road, the town and the tuks on a canvas |
| `src/sound.js` | Small sounds, made in the browser |
| `src/app.js` | Screens, typing and the race itself |

## Hosting

`.github/workflows/site.yml` tests every push and publishes `main` to GitHub Pages. Turn it on once under **Settings → Pages → Source: GitHub Actions**.

## Licence

Code and art: [MIT](LICENSE). Fonts, both under the SIL Open Font License: [Baloo Thambi 2](fonts/LICENSE-BalooThambi2.txt) and [Atkinson Hyperlegible](fonts/LICENSE-AtkinsonHyperlegible.txt).
