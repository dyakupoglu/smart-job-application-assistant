/**
 * Background Service Worker
 * Handles extension lifecycle and storage initialization
 */

import { SkillProfile, ExtensionSettings, STORAGE_KEYS } from "../shared/types";

/**
 * Default skill profile to initialize storage
 */
const DEFAULT_SKILL_PROFILE: SkillProfile = {
  skills: [
    // Programming Languages
    {
      name: "JavaScript",
      category: "Programming Languages",
      priority: "required",
      synonyms: ["JS", "ECMAScript"],
    },
    {
      name: "TypeScript",
      category: "Programming Languages",
      priority: "required",
      synonyms: ["TS"],
    },
    { name: "Python", category: "Programming Languages", priority: "nice-to-have" },

    // Frontend
    {
      name: "React",
      category: "Frontend",
      priority: "required",
      synonyms: ["React.js", "ReactJS"],
    },
    { name: "HTML", category: "Frontend", priority: "required", synonyms: ["HTML5"] },
    { name: "CSS", category: "Frontend", priority: "required", synonyms: ["CSS3"] },

    // Tools
    { name: "Git", category: "Tools", priority: "required", synonyms: ["Version Control"] },
    { name: "Node.js", category: "Tools", priority: "nice-to-have", synonyms: ["Node", "NodeJS"] },
  ],
  metadata: {
    lastUpdated: new Date().toISOString(),
    version: "1.0.0",
  },
};

/**
 * Default settings
 */
const DEFAULT_SETTINGS: ExtensionSettings = {
  autoAnalyze: true,
  enableHighlighting: true,
  highlightColor: "#fef08a",
  showOverlay: true,
};

/**
 * Initializes storage with default values if empty
 */
async function initializeStorage(): Promise<void> {
  try {
    const result = await chrome.storage.local.get([
      STORAGE_KEYS.SKILL_PROFILE,
      STORAGE_KEYS.SETTINGS,
    ]);

    if (!result[STORAGE_KEYS.SKILL_PROFILE]) {
      await chrome.storage.local.set({
        [STORAGE_KEYS.SKILL_PROFILE]: DEFAULT_SKILL_PROFILE,
      });
      console.log("[Smart Job Assistant] Initialized default skill profile");
    }

    if (!result[STORAGE_KEYS.SETTINGS]) {
      await chrome.storage.local.set({
        [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      });
      console.log("[Smart Job Assistant] Initialized default settings");
    }
  } catch (error) {
    console.error("[Smart Job Assistant] Error initializing storage:", error);
  }
}

/**
 * Handle extension installation
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log("[Smart Job Assistant] Extension installed/updated:", details.reason);

  if (details.reason === "install") {
    await initializeStorage();
  } else if (details.reason === "update") {
    console.log("[Smart Job Assistant] Extension updated");
  }
});

/**
 * Handle messages from content scripts or popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("[Smart Job Assistant] Received message:", message.type);
  sendResponse({ received: true });
  return true;
});

/**
 * Listen for action (toolbar icon) clicks
 */
chrome.action.onClicked.addListener((tab) => {
  console.log("[Smart Job Assistant] Action clicked on tab:", tab.id);
});

console.log("[Smart Job Assistant] Background service worker initialized");
