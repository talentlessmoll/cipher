export interface CipherResult {
  text: string;
  grid?: string[][];
}

export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
export const ALPHANUMERIC = 'abcdefghijklmnopqrstuvwxyz0123456789';

const getAlpha = (alphanum: boolean) => (alphanum ? ALPHANUMERIC : ALPHABET);

export const ENGLISH_FREQ: Record<string, number> = {
  a: 8.17, b: 1.49, c: 2.78, d: 4.25, e: 12.7, f: 2.23, g: 2.02, h: 6.09, i: 6.97,
  j: 0.15, k: 0.77, l: 4.03, m: 2.41, n: 6.75, o: 7.51, p: 1.93, q: 0.1, r: 5.99,
  s: 6.33, t: 9.06, u: 2.76, v: 0.98, w: 2.36, x: 0.15, y: 1.97, z: 0.07,
};

export function caesar(text: string, shift: number, decrypt = false, alphanum = false): string {
  const alpha = getAlpha(alphanum);
  const n = alpha.length;
  const s = ((decrypt ? -shift : shift) % n + n) % n;
  return Array.from(text)
    .map((ch) => {
      const lower = ch.toLowerCase();
      const idx = alpha.indexOf(lower);
      if (idx === -1) return ch;
      const out = alpha[(idx + s) % n];
      return ch === lower ? out : out.toUpperCase();
    })
    .join('');
}

export function atbash(text: string, alphanum = false): string {
  const alpha = getAlpha(alphanum);
  const rev = alpha.split('').reverse().join('');
  return Array.from(text)
    .map((ch) => {
      const lower = ch.toLowerCase();
      const idx = alpha.indexOf(lower);
      if (idx === -1) return ch;
      const out = rev[idx];
      return ch === lower ? out : out.toUpperCase();
    })
    .join('');
}

export const rot13 = (text: string): string => caesar(text, 13, false, false);

export function rot47(text: string): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 33 && code <= 126) {
        return String.fromCharCode(33 + ((code - 33 + 47) % 94));
      }
      return ch;
    })
    .join('');
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) { const t = x % y; x = y; y = t; }
  return x;
}

export function isValidAffineA(a: number, alphanum = false): boolean {
  return gcd(a, getAlpha(alphanum).length) === 1;
}

export function modInverse(a: number, m: number): number | null {
  const aMod = ((a % m) + m) % m;
  for (let x = 1; x < m; x++) {
    if ((aMod * x) % m === 1) return x;
  }
  return null;
}

export function affine(text: string, a: number, b: number, decrypt = false, alphanum = false): string {
  const alpha = getAlpha(alphanum);
  const m = alpha.length;
  const aInv = modInverse(a, m);
  if (aInv === null) return text;
  const bMod = ((b % m) + m) % m;

  return Array.from(text)
    .map((ch) => {
      const lower = ch.toLowerCase();
      const x = alpha.indexOf(lower);
      if (x === -1) return ch;
      const idx = decrypt
        ? (((aInv * (x - bMod)) % m) + m) % m
        : (((a * x + bMod) % m) + m) % m;
      const out = alpha[idx];
      return ch === lower ? out : out.toUpperCase();
    })
    .join('');
}

export function vigenere(text: string, key: string, decrypt = false, alphanum = false): string {
  const alpha = getAlpha(alphanum);
  const n = alpha.length;
  const keyChars = key.toLowerCase().split('').filter((c) => alpha.includes(c));
  if (!keyChars.length) return text;
  let ki = 0;
  return Array.from(text)
    .map((ch) => {
      const lower = ch.toLowerCase();
      const idx = alpha.indexOf(lower);
      if (idx === -1) return ch;
      const kShift = alpha.indexOf(keyChars[ki % keyChars.length]);
      ki++;
      const s = decrypt ? (n - kShift) % n : kShift;
      const out = alpha[(idx + s) % n];
      return ch === lower ? out : out.toUpperCase();
    })
    .join('');
}

