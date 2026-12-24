import React, { useState, useEffect, useRef } from 'react';
import { RobloxYear } from '../types/roblox';
import { WindowsProfileAvatar } from './WindowsProfileAvatar';
import { saveWindowsProfilePic } from '../utils/windowsProfilePicStorage';
import { WindowsChatApp } from './WindowsChatApp';
import {
  playBlockSnapSound,
  playToolEquipSound,
  playWin7StartupSound,
  playXpDingSound,
  playXpErrorSound
} from '../audio/retroSounds';
import {
  MinesweeperApp,
  MSPaintApp,
  CalculatorApp,
  CmdPromptApp,
  MediaPlayerApp,
  TaskManagerApp,
  ControlPanelApp,
  MyDocumentsApp,
  SavedPaintDrawing
} from './xp/XPClassicApps';
import {
  Win7GadgetsSidebar,
  StickyNotesApp,
  SnippingToolApp,
  Win7InternetBrowser
} from './win7/Win7Extras';
import { XPGoogleTargetApp } from './xp/XPGoogleSearch';
import { RetroStoreBrowser } from './xp/RetroStoreBrowser';
import {
  Monitor,
  Globe,
  Play,
  Wrench,
  FileText,
  Trash2,
  Folder,
  HardDrive,
  Volume2,
  VolumeX,
  Minus,
  Square,
  X,
  ArrowLeft,
  ArrowRight,
  LogOut,
  Image,
  RefreshCw,
  RotateCcw,
  Bomb,
  Palette,
  Calculator,
  Terminal,
  Music,
  Activity,
  Sliders,
  Power,
  Wifi,
  Layers,
  ChevronRight,
  Search,
  Lock,
  HelpCircle,
  StickyNote,
  Camera,
  Flag,
  LayoutGrid,
  ShoppingBag,
  Tv,
  MessageSquare
} from 'lucide-react';

export type Win7AppId =
  | 'player'
  | 'studio'
  | 'chrome'
  | 'ie'
  | 'store'
  | 'computer'
  | 'documents'
  | 'sticky'
  | 'snipping'
  | 'paint'
  | 'minesweeper'
  | 'calc'
  | 'cmd'
  | 'mediaplayer'
  | 'taskmgr'
  | 'control'
  | 'display'
  | 'notepad'
  | 'recycle'
  | 'chat';

export type Win7WallpaperId = 'harmony' | 'landscapes' | 'nature' | 'architecture';
export type Win7AeroThemeId = 'sky' | 'frost' | 'emerald' | 'twilight';

