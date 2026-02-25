import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Settings, 
  History, 
  ArrowRightLeft, 
  Menu, 
  X, 
  Info, 
  RotateCcw, 
  Copy, 
  Check,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import * as Ciphers from './lib/ciphers';

type CipherType = 
  | 'caesar' | 'atbash' | 'rot13' | 'affine' 
  | 'vigenere' | 'beaufort' 
  | 'railfence' | 'scytale' 
  | 'polybius' | 'baconian';

interface CipherModule {
  id: CipherType;
  name: string;
  category: 'Substitution' | 'Polyalphabetic' | 'Transposition' | 'Grid & Binary';
  history: string;
}

const CIPHER_MODULES: CipherModule[] = [
  { id: 'caesar', name: 'Caesar Cipher', category: 'Substitution', history: 'Named after Julius Caesar, who used it with a shift of three to protect messages of military significance.' },
  { id: 'atbash', name: 'Atbash Cipher', category: 'Substitution', history: 'A monoalphabetic substitution cipher originally used to encode the Hebrew alphabet.' },
  { id: 'rot13', name: 'ROT13', category: 'Substitution', history: 'A special case of the Caesar cipher which replaces a letter with the 13th letter after it in the alphabet.' },
  { id: 'affine', name: 'Affine Cipher', category: 'Substitution', history: 'A type of monoalphabetic substitution cipher, where each letter in an alphabet is mapped to its numeric equivalent, encrypted using a simple mathematical function.' },
  { id: 'vigenere', name: 'Vigenère Cipher', category: 'Polyalphabetic', history: 'A method of encrypting alphabetic text by using a series of interwoven Caesar ciphers, based on the letters of a keyword.' },
  { id: 'beaufort', name: 'Beaufort Cipher', category: 'Polyalphabetic', history: 'Similar to the Vigenère cipher, but uses a slightly different mechanism (C = K - P) and is its own inverse.' },
  { id: 'railfence', name: 'Rail Fence', category: 'Transposition', history: 'A form of transposition cipher that derives its name from the way in which it is encoded (zig-zag).' },
  { id: 'scytale', name: 'Scytale', category: 'Transposition', history: 'An ancient Greek tool used to perform a transposition cipher, consisting of a cylinder with a strip of parchment wound around it.' },
  { id: 'polybius', name: 'Polybius Square', category: 'Grid & Binary', history: 'A device invented by the ancient Greek historians Polybius, used for fractionating plaintext characters.' },
  { id: 'baconian', name: 'Baconian Cipher', category: 'Grid & Binary', history: 'A method of steganographic message encoding devised by Francis Bacon in 1605.' },
];

const Rivet = ({ className }: { className: string }) => (
  <div className={`w-1.5 h-1.5 bg-accent/40 rounded-full border border-black/50 absolute ${className}`} />
);

