// ===============================================
// script.js - makes the page work
// (the checking itself is in checker.js)
// ===============================================


// ---------- 1. Find the things on the page ----------
const get = (id) => document.getElementById(id);

const menuBtn       = get("menuBtn");
const nav           = get("nav");
const dropZone      = get("dropZone");
const emptyScreen   = get("emptyScreen");
const fileInput     = get("fileInput");
const preview       = get("preview");
const fileRow       = get("fileRow");
const fileFacts     = get("fileFacts");
const urlRow        = get("urlRow");
const urlInput      = get("urlInput");
const checkBtn      = get("checkBtn");
const statusText    = get("status");
const needle        = get("needle");
const resultSection = get("result");
const yesBtn        = get("yesBtn");
const noBtn         = get("noBtn");
const feedbackMsg   = get("feedbackMsg");

let chosenFile = null;      // the video file the user picked
let previewUrl = null;      // temporary address used for the preview
let lastAnswer = null;      // the latest result (used for feedback)

function setStatus(text, isError) {
  statusText.textContent = text;
  statusText.classList.toggle("error", Boolean(isError));
}

function hideResult() {
  resultSection.hidden = true;
  needle.hidden = true;
}


// ---------- 2. Setup from config.js ----------
get("demoNote").hidden = !CONFIG.USE_MOCK;
get("zoneReal").style.width    = CONFIG.LOW_RISK_MAX + "%";
get("zoneUnclear").style.width = (CONFIG.HIGH_RISK_MIN - CONFIG.LOW_RISK_MAX) + "%";
get("zoneAi").style.width      = (100 - CONFIG.HIGH_RISK_MIN) + "%";


// ---------- 3. Phone menu ----------
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));


// ---------- 4. Choosing a file ----------
function setFile(file) {
  if (!file) return;
  if (!file.type.startsWith("video/")) {
    setStatus("That is not a video file. Choose an MP4, MOV or WebM.", true);
    return;
  }

  removeFile();
  chosenFile = file;
  get("fileName").textContent = file.name;
  fileFacts.textContent = (file.size / 1048576).toFixed(1) + " MB";

  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  preview.hidden = false;
  emptyScreen.hidden = true;
  fileRow.hidden = false;
  urlRow.hidden = true;     // one video at a time: file or link
}

function removeFile() {
  chosenFile = null;
  fileInput.value = "";     // so the same file can be chosen again
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  preview.removeAttribute("src");
  preview.load();
  preview.hidden = true;
  emptyScreen.hidden = false;
  fileRow.hidden = true;
  urlRow.hidden = false;
  setStatus("");
  hideResult();
}

// Add length and picture size once the browser has read them
preview.addEventListener("loadedmetadata", function () {
  const facts = [fileFacts.textContent];
  if (isFinite(preview.duration)) {
    const seconds = Math.round(preview.duration);
    facts.push(Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") + " long");
  }
  if (preview.videoWidth) facts.push(preview.videoWidth + " × " + preview.videoHeight);
  fileFacts.textContent = facts.join(", ");
});

preview.addEventListener("error", function () {
  if (chosenFile) setStatus("Your browser cannot play this video, but you can still check it.");
});

fileInput.addEventListener("change", () => setFile(fileInput.files[0]));
get("removeBtn").addEventListener("click", function () {
  removeFile();
  fileInput.focus();
});

// Drag and drop
dropZone.addEventListener("dragover", function (event) {
  event.preventDefault();
  dropZone.classList.add("dragging");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragging"));
dropZone.addEventListener("drop", function (event) {
  event.preventDefault();
  dropZone.classList.remove("dragging");
  setFile(event.dataTransfer.files[0]);
});


// ---------- 5. Showing the result ----------
const TITLES = { real: "Likely real", ai: "Likely AI-made", unclear: "Unclear" };

const LABEL_TEXT = {
  ai_found: "Found. The file says it was made by AI.",
  credentials_found: "The file has content credentials, but no AI label.",
  not_found: "No label found. This is normal for most videos.",
  unreadable: "Not checked. A browser cannot open the file behind a link."
};

function showResult(answer, meta, score) {
  lastAnswer = answer;
  feedbackMsg.textContent = "";
  yesBtn.disabled = false;
  noBtn.disabled = false;

  // In demo mode only the file label is real proof, so say "demo" in the title
  const isDemo = CONFIG.USE_MOCK && meta !== "ai_found";
  const title = TITLES[answer.verdict];

  resultSection.className = "result " + (isDemo ? "" : answer.verdict);
  get("resultTitle").textContent = isDemo ? "Demo result: " + title.toLowerCase() : title;
  get("resultConfidence").textContent = isDemo
    ? "This verdict comes from a pretend score. It says nothing about your video."
    : answer.confidence + "% confidence";
  get("resultReason").textContent = answer.reason;
  get("labelResult").textContent = LABEL_TEXT[meta];

  const hasScore = score !== null && !isNaN(score);
  get("scoreResult").textContent = !hasScore
    ? "No score available."
    : score + " out of 100" + (CONFIG.USE_MOCK ? " (pretend number, demo only)" : "");

  // A label is stronger than the score, so it moves the needle to the AI end
  const position = meta === "ai_found" ? 100 : score;
  if (meta === "ai_found" || hasScore) {
    needle.style.left = "0%";
    needle.hidden = false;
    needle.getBoundingClientRect();        // start from 0 every time
    needle.style.left = position + "%";
  }

  resultSection.hidden = false;
  resultSection.focus({ preventScroll: true });
  resultSection.scrollIntoView({ block: "nearest" });
}


// ---------- 6. The "Check this video" button ----------
function isWebLink(text) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch (error) {
    return false;
  }
}

get("form").addEventListener("submit", async function (event) {
  event.preventDefault();
  if (checkBtn.disabled) return;

  const file = chosenFile;
  const url  = urlInput.value.trim();
  hideResult();

  if (!file && !url) {
    setStatus("Choose a video file or paste a link first.", true);
    return;
  }
  if (!file && !isWebLink(url)) {
    setStatus("That is not a full link. It should start with https://", true);
    return;
  }

  checkBtn.disabled = true;
  setStatus("Checking...");

  try {
    const meta   = await scanMetadata(file);            // check 1
    const score  = await getDetectionScore(file, url);  // check 2
    if (file !== chosenFile) return;                    // video was changed meanwhile

    setStatus("");
    showResult(decideVerdict(score, meta), meta, score);
  } catch (error) {
    setStatus("The file could not be read. Choose it again.", true);
  } finally {
    checkBtn.disabled = false;
  }
});


// ---------- 7. "Was this right?" buttons ----------
// For now the answer is saved only in this browser (localStorage).
function saveFeedback(isCorrect) {
  if (!lastAnswer) return;

  try {
    const old = JSON.parse(localStorage.getItem("knowrealFeedback") || "[]");
    old.push({
      verdict: lastAnswer.verdict,
      confidence: lastAnswer.confidence,
      correct: isCorrect,
      time: new Date().toISOString()
    });
    localStorage.setItem("knowrealFeedback", JSON.stringify(old));
    feedbackMsg.textContent = "Saved in this browser.";
  } catch (error) {
    feedbackMsg.textContent = "Your browser did not let us save this.";
  }

  yesBtn.disabled = true;
  noBtn.disabled = true;
}

yesBtn.addEventListener("click", () => saveFeedback(true));
noBtn.addEventListener("click", () => saveFeedback(false));
