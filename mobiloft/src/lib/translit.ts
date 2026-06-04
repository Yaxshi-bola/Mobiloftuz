// Pure-JS Uzbek Latin -> Cyrillic transliterator with real-time support.
// Handles both Uzbek Latin (with 'o'' system) and Russian-like input gracefully.

const MAP: Record<string, string> = {
  a: 'а',
  b: 'б',
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'ҳ',
  i: 'и',
  j: 'ж',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  q: 'қ',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  x: 'х',
  y: 'й',
  z: 'з',
  // digraphs / special
  sh: 'ш',
  ch: 'ч',
  ng: 'нг',
  // yo
  yo: 'ё',
  yu: 'ю',
  ya: 'я',
  ye: 'е',
  // uppercase
  A: 'А',
  B: 'Б',
  D: 'Д',
  E: 'Е',
  F: 'Ф',
  G: 'Г',
  H: 'Ҳ',
  I: 'И',
  J: 'Ж',
  K: 'К',
  L: 'Л',
  M: 'М',
  N: 'Н',
  O: 'О',
  P: 'П',
  Q: 'Қ',
  R: 'Р',
  S: 'С',
  T: 'Т',
  U: 'У',
  V: 'В',
  X: 'Х',
  Y: 'Й',
  Z: 'З',
  Sh: 'Ш',
  Ch: 'Ч',
  Yo: 'Ё',
  Yu: 'Ю',
  Ya: 'Я',
  Ye: 'Е',
};

// Use a 2-char first pass for digraphs
const DIGRAPHS = Object.keys(MAP).filter((k) => k.length === 2);

export const translit = (input: string): string => {
  if (!input) return '';
  let out = '';
  let i = 0;
  // Detect cyrillic in input -> keep as-is, but translit any latin runs
  const isCyr = (ch: string) => /[Ѐ-ӿ]/.test(ch);
  // Build a string where cyrillic chars are preserved, latin sequences are transliterated.
  let buffer = '';
  const flushBuffer = () => {
    if (buffer) {
      out += translitLatinRun(buffer);
      buffer = '';
    }
  };
  while (i < input.length) {
    const ch = input[i];
    if (isCyr(ch)) {
      flushBuffer();
      out += ch;
    } else {
      buffer += ch;
    }
    i++;
  }
  flushBuffer();
  return out;
};

const translitLatinRun = (s: string): string => {
  let r = '';
  let i = 0;
  while (i < s.length) {
    let matched = false;
    // try digraph (case-insensitive)
    for (const dg of DIGRAPHS) {
      const slice = s.slice(i, i + dg.length);
      if (slice.toLowerCase() === dg.toLowerCase()) {
        const mapKey = /^[A-Z]/.test(slice)
          ? slice[0].toUpperCase() + slice.slice(1).toLowerCase()
          : slice.toLowerCase();
        r += MAP[mapKey] ?? MAP[dg] ?? slice;
        i += dg.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    const ch = s[i];
    r += MAP[ch] ?? MAP[ch.toLowerCase()] ?? ch;
    i++;
  }
  return r;
};
