export type StoreCategory =
  | 'Games'
  | 'DOLOX & Studio'
  | 'Internet & Chat'
  | 'Utilities & System'
  | 'Graphics & Media'
  | 'Developer & Office';

export const STORE_CATEGORIES: StoreCategory[] = [
  'Games',
  'DOLOX & Studio',
  'Internet & Chat',
  'Utilities & System',
  'Graphics & Media',
  'Developer & Office'
];

export type StoreMiniAppId =
  | 'pinball'
  | 'memory'
  | 'synth'
  | 'screensaver'
  | 'benchmark'
  | 'runner';

export type StoreLaunchTarget =
  | { type: 'app'; appId: string }
  | { type: 'map'; mapId: string }
  | { type: 'google'; query?: string }
  | { type: 'mini'; miniId: StoreMiniAppId };

export interface RetroStoreApp {
  id: string;
  index: number;
  name: string;
  publisher: string;
  category: StoreCategory;
  version: string;
  sizeLabel: string;
  rating: number;
  downloadsLabel: string;
  description: string;
  badge?: string;
  launchTarget: StoreLaunchTarget;
}

export const XP_STORE_TOTAL = 2891;
export const WIN7_STORE_TOTAL = 3000;
export const WIN10_STORE_TOTAL = 4000;

export const XP_CATEGORY_COUNTS: Record<StoreCategory, number> = {
  Games: 680,
  'DOLOX & Studio': 420,
  'Internet & Chat': 360,
  'Utilities & System': 510,
  'Graphics & Media': 441,
  'Developer & Office': 480
};

export const WIN7_CATEGORY_COUNTS: Record<StoreCategory, number> = {
  Games: 720,
  'DOLOX & Studio': 450,
  'Internet & Chat': 380,
  'Utilities & System': 520,
  'Graphics & Media': 450,
  'Developer & Office': 480
};

export const WIN10_CATEGORY_COUNTS: Record<StoreCategory, number> = {
  Games: 980,
  'DOLOX & Studio': 580,
  'Internet & Chat': 520,
  'Utilities & System': 660,
  'Graphics & Media': 610,
  'Developer & Office': 650
};

interface CategoryTemplates {
  prefixes: string[];
  cores: string[];
  suffixes: string[];
  publishers: string[];
  descriptions: string[];
  miniDefault: StoreMiniAppId;
}

const XP_TEMPLATES: Record<StoreCategory, CategoryTemplates> = {
  Games: {
    prefixes: ['Classic', 'Turbo', 'Super', 'Retro', '3D', 'XP', 'Hyper', 'Deluxe', 'Mega', 'Pocket'],
    cores: [
      'Space Pinball',
      'Solitaire',
      'Spider Solitaire',
      'FreeCell',
      'Hearts',
      'Brick Breaker',
      'BlockBlaster',
      'Asteroid Defender',
      'Pixel Kart',
      'Checkers',
      'Chessmaster',
      'Sudoku',
      'Crossword',
      'Dungeon Crawler',
      'Sky Striker',
      'Tank Wars',
      'Puzzle Bobble',
      'Jewel Quest',
      'Roller Coaster',
      'Golf Pro'
    ],
    suffixes: ['XP Edition', '2004', '2006', '2007', 'Gold', 'SP2', 'Arcade', 'Lite', 'Pack', 'Plus'],
    publishers: ['Microsoft Games', 'Maxis Classic', 'PopCap Archive', 'BloxArcade', 'WinXP Classics'],
    descriptions: [
      'Classic fast-loading Windows XP arcade experience with crisp 2D/3D retro visuals.',
      'Designed for 2001–2009 Windows XP desktops with low RAM overhead and classic audio.'
    ],
    miniDefault: 'pinball'
  },
  'DOLOX & Studio': {
    prefixes: ['BrickBattle', 'Blox', 'Stud', 'Classic', 'Telamon', 'Builderman', '2007', '2008', '2006', 'Tix'],
    cores: [
      'Crossroads Mod',
      'Doomspire Kit',
      'LinkedSword Pack',
      'Rocket Arena SDK',
      'Baseplate Builder',
      'Physics Tweaker',
      'Hat Catalog Browser',
      'SpawnLocation Tool',
      'Script Sandbox',
      'Obby Maker',
      'Studs Texture Pack',
      'Classic UI Skin',
      'Sound Effect Vault',
      'NPC Guard Kit',
      'Terrain Stamper',
      'Teleporter Pad',
      'KillBrick Pack',
      'VIP Door Script'
    ],
    suffixes: ['v1.4', 'v2.0', 'Edition', 'Starter Pack', 'Model Kit', 'Archive', 'Plugin', 'Bundle'],
    publishers: ['DOLOX Community', 'Builderman Labs', 'Clockwork Tools', 'Classic Blox Dev', 'Shedletsky Works'],
    descriptions: [
      'Classic 2006–2009 DOLOX building plugin, texture set, or BrickBattle arena pack.',
      'Optimized for classic Windows XP DOLOX Studio & Player worlds.'
    ],
    miniDefault: 'runner'
  },
  'Internet & Chat': {
    prefixes: ['XP', 'Speed', 'Classic', 'Turbo', 'DialUp', 'Broadband', 'Web', 'Net', 'Hyper', 'Cloud'],
    cores: [
      'MSN Messenger',
      'AIM Client',
      'Yahoo Messenger',
      'IRC Chat',
      'Firefox Browser',
      'Netscape Navigator',
      'Opera Classic',
      'Download Accelerator',
      'RSS Reader',
      'FTP Commander',
      'Mail Express',
      'Google Toolbar',
      'Trillian Chat',
      'Skype Classic',
      'Forum Notifier',
      'Bookmark Sync',
      'Popup Blocker',
      'Web Radio Tuner'
    ],
    suffixes: ['7.5', '2.0', 'SP2', 'Pro', 'Portable', 'Edition', 'Lite', 'Connector', 'Client'],
    publishers: ['Mozilla Archive', 'MSN Team', 'Google Labs', 'AOL Retro', 'XP Netware'],
    descriptions: [
      'Lightweight internet, chat, and web utility built for Internet Explorer 6 & XP networking.',
      'Connect cleanly with classic web protocols, feeds, and instant messaging.'
    ],
    miniDefault: 'runner'
  },
  'Utilities & System': {
    prefixes: ['PowerToys', 'XP', 'Ultra', 'Speed', 'Tweak', 'Clean', 'Smart', 'System', 'Direct', 'Win'],
    cores: [
      'WinRAR Archiver',
      '7-Zip Utility',
      'TweakUI',
      'Defragmenter Pro',
      'Registry Cleaner',
      'CPU Monitor',
      'RAM Optimizer',
      'Battery Bar',
      'Process Explorer',
      'Uninstaller',
      'Clipboard Manager',
      'Desktop Switcher',
      'Mouse Cursor Pack',
      'Startup Manager',
      'Disk Analyzer',
      'Font Installer',
      'Zip Express',
      'File Renamer'
    ],
    suffixes: ['v3.8', 'SP3', 'PowerTool', 'Freeware', 'Utility', 'Plus', '2007', 'XP Edition'],
    publishers: ['Sysinternals', 'Microsoft PowerToys', 'RARLab Archive', 'XP Tools Co', 'TweakBench'],
    descriptions: [
      'Essential Windows XP system enhancement, archiver, or performance utility.',
      'Keeps your XP system tuned with instant diagnostics and classic controls.'
    ],
    miniDefault: 'benchmark'
  },
  'Graphics & Media': {
    prefixes: ['Winamp', 'Media', 'Pixel', 'VLC', 'XP', 'Studio', 'Wave', 'DirectShow', 'Cine', 'Photo'],
    cores: [
      'Audio Player',
      'Codec Pack',
      'Paint.NET',
      'Icon Studio',
      'Screen Recorder',
      'Fraps Counter',
      'HyperCam Capture',
      'GIF Animator',
      'Waveform Editor',
      'MIDI Synthesizer',
      '3D Pipes Saver',
      'Starfield Saver',
      'Wallpaper Changer',
      'Luna Theme Pack',
      'Sprite Editor',
      'Equalizer DSP',
      'CD Ripper',
      'Image Resizer'
    ],
    suffixes: ['Classic', '2.9', 'SP2', 'Skin Pack', 'Studio', 'HD', 'Edition', 'Sampler'],
    publishers: ['Nullsoft Classic', 'VideoLAN Archive', 'XP Media Labs', 'PaintSoft', 'SynthWorks'],
    descriptions: [
      'Classic Windows XP media player, screen capture tool, theme pack, or synthesizer.',
      'Includes retro audio visualization, screensaver modes, and pixel graphics tools.'
    ],
    miniDefault: 'screensaver'
  },
  'Developer & Office': {
    prefixes: ['Visual', 'Notepad++', 'Code', 'Office', 'Hex', 'Script', 'Lua', 'XML', 'Quick', 'Dev'],
    cores: [
      'Lua Editor',
      'Text Pad',
      'Hex Workshop',
      'Compiler Suite',
      'Word Writer',
      'Spreadsheet Calc',
      'Slide Presenter',
      'PDF Viewer',
      'Regex Tester',
      'Diff Tool',
      'Resource Hacker',
      'SQLite Browser',
      'Batch Builder',
      'Color Picker',
      'ASCII Art Studio',
      'Markdown Pad',
      'Project Planner',
      'Snippet Vault'
    ],
    suffixes: ['2005', '2007', 'Express', 'IDE', 'Portable', 'Edition', 'Toolkit', 'v4.2'],
    publishers: ['DevXP', 'OpenOffice Archive', 'NotepadSoft', 'LuaForge', 'HexLab'],
    descriptions: [
      'Developer IDE, Lua scripting helper, or lightweight office productivity suite for XP.',
      'Fast offline document editing, code inspection, and developer diagnostics.'
    ],
    miniDefault: 'synth'
  }
};

