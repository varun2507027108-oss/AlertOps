import levenPkg from 'leven';

/**
 * Calculates the Levenshtein distance between two strings.
 * Uses the `leven` NPM package, with a fallback for full compatibility.
 */
export function getLevenshteinDistance(a: string, b: string): number {
  try {
    if (typeof levenPkg === 'function') {
      return levenPkg(a, b);
    }
  } catch {
    // Fallback implementation if module import behaves differently in runtime
  }

  return fallbackLevenshtein(a, b);
}

function fallbackLevenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a) return b.length;
  if (!b) return a.length;

  const row: number[] = [];
  for (let i = 0; i <= a.length; i++) {
    row[i] = i;
  }

  for (let i = 1; i <= b.length; i++) {
    let prev = i;
    for (let j = 1; j <= a.length; j++) {
      const val = b[i - 1] === a[j - 1] ? row[j - 1] : Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      row[j - 1] = prev;
      prev = val;
    }
    row[a.length] = prev;
  }

  return row[a.length];
}
