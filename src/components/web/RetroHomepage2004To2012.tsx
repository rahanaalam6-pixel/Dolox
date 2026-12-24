import React, { useState } from 'react';
import { AccountSession, AvatarColors, ClassicHat, CustomAssetCategory, CustomAssetItem, PublishedGame, PublishedToolboxModel, RobloxYear } from '../../types/roblox';
import { CLASSIC_HATS, isCustomAssetUploadSupportedYear, isGuestSupportedYear } from '../../data/robloxHistory';
import { loginAccount, claimFreeTixAndRobux } from '../../utils/authStorage';
import { CustomAssetPriceActions } from '../CustomAssetPriceActions';
import confetti from 'canvas-confetti';
import { Play, Wrench, Users, ShieldCheck, MessageSquare, Palette, ShoppingBag, UploadCloud, Box } from 'lucide-react';

export interface EraGameSummary {
  title: string;
  creator: string;
  mapId: string;
  visits: string;
  rating: string;
  year: number;
  desc: string;
  thumbnailDataUrl?: string;
}

interface RetroHomepage2004To2012Props {
  year: RobloxYear;
  currentUser: AccountSession | null;
  guestTag: string;
  avatarColors?: AvatarColors;
  tixBalance: number;
  robuxBalance: number;
  eraGames: EraGameSummary[];
  publishedGames?: PublishedGame[];
  equippedHatId?: string;
  customAssetsCount?: number;
  customAssets?: CustomAssetItem[];
  ownedCustomAssetIds?: string[];
  publishedToolboxModels?: PublishedToolboxModel[];
  onNavigateTab: (tab: 'home' | 'games' | 'catalog' | 'colors2000' | 'forum' | 'news') => void;
  onLaunchMap: (mapId: string) => void;
  onHostWithFriends?: (mapId: string) => void;
  onEditInStudio?: (mapId: string) => void;
  onCreateNewGame?: () => void;
  onOpenAssetUpload?: (category?: CustomAssetCategory) => void;
  onOpenToolboxModelUpload?: () => void;
  onEquipCustomAsset?: (asset: CustomAssetItem, payWith?: 'robux' | 'tix') => void;
  onUpdateCustomAssetPrice?: (assetId: string, priceRobux: number, priceTix: number) => Promise<CustomAssetItem | null>;
  onInsertPublishedModelInStudio?: (model: PublishedToolboxModel) => void;
  onOpenAuth?: (tab?: 'login' | 'signup') => void;
  onAuthSuccess?: (user: AccountSession, isNewSignup?: boolean) => void;
  onSelectGuestPreset?: (presetId: 'guest' | 'guest_wife') => void;
  onLogout?: () => void;
  onOpenWardrobe?: () => void;
  onBuyHat: (hat: ClassicHat) => void;
}

interface FeedPost {
  id: string;
  author: string;
  time: string;
  body: string;
  badgeColor: string;
  badgeLabel: string;
  mapId?: string;
}