const WIN7_TEMPLATES: Record<StoreCategory, CategoryTemplates> = {
  Games: {
    prefixes: ['Aero', 'Purble', 'HD', 'Turbo', '7', 'Ultra', 'Arcade', 'Pixel', 'Crystal', 'Prime'],
    cores: [
      'Space Pinball HD',
      'Purble Place',
      'Mahjong Titans',
      'Chess Titans',
      'Spider Solitaire 7',
      'Brick Breaker Aero',
      'Super Meat Run',
      'World of Goo',
      'Plants Defense',
      'Sky Kart 7',
      'Geometry Dasher',
      'Block Fortress',
      'Pinball FX',
      'Minesweeper Flag',
      'Tower Siege',
      'Neon Racer',
      'Hexa Puzzle',
      'Dungeon Blitz',
      'Space Trader',
      'Golf Titans'
    ],
    suffixes: ['Win7 Edition', '2010', '2011', '2012', 'DirectX 11', 'HD', 'Deluxe', 'Pack', 'Plus', 'Ultimate'],
    publishers: ['Microsoft Casual', 'Oberon Media', 'PopCap 2011', 'AeroGames', 'IndiBlox'],
    descriptions: [
      'Built for Windows 7 Aero desktops with crisp DirectX graphics and smooth frame pacing.',
      'Playable classic 2010–2014 PC title or interactive mini-game right inside Windows 7.'
    ],
    miniDefault: 'pinball'
  },
  'DOLOX & Studio': {
    prefixes: ['2010', '2011', '2012', '2013', 'Aero', 'R6', 'Dynamic', 'Classic', 'Blox', 'Stud'],
    cores: [
      'Crossroads 2012',
      'SFOTH IV Kit',
      'Dynamic Lighting',
      'Smooth Terrain',
      'Toolbox Explorer',
      'Gear & Hat Pack',
      'CoreGui 2011',
      'Leaderstats Script',
      'Animation Rig',
      'Team Spawner',
      'Badge Giver',
      'Topbar Customizer',
      'Part Welder',
      'CFrame Mover',
      'SkyBox Pack',
      'Soundscape Studio',
      'Brickbattle 2012',
      'Obby Checkpoint'
    ],
    suffixes: ['Studio Plugin', 'v3.0', '2012 Pack', 'SDK', 'Suite', 'Remaster', 'Toolkit', 'Pro'],
    publishers: ['DOLOX Studio Labs', 'Shedletsky Works', 'Merely Dev', 'SorceCode', 'BloxEngineer'],
    descriptions: [
      'Modernized 2010–2014 DOLOX Studio plugin, lighting kit, or classic arena map.',
      'Ready to launch directly inside DOLOX Player or Studio on Windows 7.'
    ],
    miniDefault: 'runner'
  },
  'Internet & Chat': {
    prefixes: ['Chrome', 'Aero', 'Speed', 'Flash', 'Web', 'Social', 'Cloud', 'Live', 'Net', 'Stream'],
    cores: [
      'Google Chrome App',
      'Firefox 4',
      'Windows Live Mail',
      'Skype 5',
      'Discord Legacy',
      'Steam Client 2011',
      'TweetDeck',
      'Feedly Reader',
      'FileZilla FTP',
      'uTorrent Classic',
      'Dropbox Sync',
      'Google Drive Sync',
      'YouTube Downloader',
      'Ventrilo Voice',
      'TeamSpeak 3',
      'SpeedTest Widget',
      'WebClipper',
      'LastPass Vault'
    ],
    suffixes: ['Aero', '2012', '64-bit', 'Portable', 'Plus', 'Sync', 'Desktop', 'Lite', 'Pro'],
    publishers: ['Google Chrome Team', 'Valve Legacy', 'Mozilla 2012', 'Windows Live', 'AeroNet'],
    descriptions: [
      'High-speed Windows 7 browser extension, cloud sync utility, or chat client.',
      'Supports modern Aero Snap taskbar integration and Google Work links.'
    ],
    miniDefault: 'runner'
  },
  'Utilities & System': {
    prefixes: ['Aero', 'Rainmeter', 'CCleaner', 'Gadget', '7', 'Sys', 'Smart', 'Power', 'Quick', 'Glass'],
    cores: [
      'CPU Meter Gadget',
      'Weather Sidebar',
      '7-Zip 9.20',
      'WinRAR 4.2',
      'Speccy Hardware',
      'SpaceSniffer',
      'Everything Search',
      'AutoHotkey',
      'Start Orb Changer',
      'Aero Glass Tweaker',
      'Taskbar Dock',
      'Process Hacker',
      'Resource Monitor',
      'Backup & Restore',
      'Drive Cloner',
      'Night Light',
      'F.lux Display',
      'Clipboard Fusion'
    ],
    suffixes: ['x64', 'SP1', 'Gadget', 'Pro', 'Utility', '2012', 'Ultimate', 'Suite'],
    publishers: ['Piriform', 'Voidtools', 'Rainmeter Dev', 'Sysinternals 7', 'AeroTweaks'],
    descriptions: [
      'Desktop gadget, Aero customization tweak, or fast system utility for Windows 7 SP1.',
      'Lightweight native optimization with clean glass UI integration.'
    ],
    miniDefault: 'benchmark'
  },
  'Graphics & Media': {
    prefixes: ['Aero', 'VLC', 'Spotify', 'Camtasia', 'Pixel', 'Wave', 'Audacity', 'GIMP', 'Photo', 'HD'],
    cores: [
      'Media Center',
      'VLC 2.0',
      'Spotify Desktop',
      'Audacity 2.0',
      'Bandicam Recorder',
      'OBS Classic',
      'Paint.NET 3.5',
      'IrfanView 4',
      'Blender 2.6',
      'Inkscape Studio',
      '3D Mystify Saver',
      'Aero Bubbles Saver',
      'FL Studio Demo',
      'HandBrake Encoder',
      'K-Lite Codec',
      'ThumbNailer',
      'Wallpaper Slideshow',
      'Synthesizer Studio'
    ],
    suffixes: ['HD', '2012', 'x64', 'Studio', 'SP1', 'Edition', 'Creative', 'Pack'],
    publishers: ['VideoLAN', 'Spotify 2011', 'Blender Foundation', 'Adobe Flash Labs', 'AeroMedia'],
    descriptions: [
      'Creative graphics editor, HD media player, or Windows 7 Aero screensaver suite.',
      'Supports crisp widescreen rendering and retro digital audio synthesis.'
    ],
    miniDefault: 'screensaver'
  },
  'Developer & Office': {
    prefixes: ['Visual Studio', 'Sublime', 'Git', 'Office', 'Node', 'Python', 'Lua', 'Code', 'SQL', 'Dev'],
    cores: [
      'Sublime Text 2',
      'Notepad++ 6',
      'VS Express 2010',
      'Git Bash',
      'Python 2.7 IDLE',
      'LuaJIT Workbench',
      'LibreOffice Writer',
      'Calc Spreadsheet',
      'SumatraPDF',
      'Fiddler Debugger',
      'Postman Legacy',
      'Wireshark',
      'PuTTY SSH',
      'WinMerge',
      'JSON Formatter',
      'Color Palette Pro',
      'UML Modeler',
      'Markdown Studio'
    ],
    suffixes: ['2010', '2012', 'x64', 'Express', 'IDE', 'Pro', 'Toolkit', 'Portable'],
    publishers: ['Sublime HQ', 'Microsoft Dev', 'Document Foundation', 'Python PSF', 'DevTools 7'],
    descriptions: [
      'Fast coding editor, debugger, or office productivity app tailored for Windows 7.',
      'Includes offline syntax helpers, system telemetry, and clean Aero ergonomics.'
    ],
    miniDefault: 'synth'
  }
};

