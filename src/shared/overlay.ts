/**
 * Overlay UI Component
 * Creates a floating panel with Shadow DOM showing match results
 */

import { MatchResult } from "./types";

const OVERLAY_ID = "smart-job-assistant-overlay";
const SHADOW_HOST_ID = "smart-job-assistant-shadow-host";

/**
 * Creates the overlay HTML structure
 */
function createOverlayHTML(result: MatchResult): string {
  const { score, matchedSkills, missingSkills, breakdown } = result;

  // Determine score color
  let scoreColor = "#ef4444"; // red
  if (score >= 80) scoreColor = "#22c55e"; // green
  else if (score >= 60) scoreColor = "#eab308"; // yellow
  else if (score >= 40) scoreColor = "#f97316"; // orange

  return `
    <div id="${OVERLAY_ID}" class="overlay">
      <div class="overlay-header">
        <h3 class="overlay-title">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Skill Match
        </h3>
        <button id="close-overlay" class="close-btn" title="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div class="score-section">
        <div class="score-circle" style="border-color: ${scoreColor};">
          <span class="score-value" style="color: ${scoreColor};">${score}%</span>
        </div>
        <div class="score-details">
          <div class="score-row">
            <span class="label">Required:</span>
            <span class="value">${breakdown.requiredMatched}/${breakdown.requiredTotal}</span>
          </div>
          <div class="score-row">
            <span class="label">Nice-to-have:</span>
            <span class="value">${breakdown.niceToHaveMatched}/${breakdown.niceToHaveTotal}</span>
          </div>
        </div>
      </div>
      
      ${
        matchedSkills.length > 0
          ? `
        <div class="skills-section">
          <h4 class="section-title">✓ Matched Skills (${matchedSkills.length})</h4>
          <div class="skills-list">
            ${matchedSkills
              .slice(0, 10)
              .map(
                (match) => `
              <div class="skill-item matched">
                <span class="skill-name">${match.skill.name}</span>
                ${
                  match.skill.priority === "required"
                    ? '<span class="badge required">Required</span>'
                    : '<span class="badge nice">Nice</span>'
                }
              </div>
            `
              )
              .join("")}
            ${
              matchedSkills.length > 10
                ? `
              <div class="more-skills">+ ${matchedSkills.length - 10} more</div>
            `
                : ""
            }
          </div>
        </div>
      `
          : ""
      }
      
      ${
        missingSkills.length > 0
          ? `
        <div class="skills-section">
          <h4 class="section-title">✗ Missing Skills (${missingSkills.length})</h4>
          <div class="skills-list">
            ${missingSkills
              .slice(0, 10)
              .map(
                (match) => `
              <div class="skill-item missing">
                <span class="skill-name">${match.skill.name}</span>
                ${
                  match.skill.priority === "required"
                    ? '<span class="badge required">Required</span>'
                    : '<span class="badge nice">Nice</span>'
                }
              </div>
            `
              )
              .join("")}
            ${
              missingSkills.length > 10
                ? `
              <div class="more-skills">+ ${missingSkills.length - 10} more</div>
            `
                : ""
            }
          </div>
        </div>
      `
          : ""
      }
      
      <div class="overlay-footer">
        <button id="toggle-minimize" class="btn-secondary">Minimize</button>
      </div>
    </div>
  `;
}

/**
 * Creates the overlay CSS styles
 */
