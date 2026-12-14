<div align="center">

# 🎥 KnowReal

**Is that video real?**
KnowReal is a web app that helps you check whether an online video is authentic or AI-generated (a deepfake).

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_App-2ea44f?style=for-the-badge)](https://abhinav0919.github.io/Knowreal/)

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-Demo_mode-orange?style=flat)

</div>

---

## 📖 About

Deepfakes and AI-generated videos are getting harder to spot. KnowReal looks for warning signs such as visual artifacts, audio inconsistencies and metadata signals, and gives the video a score and a verdict, to help tell real footage apart from synthetic media.

> [!WARNING]
> **Demo mode is on.** `USE_MOCK` in `config.js` is set to `true`, so the detection score is not accurate yet. A real detection service will be connected in a later version (see [Roadmap](#%EF%B8%8F-roadmap)).

## 📸 Screenshots

<p align="center">
  <img width="32%" alt="KnowReal screenshot 1" src="https://github.com/user-attachments/assets/74295775-3b24-4633-91f1-b2eab4ea35d3" />
  <img width="32%" alt="KnowReal screenshot 2" src="https://github.com/user-attachments/assets/ab79ea87-5112-4683-9059-5edfc05eacfd" />
  <img width="32%" alt="KnowReal screenshot 3" src="https://github.com/user-attachments/assets/78ad6720-90d3-42ee-8ac0-514333087da1" />
</p>

## ✨ Features

- 📤 Upload a video with a button or by **drag and drop**
- 🔎 Metadata check of the video file
- 📊 A score and a clear verdict (real or likely AI-generated)
- ⚙️ Settings kept in one place (`config.js`): demo mode, API address and score limits
- 📱 Works on phones and desktops

## 🚀 How to run

No installation is needed.

1. Clone the repository:
   ```bash
   git clone https://github.com/Abhinav0919/Knowreal.git
   ```
2. Double-click `index.html`. It opens in your browser.

Or just open the [live demo](https://abhinav0919.github.io/Knowreal/).

## 📁 Project structure

Each file has one job:

| File | Job |
|---|---|
| `index.html` | The page: all sections and the checking tool |
| `style.css` | Colours, layout and phone view |
| `config.js` | Settings (demo mode, API address, score limits) |
| `checker.js` | The brain: metadata check, score, verdict |
| `script.js` | Makes the page work (buttons, drag and drop, result) |

## 🗺️ Roadmap

- [ ] Build the Node.js backend and connect a real detection service
- [ ] Build a Chrome extension that reuses `checker.js` and `config.js`

## 👤 Author

**Abhinav Pandey**

[![GitHub](https://img.shields.io/badge/GitHub-Abhinav0919-181717?style=flat&logo=github)](https://github.com/Abhinav0919)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-abhinav--pandey19-0A66C2?style=flat&logo=linkedin)](https://www.linkedin.com/in/abhinav-pandey19)
