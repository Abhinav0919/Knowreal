# KnowReal

Check a video before you forward it. KnowReal looks inside a video file for a label left by AI tools and places the video on a scale from real to AI-made.

**[Open the live site](https://abhinav0919.github.io/Knowreal/)**

> [!WARNING]
> **This is a demo.** The file label check is real. The detection score is a made-up number until a detection service is connected (`USE_MOCK: true` in `config.js`). Do not judge a real video by it. The site says this too.

Built with plain HTML, CSS and JavaScript. No framework and no build step.

## The two checks

| Check | What it does | Status |
|---|---|---|
| File label | Reads the start and end of the file and looks for the IPTC "made by AI" label and C2PA content credentials | Working |
| Detection score | Asks a detection service for a number from 0 (looks real) to 100 (looks AI-made) | Demo number |

Both are joined into one verdict: likely real, likely AI-made, or unclear. A label is the strongest proof, so it wins over the score. Most videos have no label, and many apps remove it, so "no label" does not mean real.

## What it does

- Choose a video, drop it on the screen, or paste a link
- Shows the length, size and resolution of the file
- Shows the result of each check separately, with the reason for the verdict
- Marks every result that depends on the pretend score as a demo result
- Reads the file inside the browser. The demo does not upload it
- Works on phones, with a keyboard, and with reduced motion turned on

## Run it on your computer

```bash
git clone https://github.com/Abhinav0919/Knowreal.git
```

Open `index.html` in a browser. Nothing to install.

## Files

| File | Job |
|---|---|
| `index.html` | The page |
| `style.css` | Colours, layout and phone view |
| `config.js` | Settings: demo mode, API address, score limits |
| `checker.js` | The brain: file label, score, verdict |
| `script.js` | Makes the page work: file, link, result, feedback |

### Connect a real detection service

In `config.js`, set `USE_MOCK` to `false` and put the address in `API_URL`. The service gets the video (form field `video`) or a link (JSON `{ "url": "..." }`) and must answer with `{ "score": 72 }`.

## What changed in the December 2026 update

- New design. The empty screen shows TV colour bars, the pattern a channel shows when it has no video, and the result lands on a scale under the video
- The two checks are shown separately, so it is clear which one is real and which is a demo
- A chosen video can be removed, and a file and a link can no longer be mixed up
- Clearer error messages

`config.js` and `checker.js` are unchanged.

## Roadmap

- [ ] Node.js backend with a real detection service
- [ ] Chrome extension that reuses `checker.js` and `config.js`

## Team

Final year project, B.Tech Information Technology.

- **Abhinav Pandey**: front end and extension ([GitHub](https://github.com/Abhinav0919), [LinkedIn](https://www.linkedin.com/in/abhinav-pandey19))
- **Vyom Rathore**: back end and API
- **Anand Tripathi**: metadata, testing and documentation
