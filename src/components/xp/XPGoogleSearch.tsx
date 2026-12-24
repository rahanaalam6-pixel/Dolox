import React, { useState, useEffect } from 'react';
import { RobloxYear } from '../../types/roblox';
import {
  CLASSIC_HATS,
  CLASSIC_SHIRTS,
  CLASSIC_TSHIRTS,
  isGuestSupportedYear,
  GUEST_HAT_IDS,
  GUEST_SHIRT_IDS,
  GUEST_TSHIRT_IDS
} from '../../data/robloxHistory';
import { playBlockSnapSound, playToolEquipSound } from '../../audio/retroSounds';
import { Search, Play, Monitor, ExternalLink, Sparkles, Tv, BookOpen, Globe } from 'lucide-react';

export type XPGoogleTargetApp =
  | 'player'
  | 'studio'
  | 'paint'
  | 'minesweeper'
  | 'calc'
  | 'cmd'
  | 'mediaplayer'
  | 'control'
  | 'display'
  | 'documents'
  | 'notepad';

interface XPGoogleSearchProps {
  year: RobloxYear;
  initialQuery?: string;
  initialTab?: 'web' | 'images';
  browserLabel?: string;
  onOpenDoloxUrl: (url: string) => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onOpenXpApp: (appId: XPGoogleTargetApp) => void;
}

interface SearchEntry {
  id: string;
  title: string;
  url: string;
  snippet: string;
  category: 'games' | 'catalog' | 'xp' | 'web';
  keywords: string;
  actionLabel: string;
  onSelect: () => void;
}

interface LiveWebSearchState {
  loading: boolean;
  abstract: { title: string; text: string; url: string } | null;
  wikiResults: Array<{ title: string; snippet: string; url: string }>;
  ytResults: Array<{ id: string; title: string; channel: string; duration: string; thumbnail: string }>;
}

function evaluateSafeMath(expr: string): string | null {
  const cleaned = expr.replace(/\s+/g, '');
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) return null;
  if (!/[+\-*/]/.test(cleaned)) return null;
  try {
    // Only arithmetic digits & basic operators are allowed by the strict regex above
    const fn = new Function(`return (${cleaned});`);
    const result = fn();
    if (typeof result === 'number' && Number.isFinite(result)) {
      return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(6)));
    }
    return null;
  } catch {
    return null;
  }
}

