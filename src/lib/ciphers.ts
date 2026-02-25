
export interface CipherResult {
  text: string;
  grid?: string[][];
  steps?: string[];
}

export const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
export const ALPHANUMERIC = "abcdefghijklmnopqrstuvwxyz0123456789";

const getAlphabet = (custom: boolean) => custom ? ALPHANUMERIC : ALPHABET;

export const caesar = (text: string, shift: number, decrypt = false, custom = false): string => {
  const alpha = getAlphabet(custom);
  const n = alpha.length;
  const s = decrypt ? (n - (shift % n)) % n : shift % n;
  
  return text.split('').map(char => {
    const lower = char.toLowerCase();
    const index = alpha.indexOf(lower);
    if (index === -1) return char;
    
    const newIndex = (index + s) % n;
    const newChar = alpha[newIndex];
    return char === lower ? newChar : newChar.toUpperCase();
  }).join('');
};

export const atbash = (text: string, custom = false): string => {
  const alpha = getAlphabet(custom);
  const reversed = alpha.split('').reverse().join('');
  
  return text.split('').map(char => {
    const lower = char.toLowerCase();
    const index = alpha.indexOf(lower);
    if (index === -1) return char;
    
    const newChar = reversed[index];
    return char === lower ? newChar : newChar.toUpperCase();
  }).join('');
};

export const rot13 = (text: string): string => {
  return caesar(text, 13);
};

export const affine = (text: string, a: number, b: number, decrypt = false, custom = false): string => {
  const alpha = getAlphabet(custom);
  const m = alpha.length;
  
  // Find modular multiplicative inverse of a modulo m
  const modInverse = (a: number, m: number) => {
    for (let x = 1; x < m; x++) {
      if ((a * x) % m === 1) return x;
    }
    return 1;
  };

  const aInv = modInverse(a, m);

  return text.split('').map(char => {
    const lower = char.toLowerCase();
    const x = alpha.indexOf(lower);
    if (x === -1) return char;
    
    let newIndex;
    if (decrypt) {
      newIndex = (aInv * (x - b + m)) % m;
    } else {
      newIndex = (a * x + b) % m;
    }
    
    const newChar = alpha[newIndex];
    return char === lower ? newChar : newChar.toUpperCase();
  }).join('');
};

export const vigenere = (text: string, key: string, decrypt = false, custom = false): string => {
  const alpha = getAlphabet(custom);
  const n = alpha.length;
  if (!key) return text;
  
  let keyIndex = 0;
  const keyChars = key.toLowerCase().split('').filter(c => alpha.includes(c));
  if (keyChars.length === 0) return text;

  return text.split('').map(char => {
    const lower = char.toLowerCase();
    const index = alpha.indexOf(lower);
    if (index === -1) return char;
    
    const kChar = keyChars[keyIndex % keyChars.length];
    const kShift = alpha.indexOf(kChar);
    keyIndex++;
    
    const s = decrypt ? (n - kShift) % n : kShift;
    const newIndex = (index + s) % n;
    const newChar = alpha[newIndex];
    return char === lower ? newChar : newChar.toUpperCase();
  }).join('');
};

export const beaufort = (text: string, key: string, custom = false): string => {
  const alpha = getAlphabet(custom);
  const n = alpha.length;
  if (!key) return text;
  
  let keyIndex = 0;
  const keyChars = key.toLowerCase().split('').filter(c => alpha.includes(c));
  if (keyChars.length === 0) return text;

  return text.split('').map(char => {
    const lower = char.toLowerCase();
    const index = alpha.indexOf(lower);
    if (index === -1) return char;
    
    const kChar = keyChars[keyIndex % keyChars.length];
    const kShift = alpha.indexOf(kChar);
    keyIndex++;
    
    // Beaufort: C = (K - P) mod n
    const newIndex = (kShift - index + n) % n;
    const newChar = alpha[newIndex];
    return char === lower ? newChar : newChar.toUpperCase();
  }).join('');
};

