// ===============================================
// checker.js  -  the "brain" of KnowReal
// It has 3 jobs:
//   1. scanMetadata()     -> look inside the file for AI labels
//   2. getDetectionScore() -> get a risk score (0 to 100)
//   3. decideVerdict()    -> combine both into one answer
// ===============================================


// ---------- JOB 1: Metadata check ----------
// Some AI tools write a label inside the video file.
// We read a part of the file as text and search for known label words.

// Word used by the IPTC standard for "made by AI". (we compare in small letters)
const AI_LABELS = ["algorithmicmedia"];

// Words that show the file carries "content credentials" (C2PA).
const CREDENTIAL_LABELS = ["c2pa", "jumbf"];

// Read the start and the end of the file as text.
async function readFileAsText(file) {
  const PART = 2 * 1024 * 1024; // 2 MB
  let pieces = [];

  if (file.size <= PART * 2) {
    pieces = [file];                                   // small file: read all
  } else {
    pieces = [file.slice(0, PART), file.slice(file.size - PART)]; // start + end
  }

  let text = "";
  for (const piece of pieces) {
    const buffer = await piece.arrayBuffer();
    text += new TextDecoder("latin1").decode(buffer);
  }
  return text.toLowerCase();
}

// Returns one of:
//   "ai_found"          -> file says it is AI-made
//   "credentials_found" -> file has credentials, but they do not say AI
//   "not_found"         -> no label (this is normal for most videos)
//   "unreadable"        -> we had no file to read (for example, only a link)
async function scanMetadata(file) {
  if (!file) return "unreadable";

  const text = await readFileAsText(file);

  for (const word of AI_LABELS) {
    if (text.includes(word)) return "ai_found";
  }
  for (const word of CREDENTIAL_LABELS) {
    if (text.includes(word)) return "credentials_found";
  }
  return "not_found";
}


// ---------- JOB 2: Detection score ----------
// Gives a number from 0 (looks real) to 100 (looks AI).
// Returns null when no score is available.

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

// FAKE score: the same name always gives the same number.
// It exists only so you can test the screen. It does NOT detect anything.
function fakeScore(text) {
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total = (total * 31 + text.charCodeAt(i)) % 101;
  }
  return total; // a number from 0 to 100
}

async function getDetectionScore(file, url) {
  // Testing mode
  if (CONFIG.USE_MOCK) {
    await wait(800); // pretend it takes some time
    return fakeScore(file ? file.name + file.size : url);
  }

  // Real mode: no service address set
  if (!CONFIG.API_URL) return null;

  // Real mode: send the video (or link) to the service
  try {
    let response;
    if (file) {
      const form = new FormData();
      form.append("video", file);
      response = await fetch(CONFIG.API_URL, { method: "POST", body: form });
    } else {
      response = await fetch(CONFIG.API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url })
      });
    }
    const data = await response.json();
    return Number(data.score);
  } catch (error) {
    return null; // service not reachable
  }
}


// ---------- JOB 3: Decide the verdict ----------
// Follows the rules in section 5.2 of the synopsis.
// Returns { verdict: "real" | "ai" | "unclear", confidence: number, reason: text }

function decideVerdict(score, meta) {
  // Rule 1: the file itself says "AI-made". Strongest proof.
  if (meta === "ai_found") {
    return {
      verdict: "ai",
      confidence: Math.max(92, score === null ? 0 : Math.min(score, 98)),
      reason: "The video file contains a label saying it was made by AI."
    };
  }

  // Rule 2: no score available -> we cannot be sure.
  if (score === null || isNaN(score)) {
    return {
      verdict: "unclear",
      confidence: 50,
      reason: "No detection score is available, and the file has no AI label. Please verify this video in another way."
    };
  }

  // Rule 3: high risk score
  if (score >= CONFIG.HIGH_RISK_MIN) {
    return {
      verdict: "ai",
      confidence: Math.min(score, 95),
      reason: "The detection score is high. No AI label was found, which is common, so confidence is limited."
    };
  }

  // Rule 4: low risk score
  if (score <= CONFIG.LOW_RISK_MAX) {
    return {
      verdict: "real",
      confidence: Math.min(100 - score, 90),
      reason: "The detection score is low and no AI label was found."
    };
  }

  // Rule 5: the middle zone
  return {
    verdict: "unclear",
    confidence: 50 + Math.abs(50 - score),
    reason: "The detection score is in the middle, so the checks do not agree. Please verify this video elsewhere."
  };
}
