import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  Copy,
  ExternalLink,
  Moon,
  Search,
  Square,
  Sun,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  affine,
  analyzeFrequency,
  atbash,
  baconian,
  beaufort,
  caesar,
  crackCaesar,
  isValidAffineA,
  morse,
  playMorseAudio,
  polybius,
  railFence,
  rot13,
  rot47,
  scytale,
  vigenere,
  xorHex,
} from './lib/ciphers';
import { CaesarWheel } from './components/CaesarWheel';
import { FrequencyChart } from './components/FrequencyChart';

type CipherId =
  | 'caesar'
  | 'vigenere'
  | 'beaufort'
  | 'affine'
  | 'atbash'
  | 'rot13'
  | 'rot47'
  | 'railfence'
  | 'scytale'
  | 'polybius'
  | 'baconian'
  | 'morse'
  | 'xor';

interface CipherDef {
  id: CipherId;
  name: string;
  era: string;
  group: 'Substitution' | 'Polyalphabetic' | 'Transposition' | 'Notation';
  note: string;
  symmetric?: boolean;
}

const CIPHERS: CipherDef[] = [
  { id: 'caesar', name: 'Caesar', era: 'c. 58 BCE', group: 'Substitution', note: 'Fixed modular shift across the alphabet; historically used by Julius Caesar for military dispatches.' },
  { id: 'atbash', name: 'Atbash', era: 'c. 500 BCE', group: 'Substitution', note: 'Mirrors the alphabet end-to-end (A↔Z). Applying it twice always restores the original message.', symmetric: true },
  { id: 'rot13', name: 'ROT13', era: '1980s', group: 'Substitution', note: 'A half-turn shift of 13 positions across 26 letters — self-inverting by design.', symmetric: true },
  { id: 'rot47', name: 'ROT47', era: 'Modern', group: 'Substitution', note: 'Shifts all printable ASCII characters (33–126) by 47 places, including digits and punctuation.', symmetric: true },
  { id: 'affine', name: 'Affine', era: 'Classical', group: 'Substitution', note: 'Linear cipher E(x) = (ax + b) mod m. Requires a to be coprime with alphabet length m.' },
  { id: 'vigenere', name: 'Vigenère', era: '1553', group: 'Polyalphabetic', note: 'Applies interwoven Caesar shifts driven by a repeating keyword, smoothing single-letter frequencies.' },
  { id: 'beaufort', name: 'Beaufort', era: '1857', group: 'Polyalphabetic', note: 'Reciprocal polyalphabetic cipher C = (K − P) mod m. Encryption and decryption are identical.', symmetric: true },
  { id: 'railfence', name: 'Rail Fence', era: 'Ancient', group: 'Transposition', note: 'Writes characters diagonally down and up across a fixed number of rails, then reads row by row.' },
  { id: 'scytale', name: 'Scytale', era: 'c. 700 BCE', group: 'Transposition', note: 'Spartan transposition wrapping parchment around a cylinder of fixed diameter.' },
  { id: 'polybius', name: 'Polybius Square', era: 'c. 150 BCE', group: 'Notation', note: 'Maps each letter onto row–column coordinates inside a 5×5 grid (I and J share cell 24).' },
  { id: 'baconian', name: 'Baconian', era: '1605', group: 'Notation', note: 'Francis Bacon’s 5-bit binary alphabet encoded with two symbols: A and B.' },
  { id: 'morse', name: 'Morse Code', era: '1838', group: 'Notation', note: 'Telegraph timing code using dots and dashes. Includes live Web Audio playback.' },
  { id: 'xor', name: 'Repeating XOR', era: 'Modern', group: 'Notation', note: 'Bitwise XOR against a repeating UTF-8 key, output as spaced hexadecimal bytes.' },
];

const AFFINE_A_STD = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

