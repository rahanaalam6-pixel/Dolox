import React, { useState, useEffect, useRef } from 'react';
import { RobloxYear } from '../../types/roblox';
import { XPGoogleTargetApp } from '../xp/XPGoogleSearch';
import { RetroInternetContent } from '../web/RetroInternetContent';
import { SavedPaintDrawing } from '../xp/XPClassicApps';
import { playBlockSnapSound, playToolEquipSound, playXpDingSound } from '../../audio/retroSounds';
import {
  Plus,
  Trash2,
  Palette,
  Camera,
  Save,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Search,
  Globe,
  Star,
  Play,
  Sun,
  Cpu,
  Tv,
  BookOpen
} from 'lucide-react';

/* ============================================================================
 * 1. WINDOWS 7 DESKTOP GADGETS (Clock, Calendar, CPU Meter, Weather)
 * ============================================================================ */
export const Win7GadgetsSidebar: React.FC<{
  year: RobloxYear;
  onOpenPersonalize: () => void;
}> = ({ year, onOpenPersonalize }) => {
  const [now, setNow] = useState(() => new Date());
  const [cpuPct, setCpuPct] = useState(18);
  const [ramPct, setRamPct] = useState(42);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
      setCpuPct(Math.floor(12 + Math.random() * 24));
      setRamPct(Math.floor(38 + Math.random() * 14));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const secs = now.getSeconds();
  const mins = now.getMinutes();
  const hrs = now.getHours() % 12;

  const secAngle = secs * 6;
  const minAngle = mins * 6 + secs * 0.1;
  const hourAngle = hrs * 30 + mins * 0.5;

  const dayName = now.toLocaleDateString(undefined, { weekday: 'long' });
  const monthName = now.toLocaleDateString(undefined, { month: 'long' }).toUpperCase();
  const dateNum = now.getDate();

  return (
    <div className="hidden lg:flex flex-col gap-3 w-36 pointer-events-auto select-none">
      {/* Analog Clock Gadget */}
      <div
        onClick={onOpenPersonalize}
        title="Windows 7 Clock Gadget (Click for Personalization)"
        className="p-2 rounded-xl bg-slate-950/50 border border-white/25 shadow-xl flex flex-col items-center cursor-pointer hover:bg-slate-900/65 transition"
      >
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <defs>
            <radialGradient id="win7ClockFace" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="85%" stopColor="#dbeafe" />
              <stop offset="100%" stopColor="#93c5fd" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="45" fill="url(#win7ClockFace)" stroke="#1e3a8a" strokeWidth="4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
            <line
              key={deg}
              x1="50"
              y1="10"
              x2="50"
              y2={deg % 90 === 0 ? '17' : '14'}
              stroke="#1e293b"
              strokeWidth={deg % 90 === 0 ? '2.5' : '1.4'}
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="26"
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinecap="round"
            transform={`rotate(${hourAngle} 50 50)`}
          />
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="18"
            stroke="#1d4ed8"
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${minAngle} 50 50)`}
          />
          <line
            x1="50"
            y1="54"
            x2="50"
            y2="15"
            stroke="#dc2626"
            strokeWidth="1.2"
            transform={`rotate(${secAngle} 50 50)`}
          />
          <circle cx="50" cy="50" r="3.2" fill="#0f172a" />
        </svg>
        <div className="text-[10px] font-semibold text-white/90 tabular-nums mt-0.5">
          {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </div>
      </div>

      {/* Calendar Gadget */}
      <div className="rounded-xl overflow-hidden bg-slate-950/55 border border-white/25 shadow-xl text-center">
        <div className="bg-gradient-to-b from-[#ef4444] to-[#b91c1c] text-white text-[10px] font-bold py-0.5 tracking-wider">
          {monthName}
        </div>
        <div className="bg-white/95 text-slate-900 py-1.5">
          <div className="text-2xl font-black leading-none tabular-nums">{dateNum}</div>
          <div className="text-[10px] font-semibold text-slate-600 mt-0.5">{dayName}</div>
        </div>
      </div>

      {/* CPU & RAM Meter Gadget */}
      <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/25 shadow-xl text-white">
        <div className="flex items-center justify-between text-[10px] font-bold text-sky-200 mb-1.5">
          <span className="flex items-center gap-1">
            <Cpu size={11} />
            <span>CPU / RAM</span>
          </span>
          <span className="tabular-nums">{year}</span>
        </div>
        <div className="space-y-1.5 text-[10px] tabular-nums">
          <div>
            <div className="flex justify-between text-zinc-200">
              <span>CPU</span>
              <span className="font-bold text-sky-300">{cpuPct}%</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
              <div className="h-full bg-sky-400 transition-all duration-500" style={{ width: `${cpuPct}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-zinc-200">
              <span>RAM</span>
              <span className="font-bold text-emerald-300">{ramPct}%</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
              <div className="h-full bg-emerald-400 transition-all duration-500" style={{ width: `${ramPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Weather Gadget */}
      <div className="p-2.5 rounded-xl bg-gradient-to-b from-sky-600/80 to-blue-900/80 border border-white/30 shadow-xl text-white">
        <div className="flex items-center justify-between">
          <Sun size={22} className="text-amber-300" />
          <div className="text-right">
            <div className="text-lg font-bold leading-none tabular-nums">72°F</div>
            <div className="text-[9px] text-sky-100 mt-0.5">Sunny</div>
          </div>
        </div>
        <div className="text-[10px] font-semibold text-sky-100 mt-1.5 truncate">
          Crossroads, DOLOX
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. WINDOWS 7 STICKY NOTES
 * ============================================================================ */
interface StickyNote {
  id: string;
  text: string;
  color: 'yellow' | 'pink' | 'blue' | 'green';
}

const STICKY_COLORS: Record<StickyNote['color'], { bg: string; header: string; text: string }> = {
  yellow: { bg: '#fef08a', header: '#fde047', text: '#422006' },
  pink: { bg: '#fbcfe8', header: '#f9a8d4', text: '#500724' },
  blue: { bg: '#bae6fd', header: '#7dd3fc', text: '#082f49' },
  green: { bg: '#bbf7d0', header: '#86efac', text: '#052e16' }
};

const STICKY_STORAGE_KEY = 'roblox_win7_sticky_notes_v1';

export const StickyNotesApp: React.FC = () => {
  const [notes, setNotes] = useState<StickyNote[]>(() => {
    try {
      const raw = localStorage.getItem(STICKY_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as StickyNote[];
    } catch {
      // ignore
    }
    return [
      {
        id: 'note_1',
        color: 'yellow',
        text: 'Windows 7 (2010–2015) To-Do:\n- Try Google Chrome & IE9\n- Play Crossroads in 3D\n- Check Catalog Hair & Girl Torso!'
      }
    ];
  });

  const persist = (next: StickyNote[]) => {
    setNotes(next);
    try {
      localStorage.setItem(STICKY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addNote = () => {
    const order: StickyNote['color'][] = ['yellow', 'pink', 'blue', 'green'];
    const nextColor = order[notes.length % order.length];
    persist([
      ...notes,
      { id: `note_${Date.now()}`, color: nextColor, text: '' }
    ]);
    playBlockSnapSound();
  };

  const cycleColor = (id: string) => {
    const order: StickyNote['color'][] = ['yellow', 'pink', 'blue', 'green'];
    persist(
      notes.map(n => {
        if (n.id !== id) return n;
        const idx = order.indexOf(n.color);
        return { ...n, color: order[(idx + 1) % order.length] };
      })
    );
    playToolEquipSound();
  };

  return (
    <div className="w-full h-full bg-slate-100 p-2.5 overflow-y-auto flex flex-col gap-2.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-slate-700">Sticky Notes ({notes.length})</span>
        <button
          type="button"
          onClick={addNote}
          className="px-2.5 py-1 rounded bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold flex items-center gap-1 shadow-xs"
        >
          <Plus size={12} />
          <span>New Note</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 flex-1">
        {notes.map(note => {
          const pal = STICKY_COLORS[note.color];
          return (
            <div
              key={note.id}
              className="rounded shadow-md border border-black/15 flex flex-col overflow-hidden"
              style={{ backgroundColor: pal.bg, color: pal.text }}
            >
              <div
                className="px-2 py-1 flex items-center justify-between"
                style={{ backgroundColor: pal.header }}
              >
                <button
                  type="button"
                  onClick={() => cycleColor(note.id)}
                  title="Change Note Color"
                  className="p-0.5 rounded hover:bg-black/10"
                >
                  <Palette size={12} />
                </button>
                {notes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => persist(notes.filter(n => n.id !== note.id))}
                    title="Delete Note"
                    className="p-0.5 rounded hover:bg-black/10"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <textarea
                value={note.text}
                onChange={e =>
                  persist(notes.map(n => (n.id === note.id ? { ...n, text: e.target.value } : n)))
                }
                placeholder="Type your note..."
                rows={4}
                className="w-full p-2.5 bg-transparent resize-none focus:outline-none text-xs leading-relaxed"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. WINDOWS 7 SNIPPING TOOL
 * ============================================================================ */
export const SnippingToolApp: React.FC<{
  year: RobloxYear;
  onSaveSnip: (drawing: SavedPaintDrawing) => void;
}> = ({ year, onSaveSnip }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [captured, setCaptured] = useState(false);

  const captureSnip = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0f3d7a');
    grad.addColorStop(0.55, '#38bdf8');
    grad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.ellipse(canvas.width * 0.68, canvas.height * 0.36, 130, 58, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Segoe UI, sans-serif';
    ctx.fillText(`Windows 7 Aero Snip — DOLOX ${year}`, 22, 46);
    ctx.font = '13px Segoe UI, sans-serif';
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(`Captured at ${new Date().toLocaleTimeString()}`, 22, 70);

    // Classic brick block sketch
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(24, 96, 86, 48);
    ctx.fillStyle = '#f87171';
    ctx.fillRect(34, 90, 20, 6);
    ctx.fillRect(76, 90, 20, 6);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(126, 96, 86, 48);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(136, 90, 20, 6);
    ctx.fillRect(178, 90, 20, 6);

    setCaptured(true);
    playXpDingSound();
  };

  useEffect(() => {
    captureSnip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSaveSnip({
      id: `snip_${Date.now()}`,
      name: `Capture_${year}_${Date.now().toString().slice(-4)}.png`,
      dataUrl: canvas.toDataURL('image/png'),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    playXpDingSound();
  };

  return (
    <div className="w-full h-full bg-[#f0f4fa] text-[#111] flex flex-col p-3 gap-2.5 text-xs">
      <div className="flex items-center justify-between gap-2 bg-white border border-slate-300 rounded px-2.5 py-1.5">
        <button
          type="button"
          onClick={captureSnip}
          className="px-3 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center gap-1.5"
        >
          <Camera size={13} />
          <span>New Snip</span>
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!captured}
          className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 disabled:opacity-45"
        >
          <Save size={13} />
          <span>Save to Pictures</span>
        </button>
      </div>

      <div className="flex-1 bg-white border border-slate-300 rounded flex items-center justify-center p-2 overflow-hidden">
        <canvas ref={canvasRef} width={360} height={190} className="max-w-full max-h-full rounded shadow" />
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. WINDOWS 7 INTERNET BROWSER (IE9/11 & Google Chrome Modes)
 * ============================================================================ */
export const Win7InternetBrowser: React.FC<{
  mode: 'ie9' | 'chrome';
  year: RobloxYear;
  username?: string;
  currentUrl: string;
  refreshNonce?: number;
  canGoBack: boolean;
  canGoForward: boolean;
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onRefresh: () => void;
  onHome: () => void;
  onOpenAuth?: () => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onOpenWin7App: (appId: XPGoogleTargetApp) => void;
  websiteContent: React.ReactNode;
}> = ({
  mode,
  year,
  username,
  currentUrl,
  refreshNonce = 0,
  canGoBack,
  canGoForward,
  onNavigate,
  onBack,
  onForward,
  onRefresh,
  onHome,
  onOpenAuth,
  onLaunchMapInPlayer,
  onOpenWin7App,
  websiteContent
}) => {
  const [urlInput, setUrlInput] = useState(currentUrl);
  useEffect(() => {
    setUrlInput(currentUrl);
  }, [currentUrl]);

  const isChrome = mode === 'chrome';
  const isYouTubePage = /youtube\.com|youtu\.be/i.test(currentUrl);
  const isWikiPage = /wikipedia\.org/i.test(currentUrl);
  const isGooglePage = /google\.com/i.test(currentUrl);
  const isNewTab = currentUrl === 'about:tabs' || currentUrl === 'chrome://newtab';

  return (
    <div className="w-full h-full flex flex-col bg-white text-slate-900 text-xs">
      {/* Chrome Tab Strip OR IE9 Compact Bar */}
      {isChrome ? (
        <div className="bg-gradient-to-b from-[#d2dff0] to-[#b8cbe4] px-2 pt-1.5 flex items-end gap-1 border-b border-[#9ab0cc] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onNavigate('https://www.google.com/')}
            className={`px-3 py-1 rounded-t-md text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
              isGooglePage
                ? 'bg-[#f2f6fb] border-[#8ea5c4] text-slate-900'
                : 'bg-[#d9e4f2] border-[#a5b9d3] text-slate-700 hover:bg-[#e7eef8]'
            }`}
          >
            <Search size={11} className="text-[#1859d8]" />
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('https://www.youtube.com/')}
            className={`px-3 py-1 rounded-t-md text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
              isYouTubePage
                ? 'bg-[#f2f6fb] border-[#8ea5c4] text-slate-900'
                : 'bg-[#d9e4f2] border-[#a5b9d3] text-slate-700 hover:bg-[#e7eef8]'
            }`}
          >
            <Tv size={11} className="text-[#cc0000]" />
            <span>YouTube</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('https://en.wikipedia.org/wiki/Roblox')}
            className={`px-3 py-1 rounded-t-md text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
              isWikiPage
                ? 'bg-[#f2f6fb] border-[#8ea5c4] text-slate-900'
                : 'bg-[#d9e4f2] border-[#a5b9d3] text-slate-700 hover:bg-[#e7eef8]'
            }`}
          >
            <BookOpen size={11} className="text-slate-700" />
            <span>Wikipedia</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate(`http://www.dolox.com/Games.aspx?year=${year}`)}
            className={`px-3 py-1 rounded-t-md text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
              !isGooglePage && !isYouTubePage && !isWikiPage && !isNewTab
                ? 'bg-[#f2f6fb] border-[#8ea5c4] text-slate-900'
                : 'bg-[#d9e4f2] border-[#a5b9d3] text-slate-700 hover:bg-[#e7eef8]'
            }`}
          >
            <Globe size={11} className="text-sky-600" />
            <span>DOLOX ({year})</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chrome://newtab')}
            className={`px-2.5 py-1 rounded-t-md text-[11px] font-semibold border-t border-x ${
              isNewTab
                ? 'bg-[#f2f6fb] border-[#8ea5c4] text-slate-900'
                : 'bg-[#d9e4f2] border-[#a5b9d3] text-slate-600 hover:bg-[#e7eef8]'
            }`}
            title="New Tab"
          >
            +
          </button>
        </div>
      ) : null}

      {/* Navigation & Omnibox Bar */}
      <div
        className={`px-2 py-1.5 flex items-center gap-1.5 border-b ${
          isChrome ? 'bg-[#f2f6fb] border-[#b7c4d6]' : 'bg-gradient-to-b from-[#e5f0fc] to-[#d2e2f7] border-[#9fb7d6]'
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          className="w-6 h-6 rounded-full bg-white/80 hover:bg-white border border-slate-300 flex items-center justify-center disabled:opacity-40"
          title="Back"
        >
          <ArrowLeft size={12} />
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canGoForward}
          className="w-6 h-6 rounded-full bg-white/80 hover:bg-white border border-slate-300 flex items-center justify-center disabled:opacity-40"
          title="Forward"
        >
          <ArrowRight size={12} />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="w-6 h-6 rounded-full bg-white/80 hover:bg-white border border-slate-300 flex items-center justify-center"
          title="Refresh"
        >
          <RotateCw size={11} />
        </button>
        <button
          type="button"
          onClick={onHome}
          className="w-6 h-6 rounded-full bg-white/80 hover:bg-white border border-slate-300 flex items-center justify-center"
          title="Home"
        >
          <Home size={11} />
        </button>

        <form
          onSubmit={e => {
            e.preventDefault();
            onNavigate(urlInput);
          }}
          className="flex-1 flex items-center gap-1"
        >
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="Search Google or enter web address..."
            className="flex-1 bg-white border border-[#8ca5c5] rounded-full px-3 py-1 text-xs focus:outline-none focus:border-[#2563eb]"
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-[11px]"
          >
            Go
          </button>
        </form>

        {!isChrome && (
          <button
            type="button"
            onClick={() => onNavigate('about:tabs')}
            className="px-2 py-1 rounded bg-white/80 hover:bg-white border border-slate-300 text-[11px] font-semibold"
          >
            Speed Dial
          </button>
        )}
      </div>

      {/* Bookmarks / Favorites Strip */}
      <div className="px-2.5 py-1 bg-[#f8fafc] border-b border-slate-200 flex items-center gap-3 overflow-x-auto no-scrollbar text-[11px]">
        <button
          type="button"
          onClick={() => onNavigate('https://www.google.com/')}
          className="flex items-center gap-1 text-[#1859d8] font-semibold hover:underline whitespace-nowrap"
        >
          <Search size={11} />
          <span>Google</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://www.youtube.com/')}
          className="flex items-center gap-1 text-[#cc0000] font-semibold hover:underline whitespace-nowrap"
        >
          <Tv size={11} />
          <span>YouTube</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://en.wikipedia.org/wiki/Roblox')}
          className="flex items-center gap-1 text-slate-700 hover:text-[#1859d8] hover:underline whitespace-nowrap"
        >
          <BookOpen size={11} className="text-slate-600" />
          <span>Wikipedia</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://images.google.com/')}
          className="flex items-center gap-1 text-slate-700 hover:text-[#1859d8] hover:underline whitespace-nowrap"
        >
          <Star size={11} className="text-amber-500" />
          <span>Images</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(`http://www.dolox.com/Games.aspx?year=${year}`)}
          className="flex items-center gap-1 text-slate-700 hover:text-[#1859d8] hover:underline whitespace-nowrap"
        >
          <Globe size={11} className="text-sky-600" />
          <span>DOLOX ({year})</span>
        </button>
        <button
          type="button"
          onClick={() => onLaunchMapInPlayer('crossroads')}
          className="flex items-center gap-1 text-slate-700 hover:text-emerald-700 hover:underline whitespace-nowrap"
        >
          <Play size={11} className="text-emerald-600" />
          <span>Crossroads 3D</span>
        </button>
        {onOpenAuth && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-slate-700 hover:text-[#1859d8] hover:underline whitespace-nowrap ml-auto"
          >
            Sign Up / Account
          </button>
        )}
      </div>

      {/* Browser Viewport */}
      <div className="flex-1 overflow-y-auto bg-white">
        {isNewTab ? (
          <div className="p-6 max-w-2xl mx-auto space-y-5">
            <div className="text-center space-y-1">
              <div className="text-lg font-bold text-slate-800">
                {isChrome ? 'Google Chrome — Most Visited' : 'Internet Explorer — Your most popular sites'}
              </div>
              <p className="text-xs text-slate-500">Windows 7 ({year}) Live Internet</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { title: 'YouTube', sub: 'www.youtube.com', bg: '#fef2f2', fg: '#cc0000', onClick: () => onNavigate('https://www.youtube.com/') },
                { title: 'Google Search', sub: 'www.google.com', bg: '#eff6ff', fg: '#1859d8', onClick: () => onNavigate('https://www.google.com/') },
                { title: 'Wikipedia', sub: 'en.wikipedia.org', bg: '#f8fafc', fg: '#334155', onClick: () => onNavigate('https://en.wikipedia.org/wiki/Roblox') },
                { title: `DOLOX (${year})`, sub: 'www.dolox.com', bg: '#f0fdf4', fg: '#15803d', onClick: () => onNavigate(`http://www.dolox.com/Games.aspx?year=${year}`) },
                { title: 'Crossroads 3D', sub: 'Launch Brickbattle', bg: '#fefce8', fg: '#b45309', onClick: () => onLaunchMapInPlayer('crossroads') },
                { title: 'Personalize Win 7', sub: 'Aero Themes & Gadgets', bg: '#f5f3ff', fg: '#6d28d9', onClick: () => onOpenWin7App('display') }
              ].map(tile => (
                <button
                  key={tile.title}
                  type="button"
                  onClick={tile.onClick}
                  className="p-4 rounded-lg border border-slate-200 hover:border-sky-400 text-left transition shadow-xs"
                  style={{ backgroundColor: tile.bg }}
                >
                  <div className="font-bold text-sm" style={{ color: tile.fg }}>{tile.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{tile.sub}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <RetroInternetContent
            year={year}
            currentUrl={currentUrl}
            username={username}
            browserLabel={isChrome ? 'Google Chrome (Win7)' : 'Internet Explorer 9'}
            refreshNonce={refreshNonce}
            onNavigate={onNavigate}
            onLaunchMapInPlayer={onLaunchMapInPlayer}
            onOpenDesktopApp={onOpenWin7App}
            websiteContent={websiteContent}
          />
        )}
      </div>
    </div>
  );
};
