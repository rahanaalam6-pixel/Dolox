import React, { useState, useMemo, useEffect, useRef } from 'react';
import { RobloxYear } from '../../types/roblox';
import {
  RetroStoreApp,
  StoreCategory,
  StoreMiniAppId,
  STORE_CATEGORIES,
  XP_STORE_APPS,
  XP_STORE_TOTAL,
  XP_CATEGORY_COUNTS,
  WIN7_STORE_APPS,
  WIN7_STORE_TOTAL,
  WIN7_CATEGORY_COUNTS,
  WIN10_STORE_APPS,
  WIN10_STORE_TOTAL,
  WIN10_CATEGORY_COUNTS
} from '../../data/retroStoreCatalog';
import {
  playBlockSnapSound,
  playJumpSound,
  playOofSound,
  playRocketFireSound,
  playSwordSlashSound,
  playToolEquipSound,
  playXpDingSound
} from '../../audio/retroSounds';
import {
  ShoppingBag,
  Search,
  Download,
  Play,
  Trash2,
  Star,
  CheckCircle2,
  Gamepad2,
  Wrench,
  Globe,
  Sliders,
  Music,
  Code2,
  Layers,
  ChevronLeft,
  ChevronRight,
  X,
  Cpu,
  Sparkles,
  RotateCcw,
  Volume2
} from 'lucide-react';

export type StoreOsMode = 'xp' | 'win7' | 'win10';

interface RetroStoreBrowserProps {
  osMode: StoreOsMode;
  year: RobloxYear;
  onLaunchDesktopApp: (appId: string) => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onOpenGoogle?: (query?: string) => void;
  onToast?: (msg: string) => void;
}

const ITEMS_PER_PAGE = 24;

const CATEGORY_ICON: Record<StoreCategory, React.ReactNode> = {
  Games: <Gamepad2 size={13} />,
  'DOLOX & Studio': <Wrench size={13} />,
  'Internet & Chat': <Globe size={13} />,
  'Utilities & System': <Sliders size={13} />,
  'Graphics & Media': <Music size={13} />,
  'Developer & Office': <Code2 size={13} />
};

/* ============================================================================
 * PLAYABLE BUILT-IN MINI-APPS FOR ALL 2,891 / 3,000 / 4,000 STORE PACKAGES
 * ============================================================================ */

