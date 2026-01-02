/**
 * Content Script
 * Main orchestrator for job description analysis
 */

import { SkillProfile, ExtensionSettings, STORAGE_KEYS } from "../shared/types";
import { TextExtractor } from "../shared/textExtractor";
import { SkillMatcher } from "../shared/skillMatcher";
import { Overlay } from "../shared/overlay";
import { Highlighter } from "../shared/highlighter";

/**
 * Loads skill profile from storage
 */
async function loadSkillProfile(): Promise<SkillProfile | null> {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.SKILL_PROFILE);
    return result[STORAGE_KEYS.SKILL_PROFILE] || null;
  } catch (error) {
    console.error("[Smart Job Assistant] Error loading skill profile:", error);
    return null;
  }
}

/**
 * Loads settings from storage
 */
async function loadSettings(): Promise<ExtensionSettings> {
  const defaults: ExtensionSettings = {
    autoAnalyze: true,
    enableHighlighting: true,
    highlightColor: "#fef08a",
    showOverlay: true,
  };

  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
    return { ...defaults, ...(result[STORAGE_KEYS.SETTINGS] || {}) };
  } catch (error) {
    console.error("[Smart Job Assistant] Error loading settings:", error);
    return defaults;
  }
}

/**
 * Main analysis function
 */
async function analyzeJobPage(): Promise<void> {
  console.log("[Smart Job Assistant] Starting job analysis...");

  // Load skill profile
  const profile = await loadSkillProfile();
  if (!profile || profile.skills.length === 0) {
    console.warn("[Smart Job Assistant] No skill profile found. Please configure your skills.");
    showNoProfileMessage();
    return;
  }

  // Load settings
  const settings = await loadSettings();

  // Extract job description
  const jobText = TextExtractor.extractJobDescription();
  if (!jobText) {
    console.warn("[Smart Job Assistant] Could not extract job description from page.");
    return;
  }

  console.log(`[Smart Job Assistant] Extracted ${jobText.length} characters of job text`);

  // Analyze against skill profile
  const result = SkillMatcher.analyzeJobDescription(jobText, profile);

  console.log("[Smart Job Assistant] Analysis complete:", {
    score: result.score,
    matched: result.matchedSkills.length,
    missing: result.missingSkills.length,
  });

  // Show overlay
  if (settings.showOverlay) {
    Overlay.createOverlay(result);
  }

  // Highlight matched skills
  if (settings.enableHighlighting && result.matchedSkills.length > 0) {
    const container = TextExtractor.getJobDescriptionContainer();
    if (container) {
      Highlighter.injectHighlightStyles(settings.highlightColor);
      Highlighter.highlightSkills(container, result.matchedSkills);
      console.log("[Smart Job Assistant] Highlighted matched skills");
    }
  }
}

/**
 * Shows a message when no skill profile is configured
 */
function showNoProfileMessage(): void {
  const message = document.createElement("div");
  message.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #fef3c7;
    border: 2px solid #fbbf24;
    border-radius: 8px;
    padding: 16px;
    max-width: 320px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
    color: #92400e;
    z-index: 2147483646;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;

  message.innerHTML = `
    <strong style="display: block; margin-bottom: 8px;">⚠️ No Skill Profile</strong>
    <p style="margin: 0;">Click the extension icon to configure your skills before analyzing jobs.</p>
  `;

  document.body.appendChild(message);

  // Auto-remove after 5 seconds
  setTimeout(() => message.remove(), 5000);
}

/**
 * Initializes the content script
 */
function init(): void {
  console.log("[Smart Job Assistant] Content script initialized");

  // Detect platform
  const platform = TextExtractor.detectPlatform(window.location.hostname);
  console.log("[Smart Job Assistant] Detected platform:", platform || "unknown");

  // Wait for page to be fully loaded
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", async () => {
      const settings = await loadSettings();
      if (settings.autoAnalyze) {
        // Small delay to ensure dynamic content is loaded
        setTimeout(analyzeJobPage, 1000);
      }
    });
  } else {
    // Already loaded
    loadSettings().then((settings) => {
      if (settings.autoAnalyze) {
        setTimeout(analyzeJobPage, 1000);
      }
    });
  }

  // Listen for manual analysis trigger from popup
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === "ANALYZE_PAGE") {
      analyzeJobPage()
        .then(() => sendResponse({ success: true }))
        .catch((error) => sendResponse({ success: false, error: error.message }));
      return true; // Keep channel open for async response
    }

    if (message.type === "TOGGLE_OVERLAY") {
      if (Overlay.isOverlayVisible()) {
        Overlay.removeOverlay();
      } else {
        analyzeJobPage();
      }
      sendResponse({ success: true });
      return true;
    }

    if (message.type === "REMOVE_HIGHLIGHTS") {
      Highlighter.removeHighlights();
      sendResponse({ success: true });
      return true;
    }
  });
}

// Start the extension
init();