const XP_FEATURED_APPS: Omit<RetroStoreApp, 'index'>[] = [
  {
    id: 'xp-featured-dolox-player',
    name: 'DOLOX Player (2004–2009)',
    publisher: 'DOLOX Corp',
    category: 'DOLOX & Studio',
    version: 'v2.0.7',
    sizeLabel: '14.2 MB',
    rating: 5.0,
    downloadsLabel: '9.4M',
    badge: 'Official',
    description: 'Launch the classic 3D BrickBattle & building client right inside Windows XP.',
    launchTarget: { type: 'app', appId: 'player' }
  },
  {
    id: 'xp-featured-dolox-studio',
    name: 'DOLOX Studio Classic',
    publisher: 'DOLOX Corp',
    category: 'DOLOX & Studio',
    version: 'v1.9.4',
    sizeLabel: '22.8 MB',
    rating: 4.9,
    downloadsLabel: '4.1M',
    badge: 'Official',
    description: 'Build places, insert classic toolbox models, edit properties, and run Lua commands.',
    launchTarget: { type: 'app', appId: 'studio' }
  },
  {
    id: 'xp-featured-pinball',
    name: '3D Pinball — Space Cadet XP',
    publisher: 'Microsoft / Maxis',
    category: 'Games',
    version: 'v5.1.2600',
    sizeLabel: '3.1 MB',
    rating: 5.0,
    downloadsLabel: '18.2M',
    badge: 'Mini-Game',
    description: 'Playable retro arcade Space Cadet paddle & bumper mini-game right inside XP Store!',
    launchTarget: { type: 'mini', miniId: 'pinball' }
  },
  {
    id: 'xp-featured-minesweeper',
    name: 'Minesweeper Classic',
    publisher: 'Microsoft Entertainment',
    category: 'Games',
    version: 'v5.1',
    sizeLabel: '120 KB',
    rating: 4.9,
    downloadsLabel: '12.5M',
    badge: 'Built-In',
    description: 'Classic 9x9 Minesweeper with timer, flags, and authentic XP board.',
    launchTarget: { type: 'app', appId: 'minesweeper' }
  },
  {
    id: 'xp-featured-google',
    name: 'Google Search (2006 Retro)',
    publisher: 'Google Inc.',
    category: 'Internet & Chat',
    version: 'v1.0',
    sizeLabel: '420 KB',
    rating: 4.9,
    downloadsLabel: '21.0M',
    badge: 'Web',
    description: 'Search DOLOX games, hats, hair, and Windows XP tools in Internet Explorer 6.',
    launchTarget: { type: 'google' }
  },
  {
    id: 'xp-featured-paint',
    name: 'Microsoft Paint (XP)',
    publisher: 'Microsoft Corp',
    category: 'Graphics & Media',
    version: 'v5.1 SP2',
    sizeLabel: '840 KB',
    rating: 4.8,
    downloadsLabel: '8.7M',
    badge: 'Built-In',
    description: 'Draw pixel art, fill colors, and save masterpieces directly to My Pictures.',
    launchTarget: { type: 'app', appId: 'paint' }
  },
  {
    id: 'xp-featured-crossroads',
    name: 'Crossroads BrickBattle Map',
    publisher: 'Telamon / DOLOX',
    category: 'DOLOX & Studio',
    version: '2007 Classic',
    sizeLabel: '1.8 MB',
    rating: 5.0,
    downloadsLabel: '6.9M',
    badge: '3D Map',
    description: 'Jump straight into classic Crossroads with Rocket Launcher, Sword, and Superball.',
    launchTarget: { type: 'map', mapId: 'crossroads' }
  },
  {
    id: 'xp-featured-doomspire',
    name: 'Doomspire Brickbattle',
    publisher: 'Temple of Brickbattle',
    category: 'DOLOX & Studio',
    version: '2008 Classic',
    sizeLabel: '2.1 MB',
    rating: 4.9,
    downloadsLabel: '5.8M',
    badge: '3D Map',
    description: 'Blast opposing colored towers with Rockets and Timebombs in 3D.',
    launchTarget: { type: 'map', mapId: 'doomspire' }
  },
  {
    id: 'xp-featured-memory',
    name: 'XP Retro Memory Match',
    publisher: 'XP Arcade Works',
    category: 'Games',
    version: 'v1.2',
    sizeLabel: '640 KB',
    rating: 4.7,
    downloadsLabel: '1.9M',
    badge: 'Mini-Game',
    description: 'Flip classic XP & DOLOX tiles in a playable quick-match puzzle game.',
    launchTarget: { type: 'mini', miniId: 'memory' }
  },
  {
    id: 'xp-featured-synth',
    name: 'SoundBlaster MIDI & Chiptune Synth',
    publisher: 'XP Audio Labs',
    category: 'Graphics & Media',
    version: 'v2.4',
    sizeLabel: '2.6 MB',
    rating: 4.8,
    downloadsLabel: '2.3M',
    badge: 'Interactive',
    description: 'Play retro 8-bit chords, XP dings, and BrickBattle sound effects live.',
    launchTarget: { type: 'mini', miniId: 'synth' }
  },
  {
    id: 'xp-featured-screensaver',
    name: 'Starfield & 3D Pipes Screensaver',
    publisher: 'Microsoft Plus! XP',
    category: 'Graphics & Media',
    version: 'v5.1',
    sizeLabel: '1.5 MB',
    rating: 4.9,
    downloadsLabel: '7.4M',
    badge: 'Interactive',
    description: 'Watch live animated retro XP starfield & glowing neon grid simulation.',
    launchTarget: { type: 'mini', miniId: 'screensaver' }
  },
  {
    id: 'xp-featured-benchmark',
    name: 'XP CPU & DirectX 9 Benchmark',
    publisher: 'Sysinternals Classic',
    category: 'Utilities & System',
    version: 'v3.0',
    sizeLabel: '1.1 MB',
    rating: 4.8,
    downloadsLabel: '3.2M',
    badge: 'Tool',
    description: 'Run a live CPU, RAM & FPS score benchmark for your Windows XP desktop.',
    launchTarget: { type: 'mini', miniId: 'benchmark' }
  },
  {
    id: 'xp-featured-mediaplayer',
    name: 'Windows Media Player 9',
    publisher: 'Microsoft Corp',
    category: 'Graphics & Media',
    version: 'v9.0',
    sizeLabel: '9.6 MB',
    rating: 4.7,
    downloadsLabel: '11.4M',
    badge: 'Built-In',
    description: 'Play classic XP Startup, OOF, and retro BrickBattle audio tracks.',
    launchTarget: { type: 'app', appId: 'mediaplayer' }
  },
  {
    id: 'xp-featured-cmd',
    name: 'Command Prompt & PowerShell Lite',
    publisher: 'Microsoft Windows',
    category: 'Developer & Office',
    version: 'v5.1',
    sizeLabel: '380 KB',
    rating: 4.8,
    downloadsLabel: '4.5M',
    badge: 'Built-In',
    description: 'Execute classic DOS/XP commands and launch apps directly from terminal.',
    launchTarget: { type: 'app', appId: 'cmd' }
  },
  {
    id: 'xp-featured-calc',
    name: 'Windows XP Calculator',
    publisher: 'Microsoft Windows',
    category: 'Utilities & System',
    version: 'v5.1',
    sizeLabel: '112 KB',
    rating: 4.6,
    downloadsLabel: '6.1M',
    badge: 'Built-In',
    description: 'Classic blue-button XP calculator with quick math and percentage keys.',
    launchTarget: { type: 'app', appId: 'calc' }
  },
  {
    id: 'xp-featured-notepad',
    name: 'Notepad Classic',
    publisher: 'Microsoft Windows',
    category: 'Developer & Office',
    version: 'v5.1',
    sizeLabel: '68 KB',
    rating: 4.7,
    downloadsLabel: '8.2M',
    badge: 'Built-In',
    description: 'Fast plain-text & Lua snippet editor with persistent local saves.',
    launchTarget: { type: 'app', appId: 'notepad' }
  }
];