const PinballMiniGame: React.FC<{ appName: string }> = ({ appName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const paddleXRef = useRef(150);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let ballX = 180;
    let ballY = 170;
    let vx = 2.5;
    let vy = -2.8;
    let localLives = 3;
    let localScore = 0;
    let stopped = false;

    const bumpers = [
      { x: 90, y: 75, r: 16, pts: 150, color: '#ef4444' },
      { x: 180, y: 55, r: 18, pts: 250, color: '#f59e0b' },
      { x: 270, y: 75, r: 16, pts: 150, color: '#3b82f6' },
      { x: 135, y: 120, r: 13, pts: 100, color: '#10b981' },
      { x: 225, y: 120, r: 13, pts: 100, color: '#a855f7' }
    ];

    const step = () => {
      if (stopped) return;
      ballX += vx;
      ballY += vy;

      if (ballX <= 7 || ballX >= canvas.width - 7) {
        vx = -vx;
        ballX = Math.max(7, Math.min(canvas.width - 7, ballX));
      }
      if (ballY <= 7) {
        vy = Math.abs(vy);
      }

      // Paddle collision
      const px = paddleXRef.current;
      const pw = 68;
      const py = canvas.height - 18;
      if (ballY >= py - 7 && ballY <= py + 6 && ballX >= px - pw / 2 && ballX <= px + pw / 2 && vy > 0) {
        vy = -Math.min(4.6, Math.abs(vy) * 1.03);
        const offset = (ballX - px) / (pw / 2);
        vx = offset * 3.6;
        localScore += 25;
        setScore(localScore);
        playBlockSnapSound();
      }

      // Bumper collisions
      bumpers.forEach(b => {
        const dx = ballX - b.x;
        const dy = ballY - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < b.r + 6) {
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          ballX = b.x + nx * (b.r + 7);
          ballY = b.y + ny * (b.r + 7);
          vx = nx * 3.3;
          vy = ny * 3.3;
          localScore += b.pts;
          setScore(localScore);
          playXpDingSound(0.25);
        }
      });

      // Miss bottom
      if (ballY > canvas.height + 10) {
        localLives -= 1;
        setLives(localLives);
        if (localLives <= 0) {
          stopped = true;
          setGameOver(true);
        } else {
          ballX = 180;
          ballY = 175;
          vx = (Math.random() > 0.5 ? 1 : -1) * 2.4;
          vy = -2.6;
        }
      }

      // Draw
      ctx.fillStyle = '#090d1f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid accents
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 30) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
      }

      // Bumpers
      bumpers.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      });

      // Paddle
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px - pw / 2, py, pw, 9);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(px - pw / 2, py, pw, 9);

      // Ball
      ctx.beginPath();
      ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [gameOver]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs bg-slate-900 text-white px-3 py-1.5 rounded">
        <span className="font-bold truncate">{appName}</span>
        <div className="flex items-center gap-3 font-mono">
          <span className="text-amber-300">SCORE: {score}</span>
          <span className="text-rose-300">BALLS: {lives}</span>
        </div>
      </div>
      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={360}
          height={230}
          onMouseMove={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * 360;
            paddleXRef.current = Math.max(38, Math.min(322, relX));
          }}
          className="rounded border-2 border-slate-700 bg-[#090d1f] cursor-ew-resize w-full max-w-[360px]"
        />
        {gameOver && (
          <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-white rounded gap-2">
            <div className="text-base font-black text-amber-300">GAME OVER</div>
            <div className="text-xs">Final Score: {score}</div>
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setLives(3);
                setGameOver(false);
              }}
              className="px-3 py-1 bg-sky-600 hover:bg-sky-500 rounded text-xs font-bold flex items-center gap-1"
            >
              <RotateCcw size={12} /> Play Again
            </button>
          </div>
        )}
      </div>
      <div className="text-[11px] text-center opacity-75">
        Move mouse across the playfield to bounce the ball off bumpers!
      </div>
    </div>
  );
};

const MemoryMiniGame: React.FC = () => {
  const symbols = ['★', '◆', '▲', '●', '■', '✦', '♫', '☀'];
  const buildDeck = () =>
    [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((sym, i) => ({ id: i, sym, matched: false }));

  const [cards, setCards] = useState(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const handleFlip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || cards[idx].matched) return;
    playBlockSnapSound();
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = next;
      if (cards[a].sym === cards[b].sym) {
        playXpDingSound(0.4);
        setCards(prev =>
          prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
        );
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 550);
      }
    }
  };

  const won = cards.every(c => c.matched);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold">Moves: {moves}</span>
        <button
          type="button"
          onClick={() => {
            setCards(buildDeck());
            setFlipped([]);
            setMoves(0);
          }}
          className="px-2.5 py-1 bg-blue-600 text-white rounded font-semibold text-[11px] flex items-center gap-1"
        >
          <RotateCcw size={11} /> New Deal
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-[280px] mx-auto">
        {cards.map((c, idx) => {
          const isUp = c.matched || flipped.includes(idx);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`h-14 rounded border-2 font-black text-xl transition-all ${
                c.matched
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-700'
                  : isUp
                  ? 'bg-white border-blue-600 text-blue-700'
                  : 'bg-gradient-to-br from-blue-600 to-indigo-800 border-blue-900 text-white/70 hover:brightness-110'
              }`}
            >
              {isUp ? c.sym : '?'}
            </button>
          );
        })}
      </div>
      {won && (
        <div className="text-center text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 rounded py-1.5">
          All pairs matched in {moves} moves!
        </div>
      )}
    </div>
  );
};

