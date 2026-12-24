import React, { useState, useEffect, useRef } from 'react';
import { RobloxYear } from '../types/roblox';
import { WindowsProfileAvatar } from './WindowsProfileAvatar';
import { saveWindowsProfilePic } from '../utils/windowsProfilePicStorage';
import { WindowsChatApp } from './WindowsChatApp';
import {
  playOofSound,
  playBlockSnapSound,
  playToolEquipSound,
  playXpStartupSound,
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
import { RetroInternetContent } from './web/RetroInternetContent';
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
  RotateCw,
  Home,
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
  ShoppingBag,
  Tv,
  BookOpen,
  MessageSquare
} from 'lucide-react';

export type XPAppId =
  | 'player'
  | 'studio'
  | 'ie'
  | 'store'
  | 'computer'
  | 'notepad'
  | 'recycle'
  | 'display'
  | 'minesweeper'
  | 'paint'
  | 'calc'
  | 'cmd'
  | 'mediaplayer'
  | 'taskmgr'
  | 'control'
  | 'documents'
  | 'chat';

export type XPWallpaperId = 'bliss' | 'azul' | 'autumn' | 'classic';
export type XPThemeId = 'luna' | 'olive' | 'silver';

interface XPWindowState {
  id: XPAppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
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

interface WindowsXPDesktopProps {
  year: RobloxYear;
  onSelectYear: (year: RobloxYear) => void;
  active3DApp: 'player' | 'studio';
  onSwitch3DApp: (app: 'player' | 'studio') => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onExitXP: () => void;
  playerContent: React.ReactNode;
  studioContent: React.ReactNode;
  websiteContent: React.ReactNode;
  externalOpenAppSignal?: { app: XPAppId; nonce: number } | null;
  externalCloseAppSignal?: { app: XPAppId; nonce: number } | null;
  username?: string;
  onOpenAuth?: () => void;
}

const XP_YEARS: RobloxYear[] = [2004, 2005, 2006, 2007, 2008, 2009];
const NOTEPAD_STORAGE_KEY = 'roblox_xp_notepad_text_v1';
const WALLPAPER_STORAGE_KEY = 'roblox_xp_wallpaper_v1';
const THEME_STORAGE_KEY = 'roblox_xp_theme_v1';
const PAINT_STORAGE_KEY = 'roblox_xp_paint_saved_v1';
const XP_PASSWORD_STORAGE_KEY = 'roblox_xp_password_v1';
const XP_PASSWORD_HINT_STORAGE_KEY = 'roblox_xp_password_hint_v1';

const WALLPAPER_OPTIONS: { id: XPWallpaperId; name: string; desc: string }[] = [
  { id: 'bliss', name: 'Bliss (Default)', desc: 'Classic sunlit green hills & blue sky' },
  { id: 'azul', name: 'Azul', desc: 'Oceanic islands & tropical clouds' },
  { id: 'autumn', name: 'Autumn', desc: 'Warm golden hillside sunset' },
  { id: 'classic', name: 'Windows Classic', desc: 'Solid Windows teal-blue desktop' }
];

const THEME_OPTIONS: {
  id: XPThemeId;
  name: string;
  desc: string;
  borderActive: string;
  borderInactive: string;
  titleActive: string;
  titleInactive: string;
  titleTextActive: string;
  taskbarBg: string;
  taskbarBorder: string;
  startBtnBg: string;
  startBtnActiveBg: string;
  startBtnBorder: string;
  trayBg: string;
  trayBorder: string;
  startBannerBg: string;
  startFooterBg: string;
  btnMinMaxBg: string;
}[] = [
  {
    id: 'luna',
    name: 'Windows XP Blue (Luna)',
    desc: 'Classic bright blue title bars & green Start',
    borderActive: '#0055ea',
    borderInactive: '#7a96df',
    titleActive: 'linear-gradient(180deg, #0997ff 0%, #0053ee 8%, #0050ee 45%, #0066ff 85%, #003ddc 100%)',
    titleInactive: 'linear-gradient(180deg, #a6bbf0 0%, #7a96df 50%, #6482cf 100%)',
    titleTextActive: '#ffffff',
    taskbarBg: 'linear-gradient(180deg, #3168d5 0%, #4993e6 12%, #245edb 50%, #1941a5 100%)',
    taskbarBorder: '#59a2ff',
    startBtnBg: 'linear-gradient(180deg, #55b655 0%, #3b9c3b 35%, #2b7b2b 100%)',
    startBtnActiveBg: 'linear-gradient(180deg, #2d7d2d 0%, #1c5b1c 100%)',
    startBtnBorder: '#1b5c1b',
    trayBg: 'linear-gradient(180deg, #1290e8 0%, #0f7cd1 50%, #095ba8 100%)',
    trayBorder: '#35aefb',
    startBannerBg: 'linear-gradient(180deg, #1d6be1 0%, #3e8cf3 60%, #1754b5 100%)',
    startFooterBg: 'linear-gradient(180deg, #438ef3 0%, #1d57b8 100%)',
    btnMinMaxBg: 'linear-gradient(180deg, #3d95ff 0%, #1359d1 100%)'
  },
  {
    id: 'olive',
    name: 'Olive Green (Homestead)',
    desc: 'Warm olive-sage XP theme & citrus Start',
    borderActive: '#6f8241',
    borderInactive: '#b6c297',
    titleActive: 'linear-gradient(180deg, #b8c983 0%, #8c9f57 12%, #7c9049 55%, #657838 100%)',
    titleInactive: 'linear-gradient(180deg, #d7dfc2 0%, #b8c29f 55%, #9ca881 100%)',
    titleTextActive: '#ffffff',
    taskbarBg: 'linear-gradient(180deg, #a7b875 0%, #889b55 25%, #6c7f3f 85%, #5b6d32 100%)',
    taskbarBorder: '#cddb9f',
    startBtnBg: 'linear-gradient(180deg, #f39c38 0%, #d9781a 45%, #b55d0c 100%)',
    startBtnActiveBg: 'linear-gradient(180deg, #b85d0a 0%, #8a4305 100%)',
    startBtnBorder: '#8c4407',
    trayBg: 'linear-gradient(180deg, #98a962 0%, #7c8e4b 50%, #637436 100%)',
    trayBorder: '#c0cf8e',
    startBannerBg: 'linear-gradient(180deg, #7c9049 0%, #a5b86e 60%, #667837 100%)',
    startFooterBg: 'linear-gradient(180deg, #97aa61 0%, #687a3b 100%)',
    btnMinMaxBg: 'linear-gradient(180deg, #a7ba72 0%, #6f8241 100%)'
  },
  {
    id: 'silver',
    name: 'Metallic Silver',
    desc: 'Sleek brushed steel & chrome XP bars',
    borderActive: '#737a8c',
    borderInactive: '#c2c7d4',
    titleActive: 'linear-gradient(180deg, #eef0f6 0%, #c4c9d6 18%, #9aa1b2 65%, #757c8f 100%)',
    titleInactive: 'linear-gradient(180deg, #f2f4f8 0%, #d4d8e2 55%, #b8becc 100%)',
    titleTextActive: '#111827',
    taskbarBg: 'linear-gradient(180deg, #eceef5 0%, #c7ccd8 28%, #9ea5b6 75%, #7e8598 100%)',
    taskbarBorder: '#ffffff',
    startBtnBg: 'linear-gradient(180deg, #62c262 0%, #41a341 40%, #2b7f2b 100%)',
    startBtnActiveBg: 'linear-gradient(180deg, #2d7d2d 0%, #1c5b1c 100%)',
    startBtnBorder: '#246624',
    trayBg: 'linear-gradient(180deg, #d8dce6 0%, #b4bac9 55%, #939aad 100%)',
    trayBorder: '#f4f6fa',
    startBannerBg: 'linear-gradient(180deg, #7b8396 0%, #a6adbe 55%, #656c7e 100%)',
    startFooterBg: 'linear-gradient(180deg, #9aa1b3 0%, #686f82 100%)',
    btnMinMaxBg: 'linear-gradient(180deg, #c2c8d6 0%, #7d8496 100%)'
  }
];

const INITIAL_RECYCLE_ITEMS: RecycleItem[] = [
  { id: 'blockhead', name: 'Blockhead.mesh', detail: 'Removed (Replaced by Peabrain Head)' },
  { id: 'dyna_bak', name: 'Old_DynaBlocks_2004.bak', detail: '128 KB' },
  { id: 'tix_txt', name: 'Free_Tix_Generator_2008.txt', detail: '2 KB' }
];

export const WindowsXPDesktop: React.FC<WindowsXPDesktopProps> = ({
  year,
  onSelectYear,
  active3DApp,
  onSwitch3DApp,
  onLaunchMapInPlayer,
  onExitXP,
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
  const [allProgramsOpen, setAllProgramsOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(25);
  const [clockTime, setClockTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );
  const [wallpaper, setWallpaper] = useState<XPWallpaperId>(() => {
    try {
      const saved = localStorage.getItem(WALLPAPER_STORAGE_KEY) as XPWallpaperId | null;
      return saved && ['bliss', 'azul', 'autumn', 'classic'].includes(saved) ? saved : 'bliss';
    } catch {
      return 'bliss';
    }
  });
  const [xpTheme, setXpTheme] = useState<XPThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as XPThemeId | null;
      return saved && ['luna', 'olive', 'silver'].includes(saved) ? saved : 'luna';
    } catch {
      return 'luna';
    }
  });
  const [xpToast, setXpToast] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [trayPopover, setTrayPopover] = useState<'none' | 'volume' | 'clock' | 'network'>('none');
  const [volumeLevel, setVolumeLevel] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [recycleItems, setRecycleItems] = useState<RecycleItem[]>(INITIAL_RECYCLE_ITEMS);

  // Saved MS Paint drawings
  const [savedDrawings, setSavedDrawings] = useState<SavedPaintDrawing[]>(() => {
    try {
      const raw = localStorage.getItem(PAINT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedPaintDrawing[]) : [];
    } catch {
      return [];
    }
  });

