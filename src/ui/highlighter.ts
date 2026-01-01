/**
 * Highlighter Utility
 * Handles inline keyword highlighting in the page
 */

import { SkillMatch } from "../types";

const HIGHLIGHT_CLASS = "smart-job-assistant-highlight";
const HIGHLIGHT_WRAPPER_CLASS = "smart-job-assistant-highlight-wrapper";

/**
 * Creates CSS for highlighting
 */
export function injectHighlightStyles(color: string = "#fef08a"): void {
  if (document.getElementById("smart-job-assistant-highlight-styles")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "smart-job-assistant-highlight-styles";
  style.textContent = `
    .${HIGHLIGHT_CLASS} {
      background-color: ${color};
      padding: 2px 0;
      border-radius: 3px;
      font-weight: 500;
      transition: background-color 0.2s;
    }
    
    .${HIGHLIGHT_CLASS}:hover {
      background-color: #fde047;
    }
  `;

  document.head.appendChild(style);
}

/**
 * Highlights matched skills in a text node
 */
function highlightInTextNode(textNode: Text, patterns: RegExp[]): void {
  const text = textNode.textContent || "";
  if (!text.trim()) return;

  const matches: Array<{ start: number; end: number; text: string }> = [];

  for (const pattern of patterns) {
    let match;
    pattern.lastIndex = 0;

    while ((match = pattern.exec(text)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
      });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  if (matches.length === 0) return;

  const fragment = document.createDocumentFragment();
  let lastIndex = 0;

  for (const match of matches) {
    if (match.start < lastIndex) continue;

    if (match.start > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.start)));
    }

    const span = document.createElement("span");
    span.className = HIGHLIGHT_CLASS;
    span.textContent = match.text;
    fragment.appendChild(span);

    lastIndex = match.end;
  }

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  textNode.replaceWith(fragment);
}

/**
 * Creates regex patterns from matched skills
 */
function createPatternsFromMatches(matchedSkills: SkillMatch[]): RegExp[] {
  const patterns: RegExp[] = [];

  for (const match of matchedSkills) {
    if (!match.matchedTerms) continue;

    for (const term of match.matchedTerms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      patterns.push(new RegExp(`\\b${escaped}\\b`, "gi"));
    }
  }

  return patterns;
}

/**
 * Recursively walks through DOM and highlights text nodes
 */
function walkAndHighlight(node: Node, patterns: RegExp[], container: Element): void {
  if (!container.contains(node)) return;

  if (
    node.nodeType === Node.ELEMENT_NODE &&
    (["SCRIPT", "STYLE", "NOSCRIPT"].includes((node as Element).tagName) ||
      (node as Element).classList.contains(HIGHLIGHT_CLASS) ||
      (node as Element).id === "smart-job-assistant-shadow-host")
  ) {
    return;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    highlightInTextNode(node as Text, patterns);
    return;
  }

  const children = Array.from(node.childNodes);
  for (const child of children) {
    walkAndHighlight(child, patterns, container);
  }
}

/**
 * Highlights matched skills in the specified container
 */
export function highlightSkills(container: Element, matchedSkills: SkillMatch[]): void {
  if (matchedSkills.length === 0) return;

  const patterns = createPatternsFromMatches(matchedSkills);
  if (patterns.length === 0) return;

  walkAndHighlight(container, patterns, container);
}

/**
 * Removes all highlights from the page
 */
export function removeHighlights(): void {
  const highlights = document.querySelectorAll(`.${HIGHLIGHT_CLASS}`);

  highlights.forEach((highlight) => {
    const text = document.createTextNode(highlight.textContent || "");
    highlight.replaceWith(text);
  });

  document.body.normalize();
}

/**
 * Exports highlighter utilities
 */
export const Highlighter = {
  injectHighlightStyles,
  highlightSkills,
  removeHighlights,
};