export const XPGoogleSearch: React.FC<XPGoogleSearchProps> = ({
  year,
  initialQuery = '',
  initialTab = 'web',
  browserLabel,
  onOpenDoloxUrl,
  onLaunchMapInPlayer,
  onOpenXpApp
}) => {
  const supportsGuest = isGuestSupportedYear(year);
  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [searchTab, setSearchTab] = useState<'web' | 'images' | 'games' | 'catalog' | 'xp'>(
    initialTab === 'images' ? 'images' : 'web'
  );
  const [liveState, setLiveState] = useState<LiveWebSearchState>({
    loading: false,
    abstract: null,
    wikiResults: [],
    ytResults: []
  });

  const popularQueries = supportsGuest
    ? ['YouTube', 'Wikipedia', 'DOLOX Games', 'Crossroads', 'Guest Wife Hair', 'MS Paint', 'Minesweeper']
    : ['YouTube', 'Wikipedia', 'DOLOX Games', 'Crossroads', 'Happy Home', 'MS Paint', 'Minesweeper'];

  useEffect(() => {
    setInputValue(initialQuery);
    setActiveQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (initialTab === 'images') {
      setSearchTab('images');
    }
  }, [initialTab]);

  useEffect(() => {
    const q = activeQuery.trim();
    if (!q || searchTab !== 'web') {
      setLiveState({ loading: false, abstract: null, wikiResults: [], ytResults: [] });
      return;
    }
    let cancelled = false;
    setLiveState(prev => ({ ...prev, loading: true }));
    Promise.allSettled([
      fetch(`/api/web/search?q=${encodeURIComponent(q)}`).then(r => (r.ok ? r.json() : null)),
      fetch(`/api/youtube/search?q=${encodeURIComponent(q)}`).then(r => (r.ok ? r.json() : null))
    ]).then(([webRes, ytRes]) => {
      if (cancelled) return;
      const webData = webRes.status === 'fulfilled' && webRes.value ? webRes.value : {};
      const ytData = ytRes.status === 'fulfilled' && ytRes.value ? ytRes.value : {};
      setLiveState({
        loading: false,
        abstract: webData.abstract || null,
        wikiResults: Array.isArray(webData.wikiResults) ? webData.wikiResults : [],
        ytResults: Array.isArray(ytData.videos) ? ytData.videos.slice(0, 4) : []
      });
    });
    return () => {
      cancelled = true;
    };
  }, [activeQuery, searchTab]);

  const indexEntries: SearchEntry[] = [
    {
      id: 'youtube_home',
      title: 'YouTube - Broadcast Yourself™ (Watch Videos)',
      url: 'www.youtube.com/',
      snippet: 'Watch classic & live YouTube videos, search channels, or paste any video URL right inside your desktop browser.',
      category: 'web',
      keywords: 'youtube video music watch stream broadcast',
      actionLabel: 'Open YouTube',
      onSelect: () => onOpenDoloxUrl('https://www.youtube.com/')
    },
    {
      id: 'wiki_home',
      title: 'Wikipedia - The Free Encyclopedia',
      url: 'en.wikipedia.org/',
      snippet: 'Browse live Wikipedia articles on Roblox, Windows XP, Space, Music, Science, History, and more.',
      category: 'web',
      keywords: 'wikipedia wiki encyclopedia knowledge articles',
      actionLabel: 'Open Wikipedia',
      onSelect: () => onOpenDoloxUrl('https://en.wikipedia.org/wiki/Roblox')
    },
    {
      id: 'dolox_home',
      title: `DOLOX (${year}) - Free Online 3D Brick Building Games`,
      url: `www.dolox.com/Games.aspx?year=${year}`,
      snippet: `Play classic ${year} 3D worlds including Crossroads, Doomspire Brickbattle, and Happy Home in Doloxia.`,
      category: 'web',
      keywords: 'dolox roblox dynablocks games home portal 2004 2005 2006 2007 2008 2009 2010 2015',
      actionLabel: 'Open DOLOX Portal',
      onSelect: () => onOpenDoloxUrl(`http://www.dolox.com/Games.aspx?year=${year}`)
    },
    {
      id: 'map_crossroads',
      title: 'Crossroads (Classic Brickbattle Arena) - DOLOX Games',
      url: 'www.dolox.com/Place?id=1818',
      snippet: 'Classic four-corner arena featuring the Rocket Launcher, LinkedSword, Superball, Slingshot, and Trampoline!',
      category: 'games',
      keywords: 'crossroads rocket sword brickbattle arena map 2007 2008 game',
      actionLabel: 'Play in 3D',
      onSelect: () => onLaunchMapInPlayer('crossroads')
    },
    {
      id: 'map_doomspire',
      title: 'Doomspire Brickbattle (4-Tower Destruction) - DOLOX',
      url: 'www.dolox.com/Place?id=1215',
      snippet: 'Blast opposing brick towers with Rocket Launchers and Timebombs while defending your team spire.',
      category: 'games',
      keywords: 'doomspire tower brickbattle explosion game',
      actionLabel: 'Play in 3D',
      onSelect: () => onLaunchMapInPlayer('doomspire')
    },
    {
      id: 'map_chaos',
      title: 'Chaos Canyon (2006 Classic Obstacle Realm) - DOLOX',
      url: 'www.dolox.com/Place?id=2006',
      snippet: 'Cross the suspended rope bridges, climb crumbling cliffs, and battle atop the canyon fortresses.',
      category: 'games',
      keywords: 'chaos canyon bridges 2006 classic map',
      actionLabel: 'Play in 3D',
      onSelect: () => onLaunchMapInPlayer('chaos_canyon')
    },
    {
      id: 'map_happy_home',
      title: 'Happy Home in Doloxia - Classic Starter Map',
      url: 'www.dolox.com/Place?id=1001',
      snippet: 'The iconic cozy red-roofed brick house with green lawn, trees, and welcoming 2007 starter path.',
      category: 'games',
      keywords: 'happy home house starter 2007 map',
      actionLabel: 'Play in 3D',
      onSelect: () => onLaunchMapInPlayer('happy_home')
    },
    {
      id: 'map_dyna',
      title: 'DynaBlocks Alpha Grid (2004 Prototype)',
      url: 'www.dynablocks.com/',
      snippet: 'Experience the original 2004 DynaBlocks studs-and-grid sandbox physics world.',
      category: 'games',
      keywords: 'dynablocks 2004 alpha grid prototype',
      actionLabel: 'Play in 3D',
      onSelect: () => onLaunchMapInPlayer('dynablocks_grid')
    },
    ...CLASSIC_HATS.filter(h => supportsGuest || !GUEST_HAT_IDS.has(h.id)).map(hat => ({
      id: `hat_${hat.id}`,
      title: `${hat.name} - DOLOX Catalog (${hat.introducedYear})`,
      url: `www.dolox.com/Catalog.aspx?item=${hat.id}`,
      snippet: `${hat.description} (${hat.priceTix > 0 ? `${hat.priceTix} Tix` : 'Free Item'})`,
      category: 'catalog' as const,
      keywords: `${hat.name} ${hat.type} ${hat.description} hair hat cap bc tbc obc`,
      actionLabel: 'View in Catalog',
      onSelect: () => onOpenDoloxUrl(`http://www.dolox.com/Catalog.aspx?item=${hat.id}`)
    })),
    ...CLASSIC_SHIRTS.filter(s => supportsGuest || !GUEST_SHIRT_IDS.has(s.id)).slice(0, 4).map(shirt => ({
      id: `shirt_${shirt.id}`,
      title: `${shirt.name} - DOLOX Shirts`,
      url: `www.dolox.com/Catalog.aspx?shirt=${shirt.id}`,
      snippet: shirt.description,
      category: 'catalog' as const,
      keywords: `${shirt.name} shirt clothing`,
      actionLabel: 'View in Catalog',
      onSelect: () => onOpenDoloxUrl(`http://www.dolox.com/Catalog.aspx?shirt=${shirt.id}`)
    })),
    ...CLASSIC_TSHIRTS.filter(t => supportsGuest || !GUEST_TSHIRT_IDS.has(t.id)).slice(0, 4).map(tee => ({
      id: `tee_${tee.id}`,
      title: `${tee.name} - DOLOX T-Shirts`,
      url: `www.dolox.com/Catalog.aspx?tshirt=${tee.id}`,
      snippet: tee.description,
      category: 'catalog' as const,
      keywords: `${tee.name} tshirt decal`,
      actionLabel: 'View in Catalog',
      onSelect: () => onOpenDoloxUrl(`http://www.dolox.com/Catalog.aspx?tshirt=${tee.id}`)
    })),
    {
      id: 'xp_paint',
      title: 'Microsoft Paint (mspaint.exe) - Windows XP Accessories',
      url: 'C:\\WINDOWS\\system32\\mspaint.exe',
      snippet: 'Draw retro pixel art, shapes, and brick sketches with the classic Windows XP color palette and save to My Pictures.',
      category: 'xp',
      keywords: 'paint mspaint draw art pictures xp',
      actionLabel: 'Launch MS Paint',
      onSelect: () => onOpenXpApp('paint')
    },
    {
      id: 'xp_minesweeper',
      title: 'Minesweeper (winmine.exe) - Windows XP Games',
      url: 'C:\\WINDOWS\\system32\\winmine.exe',
      snippet: 'Play the classic 9x9 Windows XP Minesweeper puzzle with flag mode, timer, and mine counter.',
      category: 'xp',
      keywords: 'minesweeper winmine game bomb puzzle xp',
      actionLabel: 'Launch Minesweeper',
      onSelect: () => onOpenXpApp('minesweeper')
    },
    {
      id: 'xp_display',
      title: 'Windows XP Themes & Wallpapers (Bliss, Azul, Luna, Silver)',
      url: 'C:\\WINDOWS\\Resources\\Themes',
      snippet: 'Customize your XP desktop between Bliss, Azul, Autumn, Luna Blue, Olive Green, and Metallic Silver.',
      category: 'xp',
      keywords: 'windows xp theme wallpaper bliss azul autumn luna olive silver',
      actionLabel: 'Open Display Properties',
      onSelect: () => onOpenXpApp('display')
    },
    {
      id: 'xp_control',
      title: 'Windows XP Control Panel & Password Security',
      url: 'C:\\WINDOWS\\system32\\control.exe',
      snippet: 'Set or change your Windows XP Welcome Screen password, manage user accounts, and configure system audio.',
      category: 'xp',
      keywords: 'control panel password user account security xp settings',
      actionLabel: 'Open Control Panel',
      onSelect: () => onOpenXpApp('control')
    },
    {
      id: 'xp_cmd',
      title: 'Command Prompt (cmd.exe) - Windows XP Shell',
      url: 'C:\\WINDOWS\\system32\\cmd.exe',
      snippet: 'Run classic DOS/Windows XP commands like DIR, PING, VER, TASKLIST, and START directly inside XP.',
      category: 'xp',
      keywords: 'cmd command prompt terminal dos xp',
      actionLabel: 'Open Command Prompt',
      onSelect: () => onOpenXpApp('cmd')
    }
  ];

  const imageGallery = [
    {
      title: 'Crossroads 2007 Arena',
      subtitle: 'www.dolox.com · 640 x 480',
      bg: 'linear-gradient(135deg, #2b7de9 0%, #58a92b 100%)',
      tag: 'MAP',
      onClick: () => onLaunchMapInPlayer('crossroads')
    },
    {
      title: 'Windows Desktop Themes',
      subtitle: 'Bliss · Aero · Fluent',
      bg: 'linear-gradient(180deg, #2780e3 0%, #8cd2ff 55%, #4fa321 56%, #2f7311 100%)',
      tag: 'OS',
      onClick: () => onOpenXpApp('display')
    },
    ...(supportsGuest
      ? [
          {
            title: 'Guest Wife Hair & Pink Cap',
            subtitle: 'www.dolox.com/Catalog.aspx',
            bg: 'linear-gradient(135deg, #351c17 0%, #ff4db8 100%)',
            tag: 'HAIR',
            onClick: () => onOpenDoloxUrl('http://www.dolox.com/Catalog.aspx')
          },
          {
            title: 'Girl Guest 2011 Outfit',
            subtitle: 'www.dolox.com/Catalog.aspx',
            bg: 'linear-gradient(135deg, #1b2a34 0%, #ff66cc 100%)',
            tag: 'AVATAR',
            onClick: () => onOpenDoloxUrl('http://www.dolox.com/Catalog.aspx')
          }
        ]
      : []),
    {
      title: 'Doomspire Brickbattle',
      subtitle: 'www.dolox.com · 4 Towers',
      bg: 'linear-gradient(135deg, #dc2626 0%, #2563eb 100%)',
      tag: 'GAME',
      onClick: () => onLaunchMapInPlayer('doomspire')
    },
    {
      title: 'Builders Club Hardhats',
      subtitle: 'BC · TBC · OBC',
      bg: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 50%, #18181b 100%)',
      tag: 'HAT',
      onClick: () => onOpenDoloxUrl('http://www.dolox.com/Catalog.aspx')
    }
  ];

  const handleSubmitSearch = (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const q = (overrideQuery ?? inputValue).trim();
    if (!q) return;
    setInputValue(q);
    setActiveQuery(q);
    playBlockSnapSound();
  };

  const getFilteredResults = (): SearchEntry[] => {
    const q = activeQuery.trim().toLowerCase();
    let base = indexEntries;
    if (searchTab === 'games') base = indexEntries.filter(r => r.category === 'games');
    else if (searchTab === 'catalog') base = indexEntries.filter(r => r.category === 'catalog');
    else if (searchTab === 'xp') base = indexEntries.filter(r => r.category === 'xp');

    if (!q) return base.slice(0, 10);

    const terms = q.split(/\s+/).filter(Boolean);
    const scored = base
      .map(item => {
        const hay = `${item.title} ${item.snippet} ${item.keywords} ${item.url}`.toLowerCase();
        let score = 0;
        if (item.title.toLowerCase().includes(q)) score += 6;
        terms.forEach(t => {
          if (item.title.toLowerCase().includes(t)) score += 3;
          if (hay.includes(t)) score += 1;
        });
        return { item, score };
      })
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(s => s.item);

    return scored;
  };

  const handleFeelingLucky = () => {
    const q = inputValue.trim() || 'Crossroads';
    setInputValue(q);
    setActiveQuery(q);
    const matches = indexEntries.filter(item =>
      `${item.title} ${item.keywords}`.toLowerCase().includes(q.toLowerCase())
    );
    playToolEquipSound();
    if (matches[0]) {
      matches[0].onSelect();
    } else {
      onLaunchMapInPlayer('crossroads');
    }
  };

  const filteredResults = getFilteredResults();
  const mathAnswer = activeQuery ? evaluateSafeMath(activeQuery) : null;
  const showHomepage = !activeQuery && searchTab === 'web';

  const GoogleWordmark = ({ compact = false }: { compact?: boolean }) => (
    <span
      className={`select-none tracking-tight ${compact ? 'text-2xl font-bold' : 'text-5xl sm:text-6xl font-normal'}`}
      style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
    >
      <span style={{ color: '#1859d8' }}>G</span>
      <span style={{ color: '#db3226' }}>o</span>
      <span style={{ color: '#f4b400' }}>o</span>
      <span style={{ color: '#1859d8' }}>g</span>
      <span style={{ color: '#1b9e4b' }}>l</span>
      <span style={{ color: '#db3226' }}>e</span>
    </span>
  );

  const navTabs: { id: 'web' | 'images' | 'games' | 'catalog' | 'xp'; label: string }[] = [
    { id: 'web', label: 'Web' },
    { id: 'images', label: 'Images' },
    { id: 'games', label: 'DOLOX Games' },
    { id: 'catalog', label: 'Catalog' },
    { id: 'xp', label: 'XP Programs' }
  ];

  return (
    <div className="w-full min-h-full bg-white text-[#222222] font-sans flex flex-col">
      {/* Classic Top Google Bar */}
      <div className="px-4 py-1.5 border-b border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3 text-[11px] bg-[#f9f9f9]">
        <div className="flex items-center gap-3 flex-wrap">
          {navTabs.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSearchTab(t.id);
                if (t.id !== 'web' && !activeQuery) {
                  setActiveQuery(t.id === 'games' ? 'map' : t.id === 'catalog' ? 'hair' : t.id === 'xp' ? 'xp' : '');
                }
              }}
              className={`whitespace-nowrap transition ${
                searchTab === t.id
                  ? 'font-bold text-[#111] underline'
                  : 'text-[#0000cc] hover:underline'
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onOpenDoloxUrl('https://www.youtube.com/')}
            className="text-[#cc181e] hover:underline font-bold flex items-center gap-1 whitespace-nowrap"
          >
            <Tv size={11} />
            <span>YouTube</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDoloxUrl('https://en.wikipedia.org/wiki/Roblox')}
            className="text-[#0000cc] hover:underline font-semibold flex items-center gap-1 whitespace-nowrap"
          >
            <BookOpen size={11} />
            <span>Wikipedia</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenDoloxUrl(`http://www.dolox.com/Games.aspx?year=${year}`)}
          className="text-[#0000cc] hover:underline font-semibold flex items-center gap-1 whitespace-nowrap"
        >
          <span>Go to DOLOX ({year})</span>
          <ExternalLink size={11} />
        </button>
      </div>

      {showHomepage ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 text-center">
          <div className="mb-1">
            <GoogleWordmark />
          </div>
          <div className="text-[11px] text-zinc-500 mb-5">Classic Edition ({year})</div>

          <form onSubmit={handleSubmitSearch} className="w-full max-w-md space-y-3">
            <div className="flex items-center border border-[#7f9db9] bg-white px-2.5 py-1.5 shadow-inner focus-within:border-[#1859d8]">
              <Search size={14} className="text-zinc-400 mr-2 shrink-0" />
              <input
                type="text"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder="Search DOLOX maps, hair, catalog, or XP apps..."
                className="w-full text-sm text-[#111] focus:outline-none bg-transparent"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-center gap-2.5">
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#f2f2f2] hover:bg-[#e8e8e8] border border-[#c6c6c6] rounded-xs text-xs font-semibold text-[#222]"
              >
                Google Search
              </button>
              <button
                type="button"
                onClick={handleFeelingLucky}
                className="px-4 py-1.5 bg-[#f2f2f2] hover:bg-[#e8e8e8] border border-[#c6c6c6] rounded-xs text-xs font-semibold text-[#222]"
              >
                I&apos;m Feeling Lucky
              </button>
            </div>
          </form>

          {/* Quick Retro Search Suggestions */}
          <div className="mt-7 max-w-lg text-xs text-zinc-600">
            <span className="font-semibold text-zinc-700 mr-2">Popular Searches:</span>
            {popularQueries.map((q, idx) => (
              <React.Fragment key={q}>
                {idx > 0 && <span className="mx-1.5 text-zinc-400">·</span>}
                <button
                  type="button"
                  onClick={() => handleSubmitSearch(undefined, q)}
                  className="text-[#0000cc] hover:underline"
                >
                  {q}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          {/* Search Results Header */}
          <div className="px-4 py-3 border-b border-[#e5e5e5] bg-[#fcfcfc] flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveQuery('');
                setInputValue('');
                setSearchTab('web');
              }}
              className="shrink-0"
              title="Google Home"
            >
              <GoogleWordmark compact />
            </button>

            <form onSubmit={handleSubmitSearch} className="flex-1 min-w-[200px] max-w-lg flex items-center gap-1.5">
              <input
                type="text"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                className="flex-1 bg-white border border-[#7f9db9] px-2.5 py-1 text-xs text-[#111] focus:outline-none focus:border-[#1859d8]"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-[#f2f2f2] hover:bg-[#e4e4e4] border border-[#bdbdbd] text-xs font-semibold text-[#111]"
              >
                Search
              </button>
            </form>
          </div>

          {/* Results Summary Strip */}
          <div className="px-4 py-1.5 bg-[#ebf2fc] border-b border-[#c9daf8] flex items-center justify-between text-[11px] text-[#222]">
            <span>
              {searchTab === 'images' ? 'Images' : 'Web'}
              {activeQuery ? ` · Query: "${activeQuery}"` : ''}
            </span>
            <span className="tabular-nums text-zinc-600">
              {searchTab === 'images'
                ? `${imageGallery.length} images (0.11 seconds)`
                : `Results 1 - ${filteredResults.length} of ${filteredResults.length} (0.14 seconds)`}
            </span>
          </div>

          {/* Results Body */}
          <div className="p-4 max-w-2xl space-y-5 flex-1">
            {mathAnswer !== null && (
              <div className="p-3 border border-[#c9daf8] bg-[#f4f8ff] rounded-xs text-sm">
                <div className="text-[11px] text-zinc-500">Google Calculator</div>
                <div className="font-bold text-base tabular-nums text-[#111] mt-0.5">
                  {activeQuery} = {mathAnswer}
                </div>
              </div>
            )}

            {searchTab === 'web' && activeQuery.trim() && (
              <div className="space-y-4">
                {liveState.loading && (
                  <div className="text-xs text-zinc-500">Searching live internet, YouTube &amp; Wikipedia...</div>
                )}

                {liveState.abstract && (
                  <div className="p-3 border border-[#c9daf8] bg-[#f8fbff] rounded-xs space-y-1">
                    <div className="text-[10px] font-bold uppercase text-[#1859d8]">Live Knowledge Answer</div>
                    <div className="font-bold text-sm text-[#111]">{liveState.abstract.title}</div>
                    <p className="text-xs text-zinc-700 leading-relaxed">{liveState.abstract.text}</p>
                    <button
                      type="button"
                      onClick={() => onOpenDoloxUrl(liveState.abstract!.url)}
                      className="text-[11px] text-[#0000cc] hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <Globe size={11} />
                      <span>Open Source Page</span>
                    </button>
                  </div>
                )}

                {liveState.ytResults.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#cc181e] flex items-center gap-1">
                        <Tv size={13} />
                        <span>Videos for &quot;{activeQuery}&quot; on YouTube</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDoloxUrl(`https://www.youtube.com/results?search_query=${encodeURIComponent(activeQuery)}`)
                        }
                        className="text-[11px] text-[#0000cc] hover:underline font-semibold"
                      >
                        Search YouTube »
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {liveState.ytResults.map(v => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => onOpenDoloxUrl(`https://www.youtube.com/watch?v=${v.id}`)}
                          className="flex items-center gap-2 p-1.5 border border-zinc-200 hover:border-[#cc181e] bg-white text-left rounded-xs transition"
                        >
                          <div className="w-24 h-14 bg-black relative shrink-0 overflow-hidden">
                            <img
                              src={v.thumbnail || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                              alt={v.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-white text-[9px] px-1">
                              {v.duration}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0000cc] line-clamp-2 leading-tight">{v.title}</div>
                            <div className="text-[10px] text-zinc-500 truncate mt-0.5">{v.channel}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {liveState.wikiResults.map(w => (
                  <div key={w.url} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenDoloxUrl(w.url)}
                      className="text-left text-sm font-medium text-[#0000cc] hover:underline block"
                    >
                      {w.title} - Wikipedia
                    </button>
                    <p className="text-xs text-[#222] leading-snug">{w.snippet}...</p>
                    <div className="text-[11px] text-[#008000] truncate">{w.url}</div>
                  </div>
                ))}
              </div>
            )}

            {searchTab === 'images' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {imageGallery
                  .filter(
                    img =>
                      !activeQuery.trim() ||
                      img.title.toLowerCase().includes(activeQuery.trim().toLowerCase()) ||
                      img.tag.toLowerCase().includes(activeQuery.trim().toLowerCase())
                  )
                  .map(img => (
                    <button
                      key={img.title}
                      type="button"
                      onClick={img.onClick}
                      className="text-left border border-zinc-200 hover:border-[#1859d8] p-2 bg-white transition group"
                    >
                      <div
                        className="w-full h-24 rounded-xs mb-1.5 flex items-center justify-center text-white font-black text-xs tracking-wider shadow-inner"
                        style={{ background: img.bg }}
                      >
                        {img.tag}
                      </div>
                      <div className="text-xs font-semibold text-[#0000cc] group-hover:underline truncate">
                        {img.title}
                      </div>
                      <div className="text-[10px] text-emerald-700 truncate">{img.subtitle}</div>
                    </button>
                  ))}
              </div>
            ) : filteredResults.length === 0 && liveState.wikiResults.length === 0 && liveState.ytResults.length === 0 && !liveState.abstract && !liveState.loading ? (
              <div className="space-y-2 text-xs text-zinc-700">
                <p>
                  No local index matches for <strong>{activeQuery}</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDoloxUrl(`https://www.youtube.com/results?search_query=${encodeURIComponent(activeQuery)}`)
                    }
                    className="px-3 py-1 bg-[#cc181e] text-white text-xs font-bold rounded-xs"
                  >
                    Search &quot;{activeQuery}&quot; on YouTube
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDoloxUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(activeQuery)}`)
                    }
                    className="px-3 py-1 bg-[#0070d6] text-white text-xs font-bold rounded-xs"
                  >
                    Look up on Wikipedia
                  </button>
                </div>
              </div>
            ) : (
              filteredResults.map(res => (
                <div key={res.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={res.onSelect}
                    className="text-left text-sm font-medium text-[#0000cc] hover:underline block"
                  >
                    {res.title}
                  </button>
                  <p className="text-xs text-[#222] leading-snug">{res.snippet}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-[#008000]">{res.url}</span>
                    <span className="text-zinc-400">·</span>
                    <button
                      type="button"
                      onClick={res.onSelect}
                      className="text-[#0000cc] hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      {res.category === 'games' ? (
                        <Play size={10} />
                      ) : res.category === 'xp' ? (
                        <Monitor size={10} />
                      ) : (
                        <Sparkles size={10} />
                      )}
                      <span>{res.actionLabel}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Classic Google Footer */}
      <div className="px-4 py-2 border-t border-[#e5e5e5] bg-[#f9f9f9] text-center text-[11px] text-zinc-500">
        Google Classic ({year}) · {browserLabel || 'Live Internet Browser'}
      </div>
    </div>
  );
};