function createOverlayStyles(): string {
  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    .overlay {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 360px;
      max-height: 80vh;
      overflow-y: auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
      font-size: 14px;
      color: #1f2937;
      z-index: 2147483647;
      animation: slideIn 0.3s ease-out;
    }
    
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    .overlay-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px 12px 0 0;
    }
    
    .overlay-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
    }
    
    .icon {
      width: 20px;
      height: 20px;
    }
    
    .close-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      border-radius: 6px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: white;
      transition: background 0.2s;
    }
    
    .close-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }
    
    .close-btn svg {
      width: 18px;
      height: 18px;
    }
    
    .score-section {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 20px;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .score-circle {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      border: 4px solid;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    
    .score-value {
      font-size: 24px;
      font-weight: 700;
    }
    
    .score-details {
      flex: 1;
    }
    
    .score-row {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
    }
    
    .score-row .label {
      color: #6b7280;
      font-size: 13px;
    }
    
    .score-row .value {
      font-weight: 600;
    }
    
    .skills-section {
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .skills-section:last-of-type {
      border-bottom: none;
    }
    
    .section-title {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 12px;
      color: #374151;
    }
    
    .skills-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .skill-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border-radius: 6px;
      background: #f3f4f6;
    }
    
    .skill-item.matched {
      background: #d1fae5;
    }
    
    .skill-item.missing {
      background: #fee2e2;
    }
    
    .skill-name {
      font-size: 13px;
      font-weight: 500;
    }
    
    .badge {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .badge.required {
      background: #fef3c7;
      color: #92400e;
    }
    
    .badge.nice {
      background: #dbeafe;
      color: #1e40af;
    }
    
    .more-skills {
      text-align: center;
      padding: 8px;
      color: #6b7280;
      font-size: 12px;
      font-style: italic;
    }
    
    .overlay-footer {
      padding: 12px 16px;
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    
    .btn-secondary {
      padding: 8px 16px;
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .btn-secondary:hover {
      background: #e5e7eb;
    }
    
    .overlay.minimized {
      width: 200px;
      height: auto;
    }
    
    .overlay.minimized .score-section,
    .overlay.minimized .skills-section {
      display: none;
    }
    
    /* Scrollbar styling */
    .overlay::-webkit-scrollbar {
      width: 8px;
    }
    
    .overlay::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 0 12px 12px 0;
    }
    
    .overlay::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 4px;
    }
    
    .overlay::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
  `;
}

/**
 * Creates and injects the overlay into the page using Shadow DOM
 */
export function createOverlay(result: MatchResult): HTMLElement {
  // Remove existing overlay if present
  removeOverlay();

  // Create shadow host
  const shadowHost = document.createElement("div");
  shadowHost.id = SHADOW_HOST_ID;

  // Attach shadow DOM
  const shadowRoot = shadowHost.attachShadow({ mode: "open" });

  // Add styles
  const style = document.createElement("style");
  style.textContent = createOverlayStyles();
  shadowRoot.appendChild(style);

  // Add overlay HTML
  const container = document.createElement("div");
  container.innerHTML = createOverlayHTML(result);
  shadowRoot.appendChild(container.firstElementChild!);

  // Add to page
  document.body.appendChild(shadowHost);

  // Attach event listeners
  attachEventListeners(shadowRoot);

  return shadowHost;
}

/**
 * Attaches event listeners to overlay buttons
 */
function attachEventListeners(shadowRoot: ShadowRoot): void {
  // Close button
  const closeBtn = shadowRoot.getElementById("close-overlay");
  closeBtn?.addEventListener("click", () => {
    removeOverlay();
  });

  // Minimize button
  const minimizeBtn = shadowRoot.getElementById("toggle-minimize");
  const overlay = shadowRoot.getElementById(OVERLAY_ID);

  minimizeBtn?.addEventListener("click", () => {
    overlay?.classList.toggle("minimized");
    if (overlay?.classList.contains("minimized")) {
      minimizeBtn.textContent = "Expand";
    } else {
      minimizeBtn.textContent = "Minimize";
    }
  });
}

/**
 * Removes the overlay from the page
 */
export function removeOverlay(): void {
  const existing = document.getElementById(SHADOW_HOST_ID);
  if (existing) {
    existing.remove();
  }
}

/**
 * Checks if overlay is currently visible
 */
export function isOverlayVisible(): boolean {
  return document.getElementById(SHADOW_HOST_ID) !== null;
}

/**
 * Exports overlay utilities
 */
export const Overlay = {
  createOverlay,
  removeOverlay,
  isOverlayVisible,
};
