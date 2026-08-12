import { getLevenshteinDistance } from './leven';

/**
 * Calculate the Levenshtein distance between two strings.
 */
export function calculateLevenshteinDistance(str1: string, str2: string): number {
  return getLevenshteinDistance(str1, str2);
}

/**
 * Calculate similarity score between 0 and 100% based on Levenshtein distance.
 */
export function calculateSimilarityScore(str1: string, str2: string): number {
  if (str1 === str2) return 100;
  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 100;
  const distance = calculateLevenshteinDistance(str1, str2);
  const similarity = Math.max(0, (1 - distance / maxLen) * 100);
  return Math.round(similarity);
}

export { getLevenshteinDistance };
