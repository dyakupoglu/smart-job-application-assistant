export interface Skill {
  name: string;
  category: string;
  priority: "required" | "nice-to-have";
  proficiency?: "beginner" | "intermediate" | "advanced" | "expert";
  synonyms?: string[];
}

export interface SkillProfile {
  skills: Skill[];
  metadata: {
    lastUpdated: string;
    version: string;
  };
}

export interface SkillMatch {
  skill: Skill;
  found: boolean;
  matchedTerms?: string[];
  occurrences?: number;
}

export interface MatchResult {
  score: number;
  matchedSkills: SkillMatch[];
  missingSkills: SkillMatch[];
  breakdown: {
    requiredMatched: number;
    requiredTotal: number;
    niceToHaveMatched: number;
    niceToHaveTotal: number;
  };
  analyzedAt: string;
}

export const STORAGE_KEYS = {
  SKILL_PROFILE: "skillProfile",
  SETTINGS: "settings",
} as const;

export interface ExtensionSettings {
  autoAnalyze: boolean;
  enableHighlighting: boolean;
  highlightColor: string;
  showOverlay: boolean;
}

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
