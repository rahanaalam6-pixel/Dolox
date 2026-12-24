import React, { useState, useEffect, useRef } from 'react';
import { RobloxYear } from '../types/roblox';
import { WindowsProfileAvatar } from './WindowsProfileAvatar';
import { WindowsChatApp } from './WindowsChatApp';
import {
  playBlockSnapSound,
  playToolEquipSound,
  playWin10NotificationSound,
  playWin10StartupSound,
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
  MyDocumentsApp,
  SavedPaintDrawing
} from './xp/XPClassicApps';
import { StickyNotesApp, SnippingToolApp } from './win7/Win7Extras';
import {
  Win10GoogleBrowser,
  Win10SettingsApp,
  Win10StoreApp,
  Win10WeatherNewsApp,
  Win10AlarmsClockApp,
  GoogleDocsMiniApp,
  GoogleGmailMiniApp,
  Win10WallpaperId,
  Win10AccentColor
} from './win10/Win10Apps';
import { XPGoogleTargetApp } from './xp/XPGoogleSearch';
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
  ArrowRight,
  LogOut,
  RefreshCw,
  RotateCcw,
  Bomb,
  Palette,
  Calculator,
  Terminal,
  Music,
  Activity,
  Settings,
  Power,
  Wifi,
  Layers,
  ChevronRight,
  Search,
  Lock,
  HelpCircle,
  StickyNote,
  Camera,
  ShoppingBag,
  Sun,
  Mail,
  MessageSquare,
  Clock,
  Moon,
  LayoutGrid,
  Tv
} from 'lucide-react';

export type Win10AppId =
  | 'player'
  | 'studio'
  | 'chrome'
  | 'edge'
  | 'gdocs'
  | 'gmail'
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
  | 'settings'
  | 'store'
  | 'weather'
  | 'clock'
  | 'notepad'
  | 'recycle'
  | 'chat';