const WIN7_FEATURED_APPS: Omit<RetroStoreApp, 'index'>[] = [
  {
    id: 'win7-featured-dolox-player',
    name: 'DOLOX Player (2010–2014)',
    publisher: 'DOLOX Corp',
    category: 'DOLOX & Studio',
    version: 'v2012.4',
    sizeLabel: '24.8 MB',
    rating: 5.0,
    downloadsLabel: '19.8M',
    badge: 'Official',
    description: 'Play 2010–2014 DOLOX 3D worlds with classic gear, hats, and Aero integration.',
    launchTarget: { type: 'app', appId: 'player' }
  },
  {
    id: 'win7-featured-dolox-studio',
    name: 'DOLOX Studio 2012',
    publisher: 'DOLOX Corp',
    category: 'DOLOX & Studio',
    version: 'v2.1.4',
    sizeLabel: '38.0 MB',
    rating: 4.9,
    downloadsLabel: '8.6M',
    badge: 'Official',
    description: 'Build places with classic Explorer, Properties, Toolbox, and Lua Command Bar.',
    launchTarget: { type: 'app', appId: 'studio' }
  },
  {
    id: 'win7-featured-chrome',
    name: 'Google Chrome (Windows 7)',
    publisher: 'Google Inc.',
    category: 'Internet & Chat',
    version: 'v24.0',
    sizeLabel: '29.4 MB',
    rating: 4.9,
    downloadsLabel: '34.1M',
    badge: 'Featured',
    description: 'Fast tabbed browser with Google Search, DOLOX Web, and instant bookmarks.',
    launchTarget: { type: 'google' }
  },
  {
    id: 'win7-featured-pinball',
    name: 'Space Cadet Pinball Aero',
    publisher: 'Microsoft Casual Games',
    category: 'Games',
    version: 'v7.1 HD',
    sizeLabel: '4.5 MB',
    rating: 5.0,
    downloadsLabel: '16.5M',
    badge: 'Mini-Game',
    description: 'Playable arcade Space Cadet paddle & bumper mini-game inside Windows 7 Store!',
    launchTarget: { type: 'mini', miniId: 'pinball' }
  },
  {
    id: 'win7-featured-sfoth',
    name: 'Sword Fight on the Heights IV',
    publisher: 'Shedletsky',
    category: 'DOLOX & Studio',
    version: '2011 Classic',
    sizeLabel: '3.2 MB',
    rating: 5.0,
    downloadsLabel: '11.2M',
    badge: '3D Map',
    description: 'Battle across floating sky platforms with classic swords in 3D.',
    launchTarget: { type: 'map', mapId: 'sfoth' }
  },
  {
    id: 'win7-featured-mega-obby',
    name: 'Mega Classic Obby 2012',
    publisher: 'Obby Creators',
    category: 'DOLOX & Studio',
    version: 'v3.4',
    sizeLabel: '2.7 MB',
    rating: 4.9,
    downloadsLabel: '14.3M',
    badge: '3D Map',
    description: 'Jump through checkpoints, neon pads, and lava bricks in classic 2010–2014 style.',
    launchTarget: { type: 'map', mapId: 'mega_obby' }
  },
  {
    id: 'win7-featured-sticky',
    name: 'Windows 7 Sticky Notes',
    publisher: 'Microsoft Aero',
    category: 'Utilities & System',
    version: 'v6.1 SP1',
    sizeLabel: '540 KB',
    rating: 4.8,
    downloadsLabel: '9.1M',
    badge: 'Built-In',
    description: 'Pin colorful yellow, blue, and pink notes directly on your Windows 7 desktop.',
    launchTarget: { type: 'app', appId: 'sticky' }
  },
  {
    id: 'win7-featured-snipping',
    name: 'Snipping Tool 7',
    publisher: 'Microsoft Aero',
    category: 'Graphics & Media',
    version: 'v6.1',
    sizeLabel: '690 KB',
    rating: 4.8,
    downloadsLabel: '7.5M',
    badge: 'Built-In',
    description: 'Capture crisp snapshots and save drawings to your Windows 7 Pictures library.',
    launchTarget: { type: 'app', appId: 'snipping' }
  },
  {
    id: 'win7-featured-minesweeper',
    name: 'Minesweeper 7 Aero',
    publisher: 'Microsoft Games',
    category: 'Games',
    version: 'v6.1',
    sizeLabel: '2.2 MB',
    rating: 4.9,
    downloadsLabel: '15.0M',
    badge: 'Built-In',
    description: 'Classic 9x9 Minesweeper ready for quick Windows 7 puzzle breaks.',
    launchTarget: { type: 'app', appId: 'minesweeper' }
  },
  {
    id: 'win7-featured-memory',
    name: 'Aero Card Memory Match',
    publisher: 'Win7 Casual Studio',
    category: 'Games',
    version: 'v2.0',
    sizeLabel: '980 KB',
    rating: 4.8,
    downloadsLabel: '4.4M',
    badge: 'Mini-Game',
    description: 'Playable pair-matching card challenge with score and move counter.',
    launchTarget: { type: 'mini', miniId: 'memory' }
  },
  {
    id: 'win7-featured-synth',
    name: 'Aero Beat & Chiptune Studio',
    publisher: 'WaveLab 7',
    category: 'Graphics & Media',
    version: 'v3.1',
    sizeLabel: '5.2 MB',
    rating: 4.8,
    downloadsLabel: '3.7M',
    badge: 'Interactive',
    description: 'Interactive synth keyboard & retro sound sampler running natively in browser.',
    launchTarget: { type: 'mini', miniId: 'synth' }
  },
  {
    id: 'win7-featured-screensaver',
    name: 'Aero Bubbles & Starfield Saver',
    publisher: 'Windows 7 Aero',
    category: 'Graphics & Media',
    version: 'v6.1',
    sizeLabel: '3.0 MB',
    rating: 4.9,
    downloadsLabel: '10.6M',
    badge: 'Interactive',
    description: 'Live animated translucent Aero particles & cosmic starfield display.',
    launchTarget: { type: 'mini', miniId: 'screensaver' }
  },
  {
    id: 'win7-featured-benchmark',
    name: 'Windows Experience Index (WEI)',
    publisher: 'Microsoft Windows 7',
    category: 'Utilities & System',
    version: 'v6.1 SP1',
    sizeLabel: '1.4 MB',
    rating: 4.8,
    downloadsLabel: '8.9M',
    badge: 'Tool',
    description: 'Test CPU, Aero Graphics, RAM, and Primary Disk ratings in real time.',
    launchTarget: { type: 'mini', miniId: 'benchmark' }
  },
  {
    id: 'win7-featured-paint',
    name: 'Paint Ribbon Edition',
    publisher: 'Microsoft Windows 7',
    category: 'Graphics & Media',
    version: 'v6.1',
    sizeLabel: '1.6 MB',
    rating: 4.7,
    downloadsLabel: '11.0M',
    badge: 'Built-In',
    description: 'Sketch pixel art, fill areas, and save images straight to Libraries.',
    launchTarget: { type: 'app', appId: 'paint' }
  },
  {
    id: 'win7-featured-mediaplayer',
    name: 'Windows Media Player 12',
    publisher: 'Microsoft Corp',
    category: 'Graphics & Media',
    version: 'v12.0',
    sizeLabel: '14.5 MB',
    rating: 4.8,
    downloadsLabel: '13.4M',
    badge: 'Built-In',
    description: 'Streamlined Windows 7 audio player for classic soundtracks & SFX.',
    launchTarget: { type: 'app', appId: 'mediaplayer' }
  },
  {
    id: 'win7-featured-ie9',
    name: 'Internet Explorer 9',
    publisher: 'Microsoft Corp',
    category: 'Internet & Chat',
    version: 'v9.0',
    sizeLabel: '18.1 MB',
    rating: 4.6,
    downloadsLabel: '15.8M',
    badge: 'Built-In',
    description: 'Hardware-accelerated 2011 browser pinned cleanly to the Aero Superbar.',
    launchTarget: { type: 'app', appId: 'ie' }
  }
];