export function beaufort(text: string, key: string, alphanum = false): string {
  const alpha = getAlpha(alphanum);
  const n = alpha.length;
  const keyChars = key.toLowerCase().split('').filter((c) => alpha.includes(c));
  if (!keyChars.length) return text;
  let ki = 0;
  return Array.from(text)
    .map((ch) => {
      const lower = ch.toLowerCase();
      const idx = alpha.indexOf(lower);
      if (idx === -1) return ch;
      const kShift = alpha.indexOf(keyChars[ki % keyChars.length]);
      ki++;
      const out = alpha[(kShift - idx + n) % n];
      return ch === lower ? out : out.toUpperCase();
    })
    .join('');
}

export function railFence(text: string, rails: number, decrypt = false): CipherResult {
  const rCount = Math.max(2, Math.min(12, Math.floor(rails)));
  if (!text) return { text: '', grid: [] };
  const grid: string[][] = Array.from({ length: rCount }, () => Array(text.length).fill(''));
  let rail = 0, dir = 1;
  if (!decrypt) {
    for (let i = 0; i < text.length; i++) {
      grid[rail][i] = text[i];
      rail += dir;
      if (rail === rCount - 1 || rail === 0) dir *= -1;
    }
    return { text: grid.flat().filter(Boolean).join(''), grid };
  }
  for (let i = 0; i < text.length; i++) {
    grid[rail][i] = '*';
    rail += dir;
    if (rail === rCount - 1 || rail === 0) dir *= -1;
  }
  let idx = 0;
  for (let r = 0; r < rCount; r++) {
    for (let c = 0; c < text.length; c++) {
      if (grid[r][c] === '*' && idx < text.length) grid[r][c] = text[idx++];
    }
  }
  let out = '';
  rail = 0; dir = 1;
  for (let i = 0; i < text.length; i++) {
    out += grid[rail][i];
    rail += dir;
    if (rail === rCount - 1 || rail === 0) dir *= -1;
  }
  return { text: out, grid };
}

export function scytale(text: string, rowsRaw: number, decrypt = false): CipherResult {
  const rows = Math.max(2, Math.min(16, Math.floor(rowsRaw)));
  if (!text) return { text: '', grid: [] };
  const len = text.length;
  const cols = Math.ceil(len / rows);
  const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''));
  if (!decrypt) {
    for (let i = 0; i < len; i++) {
      grid[i % rows][Math.floor(i / rows)] = text[i];
    }
    return { text: grid.flat().map((c) => c || ' ').join('').trimEnd(), grid };
  }
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (idx < len) grid[r][c] = text[idx++];
    }
  }
  let out = '';
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if (grid[r][c]) out += grid[r][c];
    }
  }
  return { text: out, grid };
}

export function polybius(text: string, decrypt = false): CipherResult {
  const alpha = 'abcdefghiklmnopqrstuvwxyz';
  const grid: string[][] = [
    ['A', 'B', 'C', 'D', 'E'],
    ['F', 'G', 'H', 'I/J', 'K'],
    ['L', 'M', 'N', 'O', 'P'],
    ['Q', 'R', 'S', 'T', 'U'],
    ['V', 'W', 'X', 'Y', 'Z'],
  ];
  if (!decrypt) {
    const out = Array.from(text)
      .map((ch) => {
        const c = ch.toLowerCase() === 'j' ? 'i' : ch.toLowerCase();
        const idx = alpha.indexOf(c);
        if (idx === -1) return ch === ' ' ? '/' : ch;
        return `${Math.floor(idx / 5) + 1}${(idx % 5) + 1}`;
      })
      .join(' ');
    return { text: out, grid };
  }
  const out = text
    .trim()
    .split(/(\s+)/)
    .map((tok) => {
      if (tok === '/') return ' ';
      if (/^[1-5]{2}$/.test(tok)) {
        const r = Number(tok[0]) - 1;
        const c = Number(tok[1]) - 1;
        return alpha[r * 5 + c];
      }
      return tok;
    })
    .join('')
    .replace(/ {2,}/g, ' ');
  return { text: out, grid };
}