const MechanicalPlate = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-surface rivet-border p-4 relative ${className}`}>
    <div className="w-1.5 h-1.5 bg-accent/40 rounded-full border border-black/50 absolute top-1 left-1" />
    <div className="w-1.5 h-1.5 bg-accent/40 rounded-full border border-black/50 absolute top-1 right-1" />
    <div className="w-1.5 h-1.5 bg-accent/40 rounded-full border border-black/50 absolute bottom-1 left-1" />
    <div className="w-1.5 h-1.5 bg-accent/40 rounded-full border border-black/50 absolute bottom-1 right-1" />
    {children}
  </div>
);

const LetterFlip = ({ char, index }: { char: string, index: number, key?: string | number }) => {
  return (
    <motion.span
      initial={{ rotateX: 90, opacity: 0 }}
      animate={{ rotateX: 0, opacity: 1 }}
      transition={{ delay: index * 0.01, duration: 0.2 }}
      className="inline-block"
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
};

export default function App() {
  const [activeCipher, setActiveCipher] = useState<CipherType>('caesar');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isDecrypt, setIsDecrypt] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [customAlphabet, setCustomAlphabet] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Cipher specific states
  const [caesarShift, setCaesarShift] = useState(3);
  const [affineA, setAffineA] = useState(5);
  const [affineB, setAffineB] = useState(8);
  const [vigenereKey, setVigenereKey] = useState('KEY');
  const [railRails, setRailRails] = useState(3);
  const [scytaleDiameter, setScytaleDiameter] = useState(4);
  const [visualData, setVisualData] = useState<any>(null);

  const filteredModules = useMemo(() => 
    CIPHER_MODULES.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [searchQuery]
  );

  const currentModule = useMemo(() => 
    CIPHER_MODULES.find(m => m.id === activeCipher)!,
    [activeCipher]
  );

  useEffect(() => {
    processCipher();
  }, [activeCipher, inputText, isDecrypt, caesarShift, affineA, affineB, vigenereKey, railRails, scytaleDiameter, customAlphabet]);

  const processCipher = () => {
    let result: any = '';
    let visual: any = null;

    switch (activeCipher) {
      case 'caesar':
        result = Ciphers.caesar(inputText, caesarShift, isDecrypt, customAlphabet);
        break;
      case 'atbash':
        result = Ciphers.atbash(inputText, customAlphabet);
        break;
      case 'rot13':
        result = Ciphers.rot13(inputText);
        break;
      case 'affine':
        result = Ciphers.affine(inputText, affineA, affineB, isDecrypt, customAlphabet);
        break;
      case 'vigenere':
        result = Ciphers.vigenere(inputText, vigenereKey, isDecrypt, customAlphabet);
        break;
      case 'beaufort':
        result = Ciphers.beaufort(inputText, vigenereKey, customAlphabet);
        break;
      case 'railfence':
        const rf = Ciphers.railFence(inputText, railRails, isDecrypt);
        result = rf.text;
        visual = rf.grid;
        break;
      case 'scytale':
        const sc = Ciphers.scytale(inputText, scytaleDiameter, isDecrypt);
        result = sc.text;
        visual = sc.grid;
        break;
      case 'polybius':
        const pb = Ciphers.polybius(inputText, isDecrypt);
        result = pb.text;
        visual = pb.grid;
        break;
      case 'baconian':
        result = Ciphers.baconian(inputText, isDecrypt);
        break;
    }

    setOutputText(result);
    setVisualData(visual);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-parchment overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-accent/20 flex items-center justify-between px-4 bg-surface/50 backdrop-blur-sm z-50">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-accent/10 rounded-lg transition-colors md:hidden"
          >
            <Menu className="w-6 h-6 text-accent" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-sm flex items-center justify-center shadow-[0_0_10px_rgba(255,191,0,0.3)]">
              <ArrowRightLeft className="w-5 h-5 text-background" />
            </div>
            <h1 className="text-2xl font-bold tracking-tighter text-accent uppercase italic">Cipher</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCustomAlphabet(!customAlphabet)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all text-xs uppercase font-bold tracking-widest ${
              customAlphabet ? 'bg-accent text-background border-accent' : 'border-accent/30 text-accent/60 hover:border-accent'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Alphanumeric</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar - Mobile Overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/80 z-[60] md:hidden"
            />
          )}
        </AnimatePresence>

        {/* Sidebar Content */}
        <motion.aside
          className={`fixed md:relative inset-y-0 left-0 w-72 bg-surface border-r border-accent/20 z-[70] flex flex-col transition-transform duration-300 md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 border-b border-accent/10 flex items-center justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent/40" />
              <input 
                type="text"
                placeholder="Search Ciphers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-background/50 border border-accent/20 rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-accent transition-colors placeholder:text-accent/20"
              />
            </div>
            <button onClick={() => setSidebarOpen(false)} className="ml-2 p-2 md:hidden">
              <X className="w-5 h-5 text-accent" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-4">
            {['Substitution', 'Polyalphabetic', 'Transposition', 'Grid & Binary'].map(category => {
              const modules = filteredModules.filter(m => m.category === category);
              if (modules.length === 0) return null;
              return (
                <div key={category} className="space-y-1">
                  <h3 className="px-3 text-[10px] uppercase tracking-[0.2em] text-accent/40 font-bold mb-2">{category}</h3>
                  {modules.map(m => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setActiveCipher(m.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-all group ${
                        activeCipher === m.id 
                          ? 'bg-accent text-background font-bold shadow-lg' 
                          : 'text-parchment/70 hover:bg-accent/10 hover:text-accent'
                      }`}
                    >
                      <span>{m.name}</span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${activeCipher === m.id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto flex flex-col p-4 md:p-8 gap-6">
          {/* Top Section: Input & Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MechanicalPlate className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-widest font-bold text-accent flex items-center gap-2">
                  <ArrowRightLeft className="w-3 h-3" /> Input Message
                </h2>
                <div className="flex bg-background/50 rounded-md p-1 border border-accent/10">
                  <button 
                    onClick={() => setIsDecrypt(false)}
                    className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${!isDecrypt ? 'bg-accent text-background' : 'text-accent/40 hover:text-accent'}`}
                  >
                    Encode
                  </button>
                  <button 
                    onClick={() => setIsDecrypt(true)}
                    className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${isDecrypt ? 'bg-accent text-background' : 'text-accent/40 hover:text-accent'}`}
                  >
                    Decode
                  </button>
                </div>
              </div>
              <textarea 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter text to process..."
                className="flex-1 min-h-[120px] bg-background/30 border border-accent/10 rounded-md p-4 text-lg font-mono focus:outline-none focus:border-accent/40 transition-colors resize-none placeholder:text-accent/10"
              />
            </MechanicalPlate>

            <MechanicalPlate className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-widest font-bold text-accent flex items-center gap-2">
                  <Settings className="w-3 h-3" /> {currentModule.name} Parameters
                </h2>
                <button 
                  onClick={() => {
                    setInputText('');
                    setCaesarShift(3);
                    setVigenereKey('KEY');
                    setRailRails(3);
                  }}
                  className="p-1 hover:bg-accent/10 rounded text-accent/40 hover:text-accent transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex-1 flex flex-col justify-center gap-6">
                {activeCipher === 'caesar' && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs font-bold text-accent/60 uppercase">
                      <span>Shift Amount</span>
                      <span className="text-accent">{caesarShift}</span>
                    </div>
                    <input 
                      type="range" min="1" max="25" value={caesarShift}
                      onChange={(e) => setCaesarShift(parseInt(e.target.value))}
                      className="w-full accent-accent"
                    />
                    <div className="grid grid-cols-5 gap-1">
                      {[1, 3, 5, 13, 20].map(s => (
                        <button 
                          key={s} onClick={() => setCaesarShift(s)}
                          className={`py-1 text-[10px] border rounded transition-all ${caesarShift === s ? 'bg-accent/20 border-accent text-accent' : 'border-accent/10 text-accent/40 hover:border-accent/30'}`}
                        >
                          +{s}
                        </button>
                      ))}
                    </div>
                    
                    <div className="pt-4 border-t border-accent/10">
                      <details className="group">
                        <summary className="text-[10px] uppercase font-bold text-accent/60 cursor-pointer flex items-center justify-between hover:text-accent transition-colors">
                          <span>Interactive Decoder Ring</span>
                          <ChevronDown className="w-3 h-3 group-open:rotate-180 transition-transform" />
                        </summary>
                        <div className="mt-4 flex flex-col items-center gap-4">
                          <div className="relative w-48 h-48 flex items-center justify-center">
                            {/* Outer Ring */}
                            <div className="absolute inset-0 rounded-full border-2 border-accent/20" />
                            {/* Inner Ring (Rotatable) */}
                            <motion.div 
                              animate={{ rotate: (caesarShift / 26) * 360 }}
                              className="absolute inset-4 rounded-full border-2 border-accent/40 bg-accent/5 flex items-center justify-center"
                            >
                              <div className="w-full h-full relative">
                                {Ciphers.ALPHABET.split('').map((l, i) => (
                                  <div 
                                    key={l} 
                                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold text-accent"
                                    style={{ transform: `translate(-50%, -50%) rotate(${(i/26)*360}deg) translateY(-60px)` }}
                                  >
                                    {l.toUpperCase()}
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                            {/* Static Outer Letters */}
                            <div className="w-full h-full relative">
                              {Ciphers.ALPHABET.split('').map((l, i) => (
                                <div 
                                  key={l} 
                                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold text-accent/30"
                                  style={{ transform: `translate(-50%, -50%) rotate(${(i/26)*360}deg) translateY(-85px)` }}
                                >
                                  {l.toUpperCase()}
                                </div>
                              ))}
                            </div>
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-accent">
                              <ChevronDown className="w-4 h-4" />
                            </div>
                          </div>
                          <p className="text-[10px] text-accent/40 italic">Outer: Plaintext | Inner: Ciphertext</p>
                        </div>
                      </details>
                    </div>

                    <div className="pt-4 border-t border-accent/10">
                      <details className="group">
                        <summary className="text-[10px] uppercase font-bold text-accent/60 cursor-pointer flex items-center justify-between hover:text-accent transition-colors">
                          <span>Brute Force View (All Shifts)</span>
                          <ChevronDown className="w-3 h-3 group-open:rotate-180 transition-transform" />
                        </summary>
                        <div className="mt-4 space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                          {Array.from({ length: 25 }, (_, i) => i + 1).map(s => (
                            <div key={s} className="flex items-center gap-3 text-[10px] font-mono border-b border-accent/5 pb-1">
                              <span className="text-accent/40 w-4">+{s}</span>
                              <span className="text-parchment/60 truncate">
                                {Ciphers.caesar(inputText || 'Sample Text', s, isDecrypt, customAlphabet)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  </div>
                )}

                {activeCipher === 'affine' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-accent/60">Multiplier (a)</label>
                      <select 
                        value={affineA} onChange={(e) => setAffineA(parseInt(e.target.value))}
                        className="w-full bg-background border border-accent/20 rounded p-2 text-sm focus:outline-none focus:border-accent"
                      >
                        {[1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25].map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-accent/60">Shift (b)</label>
                      <input 
                        type="number" min="0" max="25" value={affineB}
                        onChange={(e) => setAffineB(parseInt(e.target.value))}
                        className="w-full bg-background border border-accent/20 rounded p-2 text-sm focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                )}

                {(activeCipher === 'vigenere' || activeCipher === 'beaufort') && (
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-accent/60">Secret Keyword</label>
                    <input 
                      type="text" value={vigenereKey}
                      onChange={(e) => setVigenereKey(e.target.value)}
                      placeholder="Enter keyword..."
                      className="w-full bg-background border border-accent/20 rounded p-3 text-sm font-mono focus:outline-none focus:border-accent uppercase tracking-widest"
                    />
                  </div>
                )}

                {activeCipher === 'railfence' && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs font-bold text-accent/60 uppercase">
                      <span>Number of Rails</span>
                      <span className="text-accent">{railRails}</span>
                    </div>
                    <input 
                      type="range" min="2" max="10" value={railRails}
                      onChange={(e) => setRailRails(parseInt(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </div>
                )}

                {activeCipher === 'scytale' && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs font-bold text-accent/60 uppercase">
                      <span>Rod Diameter</span>
                      <span className="text-accent">{scytaleDiameter}</span>
                    </div>
                    <input 
                      type="range" min="2" max="12" value={scytaleDiameter}
                      onChange={(e) => setScytaleDiameter(parseInt(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </div>
                )}

                {['atbash', 'rot13', 'polybius', 'baconian'].includes(activeCipher) && (
                  <div className="text-center py-6 border border-dashed border-accent/10 rounded-md">
                    <p className="text-xs text-accent/40 italic">This cipher uses fixed parameters</p>
                  </div>
                )}
              </div>
            </MechanicalPlate>
          </div>

          {/* Bottom Section: Output & Visuals */}
          <div className="flex-1 flex flex-col gap-6 min-h-0">
            <MechanicalPlate className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-widest font-bold text-accent flex items-center gap-2">
                  <ArrowRightLeft className="w-3 h-3 rotate-180" /> Output Result
                </h2>
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-accent/30 text-accent/60 hover:border-accent hover:text-accent transition-all text-[10px] uppercase font-bold"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied!' : 'Copy Result'}
                </button>
              </div>
              <div className="flex-1 min-h-[120px] bg-background/50 border border-accent/20 rounded-md p-4 text-lg font-mono break-all overflow-y-auto">
                {outputText.split('').map((char, i) => (
                  <LetterFlip key={`${char}-${i}`} char={char} index={i} />
                ))}
                {!outputText && <span className="text-accent/10 italic">Result will appear here...</span>}
              </div>
            </MechanicalPlate>

            {/* Visual Representation Area */}
            {visualData && (
              <MechanicalPlate className="flex flex-col gap-4">
                <h2 className="text-xs uppercase tracking-widest font-bold text-accent flex items-center gap-2">
                  <Info className="w-3 h-3" /> Visual Representation
                </h2>
                <div className="flex-1 overflow-auto bg-background/20 rounded border border-accent/5 p-4">
                  {activeCipher === 'railfence' && (
                    <div className="grid gap-1 font-mono text-sm">
                      {visualData.map((row: string[], ri: number) => (
                        <div key={ri} className="flex gap-1">
                          {row.map((cell, ci) => (
                            <div key={ci} className={`w-6 h-6 flex items-center justify-center border ${cell ? 'border-accent/40 bg-accent/10 text-accent' : 'border-transparent text-accent/5'}`}>
                              {cell || '·'}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                  {activeCipher === 'scytale' && (
                    <div className="flex flex-col gap-1 font-mono text-sm">
                      {visualData.map((row: string[], ri: number) => (
                        <div key={ri} className="flex gap-1 items-center">
                          <span className="text-[10px] text-accent/20 w-4">R{ri+1}</span>
                          {row.map((cell, ci) => (
                            <div key={ci} className="w-8 h-8 flex items-center justify-center border border-accent/20 bg-accent/5">
                              {cell}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                  {activeCipher === 'polybius' && (
                    <div className="flex flex-col items-center gap-4">
                      <div className="grid grid-cols-6 gap-1 font-mono">
                        <div className="w-10 h-10" />
                        {[1, 2, 3, 4, 5].map(n => <div key={n} className="w-10 h-10 flex items-center justify-center text-accent/40 font-bold">{n}</div>)}
                        {visualData.map((row: string[], ri: number) => (
                          <>
                            <div key={`row-${ri}`} className="w-10 h-10 flex items-center justify-center text-accent/40 font-bold">{ri+1}</div>
                            {row.map((cell, ci) => (
                              <div key={`${ri}-${ci}`} className="w-10 h-10 flex items-center justify-center border border-accent/30 bg-accent/5 hover:bg-accent/20 transition-colors cursor-pointer">
                                {cell}
                              </div>
                            ))}
                          </>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </MechanicalPlate>
            )}

            {/* Historical Fact */}
            <MechanicalPlate className="bg-accent/5 border-accent/10">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-full border border-accent/20 flex items-center justify-center shrink-0">
                  <History className="w-6 h-6 text-accent/60" />
                </div>
                <div>
                  <h3 className="text-[10px] uppercase tracking-widest font-bold text-accent mb-1">Historical Context</h3>
                  <p className="text-sm text-parchment/80 leading-relaxed italic">
                    "{currentModule.history}"
                  </p>
                </div>
              </div>
            </MechanicalPlate>
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="py-4 px-6 border-t border-accent/10 bg-surface text-center text-[10px] uppercase tracking-[0.2em] text-accent/40 font-bold">
        © {new Date().getFullYear()} Cipher. Built with precision and privacy in mind. Made by osayuki
      </footer>
    </div>
  );
}