export const RetroHomepage2004To2012: React.FC<RetroHomepage2004To2012Props> = ({
  year,
  currentUser,
  guestTag,
  avatarColors,
  tixBalance,
  robuxBalance,
  eraGames,
  publishedGames = [],
  equippedHatId,
  customAssetsCount = 0,
  customAssets = [],
  ownedCustomAssetIds = [],
  publishedToolboxModels = [],
  onNavigateTab,
  onLaunchMap,
  onHostWithFriends,
  onEditInStudio,
  onCreateNewGame,
  onOpenAssetUpload,
  onOpenToolboxModelUpload,
  onEquipCustomAsset,
  onUpdateCustomAssetPrice,
  onInsertPublishedModelInStudio,
  onOpenAuth,
  onAuthSuccess,
  onSelectGuestPreset,
  onLogout,
  onOpenWardrobe,
  onBuyHat
}) => {
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginErr, setLoginErr] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [viewFeedMode, setViewFeedMode] = useState<'auto' | 'portal' | 'feed'>('auto');
  const [statusInput, setStatusInput] = useState('');
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>([
    {
      id: 'feed_1',
      author: 'Builderman',
      time: 'Posted 12 minutes ago',
      body: 'Welcome to DOLOX! Check out Happy Home and Doomspire Brickbattle with your friends.',
      badgeColor: '#f59e0b',
      badgeLabel: 'BC',
      mapId: 'doomspire'
    },
    {
      id: 'feed_2',
      author: 'Telamon',
      time: 'Posted 38 minutes ago',
      body: 'Crossroads Brickbattle swords and rockets are live — watch out for the tower!',
      badgeColor: '#dc2626',
      badgeLabel: 'SF',
      mapId: 'crossroads'
    },
    {
      id: 'feed_3',
      author: 'GFink',
      time: 'Posted 1 hour ago',
      body: 'Can anyone beat all 100 stages of Mega Obby without falling into the lava?',
      badgeColor: '#0284c7',
      badgeLabel: 'OB',
      mapId: 'obby_100'
    }
  ]);

  const isPreCatalogEra = year <= 2006;
  const supportsGuest = isGuestSupportedYear(year);
  const supportsCustomAssetUploads = isCustomAssetUploadSupportedYear(year);
  const isFreeCurrencyEra2011To2014 = year >= 2011 && year <= 2014;

  const handleClaimFreeCurrency = () => {
    const updated = claimFreeTixAndRobux(500, 100);
    if (updated) {
      confetti({ particleCount: 30, spread: 55, origin: { y: 0.7 } });
      onAuthSuccess?.(updated, false);
    }
  };

  const handleMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr(null);
    setLoggingIn(true);
    try {
      const user = await loginAccount(loginUser, loginPass);
      setLoginPass('');
      onAuthSuccess?.(user, false);
    } catch (err) {
      setLoginErr(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = statusInput.trim();
    if (!cleaned) return;
    setFeedPosts(prev => [
      {
        id: `feed_${Date.now()}`,
        author: currentUser ? currentUser.username : guestTag,
        time: 'Posted just now',
        body: cleaned,
        badgeColor: '#16a34a',
        badgeLabel: 'ME'
      },
      ...prev
    ]);
    setStatusInput('');
  };

  const showcaseScenes = [
    {
      title: year <= 2005 ? 'DynaBlocks Physics Lab' : year <= 2007 ? 'Happy Home in Doloxia' : 'Doom Caverns & Crossroads',
      mapId: year === 2004 ? 'dynablocks_grid' : year === 2005 ? 'classic_baseplate' : year <= 2007 ? 'happy_home' : 'crossroads',
      sky: year <= 2005 ? '#7ca8d6' : '#88c4ff',
      accent: year <= 2005 ? '#4b974b' : '#c4281c',
      desc:
        year <= 2005
          ? 'Build interactive blocks & test spring physics with Ball Head avatars.'
          : 'Classic studs, destructible houses, and BrickBattle action!'
    },
    {
      title: 'Doomspire Brickbattle',
      mapId: 'doomspire',
      sky: '#71a8e8',
      accent: '#0d69ac',
      desc: 'Four towering fortresses linked by sky bridges!'
    },
    {
      title: 'Chaos Canyon',
      mapId: 'chaos_canyon',
      sky: '#99d5ff',
      accent: '#da8540',
      desc: 'Canyon bridges, fortresses, and classic terrain!'
    }
  ];
  const activeScene = showcaseScenes[showcaseIdx % showcaseScenes.length];

  const publishedSummaries: EraGameSummary[] = publishedGames.map(pg => ({
    title: pg.title,
    creator: pg.creator,
    mapId: pg.id,
    visits: pg.visits.toLocaleString(),
    rating: `${pg.bricks.length} Parts`,
    year: pg.year,
    desc: pg.description,
    thumbnailDataUrl: pg.thumbnailDataUrl
  }));
  const showcaseGamesList: EraGameSummary[] = [...publishedSummaries, ...eraGames];

  const featuredGame =
    year <= 2005
      ? eraGames.find(g => g.mapId === (year === 2004 ? 'dynablocks_grid' : 'classic_baseplate')) || eraGames[0]
      : year <= 2007
      ? eraGames.find(g => g.mapId === 'happy_home') || eraGames[0]
      : year <= 2009
      ? eraGames.find(g => g.mapId === 'crossroads') || eraGames[0]
      : eraGames.find(g => g.mapId === 'obby_100') || eraGames[0];

  // Classic 3D-style inline character badge matching era rules (2004-2005 Ball Head no face; 2006+ Peabrain with face)
  const renderMiniCharacter = (scale: 'sm' | 'md' | 'lg' = 'md') => {
    const isBallHeadEra = year <= 2005;
    const headCol = avatarColors?.head || '#f5cd2f';
    const torsoCol = avatarColors?.torso || '#0d69ac';
    const legCol = avatarColors?.leftLeg || '#4b974b';
    const sizeCls =
      scale === 'sm' ? 'scale-75' : scale === 'lg' ? 'scale-110' : 'scale-95';

    return (
      <div className={`inline-flex flex-col items-center select-none ${sizeCls}`}>
        <div
          className={`border border-black/50 flex items-center justify-center font-black text-black shadow-xs ${
            isBallHeadEra ? 'w-7 h-7 rounded-full' : 'w-6 h-5 rounded-md'
          }`}
          style={{ backgroundColor: headCol }}
        >
          {isBallHeadEra ? '' : <span className="text-[9px] leading-none">:)</span>}
        </div>
        <div className="flex items-start mt-0.5">
          <div
            className="w-2.5 h-7 border border-black/40"
            style={{ backgroundColor: avatarColors?.leftArm || headCol }}
          />
          <div
            className="w-7 h-7 border border-black/40"
            style={{ backgroundColor: torsoCol }}
          />
          <div
            className="w-2.5 h-7 border border-black/40"
            style={{ backgroundColor: avatarColors?.rightArm || headCol }}
          />
        </div>
        <div className="flex">
          <div
            className="w-3.5 h-6 border border-black/40"
            style={{ backgroundColor: legCol }}
          />
          <div
            className="w-3.5 h-6 border border-black/40"
            style={{ backgroundColor: avatarColors?.rightLeg || legCol }}
          />
        </div>
      </div>
    );
  };

  const isAssetEquipped = (asset: CustomAssetItem) => {
    if (!avatarColors) return false;
    if (asset.category === 'shirt') return avatarColors.shirtId === asset.id;
    if (asset.category === 'tshirt') return avatarColors.tshirtId === asset.id;
    if (asset.category === 'pants') return avatarColors.pantsId === asset.id;
    if (asset.category === 'mesh') return avatarColors.customMeshId === asset.id;
    if (asset.category === 'gear') return avatarColors.customGearId === asset.id;
    if (asset.category === 'face') return avatarColors.customFaceId === asset.id;
    return avatarColors.equippedHatId === asset.id;
  };

  const renderCommunityPublishedShowcase = () => {
    const recentAssets = customAssets.slice(0, 6);
    const recentModels = publishedToolboxModels.slice(0, 4);
    const totalPublished = customAssets.length + publishedToolboxModels.length;

    return (
      <div className="border border-[#7e95b0] bg-[#f8fbff] p-2.5 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4e1f0] pb-1.5">
          <div className="font-bold text-[#1f3a5c] flex items-center gap-1.5">
            <Box size={13} className="text-[#005fb8]" />
            <span>
              Community Published Shirts, T-Shirts, Pants, Hats &amp; Models ({totalPublished})
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            {onOpenToolboxModelUpload && (
              <button
                type="button"
                onClick={onOpenToolboxModelUpload}
                className="font-bold text-amber-700 hover:underline whitespace-nowrap"
              >
                + Model from PC »
              </button>
            )}
            {!isPreCatalogEra && (
              <button
                type="button"
                onClick={() => onNavigateTab('catalog')}
                className="font-bold text-[#005fb8] hover:underline whitespace-nowrap"
              >
                View All in Catalog »
              </button>
            )}
            {onEditInStudio && (
              <button
                type="button"
                onClick={() => onEditInStudio(featuredGame.mapId)}
                className="font-bold text-emerald-700 hover:underline whitespace-nowrap"
              >
                Open Studio Toolbox »
              </button>
            )}
          </div>
        </div>

        {totalPublished === 0 ? (
          <div className="text-[11px] text-zinc-600 bg-white border border-[#dbe5f1] p-2 flex flex-wrap items-center justify-between gap-2">
            <span>
              No community items published yet. Upload a Shirt, T-Shirt, Pants, Hat, or a Toolbox Model file from your PC so all players can see and use it!
            </span>
            <div className="flex items-center gap-1.5">
              {onOpenAssetUpload && (
                <button
                  type="button"
                  onClick={() => onOpenAssetUpload('shirt')}
                  className="px-2 py-0.5 bg-[#005fb8] text-white font-bold text-[10px] whitespace-nowrap"
                >
                  + Publish Shirt / Hat
                </button>
              )}
              {onOpenToolboxModelUpload && (
                <button
                  type="button"
                  onClick={onOpenToolboxModelUpload}
                  className="px-2 py-0.5 bg-amber-600 text-white font-bold text-[10px] whitespace-nowrap"
                >
                  + Publish Model (PC)
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {recentAssets.map(asset => {
              const wearing = isAssetEquipped(asset);
              const priceR = Math.max(0, Math.floor(asset.priceRobux || 0));
              const priceT = Math.max(0, Math.floor(asset.priceTix || 0));
              const activeName = currentUser ? currentUser.username : guestTag;
              const isCreator =
                Boolean(asset.creatorId && currentUser?.id && asset.creatorId === currentUser.id) ||
                asset.creator === activeName;
              const isOwned = isCreator || ownedCustomAssetIds.includes(asset.id) || (priceR === 0 && priceT === 0);
              return (
                <div
                  key={asset.id}
                  className={`border bg-white p-1.5 flex flex-col justify-between gap-1 ${
                    wearing ? 'border-emerald-600 ring-1 ring-emerald-500/40' : 'border-[#c4d2e0]'
                  }`}
                >
                  <div>
                    <div className="h-12 bg-[#eef4fb] border border-[#dce6f2] flex items-center justify-center relative overflow-hidden mb-1">
                      {asset.imageDataUrl ? (
                        <img src={asset.imageDataUrl} alt={asset.name} className="max-h-10 max-w-full object-contain" />
                      ) : (
                        <div
                          className="w-7 h-7 border border-black/30 flex items-center justify-center text-[8px] font-black text-white uppercase"
                          style={{ backgroundColor: asset.primaryColor }}
                        >
                          {asset.category}
                        </div>
                      )}
                      <span className="absolute top-0.5 left-0.5 bg-[#005fb8] text-white text-[8px] font-bold px-1 uppercase">
                        {asset.category}
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-zinc-900 truncate" title={asset.name}>
                      {asset.name}
                    </div>
                    <div className="text-[9px] text-zinc-500 truncate">By {asset.creator}</div>
                  </div>
                  {onEquipCustomAsset && (
                    <CustomAssetPriceActions
                      asset={asset}
                      isEquipped={wearing}
                      isOwned={isOwned}
                      compact
                      onEquipOrBuy={onEquipCustomAsset}
                      onUpdatePrice={onUpdateCustomAssetPrice}
                    />
                  )}
                </div>
              );
            })}

            {recentModels.map(model => (
              <div
                key={model.id}
                className="border border-[#c4d2e0] bg-white p-1.5 flex flex-col justify-between gap-1"
              >
                <div>
                  <div className="h-12 bg-[#fff7ed] border border-[#fed7aa] flex items-center justify-center relative overflow-hidden mb-1">
                    {model.thumbnailDataUrl ? (
                      <img src={model.thumbnailDataUrl} alt={model.name} className="w-full h-full object-cover" />
                    ) : (
                      <div
                        className="w-7 h-7 border border-black/30 flex items-center justify-center text-[8px] font-black text-white"
                        style={{ backgroundColor: model.previewColor }}
                      >
                        3D
                      </div>
                    )}
                    <span className="absolute top-0.5 left-0.5 bg-amber-600 text-white text-[8px] font-bold px-1 uppercase">
                      MODEL
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-zinc-900 truncate" title={model.name}>
                    {model.name}
                  </div>
                  <div className="text-[9px] text-zinc-500 truncate">
                    By {model.creator} · {model.parts.length}p
                  </div>
                </div>
                {onInsertPublishedModelInStudio && (
                  <button
                    type="button"
                    onClick={() => onInsertPublishedModelInStudio(model)}
                    className="w-full py-0.5 text-[10px] font-bold border bg-emerald-600 hover:bg-emerald-500 border-emerald-800 text-white"
                  >
                    Insert in Studio
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // ERA 1: 2004-2005 BETA / DYNABLOCKS HOMEPAGE (Blue Sidebar + Points Holders + 3-Col Content)
  // ============================================================================
  if (year <= 2005) {
    const betaTopPlayers = [
      { name: 'Woodgie', pts: '14706' },
      { name: 'Matt', pts: '14100' },
      { name: 'philip', pts: '10279' },
      { name: 'retnea', pts: '5356' },
      { name: 'William', pts: '5320' },
      { name: 'ToddB', pts: '4602' },
      { name: 'TheNomad', pts: '4593' },
      { name: 'elvisarea51', pts: '3707' },
      { name: 'raabs', pts: '2843' },
      { name: 'Scott', pts: '2817' }
    ];
    const betaLeftGames = [
      { label: year === 2004 ? 'DynaBlocks Lab' : 'Baseplate 512', mapId: year === 2004 ? 'dynablocks_grid' : 'classic_baseplate', bg: '#7391ab' },
      { label: 'Bridge It!', mapId: 'chaos_canyon', bg: '#7c756d' },
      { label: 'Block It!', mapId: 'doomspire', bg: '#8da7c2' },
      { label: 'Contain It!', mapId: 'happy_home', bg: '#6ea388' },
      { label: 'Beat the Lions', mapId: 'crossroads', bg: '#8d9b87' },
      { label: 'Mega Obby', mapId: 'obby_100', bg: '#4b974b' }
    ];

    return (
      <div className="bg-white border border-[#7c9bc4] shadow-md text-[#111] font-sans overflow-hidden">
        {/* Top thin strip */}
        <div className="bg-gradient-to-b from-[#cedcf0] to-[#a9c2e3] border-b border-[#7c9bc4] px-3 py-1 flex items-center justify-between text-[11px] font-bold text-[#1f3b64]">
          <span>The Online Building Toy™ ({year})</span>
          <div className="flex items-center gap-3">
            {currentUser ? (
              <span>
                Signed in: <strong className="text-[#003380]">{currentUser.username}</strong>
              </span>
            ) : (
              <span>Guest Access Disabled in {year} — Sign In or Play Solo</span>
            )}
          </div>
        </div>

        {/* Main 2-part shell: Left Blue Navigation + Right White Beta Portal */}
        <div className="grid grid-cols-1 md:grid-cols-[158px_1fr]">
          {/* Left Blue Sidebar */}
          <aside className="bg-gradient-to-b from-[#a7c2e8] to-[#87a9d9] border-r border-[#6a8ec2] p-2.5 flex flex-col justify-between gap-4">
            <nav className="flex flex-wrap md:flex-col gap-1.5 text-sm font-medium text-[#0c2d6b]">
              {[
                { label: 'Home', action: () => onNavigateTab('home') },
                { label: 'Build!', action: () => (onCreateNewGame ? onCreateNewGame() : onEditInStudio?.(year === 2004 ? 'dynablocks_grid' : 'classic_baseplate')) },
                { label: 'Games', action: () => onNavigateTab('games') },
                { label: 'Colours 2000', action: () => onNavigateTab('colors2000') },
                { label: 'Avatar', action: () => onOpenWardrobe?.() },
                { label: 'Forum', action: () => onNavigateTab('forum') },
                { label: 'News', action: () => onNavigateTab('news') },
                currentUser
                  ? { label: 'Sign Out', action: () => onLogout?.() }
                  : { label: 'Sign In', action: () => onOpenAuth?.('login') },
                ...(!currentUser ? [{ label: 'Sign Up', action: () => onOpenAuth?.('signup') }] : [])
              ].map(item => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left hover:underline hover:text-white px-1 py-0.5 whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Purple Top DOLOX Points Holders Leaderboard */}
            <div className="border border-[#3d2d5c] bg-white text-[10px]">
              <div className="bg-[#523d7a] text-white font-bold px-1.5 py-1 leading-tight">
                Top DOLOX Points Holders
              </div>
              <div className="divide-y divide-zinc-200">
                {betaTopPlayers.map(p => (
                  <div key={p.name} className="flex items-center justify-between px-1.5 py-0.5 text-[#1b3a7a]">
                    <span className="truncate font-semibold">{p.name}</span>
                    <span className="tabular-nums text-zinc-700">{p.pts}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right White Main Content */}
          <div className="p-3 sm:p-4 bg-white space-y-3 min-w-0">
            {/* Classic Centered Logo Header */}
            <div className="flex flex-wrap items-center justify-center gap-2 pb-2 border-b border-zinc-200">
              <span
                className="text-3xl sm:text-4xl font-black tracking-tight text-[#e5231c]"
                style={{
                  WebkitTextStroke: '1.5px #1e3a8a',
                  textShadow: '2px 2px 0px #dbeafe',
                  fontFamily: 'Trebuchet MS, Verdana, sans-serif'
                }}
              >
                {year === 2004 ? 'DynaBlocks' : 'DOLOX'}
              </span>
              <span className="text-sm font-bold text-[#3b6ea5] self-end pb-1">
                {year === 2004 ? 'Alpha' : 'Beta'}
              </span>
            </div>

            {/* 3-Column Beta Main Area: Get Started | News + Welcome | Top Games + New Stuff */}
            <div className="grid grid-cols-1 lg:grid-cols-[138px_1fr_138px] gap-3 items-start">
              {/* Left Strip: Get Started */}
              <div className="border border-[#c77d3b] bg-white">
                <div className="bg-[#c76b2c] text-white font-bold text-[11px] px-2 py-0.5">
                  Get Started
                </div>
                <div className="p-1.5 grid grid-cols-3 lg:grid-cols-1 gap-1.5">
                  {betaLeftGames.map(item => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onLaunchMap(item.mapId)}
                      className="group border border-zinc-300 bg-[#f8fafc] hover:border-[#005fb8] p-1 text-center transition"
                    >
                      <div
                        className="h-10 w-full border border-black/20 flex items-center justify-center mb-0.5"
                        style={{ backgroundColor: item.bg }}
                      >
                        <div className="w-4 h-4 rounded-full bg-[#f5cd2f] border border-black/40" />
                      </div>
                      <div className="text-[10px] font-semibold text-[#1d4ed8] group-hover:underline truncate">
                        {item.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Center News & Feature Prose */}
              <div className="space-y-3 min-w-0">
                {/* Blue News Box */}
                <div className="border border-[#5079a8] bg-white text-[11px]">
                  <div className="bg-[#5b87ba] text-white font-bold px-2 py-0.5">
                    News
                  </div>
                  <div className="p-2.5 space-y-2 text-zinc-800 leading-relaxed">
                    <p>
                      <strong className="text-black">
                        {year === 2004 ? 'October 2004:' : 'June 27, 2005:'}
                      </strong>{' '}
                      {year === 2004
                        ? 'DynaBlocks Alpha physics simulator is open! Test Ball Head avatars, ramps, and falling brick towers with zero face decals or combat gear.'
                        : 'Results of the DOLOX Beta Focus Group are in! Ball Head avatars, brick building, and classic baseplate challenges are active (no faces or combat gear yet).'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('news')}
                      className="text-[#1d4ed8] underline font-semibold"
                    >
                      More...
                    </button>
                  </div>
                </div>

                {/* Crimson Contests Bar */}
                <div className="border border-[#8a1c1c] bg-white text-[11px]">
                  <div className="bg-[#991b1b] text-white font-bold px-2 py-0.5">
                    DOLOX Contests
                  </div>
                  <div className="p-2 flex items-center justify-between gap-2 bg-[#fffbeb]">
                    <button
                      type="button"
                      onClick={() => onNavigateTab('games')}
                      className="text-[#1d4ed8] underline font-semibold text-left"
                    >
                      Click to launch active 2004–2005 physics challenges
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchMap(year === 2004 ? 'dynablocks_grid' : 'classic_baseplate')}
                      className="px-2.5 py-1 bg-[#005fb8] hover:bg-[#004b93] text-white font-bold shrink-0"
                    >
                      Play ▶
                    </button>
                  </div>
                </div>

                {/* Classic Intro Text + Mini Ball Head Preview */}
                <div className="text-[11px] text-zinc-800 space-y-2.5 leading-relaxed">
                  <p>
                    Welcome to <strong>{year === 2004 ? 'DynaBlocks' : 'DOLOX'}</strong>! Build with blocks, invent contraptions, and test classic physics in 3D. Best of all, it&apos;s completely FREE!
                  </p>

                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div>
                        <div className="font-bold text-black">Invent!</div>
                        <p>Build vehicles, towers, or ramps with realistic 60Hz brick physics.</p>
                      </div>
                      <div>
                        <div className="font-bold text-black">Play {year === 2004 ? 'DynaBlocks' : 'DOLOX'}!</div>
                        <p>Walk with classic rigid Ball Head avatars (no faces, no combat gear in {year}).</p>
                      </div>
                      <div>
                        <div className="font-bold text-black">Build Your Own World!</div>
                        <button
                          type="button"
                          onClick={() => onEditInStudio?.(year === 2004 ? 'dynablocks_grid' : 'classic_baseplate')}
                          className="text-[#1d4ed8] underline font-semibold"
                        >
                          Open Studio to build your own places
                        </button>{' '}
                        or customize colors in{' '}
                        <button
                          type="button"
                          onClick={() => onNavigateTab('colors2000')}
                          className="text-[#1d4ed8] underline font-semibold"
                        >
                          Avatar Colours 2000
                        </button>.
                      </div>
                    </div>

                    <div className="border border-zinc-300 bg-[#f0f4f8] p-2.5 flex flex-col items-center gap-1 shrink-0">
                      {renderMiniCharacter('sm')}
                      <span className="text-[9px] text-zinc-600 font-bold text-center">
                        {year} Ball Head
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-200 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLaunchMap(year === 2004 ? 'dynablocks_grid' : 'classic_baseplate')}
                      className="px-4 py-1.5 bg-[#0066cc] hover:bg-[#0052a3] text-white font-bold text-xs shadow-xs"
                    >
                      Try {year === 2004 ? 'DynaBlocks' : 'DOLOX'} Today — Play in 3D!
                    </button>
                    {onHostWithFriends && (
                      <button
                        type="button"
                        onClick={() => onHostWithFriends(year === 2004 ? 'dynablocks_grid' : 'classic_baseplate')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                      >
                        Play With Friends
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Strip: Top Games + New Stuff */}
              <div className="space-y-3">
                <div className="border border-zinc-800 bg-white">
                  <div className="bg-zinc-900 text-white font-bold text-[11px] px-2 py-0.5">
                    Top Games
                  </div>
                  <div className="p-1.5 grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {showcaseGamesList.slice(0, 4).map(g => (
                      <button
                        key={g.mapId}
                        type="button"
                        onClick={() => onLaunchMap(g.mapId)}
                        className="border border-zinc-300 bg-[#f8fafc] hover:border-[#005fb8] p-1 text-center group"
                      >
                        <div className="h-9 bg-gradient-to-b from-sky-300 to-emerald-600 border border-black/20 mb-0.5" />
                        <div className="text-[10px] font-semibold text-[#1d4ed8] group-hover:underline truncate">
                          {g.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border border-[#c77d3b] bg-white">
                  <div className="bg-[#c76b2c] text-white font-bold text-[11px] px-2 py-0.5">
                    New Stuff
                  </div>
                  <div className="p-2 text-[10px] space-y-1 text-[#1d4ed8] font-semibold">
                    <button type="button" onClick={() => onNavigateTab('colors2000')} className="block hover:underline text-left">
                      • Avatar Colours 2000
                    </button>
                    <button type="button" onClick={() => onLaunchMap('dynablocks_grid')} className="block hover:underline text-left">
                      • DynaBlocks Physics
                    </button>
                    <button type="button" onClick={() => onLaunchMap('classic_baseplate')} className="block hover:underline text-left">
                      • Baseplate 512x512
                    </button>
                    {publishedToolboxModels.length > 0 && (
                      <div className="pt-1 border-t border-zinc-200 space-y-1">
                        <div className="text-[9px] font-bold text-zinc-600 uppercase">Published Models ({publishedToolboxModels.length})</div>
                        {publishedToolboxModels.slice(0, 3).map(m => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onInsertPublishedModelInStudio?.(m)}
                            className="block hover:underline text-left truncate w-full text-emerald-700"
                          >
                            + {m.name} ({m.parts.length}p)
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ERA 2: 2006-2007 VIRTUAL PLAYWORLD HOMEPAGE (Peeking Noob Header + Steps 1-2-3 + Cool Places)
  // ============================================================================
  if (year <= 2007) {
    return (
      <div className="bg-white border-2 border-[#6e99c9] shadow-md text-[#111] overflow-hidden">
        {/* 2006-2007 Scenic Top Banner */}
        <div
          className="relative px-4 py-3 border-b border-[#4a74a4] flex flex-wrap items-center justify-between gap-3"
          style={{
            background: 'linear-gradient(180deg, #5d8c4d 0%, #689454 60%, #4b753d 100%)'
          }}
        >
          <div className="flex items-center gap-3">
            <div className="bg-white/15 border border-white/30 px-2 py-1 flex items-center gap-2">
              {renderMiniCharacter('sm')}
            </div>
            <span
              className="text-3xl sm:text-4xl font-black tracking-tight text-[#e5231c]"
              style={{
                WebkitTextStroke: '1.5px #ffffff',
                textShadow: '2px 2px 0px rgba(0,0,0,0.45)',
                fontFamily: 'Trebuchet MS, Verdana, sans-serif'
              }}
            >
              DOLOX
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="bg-black/45 text-white px-3 py-1.5 text-xs font-bold border border-white/25 flex items-center gap-2">
                <span>Hi {currentUser.username}!</span>
                {onLogout && (
                  <button type="button" onClick={onLogout} className="underline text-amber-200">
                    Logout
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth?.('signup')}
                className="px-4 py-2 rounded-lg bg-gradient-to-b from-[#ffe066] to-[#e6b800] hover:brightness-105 border-2 border-[#5c4800] text-black font-black text-xs sm:text-sm shadow"
              >
                Sign Up and Play &gt;
              </button>
            )}
          </div>
        </div>

        {/* Classic Pipe-Separated Sub-Navbar */}
        <div className="bg-[#6e99c9] border-b border-[#4c76a8] px-3 py-1.5 text-xs text-white font-bold">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            {[
              { label: 'My DOLOX', action: () => onNavigateTab('home') },
              { label: 'Games', action: () => onNavigateTab('games') },
              ...(!isPreCatalogEra ? [{ label: 'Catalog', action: () => onNavigateTab('catalog') }] : []),
              { label: 'Colours 2000', action: () => onNavigateTab('colors2000') },
              { label: 'Avatar', action: () => onOpenWardrobe?.() },
              { label: 'Forum', action: () => onNavigateTab('forum') },
              { label: 'News', action: () => onNavigateTab('news') },
              { label: 'Studio', action: () => onEditInStudio?.(featuredGame.mapId) }
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && <span className="text-white/60">|</span>}
                <button type="button" onClick={item.action} className="hover:underline px-1 whitespace-nowrap">
                  {item.label}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 md:grid-cols-[195px_1fr] gap-3 p-3 bg-[#f7f9fc]">
          {/* Left: Member Login Box + Noob Cutout */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-full border border-zinc-500 bg-[#eeeeee] text-xs">
              <div className="bg-[#dddddd] border-b border-zinc-400 px-2 py-1 font-bold text-zinc-800">
                {currentUser ? currentUser.username : 'Member Login'}
              </div>
              {currentUser ? (
                <div className="p-2.5 space-y-2 text-[11px]">
                  <div className="font-bold text-[#004b93]">{currentUser.membership}</div>
                  {year >= 2007 && <div className="text-emerald-700 font-bold">{tixBalance} Tickets</div>}
                  <div className="text-amber-700 font-bold">{robuxBalance} ROBUX</div>
                  <button
                    type="button"
                    onClick={() => onLaunchMap(featuredGame.mapId)}
                    className="w-full py-1 bg-white border border-zinc-500 hover:bg-zinc-100 font-bold"
                  >
                    Play in 3D
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMemberLogin} className="p-2.5 space-y-2">
                  {loginErr && (
                    <div className="p-1 bg-red-100 border border-red-400 text-red-800 text-[10px]">{loginErr}</div>
                  )}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-700">Character Name</label>
                    <input
                      type="text"
                      value={loginUser}
                      onChange={e => setLoginUser(e.target.value)}
                      className="w-full bg-white border border-dashed border-zinc-500 px-1.5 py-0.5 text-xs"
                      placeholder="Builderman"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-700">Password</label>
                    <input
                      type="password"
                      value={loginPass}
                      onChange={e => setLoginPass(e.target.value)}
                      className="w-full bg-white border border-dashed border-zinc-500 px-1.5 py-0.5 text-xs"
                      placeholder="••••"
                    />
                  </div>
                  <div className="flex justify-center pt-1">
                    <button
                      type="submit"
                      disabled={loggingIn}
                      className="px-4 py-0.5 bg-white hover:bg-zinc-100 border border-zinc-500 text-[11px] font-semibold"
                    >
                      {loggingIn ? '...' : 'Login'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenWardrobe?.()}
              className="p-3 hover:scale-105 transition"
              title="Customize Character"
            >
              {renderMiniCharacter('lg')}
            </button>
          </div>

          {/* Right: DOLOX Virtual Playworld Box */}
          <div className="border border-zinc-500 bg-[#e9edf2] p-3 sm:p-4 space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
                DOLOX Virtual Playworld ({year})
              </h2>
              <div className="text-xs font-bold text-zinc-700">DOLOX is Free!</div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-4 items-start">
              {/* Steps 1, 2, 3 + COPPA Seal */}
              <div className="space-y-3 text-xs">
                {[
                  {
                    num: '1',
                    title: 'Build your personal Place',
                    desc: 'Create buildings, houses, and traps with thousands of virtual bricks.'
                  },
                  {
                    num: '2',
                    title: 'Meet new friends online',
                    desc: "Visit your friend's place, chat in 3D, and build together."
                  },
                  {
                    num: '3',
                    title: 'Battle in the Brick Arenas',
                    desc: 'Play with swords, rocket launchers, and superballs in 3D!'
                  }
                ].map(step => (
                  <div key={step.num} className="flex items-start gap-2.5">
                    <div className="w-10 h-10 bg-[#3a6ea5] border-2 border-[#1f4775] text-white font-black text-base flex items-center justify-center shrink-0 shadow-xs">
                      {step.num}
                    </div>
                    <div>
                      <div className="font-bold text-zinc-900">{step.title}</div>
                      <p className="text-[11px] text-zinc-700 leading-snug">{step.desc}</p>
                    </div>
                  </div>
                ))}

                <div className="bg-white border border-zinc-400 p-2.5 inline-block text-center">
                  <div className="w-24 h-24 rounded-full bg-[#c9cff5] border-2 border-dashed border-[#6366f1] flex flex-col items-center justify-center px-2">
                    <span className="text-xs font-black text-[#1e1b4b]">Kid Safe</span>
                    <span className="text-[9px] text-[#312e81] leading-tight mt-0.5">
                      Classic {year} Edition
                    </span>
                  </div>
                </div>
              </div>

              {/* Interactive Preview Screen + Big Yellow FREE Button */}
              <div className="space-y-2.5">
                <div className="border-2 border-zinc-700 bg-black p-1">
                  <div
                    className="h-48 relative overflow-hidden flex flex-col justify-between p-2"
                    style={{
                      background: `linear-gradient(180deg, ${activeScene.sky} 0%, #dceeff 68%, #4d9a3f 68%, #356e28 100%)`
                    }}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold bg-black/65 text-white px-2 py-0.5">
                      <span>{activeScene.title}</span>
                      <button
                        type="button"
                        onClick={() => setShowcaseIdx(i => i + 1)}
                        className="underline text-amber-300"
                      >
                        Next Preview &gt;&gt;
                      </button>
                    </div>
                    <div className="flex items-end justify-center gap-6 pb-3">
                      <div
                        className="w-16 h-12 border border-black/40 flex items-end justify-center gap-1 p-1"
                        style={{ backgroundColor: activeScene.accent }}
                      >
                        <div className="w-4 h-6 bg-[#3b2615] border border-black/30" />
                        <div className="w-4 h-4 bg-sky-200 border border-black/30 mb-1" />
                      </div>
                      {renderMiniCharacter('sm')}
                    </div>
                  </div>
                  <div className="bg-[#e5e7eb] border-t border-zinc-400 px-2 py-1 flex items-center justify-between text-[10px] text-zinc-700">
                    <button
                      type="button"
                      onClick={() => onLaunchMap(activeScene.mapId)}
                      className="font-bold text-[#004b93] hover:underline flex items-center gap-1"
                    >
                      <Play size={10} fill="currentColor" /> Launch Scene
                    </button>
                    <span>Works in 3D Client</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchMap(featuredGame.mapId)}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-b from-[#ffe46b] to-[#eab308] hover:brightness-105 border-2 border-[#423300] text-black font-black text-sm sm:text-base shadow"
                >
                  FREE - Download and Play!
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cool Places Strip */}
        <div className="border-t border-zinc-400 bg-[#e5e9ef] p-3 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 items-center">
            <div>
              <div className="font-bold text-sm text-zinc-900">Cool Places</div>
              <div className="text-[11px] text-zinc-700">Check out some of our favorite DOLOX places!</div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {showcaseGamesList.slice(0, 5).map((g, i) => {
                const bg = ['#6fa8dc', '#88c4ff', '#d97706', '#4b974b', '#635f61'][i % 5];
                return (
                  <button
                    key={g.mapId}
                    type="button"
                    onClick={() => onLaunchMap(g.mapId)}
                    className="border border-zinc-500 bg-white hover:border-[#005fb8] p-1 text-left group"
                  >
                    <div
                      className="h-14 border border-black/20 flex items-end p-1"
                      style={{ background: `linear-gradient(180deg, ${bg} 0%, #3b7a2c 100%)` }}
                    >
                      <span className="bg-black/65 text-white text-[9px] font-bold px-1">Play ▶</span>
                    </div>
                    <div className="text-[10px] font-bold text-[#004b93] group-hover:underline truncate mt-1">
                      {g.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {(publishedToolboxModels.length > 0 || customAssets.length > 0) && renderCommunityPublishedShowcase()}
        </div>

        <div className="border-t border-zinc-300 bg-white px-3 py-2 text-center text-[10px] text-zinc-600">
          DOLOX Corporation © {year} · Virtual Playworld · Classic 2006–2007 Portal
        </div>
      </div>
    );
  }

  // ============================================================================
  // ERA 3: 2008-2009 SKY CLOUDS + PARADE BANNER + FEATURED GAME + FACTS + PARENTS' CORNER
  // ============================================================================
  if (year <= 2009) {
    const featuredHats2008 = CLASSIC_HATS.slice(0, 4);
    return (
      <div
        className="p-2 sm:p-4 border border-[#7ea8d8]"
        style={{
          background: 'linear-gradient(180deg, #9ec8f2 0%, #cfe5fb 38%, #eaf3fc 100%)'
        }}
      >
        <div className="max-w-[960px] mx-auto bg-white border border-[#5f89ba] shadow-lg text-[#111]">
          {/* Top Character Parade Banner */}
          <div
            className="px-3 py-2.5 border-b border-[#3e6899] flex flex-wrap items-center justify-between gap-3"
            style={{
              background: 'linear-gradient(180deg, #74a4d6 0%, #4e7fb5 65%, #3d6b9e 100%)'
            }}
          >
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5 bg-white/15 px-2 py-1 border border-white/30">
                <div className="w-5 h-5 rounded-md bg-[#f5cd2f] border border-black/40 text-[9px] font-black flex items-center justify-center">:)</div>
                <div className="w-5 h-5 rounded-md bg-[#f2f3f2] border border-black/40 text-[9px] font-black flex items-center justify-center">:P</div>
                <div className="w-5 h-5 rounded-md bg-[#d7c599] border border-black/40 text-[9px] font-black flex items-center justify-center">B)</div>
              </div>
              <span
                className="text-3xl sm:text-4xl font-black tracking-tight text-[#e5231c]"
                style={{
                  WebkitTextStroke: '1.5px #ffffff',
                  textShadow: '2px 2px 0px rgba(0,0,0,0.4)',
                  fontFamily: 'Trebuchet MS, Verdana, sans-serif'
                }}
              >
                DOLOX
              </span>
              <span className="text-xs font-bold text-blue-50 hidden md:inline">
                {year} Classic Portal
              </span>
            </div>

            <div className="flex items-center gap-2">
              {currentUser && (
                <div className="text-xs text-white font-bold bg-[#294d75] px-2.5 py-1 border border-white/25 flex items-center gap-2">
                  <span>Hi {currentUser.username}!</span>
                  <span className="text-emerald-300">{tixBalance} Tix</span>
                  <span className="text-amber-300">{robuxBalance} R$</span>
                  {onLogout && (
                    <button type="button" onClick={onLogout} className="underline text-blue-100">
                      Logout
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => onLaunchMap(featuredGame.mapId)}
                className="px-4 py-1.5 rounded bg-gradient-to-b from-[#6fd14f] to-[#3c9824] hover:brightness-105 border border-[#246113] text-white font-black text-xs shadow"
              >
                PLAY NOW
              </button>
            </div>
          </div>

          {/* Pipe-Separated Sub-Nav */}
          <div className="bg-[#6e99c9] border-b border-[#4c76a8] px-3 py-1.5 text-xs text-white font-bold">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              {[
                { label: 'My DOLOX', action: () => onNavigateTab('home') },
                { label: 'Games', action: () => onNavigateTab('games') },
                { label: 'Catalog', action: () => onNavigateTab('catalog') },
                ...(supportsCustomAssetUploads && onOpenAssetUpload
                  ? [{ label: 'Upload', action: () => onOpenAssetUpload('shirt') }]
                  : []),
                { label: 'Colours 2000', action: () => onNavigateTab('colors2000') },
                { label: 'Avatar', action: () => onOpenWardrobe?.() },
                { label: 'Forum', action: () => onNavigateTab('forum') },
                { label: 'News', action: () => onNavigateTab('news') },
                { label: 'Studio', action: () => onEditInStudio?.(featuredGame.mapId) }
              ].map((item, idx) => (
                <React.Fragment key={item.label}>
                  {idx > 0 && <span className="text-white/60">|</span>}
                  <button type="button" onClick={item.action} className="hover:underline px-1 whitespace-nowrap">
                    {item.label}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Main Grid */}
          <div className="p-3 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] gap-3">
              {/* Left: Member Login */}
              <div className="border border-[#7e95b0] bg-[#ebeff4] text-xs">
                <div className="bg-[#c9d4e2] border-b border-[#98adc7] px-2.5 py-1 font-bold text-[#1f3a5c]">
                  {currentUser ? `Welcome, ${currentUser.username}` : 'Member Login'}
                </div>
                {currentUser ? (
                  <div className="p-2.5 space-y-2">
                    <div className="bg-white border border-[#b4c4d8] p-2 flex items-center gap-2.5">
                      {renderMiniCharacter('sm')}
                      <div className="text-[11px] min-w-0">
                        <div className="font-bold text-[#004b93] truncate">{currentUser.username}</div>
                        <div className="text-emerald-700 font-bold">{tixBalance} Tix</div>
                        <div className="text-amber-700 font-bold">{robuxBalance} R$</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onLaunchMap(featuredGame.mapId)}
                      className="w-full py-1.5 bg-gradient-to-b from-[#6fd14f] to-[#3c9824] border border-[#246113] text-white font-bold"
                    >
                      ▶ Play {featuredGame.title}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleMemberLogin} className="p-2.5 space-y-2">
                    {loginErr && (
                      <div className="p-1 bg-red-100 border border-red-400 text-red-800 text-[10px]">{loginErr}</div>
                    )}
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-700">Character Name</label>
                      <input
                        type="text"
                        value={loginUser}
                        onChange={e => setLoginUser(e.target.value)}
                        className="w-full bg-white border border-dashed border-zinc-500 px-1.5 py-1 text-xs"
                        placeholder="Builderman"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-700">Password</label>
                      <input
                        type="password"
                        value={loginPass}
                        onChange={e => setLoginPass(e.target.value)}
                        className="w-full bg-white border border-dashed border-zinc-500 px-1.5 py-1 text-xs"
                        placeholder="••••••"
                      />
                    </div>
                    <div className="space-y-1 pt-1">
                      <button
                        type="submit"
                        disabled={loggingIn}
                        className="w-full py-1 bg-white hover:bg-zinc-100 border border-zinc-500 font-bold text-[11px]"
                      >
                        {loggingIn ? '...' : 'Login'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAuth?.('signup')}
                        className="w-full py-1 bg-white hover:bg-zinc-100 border border-zinc-500 font-bold text-[11px]"
                      >
                        Register
                      </button>
                      <button
                        type="button"
                        onClick={() => onLaunchMap(featuredGame.mapId)}
                        className="w-full py-1 bg-[#dce7f5] hover:bg-[#cbe0f7] border border-[#6e99c9] text-[#004b93] font-bold text-[11px]"
                      >
                        Play Solo
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Right: Top Showcase Boxes + "The FREE online building game" + Featured Free Game + Facts */}
              <div className="space-y-3 min-w-0">
                {/* 2-Box Top Showcase Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div className="border border-[#7e95b0] bg-white p-2">
                    <div
                      className="h-32 border border-[#9ab7d9] flex flex-col justify-between p-2"
                      style={{
                        background: `linear-gradient(180deg, ${activeScene.sky} 0%, #dceeff 70%, #4d9a3f 70%, #38752d 100%)`
                      }}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold bg-white/85 px-1.5 py-0.5 border border-[#6e99c9]">
                        <span className="truncate">{activeScene.title}</span>
                        <button
                          type="button"
                          onClick={() => setShowcaseIdx(i => i + 1)}
                          className="text-[#005fb8] underline shrink-0 ml-1"
                        >
                          Next »
                        </button>
                      </div>
                      <div className="flex items-end justify-center gap-4 pb-1">
                        <div className="w-12 h-8 border border-black/30" style={{ backgroundColor: activeScene.accent }} />
                        {renderMiniCharacter('sm')}
                      </div>
                    </div>
                  </div>

                  {/* Quick Featured Hats Box */}
                  <div className="border border-[#7e95b0] bg-[#f4f8fd] p-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#004b93] mb-1.5">
                      <span>Featured {year} Catalog Hats</span>
                      <button type="button" onClick={() => onNavigateTab('catalog')} className="underline">
                        Catalog »
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {featuredHats2008.map(hat => (
                        <button
                          key={hat.id}
                          type="button"
                          onClick={() => onBuyHat(hat)}
                          className={`border p-1 bg-white text-center hover:border-[#005fb8] ${
                            equippedHatId === hat.id ? 'border-amber-500 ring-1 ring-amber-400' : 'border-[#c2d4e8]'
                          }`}
                          title={hat.name}
                        >
                          <div className="w-6 h-6 mx-auto rounded-xs border border-black/30 mb-1" style={{ backgroundColor: hat.color }} />
                          <div className="text-[9px] font-bold text-[#004b93] truncate">{hat.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Blue Pill Play Now Strip */}
                <div className="border border-[#8aa8cb] bg-gradient-to-b from-[#ffffff] to-[#e7eff9] px-3 py-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {renderMiniCharacter('sm')}
                    <div>
                      <div
                        className="text-sm font-black text-[#e5231c]"
                        style={{ WebkitTextStroke: '0.5px #111' }}
                      >
                        DOLOX
                      </div>
                      <div className="text-xs font-bold text-zinc-900">
                        The FREE online building game.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchMap(featuredGame.mapId)}
                    className="px-6 py-2 rounded-full bg-gradient-to-b from-[#49b6ff] to-[#0070d6] hover:brightness-105 border border-[#004b93] text-white font-black text-sm shadow flex items-center gap-2"
                  >
                    <Play size={14} fill="white" />
                    <span>Play Now</span>
                  </button>
                </div>

                {/* 2008-2009 Homepage Create, Templates & PC Upload Box */}
                {supportsCustomAssetUploads && onOpenAssetUpload && (
                  <div className="border border-[#5f89ba] bg-[#eef5fc] p-2.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1f3a5c]">
                        <UploadCloud size={14} className="text-[#005fb8]" />
                        <span>DOLOX {year} PC Templates &amp; Upload ({customAssetsCount} Uploaded)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenAssetUpload('shirt')}
                          className="px-2.5 py-0.5 bg-[#005fb8] hover:bg-[#004b93] border border-[#003a70] text-white font-bold text-[10px]"
                        >
                          Download Templates
                        </button>
                        {onCreateNewGame && (
                          <button
                            type="button"
                            onClick={onCreateNewGame}
                            className="px-2.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-800 text-white font-bold text-[10px]"
                          >
                            + Make Game in Studio
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-[10px]">
                      {(
                        [
                          { id: 'shirt', label: '+ Shirt' },
                          { id: 'tshirt', label: '+ T-Shirt' },
                          { id: 'pants', label: '+ Pants' },
                          { id: 'mesh', label: '+ Mesh' },
                          { id: 'hat', label: '+ Hat' },
                          { id: 'hair', label: '+ Hair' },
                          { id: 'gear', label: '+ Gear' },
                          { id: 'face', label: '+ Face' }
                        ] as { id: CustomAssetCategory; label: string }[]
                      ).map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onOpenAssetUpload(item.id)}
                          className="py-1 px-1.5 bg-white hover:bg-[#dce8f5] border border-[#7e95b0] font-bold text-[#004b93] text-center"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {renderCommunityPublishedShowcase()}

                {/* Bottom Split: Featured Free Game + DOLOX Facts / Parents' Corner / News */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-3">
                  {/* Featured Free Game */}
                  <div className="border border-[#7e95b0] bg-white p-3 space-y-2.5">
                    <div className="font-bold text-sm text-center text-zinc-900">
                      Featured Free Game: {featuredGame.title}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-3 items-start">
                      <div
                        onClick={() => onLaunchMap(featuredGame.mapId)}
                        className="h-36 border border-zinc-500 cursor-pointer relative overflow-hidden flex items-end justify-center p-2"
                        style={{
                          background: 'linear-gradient(180deg, #6da3dc 0%, #c6e0fa 65%, #3c7a2b 65%, #2b591e 100%)'
                        }}
                      >
                        <div className="w-20 h-14 bg-[#8a5b3b] border border-black/40 flex items-end justify-center gap-2 p-1">
                          <div className="w-4 h-7 bg-[#291b10]" />
                          <div className="w-4 h-4 bg-amber-300 mb-2" />
                        </div>
                      </div>
                      <div className="space-y-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => onLaunchMap(featuredGame.mapId)}
                          className="w-full py-1.5 rounded bg-gradient-to-b from-[#49b6ff] to-[#0070d6] hover:brightness-105 border border-[#004b93] text-white font-black text-xs"
                        >
                          Play This
                        </button>
                        <div className="text-zinc-600 leading-tight">
                          <div>Updated: {featuredGame.year}</div>
                          <div>Visits: <span className="font-bold text-zinc-800">{featuredGame.visits}</span></div>
                          <div>Rating: <span className="font-bold text-emerald-700">{featuredGame.rating}</span></div>
                          <div>Creator: <span className="text-[#005fb8] font-bold">{featuredGame.creator}</span></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Facts + Parents + News */}
                  <div className="space-y-2.5 text-[11px]">
                    <div className="border border-[#7e95b0] bg-white p-2.5 space-y-1">
                      <div className="font-bold text-center text-zinc-900 border-b border-zinc-200 pb-1">
                        DOLOX Facts
                      </div>
                      <div className="text-zinc-700">• 312,940 visits played today</div>
                      <div className="text-zinc-700">• 100 ROBUX buys ~836 Tickets</div>
                      <div className="text-zinc-700">• 10 Free Tickets daily on login</div>
                    </div>

                    <div className="border border-[#7e95b0] bg-white p-2.5 space-y-1.5">
                      <div className="font-bold text-zinc-900 flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-[#005fb8]" />
                        <span>Parents&apos; Corner</span>
                      </div>
                      <p className="text-[10px] text-zinc-600 leading-snug">
                        DOLOX is kid-friendly and built for safe creative 3D building and classic BrickBattle.
                      </p>
                    </div>

                    <div className="border border-[#7e95b0] bg-white p-2.5 space-y-1">
                      <div className="font-bold text-zinc-900 border-b border-zinc-200 pb-0.5">
                        DOLOX News ({year})
                      </div>
                      <button type="button" onClick={() => onNavigateTab('news')} className="block text-[#005fb8] hover:underline text-left">
                        • Getting it in Gear
                      </button>
                      <button type="button" onClick={() => onLaunchMap('sfoth')} className="block text-[#005fb8] hover:underline text-left">
                        • Sword Fights on the Heights
                      </button>
                      <button type="button" onClick={() => onNavigateTab('forum')} className="block text-[#005fb8] hover:underline text-left">
                        • Classic Forum Archives
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#b8cce0] bg-[#f5f8fc] px-3 py-2 text-center text-[10px] text-zinc-600">
            DOLOX Corporation © {year} · Classic {year} Homepage · Build &amp; Play Free in 3D
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ERA 4: 2010-2012 PORTAL (Logged-Out Hero with Green Circle Play Now OR Logged-In My Feed)
  // ============================================================================
  const showFeedDashboard =
    viewFeedMode === 'feed' || (viewFeedMode === 'auto' && Boolean(currentUser));

  return (
    <div className="bg-white border border-[#9db4cf] shadow-md text-[#111] overflow-hidden">
      {/* Dark Navy 2010-2012 Top Header */}
      <div
        className="text-white px-4 py-2 border-b border-[#072647]"
        style={{
          background: 'linear-gradient(180deg, #164f8a 0%, #0d3663 100%)'
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span
              className="text-2xl sm:text-3xl font-black tracking-tight text-[#e5231c]"
              style={{
                WebkitTextStroke: '1px #ffffff',
                fontFamily: 'Trebuchet MS, Verdana, sans-serif'
              }}
            >
              DOLOX
            </span>
            {currentUser ? (
              <span className="text-xs text-blue-100">
                Hi <strong>{currentUser.username}</strong>{' '}
                <span className="bg-[#08223d] px-1.5 py-0.5 text-[10px] border border-white/20">13+</span>
              </span>
            ) : (
              <span className="text-xs text-sky-200">
                Browsing as <strong className="text-white">{guestTag}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {currentUser ? (
              <>
                <span className="bg-white text-zinc-900 px-2 py-0.5 font-bold text-[11px] tabular-nums">
                  <span className="text-emerald-700 mr-2">Tix: {tixBalance}</span>
                  <span className="text-amber-700">R$: {robuxBalance}</span>
                </span>
                {isFreeCurrencyEra2011To2014 && (
                  <button
                    type="button"
                    onClick={handleClaimFreeCurrency}
                    className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/60 text-white font-bold text-[11px]"
                  >
                    +Free Tix &amp; R$
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewFeedMode(showFeedDashboard ? 'portal' : 'feed')}
                  className="px-2 py-0.5 bg-[#1c62ab] hover:bg-[#2475c7] border border-white/25 font-bold text-[11px]"
                >
                  {showFeedDashboard ? 'Front Page' : 'My Feed'}
                </button>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-2 py-0.5 bg-[#0a2a4d] hover:bg-[#08213d] border border-white/25 font-bold text-[11px]"
                  >
                    Logout
                  </button>
                )}
              </>
            ) : (
              <>
                {supportsGuest && onSelectGuestPreset && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectGuestPreset('guest')}
                      className="px-2 py-0.5 bg-[#09294a] hover:bg-[#071f38] border border-sky-300/40 text-sky-100 font-bold text-[11px]"
                    >
                      Boy Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectGuestPreset('guest_wife')}
                      className="px-2 py-0.5 bg-pink-600 hover:bg-pink-500 border border-pink-200/40 text-white font-bold text-[11px]"
                    >
                      Girl Wife Guest
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setViewFeedMode(showFeedDashboard ? 'portal' : 'feed')}
                  className="px-2 py-0.5 bg-[#1c62ab] hover:bg-[#2475c7] border border-white/25 font-bold text-[11px]"
                >
                  {showFeedDashboard ? 'Front Page' : 'Preview Feed'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signup')}
                  className="font-bold hover:underline"
                >
                  Sign Up
                </button>
                <span className="text-white/50">or</span>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('login')}
                  className="px-2.5 py-0.5 bg-white text-[#0d3663] font-bold rounded-xs"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main 2010-2012 Blue Navigation Bar */}
        <div className="mt-2 pt-1.5 border-t border-white/15 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
          {[
            { label: 'My DOLOX', action: () => onNavigateTab('home') },
            { label: 'Games', action: () => onNavigateTab('games') },
            { label: 'Catalog', action: () => onNavigateTab('catalog') },
            ...(onOpenAssetUpload ? [{ label: 'Upload', action: () => onOpenAssetUpload('shirt') }] : []),
            { label: 'Colours 2000', action: () => onNavigateTab('colors2000') },
            { label: 'Character', action: () => onOpenWardrobe?.() },
            { label: 'Forum', action: () => onNavigateTab('forum') },
            { label: 'News', action: () => onNavigateTab('news') },
            { label: 'Studio', action: () => onEditInStudio?.(featuredGame.mapId) }
          ].map(item => (
            <button key={item.label} type="button" onClick={item.action} className="hover:underline whitespace-nowrap">
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-navigation bar when in My Feed view (2012 style dark strip) */}
      {showFeedDashboard && (
        <div className="bg-[#232323] text-zinc-200 px-4 py-1 text-[11px] font-semibold flex flex-wrap items-center gap-3 border-b border-black">
          <span className="text-white font-bold">Home</span>
          <button type="button" onClick={() => onNavigateTab('games')} className="hover:text-white">Places</button>
          <button type="button" onClick={() => onOpenWardrobe?.()} className="hover:text-white">Character</button>
          <button type="button" onClick={() => onNavigateTab('colors2000')} className="hover:text-white">Colours 2000</button>
          <button type="button" onClick={() => onNavigateTab('catalog')} className="hover:text-white">Catalog</button>
          {onOpenAssetUpload && (
            <button type="button" onClick={() => onOpenAssetUpload('shirt')} className="text-emerald-300 hover:text-white font-bold">
              Upload Clothes / Mesh
            </button>
          )}
          <button type="button" onClick={() => onNavigateTab('forum')} className="hover:text-white">Forum</button>
          <button type="button" onClick={() => onHostWithFriends?.(featuredGame.mapId)} className="hover:text-white">Friends</button>
          <button type="button" onClick={() => onEditInStudio?.(featuredGame.mapId)} className="hover:text-white">Develop</button>
        </div>
      )}

      {showFeedDashboard ? (
        /* 2012 3-Column Red-Bordered My Feed Dashboard */
        <div className="p-3 grid grid-cols-1 lg:grid-cols-[215px_1fr_235px] gap-3 bg-white">
          {/* Left Column: Avatar + Best Friends */}
          <div className="space-y-3">
            <div className="border-2 border-[#dc2626] p-3 bg-white space-y-2.5 text-center">
              <div className="py-2 bg-[#f8fafc] border border-zinc-200 flex flex-col items-center">
                {renderMiniCharacter('lg')}
              </div>
              <div className="text-xs font-bold text-zinc-900">
                {currentUser ? currentUser.username : guestTag}
              </div>
              <div className="flex justify-center gap-1.5 text-[10px]">
                <span className="bg-zinc-900 text-amber-400 font-black px-1.5 py-0.5">
                  {currentUser?.membership || 'Player'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenWardrobe?.()}
                  className="bg-[#005fb8] text-white font-bold px-2 py-0.5"
                >
                  Edit Avatar
                </button>
              </div>
              {isFreeCurrencyEra2011To2014 && (
                currentUser ? (
                  <button
                    type="button"
                    onClick={handleClaimFreeCurrency}
                    className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                  >
                    Claim +500 Free Tix &amp; +100 R$
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenAuth?.('signup')}
                    className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                  >
                    Sign Up: Free Tix &amp; Robux!
                  </button>
                )
              )}
            </div>

            <div className="border-2 border-[#dc2626] p-2.5 bg-white text-xs space-y-2">
              <div className="font-bold text-zinc-900 border-b border-zinc-200 pb-1">
                My Best Friends
              </div>
              {[
                { name: 'Builderman', quote: '"Building new places in DOLOX Studio!"', color: '#da8540' },
                { name: 'Telamon', quote: '"Crossroads brickbattle starting soon!"', color: '#f2f3f2' },
                { name: 'Matt Dusek', quote: '"Check out 100-Stage Mega Obby!"', color: '#0d69ac' }
              ].map(friend => (
                <div key={friend.name} className="flex items-start gap-2 border-b border-zinc-100 pb-1.5 last:border-b-0">
                  <div className="w-7 h-7 border border-black/30 shrink-0" style={{ backgroundColor: friend.color }} />
                  <div className="min-w-0 text-[10px]">
                    <div className="font-bold text-[#005fb8]">{friend.name}</div>
                    <div className="text-zinc-500 line-clamp-2">{friend.quote}</div>
                  </div>
                </div>
              ))}
              {onHostWithFriends && (
                <button
                  type="button"
                  onClick={() => onHostWithFriends(featuredGame.mapId)}
                  className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1"
                >
                  <Users size={12} />
                  <span>Play With Friends</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Column: Status Box + My Feed */}
          <div className="space-y-3 min-w-0">
            <form onSubmit={handleUpdateStatus} className="border-2 border-[#dc2626] p-2 bg-white flex gap-2">
              <input
                type="text"
                value={statusInput}
                onChange={e => setStatusInput(e.target.value)}
                placeholder="Share a status update with DOLOX friends..."
                className="flex-1 border border-zinc-400 px-2 py-1 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-[#e5e7eb] hover:bg-zinc-300 border border-zinc-500 text-xs font-bold shrink-0"
              >
                Update Status
              </button>
            </form>

            <div className="border-2 border-[#dc2626] p-3 bg-white space-y-2.5">
              <div className="font-bold text-sm text-zinc-900 border-b border-zinc-200 pb-1">
                My Feed
              </div>
              <div className="divide-y divide-zinc-200">
                {feedPosts.map(post => (
                  <div key={post.id} className="py-2.5 flex items-start gap-2.5 text-xs">
                    <div
                      className="w-9 h-9 text-white font-black text-[11px] flex items-center justify-center shrink-0 border border-black/30"
                      style={{ backgroundColor: post.badgeColor }}
                    >
                      {post.badgeLabel}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="font-bold text-[#005fb8]">{post.author}</div>
                      <p className="text-zinc-800 text-[11px] leading-snug">{post.body}</p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-0.5">
                        <span>{post.time}</span>
                        {post.mapId && (
                          <button
                            type="button"
                            onClick={() => onLaunchMap(post.mapId!)}
                            className="text-[#005fb8] font-bold hover:underline"
                          >
                            Play Place ▶
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {renderCommunityPublishedShowcase()}
          </div>

          {/* Right Column: Recently Played Games + Quick Links */}
          <div className="space-y-3">
            <div className="border-2 border-[#dc2626] p-2.5 bg-white text-xs space-y-2">
              <div className="font-bold text-zinc-900 border-b border-zinc-200 pb-1">
                Recently Played Games
              </div>
              <div className="space-y-2">
                {showcaseGamesList.slice(0, 5).map((g, idx) => (
                  <button
                    key={g.mapId}
                    type="button"
                    onClick={() => onLaunchMap(g.mapId)}
                    className="w-full flex items-center gap-2 text-left hover:bg-[#f1f5f9] p-1 transition group"
                  >
                    {g.thumbnailDataUrl ? (
                      <img
                        src={g.thumbnailDataUrl}
                        alt={g.title}
                        className="w-10 h-8 object-cover border border-black/25 shrink-0"
                      />
                    ) : (
                      <div
                        className="w-10 h-8 border border-black/25 shrink-0"
                        style={{
                          backgroundColor: ['#0d69ac', '#4b974b', '#c4281c', '#da8540', '#6b327b'][idx % 5]
                        }}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-[11px] text-[#005fb8] group-hover:underline truncate">
                        {g.title}
                      </div>
                      <div className="text-[10px] text-zinc-500">{g.visits} visits</div>
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('games')}
                className="text-[11px] font-bold text-[#005fb8] hover:underline"
              >
                See More »
              </button>
            </div>

            {onOpenAssetUpload && (
              <div className="border-2 border-[#dc2626] p-2.5 bg-white text-xs space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-zinc-900 flex items-center gap-1">
                    <UploadCloud size={13} className="text-[#005fb8]" />
                    <span>PC Upload ({customAssetsCount})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAssetUpload('shirt')}
                    className="px-1.5 py-0.5 bg-[#005fb8] hover:bg-[#004b93] text-white font-bold text-[10px]"
                  >
                    Templates
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1 text-[10px]">
                  {(
                    [
                      { id: 'shirt', label: 'Shirt' },
                      { id: 'tshirt', label: 'T-Shirt' },
                      { id: 'pants', label: 'Pants' },
                      { id: 'mesh', label: 'Mesh' },
                      { id: 'hat', label: 'Hat' },
                      { id: 'hair', label: 'Hair' },
                      { id: 'gear', label: 'Gear' },
                      { id: 'face', label: 'Face' }
                    ] as { id: CustomAssetCategory; label: string }[]
                  ).map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenAssetUpload(item.id)}
                      className="py-1 bg-[#f0f4f8] hover:bg-[#dce8f5] border border-[#b8cce0] font-bold text-[#004b93]"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-2 border-[#dc2626] p-2.5 bg-white text-xs space-y-2">
              <div className="font-bold text-zinc-900">Quick Actions</div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onNavigateTab('catalog')}
                  className="py-1.5 bg-[#f0f4f8] hover:bg-[#dce8f5] border border-[#b8cce0] font-bold text-[#004b93] flex items-center justify-center gap-1"
                >
                  <ShoppingBag size={12} /> Catalog
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('colors2000')}
                  className="py-1.5 bg-[#f0f4f8] hover:bg-[#dce8f5] border border-[#b8cce0] font-bold text-[#004b93] flex items-center justify-center gap-1"
                >
                  <Palette size={12} /> Colours
                </button>
                <button
                  type="button"
                  onClick={() => onCreateNewGame ? onCreateNewGame() : onEditInStudio?.(featuredGame.mapId)}
                  className="py-1.5 bg-[#f0f4f8] hover:bg-[#dce8f5] border border-[#b8cce0] font-bold text-[#004b93] flex items-center justify-center gap-1"
                >
                  <Wrench size={12} /> Make Game
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('forum')}
                  className="py-1.5 bg-[#f0f4f8] hover:bg-[#dce8f5] border border-[#b8cce0] font-bold text-[#004b93] flex items-center justify-center gap-1"
                >
                  <MessageSquare size={12} /> Forum
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 2010-2012 Logged-out Front Page: Member Login + Video + Giant Green Circle Play Now */
        <div className="p-4 space-y-4 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_190px] gap-4 items-center">
            {/* Left: MEMBER LOGIN */}
            <div className="border border-zinc-300 bg-[#f3f5f8] p-3 space-y-2 text-xs">
              <div className="font-black text-center text-zinc-800 tracking-wide uppercase">
                MEMBER LOGIN
              </div>
              <form onSubmit={handleMemberLogin} className="space-y-2">
                {loginErr && (
                  <div className="p-1 bg-red-100 border border-red-400 text-red-800 text-[10px]">{loginErr}</div>
                )}
                <div>
                  <label className="block text-[10px] text-zinc-600 mb-0.5">Username:</label>
                  <input
                    type="text"
                    value={loginUser}
                    onChange={e => setLoginUser(e.target.value)}
                    className="w-full bg-white border border-zinc-400 px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-600 mb-0.5">Password:</label>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    className="w-full bg-white border border-zinc-400 px-2 py-1 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full py-1.5 bg-zinc-100 hover:bg-zinc-200 border border-zinc-400 font-bold"
                >
                  {loggingIn ? '...' : 'Sign In'}
                </button>
              </form>
              <div className="border-t border-zinc-300 pt-2 text-center space-y-1.5">
                <div className="text-[10px] text-zinc-500">
                  {isFreeCurrencyEra2011To2014
                    ? 'Sign up for 5,000 Free Tix & 1,000 Free Robux!'
                    : 'Not a member?'}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signup')}
                  className="w-full py-1.5 rounded bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] text-white font-black text-xs"
                >
                  {isFreeCurrencyEra2011To2014 ? 'Sign Up (Free Tix + R$)' : 'Sign Up'}
                </button>
                {supportsGuest && onSelectGuestPreset && (
                  <div className="grid grid-cols-2 gap-1 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectGuestPreset('guest')}
                      className="py-1 bg-zinc-800 text-white text-[10px] font-bold rounded-xs"
                    >
                      Boy Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectGuestPreset('guest_wife')}
                      className="py-1 bg-pink-600 text-white text-[10px] font-bold rounded-xs"
                    >
                      Wife Guest
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Center: Widescreen 3D Showcase Player */}
            <div className="border-2 border-zinc-800 bg-black overflow-hidden">
              <div
                className="h-48 sm:h-52 relative flex flex-col justify-between p-3"
                style={{
                  background: `linear-gradient(180deg, ${activeScene.sky} 0%, #dceeff 70%, #4d9a3f 70%, #316927 100%)`
                }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold bg-black/70 text-white px-2.5 py-1">
                  <span>{activeScene.title}</span>
                  <button
                    type="button"
                    onClick={() => setShowcaseIdx(i => i + 1)}
                    className="text-sky-300 hover:underline"
                  >
                    Switch Preview »
                  </button>
                </div>
                <div className="flex items-end justify-center gap-6 pb-3">
                  <div className="w-16 h-12 border border-black/40" style={{ backgroundColor: activeScene.accent }} />
                  {renderMiniCharacter('md')}
                </div>
              </div>
              <div className="bg-[#1b1b1b] text-zinc-300 px-3 py-1.5 text-[10px] flex items-center justify-between">
                <span>{activeScene.desc}</span>
                <button
                  type="button"
                  onClick={() => onLaunchMap(activeScene.mapId)}
                  className="text-emerald-400 font-bold hover:underline shrink-0 ml-2"
                >
                  ▶ Play Now
                </button>
              </div>
            </div>

            {/* Right: Giant Green Circular Play Now Button */}
            <div className="flex flex-col items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onLaunchMap(featuredGame.mapId)}
                className="w-36 h-36 rounded-full bg-gradient-to-b from-[#66d932] to-[#328c14] hover:brightness-105 border-4 border-[#23660c] shadow-xl flex flex-col items-center justify-center text-white font-black text-2xl leading-tight transition active:scale-95"
              >
                <span>Play</span>
                <span>Now</span>
              </button>
              <span className="text-[11px] text-zinc-500 font-semibold">
                Free 3D Client ({year})
              </span>
            </div>
          </div>

          {/* Dark Horizontal Banner + Featured Game + News */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-[#27272a] via-[#18181b] to-[#27272a] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-zinc-700">
                <div>
                  <div
                    className="text-xl font-black text-[#e5231c]"
                    style={{ WebkitTextStroke: '0.8px #ffffff' }}
                  >
                    DOLOX
                  </div>
                  <div className="text-xs font-bold text-zinc-200">
                    The Free Online Building Game
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchMap(featuredGame.mapId)}
                  className="px-5 py-2 rounded bg-gradient-to-b from-[#49b6ff] to-[#0066cc] hover:brightness-105 border border-[#003b73] text-white font-black text-xs flex items-center gap-1.5"
                >
                  <Play size={13} fill="white" />
                  <span>Play Now</span>
                </button>
              </div>

              {onOpenAssetUpload && (
                <div className="border border-[#7e95b0] bg-[#f4f8fd] p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#004b93] flex items-center gap-1.5">
                      <UploadCloud size={14} />
                      <span>2008–2015 PC Templates &amp; Upload ({customAssetsCount} Items)</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('shirt')}
                        className="px-2.5 py-0.5 bg-[#005fb8] hover:bg-[#004b93] text-white font-bold text-[10px]"
                      >
                        Download Templates
                      </button>
                      {onCreateNewGame && (
                        <button
                          type="button"
                          onClick={onCreateNewGame}
                          className="px-2.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                        >
                          + Make Game
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-[11px]">
                    {(
                      [
                        { id: 'shirt', label: '+ Shirt' },
                        { id: 'tshirt', label: '+ T-Shirt' },
                        { id: 'pants', label: '+ Pants' },
                        { id: 'mesh', label: '+ Mesh' },
                        { id: 'hat', label: '+ Hat' },
                        { id: 'hair', label: '+ Hair' },
                        { id: 'gear', label: '+ Gear' },
                        { id: 'face', label: '+ Face' }
                      ] as { id: CustomAssetCategory; label: string }[]
                    ).map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onOpenAssetUpload(item.id)}
                        className="py-1 px-2 bg-white hover:bg-[#dce8f5] border border-[#9ab7d9] font-bold text-[#004b93]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {renderCommunityPublishedShowcase()}

              <div className="border-t border-zinc-200 pt-2 space-y-2">
                <div className="text-xl font-black text-zinc-900">Featured Free Game</div>
                <div className="text-xs font-bold text-zinc-700">
                  {featuredGame.title}{' '}
                  <span className="font-normal text-zinc-500">
                    by <span className="text-[#005fb8]">{featuredGame.creator}</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px] gap-3 items-start">
                  <div
                    onClick={() => onLaunchMap(featuredGame.mapId)}
                    className="h-36 border border-zinc-300 cursor-pointer relative overflow-hidden flex items-end justify-center p-2"
                    style={{
                      background: 'linear-gradient(180deg, #6fa8dc 0%, #c6e0fa 65%, #3c7a2b 65%, #2a591e 100%)'
                    }}
                  >
                    {featuredGame.thumbnailDataUrl ? (
                      <img
                        src={featuredGame.thumbnailDataUrl}
                        alt={featuredGame.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-24 h-12 bg-[#1d4ed8] border border-black/40 flex items-center justify-center text-white font-black text-xs">
                        {featuredGame.title}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => onLaunchMap(featuredGame.mapId)}
                      className="w-full py-2 rounded bg-gradient-to-b from-[#49b6ff] to-[#0066cc] hover:brightness-105 text-white font-black text-xs"
                    >
                      Play This
                    </button>
                    <div className="text-zinc-600 space-y-0.5">
                      <div>Updated: {featuredGame.year}</div>
                      <div>Visits: <strong className="text-zinc-900">{featuredGame.visits}</strong></div>
                      <div>Rating: <strong className="text-emerald-700">{featuredGame.rating}</strong></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: DOLOX NEWS */}
            <div className="border-l border-zinc-200 pl-0 lg:pl-4 space-y-2 text-xs">
              <div className="font-black text-zinc-900 uppercase tracking-wide border-b border-zinc-200 pb-1">
                DOLOX NEWS ({year})
              </div>
              <ul className="space-y-2 text-[11px] text-[#005fb8]">
                <li>
                  <button type="button" onClick={() => onNavigateTab('news')} className="hover:underline text-left font-semibold">
                    • Weekly DOLOX Roundup ({year})
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onLaunchMap('obby_100')} className="hover:underline text-left">
                    • 100-Stage Mega Obby &amp; Touch Park Live
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateTab('catalog')} className="hover:underline text-left">
                    • Guest Caps, Girl Torso &amp; Classic Fedoras
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateTab('forum')} className="hover:underline text-left">
                    • Classic Community Forum Threads
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-zinc-200 bg-[#f8fafc] px-4 py-2 text-center text-[10px] text-zinc-500">
        DOLOX Corporation © {year} · Classic {year} Web Portal
      </div>
    </div>
  );
};
