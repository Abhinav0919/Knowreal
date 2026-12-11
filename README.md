# KnowReal website

KnowReal is a web application designed to help users verify the authenticity of online videos and detect AI-generated content. By analyzing visual artifacts, audio inconsistencies, and metadata signals, KnowReal helps distinguish real footage from synthetic media and deepfakes.
##**DEM0**
https://abhinav0919.github.io/Knowreal/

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
`USE_MOCK` in `config.js` is `true`, so the detection score is still not accurate

## Next steps
1. Build the Node.js backend and connect a real detection service.
2. Build the Chrome extension, using the same `checker.js` and `config.js`.

 ##pictures
<img width="1920" height="1080" alt="Screenshot (15)" src="https://github.com/user-attachments/assets/74295775-3b24-4633-91f1-b2eab4ea35d3" />
<img width="1920" height="1080" alt="Screenshot (14)" src="https://github.com/user-attachments/assets/ab79ea87-5112-4683-9059-5edfc05eacfd" />
<img width="1920" height="1080" alt="Screenshot (13)" src="https://github.com/user-attachments/assets/78ad6720-90d3-42ee-8ac0-514333087da1" />