export function baconian(text: string, decrypt = false): string {
  const map: Record<string, string> = {};
  const rev: Record<string, string> = {};
  ALPHABET.split('').forEach((c, i) => {
    const code = i.toString(2).padStart(5, '0').replace(/0/g, 'A').replace(/1/g, 'B');
    map[c] = code;
    rev[code] = c;
  });
  if (!decrypt) {
    return Array.from(text)
      .map((ch) => {
        const low = ch.toLowerCase();
        return map[low] ? map[low] : ch === ' ' ? '/' : ch;
      })
      .join(' ');
  }
  return text
    .split(/(\s+)/)
    .map((tok) => {
      if (tok === '/') return ' ';
      const up = tok.toUpperCase();
      return rev[up] ?? tok;
    })
    .join('');
}

const MORSE_MAP: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....',
  i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.',
  q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-',
  y: '-.--', z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '/': '-..-.', '-': '-....-',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

export function morse(text: string, decrypt = false): string {
  if (!decrypt) {
    return Array.from(text.toLowerCase())
      .map((ch) => (ch === ' ' ? '/' : MORSE_MAP[ch] ?? ch))
      .join(' ');
  }
  return text
    .trim()
    .split(/\s+/)
    .map((tok) => (tok === '/' ? ' ' : MORSE_REV[tok] ?? tok))
    .join('');
}

export function xorHex(text: string, key: string, decrypt = false): string {
  if (!key) return text;
  const kBytes = new TextEncoder().encode(key);
  if (!decrypt) {
    const tBytes = new TextEncoder().encode(text);
    return Array.from(tBytes, (b, i) => (b ^ kBytes[i % kBytes.length]).toString(16).padStart(2, '0')).join(' ');
  }
  const clean = text.replace(/\s+/g, '');
  if (!/^[0-9a-fA-F]*$/.test(clean) || clean.length % 2 !== 0) {
    return 'Invalid hex ciphertext (expected byte pairs).';
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) ^ kBytes[i % kBytes.length];
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(out);
}

export interface FrequencyStats {
  counts: { letter: string; count: number; pct: number; english: number }[];
  totalLetters: number;
  ic: number; // Index of Coincidence
  chiSquared: number;
}

export function analyzeFrequency(text: string): FrequencyStats {
  const countsMap: Record<string, number> = {};
  for (const l of ALPHABET) countsMap[l] = 0;
  let total = 0;
  for (const ch of text.toLowerCase()) {
    if (ch >= 'a' && ch <= 'z') {
      countsMap[ch]++;
      total++;
    }
  }
  let chi = 0;
  let icNum = 0;
  const counts = ALPHABET.split('').map((l) => {
    const c = countsMap[l];
    const pct = total ? (c / total) * 100 : 0;
    const expected = (ENGLISH_FREQ[l] / 100) * total;
    if (expected > 0 && total > 0) {
      chi += ((c - expected) ** 2) / expected;
    }
    icNum += c * (c - 1);
    return { letter: l, count: c, pct, english: ENGLISH_FREQ[l] };
  });
  const ic = total > 1 ? icNum / (total * (total - 1)) : 0;
  return { counts, totalLetters: total, ic, chiSquared: chi };
}

export function crackCaesar(ciphertext: string): { shift: number; text: string; score: number }[] {
  const candidates = [];
  for (let shift = 0; shift < 26; shift++) {
    const decoded = caesar(ciphertext, shift, true, false);
    const { chiSquared } = analyzeFrequency(decoded);
    candidates.push({ shift, text: decoded, score: chiSquared });
  }
  return candidates.sort((a, b) => a.score - b.score);
}

export function playMorseAudio(code: string, wpm = 18): () => void {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => {};
  const ctx = new AudioCtx();
  const unit = 1.2 / wpm; // standard PARIS timing
  let t = ctx.currentTime + 0.05;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 620;
  gain.gain.setValueAtTime(0, t);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();

  for (const ch of code) {
    if (ch === '.') {
      gain.gain.setValueAtTime(0.22, t);
      t += unit;
      gain.gain.setValueAtTime(0, t);
      t += unit;
    } else if (ch === '-') {
      gain.gain.setValueAtTime(0.22, t);
      t += unit * 3;
      gain.gain.setValueAtTime(0, t);
      t += unit;
    } else if (ch === ' ') {
      t += unit * 2;
    } else if (ch === '/') {
      t += unit * 4;
    }
  }
  osc.stop(t + 0.1);
  return () => {
    try {
      ctx.close();
    } catch {
      // ignore
    }
  };
}