interface Win7WindowState {
  id: Win7AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  snapSide?: 'left' | 'right' | null;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

interface RecycleItem {
  id: string;
  name: string;
  detail: string;
}

interface Windows7DesktopProps {
  year: RobloxYear;
  onSelectYear: (year: RobloxYear) => void;
  active3DApp: 'player' | 'studio';
  onSwitch3DApp: (app: 'player' | 'studio') => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onExitWin7: () => void;
  playerContent: React.ReactNode;
  studioContent: React.ReactNode;
  websiteContent: React.ReactNode;
  externalOpenAppSignal?: { app: string; nonce: number } | null;
  externalCloseAppSignal?: { app: string; nonce: number } | null;
  username?: string;
  onOpenAuth?: () => void;
}

const WIN7_YEARS: RobloxYear[] = [2010, 2011, 2012, 2013, 2014, 2015];
const WIN7_NOTEPAD_KEY = 'roblox_win7_notepad_v1';
const WIN7_WALLPAPER_KEY = 'roblox_win7_wallpaper_v1';
const WIN7_AERO_KEY = 'roblox_win7_aero_v1';
const WIN7_GADGETS_KEY = 'roblox_win7_gadgets_v1';
const WIN7_PAINT_KEY = 'roblox_xp_paint_saved_v1';
const WIN7_PASSWORD_KEY = 'roblox_win7_password_v1';
const WIN7_PASSWORD_HINT_KEY = 'roblox_win7_password_hint_v1';

const WIN7_WALLPAPERS: { id: Win7WallpaperId; name: string; desc: string }[] = [
  { id: 'harmony', name: 'Windows 7 Harmony', desc: 'Iconic luminous azure glass & wave emblem' },
  { id: 'landscapes', name: 'Landscapes — Dusk', desc: 'Warm twilight canyon peaks & horizon' },
  { id: 'nature', name: 'Nature — Meadow', desc: 'Sunlit spring green hills & clear sky' },
  { id: 'architecture', name: 'Architecture — Glass', desc: 'Cool slate-cyan modern skyline' }
];

const AERO_THEMES: {
  id: Win7AeroThemeId;
  name: string;
  swatch: string;
  borderActive: string;
  borderInactive: string;
  titleActive: string;
  titleInactive: string;
  titleText: string;
  superbarBg: string;
  superbarBorder: string;
  startRightBg: string;
}[] = [
  {
    id: 'sky',
    name: 'Aero Sky Blue (Default)',
    swatch: '#3b9dff',
    borderActive: 'rgba(130, 198, 255, 0.85)',
    borderInactive: 'rgba(180, 210, 235, 0.65)',
    titleActive: 'linear-gradient(180deg, rgba(168,216,255,0.92) 0%, rgba(105,176,242,0.88) 45%, rgba(76,148,220,0.9) 100%)',
    titleInactive: 'linear-gradient(180deg, rgba(215,232,248,0.88) 0%, rgba(185,208,232,0.86) 100%)',
    titleText: '#0f172a',
    superbarBg: 'linear-gradient(180deg, rgba(66,118,178,0.86) 0%, rgba(22,58,104,0.94) 55%, rgba(12,35,68,0.98) 100%)',
    superbarBorder: 'rgba(165, 215, 255, 0.55)',
    startRightBg: 'linear-gradient(180deg, rgba(35,76,126,0.97) 0%, rgba(18,45,84,0.98) 100%)'
  },
  {
    id: 'frost',
    name: 'Aero Frost Silver',
    swatch: '#cbd5e1',
    borderActive: 'rgba(226, 232, 240, 0.9)',
    borderInactive: 'rgba(203, 213, 225, 0.65)',
    titleActive: 'linear-gradient(180deg, rgba(248,250,252,0.95) 0%, rgba(203,213,225,0.92) 55%, rgba(148,163,184,0.92) 100%)',
    titleInactive: 'linear-gradient(180deg, rgba(241,245,249,0.9) 0%, rgba(226,232,240,0.88) 100%)',
    titleText: '#0f172a',
    superbarBg: 'linear-gradient(180deg, rgba(100,116,139,0.88) 0%, rgba(51,65,85,0.95) 60%, rgba(30,41,59,0.98) 100%)',
    superbarBorder: 'rgba(226, 232, 240, 0.55)',
    startRightBg: 'linear-gradient(180deg, rgba(51,65,85,0.97) 0%, rgba(30,41,59,0.98) 100%)'
  },
  {
    id: 'emerald',
    name: 'Aero Emerald Teal',
    swatch: '#14b8a6',
    borderActive: 'rgba(94, 234, 212, 0.8)',
    borderInactive: 'rgba(153, 246, 228, 0.55)',
    titleActive: 'linear-gradient(180deg, rgba(153,246,228,0.9) 0%, rgba(45,212,191,0.85) 50%, rgba(15,118,110,0.9) 100%)',
    titleInactive: 'linear-gradient(180deg, rgba(204,251,241,0.88) 0%, rgba(153,246,228,0.84) 100%)',
    titleText: '#042f2e',
    superbarBg: 'linear-gradient(180deg, rgba(20,115,112,0.88) 0%, rgba(12,74,76,0.95) 60%, rgba(6,44,48,0.98) 100%)',
    superbarBorder: 'rgba(94, 234, 212, 0.5)',
    startRightBg: 'linear-gradient(180deg, rgba(17,94,89,0.97) 0%, rgba(10,58,56,0.98) 100%)'
  },
  {
    id: 'twilight',
    name: 'Aero Twilight Violet',
    swatch: '#8b5cf6',
    borderActive: 'rgba(196, 181, 253, 0.85)',
    borderInactive: 'rgba(221, 214, 254, 0.55)',
    titleActive: 'linear-gradient(180deg, rgba(221,214,254,0.92) 0%, rgba(167,139,250,0.88) 50%, rgba(109,40,217,0.9) 100%)',
    titleInactive: 'linear-gradient(180deg, rgba(237,233,254,0.9) 0%, rgba(221,214,254,0.86) 100%)',
    titleText: '#1e1b4b',
    superbarBg: 'linear-gradient(180deg, rgba(91,66,178,0.88) 0%, rgba(54,33,118,0.95) 60%, rgba(30,18,74,0.98) 100%)',
    superbarBorder: 'rgba(196, 181, 253, 0.5)',
    startRightBg: 'linear-gradient(180deg, rgba(67,43,138,0.97) 0%, rgba(36,22,82,0.98) 100%)'
  }
];

const INITIAL_RECYCLE: RecycleItem[] = [
  { id: 'ie6_old', name: 'Internet_Explorer_6_Shortcut.lnk', detail: '2 KB (Upgraded to IE9)' },
  { id: 'xp_bliss_copy', name: 'Bliss_2007_Backup.bmp', detail: '2.4 MB' },
  { id: 'tix_old', name: 'Tix_Promo_2011.txt', detail: '4 KB' }
];

export const Windows7Desktop: React.FC<Windows7DesktopProps> = ({
  year,
  onSelectYear,
  active3DApp,
  onSwitch3DApp,
  onLaunchMapInPlayer,
  onExitWin7,
  playerContent,
  studioContent,
  websiteContent,
  externalOpenAppSignal,
  externalCloseAppSignal,
  username = 'Player1',
  onOpenAuth
}) => {
  const desktopRef = useRef<HTMLDivElement>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const [shutMenuOpen, setShutMenuOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(28);
  const [nowDate, setNowDate] = useState(() => new Date());

  const [wallpaper, setWallpaper] = useState<Win7WallpaperId>(() => {
    try {
      const saved = localStorage.getItem(WIN7_WALLPAPER_KEY) as Win7WallpaperId | null;
      return saved && ['harmony', 'landscapes', 'nature', 'architecture'].includes(saved) ? saved : 'harmony';
    } catch {
      return 'harmony';
    }
  });
  const [aeroTheme, setAeroTheme] = useState<Win7AeroThemeId>(() => {
    try {
      const saved = localStorage.getItem(WIN7_AERO_KEY) as Win7AeroThemeId | null;
      return saved && ['sky', 'frost', 'emerald', 'twilight'].includes(saved) ? saved : 'sky';
    } catch {
      return 'sky';
    }
  });
  const [showGadgets, setShowGadgets] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(WIN7_GADGETS_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [win7Toast, setWin7Toast] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [trayPopover, setTrayPopover] = useState<'none' | 'volume' | 'clock' | 'network' | 'action'>('none');
  const [volumeLevel, setVolumeLevel] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [recycleItems, setRecycleItems] = useState<RecycleItem[]>(INITIAL_RECYCLE);
  const [savedDrawings, setSavedDrawings] = useState<SavedPaintDrawing[]>(() => {
    try {
      const raw = localStorage.getItem(WIN7_PAINT_KEY);
      return raw ? (JSON.parse(raw) as SavedPaintDrawing[]) : [];
    } catch {
      return [];
    }
  });

  // Windows 7 Password & Lock Screen
  const [win7Password, setWin7Password] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(WIN7_PASSWORD_KEY);
      return saved === null ? '1234' : saved;
    } catch {
      return '1234';
    }
  });
  const [win7PasswordHint, setWin7PasswordHint] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(WIN7_PASSWORD_HINT_KEY);
      return saved === null ? 'Default password is 1234 (change in Control Panel)' : saved;
    } catch {
      return 'Default password is 1234 (change in Control Panel)';
    }
  });
  const [powerState, setPowerState] = useState<'desktop' | 'welcome' | 'shutdown'>(() => {
    try {
      const saved = localStorage.getItem(WIN7_PASSWORD_KEY);
      const active = saved === null ? '1234' : saved;
      return active ? 'welcome' : 'desktop';
    } catch {
      return 'welcome';
    }
  });
  const [loginPassInput, setLoginPassInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showPassHint, setShowPassHint] = useState(false);

  // Separate histories for Chrome (Google default) and IE9 (DOLOX default)
  const defaultDoloxUrl = `http://www.dolox.com/Games.aspx?year=${year}`;
  const [ieHistory, setIeHistory] = useState<string[]>([defaultDoloxUrl]);
  const [ieIdx, setIeIdx] = useState(0);
  const [chromeHistory, setChromeHistory] = useState<string[]>(['https://www.google.com/']);
  const [chromeIdx, setChromeIdx] = useState(0);
  const [browserRefreshNonce, setBrowserRefreshNonce] = useState(0);

  const [computerView, setComputerView] = useState<'computer' | 'dolox'>('computer');
  const [notepadText, setNotepadText] = useState(() => {
    try {
      const saved = localStorage.getItem(WIN7_NOTEPAD_KEY);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return (
      `Windows 7 Ultimate SP1 (2010-2015 Edition)\n` +
      `==========================================\n` +
      `Active DOLOX Era: ${year}\n\n` +
      `- Google Chrome & Google Search: Instant search for DOLOX maps, hair, catalog & apps.\n` +
      `- Internet Explorer 9: Browse DOLOX ${year} Portal, Catalog & Speed Dial.\n` +
      `- Desktop Gadgets: Analog Clock, Calendar, CPU/RAM Meter & Weather.\n` +
      `- Sticky Notes & Snipping Tool: Classic Windows 7 productivity accessories.\n` +
      `- Aero Snap: Snap any window Left, Right, or Maximize.\n`
    );
  });

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;

  const [windows, setWindows] = useState<Record<Win7AppId, Win7WindowState>>(() => ({
    player: {
      id: 'player',
      title: `DOLOX Player (${year})`,
      isOpen: true,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 8 : 138,
      y: isNarrow ? 110 : 18,
      w: isNarrow ? 344 : 760,
      h: isNarrow ? 340 : 495,
      z: 24
    },
    studio: {
      id: 'studio',
      title: `DOLOX Studio (${year})`,
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 152,
      y: isNarrow ? 14 : 26,
      w: isNarrow ? 350 : 815,
      h: isNarrow ? 420 : 510,
      z: 20
    },
    chrome: {
      id: 'chrome',
      title: 'Google - Google Chrome',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 146,
      y: isNarrow ? 16 : 32,
      w: isNarrow ? 350 : 810,
      h: isNarrow ? 420 : 500,
      z: 21
    },
    ie: {
      id: 'ie',
      title: `DOLOX (${year}) - Windows Internet Explorer`,
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 172,
      y: isNarrow ? 18 : 44,
      w: isNarrow ? 350 : 810,
      h: isNarrow ? 420 : 500,
      z: 19
    },
    store: {
      id: 'store',
      title: 'Windows 7 Store (3,000 Apps)',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 134,
      y: isNarrow ? 18 : 28,
      w: isNarrow ? 350 : 800,
      h: isNarrow ? 430 : 515,
      z: 21
    },
    computer: {
      id: 'computer',
      title: 'Computer',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 12 : 186,
      y: isNarrow ? 34 : 58,
      w: isNarrow ? 340 : 590,
      h: isNarrow ? 340 : 410,
      z: 18
    },
    documents: {
      id: 'documents',
      title: 'Libraries',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 206,
      y: isNarrow ? 40 : 68,
      w: isNarrow ? 336 : 560,
      h: isNarrow ? 340 : 395,
      z: 17
    },
    sticky: {
      id: 'sticky',
      title: 'Sticky Notes',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 18 : 650,
      y: isNarrow ? 48 : 34,
      w: 280,
      h: 330,
      z: 22
    },
    snipping: {
      id: 'snipping',
      title: 'Snipping Tool',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 12 : 240,
      y: isNarrow ? 42 : 70,
      w: 410,
      h: 315,
      z: 21
    },
    paint: {
      id: 'paint',
      title: 'Untitled - Paint',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 8 : 168,
      y: isNarrow ? 24 : 38,
      w: isNarrow ? 348 : 650,
      h: isNarrow ? 390 : 470,
      z: 19
    },
    minesweeper: {
      id: 'minesweeper',
      title: 'Minesweeper',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 18 : 295,
      y: isNarrow ? 44 : 72,
      w: isNarrow ? 320 : 332,
      h: isNarrow ? 380 : 396,
      z: 20
    },
    calc: {
      id: 'calc',
      title: 'Calculator',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 24 : 325,
      y: isNarrow ? 54 : 88,
      w: 296,
      h: 328,
      z: 20
    },
    cmd: {
      id: 'cmd',
      title: 'Command Prompt',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 10 : 218,
      y: isNarrow ? 46 : 84,
      w: isNarrow ? 344 : 560,
      h: isNarrow ? 300 : 350,
      z: 19
    },
    mediaplayer: {
      id: 'mediaplayer',
      title: 'Windows Media Player',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 258,
      y: isNarrow ? 42 : 64,
      w: isNarrow ? 336 : 430,
      h: isNarrow ? 370 : 410,
      z: 19
    },
    taskmgr: {
      id: 'taskmgr',
      title: 'Windows Task Manager',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 268,
      y: isNarrow ? 48 : 74,
      w: isNarrow ? 336 : 450,
      h: isNarrow ? 350 : 390,
      z: 21
    },
    control: {
      id: 'control',
      title: 'Control Panel',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 12 : 208,
      y: isNarrow ? 38 : 64,
      w: isNarrow ? 340 : 550,
      h: isNarrow ? 360 : 420,
      z: 19
    },
    display: {
      id: 'display',
      title: 'Personalization',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 235,
      y: isNarrow ? 34 : 56,
      w: isNarrow ? 338 : 500,
      h: isNarrow ? 400 : 475,
      z: 21
    },
    notepad: {
      id: 'notepad',
      title: 'Windows7_Readme.txt - Notepad',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 18 : 225,
      y: isNarrow ? 48 : 88,
      w: isNarrow ? 328 : 490,
      h: isNarrow ? 310 : 350,
      z: 16
    },
    chat: {
      id: 'chat',
      title: 'Windows Live Chat',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 10 : 210,
      y: isNarrow ? 38 : 66,
      w: isNarrow ? 344 : 560,
      h: isNarrow ? 380 : 420,
      z: 19
    },
    recycle: {
      id: 'recycle',
      title: 'Recycle Bin',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 20 : 250,
      y: isNarrow ? 60 : 112,
      w: isNarrow ? 324 : 450,
      h: isNarrow ? 290 : 310,
      z: 15
    }
  }));

  const activeAero = AERO_THEMES.find(t => t.id === aeroTheme) || AERO_THEMES[0];

  const showToast = (msg: string) => {
    setWin7Toast(msg);
    window.setTimeout(() => {
      setWin7Toast(prev => (prev === msg ? null : prev));
    }, 2400);
  };

  useEffect(() => {
    const id = window.setInterval(() => setNowDate(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const nextUrl = `http://www.dolox.com/Games.aspx?year=${year}`;
    setIeHistory([nextUrl]);
    setIeIdx(0);
    setWindows(prev => ({
      ...prev,
      player: { ...prev.player, title: `DOLOX Player (${year})` },
      studio: { ...prev.studio, title: `DOLOX Studio (${year})` },
      ie: { ...prev.ie, title: `DOLOX (${year}) - Windows Internet Explorer` }
    }));
  }, [year]);

  // Dragging & Resizing
  const dragRef = useRef<{
    id: Win7AppId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeRef = useRef<{
    id: Win7AppId;
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (drag) {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        const maxX = Math.max(40, (desktopRef.current?.clientWidth || 1000) - 160);
        const maxY = Math.max(40, (desktopRef.current?.clientHeight || 600) - 80);
        setWindows(prev => ({
          ...prev,
          [drag.id]: {
            ...prev[drag.id],
            snapSide: null,
            x: Math.max(0, Math.min(maxX, drag.origX + dx)),
            y: Math.max(0, Math.min(maxY, drag.origY + dy))
          }
        }));
      }

      const res = resizeRef.current;
      if (res) {
        const dw = e.clientX - res.startX;
        const dh = e.clientY - res.startY;
        const maxW = Math.max(320, (desktopRef.current?.clientWidth || 1100) - 24);
        const maxH = Math.max(240, (desktopRef.current?.clientHeight || 700) - 56);
        setWindows(prev => ({
          ...prev,
          [res.id]: {
            ...prev[res.id],
            snapSide: null,
            w: Math.max(270, Math.min(maxW, res.origW + dw)),
            h: Math.max(220, Math.min(maxH, res.origH + dh))
          }
        }));
      }
    };

    const handleUp = () => {
      dragRef.current = null;
      resizeRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, []);

  const focusAndOpenApp = (id: Win7AppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setStartOpen(false);
    setShowAllPrograms(false);
    setShutMenuOpen(false);
    setContextMenu(null);
    setTrayPopover('none');
    if (id === 'player' || id === 'studio') {
      onSwitch3DApp(id);
    }
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMinimized: false,
        z: nextZ
      }
    }));
  };

  useEffect(() => {
    if (!externalOpenAppSignal) return;
    if (externalOpenAppSignal.app in windows) {
      focusAndOpenApp(externalOpenAppSignal.app as Win7AppId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOpenAppSignal]);

  useEffect(() => {
    if (!externalCloseAppSignal) return;
    if (externalCloseAppSignal.app in windows) {
      closeApp(externalCloseAppSignal.app as Win7AppId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalCloseAppSignal]);

  const minimizeApp = (id: Win7AppId) => {
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true }
    }));
  };

  const minimizeAllApps = () => {
    setWindows(prev => {
      const next = { ...prev };
      (Object.keys(next) as Win7AppId[]).forEach(k => {
        if (next[k].isOpen) {
          next[k] = { ...next[k], isMinimized: true };
        }
      });
      return next;
    });
    setStartOpen(false);
    setContextMenu(null);
    showToast('Aero Peek: Show Desktop');
  };

  const toggleMaximizeApp = (id: Win7AppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMaximized: !prev[id].isMaximized,
        snapSide: null,
        z: nextZ
      }
    }));
  };

  const snapWindow = (id: Win7AppId, side: 'left' | 'right') => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isMaximized: false,
        snapSide: prev[id].snapSide === side ? null : side,
        z: nextZ
      }
    }));
    playBlockSnapSound();
  };

  const closeApp = (id: Win7AppId) => {
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false }
    }));
  };

  const cascadeOpenWindows = () => {
    let offset = 0;
    let zCursor = topZ;
    setWindows(prev => {
      const next = { ...prev };
      (Object.keys(next) as Win7AppId[]).forEach(k => {
        if (next[k].isOpen && !next[k].isMinimized) {
          zCursor += 1;
          next[k] = {
            ...next[k],
            isMaximized: false,
            snapSide: null,
            x: 130 + offset * 24,
            y: 20 + offset * 22,
            z: zCursor
          };
          offset += 1;
        }
      });
      return next;
    });
    setTopZ(zCursor + 1);
    setContextMenu(null);
    playBlockSnapSound();
    showToast('Cascaded open windows');
  };

  const toggleTaskbarApp = (id: Win7AppId) => {
    const win = windows[id];
    if (!win.isOpen) {
      focusAndOpenApp(id);
      return;
    }
    const isTopmost =
      !win.isMinimized &&
      Object.values(windows).every(w => !w.isOpen || w.isMinimized || w.z <= win.z);
    if (isTopmost) {
      minimizeApp(id);
    } else {
      focusAndOpenApp(id);
    }
  };

  const normalizeBrowserUrl = (rawUrl: string): string => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return 'https://www.google.com/';
    if (trimmed === 'about:tabs' || trimmed === 'chrome://newtab') return trimmed;
    if (/^google(\.com)?$/i.test(trimmed)) return 'https://www.google.com/';
    if (/^(youtube|yt)(\.com)?$/i.test(trimmed)) return 'https://www.youtube.com/';
    if (/^(wikipedia|wiki)(\.org)?$/i.test(trimmed)) return 'https://en.wikipedia.org/wiki/Roblox';
    if (/^(docs|google docs)$/i.test(trimmed)) return 'https://docs.google.com/';
    if (/^gmail$/i.test(trimmed)) return 'https://mail.google.com/';
    if (/^(drive|google drive)$/i.test(trimmed)) return 'https://drive.google.com/';
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.includes('.')) {
      return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
    }
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const navigateBrowser = (browser: 'ie' | 'chrome', rawUrl: string) => {
    const normalized = normalizeBrowserUrl(rawUrl);
    if (browser === 'chrome') {
      const next = [...chromeHistory.slice(0, chromeIdx + 1), normalized];
      setChromeHistory(next);
      setChromeIdx(next.length - 1);
    } else {
      const next = [...ieHistory.slice(0, ieIdx + 1), normalized];
      setIeHistory(next);
      setIeIdx(next.length - 1);
    }
    playBlockSnapSound();
  };

  const openGoogleChrome = (query?: string) => {
    const url = query
      ? `https://www.google.com/search?q=${encodeURIComponent(query)}`
      : 'https://www.google.com/';
    navigateBrowser('chrome', url);
    focusAndOpenApp('chrome');
  };

  const openYoutubeChrome = (query?: string) => {
    const url = query
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
      : 'https://www.youtube.com/';
    navigateBrowser('chrome', url);
    focusAndOpenApp('chrome');
  };

  const handleSaveWin7Password = (nextPass: string, nextHint: string) => {
    setWin7Password(nextPass);
    setWin7PasswordHint(nextHint);
    try {
      localStorage.setItem(WIN7_PASSWORD_KEY, nextPass);
      localStorage.setItem(WIN7_PASSWORD_HINT_KEY, nextHint);
    } catch {
      // ignore
    }
    showToast(nextPass ? 'Windows 7 password updated' : 'Windows 7 password removed');
  };

  const lockWin7Screen = () => {
    setStartOpen(false);
    setShutMenuOpen(false);
    setLoginPassInput('');
    setLoginError(null);
    setShowPassHint(false);
    setPowerState('welcome');
  };

  const handleSavePicture = (drawing: SavedPaintDrawing) => {
    setSavedDrawings(prev => {
      const next = [drawing, ...prev].slice(0, 12);
      try {
        localStorage.setItem(WIN7_PAINT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    showToast(`Saved ${drawing.name} to Pictures`);
  };

  const launchAlias = (rawCmd: string): boolean => {
    const cmd = rawCmd.trim().toLowerCase();
    const map: Record<string, Win7AppId> = {
      dolox: 'player',
      roblox: 'player',
      player: 'player',
      studio: 'studio',
      chrome: 'chrome',
      google: 'chrome',
      ie: 'ie',
      iexplore: 'ie',
      sticky: 'sticky',
      stikynot: 'sticky',
      snip: 'snipping',
      snippingtool: 'snipping',
      paint: 'paint',
      mspaint: 'paint',
      minesweeper: 'minesweeper',
      winmine: 'minesweeper',
      calc: 'calc',
      calculator: 'calc',
      cmd: 'cmd',
      wmplayer: 'mediaplayer',
      mediaplayer: 'mediaplayer',
      taskmgr: 'taskmgr',
      control: 'control',
      personalize: 'display',
      display: 'display',
      computer: 'computer',
      explorer: 'documents',
      documents: 'documents',
      notepad: 'notepad',
      recycle: 'recycle',
      store: 'store',
      win7store: 'store',
      shop: 'store',
      apps: 'store'
    };
    if (cmd === 'google' || cmd === 'chrome') {
      openGoogleChrome();
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    if (cmd === 'youtube' || cmd === 'yt' || cmd === 'youtube.com') {
      openYoutubeChrome();
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    if (cmd === 'wikipedia' || cmd === 'wiki' || cmd === 'wikipedia.org') {
      navigateBrowser('chrome', 'https://en.wikipedia.org/wiki/Roblox');
      focusAndOpenApp('chrome');
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    const target = map[cmd];
    if (target) {
      focusAndOpenApp(target);
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    return false;
  };

  const openWindowsList = (Object.values(windows) as Win7WindowState[]).filter(w => w.isOpen);
  const highestVisibleZ = Math.max(
    0,
    ...openWindowsList.filter(w => !w.isMinimized).map(w => w.z)
  );

  const shortcuts: { key?: string; id: Win7AppId; label: string; icon: React.ReactNode; bg: string; onOpen?: () => void }[] = [
    {
      id: 'player',
      label: `DOLOX (${year})`,
      icon: <Play size={19} className="text-white fill-white" />,
      bg: 'bg-gradient-to-br from-[#e61c24] to-[#9b0d14]'
    },
    {
      id: 'studio',
      label: 'DOLOX Studio',
      icon: <Wrench size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#0284c7] to-[#1e3a8a]'
    },
    {
      id: 'chrome',
      label: 'Google Chrome',
      icon: (
        <span
          className="font-black text-lg leading-none"
          style={{ fontFamily: 'Georgia, Times, serif', color: '#1859d8' }}
        >
          G
        </span>
      ),
      bg: 'bg-white'
    },
    {
      key: 'youtube',
      id: 'chrome',
      label: 'YouTube',
      icon: <Tv size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#ef4444] to-[#991b1b]',
      onOpen: () => openYoutubeChrome()
    },
    {
      id: 'ie',
      label: 'Internet Explorer',
      icon: <Globe size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#38bdf8] to-[#0369a1]'
    },
    {
      id: 'store',
      label: 'Win7 Store (3,000)',
      icon: <ShoppingBag size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#2563eb] to-[#10b981]'
    },
    {
      id: 'chat',
      label: 'Live Chat',
      icon: <MessageSquare size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#38bdf8] to-[#1d4ed8]'
    },
    {
      id: 'computer',
      label: 'Computer',
      icon: <Monitor size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#64748b] to-[#1e293b]'
    },
    {
      id: 'documents',
      label: 'Libraries',
      icon: <Folder size={19} className="text-amber-100" />,
      bg: 'bg-gradient-to-br from-[#fbbf24] to-[#b45309]'
    },
    {
      id: 'sticky',
      label: 'Sticky Notes',
      icon: <StickyNote size={19} className="text-amber-950" />,
      bg: 'bg-gradient-to-br from-[#fef08a] to-[#eab308]'
    },
    {
      id: 'snipping',
      label: 'Snipping Tool',
      icon: <Camera size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#f43f5e] to-[#9f1239]'
    },
    {
      id: 'paint',
      label: 'Paint',
      icon: <Palette size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#ec4899] to-[#9d174d]'
    },
    {
      id: 'minesweeper',
      label: 'Minesweeper',
      icon: <Bomb size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#ef4444] to-[#7f1d1d]'
    },
    {
      id: 'calc',
      label: 'Calculator',
      icon: <Calculator size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#0ea5e9] to-[#0369a1]'
    },
    {
      id: 'cmd',
      label: 'Command Prompt',
      icon: <Terminal size={19} className="text-emerald-300" />,
      bg: 'bg-gradient-to-br from-[#1e293b] to-[#020617]'
    },
    {
      id: 'control',
      label: 'Control Panel',
      icon: <Sliders size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#6366f1] to-[#3730a3]'
    },
    {
      id: 'display',
      label: 'Personalize',
      icon: <Image size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#10b981] to-[#047857]'
    },
    {
      id: 'recycle',
      label: 'Recycle Bin',
      icon: <Trash2 size={19} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8]'
    }
  ];

  const renderWin7Wallpaper = () => {
    if (wallpaper === 'landscapes') {
      return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="w7LandSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="55%" stopColor="#9d174d" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#w7LandSky)" />
          <circle cx="1050" cy="420" r="95" fill="#fde68a" opacity="0.7" />
          <path d="M0,620 L340,480 L720,590 L1080,450 L1440,560 L1440,900 L0,900 Z" fill="#431407" opacity="0.85" />
          <path d="M0,710 L420,580 L890,680 L1440,590 L1440,900 L0,900 Z" fill="#1c0a04" />
        </svg>
      );
    }
    if (wallpaper === 'nature') {
      return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="w7NatSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="1440" height="620" fill="url(#w7NatSky)" />
          <path d="M0,560 Q480,430 960,550 T1440,510 L1440,900 L0,900 Z" fill="#15803d" />
          <path d="M0,660 Q520,530 1020,640 T1440,610 L1440,900 L0,900 Z" fill="#166534" />
        </svg>
      );
    }
    if (wallpaper === 'architecture') {
      return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="w7ArchSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="60%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#w7ArchSky)" />
          <polygon points="0,900 320,240 620,900" fill="#1e293b" opacity="0.65" />
          <polygon points="480,900 840,180 1160,900" fill="#0f172a" opacity="0.7" />
          <polygon points="940,900 1260,310 1440,720 1440,900" fill="#334155" opacity="0.5" />
        </svg>
      );
    }

    // Default: Windows 7 Harmony Wallpaper
    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <radialGradient id="w7HarmonyBg" cx="52%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="38%" stopColor="#0284c7" />
            <stop offset="75%" stopColor="#0f3d7a" />
            <stop offset="100%" stopColor="#071d42" />
          </radialGradient>
          <linearGradient id="w7Ribbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#w7HarmonyBg)" />
        <path d="M-80,680 C340,340 820,560 1520,160 L1520,340 C860,690 360,490 -80,820 Z" fill="url(#w7Ribbon)" />
        <path d="M120,900 C560,460 980,540 1520,280 L1520,420 C980,680 540,620 260,900 Z" fill="url(#w7Ribbon)" />
        <g transform="translate(682,395) scale(1.15)" opacity="0.22">
          <path d="M0,8 C16,2 30,5 42,11 L35,38 C23,32 10,30 -5,36 Z" fill="#f97316" />
          <path d="M47,13 C59,19 72,21 86,15 L79,42 C65,48 52,46 40,40 Z" fill="#84cc16" />
          <path d="M-7,41 C8,35 21,37 33,43 L26,70 C14,64 1,62 -14,68 Z" fill="#38bdf8" />
          <path d="M38,45 C50,51 63,53 77,47 L70,74 C56,80 43,78 31,72 Z" fill="#facc15" />
        </g>
      </svg>
    );
  };

  const renderWindowBody = (id: Win7AppId) => {
    if (id === 'player') {
      if (active3DApp !== 'player') {
        return (
          <div
            onClick={() => focusAndOpenApp('player')}
            className="w-full h-full bg-[#0f172a] text-white flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <div className="text-base font-bold mb-2">DOLOX Player Paused</div>
            <p className="text-xs text-slate-300 max-w-sm mb-4">
              DOLOX Studio currently holds the 3D viewport. Click below to switch back to DOLOX Player ({year}).
            </p>
            <button className="px-4 py-2 bg-[#0284c7] hover:bg-[#0ea5e9] rounded text-xs font-bold shadow">
              Resume DOLOX Player
            </button>
          </div>
        );
      }
      return <div className="relative w-full h-full overflow-hidden bg-[#121418]">{playerContent}</div>;
    }

    if (id === 'studio') {
      if (active3DApp !== 'studio') {
        return (
          <div
            onClick={() => focusAndOpenApp('studio')}
            className="w-full h-full bg-[#f1f5f9] text-slate-900 flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <div className="text-base font-bold mb-2">DOLOX Studio Paused</div>
            <p className="text-xs text-slate-600 max-w-sm mb-4">
              Click below to activate DOLOX Studio ({year}) inside this Windows 7 window.
            </p>
            <button className="px-4 py-2 bg-[#0284c7] hover:bg-[#0ea5e9] text-white rounded text-xs font-bold shadow">
              Resume DOLOX Studio
            </button>
          </div>
        );
      }
      return <div className="relative w-full h-full overflow-hidden">{studioContent}</div>;
    }

    if (id === 'chrome' || id === 'ie') {
      const isChrome = id === 'chrome';
      const hist = isChrome ? chromeHistory : ieHistory;
      const idx = isChrome ? chromeIdx : ieIdx;
      return (
        <Win7InternetBrowser
          mode={isChrome ? 'chrome' : 'ie9'}
          year={year}
          username={username}
          currentUrl={hist[idx] || (isChrome ? 'https://www.google.com/' : defaultDoloxUrl)}
          refreshNonce={browserRefreshNonce}
          canGoBack={idx > 0}
          canGoForward={idx < hist.length - 1}
          onNavigate={url => navigateBrowser(isChrome ? 'chrome' : 'ie', url)}
          onBack={() => {
            if (idx > 0) {
              if (isChrome) setChromeIdx(idx - 1);
              else setIeIdx(idx - 1);
            }
          }}
          onForward={() => {
            if (idx < hist.length - 1) {
              if (isChrome) setChromeIdx(idx + 1);
              else setIeIdx(idx + 1);
            }
          }}
          onRefresh={() => {
            setBrowserRefreshNonce(n => n + 1);
            playBlockSnapSound();
            showToast('Page refreshed');
          }}
          onHome={() =>
            navigateBrowser(isChrome ? 'chrome' : 'ie', isChrome ? 'https://www.google.com/' : defaultDoloxUrl)
          }
          onOpenAuth={onOpenAuth}
          onLaunchMapInPlayer={mapId => {
            onLaunchMapInPlayer(mapId);
            focusAndOpenApp('player');
          }}
          onOpenWin7App={(target: XPGoogleTargetApp) => focusAndOpenApp(target)}
          websiteContent={websiteContent}
        />
      );
    }

    if (id === 'store') {
      return (
        <RetroStoreBrowser
          osMode="win7"
          year={year}
          onLaunchDesktopApp={appId => {
            if (appId in windows) {
              focusAndOpenApp(appId as Win7AppId);
            }
          }}
          onLaunchMapInPlayer={mapId => {
            onLaunchMapInPlayer(mapId);
            focusAndOpenApp('player');
          }}
          onOpenGoogle={q => openGoogleChrome(q)}
          onToast={showToast}
        />
      );
    }

    if (id === 'sticky') return <StickyNotesApp />;
    if (id === 'snipping') return <SnippingToolApp year={year} onSaveSnip={handleSavePicture} />;
    if (id === 'minesweeper') return <MinesweeperApp />;
    if (id === 'paint') return <MSPaintApp onSavePicture={handleSavePicture} />;
    if (id === 'calc') return <CalculatorApp />;
    if (id === 'mediaplayer') return <MediaPlayerApp volume={volumeLevel} isMuted={isMuted} />;

    if (id === 'cmd') {
      return (
        <CmdPromptApp
          year={year}
          username={username}
          onLaunchApp={alias => {
            if (!launchAlias(alias)) showToast(`Unknown program: ${alias}`);
          }}
          onCloseSelf={() => closeApp('cmd')}
        />
      );
    }

    if (id === 'taskmgr') {
      return (
        <TaskManagerApp
          openWindows={openWindowsList.map(w => ({
            id: w.id,
            title: w.title,
            isMinimized: w.isMinimized
          }))}
          onSwitchTo={t => focusAndOpenApp(t as Win7AppId)}
          onEndTask={t => closeApp(t as Win7AppId)}
        />
      );
    }

    if (id === 'control') {
      return (
        <ControlPanelApp
          year={year}
          username={username}
          xpPassword={win7Password}
          xpPasswordHint={win7PasswordHint}
          onSaveXpPassword={handleSaveWin7Password}
          onLockComputer={lockWin7Screen}
          onOpenGoogle={() => openGoogleChrome()}
          onOpenDisplay={() => focusAndOpenApp('display')}
          onOpenAuth={onOpenAuth}
          onOpenMedia={() => focusAndOpenApp('mediaplayer')}
          onOpenTaskMgr={() => focusAndOpenApp('taskmgr')}
          onOpenComputer={() => focusAndOpenApp('computer')}
        />
      );
    }

    if (id === 'documents') {
      return (
        <MyDocumentsApp
          savedDrawings={savedDrawings}
          onOpenNotepad={() => focusAndOpenApp('notepad')}
          onOpenPaint={() => focusAndOpenApp('paint')}
          onOpenMedia={() => focusAndOpenApp('mediaplayer')}
        />
      );
    }

    if (id === 'computer') {
      return (
        <div className="w-full h-full flex flex-col bg-white text-slate-900 text-xs">
          <div className="px-3 py-1.5 bg-[#f1f5f9] border-b border-slate-300 flex items-center gap-2 text-[11px]">
            <button
              onClick={() => setComputerView('computer')}
              className="hover:underline font-semibold text-sky-700"
            >
              Computer
            </button>
            <ChevronRight size={12} className="text-slate-400" />
            <span className="font-semibold">
              {computerView === 'dolox' ? `Local Disk (C:) > Program Files > DOLOX ${year}` : 'Drives & Libraries'}
            </span>
          </div>

          <div className="flex-1 flex min-h-0">
            <div className="hidden sm:flex flex-col w-40 bg-[#f8fafc] border-r border-slate-200 p-2.5 gap-1">
              <div className="text-[10px] font-bold uppercase text-slate-400 px-1 mb-0.5">Libraries</div>
              <button
                onClick={() => focusAndOpenApp('documents')}
                className="text-left px-2 py-1 rounded hover:bg-sky-50 flex items-center gap-1.5"
              >
                <Folder size={13} className="text-amber-500" />
                <span>Documents &amp; Pictures</span>
              </button>
              <button
                onClick={() => openGoogleChrome()}
                className="text-left px-2 py-1 rounded hover:bg-sky-50 flex items-center gap-1.5"
              >
                <Search size={13} className="text-blue-600" />
                <span>Google Chrome</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('control')}
                className="text-left px-2 py-1 rounded hover:bg-sky-50 flex items-center gap-1.5"
              >
                <Sliders size={13} className="text-indigo-600" />
                <span>Control Panel</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('display')}
                className="text-left px-2 py-1 rounded hover:bg-sky-50 flex items-center gap-1.5"
              >
                <Image size={13} className="text-emerald-600" />
                <span>Personalization</span>
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              {computerView === 'computer' ? (
                <div className="space-y-4">
                  <div className="font-bold text-slate-700 border-b border-slate-200 pb-1">
                    Hard Disk Drives (1)
                  </div>
                  <button
                    onClick={() => setComputerView('dolox')}
                    className="w-full max-w-xs p-2.5 rounded border border-slate-200 hover:border-sky-400 hover:bg-sky-50 flex items-center gap-3 text-left"
                  >
                    <HardDrive size={28} className="text-slate-600 shrink-0" />
                    <div className="flex-1">
                      <div className="font-bold">Local Disk (C:)</div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden mt-1">
                        <div className="h-full bg-sky-500 w-2/5" />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">148 GB free of 250 GB</div>
                    </div>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => focusAndOpenApp('player')}
                    className="p-2.5 rounded border border-slate-200 hover:bg-sky-50 flex items-center gap-2 text-left"
                  >
                    <Play size={18} className="text-red-600" />
                    <div>
                      <div className="font-bold">DoloxPlayerBeta.exe</div>
                      <div className="text-[10px] text-slate-500">Launch {year}</div>
                    </div>
                  </button>
                  <button
                    onClick={() => focusAndOpenApp('studio')}
                    className="p-2.5 rounded border border-slate-200 hover:bg-sky-50 flex items-center gap-2 text-left"
                  >
                    <Wrench size={18} className="text-blue-600" />
                    <div>
                      <div className="font-bold">DoloxStudio.exe</div>
                      <div className="text-[10px] text-slate-500">2010–2015 IDE</div>
                    </div>
                  </button>
                  <button
                    onClick={() => openGoogleChrome()}
                    className="p-2.5 rounded border border-slate-200 hover:bg-sky-50 flex items-center gap-2 text-left"
                  >
                    <Search size={18} className="text-blue-600" />
                    <div>
                      <div className="font-bold">chrome.exe</div>
                      <div className="text-[10px] text-slate-500">Google Browser</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (id === 'display') {
      return (
        <div className="w-full h-full bg-white text-slate-900 p-4 overflow-y-auto text-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div>
              <div className="font-bold text-sm text-slate-800">Personalization</div>
              <div className="text-[11px] text-slate-500">Change Windows 7 background, Aero Glass color, and gadgets</div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !showGadgets;
                setShowGadgets(next);
                try {
                  localStorage.setItem(WIN7_GADGETS_KEY, String(next));
                } catch {
                  // ignore
                }
                playToolEquipSound();
              }}
              className={`px-3 py-1 rounded border text-[11px] font-bold ${
                showGadgets
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              Gadgets: {showGadgets ? 'On' : 'Off'}
            </button>
          </div>

          <div>
            <div className="font-bold text-slate-700 mb-2">Desktop Wallpaper</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WIN7_WALLPAPERS.map(wp => (
                <button
                  key={wp.id}
                  onClick={() => {
                    setWallpaper(wp.id);
                    try {
                      localStorage.setItem(WIN7_WALLPAPER_KEY, wp.id);
                    } catch {
                      // ignore
                    }
                    playBlockSnapSound();
                    showToast(`Wallpaper: ${wp.name}`);
                  }}
                  className={`p-2.5 rounded border text-left transition ${
                    wallpaper === wp.id
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-400/30'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-slate-900">{wp.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{wp.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-bold text-slate-700 mb-2">Window Color &amp; Aero Glass</div>
            <div className="grid grid-cols-2 gap-2">
              {AERO_THEMES.map(t => (
                <button
                  key={t.id}
                  onClick={() => {
                    setAeroTheme(t.id);
                    try {
                      localStorage.setItem(WIN7_AERO_KEY, t.id);
                    } catch {
                      // ignore
                    }
                    playToolEquipSound();
                    showToast(`Aero Color: ${t.name}`);
                  }}
                  className={`p-2 rounded border flex items-center gap-2 text-left transition ${
                    aeroTheme === t.id
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-400/30'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-sm border border-black/25 shrink-0"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span className="font-bold text-[11px] truncate">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (id === 'chat') {
      return <WindowsChatApp os="win7" username={username} />;
    }

    if (id === 'notepad') {
      return (
        <textarea
          value={notepadText}
          onChange={e => {
            const val = e.target.value;
            setNotepadText(val);
            try {
              localStorage.setItem(WIN7_NOTEPAD_KEY, val);
            } catch {
              // ignore
            }
          }}
          className="w-full h-full p-2.5 bg-white text-slate-900 font-mono text-xs resize-none focus:outline-none"
        />
      );
    }

    // Recycle Bin
    return (
      <div className="w-full h-full bg-white text-slate-900 p-3 text-xs flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <span className="font-bold text-slate-700">
            Recycle Bin ({recycleItems.length} item{recycleItems.length === 1 ? '' : 's'})
          </span>
          <div className="flex items-center gap-1.5">
            {recycleItems.length > 0 ? (
              <button
                onClick={() => {
                  setRecycleItems([]);
                  playOofSoundIfAny();
                }}
                className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-[11px]"
              >
                Empty Recycle Bin
              </button>
            ) : (
              <button
                onClick={() => setRecycleItems(INITIAL_RECYCLE)}
                className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-[11px]"
              >
                Restore Items
              </button>
            )}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-1.5">
          {recycleItems.map(it => (
            <div key={it.id} className="p-2 rounded border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-semibold">{it.name}</div>
                <div className="text-[10px] text-slate-500">{it.detail}</div>
              </div>
              <button
                onClick={() => {
                  setRecycleItems(prev => prev.filter(x => x.id !== it.id));
                  showToast(`Restored ${it.name}`);
                }}
                className="px-2 py-0.5 rounded bg-sky-600 text-white font-semibold text-[11px]"
              >
                Restore
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const playOofSoundIfAny = () => {
    playBlockSnapSound();
    showToast('Recycle Bin emptied');
  };

  // Shutdown Screen
  if (powerState === 'shutdown') {
    return (
      <div className="w-full h-full bg-[#071d42] text-white flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="max-w-md space-y-4">
          <div className="text-2xl font-bold text-sky-200">Windows 7 is shut down</div>
          <p className="text-xs text-slate-300">
            Microsoft Windows 7 Ultimate SP1 ({year}) — Session saved
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setPowerState('welcome');
                if (!isMuted) playWin7StartupSound(volumeLevel / 100);
              }}
              className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg flex items-center gap-2"
            >
              <Power size={14} />
              <span>Power On Windows 7</span>
            </button>
            <button
              onClick={onExitWin7}
              className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-600"
            >
              Exit to 3D Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Windows 7 Logon / Lock Password Screen
  if (powerState === 'welcome') {
    const handleWin7Login = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!win7Password || loginPassInput === win7Password) {
        setLoginError(null);
        setShowPassHint(false);
        setLoginPassInput('');
        setPowerState('desktop');
        if (!isMuted) playWin7StartupSound(volumeLevel / 100);
        showToast(`Welcome, ${username}!`);
      } else {
        if (!isMuted) playXpErrorSound(volumeLevel / 100);
        setLoginError('The user name or password is incorrect.');
      }
    };

    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden text-white">
        {renderWin7Wallpaper()}
        <div className="relative z-10 flex flex-col items-center gap-4 p-6 w-full max-w-sm">
          {/* Frosted Windows 7 Avatar Frame */}
          <div className="p-2 rounded-xl bg-white/20 border-2 border-sky-200/75 shadow-2xl">
            <WindowsProfileAvatar
              os="win7"
              className="w-24 h-24 rounded-lg bg-[#f5cd2f] border border-black/30 flex items-center justify-center font-black text-2xl text-slate-900 shadow-inner"
              onChanged={() => showToast('Windows 7 profile picture updated!')}
              onError={msg => showToast(msg)}
            />
          </div>

          <div className="text-center">
            <div className="text-2xl font-semibold drop-shadow">{username}</div>
            <div className="text-xs text-sky-100/90 mt-0.5 flex items-center justify-center gap-1">
              {win7Password ? (
                <>
                  <Lock size={11} />
                  <span>Locked · Enter Windows 7 password</span>
                </>
              ) : (
                <span>Windows 7 Ultimate ({year})</span>
              )}
            </div>
          </div>

          {win7Password ? (
            <form onSubmit={handleWin7Login} className="w-full space-y-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  value={loginPassInput}
                  onChange={e => {
                    setLoginPassInput(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  autoFocus
                  placeholder="Password"
                  className="flex-1 bg-white/95 text-slate-900 border border-sky-300 rounded px-3 py-1.5 text-sm shadow-inner focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                <button
                  type="submit"
                  title="Log On"
                  className="w-9 h-9 rounded bg-gradient-to-b from-sky-400 to-blue-700 border border-white/75 flex items-center justify-center shadow-lg hover:brightness-110 shrink-0"
                >
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassHint(prev => !prev)}
                  title="Password Hint"
                  className="w-9 h-9 rounded bg-slate-900/60 hover:bg-slate-800/80 border border-white/50 flex items-center justify-center shadow shrink-0"
                >
                  <HelpCircle size={15} />
                </button>
              </div>

              {showPassHint && (
                <div className="bg-slate-950/85 border border-sky-300/60 rounded px-3 py-2 text-xs text-sky-100 shadow-lg">
                  <strong>Hint:</strong> {win7PasswordHint || 'Check Control Panel -> User Accounts'}
                </div>
              )}

              {loginError && (
                <div className="bg-red-950/90 border border-red-400 rounded px-3 py-2 text-xs text-red-100 font-semibold shadow-lg">
                  {loginError}
                </div>
              )}
            </form>
          ) : (
            <button
              onClick={() => handleWin7Login()}
              className="px-6 py-2 rounded bg-gradient-to-b from-sky-400 to-blue-700 border border-white/75 font-bold text-sm shadow-lg hover:brightness-110"
            >
              Log On
            </button>
          )}

          {onOpenAuth && (
            <button
              onClick={() => {
                setPowerState('desktop');
                onOpenAuth();
              }}
              className="px-4 py-1.5 rounded bg-slate-950/50 hover:bg-slate-900/75 border border-white/35 text-xs font-semibold"
            >
              DOLOX Sign Up
            </button>
          )}
        </div>

        <div className="relative z-10 w-full px-6 pb-5 pt-2 flex items-center justify-between text-xs mt-auto">
          <div className="font-bold tracking-tight text-white/90 text-sm">
            Windows <span className="font-light text-sky-200">7</span> Ultimate
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPowerState('shutdown')}
              className="px-3 py-1.5 rounded bg-red-600/90 hover:bg-red-500 border border-white/40 font-bold flex items-center gap-1.5 shadow"
            >
              <Power size={13} />
              <span>Shut down</span>
            </button>
            <button onClick={onExitWin7} className="px-3 py-1.5 rounded bg-slate-900/70 hover:bg-slate-800 border border-white/30">
              Exit Windows 7
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredStartApps = shortcuts.filter(
    s => !startSearch.trim() || s.label.toLowerCase().includes(startSearch.trim().toLowerCase())
  );

  return (
    <div
      ref={desktopRef}
      onClick={() => {
        if (startOpen) {
          setStartOpen(false);
          setShowAllPrograms(false);
          setShutMenuOpen(false);
        }
        if (contextMenu) setContextMenu(null);
        if (trayPopover !== 'none') setTrayPopover('none');
        setSelectedIcon(null);
      }}
      onContextMenu={e => {
        if ((e.target as HTMLElement).closest('[data-win7-window="true"]')) return;
        e.preventDefault();
        const rect = desktopRef.current?.getBoundingClientRect();
        const x = rect ? Math.min(rect.width - 210, Math.max(8, e.clientX - rect.left)) : 120;
        const y = rect ? Math.min(rect.height - 210, Math.max(8, e.clientY - rect.top)) : 120;
        setContextMenu({ x, y });
        setStartOpen(false);
      }}
      className="relative w-full h-full overflow-hidden select-none bg-[#071d42]"
    >
      {renderWin7Wallpaper()}

      {/* Desktop Shortcuts Grid + Right Gadgets Sidebar */}
      <div className="relative z-10 p-2.5 flex items-start justify-between h-[calc(100%-40px)] pointer-events-none">
        <div className="grid grid-cols-4 sm:grid-flow-col sm:grid-rows-8 gap-1.5 sm:gap-2 w-full sm:w-fit pointer-events-auto">
          {shortcuts.map(sc => {
            const keyVal = sc.key || sc.id;
            const isSel = selectedIcon === keyVal;
            return (
              <button
                key={keyVal}
                onClick={e => {
                  e.stopPropagation();
                  setSelectedIcon(keyVal);
                  if (sc.onOpen) sc.onOpen();
                  else focusAndOpenApp(sc.id);
                }}
                className={`w-full sm:w-20 flex flex-col items-center gap-1 p-1 rounded border transition text-center ${
                  isSel
                    ? 'bg-sky-400/35 border-sky-200/70'
                    : 'border-transparent hover:bg-white/15 hover:border-white/25'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg shadow-lg border border-white/45 flex items-center justify-center ${sc.bg}`}>
                  {sc.icon}
                </div>
                <span
                  className="text-[10px] font-semibold text-white leading-tight break-words line-clamp-2"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
                >
                  {sc.label}
                </span>
              </button>
            );
          })}
        </div>

        {showGadgets && (
          <div onClick={e => e.stopPropagation()} className="pt-1 pr-1">
            <Win7GadgetsSidebar year={year} onOpenPersonalize={() => focusAndOpenApp('display')} />
          </div>
        )}
      </div>

      {/* Desktop Right-Click Context Menu */}
      {contextMenu && (
        <div
          onClick={e => e.stopPropagation()}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="absolute z-50 w-56 bg-white/95 border border-slate-300 shadow-2xl py-1 text-xs text-slate-800 rounded"
        >
          <button
            onClick={() => {
              setContextMenu(null);
              playBlockSnapSound();
              showToast('Desktop refreshed');
            }}
            className="w-full px-3 py-1.5 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => {
              setContextMenu(null);
              const next = !showGadgets;
              setShowGadgets(next);
              try {
                localStorage.setItem(WIN7_GADGETS_KEY, String(next));
              } catch {
                // ignore
              }
            }}
            className="w-full px-3 py-1.5 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left"
          >
            <LayoutGrid size={12} />
            <span>{showGadgets ? 'Hide Desktop Gadgets' : 'Show Desktop Gadgets'}</span>
          </button>
          <button
            onClick={cascadeOpenWindows}
            className="w-full px-3 py-1.5 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left"
          >
            <Layers size={12} />
            <span>Cascade Windows</span>
          </button>
          <button
            onClick={minimizeAllApps}
            className="w-full px-3 py-1.5 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left"
          >
            <Monitor size={12} />
            <span>Show Desktop</span>
          </button>
          <div className="border-t border-slate-200 my-1" />
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('sticky');
            }}
            className="w-full px-3 py-1.5 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left"
          >
            <StickyNote size={12} />
            <span>New Sticky Note</span>
          </button>
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('display');
            }}
            className="w-full px-3 py-1.5 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left font-bold"
          >
            <Image size={12} />
            <span>Personalize</span>
          </button>
        </div>
      )}

      {/* Windows 7 Aero Glass Windows */}
      {(Object.values(windows) as Win7WindowState[]).map(win => {
        if (!win.isOpen || win.isMinimized) return null;
        const isActive = win.z === highestVisibleZ;

        const posClass = win.isMaximized
          ? 'inset-x-0 top-0 bottom-10'
          : win.snapSide === 'left'
          ? 'left-0 top-0 bottom-10 w-1/2'
          : win.snapSide === 'right'
          ? 'right-0 top-0 bottom-10 w-1/2'
          : '';

        return (
          <div
            key={win.id}
            data-win7-window="true"
            onPointerDown={() => focusAndOpenApp(win.id)}
            className={`absolute flex flex-col rounded-lg shadow-2xl overflow-hidden ${posClass}`}
            style={{
              zIndex: win.z,
              ...(win.isMaximized || win.snapSide
                ? {}
                : {
                    left: `${win.x}px`,
                    top: `${win.y}px`,
                    width: `min(${win.w}px, calc(100vw - 16px))`,
                    height: `min(${win.h}px, calc(100% - 48px))`
                  }),
              border: `2px solid ${isActive ? activeAero.borderActive : activeAero.borderInactive}`,
              backgroundColor: '#f1f5f9'
            }}
          >
            {/* Windows 7 Aero Title Bar */}
            <div
              onPointerDown={e => {
                if (win.isMaximized) return;
                if ((e.target as HTMLElement).closest('button')) return;
                focusAndOpenApp(win.id);
                dragRef.current = {
                  id: win.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: win.x,
                  origY: win.y
                };
              }}
              onDoubleClick={() => toggleMaximizeApp(win.id)}
              className="h-7 px-2 flex items-center justify-between select-none cursor-move shrink-0 border-b border-black/15"
              style={{
                background: isActive ? activeAero.titleActive : activeAero.titleInactive,
                color: activeAero.titleText
              }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-3.5 h-3.5 rounded-xs bg-white/50 border border-black/15 flex items-center justify-center text-[9px] font-black shrink-0">
                  {win.id === 'chrome' ? 'G' : win.id === 'ie' ? 'e' : win.id === 'player' ? 'D' : '7'}
                </span>
                <span className="text-xs font-semibold truncate">{win.title}</span>
              </div>

              {/* Aero Window Buttons (Snap Left / Right + Min / Max / Close) */}
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    snapWindow(win.id, 'left');
                  }}
                  title="Aero Snap Left"
                  className="hidden sm:flex w-5 h-5 rounded-xs hover:bg-white/40 items-center justify-center text-[10px] font-bold"
                >
                  ◧
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    snapWindow(win.id, 'right');
                  }}
                  title="Aero Snap Right"
                  className="hidden sm:flex w-5 h-5 rounded-xs hover:bg-white/40 items-center justify-center text-[10px] font-bold"
                >
                  ◨
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    minimizeApp(win.id);
                  }}
                  title="Minimize"
                  className="w-6 h-5 rounded-xs bg-white/35 hover:bg-white/70 border border-black/20 flex items-center justify-center"
                >
                  <Minus size={11} />
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    toggleMaximizeApp(win.id);
                  }}
                  title="Maximize"
                  className="w-6 h-5 rounded-xs bg-white/35 hover:bg-white/70 border border-black/20 flex items-center justify-center"
                >
                  <Square size={9} />
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    closeApp(win.id);
                  }}
                  title="Close"
                  className="w-8 h-5 rounded-xs bg-gradient-to-b from-[#f87171] to-[#dc2626] hover:brightness-110 border border-black/25 text-white flex items-center justify-center"
                >
                  <X size={11} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden relative">{renderWindowBody(win.id)}</div>

            {!win.isMaximized && !win.snapSide && (
              <div
                onPointerDown={e => {
                  e.stopPropagation();
                  focusAndOpenApp(win.id);
                  resizeRef.current = {
                    id: win.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origW: win.w,
                    origH: win.h
                  };
                }}
                title="Resize window"
                className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize z-30 flex items-end justify-end p-0.5 opacity-60 hover:opacity-100"
              >
                <span className="w-2 h-2 border-r-2 border-b-2 border-slate-500" />
              </div>
            )}
          </div>
        );
      })}

      {/* Notification Balloon */}
      {win7Toast && (
        <div className="absolute bottom-12 right-3 z-50 bg-[#ffffe1] border border-slate-700 rounded px-3 py-1.5 text-[11px] font-semibold text-slate-900 shadow-lg pointer-events-none">
          {win7Toast}
        </div>
      )}

      {/* System Tray Popovers */}
      {trayPopover === 'action' && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute bottom-12 right-28 z-50 w-64 bg-white border border-slate-400 rounded shadow-2xl p-3 text-xs text-slate-800 space-y-2"
        >
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <Flag size={13} className="text-sky-600" />
            <span>Action Center</span>
          </div>
          <div className="text-[11px] text-slate-600">
            Windows 7 Security: {win7Password ? 'Password protection enabled' : 'No logon password set'}
          </div>
          <button
            onClick={() => {
              setTrayPopover('none');
              focusAndOpenApp('control');
            }}
            className="w-full py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold"
          >
            Manage Password &amp; Security
          </button>
        </div>
      )}

      {trayPopover === 'network' && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute bottom-12 right-20 z-50 w-56 bg-white border border-slate-400 rounded shadow-2xl p-3 text-xs text-slate-800 space-y-1"
        >
          <div className="font-bold text-sky-700 flex items-center gap-1.5">
            <Wifi size={13} />
            <span>DOLOX Broadband ({year})</span>
          </div>
          <div className="text-[11px] text-slate-600">Internet access · Connected</div>
          <button
            onClick={() => openGoogleChrome()}
            className="w-full mt-1 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[11px]"
          >
            Open Google Chrome
          </button>
        </div>
      )}

      {trayPopover === 'volume' && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute bottom-12 right-14 z-50 w-36 bg-white border border-slate-400 rounded shadow-2xl p-2.5 text-xs text-slate-800"
        >
          <div className="font-bold text-[11px] mb-1.5 flex items-center justify-between">
            <span>Speakers</span>
            <span className="tabular-nums">{isMuted ? 'Muted' : `${volumeLevel}%`}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volumeLevel}
            onChange={e => {
              setIsMuted(false);
              setVolumeLevel(Number(e.target.value));
            }}
            className="w-full accent-sky-600"
          />
          <label className="flex items-center gap-1.5 mt-1.5 text-[11px] cursor-pointer">
            <input type="checkbox" checked={isMuted} onChange={e => setIsMuted(e.target.checked)} />
            <span>Mute</span>
          </label>
        </div>
      )}

      {trayPopover === 'clock' && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute bottom-12 right-2 z-50 w-56 bg-white border border-slate-400 rounded shadow-2xl p-3 text-xs text-slate-800"
        >
          <div className="font-bold text-sky-700 mb-1">
            {nowDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="font-mono text-base font-bold tabular-nums mb-2">
            {nowDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] border border-slate-200 p-1.5 rounded">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="font-bold text-slate-400">{d}</div>
            ))}
            {Array.from({ length: 30 }, (_, i) => {
              const dNum = i + 1;
              const isToday = dNum === nowDate.getDate();
              return (
                <div
                  key={dNum}
                  className={`py-0.5 rounded-xs tabular-nums ${
                    isToday ? 'bg-sky-600 text-white font-bold' : 'text-slate-700'
                  }`}
                >
                  {dNum}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Windows 7 Aero Start Menu */}
      {startOpen && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute bottom-10 left-1 z-50 w-[340px] sm:w-[400px] rounded-t-lg shadow-2xl border-2 overflow-visible"
          style={{ borderColor: activeAero.borderActive }}
        >
          <div className="grid grid-cols-[1.15fr_1fr] rounded-t-md overflow-hidden">
            {/* Left White Programs + Live Search */}
            <div className="bg-white text-slate-900 p-2 flex flex-col justify-between gap-2 min-h-[340px]">
              <div className="space-y-0.5 text-xs overflow-y-auto max-h-[255px]">
                {showAllPrograms || startSearch.trim() ? (
                  filteredStartApps.map(sc => (
                    <button
                      key={sc.key || sc.id}
                      onClick={() => (sc.onOpen ? sc.onOpen() : focusAndOpenApp(sc.id))}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <span className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${sc.bg}`}>
                        {sc.icon}
                      </span>
                      <span className="font-medium truncate">{sc.label}</span>
                    </button>
                  ))
                ) : (
                  <>
                    <button
                      onClick={() => openGoogleChrome()}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left font-bold"
                    >
                      <Search size={15} className="text-[#1859d8] shrink-0" />
                      <span>Google Chrome</span>
                    </button>
                    <button
                      onClick={() => openYoutubeChrome()}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left font-bold"
                    >
                      <Tv size={15} className="text-[#cc0000] shrink-0" />
                      <span>YouTube</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('ie')}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left font-bold"
                    >
                      <Globe size={15} className="text-sky-600 shrink-0" />
                      <span>Internet Explorer 9</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('player')}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left font-bold"
                    >
                      <Play size={15} className="text-red-600 shrink-0" />
                      <span>DOLOX Player ({year})</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('studio')}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left font-bold"
                    >
                      <Wrench size={15} className="text-blue-700 shrink-0" />
                      <span>DOLOX Studio</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('store')}
                      className="w-full px-2 py-1.5 rounded hover:bg-sky-100 flex items-center gap-2 text-left font-bold"
                    >
                      <ShoppingBag size={15} className="text-emerald-600 shrink-0" />
                      <span>Windows 7 Store (3,000)</span>
                    </button>
                    <div className="border-t border-slate-200 my-1" />
                    <button
                      onClick={() => focusAndOpenApp('sticky')}
                      className="w-full px-2 py-1 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <StickyNote size={14} className="text-amber-600 shrink-0" />
                      <span>Sticky Notes</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('snipping')}
                      className="w-full px-2 py-1 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <Camera size={14} className="text-rose-600 shrink-0" />
                      <span>Snipping Tool</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('paint')}
                      className="w-full px-2 py-1 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <Palette size={14} className="text-pink-600 shrink-0" />
                      <span>Paint</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('calc')}
                      className="w-full px-2 py-1 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <Calculator size={14} className="text-sky-700 shrink-0" />
                      <span>Calculator</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('cmd')}
                      className="w-full px-2 py-1 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <Terminal size={14} className="text-slate-700 shrink-0" />
                      <span>Command Prompt</span>
                    </button>
                    <button
                      onClick={() => focusAndOpenApp('chat')}
                      className="w-full px-2 py-1 rounded hover:bg-sky-100 flex items-center gap-2 text-left"
                    >
                      <MessageSquare size={14} className="text-sky-600 shrink-0" />
                      <span>Windows Live Chat</span>
                    </button>
                  </>
                )}
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-200">
                <button
                  onClick={() => setShowAllPrograms(prev => !prev)}
                  className="w-full px-2 py-1 rounded hover:bg-sky-100 text-xs font-semibold flex items-center justify-between"
                >
                  <span>{showAllPrograms ? 'Back to Pinned' : 'All Programs'}</span>
                  <ChevronRight size={13} />
                </button>
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    if (filteredStartApps[0]) {
                      focusAndOpenApp(filteredStartApps[0].id);
                      setStartSearch('');
                    } else if (startSearch.trim()) {
                      openGoogleChrome(startSearch.trim());
                      setStartSearch('');
                    }
                  }}
                  className="flex items-center border border-slate-300 rounded px-2 py-1 bg-white"
                >
                  <input
                    type="text"
                    value={startSearch}
                    onChange={e => setStartSearch(e.target.value)}
                    placeholder="Search programs & web"
                    className="w-full text-[11px] focus:outline-none"
                  />
                  <Search size={12} className="text-slate-400 shrink-0" />
                </form>
              </div>
            </div>

            {/* Right Translucent Aero Glass Column */}
            <div
              className="p-2.5 text-white text-xs flex flex-col justify-between"
              style={{ background: activeAero.startRightBg }}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 pb-2 mb-1 border-b border-white/15">
                  <WindowsProfileAvatar
                    os="win7"
                    className="w-9 h-9 rounded border border-sky-200 bg-[#f5cd2f] text-slate-900 font-black flex items-center justify-center shrink-0"
                    onChanged={() => showToast('Windows 7 profile picture updated!')}
                    onError={msg => showToast(msg)}
                  />
                  <div className="min-w-0">
                    <div className="font-bold truncate">{username}</div>
                    <div className="text-[10px] text-sky-200 flex items-center gap-1.5">
                      <span>Windows 7</span>
                      <button
                        type="button"
                        onClick={() => {
                          saveWindowsProfilePic('win7', null);
                          showToast('Profile picture reset to default.');
                        }}
                        className="underline text-sky-100 hover:text-white"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>

                <button onClick={() => focusAndOpenApp('documents')} className="w-full px-2 py-1 rounded hover:bg-white/15 text-left block">
                  Documents &amp; Pictures
                </button>
                <button onClick={() => focusAndOpenApp('computer')} className="w-full px-2 py-1 rounded hover:bg-white/15 text-left block">
                  Computer
                </button>
                <button onClick={() => focusAndOpenApp('control')} className="w-full px-2 py-1 rounded hover:bg-white/15 text-left block">
                  Control Panel &amp; Password
                </button>
                <button onClick={() => focusAndOpenApp('display')} className="w-full px-2 py-1 rounded hover:bg-white/15 text-left block">
                  Personalization
                </button>
                <button onClick={() => focusAndOpenApp('mediaplayer')} className="w-full px-2 py-1 rounded hover:bg-white/15 text-left block">
                  Windows Media Player
                </button>
                <button onClick={() => focusAndOpenApp('taskmgr')} className="w-full px-2 py-1 rounded hover:bg-white/15 text-left block">
                  Task Manager
                </button>

                <div className="pt-2 mt-1 border-t border-white/15">
                  <div className="text-[10px] text-sky-200 uppercase font-bold mb-1">
                    Win 7 Era (2010–2015)
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {WIN7_YEARS.map(y => (
                      <button
                        key={y}
                        onClick={() => {
                          onSelectYear(y);
                          setStartOpen(false);
                        }}
                        className={`py-0.5 rounded text-[10px] font-bold border ${
                          year === y
                            ? 'bg-sky-400 text-slate-950 border-white'
                            : 'bg-white/10 text-white border-white/25 hover:bg-white/25'
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 mt-2 border-t border-white/15 space-y-1.5 relative">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPowerState('shutdown')}
                    className="flex-1 py-1 px-2 rounded bg-white/15 hover:bg-white/25 border border-white/30 font-semibold text-left text-[11px]"
                  >
                    Shut down
                  </button>
                  <button
                    onClick={() => setShutMenuOpen(prev => !prev)}
                    className="py-1 px-1.5 rounded bg-white/15 hover:bg-white/25 border border-white/30"
                    title="Power options"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>

                {shutMenuOpen && (
                  <div className="absolute bottom-8 right-0 w-40 bg-white text-slate-900 border border-slate-300 rounded shadow-xl py-1 text-xs z-50">
                    <button onClick={lockWin7Screen} className="w-full px-3 py-1 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left">
                      <Lock size={12} /> <span>Lock (Password)</span>
                    </button>
                    <button onClick={lockWin7Screen} className="w-full px-3 py-1 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left">
                      <LogOut size={12} /> <span>Log off</span>
                    </button>
                    <button
                      onClick={() => {
                        setStartOpen(false);
                        setShutMenuOpen(false);
                        setPowerState('welcome');
                        if (!isMuted) playWin7StartupSound(volumeLevel / 100);
                      }}
                      className="w-full px-3 py-1 hover:bg-sky-600 hover:text-white flex items-center gap-2 text-left"
                    >
                      <RotateCcw size={12} /> <span>Restart</span>
                    </button>
                  </div>
                )}

                <button
                  onClick={onExitWin7}
                  className="w-full text-center text-[11px] text-sky-200 hover:text-white underline"
                >
                  Exit Windows 7 Desktop
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Windows 7 Aero Superbar (Taskbar) */}
      <div
        onClick={e => e.stopPropagation()}
        className="absolute bottom-0 left-0 right-0 h-10 z-40 flex items-center justify-between shadow-2xl"
        style={{
          background: activeAero.superbarBg,
          borderTop: `1px solid ${activeAero.superbarBorder}`
        }}
      >
        {/* Glowing Windows 7 Start Orb + Pinned & Open Superbar Icons */}
        <div className="flex items-center h-full min-w-0 flex-1 pl-1.5 gap-1">
          <button
            onClick={() => {
              setStartOpen(prev => !prev);
              setShutMenuOpen(false);
            }}
            title="Start"
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg border transition shrink-0 ${
              startOpen
                ? 'border-white scale-95 ring-2 ring-sky-300'
                : 'border-sky-200/80 hover:brightness-110'
            }`}
            style={{
              background: 'radial-gradient(circle at 35% 30%, #7dd3fc 0%, #0284c7 48%, #0c4a6e 100%)'
            }}
          >
            <span className="grid grid-cols-2 gap-0.5 w-4 h-4">
              <span className="bg-[#f97316] rounded-[1px]" />
              <span className="bg-[#84cc16] rounded-[1px]" />
              <span className="bg-[#38bdf8] rounded-[1px]" />
              <span className="bg-[#facc15] rounded-[1px]" />
            </span>
          </button>

          {/* Pinned & Open Window Superbar Buttons */}
          <div className="flex items-center gap-1 px-1 overflow-x-auto no-scrollbar flex-1 h-full py-1">
            {(['chrome', 'ie', 'store', 'player', 'studio', 'sticky', 'paint'] as Win7AppId[]).map(pinnedId => {
              const win = windows[pinnedId];
              const sc = shortcuts.find(s => s.id === pinnedId);
              const isFocused = win.isOpen && !win.isMinimized && win.z === highestVisibleZ;
              return (
                <button
                  key={pinnedId}
                  onClick={() => toggleTaskbarApp(pinnedId)}
                  title={win.title}
                  className={`h-full px-2.5 rounded flex items-center gap-1.5 text-white text-[11px] font-semibold shrink-0 border transition ${
                    isFocused
                      ? 'bg-white/30 border-white/65 shadow-inner'
                      : win.isOpen
                      ? 'bg-white/15 border-white/35 hover:bg-white/25'
                      : 'bg-transparent border-transparent hover:bg-white/15 hover:border-white/25'
                  }`}
                >
                  <span className="w-4 h-4 rounded-xs flex items-center justify-center shrink-0">
                    {sc?.icon}
                  </span>
                  <span className="hidden md:inline max-w-[95px] truncate">{sc?.label}</span>
                </button>
              );
            })}

            {openWindowsList
              .filter(w => !['chrome', 'ie', 'store', 'player', 'studio', 'sticky', 'paint'].includes(w.id))
              .map(win => {
                const isFocused = !win.isMinimized && win.z === highestVisibleZ;
                return (
                  <button
                    key={win.id}
                    onClick={() => toggleTaskbarApp(win.id)}
                    className={`h-full px-2.5 rounded flex items-center gap-1.5 text-white text-[11px] font-semibold max-w-[130px] shrink-0 border transition ${
                      isFocused
                        ? 'bg-white/30 border-white/65 shadow-inner'
                        : 'bg-white/15 border-white/35 hover:bg-white/25'
                    }`}
                  >
                    <span className="truncate">{win.title}</span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* System Tray + Aero Peek Show Desktop */}
        <div className="h-full flex items-center gap-2 pl-2 text-white text-[11px] shrink-0">
          <button
            onClick={() => setTrayPopover(trayPopover === 'action' ? 'none' : 'action')}
            title="Action Center"
            className="p-1 rounded hover:bg-white/20"
          >
            <Flag size={13} />
          </button>
          <button
            onClick={() => setTrayPopover(trayPopover === 'network' ? 'none' : 'network')}
            title="Network & Internet"
            className="p-1 rounded hover:bg-white/20"
          >
            <Wifi size={13} />
          </button>
          <button
            onClick={() => setTrayPopover(trayPopover === 'volume' ? 'none' : 'volume')}
            title="Speakers"
            className="p-1 rounded hover:bg-white/20"
          >
            {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
          <button
            onClick={() => setTrayPopover(trayPopover === 'clock' ? 'none' : 'clock')}
            className="px-1.5 leading-tight text-center hover:bg-white/20 rounded tabular-nums"
          >
            <div className="text-[10px] font-semibold">
              {nowDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </div>
            <div className="text-[9px] text-sky-100">
              {nowDate.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' })}
            </div>
          </button>

          {/* Windows 7 Aero Peek Show Desktop Sliver */}
          <button
            onClick={minimizeAllApps}
            title="Show desktop (Aero Peek)"
            className="w-3.5 h-full border-l border-white/40 bg-white/10 hover:bg-white/30 transition"
          />
        </div>
      </div>
    </div>
  );
};