const WIN10_TEMPLATES: Record<StoreCategory, CategoryTemplates> = {
  Games: {
    prefixes: ['Universal', 'Xbox Live', 'UWP', 'Ultra', 'Modern', 'Pixel', '3D', 'NextGen', 'Turbo', 'Prime'],
    cores: [
      'Asphalt Nitro',
      'Minecraft Win10',
      'Crossy Blocks',
      'Pinball FX2',
      'Solitaire Collection',
      'Candy Crush Win10',
      'Sky Striker UWP',
      'Brick Breaker 10',
      'Dungeon Hunter',
      'Cyber Kart',
      'Tetris Blitz',
      'Hill Climb 10',
      'Neon Run',
      'Space Cadet 10',
      'Tile Master',
      'Roblox Tycoon Sim',
      'Tower Defense X',
      'Gem Match',
      'Rocket Drift',
      'Puzzle Forge'
    ],
    suffixes: ['UWP', 'Win10 Edition', '2015', 'Xbox Edition', 'DirectX 12', 'Pro', 'Plus', 'Deluxe', 'Lite', 'Pack'],
    publishers: ['Microsoft Studios', 'Gameloft UWP', 'Mojang Win10', 'ModernPlay', 'Xbox Casual'],
    descriptions: [
      'Universal Windows 10 Store game with responsive scaling and live tile updates.',
      'Ready for instant launch on Windows 10 desktops and tablets.'
    ],
    miniDefault: 'pinball'
  },
  'DOLOX & Studio': {
    prefixes: ['2014', '2015', 'Smooth', 'R6', 'Neon', 'Catalog', 'BrickBattle', 'UGC', 'Dynamic', 'Core'],
    cores: [
      'Crossroads 2015',
      'Prison Life Mod',
      'Natural Disaster Kit',
      'Guest Outfit Pack',
      'Smooth Terrain Pack',
      'Studio 2015 Plugin',
      'Neon Brick Pack',
      'TopbarGui V2',
      'R6 Animator',
      'Hair Catalog Sync',
      'Badge & Gamepass Kit',
      'Tycoon Dropper Kit',
      'Obby Checkpoints',
      'Sound Effects 2015',
      'Lighting Preset',
      'Team Spawn Rig',
      'Teleport Door',
      'Sword Arena Kit'
    ],
    suffixes: ['2015', 'UWP', 'Kit', 'Plugin', 'v4.0', 'Edition', 'Remaster', 'Bundle'],
    publishers: ['DOLOX Studio 2015', 'Clonetrooper Tools', 'Stravant Plugins', 'DOLOX Catalog', 'BloxForge'],
    descriptions: [
      '2014–2015 DOLOX Studio module, Catalog item pack, or playable 3D map.',
      'Launches directly into DOLOX Player or DOLOX Studio inside Windows 10.'
    ],
    miniDefault: 'runner'
  },
  'Internet & Chat': {
    prefixes: ['Edge', 'Chrome', 'Google', 'Cloud', 'Live', 'Stream', 'Fast', 'Social', 'Sync', 'Web'],
    cores: [
      'Google Work Suite',
      'Chrome Tab Sync',
      'Gmail Desktop',
      'Drive Sync 10',
      'Discord Alpha',
      'Slack Desktop',
      'Skype Preview',
      'Twitter Win10',
      'Reddit Readit',
      'TubeCast',
      'Edge AdBlock',
      'Web Clipper',
      'FeedLab RSS',
      'SpeedTest 10',
      'CloudDrop',
      'Telegram Win10',
      'Bookmark Bridge',
      'Weather Radar Live'
    ],
    suffixes: ['UWP', '2015', 'Win10', 'App', 'Extension', 'Sync', 'Pro', 'Lite', 'Desktop'],
    publishers: ['Google Work', 'Microsoft Edge Team', 'ModernWeb', 'CloudApps', 'SocialUWP'],
    descriptions: [
      'Cloud productivity app, Google Work connector, or modern Windows 10 web tool.',
      'Integrates cleanly with Google Chrome & Microsoft Edge inside Windows 10.'
    ],
    miniDefault: 'runner'
  },
  'Utilities & System': {
    prefixes: ['Modern', 'Win10', 'Power', 'Quick', 'Smart', 'System', 'Ultra', 'Task', 'Clean', 'Cortana'],
    cores: [
      'Task Bar Tweaker',
      '7-Zip Modern',
      'EarTrumpet Audio',
      'CPU Gauge UWP',
      'Battery Tile',
      'Files Explorer UWP',
      'Clipboard Cloud',
      'Night Focus',
      'RAM Cleaner 10',
      'Disk Space Analyzer',
      'ShareX Capture',
      'Everything 10',
      'Wi-Fi Analyzer',
      'Startup Control',
      'Shortcut Studio',
      'Color Eyedropper',
      'SysMonitor Tile',
      'Quick Timer'
    ],
    suffixes: ['Win10', 'UWP', 'x64', 'Pro', '2015', 'Suite', 'Utility', 'Plus'],
    publishers: ['Microsoft Store Tools', 'ModernSys', 'DevUtilities', 'Win10 Tweaks', 'TileWorks'],
    descriptions: [
      'Modern Windows 10 desktop utility, file organizer, or performance monitor.',
      'Built for instant launch from Start Tiles or Action Center.'
    ],
    miniDefault: 'benchmark'
  },
  'Graphics & Media': {
    prefixes: ['Groove', 'VLC', 'Photos', 'Studio', 'Pixel', 'Wave', '4K', 'Holo', 'Audio', 'Cine'],
    cores: [
      'Groove Music',
      'VLC UWP',
      'OBS Studio 10',
      'Paint 3D Preview',
      'Audacity Win10',
      'Polarr Photo',
      'Inkscape UWP',
      'Kodi Media',
      'SoundCloud UWP',
      'Equalizer Pro',
      'Starfield 10 Saver',
      'Synth Pad Studio',
      'GIF Maker 10',
      'Screen Snipper',
      'Icon Composer',
      'Video Trimmer',
      'Wallpaper Hub',
      'Wave Visualizer'
    ],
    suffixes: ['UWP', '2015', 'HD', 'Studio', 'Win10', 'Creative', 'Pro', 'Pack'],
    publishers: ['Microsoft Media', 'VideoLAN', 'Polarr Lab', 'WaveStudio 10', 'CreativeUWP'],
    descriptions: [
      'Creative photo, audio, synth, or media playback app for Windows 10.',
      'Features crisp dark/light modern UI and live interactive previews.'
    ],
    miniDefault: 'screensaver'
  },
  'Developer & Office': {
    prefixes: ['VS Code', 'Google', 'Office', 'Dev', 'Terminal', 'Git', 'Lua', 'SQL', 'Note', 'Type'],
    cores: [
      'Google Docs Offline',
      'Google Sheets Pro',
      'VS Code Insider',
      'Windows Terminal',
      'Notepad Next',
      'Python 3 UWP',
      'Lua Studio 10',
      'OneNote UWP',
      'Drawboard PDF',
      'JSON Inspector',
      'Git Kraken Lite',
      'Regex Workbench',
      'Postman App',
      'Markdown Ink',
      'UML Sketch',
      'REST Tester',
      'Color Palette Sync',
      'Snippet Cloud'
    ],
    suffixes: ['2015', 'UWP', 'Insider', 'Workspace', 'Pro', 'IDE', 'Portable', 'v1.0'],
    publishers: ['Google Work', 'Microsoft Dev', 'CodeCraft', 'OfficeUWP', 'OpenDev'],
    descriptions: [
      'Google Work office app, developer IDE, or Lua/TypeScript utility for Windows 10.',
      'Supports fast keyboard shortcuts and persistent desktop workflow.'
    ],
    miniDefault: 'synth'
  }
};

