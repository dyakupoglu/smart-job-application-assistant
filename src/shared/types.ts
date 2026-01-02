/**
 * Core Types for Smart Job Application Assistant
 * v1: Skill matching and analysis
 * v2: Job tracking (types prepared, not implemented)
 */

// ============================================================================
// V1 TYPES (IMPLEMENTED)
// ============================================================================

/**
 * Represents a single skill in the user's profile
 */
export interface Skill {
  /** Canonical skill name (e.g., "TypeScript") */
  name: string;

  /** Skill category (e.g., "Programming Languages", "Frameworks") */
  category: string;

  /** Whether this is a required skill or nice-to-have */
  priority: "required" | "nice-to-have";

  /** Proficiency level (for future use) */
  proficiency?: "beginner" | "intermediate" | "advanced" | "expert";

  /** Alternative names/synonyms for matching (e.g., ["TS", "typescript"]) */
  synonyms?: string[];
}

/**
 * User's complete skill profile
 */
export interface SkillProfile {
  /** List of all skills */
  skills: Skill[];

  /** Profile metadata */
  metadata: {
    lastUpdated: string; // ISO timestamp
    version: string;
  };
}

/**
 * Result of matching a single skill
 */
export interface SkillMatch {
  /** The skill that was matched */
  skill: Skill;

  /** Whether it was found in the job description */
  found: boolean;

  /** Matched term(s) from the text (if found) */
  matchedTerms?: string[];

  /** Number of times this skill was mentioned */
  occurrences?: number;
}

/**
 * Complete matching results for a job description
 */
export interface MatchResult {
  /** Overall match score (0-100) */
  score: number;

  /** Skills that were found */
  matchedSkills: SkillMatch[];

  /** Skills that were NOT found */
  missingSkills: SkillMatch[];

  /** Breakdown by priority */
  breakdown: {
    requiredMatched: number;
    requiredTotal: number;
    niceToHaveMatched: number;
    niceToHaveTotal: number;
  };

  /** Timestamp of analysis */
  analyzedAt: string; // ISO timestamp
}

/**
 * Storage key constants
 */
export const STORAGE_KEYS = {
  SKILL_PROFILE: "skillProfile",
  SETTINGS: "settings",
  // V2: JOB_DATA will be added here
} as const;

/**
 * Extension settings
 */
export interface ExtensionSettings {
  /** Enable/disable automatic analysis on page load */
  autoAnalyze: boolean;

  /** Enable/disable inline highlighting */
  enableHighlighting: boolean;

  /** Highlight color for matched skills */
  highlightColor: string;

  /** Show overlay by default */
  showOverlay: boolean;
}

// ============================================================================
// V2 TYPES (NOT IMPLEMENTED - PREPARED FOR FUTURE)
// ============================================================================

/**
 * V2: Extracted job posting data
 * NOTE: This is a schema for future use. DO NOT implement extraction logic yet.
 */
export interface JobData {
  /** Unique identifier (generated locally) */
  id: string;

  /** Job title (best-effort extraction) */
  title?: string;

  /** Company name (best-effort extraction) */
  company?: string;

  /** Source URL of the job posting */
  url: string;

  /** Domain/platform (e.g., "linkedin.com", "lever.co") */
  platform: string;

  /** Full job description text */
  description: string;

  /** Match results from skill analysis */
  matchResult: MatchResult;

  /** Application status */
  status: JobStatus;

  /** Custom user notes */
  notes?: string;

  /** Timestamps */
  savedAt: string; // ISO timestamp
  appliedAt?: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

/**
 * V2: Job application status
 */
export type JobStatus =
  | "saved" // Saved for later
  | "applied" // Application submitted
  | "interviewing" // In interview process
  | "offered" // Received offer
  | "rejected" // Application rejected
  | "withdrawn" // User withdrew application
  | "archived"; // Archived/closed

/**
 * V2: Storage structure for saved jobs
 */
export interface JobStorage {
  /** Map of job ID to job data */
  jobs: Record<string, JobData>;

  /** Index by status for quick filtering */
  byStatus: Record<JobStatus, string[]>;

  /** Metadata */
  metadata: {
    totalJobs: number;
    lastUpdated: string;
  };
}

/**
 * V2: Message types for communication between components
 */
export type MessageType =
  | "ANALYZE_PAGE"
  | "SAVE_JOB"
  | "UPDATE_JOB_STATUS"
  | "GET_JOBS"
  | "DELETE_JOB";

/**
 * V2: Message structure for chrome.runtime.sendMessage
 */
export interface ExtensionMessage<T = unknown> {
  type: MessageType;
  payload?: T;
}
