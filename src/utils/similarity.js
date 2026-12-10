/**
 * String similarity utilities for command typo detection.
 */

/**
 * Computes the Levenshtein edit distance between two strings.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function levenshteinDistance(a, b) {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();

  const rows = s1.length + 1;
  const cols = s2.length + 1;
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[s1.length][s2.length];
}

/**
 * Finds the closest matching command/alias within a reasonable edit distance.
 * @param {string} input
 * @param {string[]} candidates
 * @returns {string|null}
 */
export function findClosestCommand(input, candidates) {
  if (!input || !Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }

  const target = input.toLowerCase();
  const maxDistance = target.length <= 3 ? 1 : target.length <= 6 ? 2 : 3;

  let bestMatch = null;
  let bestDist = Infinity;

  for (const candidate of candidates) {
    const dist = levenshteinDistance(target, candidate);
    if (dist <= maxDistance && dist < bestDist) {
      bestDist = dist;
      bestMatch = candidate;
    }
  }

  return bestMatch;
}