const WIN10_FEATURED_APPS: Omit<RetroStoreApp, 'index'>[] = [
  {
    id: 'win10-featured-dolox-player',
    name: 'DOLOX Player (2015 Edition)',
    publisher: 'DOLOX Corp',
    category: 'DOLOX & Studio',
    version: 'v2015.6',
    sizeLabel: '32.4 MB',
    rating: 5.0,
    downloadsLabel: '42.1M',
    badge: 'Official',
    description: 'Play 2014–2015 DOLOX 3D games with Smooth Topbar UI, Neon parts, and Catalog hairstyles.',
    launchTarget: { type: 'app', appId: 'player' }
  },
  {
    id: 'win10-featured-dolox-studio',
    name: 'DOLOX Studio 2015',
    publisher: 'DOLOX Corp',
    category: 'DOLOX & Studio',
    version: 'v3.0.2',
    sizeLabel: '46.5 MB',
    rating: 4.9,
    downloadsLabel: '15.2M',
    badge: 'Official',
    description: 'Create 3D places, neon builds, and Lua scripts inside Windows 10.',
    launchTarget: { type: 'app', appId: 'studio' }
  },
  {
    id: 'win10-featured-chrome',
    name: 'Google Chrome & Search',
    publisher: 'Google Inc.',
    category: 'Internet & Chat',
    version: 'v44.0',
    sizeLabel: '38.2 MB',
    rating: 4.9,
    downloadsLabel: '89.0M',
    badge: 'Google Work',
    description: 'Browse Google Search, YouTube, Wikipedia, and DOLOX 2015 catalog right on Windows 10.',
    launchTarget: { type: 'app', appId: 'chrome' }
  },
  {
    id: 'win10-featured-gdocs',
    name: 'Google Docs & Drive',
    publisher: 'Google Work',
    category: 'Developer & Office',
    version: 'v2.4',
    sizeLabel: '12.0 MB',
    rating: 4.9,
    downloadsLabel: '31.4M',
    badge: 'Google Work',
    description: 'Create, edit, and save live documents and Sheets directly inside Windows 10.',
    launchTarget: { type: 'app', appId: 'gdocs' }
  },
  {
    id: 'win10-featured-gmail',
    name: 'Gmail Desktop Client',
    publisher: 'Google Work',
    category: 'Internet & Chat',
    version: 'v3.1',
    sizeLabel: '8.4 MB',
    rating: 4.8,
    downloadsLabel: '26.7M',
    badge: 'Google Work',
    description: 'Read, compose, and star messages in your Windows 10 Google Work inbox.',
    launchTarget: { type: 'app', appId: 'gmail' }
  },
  {
    id: 'win10-featured-pinball',
    name: 'Pinball FX — Space Cadet 10',
    publisher: 'Microsoft Studios',
    category: 'Games',
    version: 'v10.0 UWP',
    sizeLabel: '6.8 MB',
    rating: 5.0,
    downloadsLabel: '22.4M',
    badge: 'Mini-Game',
    description: 'Playable arcade Space Cadet paddle & bumper mini-game inside Microsoft Store!',
    launchTarget: { type: 'mini', miniId: 'pinball' }
  },
  {
    id: 'win10-featured-crossroads',
    name: 'Crossroads 2015 Remaster',
    publisher: 'DOLOX Classics',
    category: 'DOLOX & Studio',
    version: '2015',
    sizeLabel: '3.4 MB',
    rating: 5.0,
    downloadsLabel: '19.1M',
    badge: '3D Map',
    description: 'Jump directly into Crossroads Arena inside the 2015 DOLOX Player.',
    launchTarget: { type: 'map', mapId: 'crossroads' }
  },
  {
    id: 'win10-featured-doomspire',
    name: 'Doomspire Brickbattle 2015',
    publisher: 'Temple of Brickbattle',
    category: 'DOLOX & Studio',
    version: '2015',
    sizeLabel: '3.9 MB',
    rating: 4.9,
    downloadsLabel: '17.6M',
    badge: '3D Map',
    description: 'Battle across four destructible towers in 3D Brickbattle action.',
    launchTarget: { type: 'map', mapId: 'doomspire' }
  },
  {
    id: 'win10-featured-memory',
    name: 'Fluent Tile Memory Match',
    publisher: 'Microsoft Casual',
    category: 'Games',
    version: 'v2.5',
    sizeLabel: '1.2 MB',
    rating: 4.8,
    downloadsLabel: '7.2M',
    badge: 'Mini-Game',
    description: 'Playable Windows 10 tile pair-matching puzzle game.',
    launchTarget: { type: 'mini', miniId: 'memory' }
  },
  {
    id: 'win10-featured-synth',
    name: 'Groove Synth & Chiptune Pad',
    publisher: 'Microsoft Media',
    category: 'Graphics & Media',
    version: 'v4.0',
    sizeLabel: '7.1 MB',
    rating: 4.8,
    downloadsLabel: '6.3M',
    badge: 'Interactive',
    description: 'Interactive synth keyboard & retro DOLOX SFX sampler right in the Store.',
    launchTarget: { type: 'mini', miniId: 'synth' }
  },
  {
    id: 'win10-featured-screensaver',
    name: 'Starfield & Cosmic Grid 10',
    publisher: 'Microsoft UWP',
    category: 'Graphics & Media',
    version: 'v10.0',
    sizeLabel: '4.1 MB',
    rating: 4.9,
    downloadsLabel: '11.8M',
    badge: 'Interactive',
    description: 'Live interactive animated starfield & retro vector canvas.',
    launchTarget: { type: 'mini', miniId: 'screensaver' }
  },
  {
    id: 'win10-featured-benchmark',
    name: 'Windows 10 System Benchmark',
    publisher: 'Sysinternals 10',
    category: 'Utilities & System',
    version: 'v4.2',
    sizeLabel: '2.0 MB',
    rating: 4.8,
    downloadsLabel: '9.4M',
    badge: 'Tool',
    description: 'Run live CPU, DirectX 12, memory, and disk performance tests.',
    launchTarget: { type: 'mini', miniId: 'benchmark' }
  },
  {
    id: 'win10-featured-minesweeper',
    name: 'Microsoft Minesweeper 10',
    publisher: 'Microsoft Studios',
    category: 'Games',
    version: 'v3.2',
    sizeLabel: '4.4 MB',
    rating: 4.9,
    downloadsLabel: '28.5M',
    badge: 'Built-In',
    description: 'Classic 9x9 Minesweeper built right into Windows 10.',
    launchTarget: { type: 'app', appId: 'minesweeper' }
  },
  {
    id: 'win10-featured-paint',
    name: 'Paint Studio 10',
    publisher: 'Microsoft Corp',
    category: 'Graphics & Media',
    version: 'v10.0',
    sizeLabel: '2.1 MB',
    rating: 4.7,
    downloadsLabel: '14.2M',
    badge: 'Built-In',
    description: 'Paint digital art and save snapshots straight into Documents & Pictures.',
    launchTarget: { type: 'app', appId: 'paint' }
  },
  {
    id: 'win10-featured-weather',
    name: 'MSN Weather & News Live',
    publisher: 'Microsoft Corp',
    category: 'Utilities & System',
    version: 'v4.8',
    sizeLabel: '5.5 MB',
    rating: 4.7,
    downloadsLabel: '16.0M',
    badge: 'Built-In',
    description: 'Check live forecasts and 2015 DOLOX headlines.',
    launchTarget: { type: 'app', appId: 'weather' }
  },
  {
    id: 'win10-featured-clock',
    name: 'Alarms & World Clock',
    publisher: 'Microsoft Corp',
    category: 'Utilities & System',
    version: 'v10.0',
    sizeLabel: '1.9 MB',
    rating: 4.7,
    downloadsLabel: '12.1M',
    badge: 'Built-In',
    description: 'Stopwatch, timer, and world clocks built natively for Windows 10.',
    launchTarget: { type: 'app', appId: 'clock' }
  }
];

