// ===============================================
// config.js  -  the settings of KnowReal
// Change values here. No other file needs to change.
// ===============================================

const CONFIG = {
  // true  = use a FAKE detection score (good for testing the screen).
  // false = use the real detection service from API_URL below.
  USE_MOCK: true,

  // Address of your backend or detection service (used when USE_MOCK is false).
  // It must reply with JSON like:  { "score": 72 }   (0 = real, 100 = AI)
  API_URL: "",

  // A score of this value or lower means "low risk" (likely real).
  LOW_RISK_MAX: 30,

  // A score of this value or higher means "high risk" (likely AI).
  HIGH_RISK_MIN: 70
};
