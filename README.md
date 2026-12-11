# KnowReal website

A simple website to check whether a video is likely **real** or **AI-generated**.

## How to open it
Double-click `index.html`. It opens in your browser. No installation is needed.

## Files (one job each)
| File | Job |
|---|---|
| `index.html` | The page: all sections and the checking tool |
| `style.css` | Colours, layout and phone view |
| `config.js` | Settings (demo mode, API address, score limits) |
| `checker.js` | The brain: metadata check, score, verdict |
| `script.js` | Makes the page work (buttons, drag and drop, result) |

## Demo mode
`USE_MOCK` in `config.js` is `true`, so the detection score is **fake** (only for testing the page).
The metadata check is **real**: it looks inside an uploaded file for an AI label.

## Next steps
1. Build the Node.js backend and connect a real detection service.
2. Build the Chrome extension, using the same `checker.js` and `config.js`.
