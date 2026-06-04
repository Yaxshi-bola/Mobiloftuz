// Phone normalization & fuzzy matching helpers
// All of these must match the same record:
//   +998901230035
//   998901230035
//   90 123 00 35
//   90-123-00-35
//   901230035
//   90-123-0035

export const normalizePhone = (raw: string): string => {
  if (!raw) return '';
  const digits = raw.replace(/\D+/g, '');
  if (!digits) return '';
  // strip leading 00 (international) or +
  let d = digits;
  if (d.startsWith('00998')) d = d.slice(2);
  if (d.startsWith('998')) d = d.slice(3);
  // if number starts with 0, drop it
  if (d.startsWith('0')) d = d.slice(1);
  return d; // expected 9 digits (e.g. 901230035)
};

export const phoneVariants = (raw: string): string[] => {
  const n = normalizePhone(raw);
  if (!n) return [];
  return [
    `+998${n}`,
    `998${n}`,
    n,
    `+998 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7, 9)}`,
    `${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7, 9)}`,
    `${n.slice(0, 2)}-${n.slice(2, 5)}-${n.slice(5, 7)}-${n.slice(7, 9)}`,
    `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6, 9)}`,
  ];
};

export const formatPretty = (raw: string): string => {
  const n = normalizePhone(raw);
  if (n.length === 9) {
    return `+998 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7, 9)}`;
  }
  return raw;
};

// Simple Damerau-Levenshtein distance for fuzzy matching (typo tolerance)
export const damerauLevenshtein = (a: string, b: string): number => {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const d: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
};

export const fuzzyIncludes = (haystack: string, needle: string): boolean => {
  if (!needle) return true;
  const a = haystack.toLowerCase();
  const b = needle.toLowerCase();
  if (a.includes(b)) return true;
  // Allow up to 1 typo for short, 2 for long
  const tolerance = b.length <= 4 ? 1 : b.length <= 8 ? 2 : 3;
  // windowed compare
  if (b.length > a.length + tolerance) return false;
  let best = Infinity;
  for (let i = 0; i <= a.length - b.length; i++) {
    const win = a.slice(i, i + b.length);
    const d = damerauLevenshtein(win, b);
    if (d < best) best = d;
    if (best <= tolerance) return true;
  }
  return best <= tolerance;
};
