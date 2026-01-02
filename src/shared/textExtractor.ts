/**
 * Text Extraction Utility
 * Extracts visible job description text from DOM
 */

/**
 * Checks if an element is visible in the viewport
 */
function isElementVisible(element: Element): boolean {
  // Check if element has dimensions
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return false;
  }

  // Check computed style
  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }

  return true;
}

/**
 * Elements to skip when extracting text
 */
const SKIP_ELEMENTS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "SVG",
  "CANVAS",
]);

/**
 * Extracts visible text from an element and its children
 */
function extractTextFromElement(element: Element): string {
  if (SKIP_ELEMENTS.has(element.tagName)) {
    return "";
  }

  if (!isElementVisible(element)) {
    return "";
  }

  // If it's a text node, return its content
  if (element.nodeType === Node.TEXT_NODE) {
    return element.textContent?.trim() || "";
  }

  // For elements, recursively extract text from children
  let text = "";

  for (const child of Array.from(element.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const content = child.textContent?.trim();
      if (content) {
        text += content + " ";
      }
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const childText = extractTextFromElement(child as Element);
      if (childText) {
        text += childText + " ";
      }
    }
  }

  return text.trim();
}

/**
 * Platform-specific selectors for job description containers
 */
const PLATFORM_SELECTORS: Record<string, string[]> = {
  "linkedin.com": [
    ".jobs-description__content",
    ".jobs-details",
    ".jobs-box__html-content",
    '[class*="job-details"]',
  ],
  "indeed.com": ["#jobDescriptionText", ".jobsearch-jobDescriptionText", '[id*="jobdesc"]'],
  "lever.co": [
    ".posting-headline",
    ".posting-categories",
    ".section-wrapper",
    ".posting-description",
  ],
  "greenhouse.io": ["#content", ".job-post", '[class*="job-description"]'],
  "workable.com": ['[data-ui="job-description"]', ".job-description"],
  "breezy.hr": [".description", '[class*="position"]'],
};

/**
 * Detects the current platform based on hostname
 */
function detectPlatform(hostname: string): string | null {
  for (const [platform, _] of Object.entries(PLATFORM_SELECTORS)) {
    if (hostname.includes(platform)) {
      return platform;
    }
  }
  return null;
}

/**
 * Finds the job description container using platform-specific selectors
 */
function findJobDescriptionContainer(): Element | null {
  const hostname = window.location.hostname;
  const platform = detectPlatform(hostname);

  if (!platform) {
    // Fallback: try generic selectors
    const genericSelectors = [
      '[class*="job-description"]',
      '[class*="description"]',
      '[id*="job-description"]',
      '[id*="description"]',
      "main",
      "article",
    ];

    for (const selector of genericSelectors) {
      const element = document.querySelector(selector);
      if (element && isElementVisible(element)) {
        return element;
      }
    }

    return document.body; // Ultimate fallback
  }

  // Try platform-specific selectors
  const selectors = PLATFORM_SELECTORS[platform];
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && isElementVisible(element)) {
      return element;
    }
  }

  return document.body; // Fallback
}

/**
 * Extracts job description text from the current page
 *
 * @returns Extracted text or null if no content found
 */
export function extractJobDescription(): string | null {
  const container = findJobDescriptionContainer();

  if (!container) {
    console.warn("[Smart Job Assistant] Could not find job description container");
    return null;
  }

  const text = extractTextFromElement(container);

  if (!text || text.length < 50) {
    console.warn("[Smart Job Assistant] Extracted text too short, likely not a job description");
    return null;
  }

  return text;
}

/**
 * Gets the job description container element for inline highlighting
 *
 * @returns Container element or null
 */
export function getJobDescriptionContainer(): Element | null {
  return findJobDescriptionContainer();
}

/**
 * Exports all text extraction utilities
 */
export const TextExtractor = {
  extractJobDescription,
  getJobDescriptionContainer,
  detectPlatform,
};
