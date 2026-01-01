/**
 * Skill Matching Utility
 * Handles skill normalization, synonym matching, and score calculation
 */

import { Skill, SkillProfile, SkillMatch, MatchResult } from "../types";

/**
 * Normalizes text for matching (lowercase, trim, remove special chars)
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, " ") // Replace special chars with space
    .replace(/\s+/g, " "); // Collapse multiple spaces
}

/**
 * Creates regex patterns for a skill including its synonyms
 */
function createSkillPatterns(skill: Skill): RegExp[] {
  const terms = [skill.name, ...(skill.synonyms || [])];

  return terms.map((term) => {
    // Escape special regex characters
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Word boundary matching to avoid partial matches
    return new RegExp(`\\b${escaped}\\b`, "gi");
  });
}

/**
 * Matches a single skill against job description text
 */
function matchSkill(skill: Skill, text: string): SkillMatch {
  const patterns = createSkillPatterns(skill);
  const matchedTerms = new Set<string>();
  let totalOccurrences = 0;

  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach((match) => matchedTerms.add(match));
      totalOccurrences += matches.length;
    }
  }

  return {
    skill,
    found: matchedTerms.size > 0,
    matchedTerms: matchedTerms.size > 0 ? Array.from(matchedTerms) : undefined,
    occurrences: totalOccurrences > 0 ? totalOccurrences : undefined,
  };
}

/**
 * Calculates match score based on required vs nice-to-have skills
 *
 * Scoring algorithm:
 * - Required skills: 70% weight
 * - Nice-to-have skills: 30% weight
 * - Score = (requiredMatched/requiredTotal * 0.7 + niceToHaveMatched/niceToHaveTotal * 0.3) * 100
 */
function calculateScore(
  requiredMatched: number,
  requiredTotal: number,
  niceToHaveMatched: number,
  niceToHaveTotal: number
): number {
  // Handle edge cases
  if (requiredTotal === 0 && niceToHaveTotal === 0) {
    return 0;
  }

  if (requiredTotal === 0) {
    // Only nice-to-have skills
    return Math.round((niceToHaveMatched / niceToHaveTotal) * 100);
  }

  if (niceToHaveTotal === 0) {
    // Only required skills
    return Math.round((requiredMatched / requiredTotal) * 100);
  }

  // Both types present - weighted calculation
  const requiredScore = (requiredMatched / requiredTotal) * 0.7;
  const niceToHaveScore = (niceToHaveMatched / niceToHaveTotal) * 0.3;

  return Math.round((requiredScore + niceToHaveScore) * 100);
}

/**
 * Analyzes job description text against a skill profile
 *
 * @param jobText - Raw job description text
 * @param profile - User's skill profile
 * @returns Complete match results including score and breakdowns
 */
export function analyzeJobDescription(jobText: string, profile: SkillProfile): MatchResult {
  const normalizedText = normalizeText(jobText);

  // Match all skills
  const allMatches = profile.skills.map((skill) => matchSkill(skill, normalizedText));

  // Separate matched and missing
  const matchedSkills = allMatches.filter((m) => m.found);
  const missingSkills = allMatches.filter((m) => !m.found);

  // Calculate breakdown by priority
  const requiredSkills = profile.skills.filter((s) => s.priority === "required");
  const niceToHaveSkills = profile.skills.filter((s) => s.priority === "nice-to-have");

  const requiredMatched = matchedSkills.filter((m) => m.skill.priority === "required").length;

  const niceToHaveMatched = matchedSkills.filter((m) => m.skill.priority === "nice-to-have").length;

  const breakdown = {
    requiredMatched,
    requiredTotal: requiredSkills.length,
    niceToHaveMatched,
    niceToHaveTotal: niceToHaveSkills.length,
  };

  // Calculate overall score
  const score = calculateScore(
    breakdown.requiredMatched,
    breakdown.requiredTotal,
    breakdown.niceToHaveMatched,
    breakdown.niceToHaveTotal
  );

  return {
    score,
    matchedSkills,
    missingSkills,
    breakdown,
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Finds all positions where matched skills appear in the original text
 * Used for inline highlighting
 *
 * @param originalText - Original (non-normalized) job text
 * @param matchedSkills - Skills that were matched
 * @returns Array of {term, positions} for highlighting
 */
export function findSkillPositions(
  originalText: string,
  matchedSkills: SkillMatch[]
): Array<{ term: string; positions: number[] }> {
  const results: Array<{ term: string; positions: number[] }> = [];

  for (const match of matchedSkills) {
    if (!match.matchedTerms) continue;

    for (const term of match.matchedTerms) {
      const positions: number[] = [];
      const regex = new RegExp(`\\b${term}\\b`, "gi");
      let regexMatch;

      while ((regexMatch = regex.exec(originalText)) !== null) {
        positions.push(regexMatch.index);
      }

      if (positions.length > 0) {
        results.push({ term, positions });
      }
    }
  }

  return results;
}

/**
 * Exports all matching utilities
 */
export const SkillMatcher = {
  analyzeJobDescription,
  findSkillPositions,
  normalizeText,
};