const SynthMiniApp: React.FC = () => {
  const playTone = (freq: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {
      // ignore audio context block
    }
  };

  const notes = [
    { label: 'C4', freq: 261.63 },
    { label: 'D4', freq: 293.66 },
    { label: 'E4', freq: 329.63 },
    { label: 'F4', freq: 349.23 },
    { label: 'G4', freq: 392.0 },
    { label: 'A4', freq: 440.0 },
    { label: 'B4', freq: 493.88 },
    { label: 'C5', freq: 523.25 }
  ];

  return (
    <div className="space-y-3">
      <div className="text-xs font-bold flex items-center gap-1.5">
        <Volume2 size={14} className="text-blue-600" />
        <span>Chiptune Keyboard &amp; Classic SFX Pad</span>
      </div>
      <div className="grid grid-cols-8 gap-1">
        {notes.map(n => (
          <button
            key={n.label}
            type="button"
            onClick={() => playTone(n.freq)}
            className="h-20 bg-white hover:bg-blue-50 active:bg-blue-200 border border-slate-400 rounded-b flex items-end justify-center pb-1.5 font-bold text-[11px] text-slate-800 shadow-sm"
          >
            {n.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
        <button type="button" onClick={() => playXpDingSound(0.5)} className="px-2 py-1.5 bg-slate-800 text-white rounded font-semibold hover:bg-slate-700">
          System Ding
        </button>
        <button type="button" onClick={() => playOofSound()} className="px-2 py-1.5 bg-red-600 text-white rounded font-semibold hover:bg-red-500">
          Classic OOF!
        </button>
        <button type="button" onClick={() => playSwordSlashSound()} className="px-2 py-1.5 bg-blue-600 text-white rounded font-semibold hover:bg-blue-500">
          LinkedSword
        </button>
        <button type="button" onClick={() => playRocketFireSound()} className="px-2 py-1.5 bg-amber-600 text-white rounded font-semibold hover:bg-amber-500">
          Rocket Blast
        </button>
        <button type="button" onClick={() => playJumpSound()} className="px-2 py-1.5 bg-emerald-600 text-white rounded font-semibold hover:bg-emerald-500">
          Jump SFX
        </button>
        <button type="button" onClick={() => playToolEquipSound()} className="px-2 py-1.5 bg-purple-600 text-white rounded font-semibold hover:bg-purple-500">
          Tool Click
        </button>
      </div>
    </div>
  );
};

const ScreensaverMiniApp: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars = Array.from({ length: 120 }, () => ({
      x: (Math.random() - 0.5) * canvas.width,
      y: (Math.random() - 0.5) * canvas.height,
      z: Math.random() * canvas.width
    }));

    let animId = 0;
    const render = () => {
      ctx.fillStyle = 'rgba(4, 7, 20, 0.42)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      stars.forEach(s => {
        s.z -= 4;
        if (s.z <= 1) {
          s.x = (Math.random() - 0.5) * canvas.width;
          s.y = (Math.random() - 0.5) * canvas.height;
          s.z = canvas.width;
        }
        const sx = (s.x / s.z) * 180 + cx;
        const sy = (s.y / s.z) * 180 + cy;
        const size = Math.max(1, (1 - s.z / canvas.width) * 4);
        ctx.fillStyle = `hsl(${(s.z * 0.5) % 360}, 85%, 78%)`;
        ctx.fillRect(sx, sy, size, size);
      });

      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="space-y-2 text-center">
      <canvas
        ref={canvasRef}
        width={360}
        height={210}
        className="w-full max-w-[360px] mx-auto rounded border-2 border-slate-700 bg-[#040714]"
      />
      <div className="text-[11px] opacity-75">Live Starfield Warp Simulation (60 FPS)</div>
    </div>
  );
};

const BenchmarkMiniApp: React.FC<{ osMode: StoreOsMode }> = ({ osMode }) => {
  const [running, setRunning] = useState(false);
  const [scores, setScores] = useState({
    cpu: osMode === 'win10' ? 7.9 : osMode === 'win7' ? 6.8 : 5.4,
    gpu: osMode === 'win10' ? 8.4 : osMode === 'win7' ? 7.1 : 5.9,
    ram: osMode === 'win10' ? 8.1 : osMode === 'win7' ? 7.0 : 5.6,
    disk: osMode === 'win10' ? 8.2 : osMode === 'win7' ? 6.5 : 5.2
  });

  const runTest = () => {
    setRunning(true);
    playToolEquipSound();
    window.setTimeout(() => {
      const base = osMode === 'win10' ? 7.7 : osMode === 'win7' ? 6.6 : 5.2;
      setScores({
        cpu: Number((base + Math.random() * 1.4).toFixed(1)),
        gpu: Number((base + Math.random() * 1.8).toFixed(1)),
        ram: Number((base + Math.random() * 1.5).toFixed(1)),
        disk: Number((base + Math.random() * 1.3).toFixed(1))
      });
      setRunning(false);
      playXpDingSound(0.45);
    }, 650);
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Processor (CPU)', val: scores.cpu },
          { label: '3D Graphics (DirectX)', val: scores.gpu },
          { label: 'Memory (RAM)', val: scores.ram },
          { label: 'Primary Disk', val: scores.disk }
        ].map(row => (
          <div key={row.label} className="p-2.5 rounded border border-slate-300 bg-slate-50 flex items-center justify-between">
            <span className="font-semibold text-slate-700">{row.label}</span>
            <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-black">{row.val}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled={running}
        onClick={runTest}
        className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded font-bold flex items-center justify-center gap-1.5"
      >
        <Cpu size={14} />
        <span>{running ? 'Running Diagnostics...' : 'Re-run System Assessment'}</span>
      </button>
    </div>
  );
};

/* ============================================================================
 * MAIN STORE BROWSER COMPONENT (XP 2891 | WIN7 3000 | WIN10 4000)
 * ============================================================================ */

export const RetroStoreBrowser: React.FC<RetroStoreBrowserProps> = ({
  osMode,
  year,
  onLaunchDesktopApp,
  onLaunchMapInPlayer,
  onOpenGoogle,
  onToast
}) => {
  const catalog = useMemo(() => {
    if (osMode === 'win10') return WIN10_STORE_APPS;
    if (osMode === 'win7') return WIN7_STORE_APPS;
    return XP_STORE_APPS;
  }, [osMode]);

  const totalCount =
    osMode === 'win10' ? WIN10_STORE_TOTAL : osMode === 'win7' ? WIN7_STORE_TOTAL : XP_STORE_TOTAL;
  const categoryCounts =
    osMode === 'win10'
      ? WIN10_CATEGORY_COUNTS
      : osMode === 'win7'
      ? WIN7_CATEGORY_COUNTS
      : XP_CATEGORY_COUNTS;

  const storageKey = `roblox_${osMode}_store_installed_v1`;

  const [installedIds, setInstalledIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    // Pre-mark first 6 featured items as installed so users can open right away too
    return catalog.slice(0, 6).map(a => a.id);
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(installedIds));
    } catch {
      // ignore
    }
  }, [installedIds, storageKey]);

  const installedSet = useMemo(() => new Set(installedIds), [installedIds]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<StoreCategory | 'All' | 'Installed'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'rating'>('featured');
  const [page, setPage] = useState(1);
  const [pageJumpInput, setPageJumpInput] = useState('1');
  const [installingId, setInstallingId] = useState<string | null>(null);
  const [installProgress, setInstallProgress] = useState(0);
  const [activeMiniModal, setActiveMiniModal] = useState<{
    app: RetroStoreApp;
    miniId: StoreMiniAppId;
  } | null>(null);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = catalog;

    if (selectedCategory === 'Installed') {
      list = list.filter(a => installedSet.has(a.id));
    } else if (selectedCategory !== 'All') {
      list = list.filter(a => a.category === selectedCategory);
    }

    if (q) {
      list = list.filter(
        a =>
          a.name.toLowerCase().includes(q) ||
          a.publisher.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          `#${a.index}` === q
      );
    }

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || a.index - b.index);
    }
    return list;
  }, [catalog, selectedCategory, searchQuery, sortBy, installedSet]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleApps = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredApps.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredApps, safePage]);

  useEffect(() => {
    setPage(1);
    setPageJumpInput('1');
  }, [selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    setPageJumpInput(String(safePage));
  }, [safePage]);

  const handleInstallApp = (app: RetroStoreApp) => {
    if (installingId) return;
    setInstallingId(app.id);
    setInstallProgress(15);
    playToolEquipSound();

    const step1 = window.setTimeout(() => setInstallProgress(55), 110);
    const step2 = window.setTimeout(() => setInstallProgress(92), 230);
    const done = window.setTimeout(() => {
      setInstalledIds(prev => (prev.includes(app.id) ? prev : [...prev, app.id]));
      setInstallingId(null);
      setInstallProgress(0);
      playXpDingSound(0.45);
      onToast?.(`Installed ${app.name}`);
      window.clearTimeout(step1);
      window.clearTimeout(step2);
    }, 360);

    return () => {
      window.clearTimeout(step1);
      window.clearTimeout(step2);
      window.clearTimeout(done);
    };
  };

  const handleUninstallApp = (app: RetroStoreApp) => {
    setInstalledIds(prev => prev.filter(id => id !== app.id));
    playBlockSnapSound();
    onToast?.(`Uninstalled ${app.name}`);
  };

  const handleLaunchApp = (app: RetroStoreApp) => {
    playXpDingSound(0.4);
    const target = app.launchTarget;
    if (target.type === 'app') {
      onLaunchDesktopApp(target.appId);
    } else if (target.type === 'map') {
      onLaunchMapInPlayer(target.mapId);
    } else if (target.type === 'google') {
      if (onOpenGoogle) {
        onOpenGoogle(target.query);
      } else {
        onLaunchDesktopApp('chrome');
      }
    } else {
      setActiveMiniModal({ app, miniId: target.miniId });
    }
  };

  const handleInstallTopPack = () => {
    const top12 = catalog.slice(0, 12).map(a => a.id);
    setInstalledIds(prev => Array.from(new Set([...prev, ...top12])));
    playXpDingSound(0.5);
    onToast?.(`Installed 12 Essential Apps (${osMode.toUpperCase()} Pack)`);
  };

  const storeTitle =
    osMode === 'win10'
      ? 'Microsoft Store (Windows 10)'
      : osMode === 'win7'
      ? 'Windows 7 App Store'
      : 'Windows XP Store';

  const headerStyle =
    osMode === 'win10'
      ? 'bg-gradient-to-r from-[#0078d7] to-[#005a9e] text-white'
      : osMode === 'win7'
      ? 'bg-gradient-to-b from-[#4c94dc] via-[#2b6db8] to-[#1a4985] text-white border-b border-[#82c6ff]'
      : 'bg-gradient-to-r from-[#0053ee] via-[#1c6df0] to-[#3c8df7] text-white border-b-2 border-[#0a246a]';

  const outerBg =
    osMode === 'win10'
      ? 'bg-[#f8f9fa] text-slate-900'
      : osMode === 'win7'
      ? 'bg-[#eef4fb] text-slate-900'
      : 'bg-[#ece9d8] text-[#111]';

  const sidebarBg =
    osMode === 'win10'
      ? 'bg-white border-r border-slate-200'
      : osMode === 'win7'
      ? 'bg-gradient-to-b from-[#e4eef9] to-[#d6e4f4] border-r border-[#a3bddb]'
      : 'bg-gradient-to-b from-[#7ba2e7] to-[#6375d6] text-white border-r border-[#0a246a]/30';

  const primaryBtnClass =
    osMode === 'win10'
      ? 'bg-[#0078d7] hover:bg-[#0063b1] text-white'
      : osMode === 'win7'
      ? 'bg-gradient-to-b from-[#55a7f5] to-[#1d6dc1] hover:brightness-105 text-white border border-[#144c8a]'
      : 'bg-gradient-to-b from-[#4993e6] to-[#1f55c4] hover:brightness-110 text-white border border-[#0a246a]';

  return (
    <div className={`w-full h-full flex flex-col relative overflow-hidden text-xs ${outerBg}`}>
      {/* Store Top Header */}
      <div className={`px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 ${headerStyle}`}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded bg-white/15 border border-white/30 flex items-center justify-center shrink-0">
            <ShoppingBag size={18} className="text-white" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm leading-tight truncate flex items-center gap-2">
              <span>{storeTitle}</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#0f172a] font-black text-[10px] shrink-0">
                {totalCount.toLocaleString()} Apps
              </span>
            </div>
            <div className="text-[10px] text-white/85 truncate">
              DOLOX ({year}) Compatible · Installed: {installedIds.length.toLocaleString()} / {totalCount.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Search & Essentials Action */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center bg-white text-slate-900 rounded px-2 py-1 border border-black/20 min-w-[180px] sm:min-w-[230px]">
            <Search size={13} className="text-slate-500 mr-1.5 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={`Search ${totalCount.toLocaleString()} apps...`}
              className="w-full text-xs bg-transparent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={12} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleInstallTopPack}
            className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm"
          >
            <Sparkles size={12} />
            <span className="hidden sm:inline">Install Essentials</span>
          </button>
        </div>
      </div>

      {/* Main Split: Categories Sidebar + Catalog Grid */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Categories Sidebar */}
        <div className={`w-40 sm:w-48 p-2 overflow-y-auto shrink-0 space-y-1 ${sidebarBg}`}>
          <div
            className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
              osMode === 'xp' ? 'text-blue-100' : 'text-slate-500'
            }`}
          >
            Categories ({totalCount.toLocaleString()})
          </div>

          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`w-full px-2 py-1.5 rounded flex items-center justify-between text-left text-[11px] font-semibold ${
              selectedCategory === 'All'
                ? osMode === 'xp'
                  ? 'bg-white text-[#0a246a]'
                  : 'bg-[#0078d7] text-white'
                : osMode === 'xp'
                ? 'hover:bg-white/15 text-white'
                : 'hover:bg-black/5 text-slate-800'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Layers size={13} />
              <span>All Apps</span>
            </span>
            <span className="text-[10px] font-bold opacity-80">{totalCount.toLocaleString()}</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('Installed')}
            className={`w-full px-2 py-1.5 rounded flex items-center justify-between text-left text-[11px] font-semibold ${
              selectedCategory === 'Installed'
                ? osMode === 'xp'
                  ? 'bg-white text-[#0a246a]'
                  : 'bg-[#0078d7] text-white'
                : osMode === 'xp'
                ? 'hover:bg-white/15 text-white'
                : 'hover:bg-black/5 text-slate-800'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} />
              <span>Installed</span>
            </span>
            <span className="text-[10px] font-bold opacity-80">{installedIds.length}</span>
          </button>

          <div className={`border-t my-1.5 ${osMode === 'xp' ? 'border-white/25' : 'border-slate-300'}`} />

          {STORE_CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`w-full px-2 py-1.5 rounded flex items-center justify-between text-left text-[11px] font-semibold ${
                selectedCategory === cat
                  ? osMode === 'xp'
                    ? 'bg-white text-[#0a246a]'
                    : 'bg-[#0078d7] text-white'
                  : osMode === 'xp'
                  ? 'hover:bg-white/15 text-white'
                  : 'hover:bg-black/5 text-slate-800'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                {CATEGORY_ICON[cat]}
                <span className="truncate">{cat}</span>
              </span>
              <span className="text-[10px] opacity-80 shrink-0 ml-1">
                {categoryCounts[cat]}
              </span>
            </button>
          ))}
        </div>

        {/* Right Catalog Content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Filter / Sort / Pagination Bar */}
          <div className="px-3 py-1.5 border-b border-black/10 bg-white/75 flex flex-wrap items-center justify-between gap-2 shrink-0 text-[11px]">
            <div className="font-semibold text-slate-700">
              Showing <span className="font-bold text-slate-900">{filteredApps.length.toLocaleString()}</span>{' '}
              {selectedCategory === 'All' ? 'store apps' : `${selectedCategory} apps`}
              {searchQuery ? ` matching "${searchQuery}"` : ''}
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1 text-slate-600">
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as 'featured' | 'name' | 'rating')}
                  className="bg-white border border-slate-300 rounded px-1.5 py-0.5 text-[11px] font-semibold"
                >
                  <option value="featured">Featured &amp; Popular</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="rating">Top Rated</option>
                </select>
              </label>
            </div>
          </div>

          {/* Apps Grid */}
          <div className="flex-1 overflow-y-auto p-3">
            {visibleApps.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-6 space-y-2">
                <ShoppingBag size={32} className="opacity-40" />
                <div className="font-bold text-sm">No matching apps found</div>
                <div className="text-xs">Try clearing your search or selecting &quot;All Apps&quot;.</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {visibleApps.map(app => {
                  const isInstalled = installedSet.has(app.id);
                  const isInstalling = installingId === app.id;

                  return (
                    <div
                      key={app.id}
                      className="bg-white border border-slate-300 rounded p-2.5 shadow-xs flex flex-col justify-between gap-2 hover:border-blue-500 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-8 h-8 rounded flex items-center justify-center shrink-0 text-white ${
                                app.category === 'Games'
                                  ? 'bg-gradient-to-br from-rose-500 to-red-700'
                                  : app.category === 'DOLOX & Studio'
                                  ? 'bg-gradient-to-br from-blue-600 to-indigo-800'
                                  : app.category === 'Internet & Chat'
                                  ? 'bg-gradient-to-br from-sky-500 to-cyan-700'
                                  : app.category === 'Utilities & System'
                                  ? 'bg-gradient-to-br from-slate-600 to-slate-800'
                                  : app.category === 'Graphics & Media'
                                  ? 'bg-gradient-to-br from-fuchsia-600 to-purple-800'
                                  : 'bg-gradient-to-br from-emerald-600 to-teal-800'
                              }`}
                            >
                              {CATEGORY_ICON[app.category]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-xs text-slate-900 truncate" title={app.name}>
                                {app.name}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                #{app.index} · {app.publisher}
                              </div>
                            </div>
                          </div>
                          {app.badge && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-[9px] font-bold shrink-0">
                              {app.badge}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                          {app.description}
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-1 border-t border-slate-100">
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span className="flex items-center gap-0.5 font-semibold text-amber-600">
                            <Star size={10} className="fill-amber-400 text-amber-500" />
                            {app.rating.toFixed(1)}
                          </span>
                          <span>
                            {app.version} · {app.sizeLabel} · {app.downloadsLabel}
                          </span>
                        </div>

                        {isInstalling ? (
                          <div className="space-y-1">
                            <div className="w-full h-2 bg-slate-200 rounded overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 transition-all duration-100"
                                style={{ width: `${installProgress}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-center font-semibold text-blue-700">
                              Installing {installProgress}%...
                            </div>
                          </div>
                        ) : isInstalled ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleLaunchApp(app)}
                              className="flex-1 py-1 px-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1"
                            >
                              <Play size={11} className="fill-white" />
                              <span>Open</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUninstallApp(app)}
                              title="Uninstall"
                              className="p-1.5 rounded border border-slate-300 hover:bg-red-50 hover:border-red-300 text-slate-600 hover:text-red-600"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleInstallApp(app)}
                            className={`w-full py-1 px-2 rounded font-bold text-[11px] flex items-center justify-center gap-1 ${primaryBtnClass}`}
                          >
                            <Download size={11} />
                            <span>Install Free</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="px-3 py-1.5 border-t border-black/10 bg-white/90 flex flex-wrap items-center justify-between gap-2 shrink-0 text-[11px]">
            <div className="text-slate-600">
              Page <span className="font-bold text-slate-900">{safePage}</span> of{' '}
              <span className="font-bold text-slate-900">{totalPages}</span> ({catalog.length.toLocaleString()} total in Store)
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-2 py-0.5 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center gap-0.5 font-semibold"
              >
                <ChevronLeft size={12} /> Prev
              </button>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  const n = parseInt(pageJumpInput, 10);
                  if (!Number.isNaN(n)) {
                    setPage(Math.max(1, Math.min(totalPages, n)));
                  }
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={pageJumpInput}
                  onChange={e => setPageJumpInput(e.target.value)}
                  className="w-14 px-1.5 py-0.5 border border-slate-300 rounded text-center bg-white font-semibold"
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 font-semibold"
                >
                  Go
                </button>
              </form>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-2 py-0.5 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center gap-0.5 font-semibold"
              >
                Next <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Built-in Interactive Mini-App / Package Runner Overlay */}
      {activeMiniModal && (
        <div className="absolute inset-0 z-30 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="w-full max-w-md bg-white border-2 border-[#0055ea] rounded shadow-2xl overflow-hidden text-slate-900">
            <div className={`px-3 py-2 flex items-center justify-between ${headerStyle}`}>
              <div className="font-bold text-xs truncate">
                {activeMiniModal.app.name} ({activeMiniModal.app.version})
              </div>
              <button
                type="button"
                onClick={() => setActiveMiniModal(null)}
                className="p-0.5 rounded hover:bg-white/20 text-white"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-3.5 space-y-3">
              {activeMiniModal.miniId === 'pinball' && (
                <PinballMiniGame appName={activeMiniModal.app.name} />
              )}
              {activeMiniModal.miniId === 'memory' && <MemoryMiniGame />}
              {activeMiniModal.miniId === 'synth' && <SynthMiniApp />}
              {activeMiniModal.miniId === 'screensaver' && <ScreensaverMiniApp />}
              {activeMiniModal.miniId === 'benchmark' && <BenchmarkMiniApp osMode={osMode} />}
              {activeMiniModal.miniId === 'runner' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded bg-slate-50 border border-slate-200 space-y-1">
                    <div className="font-bold text-sm text-slate-900">{activeMiniModal.app.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Publisher: {activeMiniModal.app.publisher} · Category: {activeMiniModal.app.category}
                    </div>
                    <p className="text-slate-700 pt-1">{activeMiniModal.app.description}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
                      <div className="font-bold text-emerald-700">RUNNING</div>
                      <div className="text-[10px] text-slate-500">Status</div>
                    </div>
                    <div className="p-2 rounded bg-blue-50 border border-blue-200">
                      <div className="font-bold text-blue-700">{activeMiniModal.app.sizeLabel}</div>
                      <div className="text-[10px] text-slate-500">Footprint</div>
                    </div>
                    <div className="p-2 rounded bg-amber-50 border border-amber-200">
                      <div className="font-bold text-amber-700">#{activeMiniModal.app.index}</div>
                      <div className="text-[10px] text-slate-500">Store ID</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMiniModal(null);
                        onLaunchDesktopApp('player');
                      }}
                      className="flex-1 py-1.5 px-3 rounded bg-red-600 hover:bg-red-500 text-white font-bold"
                    >
                      Open in DOLOX ({year})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMiniModal(null);
                        onLaunchDesktopApp('notepad');
                      }}
                      className="flex-1 py-1.5 px-3 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold"
                    >
                      View Config
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