  // Windows XP Password & Power / Welcome / Run Dialogs
  const [xpPassword, setXpPassword] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(XP_PASSWORD_STORAGE_KEY);
      return saved === null ? '1234' : saved;
    } catch {
      return '1234';
    }
  });
  const [xpPasswordHint, setXpPasswordHint] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(XP_PASSWORD_HINT_STORAGE_KEY);
      return saved === null ? 'Default password is 1234 (change in Control Panel)' : saved;
    } catch {
      return 'Default password is 1234 (change in Control Panel)';
    }
  });
  const [xpPowerState, setXpPowerState] = useState<'desktop' | 'welcome' | 'shutdown'>(() => {
    try {
      const saved = localStorage.getItem(XP_PASSWORD_STORAGE_KEY);
      const activePass = saved === null ? '1234' : saved;
      return activePass ? 'welcome' : 'desktop';
    } catch {
      return 'welcome';
    }
  });
  const [welcomeSelected, setWelcomeSelected] = useState(true);
  const [welcomePasswordInput, setWelcomePasswordInput] = useState('');
  const [welcomeError, setWelcomeError] = useState<string | null>(null);
  const [showPasswordHint, setShowPasswordHint] = useState(false);

  const [isRunOpen, setIsRunOpen] = useState(false);
  const [runInput, setRunInput] = useState('mspaint');
  const [isShutDownDialogOpen, setIsShutDownDialogOpen] = useState(false);

  // IE6 address & history state
  const defaultIeUrl =
    year === 2004
      ? 'http://www.dynablocks.com/'
      : year === 2005
      ? 'http://www.dolox.com/Default.aspx'
      : `http://www.dolox.com/Games.aspx?year=${year}`;
  const [ieHistory, setIeHistory] = useState<string[]>([defaultIeUrl]);
  const [ieHistoryIdx, setIeHistoryIdx] = useState(0);
  const [ieUrlInput, setIeUrlInput] = useState(defaultIeUrl);
  const [ieMenuOpen, setIeMenuOpen] = useState<string | null>(null);
  const [ieRefreshNonce, setIeRefreshNonce] = useState(0);

  const [notepadText, setNotepadText] = useState(() => {
    try {
      const saved = localStorage.getItem(NOTEPAD_STORAGE_KEY);
      if (saved) return saved;
    } catch {
      // ignore storage errors
    }
    return (
      `DOLOX on Windows XP Professional SP2 (2004-2009 Edition)\n` +
      `========================================================\n` +
      `Current Era: ${year}\n\n` +
      `Welcome to Full Windows XP!\n\n` +
      `- DOLOX Player & Studio: Play and build 3D worlds inside XP windows.\n` +
      `- MS Paint: Draw artwork and save it directly into My Pictures.\n` +
      `- Minesweeper & Calculator: Classic Windows XP accessories.\n` +
      `- Command Prompt (cmd.exe): Run DIR, PING, TASKLIST, or START <app>.\n` +
      `- Windows Media Player: Visualizer & classic XP / DOLOX audio.\n` +
      `- Task Manager: Monitor running windows and live CPU performance.\n` +
      `- Display Properties: Switch Bliss / Azul / Autumn & Luna / Olive / Silver themes!\n`
    );
  });
  const [computerPath, setComputerPath] = useState<'root' | 'roblox'>('roblox');

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;

  const [windows, setWindows] = useState<Record<XPAppId, XPWindowState>>(() => ({
    player: {
      id: 'player',
      title: year === 2004 ? 'DynaBlocks Alpha' : year === 2005 ? 'DOLOX Beta' : `DOLOX (${year})`,
      isOpen: true,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 10 : 196,
      y: isNarrow ? 128 : 22,
      w: isNarrow ? 344 : 760,
      h: isNarrow ? 340 : 495,
      z: 22
    },
    studio: {
      id: 'studio',
      title: year === 2004 ? 'DynaBlocks Studio' : `DOLOX Studio (${year})`,
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 170,
      y: isNarrow ? 16 : 28,
      w: isNarrow ? 350 : 820,
      h: isNarrow ? 420 : 510,
      z: 18
    },
    ie: {
      id: 'ie',
      title: year === 2004 ? 'DynaBlocks - Microsoft Internet Explorer' : 'DOLOX - Microsoft Internet Explorer',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 152,
      y: isNarrow ? 16 : 36,
      w: isNarrow ? 350 : 810,
      h: isNarrow ? 420 : 500,
      z: 17
    },
    store: {
      id: 'store',
      title: 'Windows XP Store (2,891 Apps)',
      isOpen: false,
      isMinimized: false,
      isMaximized: isNarrow,
      x: isNarrow ? 8 : 138,
      y: isNarrow ? 16 : 26,
      w: isNarrow ? 350 : 790,
      h: isNarrow ? 430 : 510,
      z: 20
    },
    computer: {
      id: 'computer',
      title: 'My Computer',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 12 : 185,
      y: isNarrow ? 34 : 58,
      w: isNarrow ? 340 : 580,
      h: isNarrow ? 340 : 400,
      z: 16
    },
    documents: {
      id: 'documents',
      title: 'My Documents',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 210,
      y: isNarrow ? 40 : 68,
      w: isNarrow ? 336 : 560,
      h: isNarrow ? 340 : 390,
      z: 15
    },
    paint: {
      id: 'paint',
      title: 'untitled - Paint',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 8 : 165,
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
      x: isNarrow ? 18 : 290,
      y: isNarrow ? 44 : 74,
      w: isNarrow ? 320 : 330,
      h: isNarrow ? 380 : 395,
      z: 20
    },
    calc: {
      id: 'calc',
      title: 'Calculator',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 24 : 320,
      y: isNarrow ? 56 : 92,
      w: 295,
      h: 325,
      z: 20
    },
    cmd: {
      id: 'cmd',
      title: 'C:\\WINDOWS\\system32\\cmd.exe',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 10 : 215,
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
      x: isNarrow ? 14 : 255,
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
      x: isNarrow ? 14 : 265,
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
      x: isNarrow ? 12 : 205,
      y: isNarrow ? 38 : 66,
      w: isNarrow ? 340 : 540,
      h: isNarrow ? 360 : 410,
      z: 18
    },
    notepad: {
      id: 'notepad',
      title: 'Readme.txt - Notepad',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 18 : 225,
      y: isNarrow ? 48 : 88,
      w: isNarrow ? 328 : 490,
      h: isNarrow ? 310 : 350,
      z: 14
    },
    chat: {
      id: 'chat',
      title: 'Windows Messenger',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 10 : 210,
      y: isNarrow ? 38 : 66,
      w: isNarrow ? 344 : 560,
      h: isNarrow ? 380 : 420,
      z: 17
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
      z: 13
    },
    display: {
      id: 'display',
      title: 'Display Properties',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      x: isNarrow ? 14 : 240,
      y: isNarrow ? 34 : 60,
      w: isNarrow ? 336 : 475,
      h: isNarrow ? 400 : 475,
      z: 21
    }
  }));

  const activeTheme = THEME_OPTIONS.find(t => t.id === xpTheme) || THEME_OPTIONS[0];

  const showXpToast = (msg: string) => {
    setXpToast(msg);
    window.setTimeout(() => {
      setXpToast(prev => (prev === msg ? null : prev));
    }, 2400);
  };

  // Update clock every 15s
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockTime(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Sync era window titles & IE address when year changes
  useEffect(() => {
    const nextUrl =
      year === 2004
        ? 'http://www.dynablocks.com/'
        : year === 2005
        ? 'http://www.dolox.com/Default.aspx'
        : `http://www.dolox.com/Games.aspx?year=${year}`;
    setIeUrlInput(nextUrl);
    setIeHistory([nextUrl]);
    setIeHistoryIdx(0);
    setWindows(prev => ({
      ...prev,
      player: {
        ...prev.player,
        title: year === 2004 ? 'DynaBlocks Alpha' : year === 2005 ? 'DOLOX Beta' : `DOLOX (${year})`
      },
      studio: {
        ...prev.studio,
        title: year === 2004 ? 'DynaBlocks Studio' : `DOLOX Studio (${year})`
      },
      ie: {
        ...prev.ie,
        title:
          year === 2004
            ? 'DynaBlocks Alpha - Microsoft Internet Explorer'
            : `DOLOX (${year}) - Microsoft Internet Explorer`
      }
    }));
  }, [year]);

  // Dragging & Resizing refs
  const dragRef = useRef<{
    id: XPAppId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeRef = useRef<{
    id: XPAppId;
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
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
        const maxH = Math.max(240, (desktopRef.current?.clientHeight || 700) - 52);

        setWindows(prev => ({
          ...prev,
          [res.id]: {
            ...prev[res.id],
            w: Math.max(280, Math.min(maxW, res.origW + dw)),
            h: Math.max(220, Math.min(maxH, res.origH + dh))
          }
        }));
      }
    };

    const handlePointerUp = () => {
      dragRef.current = null;
      resizeRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const focusAndOpenApp = (id: XPAppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setStartOpen(false);
    setAllProgramsOpen(false);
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

  // Respond to external signal (e.g. launching map from IE6 -> open Player or Studio window)
  useEffect(() => {
    if (!externalOpenAppSignal) return;
    focusAndOpenApp(externalOpenAppSignal.app);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOpenAppSignal]);

  // Respond to external close signal
  useEffect(() => {
    if (!externalCloseAppSignal) return;
    closeApp(externalCloseAppSignal.app);
  }, [externalCloseAppSignal]);

  const minimizeApp = (id: XPAppId) => {
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true }
    }));
  };

  const minimizeAllApps = () => {
    setWindows(prev => {
      const next = { ...prev };
      (Object.keys(next) as XPAppId[]).forEach(k => {
        if (next[k].isOpen) {
          next[k] = { ...next[k], isMinimized: true };
        }
      });
      return next;
    });
    setStartOpen(false);
    setContextMenu(null);
    showXpToast('Show Desktop');
  };

  const cascadeOpenWindows = () => {
    let offset = 0;
    let zCursor = topZ;
    setWindows(prev => {
      const next = { ...prev };
      (Object.keys(next) as XPAppId[]).forEach(k => {
        if (next[k].isOpen && !next[k].isMinimized) {
          zCursor += 1;
          next[k] = {
            ...next[k],
            isMaximized: false,
            x: 170 + offset * 26,
            y: 24 + offset * 24,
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
    showXpToast('Cascaded open windows');
  };

  const toggleMaximizeApp = (id: XPAppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized, z: nextZ }
    }));
  };

  const closeApp = (id: XPAppId) => {
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false }
    }));
  };

  const toggleTaskbarApp = (id: XPAppId) => {
    const win = windows[id];
    const isTopmost =
      !win.isMinimized &&
      Object.values(windows).every(w => !w.isOpen || w.isMinimized || w.z <= win.z);

    if (isTopmost) {
      minimizeApp(id);
    } else {
      focusAndOpenApp(id);
    }
  };

  const handleSelectWallpaper = (wp: XPWallpaperId) => {
    setWallpaper(wp);
    try {
      localStorage.setItem(WALLPAPER_STORAGE_KEY, wp);
    } catch {
      // ignore
    }
    playBlockSnapSound();
    const label = WALLPAPER_OPTIONS.find(w => w.id === wp)?.name ?? wp;
    showXpToast(`Wallpaper set to ${label}`);
  };

  const handleSelectTheme = (themeId: XPThemeId) => {
    setXpTheme(themeId);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // ignore
    }
    playBlockSnapSound();
    const label = THEME_OPTIONS.find(t => t.id === themeId)?.name ?? themeId;
    showXpToast(`XP Theme: ${label}`);
  };

  const handleSavePaintDrawing = (drawing: SavedPaintDrawing) => {
    setSavedDrawings(prev => {
      const updated = [drawing, ...prev].slice(0, 12);
      try {
        localStorage.setItem(PAINT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      return updated;
    });
    showXpToast(`Saved ${drawing.name} to My Pictures`);
  };

  const launchCommandAlias = (rawCmd: string): boolean => {
    const cmd = rawCmd.trim().toLowerCase();
    const aliasMap: Record<string, XPAppId> = {
      dolox: 'player',
      roblox: 'player',
      player: 'player',
      studio: 'studio',
      ie: 'ie',
      iexplore: 'ie',
      'iexplore.exe': 'ie',
      paint: 'paint',
      mspaint: 'paint',
      'mspaint.exe': 'paint',
      winmine: 'minesweeper',
      minesweeper: 'minesweeper',
      calc: 'calc',
      'calc.exe': 'calc',
      calculator: 'calc',
      cmd: 'cmd',
      'cmd.exe': 'cmd',
      notepad: 'notepad',
      'notepad.exe': 'notepad',
      taskmgr: 'taskmgr',
      'taskmgr.exe': 'taskmgr',
      control: 'control',
      'desk.cpl': 'display',
      display: 'display',
      explorer: 'computer',
      documents: 'documents',
      wmplayer: 'mediaplayer',
      mediaplayer: 'mediaplayer',
      recycle: 'recycle',
      store: 'store',
      xpstore: 'store',
      shop: 'store',
      apps: 'store'
    };
    if (cmd === 'google' || cmd === 'google.com' || cmd === 'www.google.com') {
      openGoogleInIE();
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    if (cmd === 'youtube' || cmd === 'yt' || cmd === 'youtube.com' || cmd === 'www.youtube.com') {
      openYoutubeInIE();
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    if (cmd === 'wikipedia' || cmd === 'wiki' || cmd === 'wikipedia.org') {
      navigateIe('https://en.wikipedia.org/wiki/Roblox');
      focusAndOpenApp('ie');
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    const match = aliasMap[cmd];
    if (match) {
      focusAndOpenApp(match);
      if (!isMuted) playXpDingSound(volumeLevel / 100);
      return true;
    }
    return false;
  };

  const handleSaveXpPassword = (nextPass: string, nextHint: string) => {
    setXpPassword(nextPass);
    setXpPasswordHint(nextHint);
    try {
      localStorage.setItem(XP_PASSWORD_STORAGE_KEY, nextPass);
      localStorage.setItem(XP_PASSWORD_HINT_STORAGE_KEY, nextHint);
    } catch {
      // ignore storage errors
    }
    showXpToast(nextPass ? 'Windows XP password updated' : 'Windows XP password removed');
  };

  const lockXpScreen = () => {
    setStartOpen(false);
    setAllProgramsOpen(false);
    setWelcomePasswordInput('');
    setWelcomeError(null);
    setShowPasswordHint(false);
    setWelcomeSelected(true);
    setXpPowerState('welcome');
  };

  const handleRunSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (launchCommandAlias(runInput)) {
      setIsRunOpen(false);
    } else {
      if (!isMuted) playXpErrorSound(volumeLevel / 100);
      showXpToast(`Windows cannot find '${runInput.trim()}'`);
    }
  };

  const navigateIe = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    let normalized = trimmed;
    if (/^google(\.com)?$/i.test(trimmed)) {
      normalized = 'https://www.google.com/';
    } else if (/^(youtube|yt)(\.com)?$/i.test(trimmed)) {
      normalized = 'https://www.youtube.com/';
    } else if (/^(wikipedia|wiki)(\.org)?$/i.test(trimmed)) {
      normalized = 'https://en.wikipedia.org/wiki/Roblox';
    } else if (/^(docs|google docs)$/i.test(trimmed)) {
      normalized = 'https://docs.google.com/';
    } else if (/^gmail$/i.test(trimmed)) {
      normalized = 'https://mail.google.com/';
    } else if (/^(drive|google drive)$/i.test(trimmed)) {
      normalized = 'https://drive.google.com/';
    } else if (!/^https?:\/\//i.test(trimmed) && !trimmed.includes('.')) {
      normalized = `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
    } else if (!/^https?:\/\//i.test(trimmed)) {
      normalized = `https://${trimmed}`;
    }
    const nextHist = [...ieHistory.slice(0, ieHistoryIdx + 1), normalized];
    setIeHistory(nextHist);
    setIeHistoryIdx(nextHist.length - 1);
    setIeUrlInput(normalized);
    setIeMenuOpen(null);
    playBlockSnapSound();
  };

  const openGoogleInIE = (query?: string) => {
    const targetUrl = query
      ? `https://www.google.com/search?q=${encodeURIComponent(query)}`
      : 'https://www.google.com/';
    navigateIe(targetUrl);
    focusAndOpenApp('ie');
  };

  const openYoutubeInIE = (query?: string) => {
    const targetUrl = query
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
      : 'https://www.youtube.com/';
    navigateIe(targetUrl);
    focusAndOpenApp('ie');
  };

  const goIeBack = () => {
    if (ieHistoryIdx > 0) {
      const nextIdx = ieHistoryIdx - 1;
      setIeHistoryIdx(nextIdx);
      setIeUrlInput(ieHistory[nextIdx]);
    }
  };

  const goIeForward = () => {
    if (ieHistoryIdx < ieHistory.length - 1) {
      const nextIdx = ieHistoryIdx + 1;
      setIeHistoryIdx(nextIdx);
      setIeUrlInput(ieHistory[nextIdx]);
    }
  };

  const openWindowsList = (Object.values(windows) as XPWindowState[]).filter(w => w.isOpen);
  const highestVisibleZ = Math.max(
    0,
    ...openWindowsList.filter(w => !w.isMinimized).map(w => w.z)
  );

  const shortcuts: {
    key: string;
    appId: XPAppId;
    label: string;
    icon: React.ReactNode;
    bg: string;
    onOpen?: () => void;
  }[] = [
    {
      key: 'player',
      appId: 'player',
      label: year === 2004 ? 'DynaBlocks.exe' : year === 2005 ? 'DOLOX Beta' : 'DOLOX Player',
      icon: <Play size={20} className="text-white fill-white" />,
      bg: 'bg-gradient-to-br from-[#e61c24] to-[#9b0d14]'
    },
    {
      key: 'studio',
      appId: 'studio',
      label: year === 2004 ? 'DynaBlocks Studio' : 'DOLOX Studio',
      icon: <Wrench size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#0084ff] to-[#00468c]'
    },
    {
      key: 'ie',
      appId: 'ie',
      label: 'Internet Explorer',
      icon: <Globe size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#2ba8ff] to-[#0055aa]'
    },
    {
      key: 'google',
      appId: 'ie',
      label: 'Google',
      icon: (
        <span
          className="font-black text-lg leading-none"
          style={{ fontFamily: 'Georgia, Times, serif', color: '#1859d8' }}
        >
          G
        </span>
      ),
      bg: 'bg-white',
      onOpen: () => openGoogleInIE()
    },
    {
      key: 'youtube',
      appId: 'ie',
      label: 'YouTube',
      icon: <Tv size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#ef4444] to-[#991b1b]',
      onOpen: () => openYoutubeInIE()
    },
    {
      key: 'store',
      appId: 'store',
      label: 'XP Store (2,891)',
      icon: <ShoppingBag size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#22c55e] to-[#0055ea]'
    },
    {
      key: 'computer',
      appId: 'computer',
      label: 'My Computer',
      icon: <Monitor size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#64748b] to-[#334155]'
    },
    {
      key: 'documents',
      appId: 'documents',
      label: 'My Documents',
      icon: <Folder size={20} className="text-amber-100" />,
      bg: 'bg-gradient-to-br from-[#f59e0b] to-[#b45309]'
    },
    {
      key: 'paint',
      appId: 'paint',
      label: 'MS Paint',
      icon: <Palette size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#ec4899] to-[#9d174d]'
    },
    {
      key: 'minesweeper',
      appId: 'minesweeper',
      label: 'Minesweeper',
      icon: <Bomb size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#ef4444] to-[#7f1d1d]'
    },
    {
      key: 'calc',
      appId: 'calc',
      label: 'Calculator',
      icon: <Calculator size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#0ea5e9] to-[#0369a1]'
    },
    {
      key: 'cmd',
      appId: 'cmd',
      label: 'Command Prompt',
      icon: <Terminal size={20} className="text-emerald-300" />,
      bg: 'bg-gradient-to-br from-[#1e293b] to-[#020617]'
    },
    {
      key: 'mediaplayer',
      appId: 'mediaplayer',
      label: 'Media Player',
      icon: <Music size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#2563eb] to-[#1e1b4b]'
    },
    {
      key: 'control',
      appId: 'control',
      label: 'Control Panel',
      icon: <Sliders size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#8b5cf6] to-[#5b21b6]'
    },
    {
      key: 'notepad',
      appId: 'notepad',
      label: 'Readme.txt',
      icon: <FileText size={20} className="text-[#0f172a]" />,
      bg: 'bg-gradient-to-br from-[#f8fafc] to-[#cbd5e1]'
    },
    {
      key: 'chat',
      appId: 'chat',
      label: 'Messenger',
      icon: <MessageSquare size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#2b7bff] to-[#0044b8]'
    },
    {
      key: 'display',
      appId: 'display',
      label: 'Themes & Wallpapers',
      icon: <Image size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#22c55e] to-[#15803d]'
    },
    {
      key: 'recycle',
      appId: 'recycle',
      label: 'Recycle Bin',
      icon: <Trash2 size={20} className="text-white" />,
      bg: 'bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8]'
    }
  ];

  const renderWallpaperBackdrop = () => {
    if (wallpaper === 'classic') {
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, #004e98 0%, #006699 55%, #004e66 100%)' }}
        />
      );
    }

    if (wallpaper === 'azul') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="azulSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#084c9e" />
              <stop offset="55%" stopColor="#2792e8" />
              <stop offset="100%" stopColor="#8ed4ff" />
            </linearGradient>
            <linearGradient id="azulSea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1ca2d8" />
              <stop offset="100%" stopColor="#0a4f8a" />
            </linearGradient>
          </defs>
          <rect width="1440" height="580" fill="url(#azulSky)" />
          <ellipse cx="360" cy="180" rx="220" ry="42" fill="#ffffff" opacity="0.55" />
          <ellipse cx="980" cy="220" rx="260" ry="46" fill="#ffffff" opacity="0.45" />
          <rect y="560" width="1440" height="340" fill="url(#azulSea)" />
          <path d="M900,560 Q1060,480 1240,560 Z" fill="#2d7a47" />
          <path d="M120,560 Q250,515 380,560 Z" fill="#3a8a52" />
        </svg>
      );
    }

    if (wallpaper === 'autumn') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="autumnSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2f5da8" />
              <stop offset="55%" stopColor="#88aad8" />
              <stop offset="100%" stopColor="#fde0b0" />
            </linearGradient>
            <linearGradient id="autumnHill1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d98a2b" />
              <stop offset="100%" stopColor="#8c4412" />
            </linearGradient>
            <linearGradient id="autumnHill2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c45120" />
              <stop offset="100%" stopColor="#6c230c" />
            </linearGradient>
          </defs>
          <rect width="1440" height="600" fill="url(#autumnSky)" />
          <circle cx="1080" cy="240" r="65" fill="#fff3c4" opacity="0.7" />
          <path d="M0,560 Q360,430 780,530 T1440,490 L1440,900 L0,900 Z" fill="url(#autumnHill1)" />
          <path d="M0,630 Q490,485 960,600 T1440,570 L1440,900 L0,900 Z" fill="url(#autumnHill2)" />
        </svg>
      );
    }

    // Default: Classic Windows XP Bliss Wallpaper
    return (
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="xpSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1660d8" />
            <stop offset="45%" stopColor="#4f9cf6" />
            <stop offset="85%" stopColor="#9cd0ff" />
            <stop offset="100%" stopColor="#d8eeff" />
          </linearGradient>
          <radialGradient id="xpSunGlow" cx="72%" cy="32%" r="38%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="xpHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8bd448" />
            <stop offset="45%" stopColor="#58a92b" />
            <stop offset="100%" stopColor="#357917" />
          </linearGradient>
          <linearGradient id="xpHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#72c736" />
            <stop offset="45%" stopColor="#44991f" />
            <stop offset="100%" stopColor="#26630f" />
          </linearGradient>
        </defs>
        <rect width="1440" height="600" fill="url(#xpSky)" />
        <rect width="1440" height="600" fill="url(#xpSunGlow)" />
        <g fill="#ffffff">
          <ellipse cx="260" cy="185" rx="190" ry="38" opacity="0.62" />
          <ellipse cx="350" cy="168" rx="135" ry="32" opacity="0.52" />
          <ellipse cx="195" cy="196" rx="110" ry="24" opacity="0.42" />
          <ellipse cx="760" cy="130" rx="150" ry="26" opacity="0.35" />
          <ellipse cx="1090" cy="165" rx="235" ry="44" opacity="0.6" />
          <ellipse cx="1175" cy="148" rx="150" ry="34" opacity="0.48" />
          <ellipse cx="970" cy="182" rx="120" ry="22" opacity="0.35" />
        </g>
        <path d="M0,565 Q360,400 840,515 T1440,475 L1440,900 L0,900 Z" fill="url(#xpHillBack)" />
        <path d="M0,625 Q490,460 990,585 T1440,548 L1440,900 L0,900 Z" fill="url(#xpHillFront)" />
        <path d="M0,625 Q490,460 990,585 T1440,548" fill="none" stroke="#9be658" strokeWidth="3" opacity="0.45" />
      </svg>
    );
  };

  const renderWindowBody = (id: XPAppId) => {
    if (id === 'player') {
      if (active3DApp !== 'player') {
        return (
          <div
            onClick={() => focusAndOpenApp('player')}
            className="w-full h-full bg-[#1a2230] text-white flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <div className="text-base font-bold mb-2">DOLOX Player Paused</div>
            <p className="text-xs text-zinc-300 max-w-sm mb-4">
              DOLOX Studio currently holds the 3D viewport. Click below to switch the live 3D engine back to DOLOX Player.
            </p>
            <button className="px-4 py-2 bg-[#0070d6] hover:bg-[#0084ff] rounded text-xs font-bold shadow">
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
            className="w-full h-full bg-[#ece9d8] text-[#111] flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <div className="text-base font-bold mb-2">DOLOX Studio Paused</div>
            <p className="text-xs text-zinc-700 max-w-sm mb-4">
              DOLOX Player currently holds the 3D viewport. Click below to switch the live 3D engine into DOLOX Studio.
            </p>
            <button className="px-4 py-2 bg-[#005fb8] hover:bg-[#0070d6] text-white rounded text-xs font-bold shadow">
              Resume DOLOX Studio
            </button>
          </div>
        );
      }
      return <div className="relative w-full h-full overflow-hidden">{studioContent}</div>;
    }

    if (id === 'ie') {
      const activeIeUrl = ieHistory[ieHistoryIdx] || defaultIeUrl;

      return (
        <div className="w-full h-full flex flex-col bg-[#ece9d8] text-[#111] text-xs relative">
          <div className="px-2 py-0.5 border-b border-[#aca899] flex items-center gap-3 text-[11px] relative">
            <button
              onClick={() => setIeMenuOpen(ieMenuOpen === 'favorites' ? null : 'favorites')}
              className="hover:bg-[#316ac5] hover:text-white px-1.5 rounded-xs"
            >
              Favorites
            </button>
            <button
              onClick={() => openGoogleInIE()}
              className="hover:bg-[#316ac5] hover:text-white px-1.5 rounded-xs font-semibold text-[#1859d8]"
            >
              Google
            </button>
            <button
              onClick={() => openYoutubeInIE()}
              className="hover:bg-[#316ac5] hover:text-white px-1.5 rounded-xs font-semibold text-[#cc0000]"
            >
              YouTube
            </button>
            <button
              onClick={() => navigateIe('https://en.wikipedia.org/wiki/Roblox')}
              className="hover:bg-[#316ac5] hover:text-white px-1.5 rounded-xs font-semibold text-slate-800"
            >
              Wikipedia
            </button>
            <button
              onClick={() => {
                setIeMenuOpen(null);
                onOpenAuth?.();
              }}
              className="hover:bg-[#316ac5] hover:text-white px-1.5 rounded-xs"
            >
              Account
            </button>
            <button
              onClick={() => {
                setIeMenuOpen(null);
                focusAndOpenApp('display');
              }}
              className="hover:bg-[#316ac5] hover:text-white px-1.5 rounded-xs"
            >
              Wallpapers
            </button>

            {ieMenuOpen === 'favorites' && (
              <div className="absolute top-6 left-2 z-30 bg-white border border-[#7f9db9] shadow-lg py-1 w-60 text-[11px]">
                {[
                  { label: 'YouTube (Broadcast Yourself)', url: 'https://www.youtube.com/', mapId: null },
                  { label: 'Google Search (Live Web)', url: 'https://www.google.com/', mapId: null },
                  { label: 'Google Images', url: 'https://images.google.com/', mapId: null },
                  { label: 'Wikipedia Encyclopedia', url: 'https://en.wikipedia.org/wiki/Roblox', mapId: null },
                  { label: 'DOLOX Games Portal', url: 'http://www.dolox.com/Games.aspx', mapId: null },
                  { label: 'Crossroads (2007)', url: 'http://www.dolox.com/Place?id=1818', mapId: 'crossroads' },
                  { label: 'Doomspire Brickbattle', url: 'http://www.dolox.com/Place?id=1215', mapId: 'doomspire' },
                  { label: 'DynaBlocks Alpha (2004)', url: 'http://www.dynablocks.com/', mapId: 'dynablocks_grid' }
                ].map(fav => (
                  <button
                    key={fav.label}
                    onClick={() => {
                      navigateIe(fav.url);
                      if (fav.mapId) onLaunchMapInPlayer(fav.mapId);
                    }}
                    className="w-full text-left px-3 py-1 hover:bg-[#316ac5] hover:text-white block"
                  >
                    {fav.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="px-2 py-1 border-b border-[#aca899] flex items-center gap-1.5 flex-wrap">
            <button
              onClick={goIeBack}
              disabled={ieHistoryIdx <= 0}
              className="px-2 py-0.5 bg-[#f5f4ee] border border-[#aca899] rounded-xs flex items-center gap-1 hover:bg-white disabled:opacity-45"
            >
              <ArrowLeft size={12} className="text-emerald-700" />
              <span>Back</span>
            </button>
            <button
              onClick={goIeForward}
              disabled={ieHistoryIdx >= ieHistory.length - 1}
              className="px-1.5 py-0.5 bg-[#f5f4ee] border border-[#aca899] rounded-xs hover:bg-white disabled:opacity-45"
              title="Forward"
            >
              <ArrowRight size={12} />
            </button>
            <button
              onClick={() => {
                setIeRefreshNonce(n => n + 1);
                playBlockSnapSound();
                showXpToast('Page refreshed');
              }}
              className="p-1 bg-[#f5f4ee] border border-[#aca899] rounded-xs hover:bg-white"
              title="Refresh"
            >
              <RotateCw size={12} />
            </button>
            <button
              onClick={() => navigateIe(defaultIeUrl)}
              className="p-1 bg-[#f5f4ee] border border-[#aca899] rounded-xs hover:bg-white"
              title="DOLOX Home"
            >
              <Home size={12} />
            </button>
            <button
              onClick={() => openGoogleInIE()}
              className="px-2 py-0.5 bg-[#f5f4ee] border border-[#aca899] rounded-xs hover:bg-white flex items-center gap-1 font-bold text-[#1859d8]"
              title="Google Search"
            >
              <Search size={11} />
              <span>Google</span>
            </button>
            <button
              onClick={() => openYoutubeInIE()}
              className="px-2 py-0.5 bg-[#f5f4ee] border border-[#aca899] rounded-xs hover:bg-white flex items-center gap-1 font-bold text-[#cc0000]"
              title="YouTube"
            >
              <Tv size={11} />
              <span>YouTube</span>
            </button>
            <button
              onClick={() => navigateIe('https://en.wikipedia.org/wiki/Roblox')}
              className="px-2 py-0.5 bg-[#f5f4ee] border border-[#aca899] rounded-xs hover:bg-white hidden sm:flex items-center gap-1 font-bold text-slate-700"
              title="Wikipedia"
            >
              <BookOpen size={11} />
              <span>Wiki</span>
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigateIe(ieUrlInput);
              }}
              className="flex-1 flex items-center gap-1 ml-1 min-w-[140px]"
            >
              <span className="text-[11px] text-zinc-600">Address</span>
              <input
                type="text"
                value={ieUrlInput}
                onChange={(e) => setIeUrlInput(e.target.value)}
                placeholder="Type URL (youtube.com, wikipedia.org, google.com) or search..."
                className="flex-1 bg-white border border-[#7f9db9] px-1.5 py-0.5 text-[11px] font-sans focus:outline-none"
              />
              <button
                type="submit"
                className="px-2 py-0.5 bg-[#e2efe2] hover:bg-[#d1ebd1] border border-[#7f9db9] text-[11px] font-bold text-emerald-800 rounded-xs"
              >
                Go
              </button>
            </form>
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <RetroInternetContent
              year={year}
              currentUrl={activeIeUrl}
              username={username}
              browserLabel="Internet Explorer 6"
              refreshNonce={ieRefreshNonce}
              onNavigate={navigateIe}
              onLaunchMapInPlayer={(mapId) => {
                onLaunchMapInPlayer(mapId);
                focusAndOpenApp('player');
              }}
              onOpenDesktopApp={(appId) => focusAndOpenApp(appId)}
              websiteContent={websiteContent}
              savedDrawings={savedDrawings}
              onSavedToast={showXpToast}
            />
          </div>
        </div>
      );
    }

    if (id === 'store') {
      return (
        <RetroStoreBrowser
          osMode="xp"
          year={year}
          onLaunchDesktopApp={(appId) => {
            if (appId in windows) {
              focusAndOpenApp(appId as XPAppId);
            }
          }}
          onLaunchMapInPlayer={(mapId) => {
            onLaunchMapInPlayer(mapId);
            focusAndOpenApp('player');
          }}
          onOpenGoogle={(q) => openGoogleInIE(q)}
          onToast={showXpToast}
        />
      );
    }

    if (id === 'minesweeper') {
      return <MinesweeperApp />;
    }

    if (id === 'paint') {
      return <MSPaintApp onSavePicture={handleSavePaintDrawing} />;
    }

    if (id === 'calc') {
      return <CalculatorApp />;
    }

    if (id === 'cmd') {
      return (
        <CmdPromptApp
          year={year}
          username={username}
          onLaunchApp={(alias) => {
            if (!launchCommandAlias(alias)) {
              showXpToast(`Unknown program: ${alias}`);
            }
          }}
          onCloseSelf={() => closeApp('cmd')}
        />
      );
    }

    if (id === 'mediaplayer') {
      return <MediaPlayerApp volume={volumeLevel} isMuted={isMuted} />;
    }

    if (id === 'taskmgr') {
      return (
        <TaskManagerApp
          openWindows={openWindowsList.map(w => ({
            id: w.id,
            title: w.title,
            isMinimized: w.isMinimized
          }))}
          onSwitchTo={(targetId) => focusAndOpenApp(targetId as XPAppId)}
          onEndTask={(targetId) => closeApp(targetId as XPAppId)}
        />
      );
    }

    if (id === 'control') {
      return (
        <ControlPanelApp
          year={year}
          username={username}
          xpPassword={xpPassword}
          xpPasswordHint={xpPasswordHint}
          onSaveXpPassword={handleSaveXpPassword}
          onLockComputer={lockXpScreen}
          onOpenGoogle={() => openGoogleInIE()}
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
        <div className="w-full h-full flex bg-white text-[#111] text-xs">
          <div className="hidden sm:flex flex-col w-40 bg-gradient-to-b from-[#7ba2e7] to-[#6375d6] p-2.5 gap-2.5 text-white shrink-0">
            <div className="bg-[#f0f4ff] text-[#215dc6] rounded-t p-2 shadow-sm">
              <div className="font-bold text-[11px] mb-1">System Tasks</div>
              <button
                onClick={() => setComputerPath('root')}
                className="block text-left text-[11px] hover:underline"
              >
                View system drives
              </button>
              <button
                onClick={() => setComputerPath('roblox')}
                className="block text-left text-[11px] hover:underline mt-0.5"
              >
                Open DOLOX Folder
              </button>
              <button
                onClick={() => focusAndOpenApp('control')}
                className="block text-left text-[11px] hover:underline mt-0.5"
              >
                Control Panel
              </button>
              <button
                onClick={() => focusAndOpenApp('display')}
                className="block text-left text-[11px] hover:underline mt-0.5"
              >
                Change Wallpaper
              </button>
            </div>
            <div className="bg-[#f0f4ff] text-[#215dc6] rounded-t p-2 shadow-sm">
              <div className="font-bold text-[11px] mb-1">System Info</div>
              <div className="text-[10px] text-zinc-700 leading-relaxed">
                Windows XP Professional
                <br />
                Service Pack 2 ({year})
                <br />
                DirectX 9.0c Ready
              </div>
            </div>
          </div>

          <div className="flex-1 p-3 overflow-y-auto">
            <div className="text-[11px] font-bold text-zinc-600 border-b border-zinc-200 pb-1.5 mb-3 flex items-center justify-between">
              <span>
                {computerPath === 'root' ? 'My Computer' : `C:\\Program Files\\DOLOX (${year})`}
              </span>
              {computerPath === 'roblox' && (
                <button
                  onClick={() => setComputerPath('root')}
                  className="text-blue-600 hover:underline font-normal"
                >
                  Up One Level
                </button>
              )}
            </div>

            {computerPath === 'root' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => setComputerPath('roblox')}
                  className="p-2.5 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                >
                  <HardDrive size={26} className="text-zinc-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Local Disk (C:)</div>
                    <div className="text-[10px] text-zinc-500">DOLOX Installed</div>
                  </div>
                </button>
                <button
                  onClick={() => focusAndOpenApp('documents')}
                  className="p-2.5 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                >
                  <Folder size={24} className="text-amber-500 shrink-0" />
                  <div>
                    <div className="font-semibold">My Documents</div>
                    <div className="text-[10px] text-zinc-500">Pictures & Files</div>
                  </div>
                </button>
                <button
                  onClick={() => focusAndOpenApp('control')}
                  className="p-2.5 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                >
                  <Sliders size={24} className="text-purple-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Control Panel</div>
                    <div className="text-[10px] text-zinc-500">XP Settings</div>
                  </div>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  onClick={() => focusAndOpenApp('player')}
                  className="p-2 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                >
                  <Play size={22} className="text-red-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold truncate">DoloxApp.exe</div>
                    <div className="text-[10px] text-zinc-500">Run Player</div>
                  </div>
                </button>
                <button
                  onClick={() => focusAndOpenApp('studio')}
                  className="p-2 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                >
                  <Wrench size={22} className="text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold truncate">DoloxStudio.exe</div>
                    <div className="text-[10px] text-zinc-500">Open IDE</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    if (!isMuted) playOofSound(volumeLevel / 100);
                    showXpToast(isMuted ? 'Audio is muted' : 'Played uuhhh.wav');
                  }}
                  className="p-2 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                >
                  <Volume2 size={22} className="text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold truncate">uuhhh.wav</div>
                    <div className="text-[10px] text-zinc-500">Play Sound</div>
                  </div>
                </button>
                {[
                  { file: 'Crossroads.rbxl', mapId: 'crossroads' },
                  { file: 'HappyHome.rbxl', mapId: 'happy_home' },
                  { file: 'Doomspire.rbxl', mapId: 'doomspire' },
                  { file: 'SFOTH.rbxl', mapId: 'sfoth' },
                  { file: '100StageObby.rbxl', mapId: 'obby_100' },
                  { file: 'MegaObby.rbxl', mapId: 'mega_obby' },
                  { file: 'DynaBlocks.rbxl', mapId: 'dynablocks_grid' }
                ].map(item => (
                  <button
                    key={item.mapId}
                    onClick={() => {
                      onLaunchMapInPlayer(item.mapId);
                      focusAndOpenApp('player');
                    }}
                    className="p-2 rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 flex items-center gap-2 text-left"
                  >
                    <Folder size={22} className="text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{item.file}</div>
                      <div className="text-[10px] text-zinc-500">Open Place</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (id === 'chat') {
      return <WindowsChatApp os="xp" username={username} />;
    }

    if (id === 'notepad') {
      return (
        <div className="w-full h-full flex flex-col bg-white text-[#111]">
          <div className="px-2 py-0.5 bg-[#ece9d8] border-b border-[#aca899] text-[11px] flex items-center gap-2">
            <button
              onClick={() => {
                try {
                  localStorage.setItem(NOTEPAD_STORAGE_KEY, notepadText);
                } catch {
                  // ignore
                }
                playBlockSnapSound();
                showXpToast('Saved Readme.txt');
              }}
              className="px-1.5 py-0.5 rounded-xs hover:bg-[#316ac5] hover:text-white font-semibold"
            >
              Save
            </button>
            <button
              onClick={() => {
                setNotepadText('');
                showXpToast('New document');
              }}
              className="px-1.5 py-0.5 rounded-xs hover:bg-[#316ac5] hover:text-white"
            >
              New
            </button>
            <button
              onClick={() =>
                setNotepadText(prev => `${prev}\n[${new Date().toLocaleTimeString()}]`)
              }
              className="px-1.5 py-0.5 rounded-xs hover:bg-[#316ac5] hover:text-white"
            >
              Insert Time
            </button>
          </div>
          <textarea
            value={notepadText}
            onChange={(e) => setNotepadText(e.target.value)}
            className="flex-1 w-full p-2.5 font-mono text-xs bg-white text-[#111] resize-none focus:outline-none"
          />
        </div>
      );
    }

    if (id === 'display') {
      return (
        <div className="w-full h-full bg-[#ece9d8] text-[#111] p-3 flex flex-col gap-3 text-xs overflow-y-auto">
          <div className="bg-white border border-[#aca899] rounded p-2.5 shadow-inner flex flex-col items-center">
            <div className="text-[11px] font-bold text-zinc-600 mb-2">
              Desktop Wallpaper &amp; XP Theme Preview
            </div>
            <div className="w-48 h-24 rounded border-4 border-[#2b2e33] overflow-hidden relative shadow">
              {renderWallpaperBackdrop()}
              <div
                className="absolute bottom-0 left-0 right-0 h-3"
                style={{ background: activeTheme.taskbarBg }}
              />
            </div>
          </div>

          <div>
            <div className="font-bold text-[11px] mb-1.5">Windows XP Visual Style (Theme):</div>
            <div className="space-y-1">
              {THEME_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => handleSelectTheme(opt.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded border flex items-center justify-between transition ${
                    xpTheme === opt.id
                      ? 'bg-[#316ac5] text-white border-[#0a246a]'
                      : 'bg-white text-[#111] border-[#aca899] hover:bg-blue-50'
                  }`}
                >
                  <div>
                    <div className="font-bold">{opt.name}</div>
                    <div className={`text-[10px] ${xpTheme === opt.id ? 'text-blue-100' : 'text-zinc-500'}`}>
                      {opt.desc}
                    </div>
                  </div>
                  {xpTheme === opt.id && <span className="text-[10px] font-bold">Active</span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-bold text-[11px] mb-1.5">Desktop Background Wallpaper:</div>
            <div className="space-y-1">
              {WALLPAPER_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => handleSelectWallpaper(opt.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded border flex items-center justify-between transition ${
                    wallpaper === opt.id
                      ? 'bg-[#316ac5] text-white border-[#0a246a]'
                      : 'bg-white text-[#111] border-[#aca899] hover:bg-blue-50'
                  }`}
                >
                  <div>
                    <div className="font-bold">{opt.name}</div>
                    <div className={`text-[10px] ${wallpaper === opt.id ? 'text-blue-100' : 'text-zinc-500'}`}>
                      {opt.desc}
                    </div>
                  </div>
                  {wallpaper === opt.id && <span className="text-[10px] font-bold">Active</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Recycle Bin
    return (
      <div className="w-full h-full bg-white text-[#111] p-3 text-xs flex flex-col gap-2.5 overflow-y-auto">
        <div className="font-bold border-b border-zinc-200 pb-1.5 flex items-center justify-between gap-2">
          <span>Recycle Bin ({recycleItems.length} items)</span>
          <div className="flex items-center gap-1.5">
            {recycleItems.length < INITIAL_RECYCLE_ITEMS.length && (
              <button
                onClick={() => {
                  setRecycleItems(INITIAL_RECYCLE_ITEMS);
                  playBlockSnapSound();
                }}
                className="px-2 py-0.5 bg-[#ece9d8] hover:bg-[#e2decb] border border-[#aca899] rounded-xs text-[11px] flex items-center gap-1"
              >
                <RotateCcw size={11} />
                <span>Restore All</span>
              </button>
            )}
            {recycleItems.length > 0 && (
              <button
                onClick={() => {
                  setRecycleItems([]);
                  playToolEquipSound();
                  showXpToast('Recycle Bin emptied');
                }}
                className="px-2 py-0.5 bg-[#ece9d8] hover:bg-red-50 border border-[#aca899] rounded-xs text-[11px] text-red-700 font-semibold"
              >
                Empty Bin
              </button>
            )}
          </div>
        </div>
        {recycleItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 py-8">
            <Trash2 size={28} className="mb-1 opacity-50" />
            <span>Recycle Bin is empty</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {recycleItems.map(item => (
              <div
                key={item.id}
                className="flex items-center justify-between p-1.5 rounded bg-zinc-50 border border-zinc-200 gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{item.name}</div>
                  <div className="text-[10px] text-zinc-500">{item.detail}</div>
                </div>
                <button
                  onClick={() => {
                    setRecycleItems(prev => prev.filter(r => r.id !== item.id));
                    playBlockSnapSound();
                    showXpToast(`Restored ${item.name}`);
                  }}
                  className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xs text-[10px] font-semibold text-blue-700 shrink-0"
                >
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Shutdown Screen
  if (xpPowerState === 'shutdown') {
    return (
      <div className="w-full h-full bg-[#001a4d] text-white flex flex-col items-center justify-center p-6 select-none text-center">
        <div className="max-w-md space-y-5">
          <div className="text-amber-400 font-black text-2xl sm:text-3xl tracking-tight">
            It is now safe to turn off your computer.
          </div>
          <p className="text-xs text-blue-200">
            Microsoft Windows XP Professional ({year}) — DOLOX Session Saved
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setXpPowerState('welcome');
                if (!isMuted) playXpStartupSound(volumeLevel / 100);
              }}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg flex items-center gap-2"
            >
              <Power size={15} />
              <span>Power On Windows XP</span>
            </button>
            <button
              onClick={onExitXP}
              className="px-4 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs border border-zinc-600"
            >
              Exit to Time Machine
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Welcome / Password Logon Screen
  if (xpPowerState === 'welcome') {
    const handleWelcomeLoginSubmit = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!xpPassword || welcomePasswordInput === xpPassword) {
        setWelcomeError(null);
        setShowPasswordHint(false);
        setWelcomePasswordInput('');
        setXpPowerState('desktop');
        if (!isMuted) playXpStartupSound(volumeLevel / 100);
        showXpToast(`Welcome back, ${username}!`);
      } else {
        if (!isMuted) playXpErrorSound(volumeLevel / 100);
        setWelcomeError('The system could not log you on. Make sure your password is typed correctly.');
      }
    };

    return (
      <div className="w-full h-full flex flex-col select-none bg-[#5a7edc] text-white">
        <div className="h-16 bg-[#003399] border-b-2 border-[#f7941d] px-6 flex items-center justify-between">
          <div className="font-black text-xl italic tracking-tight">
            Microsoft <span className="text-white">Windows</span>
            <span className="text-[#f7941d] text-xs align-top ml-1">XP</span>
          </div>
          <span className="text-xs text-blue-200">DOLOX ({year})</span>
        </div>

        <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-8 p-6 bg-gradient-to-b from-[#6b90e8] to-[#4f72ce]">
          <div className="text-center sm:text-right max-w-xs space-y-1">
            <div className="text-2xl font-bold italic">welcome</div>
            <p className="text-xs text-blue-100">
              {xpPassword ? 'Type your password to log on to Windows XP' : 'Click your user account to begin'}
            </p>
          </div>

          <div className="hidden sm:block w-px h-48 bg-white/35" />

          <div className="space-y-3 w-72">
            <div
              onClick={() => {
                if (!xpPassword) {
                  handleWelcomeLoginSubmit();
                } else {
                  setWelcomeSelected(true);
                }
              }}
              className={`w-full p-3 rounded-lg border-2 flex flex-col gap-2.5 shadow-xl transition cursor-pointer ${
                welcomeSelected
                  ? 'bg-[#00389b]/85 border-amber-300'
                  : 'bg-[#00389b]/50 hover:bg-[#00389b]/75 border-white/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <WindowsProfileAvatar
                  os="xp"
                  className="w-12 h-12 rounded-md border-2 border-amber-300 bg-[#f5cd2f] flex items-center justify-center font-black text-black shadow shrink-0"
                  onChanged={() => showXpToast('Windows XP profile picture updated!')}
                  onError={msg => showXpToast(msg)}
                />
                <div className="min-w-0">
                  <div className="font-bold text-base truncate">{username}</div>
                  <div className="text-[11px] text-amber-200 flex items-center gap-1">
                    {xpPassword ? (
                      <>
                        <Lock size={11} />
                        <span>Password protected</span>
                      </>
                    ) : (
                      <span>Click to log on</span>
                    )}
                  </div>
                </div>
              </div>

              {xpPassword && welcomeSelected && (
                <form
                  onSubmit={handleWelcomeLoginSubmit}
                  onClick={(e) => e.stopPropagation()}
                  className="space-y-2 pt-1"
                >
                  <label className="block text-[11px] text-blue-100">Type your password</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="password"
                      value={welcomePasswordInput}
                      onChange={e => {
                        setWelcomePasswordInput(e.target.value);
                        if (welcomeError) setWelcomeError(null);
                      }}
                      autoFocus
                      placeholder="Password..."
                      className="flex-1 bg-white text-[#111] border-2 border-[#00297a] rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-300"
                    />
                    <button
                      type="submit"
                      title="Log On"
                      className="w-7 h-7 rounded bg-gradient-to-b from-[#66d466] to-[#2e8b2e] border border-white/80 flex items-center justify-center shadow hover:brightness-110 shrink-0"
                    >
                      <ArrowRight size={14} strokeWidth={3} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasswordHint(prev => !prev)}
                      title="Password Hint"
                      className="w-7 h-7 rounded bg-gradient-to-b from-[#4da6ff] to-[#0055cc] border border-white/80 flex items-center justify-center shadow hover:brightness-110 shrink-0"
                    >
                      <HelpCircle size={14} />
                    </button>
                  </div>

                  {showPasswordHint && (
                    <div className="bg-[#ffffe1] text-[#111] border border-black rounded px-2.5 py-1.5 text-[11px] shadow">
                      <strong>Password hint:</strong>{' '}
                      {xpPasswordHint || 'Check Control Panel -> User Accounts'}
                    </div>
                  )}

                  {welcomeError && (
                    <div className="bg-[#ffffe1] text-red-700 border border-red-600 rounded px-2.5 py-1.5 text-[11px] font-semibold shadow">
                      {welcomeError}
                    </div>
                  )}
                </form>
              )}
            </div>

            {onOpenAuth && (
              <button
                onClick={() => {
                  setXpPowerState('desktop');
                  onOpenAuth();
                }}
                className="w-full px-3 py-2 rounded bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-semibold text-center"
              >
                Sign Up / DOLOX Account...
              </button>
            )}
          </div>
        </div>

        <div className="h-14 bg-[#003399] border-t-2 border-[#f7941d] px-6 flex items-center justify-between text-xs">
          <button
            onClick={() => setXpPowerState('shutdown')}
            className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 font-bold flex items-center gap-1.5 shadow"
          >
            <Power size={14} />
            <span>Turn off computer</span>
          </button>
          <button onClick={onExitXP} className="text-blue-200 hover:text-white underline">
            Exit Windows XP
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={desktopRef}
      onClick={() => {
        if (startOpen) {
          setStartOpen(false);
          setAllProgramsOpen(false);
        }
        if (contextMenu) setContextMenu(null);
        if (trayPopover !== 'none') setTrayPopover('none');
        setSelectedIcon(null);
      }}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('[data-xp-window="true"]')) return;
        e.preventDefault();
        const rect = desktopRef.current?.getBoundingClientRect();
        const x = rect ? Math.min(rect.width - 200, Math.max(8, e.clientX - rect.left)) : 120;
        const y = rect ? Math.min(rect.height - 190, Math.max(8, e.clientY - rect.top)) : 120;
        setContextMenu({ x, y });
        setStartOpen(false);
        setAllProgramsOpen(false);
      }}
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background: 'linear-gradient(180deg, #2b7de9 0%, #5ca8f8 46%, #8ec8fc 62%, #4c9a2a 62%, #3b861f 100%)'
      }}
    >
      {/* Active Windows XP Wallpaper */}
      {renderWallpaperBackdrop()}

      {/* Multi-Column Desktop Shortcuts Grid */}
      <div className="relative z-10 p-2 sm:p-2.5 grid grid-cols-4 sm:grid-flow-col sm:grid-rows-8 gap-1.5 sm:gap-2 w-full sm:w-fit">
        {shortcuts.map(sc => {
          const isSel = selectedIcon === sc.key;
          return (
            <button
              key={sc.key}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIcon(sc.key);
                if (sc.onOpen) {
                  sc.onOpen();
                } else {
                  focusAndOpenApp(sc.appId);
                }
              }}
              className={`w-full sm:w-20 flex flex-col items-center gap-1 p-1 rounded transition text-center ${
                isSel ? 'bg-[#0b61ff]/45 ring-1 ring-white/50' : 'hover:bg-white/15'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg shadow-lg border border-white/40 flex items-center justify-center ${sc.bg}`}>
                {sc.icon}
              </div>
              <span
                className="text-[10px] font-semibold text-white leading-tight break-words line-clamp-2"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
              >
                {sc.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Right-Click Context Menu */}
      {contextMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="absolute z-50 w-52 bg-white border border-[#aca899] shadow-xl py-1 text-xs text-[#111]"
        >
          <button
            onClick={() => {
              setContextMenu(null);
              playBlockSnapSound();
              showXpToast('Desktop refreshed');
            }}
            className="w-full px-3 py-1.5 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
          <button
            onClick={cascadeOpenWindows}
            className="w-full px-3 py-1.5 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
          >
            <Layers size={12} />
            <span>Cascade Open Windows</span>
          </button>
          <button
            onClick={minimizeAllApps}
            className="w-full px-3 py-1.5 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
          >
            <Monitor size={12} />
            <span>Show Desktop</span>
          </button>
          <div className="border-t border-zinc-200 my-1" />
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('notepad');
            }}
            className="w-full px-3 py-1.5 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
          >
            <FileText size={12} />
            <span>New Text Document</span>
          </button>
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('paint');
            }}
            className="w-full px-3 py-1.5 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
          >
            <Palette size={12} />
            <span>New MS Paint Drawing</span>
          </button>
          <div className="border-t border-zinc-200 my-1" />
          <button
            onClick={() => {
              setContextMenu(null);
              focusAndOpenApp('display');
            }}
            className="w-full px-3 py-1.5 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
          >
            <Image size={12} />
            <span>Properties (Themes &amp; Wallpaper)</span>
          </button>
        </div>
      )}

      {/* Draggable & Resizable Windows XP Windows */}
      {(Object.values(windows) as XPWindowState[]).map(win => {
        if (!win.isOpen || win.isMinimized) return null;
        const isActive = win.z === highestVisibleZ;

        return (
          <div
            key={win.id}
            data-xp-window="true"
            onPointerDown={() => focusAndOpenApp(win.id)}
            className={`absolute flex flex-col rounded-t-[8px] shadow-2xl overflow-hidden ${
              win.isMaximized ? 'inset-x-0 top-0 bottom-9' : ''
            }`}
            style={{
              zIndex: win.z,
              ...(win.isMaximized
                ? {}
                : {
                    left: `${win.x}px`,
                    top: `${win.y}px`,
                    width: `min(${win.w}px, calc(100vw - 16px))`,
                    height: `min(${win.h}px, calc(100% - 46px))`
                  }),
              border: `3px solid ${isActive ? activeTheme.borderActive : activeTheme.borderInactive}`,
              backgroundColor: '#ece9d8'
            }}
          >
            {/* Authentic Windows XP Title Bar */}
            <div
              onPointerDown={(e) => {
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
              className="h-7 px-2 flex items-center justify-between select-none cursor-move shrink-0"
              style={{
                background: isActive ? activeTheme.titleActive : activeTheme.titleInactive,
                color: isActive ? activeTheme.titleTextActive : '#374151'
              }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-3.5 h-3.5 rounded-xs bg-white/25 border border-white/40 flex items-center justify-center text-[9px] font-black shrink-0">
                  {win.id === 'player' ? 'D' : win.id === 'studio' ? 'S' : win.id === 'ie' ? 'e' : 'XP'}
                </span>
                <span
                  className="text-xs font-bold truncate"
                  style={{
                    textShadow:
                      isActive && activeTheme.titleTextActive === '#ffffff'
                        ? '1px 1px 1px rgba(0,0,0,0.6)'
                        : undefined
                  }}
                >
                  {win.title}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    minimizeApp(win.id);
                  }}
                  className="w-5 h-5 rounded-[3px] border border-white/60 hover:brightness-110 flex items-center justify-center text-white"
                  style={{ background: activeTheme.btnMinMaxBg }}
                  title="Minimize"
                >
                  <Minus size={11} strokeWidth={3} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMaximizeApp(win.id);
                  }}
                  className="w-5 h-5 rounded-[3px] border border-white/60 hover:brightness-110 flex items-center justify-center text-white"
                  style={{ background: activeTheme.btnMinMaxBg }}
                  title="Maximize / Restore"
                >
                  <Square size={9} strokeWidth={2.5} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeApp(win.id);
                  }}
                  className="w-5 h-5 rounded-[3px] border border-white/70 bg-gradient-to-b from-[#f37c66] to-[#d22f18] hover:brightness-110 flex items-center justify-center text-white"
                  title="Close"
                >
                  <X size={11} strokeWidth={3} />
                </button>
              </div>
            </div>

            {/* Window Inner Body */}
            <div className="flex-1 min-h-0 overflow-hidden relative">{renderWindowBody(win.id)}</div>

            {/* Bottom-Right Resize Grip */}
            {!win.isMaximized && (
              <div
                onPointerDown={(e) => {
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
                title="Drag to resize window"
                className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize z-30 flex items-end justify-end p-0.5 opacity-60 hover:opacity-100"
              >
                <span className="w-2 h-2 border-r-2 border-b-2 border-[#7f7c73]" />
              </div>
            )}
          </div>
        );
      })}

      {/* XP Run... Dialog */}
      {isRunOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-14 left-4 z-50 w-80 bg-[#ece9d8] border-2 rounded-t-md shadow-2xl overflow-hidden text-xs text-[#111]"
          style={{ borderColor: activeTheme.borderActive }}
        >
          <div
            className="h-6 px-2 flex items-center justify-between text-white font-bold"
            style={{ background: activeTheme.titleActive, color: activeTheme.titleTextActive }}
          >
            <span>Run</span>
            <button
              onClick={() => setIsRunOpen(false)}
              className="w-4 h-4 rounded-xs bg-[#d22f18] text-white flex items-center justify-center"
            >
              <X size={10} />
            </button>
          </div>
          <form onSubmit={handleRunSubmit} className="p-3 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Terminal size={26} className="text-[#0055ea] shrink-0 mt-0.5" />
              <p className="text-[11px] text-zinc-700 leading-snug">
                Type the name of a program (<code>mspaint</code>, <code>winmine</code>, <code>calc</code>, <code>cmd</code>, <code>notepad</code>, <code>taskmgr</code>, <code>dolox</code>).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Open:</span>
              <input
                type="text"
                value={runInput}
                onChange={e => setRunInput(e.target.value)}
                autoFocus
                className="flex-1 bg-white border border-[#7f9db9] px-2 py-1 text-xs focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-1.5 pt-1">
              <button
                type="submit"
                className="px-4 py-1 bg-[#ece9d8] hover:bg-white border border-[#003c74] rounded-xs font-bold"
              >
                OK
              </button>
              <button
                type="button"
                onClick={() => setIsRunOpen(false)}
                className="px-3 py-1 bg-[#ece9d8] hover:bg-white border border-[#aca899] rounded-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Turn Off Computer XP Dialog */}
      {isShutDownDialogOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-lg overflow-hidden shadow-2xl border-2 border-[#003399] bg-[#5a7edc] text-white">
            <div className="bg-[#003399] px-4 py-2.5 flex items-center justify-between">
              <span className="font-bold text-sm">Turn off computer</span>
              <span className="text-xs font-black italic">Windows XP</span>
            </div>
            <div className="p-5 grid grid-cols-3 gap-3 text-center text-xs">
              <button
                onClick={() => {
                  setIsShutDownDialogOpen(false);
                  setXpPowerState('welcome');
                }}
                className="flex flex-col items-center gap-1.5 p-2 rounded hover:bg-white/15"
              >
                <div className="w-10 h-10 rounded bg-amber-500 border border-white flex items-center justify-center shadow">
                  <RotateCcw size={18} />
                </div>
                <span className="font-bold">Stand By</span>
              </button>
              <button
                onClick={() => {
                  setIsShutDownDialogOpen(false);
                  setXpPowerState('shutdown');
                }}
                className="flex flex-col items-center gap-1.5 p-2 rounded hover:bg-white/15"
              >
                <div className="w-10 h-10 rounded bg-red-600 border border-white flex items-center justify-center shadow">
                  <Power size={18} />
                </div>
                <span className="font-bold">Turn Off</span>
              </button>
              <button
                onClick={() => {
                  setIsShutDownDialogOpen(false);
                  setXpPowerState('welcome');
                  if (!isMuted) playXpStartupSound(volumeLevel / 100);
                }}
                className="flex flex-col items-center gap-1.5 p-2 rounded hover:bg-white/15"
              >
                <div className="w-10 h-10 rounded bg-emerald-600 border border-white flex items-center justify-center shadow">
                  <RefreshCw size={18} />
                </div>
                <span className="font-bold">Restart</span>
              </button>
            </div>
            <div className="bg-[#003399] px-4 py-2 flex justify-end">
              <button
                onClick={() => setIsShutDownDialogOpen(false)}
                className="px-4 py-1 bg-[#ece9d8] text-[#111] font-bold text-xs rounded-xs hover:bg-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* XP Toast Balloon */}
      {xpToast && (
        <div className="absolute bottom-11 right-3 z-50 bg-[#ffffe1] border border-[#000] rounded-md px-3 py-1.5 text-[11px] font-semibold text-[#111] shadow-lg pointer-events-none">
          {xpToast}
        </div>
      )}

      {/* System Tray Popovers (Network, Volume & Clock Calendar) */}
      {trayPopover === 'network' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-10 right-24 z-50 w-56 bg-[#ffffe1] border border-[#111] rounded shadow-xl p-2.5 text-xs text-[#111]"
        >
          <div className="font-bold text-[#0055ea] flex items-center gap-1.5 mb-1">
            <Wifi size={13} />
            <span>Local Area Connection</span>
          </div>
          <div className="text-[11px] text-zinc-700 space-y-0.5">
            <div>Status: Connected</div>
            <div>Speed: 100.0 Mbps</div>
            <div>DOLOX Servers: Online ({year})</div>
          </div>
        </div>
      )}

      {trayPopover === 'volume' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-10 right-14 z-50 w-36 bg-[#ece9d8] border-2 rounded shadow-xl p-2.5 text-xs text-[#111]"
          style={{ borderColor: activeTheme.borderActive }}
        >
          <div className="font-bold text-[11px] mb-1.5 flex items-center justify-between">
            <span>Volume</span>
            <span>{isMuted ? 'Muted' : `${volumeLevel}%`}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volumeLevel}
            onChange={(e) => {
              setIsMuted(false);
              setVolumeLevel(Number(e.target.value));
            }}
            className="w-full accent-[#0055ea]"
          />
          <label className="flex items-center gap-1.5 mt-1.5 text-[11px] cursor-pointer">
            <input
              type="checkbox"
              checked={isMuted}
              onChange={(e) => setIsMuted(e.target.checked)}
            />
            <span>Mute</span>
          </label>
        </div>
      )}

      {trayPopover === 'clock' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-10 right-2 z-50 w-56 bg-[#ece9d8] border-2 rounded shadow-xl p-3 text-xs text-[#111]"
          style={{ borderColor: activeTheme.borderActive }}
        >
          <div className="font-bold text-[#0055ea] mb-1">Date and Time Properties</div>
          <div className="font-mono text-base font-bold">{clockTime}</div>
          <div className="text-[11px] text-zinc-600 mb-2">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="bg-white border border-[#aca899] p-1.5 grid grid-cols-7 gap-0.5 text-center text-[10px]">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="font-bold text-zinc-500">{d}</div>
            ))}
            {Array.from({ length: 30 }, (_, i) => {
              const dayNum = i + 1;
              const isToday = dayNum === new Date().getDate();
              return (
                <div
                  key={dayNum}
                  className={`py-0.5 rounded-xs ${
                    isToday ? 'bg-[#316ac5] text-white font-bold' : 'text-zinc-700'
                  }`}
                >
                  {dayNum}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Authentic Two-Column Windows XP Start Menu + All Programs Flyout */}
      {startOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-9 left-0 z-50 w-80 sm:w-96 rounded-t-lg shadow-2xl border-2 overflow-visible bg-white"
          style={{ borderColor: activeTheme.borderActive }}
        >
          {/* User Banner */}
          <div
            className="p-2.5 flex items-center gap-2.5 text-white rounded-t-md"
            style={{ background: activeTheme.startBannerBg }}
          >
            <WindowsProfileAvatar
              os="xp"
              className="w-10 h-10 rounded border-2 border-white/80 bg-[#f5cd2f] flex items-center justify-center shadow shrink-0"
              fallback={
                <div className="w-5 h-5 rounded-full bg-[#f5cd2f] border border-black/40 flex items-center justify-center text-[9px] font-black text-black">
                  :)
                </div>
              }
              onChanged={() => showXpToast('Windows XP profile picture updated!')}
              onError={msg => showXpToast(msg)}
            />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm drop-shadow truncate">{username}</div>
              <div className="text-[10px] text-blue-100 flex items-center gap-2 flex-wrap">
                <span>Windows XP ({year})</span>
                <button
                  type="button"
                  onClick={() => {
                    saveWindowsProfilePic('xp', null);
                    showXpToast('Profile picture reset to default.');
                  }}
                  className="underline text-sky-100 hover:text-white"
                  title="Reset profile picture"
                >
                  Reset Pic
                </button>
                {onOpenAuth && (
                  <button
                    onClick={() => {
                      setStartOpen(false);
                      onOpenAuth();
                    }}
                    className="underline text-amber-200 hover:text-white font-semibold"
                  >
                    Account
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Two Columns */}
          <div className="grid grid-cols-2 border-t border-amber-400 relative">
            {/* Left White Programs Column */}
            <div className="bg-white p-1.5 space-y-0.5 text-xs text-[#111] border-r border-[#95bdee] flex flex-col justify-between">
              <div className="space-y-0.5">
                <button
                  onClick={() => focusAndOpenApp('player')}
                  className="w-full p-1.5 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
                >
                  <Play size={14} className="text-red-600 shrink-0" />
                  <span className="truncate">DOLOX Player</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('studio')}
                  className="w-full p-1.5 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
                >
                  <Wrench size={14} className="text-blue-600 shrink-0" />
                  <span className="truncate">DOLOX Studio</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('ie')}
                  className="w-full p-1.5 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <Globe size={14} className="text-sky-600 shrink-0" />
                  <span className="truncate">Internet Explorer</span>
                </button>
                <button
                  onClick={() => openGoogleInIE()}
                  className="w-full p-1.5 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
                >
                  <Search size={14} className="text-[#1859d8] shrink-0" />
                  <span className="truncate">Google Search</span>
                </button>
                <button
                  onClick={() => openYoutubeInIE()}
                  className="w-full p-1.5 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
                >
                  <Tv size={14} className="text-[#cc0000] shrink-0" />
                  <span className="truncate">YouTube</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('store')}
                  className="w-full p-1.5 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
                >
                  <ShoppingBag size={14} className="text-emerald-600 shrink-0" />
                  <span className="truncate">XP Store (2,891 Apps)</span>
                </button>
                <div className="border-t border-zinc-200 my-1" />
                <button
                  onClick={() => focusAndOpenApp('paint')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <Palette size={14} className="text-pink-600 shrink-0" />
                  <span className="truncate">Paint</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('minesweeper')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <Bomb size={14} className="text-red-700 shrink-0" />
                  <span className="truncate">Minesweeper</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('mediaplayer')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <Music size={14} className="text-blue-700 shrink-0" />
                  <span className="truncate">Media Player</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('calc')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <Calculator size={14} className="text-sky-700 shrink-0" />
                  <span className="truncate">Calculator</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('cmd')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <Terminal size={14} className="text-zinc-800 shrink-0" />
                  <span className="truncate">Command Prompt</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('notepad')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <FileText size={14} className="text-zinc-600 shrink-0" />
                  <span className="truncate">Notepad</span>
                </button>
                <button
                  onClick={() => focusAndOpenApp('chat')}
                  className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
                >
                  <MessageSquare size={14} className="text-[#0055ea] shrink-0" />
                  <span className="truncate">Windows Messenger</span>
                </button>
              </div>

              <div className="border-t border-zinc-200 pt-1 mt-1">
                <button
                  onClick={() => setAllProgramsOpen(prev => !prev)}
                  onMouseEnter={() => setAllProgramsOpen(true)}
                  className={`w-full p-1.5 rounded flex items-center justify-between font-bold text-left ${
                    allProgramsOpen ? 'bg-[#316ac5] text-white' : 'hover:bg-[#316ac5] hover:text-white'
                  }`}
                >
                  <span>All Programs</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* All Programs Flyout */}
            {allProgramsOpen && (
              <div className="absolute left-full bottom-1 z-50 w-52 bg-white border-2 border-[#0055ea] shadow-2xl p-1.5 text-xs text-[#111] space-y-1">
                <div className="px-2 py-0.5 text-[10px] font-bold text-zinc-500 uppercase">Internet</div>
                <button onClick={() => openYoutubeInIE()} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold">
                  <Tv size={12} className="text-[#cc0000]" /> <span>YouTube</span>
                </button>
                <button onClick={() => openGoogleInIE()} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold">
                  <Search size={12} /> <span>Google Search</span>
                </button>
                <button onClick={() => { navigateIe('https://en.wikipedia.org/wiki/Roblox'); focusAndOpenApp('ie'); }} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <BookOpen size={12} /> <span>Wikipedia</span>
                </button>
                <button onClick={() => focusAndOpenApp('ie')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Globe size={12} /> <span>Internet Explorer 6</span>
                </button>
                <button onClick={() => focusAndOpenApp('store')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold">
                  <ShoppingBag size={12} /> <span>XP Store (2,891 Apps)</span>
                </button>
                <div className="border-t border-zinc-200 my-1" />
                <div className="px-2 py-0.5 text-[10px] font-bold text-zinc-500 uppercase">Accessories</div>
                <button onClick={() => focusAndOpenApp('paint')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Palette size={12} /> <span>Paint</span>
                </button>
                <button onClick={() => focusAndOpenApp('calc')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Calculator size={12} /> <span>Calculator</span>
                </button>
                <button onClick={() => focusAndOpenApp('notepad')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <FileText size={12} /> <span>Notepad</span>
                </button>
                <button onClick={() => focusAndOpenApp('cmd')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Terminal size={12} /> <span>Command Prompt</span>
                </button>
                <div className="border-t border-zinc-200 my-1" />
                <div className="px-2 py-0.5 text-[10px] font-bold text-zinc-500 uppercase">Games &amp; Media</div>
                <button onClick={() => focusAndOpenApp('minesweeper')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Bomb size={12} /> <span>Minesweeper</span>
                </button>
                <button onClick={() => focusAndOpenApp('mediaplayer')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Music size={12} /> <span>Windows Media Player</span>
                </button>
                <div className="border-t border-zinc-200 my-1" />
                <div className="px-2 py-0.5 text-[10px] font-bold text-zinc-500 uppercase">System Tools</div>
                <button onClick={() => focusAndOpenApp('taskmgr')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Activity size={12} /> <span>Task Manager</span>
                </button>
                <button onClick={() => focusAndOpenApp('control')} className="w-full px-2 py-1 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left">
                  <Sliders size={12} /> <span>Control Panel</span>
                </button>
              </div>
            )}

            {/* Right Light-Blue Places, System & 2004-2009 Era Column */}
            <div className="bg-[#d3e5fa] p-1.5 space-y-0.5 text-xs text-[#0a246a]">
              <button
                onClick={() => focusAndOpenApp('documents')}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
              >
                <Folder size={14} className="shrink-0" />
                <span className="truncate">My Documents</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('computer')}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
              >
                <Monitor size={14} className="shrink-0" />
                <span className="truncate">My Computer</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('control')}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
              >
                <Sliders size={14} className="shrink-0" />
                <span className="truncate">Control Panel</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('display')}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
              >
                <Image size={14} className="text-emerald-700 shrink-0" />
                <span className="truncate">Themes &amp; Wallpapers</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('taskmgr')}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
              >
                <Activity size={14} className="shrink-0" />
                <span className="truncate">Task Manager</span>
              </button>
              <button
                onClick={() => focusAndOpenApp('recycle')}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left"
              >
                <Trash2 size={14} className="shrink-0" />
                <span className="truncate">Recycle Bin</span>
              </button>
              <button
                onClick={() => {
                  setStartOpen(false);
                  setIsRunOpen(true);
                }}
                className="w-full p-1 rounded hover:bg-[#316ac5] hover:text-white flex items-center gap-2 text-left font-bold"
              >
                <Terminal size={14} className="shrink-0" />
                <span className="truncate">Run...</span>
              </button>

              <div className="border-t border-[#95bdee] my-1 pt-1 px-1 text-[10px] font-bold uppercase opacity-75">
                XP Era (2004-2009)
              </div>
              <div className="grid grid-cols-3 gap-1 px-1">
                {XP_YEARS.map(y => (
                  <button
                    key={y}
                    onClick={() => {
                      onSelectYear(y);
                      setStartOpen(false);
                    }}
                    className={`py-0.5 rounded text-[10px] font-bold border transition ${
                      year === y
                        ? 'bg-[#316ac5] text-white border-[#0a246a]'
                        : 'bg-white/75 text-[#0a246a] border-[#95bdee] hover:bg-white'
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Start Menu Bottom Bar */}
          <div
            className="px-3 py-1.5 flex items-center justify-between gap-2 text-white text-xs"
            style={{ background: activeTheme.startFooterBg }}
          >
            <button
              onClick={onExitXP}
              className="px-2 py-1 rounded hover:bg-white/20 flex items-center gap-1 text-[11px] font-semibold"
            >
              <ArrowLeft size={12} />
              <span>Exit XP</span>
            </button>
            <div className="flex items-center gap-1.5">
              <button
                onClick={lockXpScreen}
                className="px-2 py-1 rounded hover:bg-white/20 flex items-center gap-1 text-[11px] font-semibold"
                title="Lock Computer (Password)"
              >
                <Lock size={12} className="text-sky-200" />
                <span>Lock</span>
              </button>
              <button
                onClick={lockXpScreen}
                className="px-2 py-1 rounded hover:bg-white/20 flex items-center gap-1 text-[11px] font-semibold"
              >
                <LogOut size={12} className="text-amber-300" />
                <span>Log Off</span>
              </button>
              <button
                onClick={() => {
                  setStartOpen(false);
                  setIsShutDownDialogOpen(true);
                }}
                className="px-2 py-1 rounded hover:bg-white/20 flex items-center gap-1 text-[11px] font-semibold"
              >
                <Power size={12} className="text-red-300" />
                <span>Turn Off</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Windows XP Bottom Taskbar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-0 left-0 right-0 h-9 z-40 flex items-center justify-between shadow-inner"
        style={{
          background: activeTheme.taskbarBg,
          borderTop: `1px solid ${activeTheme.taskbarBorder}`
        }}
      >
        {/* Start Button + Quick Launch + Taskbar Window Tabs */}
        <div className="flex items-center h-full min-w-0 flex-1">
          <button
            onClick={() => {
              setStartOpen(!startOpen);
              setAllProgramsOpen(false);
            }}
            className="h-full px-3 sm:px-4 rounded-r-[12px] flex items-center gap-1.5 text-white font-black italic text-sm shadow-md shrink-0 active:brightness-95"
            style={{
              background: startOpen ? activeTheme.startBtnActiveBg : activeTheme.startBtnBg,
              borderRight: `2px solid ${activeTheme.startBtnBorder}`,
              textShadow: '1px 1px 1px rgba(0,0,0,0.7)'
            }}
          >
            <span className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5">
              <span className="bg-[#f35325] rounded-[1px]" />
              <span className="bg-[#81bc06] rounded-[1px]" />
              <span className="bg-[#05a6f0] rounded-[1px]" />
              <span className="bg-[#ffba08] rounded-[1px]" />
            </span>
            <span>start</span>
          </button>

          {/* Quick Launch Icons */}
          <div className="hidden sm:flex items-center gap-1 px-2 border-r border-white/20 h-6">
            <button
              onClick={minimizeAllApps}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Show Desktop"
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => focusAndOpenApp('ie')}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Launch Internet Explorer"
            >
              <Globe size={14} />
            </button>
            <button
              onClick={() => openGoogleInIE()}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Launch Google Search"
            >
              <Search size={14} />
            </button>
            <button
              onClick={() => openYoutubeInIE()}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Launch YouTube"
            >
              <Tv size={14} />
            </button>
            <button
              onClick={() => focusAndOpenApp('player')}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Launch DOLOX Player"
            >
              <Play size={14} />
            </button>
            <button
              onClick={() => focusAndOpenApp('studio')}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Launch DOLOX Studio"
            >
              <Wrench size={14} />
            </button>
            <button
              onClick={() => focusAndOpenApp('paint')}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Launch MS Paint"
            >
              <Palette size={14} />
            </button>
            <button
              onClick={() => focusAndOpenApp('cmd')}
              className="p-1 rounded hover:bg-white/20 text-white"
              title="Command Prompt"
            >
              <Terminal size={14} />
            </button>
          </div>

          {/* Open Window Taskbar Buttons */}
          <div className="flex items-center gap-1 px-1.5 overflow-x-auto no-scrollbar flex-1">
            {openWindowsList.map(win => {
              const isFocused = !win.isMinimized && win.z === highestVisibleZ;
              return (
                <button
                  key={win.id}
                  onClick={() => toggleTaskbarApp(win.id)}
                  className={`h-6 px-2 rounded-[3px] text-[11px] font-semibold text-white flex items-center gap-1.5 max-w-[140px] shrink-0 transition ${
                    isFocused
                      ? 'bg-black/35 border border-black/45 shadow-inner'
                      : 'bg-white/20 hover:bg-white/30 border border-white/25'
                  }`}
                >
                  <span className="truncate">{win.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* XP Notification Area / System Tray */}
        <div
          className="h-full px-2.5 flex items-center gap-1.5 text-white text-[11px] shrink-0"
          style={{
            background: activeTheme.trayBg,
            borderLeft: `1px solid ${activeTheme.trayBorder}`
          }}
        >
          <button
            onClick={() => setTrayPopover(trayPopover === 'network' ? 'none' : 'network')}
            className="p-0.5 rounded hover:bg-white/20"
            title="Local Area Connection (100.0 Mbps)"
          >
            <Wifi size={13} />
          </button>
          <button
            onClick={() => setTrayPopover(trayPopover === 'volume' ? 'none' : 'volume')}
            className="p-0.5 rounded hover:bg-white/20"
            title="Volume Control"
          >
            {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
          <button
            onClick={() => setTrayPopover(trayPopover === 'clock' ? 'none' : 'clock')}
            className="font-semibold tabular-nums hover:underline"
            title="Date & Time"
          >
            {clockTime}
          </button>
        </div>
      </div>
    </div>
  );
};
