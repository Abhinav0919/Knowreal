# KnowReal

Check a video before you forward it. KnowReal looks inside a video file for a label left by AI tools and places the video on a scale from real to AI-made.

**[Open the live site](https://abhinav0919.github.io/Knowreal/)**

> [!WARNING]
> **This is a demo.** The file label check is real. The detection score is a made-up number until a detection service is connected (`USE_MOCK: true` in `config.js`). Do not judge a real video by it. The site says this too.

![KnowReal home page with TV colour bars where the video goes](screenshots/desktop-home.png)

**Contents:** [Why we made it](#why-we-made-it) | [Screenshots](#screenshots) | [The two checks](#the-two-checks) | [Verdict rules](#how-the-verdict-is-decided) | [Run it](#run-it-on-your-computer) | [Files](#files) | [Known limits](#known-limits) | [Roadmap](#roadmap) | [Team](#team)

## Why we made it

AI-made videos spread quickly on chat apps, and many look real. Most people forward first and check later, or never. KnowReal gives one place to stop and check, shows the reason behind its answer, and says "unclear" when it does not know.

Built with plain HTML, CSS and JavaScript. No framework and no build step.

## Screenshots

**A result on a computer**

![Demo result: unclear, with the file label and the detection score shown separately](screenshots/desktop-result.png)

**On a phone**

<p>
  <img src="screenshots/phone-home.png" width="260" alt="KnowReal home page on a phone">
  <img src="screenshots/phone-result.png" width="260" alt="Demo result on a phone">
</p>

## The two checks

| Check | What it does | Status |
|---|---|---|
| File label | Reads the start and end of the file and looks for the IPTC "made by AI" label and C2PA content credentials | Working |
| Detection score | Asks a detection service for a number from 0 (looks real) to 100 (looks AI-made) | Demo number |

Both are joined into one verdict: likely real, likely AI-made, or unclear. A label is the strongest proof, so it wins over the score. Most videos have no label, and many apps remove it, so "no label" does not mean real.

## How the verdict is decided

```mermaid
flowchart TD
    A[Video file or link] --> B{AI label in the file?}
    B -- Yes --> C[Likely AI-made]
    B -- No label --> D{Detection score}
    D -- 70 or more --> C
    D -- 31 to 69 --> E[Unclear]
    D -- 30 or less --> F[Likely real]
    D -- No score --> E
```

The limits 30 and 70 are `LOW_RISK_MAX` and `HIGH_RISK_MIN` in `config.js`. The coloured scale on the page follows them. For a link, the file label cannot be checked, so only the score is used.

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
| `screenshots/` | Pictures for this README |
| `.github/workflows/screenshots.yml` | Takes those pictures again from the live site |

### Connect a real detection service

In `config.js`, set `USE_MOCK` to `false` and put the address in `API_URL`. The service gets the video (form field `video`) or a link (JSON `{ "url": "..." }`) and must answer with `{ "score": 72 }`.

## Design

An empty screen shows TV colour bars. The buttons use the blue bar and "Likely AI" uses the red one. The font is [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk), which was made for a news company.

## Known limits

- The detection score is a demo number, so today only the file label check tells you anything about a video.
- The label is found only if the AI tool wrote one and no app removed it.
- Only the first and last 2 MB of a large file are read. A label in the middle is missed.
- A label can be faked or removed, so no result is final proof.
- "Was this right?" answers are saved only in your own browser.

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
