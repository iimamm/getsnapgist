# Landing page

One page in English, for phones and computers, with the privacy policy and the terms next to it. It is plain HTML, CSS and JavaScript without a build step, and everything it needs is in this folder. It loads nothing from other sites and sets no cookies.

## Before you publish it
| What | Where |
| :-- | :-- |
| The address people write to, now `apps.hossain@gmail.com` | One line near the end of [privacy.html](privacy.html) and of [terms.html](terms.html) |
| The address of the page, for the links in the app, now `https://iimamm.github.io/getsnapgist` | `website` in [apps/mobile/lib/main.dart](../mobile/lib/main.dart) |
| The date at the top of both legal pages | Change it whenever their text changes |

The two pages describe what the code of the app does, in plain words. No lawyer has checked them.

## Add the store links
Open [links.js](links.js) and paste a link between the quotes. The button of that store goes live, and an empty one says "Coming soon". An empty `android` takes the download of the app off the page.

## Publish it on GitHub Pages
The page has a public repository of its own, [getsnapgist](https://github.com/iimamm/getsnapgist), and this one stays private.

Once, make a copy of it beside this repository:

```bash
git clone https://github.com/iimamm/getsnapgist.git ~/Dev/Craft/getsnapgist
```

Then, for every change, bring it in step with this folder and push:

```bash
rsync -a --delete --exclude .git --exclude .DS_Store ~/Dev/Craft/Snapgist/apps/landing/ ~/Dev/Craft/getsnapgist/
cd ~/Dev/Craft/getsnapgist && git add -A && git commit -m "Snapgist 1.1.0" && git push
```

In the settings of that repository, Pages deploys from the branch `main`, `/ (root)`. If the address changes, change it in `index.html` too. The picture shown when someone shares the link needs it.

GitHub asks sites to stay under 100 GB a month. That is about 1,800 downloads of the app.

## A new version of the app
The app is published in one place: the folder `release` of the page's own repository. Put the new APK there and change its name in `links.js` and `index.html`, here and there. This repository ignores APK files. The page reads the version from the name and the size from the file.

## Change it
- **Look:** the colours and the paper slips follow [DESIGN.md](../../DESIGN.md).
- **Video:** made in [apps/video](../video/README.md), which writes it to `media/`. It starts silent, because browsers let no page make a sound by itself. "Sound on" and "Watch the video" play it aloud from the start.
- **Search box:** a small copy of the word search in `query_parser.dart` and `card_search.dart`, over 18 sample cards. On 2026-12-24, 61 searches gave the same cards here and in the app's own code.
- **Screens and film:** photographed on 2026-12-31 from the signed 1.1.0 in an Android emulator, with invented data only. How to make them again: [apps/video](../video/README.md). In three pictures an empty part of the screen is left out, so that what matters fits.
- **Movement:** move and fade things with `transform` and `opacity` only, and give distances as lengths. The browser then does it without touching the page, which keeps it smooth.
- **Speed:** on a slow connection (1.6 Mbit/s) the page stood after 0.9 seconds, with 0.44 MB loaded (2026-12-24).

To look at it here:

```bash
npx http-server@14.1.1 apps/landing -a 127.0.0.1 -p 8123
```