interface Win10WindowState {
  id: Win10AppId;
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

interface Windows10DesktopProps {
  year: RobloxYear;
  onSelectYear: (year: RobloxYear) => void;
  active3DApp: 'player' | 'studio';
  onSwitch3DApp: (app: 'player' | 'studio') => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onExitWin10: () => void;
  playerContent: React.ReactNode;
  studioContent: React.ReactNode;
  websiteContent: React.ReactNode;
  externalOpenAppSignal?: { app: string; nonce: number } | null;
  externalCloseAppSignal?: { app: string; nonce: number } | null;
  username?: string;
  onOpenAuth?: () => void;
}

const WIN10_NOTEPAD_KEY = 'roblox_win10_notepad_v1';
const WIN10_WALLPAPER_KEY = 'roblox_win10_wallpaper_v1';
const WIN10_ACCENT_KEY = 'roblox_win10_accent_v1';
const WIN10_DARK_KEY = 'roblox_win10_dark_v1';
const WIN10_SEARCHBOX_KEY = 'roblox_win10_searchbox_v1';
const WIN10_PAINT_KEY = 'roblox_xp_paint_saved_v1';
const WIN10_PASSWORD_KEY = 'roblox_win10_password_v1';
const WIN10_PASSWORD_HINT_KEY = 'roblox_win10_password_hint_v1';

const INITIAL_RECYCLE: RecycleItem[] = [
  { id: 'win7_gadget', name: 'Windows7_Gadgets_Backup.zip', detail: '1.8 MB' },
  { id: 'ie_old', name: 'IE9_Shortcut.lnk', detail: '2 KB (Replaced by Edge & Chrome)' },
  { id: 'brick_draft', name: 'Tower_Design_2015.rbxl', detail: '64 KB' }
];

export const Windows10Desktop: React.FC<Windows10DesktopProps> = ({
  year,
  onSelectYear,
  active3DApp,
  onSwitch3DApp,
  onLaunchMapInPlayer,
  onExitWin10,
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
  const [searchFlyoutOpen, setSearchFlyoutOpen] = useState(false);
  const [taskViewOpen, setTaskViewOpen] = useState(false);
  const [actionCenterOpen, setActionCenterOpen] = useState(false);
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);
  const [taskSearch, setTaskSearch] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(30);
  const [nowDate, setNowDate] = useState(() => new Date());

  const [wallpaper, setWallpaper] = useState<Win10WallpaperId>(() => {
    try {
      const saved = localStorage.getItem(WIN10_WALLPAPER_KEY) as Win10WallpaperId | null;
      return saved && ['hero_blue', 'mountain_dawn', 'fluent_ocean', 'midnight_grid'].includes(saved)
        ? saved
        : 'hero_blue';
    } catch {
      return 'hero_blue';
    }
  });

  const [accentColor, setAccentColor] = useState<Win10AccentColor>(() => {
    try {
      const saved = localStorage.getItem(WIN10_ACCENT_KEY) as Win10AccentColor | null;
      return saved && ['#0078d7', '#0099bc', '#744da9', '#e74856', '#10893e'].includes(saved)
        ? saved
        : '#0078d7';
    } catch {
      return '#0078d7';
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(WIN10_DARK_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [showSearchBox, setShowSearchBox] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(WIN10_SEARCHBOX_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [nightLight, setNightLight] = useState(false);
  const [quietHours, setQuietHours] = useState(false);
  const [wifiConnected, setWifiConnected] = useState(true);

  const [win10Toast, setWin10Toast] = useState<string | null>(null);
  const [actionFeed, setActionFeed] = useState<string[]>([
    'Google Search, Docs & Gmail synced with Chrome',
    `DOLOX ${year} Engine ready`
  ]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [trayPopover, setTrayPopover] = useState<'none' | 'volume' | 'clock' | 'network'>('none');
  const [volumeLevel, setVolumeLevel] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [recycleItems, setRecycleItems] = useState<RecycleItem[]>(INITIAL_RECYCLE);
  const [savedDrawings, setSavedDrawings] = useState<SavedPaintDrawing[]>(() => {
    try {
      const raw = localStorage.getItem(WIN10_PAINT_KEY);
      return raw ? (JSON.parse(raw) as SavedPaintDrawing[]) : [];
    } catch {
      return [];
    }
  });

  // Password & Lock Screen
  const [win10Password, setWin10Password] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(WIN10_PASSWORD_KEY);
      return saved === null ? '1234' : saved;
    } catch {
      return '1234';
    }
  });
  const [win10PasswordHint, setWin10PasswordHint] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(WIN10_PASSWORD_HINT_KEY);
      return saved === null ? 'Default PIN/password is 1234 (change in Settings)' : saved;
    } catch {
      return 'Default PIN/password is 1234 (change in Settings)';
    }
  });
  const [powerState, setPowerState] = useState<'desktop' | 'welcome' | 'shutdown'>(() => {
    try {
      const saved = localStorage.getItem(WIN10_PASSWORD_KEY);
      const active = saved === null ? '1234' : saved;
      return active ? 'welcome' : 'desktop';
    } catch {
      return 'welcome';
    }
  });
  const [loginPassInput, setLoginPassInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showPassHint, setShowPassHint] = useState(false);

  // Separate histories for Chrome (Google default) & Edge (DOLOX / Google)
  const defaultDoloxUrl = `https://www.dolox.com/Games.aspx?year=${year}`;
  const [chromeHistory, setChromeHistory] = useState<string[]>(['https://www.google.com/']);
  const [chromeIdx, setChromeIdx] = useState(0);
  const [edgeHistory, setEdgeHistory] = useState<string[]>([defaultDoloxUrl]);
  const [edgeIdx, setEdgeIdx] = useState(0);
  const [browserRefreshNonce, setBrowserRefreshNonce] = useState(0);

  const [computerView, setComputerView] = useState<'pc' | 'dolox'>('pc');
  const [notepadText, setNotepadText] = useState(() => {
    try {
      const saved = localStorage.getItem(WIN10_NOTEPAD_KEY);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return (
      `Windows 10 Pro — DOLOX ${year} Edition\n` +
      `=========================================\n` +
      `- Google Chrome & Search: Search DOLOX games, hair, items & web.\n` +
      `- Google Work Suite: Built-in Google Docs, Gmail, and Google Drive.\n` +
      `- Microsoft Edge, Store, Weather & Alarms/Clock.\n` +
      `- Taskbar Search: Type anything in Search and press Enter to Google it!\n` +
      `- Action Center & Task View: Manage notifications, Dark Mode, and Aero Snap.\n`
    );
  });

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;

  const [windows, setWindows] = useState<Record<Win10AppId, Win10WindowState>>(() => ({
    player: {
      id: 'player',
      title: `DOLOX Player (${year})`,
      isOpen: true,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 8 : 138,
      y: isNarrow ? 96 : 18,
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
      x: isNarrow ? 8 : 154,
      y: isNarrow ? 14 : 26,
      w: isNarrow ? 350 : 820,
      h: isNarrow ? 420 : 510,
      z: 20
    },
    chrome: {
      id: 'chrome',
      title: 'Google Chrome',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 148,
      y: isNarrow ? 16 : 30,
      w: isNarrow ? 350 : 830,
      h: isNarrow ? 420 : 505,
      z: 22
    },
    edge: {
      id: 'edge',
      title: 'Microsoft Edge',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 174,
      y: isNarrow ? 18 : 44,
      w: isNarrow ? 350 : 815,
      h: isNarrow ? 420 : 500,
      z: 19
    },
    gdocs: {
      id: 'gdocs',
      title: 'Google Docs',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 10 : 185,
      y: isNarrow ? 20 : 42,
      w: isNarrow ? 344 : 740,
      h: isNarrow ? 410 : 475,
      z: 21
    },
    gmail: {
      id: 'gmail',
      title: 'Gmail',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 10 : 200,
      y: isNarrow ? 24 : 52,
      w: isNarrow ? 344 : 740,
      h: isNarrow ? 410 : 475,
      z: 21
    },
    computer: {
      id: 'computer',
      title: 'This PC — File Explorer',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 12 : 190,
      y: isNarrow ? 34 : 56,
      w: isNarrow ? 340 : 600,
      h: isNarrow ? 340 : 410,
      z: 18
    },
    documents: {
      id: 'documents',
      title: 'Documents & Pictures',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 210,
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
      x: isNarrow ? 18 : 655,
      y: isNarrow ? 48 : 34,
      w: 280,
      h: 330,
      z: 22
    },
    snipping: {
      id: 'snipping',
      title: 'Snip & Sketch',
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
      title: 'Paint',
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
      title: 'Windows PowerShell',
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
      title: 'Groove Music & Media',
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
      title: 'Task Manager',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 268,
      y: isNarrow ? 48 : 74,
      w: isNarrow ? 336 : 450,
      h: isNarrow ? 350 : 390,
      z: 21
    },
    settings: {
      id: 'settings',
      title: 'Settings',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 10 : 196,
      y: isNarrow ? 30 : 48,
      w: isNarrow ? 344 : 620,
      h: isNarrow ? 400 : 460,
      z: 21
    },
    store: {
      id: 'store',
      title: 'Microsoft Store (4,000 Apps)',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 134,
      y: isNarrow ? 18 : 28,
      w: isNarrow ? 350 : 800,
      h: isNarrow ? 430 : 515,
      z: 20
    },
    weather: {
      id: 'weather',
      title: 'Weather & News',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 250,
      y: isNarrow ? 40 : 66,
      w: isNarrow ? 336 : 480,
      h: isNarrow ? 370 : 410,
      z: 20
    },
    clock: {
      id: 'clock',
      title: 'Alarms & Clock',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 18 : 290,
      y: isNarrow ? 48 : 78,
      w: 360,
      h: 350,
      z: 20
    },
    notepad: {
      id: 'notepad',
      title: 'Windows10_Notes.txt - Notepad',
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
      title: 'DOLOX Chat',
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

  const showToast = (msg: string) => {
    setWin10Toast(msg);
    setActionFeed(prev => [msg, ...prev.slice(0, 5)]);
    window.setTimeout(() => {
      setWin10Toast(prev => (prev === msg ? null : prev));
    }, 2400);
  };

  useEffect(() => {
    const id = window.setInterval(() => setNowDate(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const nextUrl = `https://www.dolox.com/Games.aspx?year=${year}`;
    setEdgeHistory([nextUrl]);
    setEdgeIdx(0);
    setWindows(prev => ({
      ...prev,
      player: { ...prev.player, title: `DOLOX Player (${year})` },
      studio: { ...prev.studio, title: `DOLOX Studio (${year})` }
    }));
  }, [year]);

  // Drag & Resize handlers
  const dragRef = useRef<{
    id: Win10AppId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeRef = useRef<{
    id: Win10AppId;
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

  const focusAndOpenApp = (id: Win10AppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setStartOpen(false);
    setSearchFlyoutOpen(false);
    setTaskViewOpen(false);
    setActionCenterOpen(false);
    setPowerMenuOpen(false);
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
    const mapped = externalOpenAppSignal.app === 'ie' ? 'edge' : externalOpenAppSignal.app;
    if (mapped in windows) {
      focusAndOpenApp(mapped as Win10AppId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOpenAppSignal]);

  useEffect(() => {
    if (!externalCloseAppSignal) return;
    const mapped = externalCloseAppSignal.app === 'ie' ? 'edge' : externalCloseAppSignal.app;
    if (mapped in windows) {
      closeApp(mapped as Win10AppId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalCloseAppSignal]);

  const minimizeApp = (id: Win10AppId) => {
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true }
    }));
  };

  const minimizeAllApps = () => {
    setWindows(prev => {
      const next = { ...prev };
      (Object.keys(next) as Win10AppId[]).forEach(k => {
        if (next[k].isOpen) {
          next[k] = { ...next[k], isMinimized: true };
        }
      });
      return next;
    });
    setStartOpen(false);
    setSearchFlyoutOpen(false);
    setContextMenu(null);
    showToast('Show Desktop');
  };

  const toggleMaximizeApp = (id: Win10AppId) => {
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

  const snapWindow = (id: Win10AppId, side: 'left' | 'right') => {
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

  const closeApp = (id: Win10AppId) => {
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
      (Object.keys(next) as Win10AppId[]).forEach(k => {
        if (next[k].isOpen && !next[k].isMinimized) {
          zCursor += 1;
          next[k] = {
            ...next[k],
            isMaximized: false,
            snapSide: null,
            x: 132 + offset * 24,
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

  const toggleTaskbarApp = (id: Win10AppId) => {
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
    if (trimmed === 'chrome://newtab' || trimmed === 'edge://newtab') return trimmed;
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

  const navigateBrowser = (browser: 'chrome' | 'edge', rawUrl: string) => {
    const normalized = normalizeBrowserUrl(rawUrl);
    if (browser === 'chrome') {
      const next = [...chromeHistory.slice(0, chromeIdx + 1), normalized];
      setChromeHistory(next);
      setChromeIdx(next.length - 1);
    } else {
      const next = [...edgeHistory.slice(0, edgeIdx + 1), normalized];
      setEdgeHistory(next);
      setEdgeIdx(next.length - 1);
    }
    playBlockSnapSound();
  };

  const openGoogleChrome = (queryOrUrl?: string) => {
    const target = queryOrUrl
      ? /^https?:\/\//i.test(queryOrUrl)
        ? queryOrUrl
        : `https://www.google.com/search?q=${encodeURIComponent(queryOrUrl)}`
      : 'https://www.google.com/';
    navigateBrowser('chrome', target);
    focusAndOpenApp('chrome');
  };

  const openYoutubeChrome = (query?: string) => {
    const target = query
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
      : 'https://www.youtube.com/';
    navigateBrowser('chrome', target);
    focusAndOpenApp('chrome');
  };

  const handleSaveWin10Password = (nextPass: string, nextHint: string) => {
    setWin10Password(nextPass);
    setWin10PasswordHint(nextHint);
    try {
      localStorage.setItem(WIN10_PASSWORD_KEY, nextPass);
      localStorage.setItem(WIN10_PASSWORD_HINT_KEY, nextHint);
    } catch {
      // ignore
    }
    showToast(nextPass ? 'Windows 10 sign-in password saved' : 'Windows 10 password removed');
  };

  const lockWin10Screen = () => {
    setStartOpen(false);
    setSearchFlyoutOpen(false);
    setActionCenterOpen(false);
    setPowerMenuOpen(false);
    setLoginPassInput('');
    setLoginError(null);
    setShowPassHint(false);
    setPowerState('welcome');
  };

  const handleSavePicture = (drawing: SavedPaintDrawing) => {
    setSavedDrawings(prev => {
      const next = [drawing, ...prev].slice(0, 12);
      try {
        localStorage.setItem(WIN10_PAINT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    showToast(`Saved ${drawing.name} to Pictures`);
  };

  const launchAlias = (rawCmd: string): boolean => {
    const cmd = rawCmd.trim().toLowerCase();
    const map: Record<string, Win10AppId> = {
      dolox: 'player',
      roblox: 'player',
      player: 'player',
      studio: 'studio',
      chrome: 'chrome',
      google: 'chrome',
      edge: 'edge',
      msedge: 'edge',
      docs: 'gdocs',
      gdocs: 'gdocs',
      gmail: 'gmail',
      mail: 'gmail',
      sticky: 'sticky',
      snip: 'snipping',
      paint: 'paint',
      mspaint: 'paint',
      minesweeper: 'minesweeper',
      calc: 'calc',
      calculator: 'calc',
      cmd: 'cmd',
      powershell: 'cmd',
      media: 'mediaplayer',
      taskmgr: 'taskmgr',
      settings: 'settings',
      control: 'settings',
      store: 'store',
      weather: 'weather',
      clock: 'clock',
      computer: 'computer',
      explorer: 'documents',
      documents: 'documents',
      notepad: 'notepad',
      recycle: 'recycle'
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

  const openWindowsList = (Object.values(windows) as Win10WindowState[]).filter(w => w.isOpen);
  const highestVisibleZ = Math.max(
    0,
    ...openWindowsList.filter(w => !w.isMinimized).map(w => w.z)
  );

  const shortcuts: { key?: string; id: Win10AppId; label: string; icon: React.ReactNode; bg: string; onOpen?: () => void }[] = [
    {
      id: 'player',
      label: `DOLOX (${year})`,
      icon: <Play size={18} className="text-white fill-white" />,
      bg: 'bg-[#e61c24]'
    },
    {
      id: 'studio',
      label: 'DOLOX Studio',
      icon: <Wrench size={18} className="text-white" />,
      bg: 'bg-[#0078d7]'
    },
    {
      id: 'chrome',
      label: 'Google Chrome',
      icon: (
        <span
          className="font-black text-lg leading-none"
          style={{ fontFamily: 'Georgia, Times, serif', color: '#1a73e8' }}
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
      icon: <Tv size={18} className="text-white" />,
      bg: 'bg-[#cc0000]',
      onOpen: () => openYoutubeChrome()
    },
    {
      id: 'gdocs',
      label: 'Google Docs',
      icon: <FileText size={18} className="text-white" />,
      bg: 'bg-[#1a73e8]'
    },
    {
      id: 'gmail',
      label: 'Gmail',
      icon: <Mail size={18} className="text-white" />,
      bg: 'bg-[#d93025]'
    },
    {
      id: 'chat',
      label: 'Chat',
      icon: <MessageSquare size={18} className="text-white" />,
      bg: 'bg-[#0078d7]'
    },
    {
      id: 'edge',
      label: 'Microsoft Edge',
      icon: <Globe size={18} className="text-white" />,
      bg: 'bg-[#0063b1]'
    },
    {
      id: 'computer',
      label: 'This PC',
      icon: <Monitor size={18} className="text-white" />,
      bg: 'bg-[#334155]'
    },
    {
      id: 'documents',
      label: 'File Explorer',
      icon: <Folder size={18} className="text-amber-100" />,
      bg: 'bg-[#d97706]'
    },
    {
      id: 'store',
      label: 'Store (4,000 Apps)',
      icon: <ShoppingBag size={18} className="text-white" />,
      bg: 'bg-[#0284c7]'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings size={18} className="text-white" />,
      bg: 'bg-[#475569]'
    },
    {
      id: 'weather',
      label: 'Weather',
      icon: <Sun size={18} className="text-amber-200" />,
      bg: 'bg-[#0369a1]'
    },
    {
      id: 'sticky',
      label: 'Sticky Notes',
      icon: <StickyNote size={18} className="text-amber-950" />,
      bg: 'bg-[#facc15]'
    },
    {
      id: 'snipping',
      label: 'Snip & Sketch',
      icon: <Camera size={18} className="text-white" />,
      bg: 'bg-[#e11d48]'
    },
    {
      id: 'paint',
      label: 'Paint',
      icon: <Palette size={18} className="text-white" />,
      bg: 'bg-[#db2777]'
    },
    {
      id: 'minesweeper',
      label: 'Minesweeper',
      icon: <Bomb size={18} className="text-white" />,
      bg: 'bg-[#dc2626]'
    },
    {
      id: 'calc',
      label: 'Calculator',
      icon: <Calculator size={18} className="text-white" />,
      bg: 'bg-[#0ea5e9]'
    },
    {
      id: 'cmd',
      label: 'PowerShell',
      icon: <Terminal size={18} className="text-sky-200" />,
      bg: 'bg-[#012456]'
    },
    {
      id: 'recycle',
      label: 'Recycle Bin',
      icon: <Trash2 size={18} className="text-white" />,
      bg: 'bg-[#1d4ed8]'
    }
  ];

  const renderWin10Wallpaper = () => {
    if (wallpaper === 'mountain_dawn') {
      return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="w10MtnSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#w10MtnSky)" />
          <path d="M0,690 L380,450 L740,620 L1120,410 L1440,590 L1440,900 L0,900 Z" fill="#1e293b" opacity="0.88" />
          <path d="M0,760 L480,580 L940,700 L1440,550 L1440,900 L0,900 Z" fill="#090d16" />
        </svg>
      );
    }

    if (wallpaper === 'fluent_ocean') {
      return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="w10Ocean" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#082f49" />
              <stop offset="50%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#w10Ocean)" />
          <path d="M0,380 C440,220 960,560 1440,310 L1440,900 L0,900 Z" fill="#0369a1" opacity="0.55" />
          <path d="M0,560 C520,420 920,690 1440,490 L1440,900 L0,900 Z" fill="#075985" opacity="0.65" />
        </svg>
      );
    }

    if (wallpaper === 'midnight_grid') {
      return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <rect width="1440" height="900" fill="#090d16" />
          <radialGradient id="w10MidGlow" cx="65%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#090d16" stopOpacity="0" />
          </radialGradient>
          <rect width="1440" height="900" fill="url(#w10MidGlow)" />
        </svg>
      );
    }

    // Default: Iconic Windows 10 Hero Blue Light-Beam Window Wallpaper
    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <radialGradient id="w10HeroGlow" cx="62%" cy="48%" r="60%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.88" />
            <stop offset="38%" stopColor="#0369a1" stopOpacity="0.85" />
            <stop offset="75%" stopColor="#071a3d" />
            <stop offset="100%" stopColor="#030b1a" />
          </radialGradient>
          <linearGradient id="w10Pane" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#w10HeroGlow)" />
        {/* Light rays */}
        <polygon points="810,435 1440,120 1440,360" fill="#38bdf8" opacity="0.22" />
        <polygon points="810,435 1440,420 1440,720" fill="#0ea5e9" opacity="0.18" />
        <polygon points="560,440 140,860 440,900" fill="#0284c7" opacity="0.14" />
        {/* Perspective Windows 10 4-pane luminous window */}
        <g opacity="0.85">
          <polygon points="620,305 785,260 785,432 620,435" fill="url(#w10Pane)" />
          <polygon points="805,255 1030,195 1030,426 805,431" fill="url(#w10Pane)" />
          <polygon points="620,455 785,452 785,624 620,582" fill="url(#w10Pane)" />
          <polygon points="805,450 1030,446 1030,680 805,629" fill="url(#w10Pane)" />
        </g>
      </svg>
    );
  };

  const renderWindowBody = (id: Win10AppId) => {
    if (id === 'player') {
      if (active3DApp !== 'player') {
        return (
          <div
            onClick={() => focusAndOpenApp('player')}
            className="w-full h-full bg-[#0f172a] text-white flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <div className="text-base font-bold mb-2">DOLOX Player Paused</div>
            <p className="text-xs text-slate-300 max-w-sm mb-4">
              DOLOX Studio currently holds the 3D viewport. Click to switch back to DOLOX Player ({year}).
            </p>
            <button
              className="px-4 py-2 rounded text-xs font-bold shadow text-white"
              style={{ backgroundColor: accentColor }}
            >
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
              Click below to activate DOLOX Studio ({year}) inside this Windows 10 window.
            </p>
            <button
              className="px-4 py-2 text-white rounded text-xs font-bold shadow"
              style={{ backgroundColor: accentColor }}
            >
              Resume DOLOX Studio
            </button>
          </div>
        );
      }
      return <div className="relative w-full h-full overflow-hidden">{studioContent}</div>;
    }

    if (id === 'chrome' || id === 'edge') {
      const isChrome = id === 'chrome';
      const hist = isChrome ? chromeHistory : edgeHistory;
      const idx = isChrome ? chromeIdx : edgeIdx;
      return (
        <Win10GoogleBrowser
          mode={isChrome ? 'chrome' : 'edge'}
          year={year}
          username={username}
          currentUrl={hist[idx] || (isChrome ? 'https://www.google.com/' : defaultDoloxUrl)}
          refreshNonce={browserRefreshNonce}
          canGoBack={idx > 0}
          canGoForward={idx < hist.length - 1}
          savedDrawings={savedDrawings}
          onNavigate={url => navigateBrowser(isChrome ? 'chrome' : 'edge', url)}
          onBack={() => {
            if (idx > 0) {
              if (isChrome) setChromeIdx(idx - 1);
              else setEdgeIdx(idx - 1);
            }
          }}
          onForward={() => {
            if (idx < hist.length - 1) {
              if (isChrome) setChromeIdx(idx + 1);
              else setEdgeIdx(idx + 1);
            }
          }}
          onRefresh={() => {
            setBrowserRefreshNonce(n => n + 1);
            playBlockSnapSound();
            showToast('Page refreshed');
          }}
          onHome={() =>
            navigateBrowser(isChrome ? 'chrome' : 'edge', isChrome ? 'https://www.google.com/' : defaultDoloxUrl)
          }
          onOpenAuth={onOpenAuth}
          onLaunchMapInPlayer={mapId => {
            onLaunchMapInPlayer(mapId);
            focusAndOpenApp('player');
          }}
          onOpenWin10App={(target: XPGoogleTargetApp) => {
            if (target === 'display' || target === 'control') focusAndOpenApp('settings');
            else focusAndOpenApp(target);
          }}
          websiteContent={websiteContent}
          onSavedToast={showToast}
        />
      );
    }

    if (id === 'gdocs') return <GoogleDocsMiniApp onSavedToast={showToast} />;
    if (id === 'gmail') return <GoogleGmailMiniApp username={username} onSavedToast={showToast} />;
    if (id === 'sticky') return <StickyNotesApp />;
    if (id === 'snipping') return <SnippingToolApp year={year} onSaveSnip={handleSavePicture} />;
    if (id === 'paint') return <MSPaintApp onSavePicture={handleSavePicture} />;
    if (id === 'minesweeper') return <MinesweeperApp />;
    if (id === 'calc') return <CalculatorApp />;
    if (id === 'mediaplayer') return <MediaPlayerApp volume={volumeLevel} isMuted={isMuted} />;
    if (id === 'weather') return <Win10WeatherNewsApp year={year} />;
    if (id === 'clock') return <Win10AlarmsClockApp />;

    if (id === 'store') {
      return (
        <Win10StoreApp
          year={year}
          onLaunchApp={app => {
            if (app === 'chrome_docs') {
              focusAndOpenApp('gdocs');
            } else if (app in windows) {
              focusAndOpenApp(app as Win10AppId);
            }
          }}
          onLaunchMap={mapId => {
            onLaunchMapInPlayer(mapId);
            focusAndOpenApp('player');
          }}
          onOpenGoogle={q => openGoogleChrome(q)}
          onToast={showToast}
        />
      );
    }

    if (id === 'settings') {
      return (
        <Win10SettingsApp
          year={year}
          username={username}
          wallpaper={wallpaper}
          onChangeWallpaper={wp => {
            setWallpaper(wp);
            try {
              localStorage.setItem(WIN10_WALLPAPER_KEY, wp);
            } catch {
              // ignore
            }
            showToast('Updated desktop wallpaper');
          }}
          accentColor={accentColor}
          onChangeAccent={color => {
            setAccentColor(color);
            try {
              localStorage.setItem(WIN10_ACCENT_KEY, color);
            } catch {
              // ignore
            }
          }}
          darkMode={darkMode}
          onToggleDarkMode={() => {
            const next = !darkMode;
            setDarkMode(next);
            try {
              localStorage.setItem(WIN10_DARK_KEY, String(next));
            } catch {
              // ignore
            }
          }}
          showSearchBox={showSearchBox}
          onToggleSearchBox={() => {
            const next = !showSearchBox;
            setShowSearchBox(next);
            try {
              localStorage.setItem(WIN10_SEARCHBOX_KEY, String(next));
            } catch {
              // ignore
            }
          }}
          password={win10Password}
          passwordHint={win10PasswordHint}
          onSavePassword={handleSaveWin10Password}
          onLockScreen={lockWin10Screen}
          volumeLevel={volumeLevel}
          isMuted={isMuted}
          onChangeVolume={v => {
            setIsMuted(false);
            setVolumeLevel(v);
          }}
          onToggleMute={() => setIsMuted(m => !m)}
        />
      );
    }

    if (id === 'cmd') {
      return (
        <CmdPromptApp
          year={year}
          username={username}
          onLaunchApp={alias => {
            if (!launchAlias(alias)) showToast(`Unknown command: ${alias}`);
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
          onSwitchTo={t => focusAndOpenApp(t as Win10AppId)}
          onEndTask={t => closeApp(t as Win10AppId)}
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
          <div className="px-3 py-1.5 bg-[#f8fafc] border-b border-slate-200 flex items-center gap-2 text-[11px]">
            <button
              onClick={() => setComputerView('pc')}
              className="hover:underline font-semibold text-[#0078d7]"
            >
              This PC
            </button>
            <ChevronRight size={12} className="text-slate-400" />
            <span className="font-semibold">
              {computerView === 'dolox' ? `Local Disk (C:) > Program Files > DOLOX ${year}` : 'Folders & Drives'}
            </span>
          </div>

          <div className="flex-1 flex min-h-0">
            <div className="hidden sm:flex flex-col w-40 bg-[#f8fafc] border-r border-slate-200 p-2 gap-1">
              <div className="text-[10px] font-bold uppercase text-slate-400 px-1 mb-0.5">Quick access</div>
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
                <Search size={13} className="text-[#1a73e8]" />
                <span>Google Chrome</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('gdocs')}
                className="text-left px-2 py-1 rounded hover:bg-sky-50 flex items-center gap-1.5"
              >
                <FileText size={13} className="text-[#1a73e8]" />
                <span>Google Docs</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('settings')}
                className="text-left px-2 py-1 rounded hover:bg-sky-50 flex items-center gap-1.5"
              >
                <Settings size={13} className="text-slate-600" />
                <span>Settings</span>
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              {computerView === 'pc' ? (
                <div className="space-y-4">
                  <div className="font-bold text-slate-700 border-b border-slate-200 pb-1">
                    Devices and drives (1)
                  </div>
                  <button
                    onClick={() => setComputerView('dolox')}
                    className="w-full max-w-xs p-2.5 rounded border border-slate-200 hover:border-[#0078d7] hover:bg-sky-50 flex items-center gap-3 text-left"
                  >
                    <HardDrive size={28} className="text-slate-600 shrink-0" />
                    <div className="flex-1">
                      <div className="font-bold">Windows (C:)</div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden mt-1">
                        <div className="h-full w-2/5" style={{ backgroundColor: accentColor }} />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">312 GB free of 500 GB</div>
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
                    <Wrench size={18} className="text-[#0078d7]" />
                    <div>
                      <div className="font-bold">DoloxStudio.exe</div>
                      <div className="text-[10px] text-slate-500">Builder IDE</div>
                    </div>
                  </button>
                  <button
                    onClick={() => openGoogleChrome()}
                    className="p-2.5 rounded border border-slate-200 hover:bg-sky-50 flex items-center gap-2 text-left"
                  >
                    <Search size={18} className="text-[#1a73e8]" />
                    <div>
                      <div className="font-bold">chrome.exe</div>
                      <div className="text-[10px] text-slate-500">Google Workspace</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (id === 'chat') {
      return <WindowsChatApp os="win10" username={username} />;
    }

    if (id === 'notepad') {
      return (
        <textarea
          value={notepadText}
          onChange={e => {
            const val = e.target.value;
            setNotepadText(val);
            try {
              localStorage.setItem(WIN10_NOTEPAD_KEY, val);
            } catch {
              // ignore
            }
          }}
          className="w-full h-full p-3 bg-white text-slate-900 font-mono text-xs resize-none focus:outline-none"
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
          {recycleItems.length > 0 ? (
            <button
              onClick={() => {
                setRecycleItems([]);
                playBlockSnapSound();
                showToast('Recycle Bin emptied');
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
                className="px-2 py-0.5 rounded bg-[#0078d7] text-white font-semibold text-[11px]"
              >
                Restore
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Shutdown Screen
  if (powerState === 'shutdown') {
    return (
      <div className="w-full h-full bg-[#030b1a] text-white flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="max-w-md space-y-4">
          <div className="text-2xl font-bold text-sky-300">Windows 10 is powered off</div>
          <p className="text-xs text-slate-300">
            Windows 10 Pro ({year}) — Session saved
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setPowerState('welcome');
                if (!isMuted) playWin10StartupSound(volumeLevel / 100);
              }}
              className="px-5 py-2.5 rounded bg-[#0078d7] hover:bg-[#1a8ae8] text-white font-bold text-xs shadow-lg flex items-center gap-2"
            >
              <Power size={14} />
              <span>Power On Windows 10</span>
            </button>
            <button
              onClick={onExitWin10}
              className="px-4 py-2.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-600"
            >
              Exit to 3D Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Windows 10 Lock & Sign-In Screen
  if (powerState === 'welcome') {
    const handleWin10Login = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!win10Password || loginPassInput === win10Password) {
        setLoginError(null);
        setShowPassHint(false);
        setLoginPassInput('');
        setPowerState('desktop');
        if (!isMuted) playWin10StartupSound(volumeLevel / 100);
        showToast(`Signed in as ${username}`);
      } else {
        if (!isMuted) playXpErrorSound(volumeLevel / 100);
        setLoginError('The password is incorrect. Try again.');
      }
    };

    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden text-white">
        {renderWin10Wallpaper()}
        <div className="absolute inset-0 bg-slate-950/35 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center gap-4 p-6 w-full max-w-sm">
          <WindowsProfileAvatar
            os="win10"
            className="w-24 h-24 rounded-full bg-[#f5cd2f] border-4 border-white/75 flex items-center justify-center font-black text-3xl text-slate-900 shadow-2xl"
            onChanged={() => showToast('Windows 10 profile picture updated!')}
            onError={msg => showToast(msg)}
          />

          <div className="text-center">
            <div className="text-2xl font-semibold drop-shadow">{username}</div>
            <div className="text-xs text-sky-100/90 mt-0.5 flex items-center justify-center gap-1">
              {win10Password ? (
                <>
                  <Lock size={11} />
                  <span>Locked · Enter Windows 10 password</span>
                </>
              ) : (
                <span>Windows 10 Pro ({year})</span>
              )}
            </div>
          </div>

          {win10Password ? (
            <form onSubmit={handleWin10Login} className="w-full space-y-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  value={loginPassInput}
                  onChange={e => {
                    setLoginPassInput(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  autoFocus
                  placeholder="Password or PIN"
                  className="flex-1 bg-white/95 text-slate-900 border border-white/60 rounded-xs px-3 py-2 text-sm shadow-inner focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                <button
                  type="submit"
                  title="Sign in"
                  className="w-10 h-10 rounded-xs border border-white/50 flex items-center justify-center shadow-lg hover:brightness-110 shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassHint(prev => !prev)}
                  title="Password hint"
                  className="w-10 h-10 rounded-xs bg-slate-900/65 hover:bg-slate-800/80 border border-white/40 flex items-center justify-center shadow shrink-0"
                >
                  <HelpCircle size={15} />
                </button>
              </div>

              {showPassHint && (
                <div className="bg-slate-950/85 border border-sky-300/60 rounded px-3 py-2 text-xs text-sky-100 shadow-lg">
                  <strong>Hint:</strong> {win10PasswordHint || 'Check Settings -> Accounts & Lock'}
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
              onClick={() => handleWin10Login()}
              className="px-7 py-2 rounded-xs border border-white/50 font-semibold text-sm shadow-lg hover:brightness-110"
              style={{ backgroundColor: accentColor }}
            >
              Sign in
            </button>
          )}

          {onOpenAuth && (
            <button
              onClick={() => {
                setPowerState('desktop');
                onOpenAuth();
              }}
              className="px-4 py-1.5 rounded-xs bg-slate-950/55 hover:bg-slate-900/80 border border-white/30 text-xs font-semibold"
            >
              DOLOX Sign Up
            </button>
          )}
        </div>

        <div className="relative z-10 w-full px-6 pb-5 pt-2 flex items-center justify-between text-xs mt-auto">
          <div className="font-semibold text-white/90 tabular-nums">
            {nowDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} ·{' '}
            {nowDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPowerState('shutdown')}
              className="px-3 py-1.5 rounded-xs bg-red-600/90 hover:bg-red-500 border border-white/30 font-semibold flex items-center gap-1.5"
            >
              <Power size={13} />
              <span>Power off</span>
            </button>
            <button
              onClick={onExitWin10}
              className="px-3 py-1.5 rounded-xs bg-slate-900/75 hover:bg-slate-800 border border-white/30"
            >
              Exit Windows 10
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredSearchApps = shortcuts.filter(
    s => !taskSearch.trim() || s.label.toLowerCase().includes(taskSearch.trim().toLowerCase())
  );

  const taskbarShellClass = darkMode
    ? 'bg-[#101216]/95 border-t border-white/15 text-white'
    : 'bg-[#e6ecf5]/95 border-t border-slate-300 text-slate-900';

  const startSurfaceClass = darkMode
    ? 'bg-[#1b1f26]/98 border-white/15 text-white'
    : 'bg-[#f3f6fa]/98 border-slate-300 text-slate-900';

  return (
    <div
      ref={desktopRef}
      onClick={() => {
        if (startOpen) setStartOpen(false);
        if (searchFlyoutOpen) setSearchFlyoutOpen(false);
        if (actionCenterOpen) setActionCenterOpen(false);
        if (powerMenuOpen) setPowerMenuOpen(false);
        if (contextMenu) setContextMenu(null);
        if (trayPopover !== 'none') setTrayPopover('none');
        setSelectedIcon(null);
      }}
      onContextMenu={e => {
        if ((e.target as HTMLElement).closest('[data-win10-window="true"]')) return;
        e.preventDefault();
        const rect = desktopRef.current?.getBoundingClientRect();
        const x = rect ? Math.min(rect.width - 220, Math.max(8, e.clientX - rect.left)) : 120;
        const y = rect ? Math.min(rect.height - 230, Math.max(8, e.clientY - rect.top)) : 120;
        setContextMenu({ x, y });
        setStartOpen(false);
        setSearchFlyoutOpen(false);
      }}
      className="relative w-full h-full overflow-hidden select-none bg-[#030b1a]"
    >
      {renderWin10Wallpaper()}
      {nightLight && (
        <div className="absolute inset-0 bg-amber-500/15 pointer-events-none z-[5]" />
      )}

      {/* Desktop Shortcuts Grid */}
      <div className="relative z-10 p-2.5 h-[calc(100%-40px)] pointer-events-none">
        <div className="grid grid-cols-4 sm:grid-flow-col sm:grid-rows-7 gap-1.5 sm:gap-2 w-full sm:w-fit pointer-events-auto">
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
                className={`w-full sm:w-20 flex flex-col items-center gap-1 p-1 rounded-xs border transition text-center ${
                  isSel
                    ? 'bg-sky-400/35 border-sky-200/75'
                    : 'border-transparent hover:bg-white/15 hover:border-white/25'
                }`}
              >
                <div className={`w-9 h-9 rounded-sm shadow-lg border border-white/30 flex items-center justify-center ${sc.bg}`}>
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
      </div>

      {/* Desktop Right-Click Context Menu */}
      {contextMenu && (
        <div
          onClick={e => e.stopPropagation()}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="absolute z-50 w-56 bg-[#242830] border border-white/20 shadow-2xl py-1 text-xs text-white rounded-xs"
        >
          <button
            onClick={() => {
              setContextMenu(null);
              playBlockSnapSound();
              showToast('Desktop refreshed');
            }}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => {
              setContextMenu(null);
              openGoogleChrome();
            }}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
          >
            <Search size={12} className="text-sky-400" />
            <span>Open Google Chrome</span>
          </button>
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('gdocs');
            }}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
          >
            <FileText size={12} className="text-sky-400" />
            <span>New Google Doc</span>
          </button>
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('sticky');
            }}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
          >
            <StickyNote size={12} className="text-amber-300" />
            <span>New Sticky Note</span>
          </button>
          <button
            onClick={cascadeOpenWindows}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
          >
            <Layers size={12} />
            <span>Cascade Windows</span>
          </button>
          <button
            onClick={minimizeAllApps}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
          >
            <Monitor size={12} />
            <span>Show Desktop</span>
          </button>
          <div className="border-t border-white/15 my-1" />
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('settings');
            }}
            className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left font-semibold"
          >
            <Settings size={12} />
            <span>Personalize &amp; Display</span>
          </button>
        </div>
      )}

      {/* Task View Overlay */}
      {taskViewOpen && (
        <div
          onClick={() => setTaskViewOpen(false)}
          className="absolute inset-0 bottom-10 z-40 bg-slate-950/85 p-6 overflow-y-auto"
        >
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex items-center justify-between text-white">
              <div className="font-bold text-base">Task View — Open Windows ({openWindowsList.length})</div>
              <button
                onClick={() => setTaskViewOpen(false)}
                className="px-3 py-1 rounded bg-white/15 hover:bg-white/25 text-xs font-semibold"
              >
                Close
              </button>
            </div>
            {openWindowsList.length === 0 ? (
              <div className="text-slate-300 text-xs">No windows currently open.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {openWindowsList.map(w => (
                  <div
                    key={w.id}
                    onClick={e => {
                      e.stopPropagation();
                      focusAndOpenApp(w.id);
                    }}
                    className="p-3 rounded border border-white/20 bg-slate-900 hover:border-sky-400 cursor-pointer flex items-center justify-between gap-2 text-white"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs truncate">{w.title}</div>
                      <div className="text-[10px] text-slate-400">
                        {w.isMinimized ? 'Minimized' : 'Active'}
                      </div>
                    </div>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        closeApp(w.id);
                      }}
                      className="p-1 rounded hover:bg-red-600 text-slate-300 hover:text-white"
                      title="Close window"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Windows 10 Flat Modern Windows */}
      {(Object.values(windows) as Win10WindowState[]).map(win => {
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
            data-win10-window="true"
            onPointerDown={() => focusAndOpenApp(win.id)}
            className={`absolute flex flex-col shadow-2xl overflow-hidden ${posClass}`}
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
              border: `1px solid ${isActive ? accentColor : 'rgba(100,116,139,0.5)'}`,
              backgroundColor: '#ffffff'
            }}
          >
            {/* Windows 10 Clean Flat Title Bar */}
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
              className="h-7 pl-2.5 flex items-center justify-between select-none cursor-move shrink-0 border-b"
              style={{
                backgroundColor: isActive ? (darkMode ? '#1e2229' : '#ffffff') : '#f1f5f9',
                color: isActive ? (darkMode ? '#f8fafc' : '#0f172a') : '#64748b',
                borderColor: darkMode && isActive ? 'rgba(255,255,255,0.1)' : '#e2e8f0'
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <span className="text-xs font-medium truncate">{win.title}</span>
              </div>

              <div className="flex items-center h-full shrink-0">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    snapWindow(win.id, 'left');
                  }}
                  title="Snap Left"
                  className="hidden sm:flex w-7 h-full hover:bg-black/10 items-center justify-center text-[10px]"
                >
                  ◧
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    snapWindow(win.id, 'right');
                  }}
                  title="Snap Right"
                  className="hidden sm:flex w-7 h-full hover:bg-black/10 items-center justify-center text-[10px]"
                >
                  ◨
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    minimizeApp(win.id);
                  }}
                  title="Minimize"
                  className="w-9 h-full hover:bg-black/10 flex items-center justify-center"
                >
                  <Minus size={11} />
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    toggleMaximizeApp(win.id);
                  }}
                  title="Maximize"
                  className="w-9 h-full hover:bg-black/10 flex items-center justify-center"
                >
                  <Square size={9} />
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    closeApp(win.id);
                  }}
                  title="Close"
                  className="w-10 h-full hover:bg-[#e81123] hover:text-white flex items-center justify-center transition-colors"
                >
                  <X size={12} />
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

      {/* Notification Toast */}
      {win10Toast && !quietHours && (
        <div className="absolute bottom-12 right-3 z-50 bg-[#1f242d] border border-white/20 rounded-xs px-3.5 py-2 text-xs font-medium text-white shadow-2xl pointer-events-none">
          {win10Toast}
        </div>
      )}

      {/* Action Center Drawer */}
      {actionCenterOpen && (
        <div
          onClick={e => e.stopPropagation()}
          className={`absolute top-0 bottom-10 right-0 z-50 w-72 border-l shadow-2xl p-3 flex flex-col justify-between text-xs ${startSurfaceClass}`}
        >
          <div className="space-y-2 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-bold text-sm">Action Center</span>
              <button
                onClick={() => setActionFeed([])}
                className="text-[11px] hover:underline"
                style={{ color: accentColor }}
              >
                Clear all
              </button>
            </div>
            {actionFeed.length === 0 ? (
              <div className="text-[11px] opacity-60 py-6 text-center">No new notifications</div>
            ) : (
              actionFeed.map((note, idx) => (
                <div
                  key={`${note}_${idx}`}
                  className={`p-2.5 rounded-xs border ${
                    darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="font-semibold">{note}</div>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-white/15 grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setWifiConnected(w => !w)}
              className="p-2 rounded-xs text-left font-semibold border border-white/15"
              style={wifiConnected ? { backgroundColor: accentColor, color: '#fff' } : undefined}
            >
              Wi-Fi: {wifiConnected ? 'On' : 'Off'}
            </button>
            <button
              onClick={() => {
                const next = !darkMode;
                setDarkMode(next);
                try {
                  localStorage.setItem(WIN10_DARK_KEY, String(next));
                } catch {
                  // ignore
                }
              }}
              className="p-2 rounded-xs text-left font-semibold border border-white/15"
              style={darkMode ? { backgroundColor: accentColor, color: '#fff' } : undefined}
            >
              Dark Theme
            </button>
            <button
              onClick={() => setNightLight(n => !n)}
              className="p-2 rounded-xs text-left font-semibold border border-white/15 flex items-center gap-1.5"
              style={nightLight ? { backgroundColor: accentColor, color: '#fff' } : undefined}
            >
              <Moon size={12} />
              <span>Night light</span>
            </button>
            <button
              onClick={() => setQuietHours(q => !q)}
              className="p-2 rounded-xs text-left font-semibold border border-white/15"
              style={quietHours ? { backgroundColor: accentColor, color: '#fff' } : undefined}
            >
              Focus Assist
            </button>
            <button
              onClick={() => focusAndOpenApp('settings')}
              className="p-2 rounded-xs text-left font-semibold border border-white/15 hover:bg-white/10"
            >
              All Settings
            </button>
            <button
              onClick={lockWin10Screen}
              className="p-2 rounded-xs text-left font-semibold border border-white/15 hover:bg-white/10"
            >
              Lock PC
            </button>
          </div>
        </div>
      )}

      {/* System Tray Popovers */}
      {trayPopover === 'network' && (
        <div
          onClick={e => e.stopPropagation()}
          className={`absolute bottom-11 right-20 z-50 w-60 border shadow-2xl p-3 text-xs space-y-2 ${startSurfaceClass}`}
        >
          <div className="font-bold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Wifi size={14} style={{ color: accentColor }} />
              <span>DOLOX Fiber 5G</span>
            </span>
            <span className="text-[10px] opacity-75">{wifiConnected ? 'Connected' : 'Off'}</span>
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => openGoogleChrome()}
              className="flex-1 py-1.5 rounded-xs text-white font-semibold"
              style={{ backgroundColor: accentColor }}
            >
              Open Google Chrome
            </button>
            <button
              onClick={() => setWifiConnected(w => !w)}
              className="px-2.5 py-1.5 rounded-xs border border-white/20"
            >
              {wifiConnected ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        </div>
      )}

      {trayPopover === 'volume' && (
        <div
          onClick={e => e.stopPropagation()}
          className={`absolute bottom-11 right-14 z-50 w-44 border shadow-2xl p-3 text-xs ${startSurfaceClass}`}
        >
          <div className="font-bold mb-2 flex items-center justify-between tabular-nums">
            <span>Speakers</span>
            <span>{isMuted ? 'Muted' : `${volumeLevel}%`}</span>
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
            className="w-full"
            style={{ accentColor }}
          />
          <label className="flex items-center gap-1.5 mt-2 text-[11px] cursor-pointer">
            <input type="checkbox" checked={isMuted} onChange={e => setIsMuted(e.target.checked)} />
            <span>Mute</span>
          </label>
        </div>
      )}

      {trayPopover === 'clock' && (
        <div
          onClick={e => e.stopPropagation()}
          className={`absolute bottom-11 right-2 z-50 w-60 border shadow-2xl p-3 text-xs ${startSurfaceClass}`}
        >
          <div className="font-mono text-xl font-bold tabular-nums">
            {nowDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="text-[11px] opacity-75 mb-2.5">
            {nowDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] border border-white/15 p-1.5 rounded-xs">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="font-bold opacity-60">{d}</div>
            ))}
            {Array.from({ length: 30 }, (_, i) => {
              const dNum = i + 1;
              const isToday = dNum === nowDate.getDate();
              return (
                <div
                  key={dNum}
                  className="py-0.5 rounded-xs tabular-nums font-semibold"
                  style={isToday ? { backgroundColor: accentColor, color: '#fff' } : undefined}
                >
                  {dNum}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cortana / Taskbar Search Flyout */}
      {searchFlyoutOpen && (
        <div
          onClick={e => e.stopPropagation()}
          className={`absolute bottom-10 left-1 sm:left-10 z-50 w-[330px] sm:w-[400px] border shadow-2xl p-3 space-y-3 text-xs ${startSurfaceClass}`}
        >
          <form
            onSubmit={e => {
              e.preventDefault();
              if (taskSearch.trim()) {
                openGoogleChrome(taskSearch.trim());
                setTaskSearch('');
              } else {
                openGoogleChrome();
              }
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={taskSearch}
              onChange={e => setTaskSearch(e.target.value)}
              placeholder="Search Google, Docs, or Windows 10 apps..."
              autoFocus
              className="flex-1 px-2.5 py-1.5 rounded-xs bg-white text-slate-900 border border-slate-300 text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xs text-white font-semibold shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              Google
            </button>
          </form>

          {taskSearch.trim() && (
            <button
              onClick={() => {
                openGoogleChrome(taskSearch.trim());
                setTaskSearch('');
              }}
              className="w-full p-2 rounded-xs bg-white/10 hover:bg-white/20 flex items-center gap-2 text-left font-semibold"
            >
              <Search size={14} className="text-sky-400" />
              <span>Search Google for &ldquo;{taskSearch.trim()}&rdquo;</span>
            </button>
          )}

          <div>
            <div className="text-[10px] font-bold uppercase opacity-65 mb-1">Apps</div>
            <div className="max-h-52 overflow-y-auto space-y-0.5">
              {filteredSearchApps.slice(0, 8).map(sc => (
                <button
                  key={sc.key || sc.id}
                  onClick={() => (sc.onOpen ? sc.onOpen() : focusAndOpenApp(sc.id))}
                  className="w-full px-2 py-1.5 rounded-xs hover:bg-white/15 flex items-center gap-2 text-left"
                >
                  <span className={`w-5 h-5 rounded-xs flex items-center justify-center shrink-0 ${sc.bg}`}>
                    {sc.icon}
                  </span>
                  <span className="font-medium">{sc.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Windows 10 Fluent Start Menu with Live Tiles */}
      {startOpen && (
        <div
          onClick={e => e.stopPropagation()}
          className={`absolute bottom-10 left-0 z-50 w-[350px] sm:w-[520px] max-w-[98vw] border shadow-2xl grid grid-cols-[44px_170px_1fr] sm:grid-cols-[46px_190px_1fr] h-[390px] ${startSurfaceClass}`}
        >
          {/* Left Rail */}
          <div className="flex flex-col items-center justify-between py-2 border-r border-white/10">
            <div className="flex flex-col items-center gap-1.5">
              <WindowsProfileAvatar
                os="win10"
                title={`${username} — click to change profile picture`}
                className="w-7 h-7 rounded-full bg-[#f5cd2f] text-slate-950 font-black text-[10px] flex items-center justify-center"
                onChanged={() => showToast('Windows 10 profile picture updated!')}
                onError={msg => showToast(msg)}
              />
            </div>

            <div className="flex flex-col items-center gap-1 relative">
              <button
                onClick={() => focusAndOpenApp('documents')}
                title="Documents & Pictures"
                className="w-9 h-9 rounded-xs hover:bg-white/15 flex items-center justify-center"
              >
                <Folder size={15} />
              </button>
              <button
                onClick={() => focusAndOpenApp('settings')}
                title="Settings"
                className="w-9 h-9 rounded-xs hover:bg-white/15 flex items-center justify-center"
              >
                <Settings size={15} />
              </button>
              <button
                onClick={() => setPowerMenuOpen(p => !p)}
                title="Power"
                className="w-9 h-9 rounded-xs hover:bg-white/15 flex items-center justify-center"
              >
                <Power size={15} />
              </button>

              {powerMenuOpen && (
                <div className="absolute bottom-9 left-1 w-40 bg-[#242830] text-white border border-white/20 rounded-xs shadow-2xl py-1 text-xs z-50">
                  <button
                    onClick={lockWin10Screen}
                    className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
                  >
                    <Lock size={12} /> <span>Lock (Password)</span>
                  </button>
                  <button
                    onClick={lockWin10Screen}
                    className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
                  >
                    <LogOut size={12} /> <span>Sign out</span>
                  </button>
                  <button
                    onClick={() => {
                      setStartOpen(false);
                      setPowerMenuOpen(false);
                      setPowerState('welcome');
                      if (!isMuted) playWin10StartupSound(volumeLevel / 100);
                    }}
                    className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
                  >
                    <RotateCcw size={12} /> <span>Restart</span>
                  </button>
                  <button
                    onClick={() => setPowerState('shutdown')}
                    className="w-full px-3 py-1.5 hover:bg-white/15 flex items-center gap-2 text-left"
                  >
                    <Power size={12} /> <span>Shut down</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Middle App List */}
          <div className="p-2 overflow-y-auto border-r border-white/10 space-y-0.5 text-xs">
            <div className="text-[10px] font-bold uppercase opacity-60 px-2 pb-1">All Apps</div>
            {shortcuts.map(sc => (
              <button
                key={sc.key || sc.id}
                onClick={() => (sc.onOpen ? sc.onOpen() : focusAndOpenApp(sc.id))}
                className="w-full px-2 py-1.5 rounded-xs hover:bg-white/15 flex items-center gap-2 text-left"
              >
                <span className={`w-5 h-5 rounded-xs flex items-center justify-center shrink-0 ${sc.bg}`}>
                  {sc.icon}
                </span>
                <span className="truncate font-medium">{sc.label}</span>
              </button>
            ))}
          </div>

          {/* Right Live Tiles Grid */}
          <div className="p-2.5 overflow-y-auto space-y-2.5">
            <div className="text-[11px] font-bold opacity-80">Internet &amp; Google Work</div>
            <div className="grid grid-cols-2 gap-1.5 text-white text-xs font-semibold">
              <button
                onClick={() => openGoogleChrome()}
                className="p-2.5 h-16 bg-[#1a73e8] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Search size={16} />
                <span>Google Search</span>
              </button>
              <button
                onClick={() => openYoutubeChrome()}
                className="p-2.5 h-16 bg-[#cc0000] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Tv size={16} />
                <span>YouTube</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('gdocs')}
                className="p-2.5 h-16 bg-[#1557b0] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <FileText size={16} />
                <span>Google Docs</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('gmail')}
                className="p-2.5 h-16 bg-[#d93025] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Mail size={16} />
                <span>Gmail</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('chat')}
                className="p-2.5 h-16 bg-[#0078d7] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <MessageSquare size={16} />
                <span>DOLOX Chat</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('edge')}
                className="p-2.5 h-16 bg-[#0078d7] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Globe size={16} />
                <span>Microsoft Edge</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('player')}
                className="p-2.5 h-16 bg-[#e61c24] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Play size={16} className="fill-white" />
                <span>DOLOX ({year})</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('weather')}
                className="p-2.5 h-16 bg-[#0284c7] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Sun size={16} className="text-amber-300" />
                <span className="tabular-nums">74°F Sunny</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('store')}
                className="p-2.5 h-16 bg-[#0063b1] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <ShoppingBag size={16} />
                <span>Store</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('clock')}
                className="p-2.5 h-14 bg-[#334155] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Clock size={15} />
                <span>Stopwatch</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('settings')}
                className="p-2.5 h-14 bg-[#475569] hover:brightness-110 flex flex-col justify-between text-left"
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/15">
              <div className="flex items-center gap-1">
                {([2015] as RobloxYear[]).map(y => (
                  <button
                    key={y}
                    onClick={() => {
                      onSelectYear(y);
                      setStartOpen(false);
                    }}
                    className={`px-2 py-0.5 rounded-xs text-[10px] font-bold border ${
                      year === y
                        ? 'text-white border-white/60'
                        : 'border-white/20 opacity-75 hover:opacity-100'
                    }`}
                    style={year === y ? { backgroundColor: accentColor } : undefined}
                  >
                    Win 10 Era ({y})
                  </button>
                ))}
              </div>
              <button
                onClick={onExitWin10}
                className="text-[11px] hover:underline font-semibold"
                style={{ color: accentColor }}
              >
                Exit Win 10
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Windows 10 Taskbar */}
      <div
        onClick={e => e.stopPropagation()}
        className={`absolute bottom-0 inset-x-0 h-10 z-40 flex items-center justify-between ${taskbarShellClass}`}
      >
        <div className="flex items-center h-full min-w-0 flex-1 overflow-x-auto no-scrollbar">
          {/* Start Button */}
          <button
            onClick={() => {
              setStartOpen(s => !s);
              setSearchFlyoutOpen(false);
              setTaskViewOpen(false);
              setActionCenterOpen(false);
              setTrayPopover('none');
            }}
            title="Start"
            className="w-11 h-full flex items-center justify-center hover:bg-white/15 shrink-0"
          >
            <LayoutGrid size={16} style={{ color: startOpen ? accentColor : undefined }} />
          </button>

          {/* Cortana / Google Search Bar */}
          {showSearchBox ? (
            <button
              onClick={() => {
                setSearchFlyoutOpen(s => !s);
                setStartOpen(false);
                setTaskViewOpen(false);
              }}
              className={`hidden sm:flex items-center gap-2 h-full px-3 w-48 lg:w-56 border-r text-xs text-left shrink-0 ${
                darkMode
                  ? 'bg-white text-slate-700 border-white/15'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              <Search size={13} className="text-slate-500 shrink-0" />
              <span className="truncate opacity-80">Type here to search Google</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setSearchFlyoutOpen(s => !s);
                setStartOpen(false);
              }}
              title="Search"
              className="w-10 h-full flex items-center justify-center hover:bg-white/15 shrink-0"
            >
              <Search size={15} />
            </button>
          )}

          {/* Task View Button */}
          <button
            onClick={() => {
              setTaskViewOpen(t => !t);
              setStartOpen(false);
              setSearchFlyoutOpen(false);
            }}
            title="Task View"
            className="w-10 h-full flex items-center justify-center hover:bg-white/15 shrink-0"
          >
            <Layers size={15} />
          </button>

          {/* Pinned + Open Apps */}
          {(['chrome', 'edge', 'gdocs', 'gmail', 'chat', 'player', 'studio', 'settings'] as Win10AppId[])
            .concat(
              openWindowsList
                .map(w => w.id)
                .filter(id => !['chrome', 'edge', 'gdocs', 'gmail', 'chat', 'player', 'studio', 'settings'].includes(id))
            )
            .map(id => {
              const w = windows[id];
              const isActive = w.isOpen && !w.isMinimized && w.z === highestVisibleZ;
              const shortLabel =
                id === 'chrome'
                  ? 'Chrome'
                  : id === 'edge'
                  ? 'Edge'
                  : id === 'gdocs'
                  ? 'Docs'
                  : id === 'gmail'
                  ? 'Gmail'
                  : id === 'chat'
                  ? 'Chat'
                  : id === 'player'
                  ? 'DOLOX'
                  : id === 'studio'
                  ? 'Studio'
                  : w.title.split(' ')[0];
              const sc = shortcuts.find(s => s.id === id);

              return (
                <button
                  key={id}
                  onClick={() => toggleTaskbarApp(id)}
                  className={`relative h-full px-2.5 flex items-center gap-1.5 text-xs font-medium shrink-0 transition ${
                    isActive
                      ? 'bg-white/15'
                      : w.isOpen
                      ? 'bg-white/5 hover:bg-white/15'
                      : 'hover:bg-white/10 opacity-85 hover:opacity-100'
                  }`}
                  title={w.title}
                >
                  <span className={`w-4 h-4 rounded-xs flex items-center justify-center shrink-0 ${sc?.bg || 'bg-slate-600'}`}>
                    {sc?.icon || <Monitor size={12} />}
                  </span>
                  <span className="hidden md:inline max-w-[72px] truncate">{shortLabel}</span>
                  {w.isOpen && (
                    <span
                      className="absolute bottom-0 left-1 right-1 h-0.5"
                      style={{
                        backgroundColor: isActive ? accentColor : 'rgba(148,163,184,0.8)'
                      }}
                    />
                  )}
                </button>
              );
            })}
        </div>

        {/* System Tray */}
        <div className="flex items-center h-full shrink-0 text-[11px]">
          <button
            onClick={() => setTrayPopover(p => (p === 'network' ? 'none' : 'network'))}
            title="Internet access"
            className="w-8 h-full flex items-center justify-center hover:bg-white/15"
          >
            <Wifi size={13} className={wifiConnected ? '' : 'opacity-40'} />
          </button>
          <button
            onClick={() => setTrayPopover(p => (p === 'volume' ? 'none' : 'volume'))}
            title="Volume"
            className="w-8 h-full flex items-center justify-center hover:bg-white/15"
          >
            {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
          <button
            onClick={() => setTrayPopover(p => (p === 'clock' ? 'none' : 'clock'))}
            className="h-full px-2 hover:bg-white/15 flex flex-col justify-center items-end leading-tight tabular-nums"
          >
            <span>{nowDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
            <span className="text-[10px] opacity-80">
              {nowDate.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' })}
            </span>
          </button>
          <button
            onClick={() => {
              setActionCenterOpen(a => !a);
              setStartOpen(false);
              setSearchFlyoutOpen(false);
              setTrayPopover('none');
            }}
            title="Action Center"
            className="w-9 h-full flex items-center justify-center hover:bg-white/15"
          >
            <MessageSquare size={14} />
          </button>
          <button
            onClick={minimizeAllApps}
            title="Show desktop"
            className="w-2 h-full border-l border-white/20 hover:bg-white/25"
          />
        </div>
      </div>
    </div>
  );
};
