// ===============================================
// script.js - makes the website page work
// (it uses the brain in checker.js)
// ===============================================


// ---------- 1. Find the things on the page ----------
const menuBtn          = document.getElementById("menuBtn");
const nav              = document.getElementById("nav");
const dropZone         = document.getElementById("dropZone");
const fileInput        = document.getElementById("fileInput");
const fileNameText     = document.getElementById("fileName");
const preview          = document.getElementById("preview");
const urlInput         = document.getElementById("urlInput");
const checkBtn         = document.getElementById("checkBtn");
const statusText       = document.getElementById("status");
const resultSection    = document.getElementById("result");
const resultBox        = document.getElementById("resultBox");
const resultTitle      = document.getElementById("resultTitle");
const barFill          = document.getElementById("barFill");
const resultConfidence = document.getElementById("resultConfidence");
const resultReason     = document.getElementById("resultReason");
const demoBadge        = document.getElementById("demoBadge");
const yesBtn           = document.getElementById("yesBtn");
const noBtn            = document.getElementById("noBtn");
const feedbackMsg      = document.getElementById("feedbackMsg");

let chosenFile = null;      // the video file the user picked
let previewUrl = null;      // temporary address used for the preview
let lastAnswer = null;      // the latest result (used for feedback)


// ---------- 2. Phone menu ----------
menuBtn.addEventListener("click", function () {
  nav.classList.toggle("open");
});

// Close the menu after a link is tapped
nav.addEventListener("click", function (event) {
  if (event.target.tagName === "A") {
    nav.classList.remove("open");
  }
});


// ---------- 3. Choosing a file ----------
function setFile(file) {
  if (!file) return;

  if (!file.type.startsWith("video/")) {
    statusText.textContent = "Please choose a video file.";
    return;
  }

  chosenFile = file;
  fileNameText.textContent = file.name;
  statusText.textContent = "";

  // Show a small preview
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  preview.classList.remove("hidden");
}

fileInput.addEventListener("change", function () {
  setFile(fileInput.files[0]);
});

// Drag and drop
dropZone.addEventListener("dragover", function (event) {
  event.preventDefault();
  dropZone.classList.add("dragging");
});
dropZone.addEventListener("dragleave", function () {
  dropZone.classList.remove("dragging");
});
dropZone.addEventListener("drop", function (event) {
  event.preventDefault();
  dropZone.classList.remove("dragging");
  setFile(event.dataTransfer.files[0]);
});


// ---------- 4. Showing the result ----------
function showResult(answer) {
  const titles = {
    real: "LIKELY REAL",
    ai: "LIKELY AI-GENERATED",
    unclear: "UNCLEAR"
  };

  lastAnswer = answer;
  feedbackMsg.textContent = "";
  yesBtn.disabled = false;
  noBtn.disabled = false;

  resultBox.className = "result-box " + answer.verdict;   // gives the colour
  resultTitle.textContent = titles[answer.verdict];
  resultConfidence.textContent = answer.confidence + "% confidence";
  resultReason.textContent = answer.reason;

  // Fill the bar (first reset to 0 so the animation plays every time)
  barFill.style.width = "0";
  resultSection.classList.remove("hidden");
  setTimeout(function () { barFill.style.width = answer.confidence + "%"; }, 50);

  // Demo warning only in testing mode
  if (CONFIG.USE_MOCK) {
    demoBadge.classList.remove("hidden");
  } else {
    demoBadge.classList.add("hidden");
  }

  resultSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}


// ---------- 5. The "Check video" button ----------
checkBtn.addEventListener("click", async function () {
  const file = chosenFile;
  const url  = urlInput.value.trim();

  resultSection.classList.add("hidden");

  // Check the input first
  if (!file && !url) {
    statusText.textContent = "Please choose a video file or paste a link.";
    return;
  }
  if (!file) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("bad protocol");
      }
    } catch (error) {
      statusText.textContent = "That does not look like a valid link.";
      return;
    }
  }

  // Start working
  checkBtn.disabled = true;
  statusText.textContent = "Checking... please wait.";

  try {
    const meta   = await scanMetadata(file);            // check 1
    const score  = await getDetectionScore(file, url);  // check 2
    const answer = decideVerdict(score, meta);          // combine

    statusText.textContent = "";
    showResult(answer);
  } catch (error) {
    statusText.textContent = "Something went wrong. Please try again.";
  }

  checkBtn.disabled = false;
});


// ---------- 6. "Was it correct?" buttons ----------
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
  } catch (error) {
    // If saving is not possible, we simply skip it.
  }

  feedbackMsg.textContent = "Thank you for your feedback!";
  yesBtn.disabled = true;
  noBtn.disabled = true;
}

yesBtn.addEventListener("click", function () { saveFeedback(true); });
noBtn.addEventListener("click",  function () { saveFeedback(false); });


// ---------- 7. Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();
