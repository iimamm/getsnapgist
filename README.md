# Landing page

One page in English and Bangla, for phones and computers, with the privacy policy and the terms next to it. It is plain HTML, CSS and JavaScript without a build step, and everything it needs is in this folder. It loads nothing from other sites and sets no cookies.

## Before you publish it
| What | Where |
| :-- | :-- |
| Your email address, now `demo@gmail.com` | One line near the end of [privacy.html](privacy.html) and of [terms.html](terms.html) |
| The address of the page, for the links in the app, now `https://iimamm.github.io/getsnapgist` | `website` in [apps/mobile/lib/main.dart](../mobile/lib/main.dart) |
| The date at the top of both legal pages | Change it whenever their text changes |

The two pages describe what the code of the app does, in plain words. No lawyer has checked them.

## Add the store links
Open [links.js](links.js) and paste a link between the quotes. The button of that store goes live, and an empty one says "Coming soon". An empty `android` takes the download of the app off the page.

## Publish it on GitHub Pages
GitHub Pages is free for public repositories. For a private one it needs a paid plan.

**From this repository, if it is public or on a paid plan**
1. Push.
2. Once: Settings, Pages, Source: **GitHub Actions**.
3. Actions, **landing page**, **Run workflow**. Do this again after every change; a push alone publishes nothing. This way the page has no app to download, because this repository holds no APK.

**From a repository of its own**, which keeps this one private
1. Copy everything in this folder into a new public repository.
2. If the address changes, change it in `index.html` too. The picture shown when someone shares the link needs it.
3. Push, then Settings, Pages, Deploy from a branch: `main`, `/ (root)`.

GitHub asks sites to stay under 100 GB a month. That is about 1,800 downloads of the app.

## A new version of the app
The app is published in one place: the folder `release` of the page's own repository, [getsnapgist](https://github.com/iimamm/getsnapgist). Put the new APK there and change its name in `links.js` and `index.html`, here and there. This repository ignores APK files. The page reads the version from the name and the size from the file.

## Change it
- **Words:** both languages stand next to each other in the HTML files, as `en` and `bn`. Adding `?lang=bn` to the address opens a page in Bangla.
- **Look:** the colours and the paper slips follow [DESIGN.md](../../DESIGN.md).
- **Video:** made in [apps/video](../video/README.md), which writes it to `media/`. It starts silent, because browsers let no page make a sound by itself. "Sound on" and "Watch the video" play it aloud from the start.
- **Search box:** a small copy of the word search in `query_parser.dart` and `card_store.dart`, over 18 sample cards. On 2026-12-24, 61 searches gave the same cards here and in the app's own code.
- **Screens:** photographed on 2026-12-24 in an Android emulator, in both languages, with invented data only. They show the app as it is now, a little newer than release 1.0.0. The film shows 1.0.0.
- **Movement:** move and fade things with `transform` and `opacity` only, and give distances as lengths. The browser then does it without touching the page, which keeps it smooth.

To look at it here:

```bash
npx http-server@14.1.1 apps/landing -a 127.0.0.1 -p 8123
```