function buildStoreCatalog(
  osMode: 'xp' | 'win7' | 'win10',
  categoryCounts: Record<StoreCategory, number>,
  featured: Omit<RetroStoreApp, 'index'>[],
  templates: Record<StoreCategory, CategoryTemplates>
): RetroStoreApp[] {
  const result: RetroStoreApp[] = [];
  const usedNames = new Set<string>();
  const remainingByCat: Record<StoreCategory, number> = { ...categoryCounts };

  // Add featured apps first (deducting from each category quota)
  featured.forEach((item) => {
    if (remainingByCat[item.category] > 0) {
      remainingByCat[item.category] -= 1;
      usedNames.add(item.name.toLowerCase());
      result.push({
        ...item,
        index: result.length + 1
      });
    }
  });

  const mapRotation = ['crossroads', 'doomspire', 'chaos_canyon', 'sfoth', 'mega_obby', 'happy_home'];
  const miniRotation: StoreMiniAppId[] = ['pinball', 'memory', 'synth', 'screensaver', 'benchmark', 'runner'];

  // Deterministic generation to hit exact category counts
  STORE_CATEGORIES.forEach((cat, catIdx) => {
    const count = remainingByCat[cat];
    const tpl = templates[cat];
    for (let i = 0; i < count; i++) {
      const pIdx = i % tpl.prefixes.length;
      const cIdx = Math.floor(i / tpl.prefixes.length) % tpl.cores.length;
      const sIdx = Math.floor(i / (tpl.prefixes.length * tpl.cores.length)) % tpl.suffixes.length;
      const round = Math.floor(i / (tpl.prefixes.length * tpl.cores.length * tpl.suffixes.length));

      let candidateName = `${tpl.prefixes[pIdx]} ${tpl.cores[cIdx]} ${tpl.suffixes[sIdx]}`;
      if (round > 0 || usedNames.has(candidateName.toLowerCase())) {
        candidateName = `${candidateName} #${i + 1}`;
      }
      usedNames.add(candidateName.toLowerCase());

      const seed = (i + 1) * (catIdx + 3) + (osMode === 'win10' ? 1000 : osMode === 'win7' ? 700 : 200);
      const major = 1 + (seed % 6);
      const minor = (seed * 3) % 10;
      const sizeKb = 180 + ((seed * 37) % 48000);
      const sizeLabel =
        sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
      const rating = Number((4.0 + ((seed % 11) * 0.1)).toFixed(1));
      const dlK = 12 + ((seed * 19) % 980);
      const downloadsLabel = dlK >= 500 ? `${(dlK / 100).toFixed(1)}M` : `${dlK}K`;

      let launchTarget: StoreLaunchTarget;
      if (cat === 'DOLOX & Studio') {
        if (i % 3 === 0) {
          launchTarget = { type: 'map', mapId: mapRotation[i % mapRotation.length] };
        } else if (i % 3 === 1) {
          launchTarget = { type: 'app', appId: 'studio' };
        } else {
          launchTarget = { type: 'app', appId: 'player' };
        }
      } else if (cat === 'Internet & Chat' && i % 4 === 0) {
        launchTarget = { type: 'google', query: tpl.cores[cIdx] };
      } else if (i % 5 === 0) {
        launchTarget = { type: 'mini', miniId: tpl.miniDefault };
      } else if (i % 7 === 0) {
        launchTarget = { type: 'mini', miniId: miniRotation[seed % miniRotation.length] };
      } else {
        launchTarget = { type: 'mini', miniId: 'runner' };
      }

      result.push({
        id: `${osMode}-app-${catIdx}-${i + 1}`,
        index: result.length + 1,
        name: candidateName,
        publisher: tpl.publishers[seed % tpl.publishers.length],
        category: cat,
        version: `v${major}.${minor}`,
        sizeLabel,
        rating,
        downloadsLabel,
        description: tpl.descriptions[seed % tpl.descriptions.length],
        badge: i < 4 ? 'Top Pick' : seed % 6 === 0 ? 'Freeware' : undefined,
        launchTarget
      });
    }
  });

  return result;
}

export const XP_STORE_APPS: RetroStoreApp[] = buildStoreCatalog(
  'xp',
  XP_CATEGORY_COUNTS,
  XP_FEATURED_APPS,
  XP_TEMPLATES
);

export const WIN7_STORE_APPS: RetroStoreApp[] = buildStoreCatalog(
  'win7',
  WIN7_CATEGORY_COUNTS,
  WIN7_FEATURED_APPS,
  WIN7_TEMPLATES
);

export const WIN10_STORE_APPS: RetroStoreApp[] = buildStoreCatalog(
  'win10',
  WIN10_CATEGORY_COUNTS,
  WIN10_FEATURED_APPS,
  WIN10_TEMPLATES
);