export const railFence = (text: string, rails: number, decrypt = false): CipherResult => {
  if (rails <= 1) return { text };
  
  const grid: string[][] = Array.from({ length: rails }, () => Array(text.length).fill(''));
  
  if (!decrypt) {
    let rail = 0;
    let direction = 1;
    for (let i = 0; i < text.length; i++) {
      grid[rail][i] = text[i];
      rail += direction;
      if (rail === rails - 1 || rail === 0) direction *= -1;
    }
    const resultText = grid.flat().filter(c => c !== '').join('');
    return { text: resultText, grid };
  } else {
    // Decryption is trickier: mark positions first
    let rail = 0;
    let direction = 1;
    for (let i = 0; i < text.length; i++) {
      grid[rail][i] = '*';
      rail += direction;
      if (rail === rails - 1 || rail === 0) direction *= -1;
    }
    
    let charIdx = 0;
    for (let r = 0; r < rails; r++) {
      for (let c = 0; c < text.length; c++) {
        if (grid[r][c] === '*' && charIdx < text.length) {
          grid[r][c] = text[charIdx++];
        }
      }
    }
    
    let result = '';
    rail = 0;
    direction = 1;
    for (let i = 0; i < text.length; i++) {
      result += grid[rail][i];
      rail += direction;
      if (rail === rails - 1 || rail === 0) direction *= -1;
    }
    return { text: result, grid };
  }
};

export const scytale = (text: string, diameter: number, decrypt = false): CipherResult => {
  if (diameter <= 1) return { text };
  
  const len = text.length;
  const rows = diameter;
  const cols = Math.ceil(len / rows);
  const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(' '));

  if (!decrypt) {
    // Wrap around the rod
    for (let i = 0; i < len; i++) {
      const r = i % rows;
      const c = Math.floor(i / rows);
      grid[r][c] = text[i];
    }
    const resultText = grid.flat().join('').trimEnd();
    return { text: resultText, grid };
  } else {
    // Unroll the rod
    // In decryption, diameter is the number of rows we expect
    // The input text was read row by row
    let charIdx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (charIdx < len) {
          grid[r][c] = text[charIdx++];
        }
      }
    }
    
    let result = '';
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (grid[r][c] !== ' ') {
          result += grid[r][c];
        }
      }
    }
    return { text: result, grid };
  }
};

export const polybius = (text: string, decrypt = false): CipherResult => {
  const alpha = "abcdefghiklmnopqrstuvwxyz"; // j is usually omitted or combined with i
  const grid: string[][] = [
    ['A', 'B', 'C', 'D', 'E'],
    ['F', 'G', 'H', 'I/J', 'K'],
    ['L', 'M', 'N', 'O', 'P'],
    ['Q', 'R', 'S', 'T', 'U'],
    ['V', 'W', 'X', 'Y', 'Z']
  ];
  
  const getCoords = (char: string) => {
    const c = char.toLowerCase();
    if (c === 'j') return '24';
    const idx = alpha.indexOf(c);
    if (idx === -1) return null;
    const r = Math.floor(idx / 5) + 1;
    const col = (idx % 5) + 1;
    return `${r}${col}`;
  };

  if (!decrypt) {
    const result = text.split('').map(char => {
      const coords = getCoords(char);
      return coords || char;
    }).join(' ');
    return { text: result, grid };
  } else {
    const parts = text.split(/(\s+)/);
    const result = parts.map(part => {
      if (/^\d{2}$/.test(part)) {
        const r = parseInt(part[0]) - 1;
        const c = parseInt(part[1]) - 1;
        if (r >= 0 && r < 5 && c >= 0 && c < 5) {
          const char = alpha[r * 5 + c];
          return char;
        }
      }
      return part;
    }).join('');
    return { text: result, grid };
  }
};

export const baconian = (text: string, decrypt = false): string => {
  const alpha = "abcdefghijklmnopqrstuvwxyz";
  const mapping: Record<string, string> = {};
  alpha.split('').forEach((char, i) => {
    mapping[char] = i.toString(2).padStart(5, '0').replace(/0/g, 'A').replace(/1/g, 'B');
  });
  
  const reverseMapping: Record<string, string> = {};
  Object.entries(mapping).forEach(([k, v]) => reverseMapping[v] = k);

  if (!decrypt) {
    return text.split('').map(char => {
      const lower = char.toLowerCase();
      if (mapping[lower]) {
        const bacon = mapping[lower];
        return char === lower ? bacon : bacon.toLowerCase(); // Just a stylistic choice
      }
      return char;
    }).join(' ');
  } else {
    const parts = text.split(/(\s+)/);
    return parts.map(part => {
      const upper = part.toUpperCase();
      if (reverseMapping[upper]) {
        return reverseMapping[upper];
      }
      return part;
    }).join('');
  }
};