export default function App() {
  const [cipherId, setCipherId] = useState<CipherId>('caesar');
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [input, setInput] = useState('Knowledge hides in plain sight beneath the oldest stars.');
  const [shift, setShift] = useState(7);
  const [keyword, setKeyword] = useState('ATELIER');
  const [affineA, setAffineA] = useState(5);
  const [affineB, setAffineB] = useState(8);
  const [rails, setRails] = useState(3);
  const [alphanum, setAlphanum] = useState(false);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [showCrack, setShowCrack] = useState(false);
  const [playingMorse, setPlayingMorse] = useState(false);
  const stopAudioRef = useRef<(() => void) | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    localStorage.getItem('cipher_theme') === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cipher_theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f1e7' : '#171412');
  }, [theme]);

  useEffect(() => () => stopAudioRef.current?.(), []);

  const current = CIPHERS.find((c) => c.id === cipherId)!;
  const isDec = mode === 'decrypt';

  const result = useMemo<{ text: string; grid?: string[][] }>(() => {
    switch (cipherId) {
      case 'caesar':
        return { text: caesar(input, shift, isDec, alphanum) };
      case 'atbash':
        return { text: atbash(input, alphanum) };
      case 'rot13':
        return { text: rot13(input) };
      case 'rot47':
        return { text: rot47(input) };
      case 'affine':
        return { text: affine(input, affineA, affineB, isDec, alphanum) };
      case 'vigenere':
        return { text: vigenere(input, keyword, isDec, alphanum) };
      case 'beaufort':
        return { text: beaufort(input, keyword, alphanum) };
      case 'railfence':
        return railFence(input, rails, isDec);
      case 'scytale':
        return scytale(input, rails, isDec);
      case 'polybius':
        return polybius(input, isDec);
      case 'baconian':
        return { text: baconian(input, isDec) };
      case 'morse':
        return { text: morse(input, isDec) };
      case 'xor':
        return { text: xorHex(input, keyword, isDec) };
    }
  }, [cipherId, input, shift, isDec, alphanum, affineA, affineB, keyword, rails]);

  const freqStats = useMemo(
    () => analyzeFrequency(result.text || input),
    [result.text, input],
  );

  const crackResults = useMemo(
    () => (showCrack ? crackCaesar(input).slice(0, 6) : []),
    [showCrack, input],
  );

  const filteredCiphers = CIPHERS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.group.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleCopy = async () => {
    if (!result.text) return;
    await navigator.clipboard.writeText(result.text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleSwap = () => {
    setInput(result.text);
    setMode((m) => (m === 'encrypt' ? 'decrypt' : 'encrypt'));
  };

  const toggleMorseAudio = () => {
    if (playingMorse) {
      stopAudioRef.current?.();
      setPlayingMorse(false);
      return;
    }
    const target = mode === 'encrypt' ? result.text : input;
    if (!target) return;
    setPlayingMorse(true);
    const stop = playMorseAudio(target, 18);
    stopAudioRef.current = stop;
    window.setTimeout(() => setPlayingMorse(false), Math.min(20000, target.length * 140));
  };

  const affineInvalid = cipherId === 'affine' && !isValidAffineA(affineA, alphanum);

  return (
    <div className="min-h-screen bg-paper ca-paper-grain text-ink flex flex-col">
      {/* Masthead */}
      <header className="border-b border-rule bg-sheet/90 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="font-serif text-2xl sm:text-[28px] font-semibold tracking-tight leading-none">
              Cipher<span className="text-seal">.</span>
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
              Classical Cryptography Atelier
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCrack((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium cursor-pointer transition-colors ${
                showCrack
                  ? 'border-seal bg-seal-soft text-seal'
                  : 'border-rule bg-paper text-ink-muted hover:text-ink hover:border-rule-strong'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Auto-Crack</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle parchment / midnight ink theme"
              className="p-2 rounded border border-rule bg-paper text-ink-muted hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <a
              href="https://hexaro.name.ng"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-rule bg-paper text-xs text-ink-muted hover:text-ink"
            >
              Hexaro <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Index / Catalogue */}
          <aside className="lg:col-span-3 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find cipher..."
                className="w-full rounded border border-rule bg-sheet pl-8 pr-3 py-2 text-xs text-ink placeholder:text-ink-soft focus:border-brass focus:outline-none"
              />
            </div>

            <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
              {filteredCiphers.map((c) => {
                const active = c.id === cipherId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCipherId(c.id)}
                    className={`shrink-0 lg:w-full flex items-baseline justify-between gap-2 px-3 py-2.5 rounded border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-sheet border-seal text-ink shadow-sm'
                        : 'bg-sheet/50 border-rule text-ink-muted hover:bg-sheet hover:text-ink'
                    }`}
                  >
                    <span className={`font-serif text-[15px] ${active ? 'font-semibold text-seal' : ''}`}>
                      {c.name}
                    </span>
                    <span className="hidden lg:inline font-mono text-[10px] text-ink-soft">
                      {c.era}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Desk Workspace */}
          <section className="lg:col-span-9 space-y-5 ca-fade" key={cipherId}>
            {/* Title & Historical Note */}
            <div className="border-b border-rule pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass">
                  {current.group} · {current.era}
                  {current.symmetric ? ' · Self-inverse' : ''}
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight mt-0.5">
                  {current.name} Cipher
                </h1>
                <p className="text-sm text-ink-muted mt-1.5 max-w-2xl leading-relaxed font-serif italic">
                  {current.note}
                </p>
              </div>
              {!current.symmetric && (
                <div className="inline-flex rounded border border-rule bg-sunk p-0.5 shrink-0 self-start">
                  {(['encrypt', 'decrypt'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`px-3.5 py-1.5 rounded-[3px] text-xs font-medium capitalize cursor-pointer transition-colors ${
                        mode === m ? 'bg-sheet text-seal border border-rule-strong' : 'text-ink-muted'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Parameters + Visualizer */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className={`${cipherId === 'caesar' ? 'md:col-span-7' : 'md:col-span-12'} space-y-4`}>
                {/* Dynamic controls */}
                {(cipherId === 'caesar' ||
                  cipherId === 'vigenere' ||
                  cipherId === 'beaufort' ||
                  cipherId === 'affine' ||
                  cipherId === 'atbash' ||
                  cipherId === 'railfence' ||
                  cipherId === 'scytale' ||
                  cipherId === 'xor') && (
                  <div className="rounded border border-rule bg-sheet p-4 flex flex-wrap items-end gap-4">
                    {cipherId === 'caesar' && (
                      <div className="flex-1 min-w-[180px] space-y-1.5">
                        <label htmlFor="caesar-shift" className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                          <span>Shift Offset</span>
                          <span className="text-brass font-semibold">+{shift}</span>
                        </label>
                        <input
                          id="caesar-shift"
                          type="range"
                          min={0}
                          max={alphanum ? 35 : 25}
                          value={shift}
                          onChange={(e) => setShift(Number(e.target.value))}
                          className="w-full accent-seal cursor-pointer"
                        />
                      </div>
                    )}

                    {(cipherId === 'vigenere' || cipherId === 'beaufort' || cipherId === 'xor') && (
                      <div className="flex-1 min-w-[200px] space-y-1">
                        <label htmlFor="cipher-key" className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                          Keyword / Passkey
                        </label>
                        <input
                          id="cipher-key"
                          type="text"
                          value={keyword}
                          onChange={(e) => setKeyword(e.target.value)}
                          placeholder="Enter keyword..."
                          className="w-full rounded border border-rule bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-seal focus:outline-none"
                        />
                      </div>
                    )}

                    {cipherId === 'affine' && (
                      <>
                        <div className="space-y-1">
                          <label htmlFor="affine-a" className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                            Multiplier (a)
                          </label>
                          <select
                            id="affine-a"
                            value={affineA}
                            onChange={(e) => setAffineA(Number(e.target.value))}
                            className="rounded border border-rule bg-paper px-3 py-2 font-mono text-sm text-ink"
                          >
                            {AFFINE_A_STD.map((val) => (
                              <option key={val} value={val}>{val}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="affine-b" className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                            Intercept (b)
                          </label>
                          <input
                            id="affine-b"
                            type="number"
                            min={0}
                            max={35}
                            value={affineB}
                            onChange={(e) => setAffineB(Number(e.target.value))}
                            className="w-24 rounded border border-rule bg-paper px-3 py-2 font-mono text-sm text-ink"
                          />
                        </div>
                        {affineInvalid && (
                          <span className="text-xs text-seal font-mono">
                            Choose a value of a coprime to {alphanum ? 36 : 26}.
                          </span>
                        )}
                      </>
                    )}

                    {(cipherId === 'railfence' || cipherId === 'scytale') && (
                      <div className="flex-1 min-w-[180px] space-y-1.5">
                        <label htmlFor="rails-slider" className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                          <span>{cipherId === 'railfence' ? 'Number of Rails' : 'Cylinder Diameter'}</span>
                          <span className="text-brass font-semibold">{rails}</span>
                        </label>
                        <input
                          id="rails-slider"
                          type="range"
                          min={2}
                          max={10}
                          value={rails}
                          onChange={(e) => setRails(Number(e.target.value))}
                          className="w-full accent-seal cursor-pointer"
                        />
                      </div>
                    )}

                    {['caesar', 'atbash', 'affine', 'vigenere', 'beaufort'].includes(cipherId) && (
                      <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer select-none pb-1.5">
                        <input
                          type="checkbox"
                          checked={alphanum}
                          onChange={(e) => setAlphanum(e.target.checked)}
                          className="accent-seal"
                        />
                        Include digits (A–Z, 0–9)
                      </label>
                    )}
                  </div>
                )}

                {/* Input & Output Ledger */}
                <div className="rounded border border-rule bg-sheet overflow-hidden divide-y divide-rule">
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="cipher-in" className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                        {mode === 'encrypt' ? 'Source Message' : 'Encoded Dispatch'}
                      </label>
                      <button
                        type="button"
                        onClick={handleSwap}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-brass hover:underline cursor-pointer"
                      >
                        <ArrowDownUp className="w-3 h-3" /> Swap &amp; flip
                      </button>
                    </div>
                    <textarea
                      id="cipher-in"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      rows={4}
                      placeholder="Compose plaintext or paste ciphertext..."
                      className="w-full bg-transparent font-mono text-sm text-ink placeholder:text-ink-soft focus:outline-none resize-y"
                    />
                  </div>

                  <div className="p-4 space-y-2 bg-sunk/45">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-seal font-semibold">
                        {mode === 'encrypt' ? 'Ciphertext Output' : 'Decoded Output'}
                      </span>
                      <div className="flex items-center gap-2">
                        {cipherId === 'morse' && (
                          <button
                            type="button"
                            onClick={toggleMorseAudio}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-brass/50 bg-brass-soft text-brass text-xs font-mono cursor-pointer"
                          >
                            {playingMorse ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                            {playingMorse ? 'Stop' : 'Play'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleCopy}
                          disabled={!result.text}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rule-strong bg-sheet text-xs font-mono text-ink hover:border-seal cursor-pointer disabled:opacity-40"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-seal" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <div className="font-mono text-sm text-ink break-words whitespace-pre-wrap min-h-[4.5rem] select-all">
                      {result.text || <span className="text-ink-soft italic">Awaiting inscription…</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Caesar interactive brass wheel */}
              {cipherId === 'caesar' && (
                <div className="md:col-span-5 rounded border border-rule bg-sheet p-4 flex items-center justify-center">
                  <CaesarWheel shift={shift} onShift={setShift} />
                </div>
              )}
            </div>

            {/* Transposition / Polybius Grid Visualizer */}
            {result.grid && result.grid.length > 0 && (cipherId === 'polybius' || input.length <= 48) && (
              <div className="rounded border border-rule bg-sheet p-4 space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                  {cipherId === 'polybius' ? '5×5 Coordinate Matrix' : 'Transposition Matrix'}
                </div>
                <div className="overflow-x-auto">
                  <table className="border-collapse font-mono text-xs">
                    <tbody>
                      {result.grid.map((row, ri) => (
                        <tr key={ri}>
                          {cipherId === 'polybius' && (
                            <th className="w-8 h-8 text-brass font-semibold border border-rule bg-sunk">
                              {ri + 1}
                            </th>
                          )}
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`min-w-[28px] h-8 px-1.5 text-center border border-rule ${
                                cell && cell !== ' '
                                  ? 'bg-paper text-ink font-semibold'
                                  : 'bg-sheet text-ink-soft/40'
                              }`}
                            >
                              {cell || '·'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Caesar Brute-force Auto-Cracker */}
            {showCrack && (
              <div className="rounded border border-seal/40 bg-sheet p-4 sm:p-5 space-y-3 ca-fade">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold">
                    Caesar Brute-Force Analysis
                  </h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                    Top 6 shifts by χ² fit
                  </span>
                </div>
                <div className="space-y-2">
                  {crackResults.map((cand, i) => (
                    <button
                      key={cand.shift}
                      type="button"
                      onClick={() => {
                        setCipherId('caesar');
                        setMode('decrypt');
                        setShift(cand.shift);
                      }}
                      className={`w-full text-left rounded border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer transition-colors ${
                        i === 0
                          ? 'border-seal bg-seal-soft/60'
                          : 'border-rule bg-paper hover:border-brass'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-semibold text-seal mr-2">
                          Shift +{cand.shift}
                        </span>
                        <span className="font-mono text-xs text-ink break-words">
                          {cand.text}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-ink-soft shrink-0 tabular-nums">
                        χ² {cand.score.toFixed(1)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Frequency Chart */}
            <div className="rounded border border-rule bg-sheet p-4 sm:p-5">
              <h2 className="font-serif text-lg font-semibold mb-3">
                Letter Frequency Distribution
              </h2>
              <FrequencyChart stats={freqStats} />
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-rule bg-sheet/70 py-4 px-4 text-center font-mono text-[11px] text-ink-soft">
        Cipher Atelier · Hexaro Suite · All transformations run locally in your browser
      </footer>
    </div>
  );
}
