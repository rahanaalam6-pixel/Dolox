import React, { useEffect, useState } from 'react';
import {
  AccountSession,
  MembershipTier,
  RobloxYear,
  ClassicHat,
  ClassicHead,
  HeadType,
  AvatarColors,
  FaceType,
  PublishedGame,
  GameGenre,
  PublishedToolboxModel,
  CustomAssetItem,
  CustomAssetCategory
} from '../types/roblox';
import {
  HISTORICAL_YEARS,
  CLASSIC_HATS,
  CLASSIC_HEADS,
  CLASSIC_SHIRTS,
  CLASSIC_TSHIRTS,
  CLASSIC_PANTS,
  CLASSIC_FACES,
  UGC_ITEMS,
  RETRO_PALETTE,
  AVATAR_COLORS_2000,
  isGuestSupportedYear,
  isBallHeadSupportedYear,
  isPeabrainHeadSupportedYear,
  isR15SupportedYear,
  isCustomAssetUploadSupportedYear,
  isGamePictureUploadSupportedYear,
  getDefaultHeadTypeForYear,
  GUEST_HAT_IDS,
  GUEST_SHIRT_IDS,
  GUEST_TSHIRT_IDS
} from '../data/robloxHistory';
import { processUploadedImageFile } from '../utils/customAssetsStorage';
import { exportToolboxModelToPcFile } from '../utils/toolboxModelFiles';
import { getCuratedToolboxModelsForYear } from '../data/studioToolbox';
import { signUpAccount, claimFreeTixAndRobux } from '../utils/authStorage';
import { RetroHomepage2004To2012 } from './web/RetroHomepage2004To2012';
import { CustomAssetPriceActions } from './CustomAssetPriceActions';
import {
  Play,
  ShoppingBag,
  MessageSquare,
  History,
  Wrench,
  Sparkles,
  Palette,
  Shirt,
  Users,
  Check,
  ShieldCheck,
  Home,
  PlusSquare,
  Trash2,
  UploadCloud,
  ImagePlus,
  Share2,
  Box,
  Download,
  Sword,
  Smile,
  Smartphone,
  Monitor
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { InviteKeysPanel } from './InviteKeysPanel';
import { ProfileBanner2015 } from './ProfileBanner2015';
import { PlayerDirectory2015 } from './PlayerDirectory2015';
import { syncMyPublicProfile } from '../utils/publicProfilesStorage';
import { loadGuestProfileBanner } from '../utils/profileBannerStorage';
import { HomepageFriendChat } from './HomepageFriendChat';
import { AppDownloadsModal } from './AppDownloadsModal';

interface RetroWebsiteViewProps {
  year: RobloxYear;
  onLaunchMap: (mapId: string) => void;
  onHostWithFriends?: (mapId: string) => void;
  onEditInStudio?: (mapId: string) => void;
  onCreateNewGame?: () => void;
  onDeletePublishedGame?: (gameId: string) => void;
  onUpdateGameThumbnail?: (gameId: string, dataUrl: string) => Promise<void>;
  onCopyGameLink?: (gameId: string) => void;
  publishedGames?: PublishedGame[];
  publishedToolboxModels?: PublishedToolboxModel[];
  onDeleteToolboxModel?: (modelId: string) => void;
  onInsertToolboxModelInStudio?: (model: PublishedToolboxModel) => void;
  onOpenToolboxModelUpload?: () => void;
  customAssets?: CustomAssetItem[];
  ownedCustomAssetIds?: string[];
  onOpenAssetUpload?: (category?: CustomAssetCategory) => void;
  onUpdateCustomAssetPrice?: (assetId: string, priceRobux: number, priceTix: number) => Promise<CustomAssetItem | null>;
  onEquipOrBuyCustomAsset?: (asset: CustomAssetItem, payWith?: 'robux' | 'tix') => void;
  onDeleteCustomAsset?: (assetId: string) => void;
  initialTab?: 'home' | 'games' | 'catalog' | 'colors2000' | 'forum' | 'news';
  initialCatalogCategory?: CatalogCategory;
  onEquipHat: (hatId: string) => void;
  equippedHatId?: string;
  onEquipHead?: (headType: HeadType) => void;
  equippedHeadType?: HeadType;
  avatarColors?: AvatarColors;
  onChangeAvatar?: (colors: AvatarColors, label?: string) => void;
  onOpenWardrobe?: () => void;
  currentUser?: AccountSession | null;
  guestTag?: string;
  onOpenAuth?: (tab?: 'login' | 'signup') => void;
  onAuthSuccess?: (user: AccountSession, isNewSignup?: boolean) => void;
  onSelectGuestPreset?: (presetId: 'guest' | 'guest_wife') => void;
  onLogout?: () => void;
}

export type CatalogCategory = 'all' | 'published' | 'models' | 'hair' | 'hats' | 'shirts' | 'tshirts' | 'pants' | 'meshes' | 'gears' | 'faces' | 'colors' | 'ugc' | 'heads' | 'rigs';
type ColorTargetPart = 'skin' | 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg';

export const RetroWebsiteView: React.FC<RetroWebsiteViewProps> = ({
  year,
  onLaunchMap,
  onHostWithFriends,
  onEditInStudio,
  onCreateNewGame,
  onDeletePublishedGame,
  onUpdateGameThumbnail,
  onCopyGameLink,
  publishedGames = [],
  publishedToolboxModels = [],
  onDeleteToolboxModel,
  onInsertToolboxModelInStudio,
  onOpenToolboxModelUpload,
  customAssets = [],
  ownedCustomAssetIds = [],
  onOpenAssetUpload,
  onUpdateCustomAssetPrice,
  onEquipOrBuyCustomAsset,
  onDeleteCustomAsset,
  initialTab,
  initialCatalogCategory,
  onEquipHat,
  equippedHatId,
  onEquipHead,
  equippedHeadType,
  avatarColors,
  onChangeAvatar,
  onOpenWardrobe,
  currentUser = null,
  guestTag = 'Guest 1337',
  onOpenAuth,
  onAuthSuccess,
  onSelectGuestPreset,
  onLogout
}) => {
  const [activeWebTab, setActiveWebTab] = useState<'home' | 'games' | 'catalog' | 'colors2000' | 'forum' | 'news'>(
    initialTab || (year <= 2012 ? 'home' : 'games')
  );
  const [publishedGenreFilter, setPublishedGenreFilter] = useState<'All' | GameGenre>('All');
  const [catalogCategory, setCatalogCategory] = useState<CatalogCategory>(initialCatalogCategory || 'all');
  const [colorTargetPart, setColorTargetPart] = useState<ColorTargetPart>('torso');
  const [portalGender, setPortalGender] = useState<'boy' | 'girl'>('boy');
  const [portalLook, setPortalLook] = useState<'boy' | 'girl' | 'boy_guest' | 'girl_wife_guest'>('boy');
  const [portalUsername, setPortalUsername] = useState('');
  const [portalPass, setPortalPass] = useState('');
  const [portalConfirm, setPortalConfirm] = useState('');
  const [portalMonth, setPortalMonth] = useState('January');
  const [portalDay, setPortalDay] = useState('1');
  const [portalYear, setPortalYear] = useState('2000');
  const [portalMembership, setPortalMembership] = useState<MembershipTier>('Builders Club');
  const [portalError, setPortalError] = useState<string | null>(null);
  const [portalSubmitting, setPortalSubmitting] = useState(false);
  const [portalFinishedUser, setPortalFinishedUser] = useState<AccountSession | null>(null);
  const [downloadModalTab, setDownloadModalTab] = useState<'mobile' | 'pc' | 'studio' | null>(null);

  const tixBalance = currentUser ? currentUser.tix : 0;
  const robuxBalance = currentUser ? currentUser.robux : 0;
  const isPreCatalogEra = year <= 2006;
  const supportsGuest = isGuestSupportedYear(year);
  const supportsBallHead = isBallHeadSupportedYear(year);
  const supportsPeabrainHead = isPeabrainHeadSupportedYear(year);
  const supportsR15 = isR15SupportedYear(year);
  const activeHeadType = getDefaultHeadTypeForYear(year);
  const resolvedEquippedHead = equippedHeadType ?? activeHeadType;
  const is2010To2015 = year >= 2010 && year <= 2015;
  const isFreeCurrencyEra2011To2014 = year >= 2011 && year <= 2014;
  const isClassicHomeEra = year <= 2012;

  // Keep player's public profile synced on 2006-2015 homepages so friends can search & view them
  useEffect(() => {
    if (year < 2006 || year > 2015) return;
    const uname = currentUser?.username || guestTag;
    if (!uname || !avatarColors) return;
    const banner = currentUser?.profileBannerUrl || loadGuestProfileBanner() || undefined;
    void syncMyPublicProfile({
      username: uname,
      userId: currentUser?.id,
      bio: currentUser?.blurb,
      profileBannerUrl: banner,
      membership: currentUser?.membership,
      joinYear: currentUser?.joinYear ?? year,
      avatarColors: currentUser?.avatarColors ?? avatarColors,
      knockouts: currentUser?.stats?.knockouts ?? 0,
      wipes: currentUser?.stats?.wipes ?? 0
    });
  }, [year, currentUser?.id, currentUser?.username, currentUser?.blurb, currentUser?.membership, currentUser?.profileBannerUrl, guestTag]);
  const supportsCustomUploads = isCustomAssetUploadSupportedYear(year);
  const supportsGamePictureUpload = isGamePictureUploadSupportedYear(year);
  const uploadedShirts = customAssets.filter(a => a.category === 'shirt');
  const uploadedTShirts = customAssets.filter(a => a.category === 'tshirt');
  const uploadedPants = customAssets.filter(a => a.category === 'pants');
  const uploadedMeshes = customAssets.filter(a => a.category === 'mesh');
  const uploadedHats = customAssets.filter(a => a.category === 'hat');
  const uploadedHairs = customAssets.filter(a => a.category === 'hair');
  const uploadedGears = customAssets.filter(a => a.category === 'gear');
  const uploadedFaces = customAssets.filter(a => a.category === 'face');

  const handleClaimFreeCurrency = () => {
    const updated = claimFreeTixAndRobux(500, 100);
    if (updated) {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
      onAuthSuccess?.(updated, false);
    }
  };
  const hairItems = CLASSIC_HATS.filter(
    h => h.type === 'hair' && (supportsGuest || !GUEST_HAT_IDS.has(h.id))
  );
  const hatItems = CLASSIC_HATS.filter(
    h => h.type !== 'hair' && (supportsGuest || !GUEST_HAT_IDS.has(h.id))
  );
  const visibleShirts = supportsGuest
    ? CLASSIC_SHIRTS
    : CLASSIC_SHIRTS.filter(s => !GUEST_SHIRT_IDS.has(s.id));
  const visibleTShirts = supportsGuest
    ? CLASSIC_TSHIRTS
    : CLASSIC_TSHIRTS.filter(t => !GUEST_TSHIRT_IDS.has(t.id));

  const handlePortalSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPortalError(null);
    if (portalPass !== portalConfirm) {
      setPortalError('Passwords do not match.');
      return;
    }

    const bcHat =
      portalMembership === 'Builders Club'
        ? 'bc_hardhat'
        : portalMembership === 'Turbo BC'
        ? 'tbc_hardhat'
        : portalMembership === 'Outrageous BC'
        ? 'obc_hardhat'
        : undefined;

    const starterColors: AvatarColors =
      portalLook === 'boy_guest'
        ? {
            head: '#f2f3f2',
            torso: '#1b2a34',
            leftArm: '#f2f3f2',
            rightArm: '#f2f3f2',
            leftLeg: '#1b2a34',
            rightLeg: '#1b2a34',
            faceType: 'defaultSmile',
            headType: activeHeadType,
            torsoType: 'classic',
            tshirtId: 'guest_tee',
            equippedHatId: 'guest_cap'
          }
        : portalLook === 'girl_wife_guest'
        ? {
            head: '#f2f3f2',
            torso: '#1b2a34',
            leftArm: '#f2f3f2',
            rightArm: '#f2f3f2',
            leftLeg: '#ff66cc',
            rightLeg: '#ff66cc',
            faceType: 'chill',
            headType: activeHeadType,
            torsoType: 'girl',
            shirtId: 'girl_guest_shirt',
            tshirtId: 'girl_guest_tee',
            equippedHatId: 'girl_guest_cap'
          }
        : portalLook === 'girl'
        ? {
            head: '#f5cd2f',
            torso: '#ff66cc',
            leftArm: '#f5cd2f',
            rightArm: '#f5cd2f',
            leftLeg: '#8b5cf6',
            rightLeg: '#8b5cf6',
            faceType: 'chill',
            headType: activeHeadType,
            torsoType: 'girl',
            equippedHatId: bcHat
          }
        : {
            head: '#f5cd2f',
            torso: '#0d69ac',
            leftArm: '#f5cd2f',
            rightArm: '#f5cd2f',
            leftLeg: '#4b974b',
            rightLeg: '#4b974b',
            faceType: 'defaultSmile',
            headType: activeHeadType,
            torsoType: 'classic',
            equippedHatId: bcHat
          };

    setPortalSubmitting(true);
    try {
      const user = await signUpAccount({
        username: portalUsername,
        password: portalPass,
        joinYear: year,
        avatarColors: starterColors,
        membership: portalMembership,
        gender: portalGender,
        birthday: `${portalMonth} ${portalDay}, ${portalYear}`
      });
      setPortalPass('');
      setPortalConfirm('');
      setPortalFinishedUser(user);
      confetti({ particleCount: 45, spread: 65, origin: { y: 0.65 } });
      onAuthSuccess?.(user, true);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setPortalSubmitting(false);
    }
  };

  useEffect(() => {
    if (initialTab) {
      setActiveWebTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (initialCatalogCategory) {
      setCatalogCategory(initialCatalogCategory);
    }
  }, [initialCatalogCategory]);

  const handleEquipCustomAssetQuick = (asset: CustomAssetItem, payWith?: 'robux' | 'tix') => {
    if (onEquipOrBuyCustomAsset) {
      onEquipOrBuyCustomAsset(asset, payWith);
      return;
    }
    if (!avatarColors || !onChangeAvatar) return;
    if (asset.category === 'shirt') {
      const wearing = avatarColors.shirtId === asset.id;
      onChangeAvatar({ ...avatarColors, shirtId: wearing ? undefined : asset.id }, wearing ? 'Removed Shirt' : asset.name);
    } else if (asset.category === 'tshirt') {
      const wearing = avatarColors.tshirtId === asset.id;
      onChangeAvatar({ ...avatarColors, tshirtId: wearing ? undefined : asset.id }, wearing ? 'Removed T-Shirt' : asset.name);
    } else if (asset.category === 'pants') {
      const wearing = avatarColors.pantsId === asset.id;
      onChangeAvatar({ ...avatarColors, pantsId: wearing ? undefined : asset.id }, wearing ? 'Removed Pants' : asset.name);
    } else if (asset.category === 'mesh') {
      const wearing = avatarColors.customMeshId === asset.id;
      onChangeAvatar({ ...avatarColors, customMeshId: wearing ? undefined : asset.id }, wearing ? 'Removed Mesh' : asset.name);
    } else if (asset.category === 'gear') {
      const wearing = avatarColors.customGearId === asset.id;
      onChangeAvatar({ ...avatarColors, customGearId: wearing ? undefined : asset.id }, wearing ? 'Removed Gear' : asset.name);
    } else if (asset.category === 'face') {
      const wearing = avatarColors.customFaceId === asset.id;
      onChangeAvatar({ ...avatarColors, customFaceId: wearing ? undefined : asset.id }, wearing ? 'Removed Face' : asset.name);
    } else {
      const wearing = avatarColors.equippedHatId === asset.id;
      onChangeAvatar({ ...avatarColors, equippedHatId: wearing ? undefined : asset.id }, wearing ? 'Removed Item' : asset.name);
    }
  };

  const isCustomAssetOwned = (asset: CustomAssetItem) => {
    const priceR = Math.max(0, Math.floor(asset.priceRobux || 0));
    const priceT = Math.max(0, Math.floor(asset.priceTix || 0));
    const activeName = currentUser ? currentUser.username : guestTag;
    const isCreator =
      Boolean(asset.creatorId && currentUser?.id && asset.creatorId === currentUser.id) ||
      asset.creator === activeName;
    return isCreator || ownedCustomAssetIds.includes(asset.id) || (priceR === 0 && priceT === 0);
  };

  useEffect(() => {
    if (initialTab) return;
    if (year <= 2012) {
      setActiveWebTab('home');
    } else {
      setActiveWebTab(prev => (prev === 'home' ? 'games' : prev));
    }
  }, [year, initialTab]);

  useEffect(() => {
    if (isPreCatalogEra && activeWebTab === 'catalog') {
      setActiveWebTab('games');
    }
  }, [isPreCatalogEra, activeWebTab]);

  const eraData = HISTORICAL_YEARS.find(y => y.year === year) || HISTORICAL_YEARS[2];

  // Classic games for that era
  const eraGames = [
    {
      title: 'Crossroads Brickbattle',
      creator: 'Telamon',
      mapId: 'crossroads',
      visits: '2,480,190',
      rating: '98%',
      year: 2007,
      desc: 'The original 2007 classic brickbattle arena. Grab your sword, rocket launcher, and superball!'
    },
    {
      title: 'Happy Home in Doloxia',
      creator: 'Builderman',
      mapId: 'happy_home',
      visits: '5,120,400',
      rating: '95%',
      year: 2006,
      desc: 'The peaceful neighborhood home. Perfect for testing your building trowel and tools.'
    },
    {
      title: 'Doomspire Brickbattle',
      creator: 'GFink',
      mapId: 'doomspire',
      visits: '8,410,200',
      rating: '99%',
      year: 2009,
      desc: 'Four towering colored fortresses. Knock out the bridge connectors and topple enemy towers!'
    },
    {
      title: 'Chaos Canyon',
      creator: 'Telamon',
      mapId: 'chaos_canyon',
      visits: '1,890,300',
      rating: '94%',
      year: 2008,
      desc: 'Rugged desert canyon with high arches, stone castles, and hidden caves.'
    },
    {
      title: 'DynaBlocks Physics Lab',
      creator: 'David & Erik',
      mapId: 'dynablocks_grid',
      visits: '12,500',
      rating: '91%',
      year: 2004,
      desc: 'The historic 2004 alpha test bed with inclined ramps, falling blocks, and spring physics.'
    },
    {
      title: 'Sword Fights on the Heights',
      creator: 'Telamon',
      mapId: 'sfoth',
      visits: '6,340,900',
      rating: '99%',
      year: 2008,
      desc: 'Floating sky-island dueling arena with elevated bridges, Ring of Fire, bounce pads, healing shrine, and sky void!'
    },
    {
      title: '100-Stage Mega Obby',
      creator: 'Dolox',
      mapId: 'obby_100',
      visits: '12,450,000',
      rating: '99%',
      year: 2010,
      desc: 'Complete 100-stage obstacle course across 10 themed zones with checkpoints 1-100, lava hurdles, bounce towers, and the Golden Trophy Shrine!'
    },
    {
      title: 'Classic Mega Obby & Touch Park',
      creator: 'Dolox',
      mapId: 'mega_obby',
      visits: '4,120,750',
      rating: '96%',
      year: 2010,
      desc: 'Interactive obstacle course with working Checkpoints, Bounce Pads, Speed Coils, Teleporters, Heal Pads, and Lava!'
    },
    {
      title: 'Classic 512x512 Baseplate',
      creator: 'Dolox',
      mapId: 'classic_baseplate',
      visits: '950,000',
      rating: '92%',
      year: 2005,
      desc: 'Empty green building canvas with circle studs for unlimited imagination.'
    }
  ];

  const handleBuyHat = (hat: ClassicHat) => {
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    onEquipHat(hat.id);
  };

  return (
    <div className="w-full min-h-[calc(100vh-60px)] bg-[#e8eef4] text-[#111111] font-sans pb-16">
      {/* Authentic Year Website Header (hidden when 2004-2012 homepage renders its own integrated era header) */}
      {!(isClassicHomeEra && activeWebTab === 'home') && (year === 2004 ? (
        // 2004 DynaBlocks Site Header
        <div className="bg-[#242933] border-b-2 border-emerald-500 text-white p-4 font-mono">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-2xl font-black text-emerald-400 tracking-wider">DynaBlocks Alpha</div>
              <div className="text-xs text-zinc-400">Interactive 3D Physics Simulation • David Baszucki & Erik Cassel</div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(['home', 'games', 'colors2000', 'forum', 'news'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setActiveWebTab(t)}
                  className={`px-3 py-1 rounded border uppercase transition ${
                    activeWebTab === t
                      ? 'bg-emerald-600 text-black font-bold border-emerald-400'
                      : 'bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-zinc-700'
                  }`}
                >
                  {t === 'colors2000' ? 'Avatar Colours 2000' : t}
                </button>
              ))}
              {onOpenAuth && (
                currentUser ? (
                  <button
                    onClick={() => onOpenAuth('login')}
                    className="px-3 py-1 rounded border border-emerald-400 bg-emerald-950/70 text-emerald-300 font-bold"
                  >
                    User: {currentUser.username}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => onOpenAuth('login')}
                      className="px-2.5 py-1 rounded border border-sky-400 bg-sky-900/60 text-sky-200 font-bold"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => onOpenAuth('signup')}
                      className="px-2.5 py-1 rounded border border-emerald-400 bg-emerald-600 text-black font-bold"
                    >
                      Sign Up
                    </button>
                  </>
                )
              )}
            </div>
          </div>
        </div>
      ) : year === 2008 ? (
        // 2008 Classic Royal Blue / Steel Blue ROBLOX Banner & Sub-Navbar
        <div className="bg-[#6e99c9] border-b-2 border-[#3b6391] text-white shadow">
          {/* Top Bar: Login / Account + Tix & Robux */}
          <div className="bg-[#4b75a7] border-b border-[#385d8a] px-4 py-1 text-[11px]">
            <div className="max-w-[960px] mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {currentUser ? (
                  <>
                    <span>
                      Hi{' '}
                      <button
                        onClick={() => onOpenAuth?.('login')}
                        className="font-bold text-amber-200 hover:underline"
                      >
                        {currentUser.username}
                      </button>
                      !
                    </span>
                    {currentUser.membership !== 'None' && (
                      <span className="bg-[#274b75] px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-amber-300 border border-amber-400/40">
                        {currentUser.membership}
                      </span>
                    )}
                    {onLogout && (
                      <button onClick={onLogout} className="text-blue-100 hover:underline">
                        | Logout
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-blue-100">
                      Not signed in
                    </span>
                    {onOpenAuth && (
                      <>
                        <button onClick={() => onOpenAuth('login')} className="hover:underline font-bold">
                          | Login
                        </button>
                        <button onClick={() => onOpenAuth('signup')} className="hover:underline font-bold text-amber-200">
                          | Sign Up
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 font-bold">
                <span className="text-blue-100 hidden sm:inline">14,820 Players Online</span>
                <span className="text-emerald-200 flex items-center gap-1">
                  <span className="px-1 bg-emerald-600 text-white rounded-xs text-[9px]">T</span>
                  {tixBalance} Tickets
                </span>
                <span className="text-amber-200 flex items-center gap-1">
                  <span className="px-1 bg-amber-600 text-white rounded-xs text-[9px]">R$</span>
                  {robuxBalance} ROBUX
                </span>
              </div>
            </div>
          </div>

          {/* 2008 Main Logo Banner */}
          <div
            className="px-4 py-3 border-b border-[#4a74a4]"
            style={{
              background: 'linear-gradient(180deg, #8bb4e3 0%, #6894c6 55%, #5581b5 100%)'
            }}
          >
            <div className="max-w-[960px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveWebTab('home')}
                className="flex items-center gap-3 text-left group"
              >
                <div className="flex items-center select-none">
                  <span
                    className="text-3xl sm:text-4xl font-black tracking-tighter text-[#e5231c] drop-shadow-[2px_2px_0px_#ffffff]"
                    style={{ WebkitTextStroke: '1.5px #ffffff', fontFamily: 'Trebuchet MS, Verdana, sans-serif' }}
                  >
                    D
                  </span>
                  <span
                    className="text-3xl sm:text-4xl font-black tracking-tighter text-[#e5231c] inline-block -rotate-6 mx-0.5 drop-shadow-[2px_2px_0px_#ffffff]"
                    style={{ WebkitTextStroke: '1.5px #ffffff', fontFamily: 'Trebuchet MS, Verdana, sans-serif' }}
                  >
                    O
                  </span>
                  <span
                    className="text-3xl sm:text-4xl font-black tracking-tighter text-[#e5231c] drop-shadow-[2px_2px_0px_#ffffff]"
                    style={{ WebkitTextStroke: '1.5px #ffffff', fontFamily: 'Trebuchet MS, Verdana, sans-serif' }}
                  >
                    LOX
                  </span>
                </div>
                <div className="hidden sm:block border-l border-white/40 pl-3">
                  <div className="text-sm font-black text-white drop-shadow">You Make the Game!</div>
                  <div className="text-[11px] text-blue-50">Free Online Virtual World · 2008 Classic</div>
                </div>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLaunchMap('crossroads')}
                  className="px-3.5 py-1.5 rounded-xs bg-gradient-to-b from-[#6fd14f] to-[#3f9d26] hover:brightness-105 border border-[#2a6d18] text-white font-black text-xs shadow flex items-center gap-1.5"
                >
                  <Play size={12} fill="white" />
                  <span>Play Free!</span>
                </button>
              </div>
            </div>
          </div>

          {/* 2008 Horizontal Sub-Navigation Bar */}
          <div className="bg-[#6e99c9] px-4 py-1.5 text-xs border-t border-white/30">
            <div className="max-w-[960px] mx-auto flex flex-wrap items-center gap-0.5">
              {[
                { id: 'home', label: 'My DOLOX', icon: <Home size={13} /> },
                { id: 'games', label: 'Games', icon: <Play size={13} /> },
                { id: 'catalog', label: 'Catalog', icon: <ShoppingBag size={13} /> },
                { id: 'colors2000', label: 'Colours 2000', icon: <Palette size={13} /> },
                { id: 'forum', label: 'Forum', icon: <MessageSquare size={13} /> },
                { id: 'news', label: 'News', icon: <History size={13} /> }
              ].map((tab, idx) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveWebTab(tab.id as typeof activeWebTab)}
                  className={`px-3 py-1 font-bold flex items-center gap-1.5 transition ${
                    idx > 0 ? 'border-l border-white/30' : ''
                  } ${
                    activeWebTab === tab.id
                      ? 'bg-white text-[#2f5885] rounded-xs shadow-xs'
                      : 'text-white hover:bg-[#5681b3] rounded-xs'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : year <= 2012 ? (
        // 2006-2012 Classic Bright / Royal Blue Roblox Header
        <div className="bg-[#005fb8] border-b-4 border-[#003b73] text-white shadow-md">
          {/* Top user bar with Tix & Robux */}
          <div className="bg-[#004b93] border-b border-[#003b73] px-4 py-1 text-xs">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                {currentUser ? (
                  <>
                    <span className="font-bold">
                      Logged in as:{' '}
                      <button
                        onClick={() => onOpenAuth?.('login')}
                        className="text-amber-300 hover:underline font-black"
                      >
                        {currentUser.username}
                      </button>
                    </span>
                    {currentUser.membership !== 'None' && (
                      <span className="bg-[#003262] px-2 py-0.5 rounded text-[11px] font-bold text-amber-400">
                        {currentUser.membership}
                      </span>
                    )}
                    {onLogout && (
                      <button
                        onClick={onLogout}
                        className="text-[11px] text-blue-200 hover:text-white underline"
                      >
                        Log Out
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className="font-bold text-blue-100">
                      {supportsGuest ? (
                        <>
                          Browsing as <span className="text-amber-300">{guestTag}</span>
                        </>
                      ) : (
                        'Not logged in'
                      )}
                    </span>
                    {onOpenAuth && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onOpenAuth('login')}
                          className="bg-[#003262] hover:bg-[#00264c] px-2 py-0.5 rounded text-[11px] font-bold text-white border border-blue-400/40"
                        >
                          Log In
                        </button>
                        <button
                          onClick={() => onOpenAuth('signup')}
                          className="bg-emerald-600 hover:bg-emerald-500 px-2 py-0.5 rounded text-[11px] font-bold text-white"
                        >
                          Sign Up
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="flex items-center gap-4 font-bold">
                {eraData.tixActive && (
                  <span className="flex items-center gap-1 text-emerald-300">
                    <span className="inline-block w-3.5 h-3.5 rounded-sm bg-emerald-500 text-black font-black text-[9px] text-center leading-3">T</span>
                    <span>{tixBalance} Tickets</span>
                  </span>
                )}
                <span className="flex items-center gap-1 text-amber-300">
                  <span className="inline-block w-3.5 h-3.5 rounded-sm bg-amber-500 text-black font-black text-[9px] text-center leading-3">R$</span>
                  <span>{robuxBalance} Robux</span>
                </span>
                {isFreeCurrencyEra2011To2014 && (
                  currentUser ? (
                    <button
                      type="button"
                      onClick={handleClaimFreeCurrency}
                      className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                    >
                      +Free Tix &amp; R$
                    </button>
                  ) : onOpenAuth ? (
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup')}
                      className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-black text-[11px] font-black"
                    >
                      Free Tix &amp; R$
                    </button>
                  ) : null
                )}
              </div>
            </div>
          </div>

          {/* Main Navigation Bar */}
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black tracking-tight text-white drop-shadow">DOLOX</span>
              <span className="text-xs bg-red-600 px-2 py-0.5 rounded font-bold uppercase">{year} Edition</span>
            </div>

            {/* Nav tabs (No Catalog in 2004-2006) */}
            <div className="flex flex-wrap items-center gap-1">
              {[
                { id: 'home', label: 'My DOLOX', icon: <Home size={14} /> },
                { id: 'games', label: 'Games', icon: <Play size={14} /> },
                ...(!isPreCatalogEra ? [{ id: 'catalog', label: 'Catalog', icon: <ShoppingBag size={14} /> }] : []),
                { id: 'colors2000', label: 'Avatar Colours 2000', icon: <Palette size={14} /> },
                { id: 'forum', label: 'Forum', icon: <MessageSquare size={14} /> },
                { id: 'news', label: 'Historical Lore', icon: <History size={14} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveWebTab(tab.id as typeof activeWebTab)}
                  className={`px-3 sm:px-4 py-1.5 rounded font-bold text-sm flex items-center gap-1.5 transition ${
                    activeWebTab === tab.id
                      ? 'bg-white text-[#005fb8] shadow'
                      : 'text-white hover:bg-[#004e96]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
              {supportsCustomUploads && onOpenAssetUpload && (
                <button
                  onClick={() => onOpenAssetUpload('shirt')}
                  className="px-3 py-1.5 rounded font-bold text-sm flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white shadow transition"
                >
                  <UploadCloud size={14} />
                  <span>Upload</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : year <= 2014 ? (
        // 2013-2014 Modern Flat Dark Topbar
        <div className="bg-[#1f2023] border-b border-[#2d2e33] text-white shadow-md">
          <div className="bg-[#141518] border-b border-[#26282d] px-4 py-1 text-[11px]">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {currentUser ? (
                  <>
                    <span className="font-bold text-zinc-200">
                      Signed in as{' '}
                      <button
                        onClick={() => onOpenAuth?.('login')}
                        className="text-sky-400 hover:underline font-black"
                      >
                        {currentUser.username}
                      </button>
                    </span>
                    <span className="text-[10px] font-bold text-amber-300">
                      {currentUser.gender === 'girl' ? 'Girl' : 'Boy'} · {currentUser.membership}
                    </span>
                    {onLogout && (
                      <button
                        onClick={onLogout}
                        className="text-zinc-400 hover:text-white underline"
                      >
                        Log Out
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-zinc-300 font-semibold">
                      Browsing as <span className="text-amber-300 font-bold">{guestTag}</span>
                    </span>
                    {onSelectGuestPreset && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onSelectGuestPreset('guest')}
                          className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 border border-sky-500/40 text-sky-300 font-bold text-[10px]"
                        >
                          Boy Guest
                        </button>
                        <button
                          onClick={() => onSelectGuestPreset('guest_wife')}
                          className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 border border-pink-500/40 text-pink-300 font-bold text-[10px]"
                        >
                          Girl Wife Guest
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 font-bold tabular-nums">
                {eraData.tixActive && <span className="text-emerald-400">{tixBalance} Tickets</span>}
                <span className="text-amber-400">{robuxBalance} Robux</span>
                {isFreeCurrencyEra2011To2014 && (
                  currentUser ? (
                    <button
                      type="button"
                      onClick={handleClaimFreeCurrency}
                      className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                    >
                      Claim +Free Tix &amp; R$
                    </button>
                  ) : onOpenAuth ? (
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup')}
                      className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-black text-[10px]"
                    >
                      Sign Up: Free Tix &amp; R$
                    </button>
                  ) : null
                )}
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="text-2xl font-black text-red-600 tracking-tighter">DOLOX</div>
              <div className="text-xs text-zinc-400 font-semibold">{year} Modern Portal</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['games', 'catalog', 'colors2000', 'forum', 'news'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setActiveWebTab(t)}
                  className={`px-3 py-1 text-xs font-bold rounded uppercase transition ${
                    activeWebTab === t ? 'bg-red-600 text-white' : 'text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {t === 'colors2000' ? 'Colours 2000' : t}
                </button>
              ))}
              {onCreateNewGame && (
                <button
                  onClick={onCreateNewGame}
                  className="px-3 py-1 text-xs font-bold rounded uppercase bg-emerald-600 hover:bg-emerald-500 text-white transition"
                >
                  Create Game
                </button>
              )}
              {supportsCustomUploads && onOpenAssetUpload && (
                <button
                  onClick={() => onOpenAssetUpload('shirt')}
                  className="px-3 py-1 text-xs font-bold rounded uppercase bg-sky-600 hover:bg-sky-500 text-white transition"
                >
                  Templates &amp; Upload
                </button>
              )}
              {onOpenAuth && (
                currentUser ? (
                  <button
                    onClick={() => onOpenAuth('login')}
                    className="px-3 py-1 text-xs font-bold rounded bg-emerald-700 hover:bg-emerald-600 text-white"
                  >
                    {currentUser.username} ({currentUser.robux} R$)
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenAuth('login')}
                      className="px-2.5 py-1 text-xs font-bold rounded bg-[#0070d6] hover:bg-[#005fb8] text-white"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => onOpenAuth('signup')}
                      className="px-2.5 py-1 text-xs font-bold rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      Sign Up
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      ) : (
        // 2015 Classic Blue Roblox Web Header (#0074bd)
        <div className="bg-[#0074bd] border-b border-[#005994] text-white shadow-md">
          <div className="bg-[#005b96] px-4 py-1 text-[11px] border-b border-[#004c7d]">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                {currentUser ? (
                  <>
                    <button
                      onClick={() => onOpenAuth?.('login')}
                      className="font-bold text-white hover:underline"
                    >
                      {currentUser.username}
                    </button>
                    <span className="text-sky-100">
                      {currentUser.gender === 'girl' ? 'Girl' : 'Boy'} · {currentUser.membership}
                    </span>
                    {onLogout && (
                      <button onClick={onLogout} className="text-sky-200 hover:text-white underline">
                        Log Out
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-sky-100 font-semibold">
                      Browsing as <strong className="text-white">{guestTag}</strong>
                    </span>
                    {onSelectGuestPreset && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onSelectGuestPreset('guest')}
                          className="px-2 py-0.5 rounded bg-[#004472] hover:bg-[#003457] text-white font-bold text-[10px]"
                        >
                          Boy Guest
                        </button>
                        <button
                          onClick={() => onSelectGuestPreset('guest_wife')}
                          className="px-2 py-0.5 rounded bg-pink-600 hover:bg-pink-500 text-white font-bold text-[10px]"
                        >
                          Girl Wife Guest
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="flex items-center gap-4 font-bold tabular-nums">
                <span className="text-emerald-200">{tixBalance} Tix</span>
                <span className="text-amber-200">{robuxBalance} Robux</span>
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-white text-[#0074bd] font-black text-base flex items-center justify-center shadow-xs">
                D
              </span>
              <span className="text-2xl font-black tracking-tight text-white">DOLOX</span>
              <span className="text-xs text-sky-100 font-semibold">2015 Edition</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['games', 'catalog', 'colors2000', 'forum', 'news'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setActiveWebTab(t)}
                  className={`px-3 py-1 text-xs font-bold rounded transition whitespace-nowrap ${
                    activeWebTab === t
                      ? 'bg-white text-[#0074bd] shadow-xs'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {t === 'colors2000' ? 'Colours 2000' : t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
              {onCreateNewGame && (
                <button
                  onClick={onCreateNewGame}
                  className="px-3 py-1 text-xs font-bold rounded bg-[#02b757] hover:bg-[#029e4b] text-white transition whitespace-nowrap"
                >
                  Create Game
                </button>
              )}
              {supportsCustomUploads && onOpenAssetUpload && (
                <button
                  onClick={() => onOpenAssetUpload('shirt')}
                  className="px-3 py-1 text-xs font-bold rounded bg-[#004472] hover:bg-[#003457] text-white transition whitespace-nowrap"
                >
                  Templates &amp; Upload
                </button>
              )}
              {onOpenAuth && (
                currentUser ? (
                  <button
                    onClick={() => onOpenAuth('login')}
                    className="px-3 py-1 text-xs font-bold rounded bg-[#02b757] hover:bg-[#029e4b] text-white"
                  >
                    {currentUser.username}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenAuth('login')}
                      className="px-3 py-1 text-xs font-bold rounded bg-[#00558b] hover:bg-[#004472] text-white"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => onOpenAuth('signup')}
                      className="px-3 py-1 text-xs font-bold rounded bg-[#02b757] hover:bg-[#029e4b] text-white"
                    >
                      Sign Up
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Main Content Area */}
      <div className={isClassicHomeEra && activeWebTab === 'home' ? 'max-w-[980px] mx-auto px-2 sm:px-4 pt-3' : 'max-w-6xl mx-auto px-4 mt-6'}>
        {/* Banner about the Era (hidden on authentic 2004-2012 Homepages so each era GUI fills cleanly) */}
        {!(isClassicHomeEra && activeWebTab === 'home') && (
          <div className="bg-white border border-[#b8c6d4] rounded-lg p-4 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#005fb8] uppercase tracking-wide">
                Historical Timeline Highlight: Year {year}
              </div>
              <h1 className="text-2xl font-extrabold text-[#111]">{eraData.title}</h1>
              <p className="text-sm text-zinc-600 mt-1 italic">{eraData.quote}</p>
            </div>
            <div className="bg-[#f0f4f8] border border-[#d2dce6] p-3 rounded-md text-xs space-y-1">
              <div><span className="font-bold text-zinc-700">Tix Economy:</span> {eraData.tixActive ? 'Active (10 Tix/day)' : 'Inactive'}</div>
              <div><span className="font-bold text-zinc-700">Robux Rate:</span> {eraData.robuxRate}</div>
              <div><span className="font-bold text-zinc-700">Codename:</span> {eraData.codename}</div>
            </div>
          </div>
        )}

        {/* 2015 Profile Banner on Homepage (PC & Mobile image upload) */}
        {year === 2015 && (activeWebTab === 'home' || activeWebTab === 'games') && (
          <ProfileBanner2015
            currentUser={currentUser}
            guestTag={guestTag}
            avatarColors={avatarColors}
            robuxBalance={robuxBalance}
            tixBalance={tixBalance}
            onAuthSuccess={onAuthSuccess}
            onOpenWardrobe={onOpenWardrobe}
            onOpenAuth={onOpenAuth}
          />
        )}

        {/* Join Discord Community Banner on Homepage (all years 2004-2015) */}
        {(activeWebTab === 'home' || (!isClassicHomeEra && activeWebTab === 'games')) && (
          <div className="mb-3 rounded-lg border border-[#4752c4] bg-[#5865f2] px-3.5 py-2.5 text-white shadow-sm flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-md bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                  <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black leading-tight">
                  Join Our Discord Server
                </div>
                <div className="text-[11px] text-indigo-100 truncate">
                  Chat with players, share places &amp; get updates · discord.gg/N2caQX696
                </div>
              </div>
            </div>
            <a
              href="https://discord.gg/N2caQX696"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-md bg-white hover:bg-indigo-50 text-[#4752c4] font-black text-xs shadow-sm transition shrink-0"
            >
              Join Discord
            </a>
          </div>
        )}

        {/* Mobile App (2012-2015 only) & Windows PC Launcher Downloads */}
        {(activeWebTab === 'home' || (!isClassicHomeEra && activeWebTab === 'games')) && (
          <div className="mb-3 rounded-lg border border-[#c4d2e0] bg-white px-3.5 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-md bg-[#e8f2fc] border border-[#b9d6f2] text-[#0074bd] flex items-center justify-center shrink-0">
                <Download size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-zinc-900 leading-tight">
                  {year >= 2012 ? 'Get DOLOX on Mobile & PC' : 'Get DOLOX on PC (Windows)'}
                </div>
                <div className="text-[11px] text-zinc-500 truncate">
                  {year >= 2012
                    ? 'Install the 2012–2015 Mobile App (Android / iOS) or Windows PC Launcher'
                    : `Mobile is not supported in ${year} (2004–2011 are PC only — Mobile launched in 2012)`}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {year >= 2012 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setDownloadModalTab('mobile')}
                    className="px-3 py-1.5 rounded-md bg-[#00a2ff] hover:bg-[#008ae0] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Smartphone size={13} />
                    <span>Install Mobile App</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDownloadModalTab('mobile')}
                    className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Download size={13} />
                    <span>APK from URL</span>
                  </button>
                </>
              ) : (
                <span className="px-2.5 py-1.5 rounded-md bg-zinc-100 border border-zinc-300 text-zinc-500 font-bold text-[11px] flex items-center gap-1">
                  <Smartphone size={12} className="opacity-60" />
                  <span>No Mobile (2004–2011)</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => setDownloadModalTab('pc')}
                className="px-3 py-1.5 rounded-md bg-[#1f2937] hover:bg-[#111827] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition cursor-pointer"
              >
                <Monitor size={13} />
                <span>PC Launcher (Windows)</span>
              </button>
              <button
                type="button"
                onClick={() => setDownloadModalTab('studio')}
                className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition cursor-pointer"
              >
                <Wrench size={13} />
                <span>Studio PC Launcher</span>
              </button>
            </div>
          </div>
        )}

        {/* Player-Created Invite Keys on 2007-2015 Homepage */}
        {year >= 2007 && year <= 2015 && (activeWebTab === 'home' || (!isClassicHomeEra && activeWebTab === 'games')) && (
          <div className="mb-3">
            <InviteKeysPanel
              username={currentUser?.username || guestTag || 'Guest'}
              creatorId={currentUser?.id}
              variant="light"
              collapsible
              defaultExpanded={false}
            />
          </div>
        )}

        {/* Public Player & Friend Profiles Search on 2006-2015 Homepage */}
        {year >= 2006 && year <= 2015 && (activeWebTab === 'home' || (!isClassicHomeEra && activeWebTab === 'games')) && (
          <PlayerDirectory2015
            year={year}
            currentUsername={currentUser?.username || guestTag || 'Guest'}
          />
        )}

        {/* Classic 2008-2015 Bottom-Right Homepage Friend Chat Dock */}
        {year >= 2008 && year <= 2015 && (activeWebTab === 'home' || (!isClassicHomeEra && activeWebTab === 'games')) && (
          <HomepageFriendChat
            year={year}
            currentUsername={currentUser?.username || guestTag || 'Guest'}
          />
        )}

        {/* Authentic 2004-2012 Era Homepage Web GUIs */}
        {isClassicHomeEra && activeWebTab === 'home' && (
          <RetroHomepage2004To2012
            year={year}
            currentUser={currentUser}
            guestTag={guestTag}
            avatarColors={avatarColors}
            tixBalance={tixBalance}
            robuxBalance={robuxBalance}
            eraGames={eraGames}
            publishedGames={publishedGames}
            equippedHatId={equippedHatId}
            customAssetsCount={customAssets.length}
            customAssets={customAssets}
            ownedCustomAssetIds={ownedCustomAssetIds}
            publishedToolboxModels={publishedToolboxModels}
            onNavigateTab={setActiveWebTab}
            onLaunchMap={onLaunchMap}
            onHostWithFriends={onHostWithFriends}
            onEditInStudio={onEditInStudio}
            onCreateNewGame={onCreateNewGame}
            onOpenAssetUpload={supportsCustomUploads ? onOpenAssetUpload : undefined}
            onOpenToolboxModelUpload={onOpenToolboxModelUpload}
            onEquipCustomAsset={handleEquipCustomAssetQuick}
            onUpdateCustomAssetPrice={onUpdateCustomAssetPrice}
            onInsertPublishedModelInStudio={onInsertToolboxModelInStudio}
            onOpenAuth={onOpenAuth}
            onAuthSuccess={onAuthSuccess}
            onSelectGuestPreset={onSelectGuestPreset}
            onLogout={onLogout}
            onOpenWardrobe={onOpenWardrobe}
            onBuyHat={handleBuyHat}
          />
        )}

        {/* 2010-2015 Classic Roblox Sign Up Portal Card (Boy / Girl, Finish, Boy Guest / Girl Wife Guest) */}
        {is2010To2015 && activeWebTab === 'games' && (!currentUser || portalFinishedUser) && (
          <div className="mb-6 bg-white border-2 border-[#0074bd] rounded-xl shadow-md overflow-hidden">
            <div
              className={`px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-2 ${
                year <= 2012
                  ? 'bg-gradient-to-r from-[#004488] to-[#0066cc]'
                  : 'bg-[#0074bd]'
              }`}
            >
              <div>
                <div className="font-black text-sm sm:text-base tracking-tight">
                  {portalFinishedUser
                    ? `DOLOX ${year} Sign Up Finished!`
                    : isFreeCurrencyEra2011To2014
                    ? `Sign up for FREE Tix & FREE Robux! (${year})`
                    : year >= 2013
                    ? `Sign up and start having fun! (${year})`
                    : `Create Your Free DOLOX ${year} Account`}
                </div>
                <div className="text-[11px] text-blue-100">
                  {portalFinishedUser
                    ? `Welcome ${portalFinishedUser.username} — ready to jump into 3D places!`
                    : isFreeCurrencyEra2011To2014
                    ? 'Sign up now to receive 5,000 Free Tix & 1,000 Free Robux, or play as Boy Guest / Girl Wife Guest.'
                    : 'Choose Boy or Girl, pick Builders Club, finish sign up, or play right away as Boy Guest or Girl Wife Guest.'}
                </div>
              </div>
              {onSelectGuestPreset && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPortalFinishedUser(null);
                      onSelectGuestPreset('guest');
                    }}
                    className="px-2.5 py-1 rounded bg-[#003262] hover:bg-[#002347] border border-sky-300/50 text-sky-100 text-xs font-bold"
                  >
                    Play Boy Guest
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPortalFinishedUser(null);
                      onSelectGuestPreset('guest_wife');
                    }}
                    className="px-2.5 py-1 rounded bg-pink-600 hover:bg-pink-500 border border-pink-200/50 text-white text-xs font-bold"
                  >
                    Play Girl Wife Guest
                  </button>
                </div>
              )}
            </div>

            {portalFinishedUser ? (
              <div className="p-4 flex flex-wrap items-center justify-between gap-4 bg-emerald-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Check size={20} />
                  </div>
                  <div>
                    <div className="font-black text-sm text-zinc-900">
                      {portalFinishedUser.username} ({portalFinishedUser.gender === 'girl' ? 'Girl' : 'Boy'})
                    </div>
                    <div className="text-xs text-zinc-600">
                      {portalFinishedUser.membership} • {portalFinishedUser.robux} Robux • {portalFinishedUser.tix} Tix
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPortalFinishedUser(null);
                      onLaunchMap('obby_100');
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow"
                  >
                    <Play size={14} fill="currentColor" />
                    <span>Finish & Play in 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortalFinishedUser(null)}
                    className="px-3 py-2 rounded-lg bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold text-xs"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePortalSignupSubmit} className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#f8fafc]">
                {/* Left Column: Gender + Starter Look + Builders Club */}
                <div className="lg:col-span-5 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Gender (Boy / Girl)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPortalGender('boy');
                          setPortalLook(prev => (prev === 'girl_wife_guest' ? 'boy_guest' : 'boy'));
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-black transition ${
                          portalGender === 'boy'
                            ? 'bg-[#0074bd] border-[#00558a] text-white shadow'
                            : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        Boy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPortalGender('girl');
                          setPortalLook(prev => (prev === 'boy_guest' ? 'girl_wife_guest' : 'girl'));
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-black transition ${
                          portalGender === 'girl'
                            ? 'bg-pink-600 border-pink-700 text-white shadow'
                            : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        Girl
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Starter Character Style
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'boy', label: 'Boy', g: 'boy' },
                          { id: 'girl', label: 'Girl', g: 'girl' },
                          { id: 'boy_guest', label: 'Boy Guest', g: 'boy' },
                          { id: 'girl_wife_guest', label: 'Girl Wife Guest', g: 'girl' }
                        ] as const
                      ).map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setPortalLook(item.id);
                            setPortalGender(item.g);
                          }}
                          className={`py-1.5 px-2 rounded border text-[11px] font-bold transition ${
                            portalLook === item.id
                              ? item.g === 'girl'
                                ? 'bg-pink-100 border-pink-500 text-pink-800'
                                : 'bg-blue-100 border-[#0074bd] text-[#004c80]'
                              : 'bg-white border-zinc-300 text-zinc-600 hover:bg-zinc-100'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Builders Club ({year})
                    </label>
                    <select
                      value={portalMembership}
                      onChange={e => setPortalMembership(e.target.value as MembershipTier)}
                      className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-zinc-800"
                    >
                      <option value="None">Free Account</option>
                      <option value="Builders Club">Builders Club (Yellow Hardhat)</option>
                      <option value="Turbo BC">Turbo Builders Club (Orange Hardhat)</option>
                      <option value="Outrageous BC">Outrageous Builders Club (Black/Red Hardhat)</option>
                    </select>
                  </div>
                </div>

                {/* Right Column: Birthday, Username, Passwords, Finish Button */}
                <div className="lg:col-span-7 space-y-2.5">
                  {portalError && (
                    <div className="bg-red-100 border border-red-400 text-red-800 text-xs px-3 py-1.5 rounded">
                      {portalError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={20}
                        value={portalUsername}
                        onChange={e => setPortalUsername(e.target.value)}
                        placeholder={`DontUseRealName${year}`}
                        className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Birthday
                      </label>
                      <div className="grid grid-cols-3 gap-1">
                        <select
                          value={portalMonth}
                          onChange={e => setPortalMonth(e.target.value)}
                          className="bg-white border border-zinc-300 rounded px-1 py-1.5 text-[11px] text-zinc-900"
                        >
                          {[
                            'January', 'February', 'March', 'April', 'May', 'June',
                            'July', 'August', 'September', 'October', 'November', 'December'
                          ].map(m => (
                            <option key={m} value={m}>{m.slice(0, 3)}</option>
                          ))}
                        </select>
                        <select
                          value={portalDay}
                          onChange={e => setPortalDay(e.target.value)}
                          className="bg-white border border-zinc-300 rounded px-1 py-1.5 text-[11px] text-zinc-900"
                        >
                          {Array.from({ length: 31 }, (_, i) => String(i + 1)).map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                        <select
                          value={portalYear}
                          onChange={e => setPortalYear(e.target.value)}
                          className="bg-white border border-zinc-300 rounded px-1 py-1.5 text-[11px] text-zinc-900"
                        >
                          {Array.from({ length: 22 }, (_, i) => String(2009 - i)).map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={4}
                        value={portalPass}
                        onChange={e => setPortalPass(e.target.value)}
                        placeholder="Min 4 chars"
                        className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={4}
                        value={portalConfirm}
                        onChange={e => setPortalConfirm(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900"
                      />
                    </div>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={portalSubmitting}
                      className="flex-1 min-w-[180px] py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow transition"
                    >
                      <ShieldCheck size={16} />
                      <span>
                        {portalSubmitting
                          ? 'Signing Up...'
                          : isFreeCurrencyEra2011To2014
                          ? 'Sign Up (5,000 Free Tix + 1,000 R$)'
                          : 'Finish DOLOX Sign Up'}
                      </span>
                    </button>
                    {onOpenAuth && (
                      <button
                        type="button"
                        onClick={() => onOpenAuth('login')}
                        className="px-3 py-2 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-300 text-xs font-bold text-zinc-700"
                      >
                        Log In
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Tab 1: Games */}
        {activeWebTab === 'games' && (
          <div className="space-y-8">
            {/* Make & Publish Game Creator Banner */}
            <div className="bg-white border border-[#b8c6d4] rounded-lg p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-900">
                  Build &amp; Publish Your Own 3D Game
                </h2>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Open DOLOX Studio ({year}), build with bricks, lava, bounce pads, and classic Toolbox models, then publish it here so anyone can play or join multiplayer.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {supportsCustomUploads && onOpenAssetUpload && (
                  <button
                    type="button"
                    onClick={() => onOpenAssetUpload('shirt')}
                    className="px-3.5 py-2 rounded-lg bg-[#005fb8] hover:bg-[#004b93] text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow transition active:scale-95"
                  >
                    <UploadCloud size={15} />
                    <span>Upload Shirt / Hat / Mesh &amp; Templates (PC)</span>
                  </button>
                )}
                {onCreateNewGame && (
                  <button
                    type="button"
                    onClick={onCreateNewGame}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black flex items-center gap-2 shadow transition active:scale-95"
                  >
                    <PlusSquare size={16} />
                    <span>Make &amp; Publish a Game (Open Studio)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Player-Published Games Section */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900">
                    Player-Published Games ({publishedGames.length})
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Custom places built and published inside DOLOX Studio
                  </p>
                </div>

                {publishedGames.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {(['All', 'Obby', 'Brickbattle', 'Town & City', 'Sandbox', 'Adventure', 'Physics Lab'] as const).map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setPublishedGenreFilter(g)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold border transition ${
                          publishedGenreFilter === g
                            ? 'bg-[#005fb8] border-[#005fb8] text-white'
                            : 'bg-white border-[#c4d2e0] text-zinc-700 hover:bg-zinc-50'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {publishedGames.length === 0 ? (
                <div className="bg-white border border-dashed border-[#b8c6d4] rounded-lg p-6 text-center space-y-2">
                  <div className="text-sm font-bold text-zinc-800">No player games published yet</div>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Click &quot;Make &amp; Publish a Game&quot; above to open DOLOX Studio, place bricks, and click &quot;Publish to DOLOX...&quot; to make your game playable right here!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {publishedGames
                    .filter(pg => publishedGenreFilter === 'All' || pg.genre === publishedGenreFilter)
                    .map(pg => {
                      const sampleBricks = pg.bricks.slice(0, 6);
                      return (
                        <div
                          key={pg.id}
                          className="bg-white border border-[#c4d2e0] rounded-lg overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                        >
                          <div>
                            {/* Uploaded 2012-2015 Picture Thumbnail OR Procedural Sky + Baseplate + Bricks Thumbnail */}
                            <div
                              onClick={() => onLaunchMap(pg.id)}
                              className="h-32 relative overflow-hidden cursor-pointer border-b border-[#d9e2ec] flex items-end justify-center gap-1.5 px-4 pb-3"
                              style={{
                                background: `linear-gradient(180deg, ${pg.skyColor} 0%, ${pg.fogColor} 65%, ${pg.baseplateColor} 65%, ${pg.baseplateColor} 100%)`
                              }}
                            >
                              {pg.thumbnailDataUrl ? (
                                <img
                                  src={pg.thumbnailDataUrl}
                                  alt={pg.title}
                                  className="absolute inset-0 w-full h-full object-cover"
                                />
                              ) : sampleBricks.length === 0 ? (
                                <div className="w-10 h-6 bg-[#a19f9d] border border-black/30" />
                              ) : (
                                sampleBricks.map((b, idx) => (
                                  <div
                                    key={b.id || idx}
                                    className="border border-black/35 shadow-xs"
                                    style={{
                                      backgroundColor: b.color,
                                      width: `${Math.max(12, Math.min(34, b.sizeX * 4))}px`,
                                      height: `${Math.max(10, Math.min(44, b.sizeY * 8))}px`
                                    }}
                                  />
                                ))
                              )}
                              {supportsGamePictureUpload && onUpdateGameThumbnail && (
                                <label
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute bottom-1.5 right-1.5 px-2 py-1 rounded bg-black/75 hover:bg-black/90 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer shadow"
                                  title="Upload Custom Game Picture (2012–2015)"
                                >
                                  <ImagePlus size={11} />
                                  <span>{pg.thumbnailDataUrl ? 'Change Pic' : 'Upload Pic'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      e.target.value = '';
                                      if (!file) return;
                                      try {
                                        const dataUrl = await processUploadedImageFile(file, 480, 270, false);
                                        await onUpdateGameThumbnail(pg.id, dataUrl);
                                      } catch {
                                        // Ignore corrupt image
                                      }
                                    }}
                                  />
                                </label>
                              )}
                            </div>

                            <div className="p-4">
                              <div className="text-xs text-zinc-500 mb-1">
                                By <span className="font-bold text-[#005fb8]">{pg.creator}</span> · {pg.genre} · {pg.year}
                              </div>
                              <h3 className="text-base font-bold text-zinc-900 truncate">{pg.title}</h3>
                              <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{pg.description}</p>
                            </div>
                          </div>

                          <div className="bg-[#f7fafc] border-t border-[#e2e8f0] p-3 flex items-center justify-between gap-2">
                            <div className="text-[11px] text-zinc-500 tabular-nums">
                              {pg.visits.toLocaleString()} visits · {pg.bricks.length} parts
                            </div>
                            <div className="flex items-center gap-1 flex-wrap justify-end">
                              {onCopyGameLink && (
                                <button
                                  type="button"
                                  onClick={() => onCopyGameLink(pg.id)}
                                  className="px-2 py-1.5 bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-300 rounded text-xs font-bold flex items-center gap-1 transition"
                                  title="Copy playable link so someone else can play this game"
                                >
                                  <Share2 size={12} />
                                  <span>Share</span>
                                </button>
                              )}
                              {onEditInStudio && (
                                <button
                                  type="button"
                                  onClick={() => onEditInStudio(pg.id)}
                                  className="px-2 py-1.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 rounded text-xs font-bold flex items-center gap-1 transition"
                                  title="Edit & Re-Publish in Studio"
                                >
                                  <Wrench size={12} />
                                  <span>Edit</span>
                                </button>
                              )}
                              {onHostWithFriends && (
                                <button
                                  type="button"
                                  onClick={() => onHostWithFriends(pg.id)}
                                  className="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold flex items-center gap-1 shadow transition"
                                  title="Host multiplayer server on this game"
                                >
                                  <Users size={12} />
                                  <span>Host</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onLaunchMap(pg.id)}
                                className="px-2.5 py-1.5 bg-[#0084ff] hover:bg-[#0070d6] text-white rounded text-xs font-bold flex items-center gap-1 shadow transition"
                              >
                                <Play size={12} fill="white" />
                                <span>Play</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Community Published Clothes, Hats & Toolbox Models Showcase (visible on Games tab too!) */}
            {!isPreCatalogEra && (customAssets.length > 0 || publishedToolboxModels.length > 0) && (
              <div className="bg-white border border-[#b8c6d4] rounded-lg p-4 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">
                      Community Published Clothes, Hats &amp; Toolbox Models ({customAssets.length + publishedToolboxModels.length})
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Wear player-made Shirts, T-Shirts, Pants, Hats &amp; Hair or insert published Toolbox Models into Studio
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogCategory('published');
                      setActiveWebTab('catalog');
                    }}
                    className="px-3 py-1.5 rounded bg-[#005fb8] hover:bg-[#004b93] text-white text-xs font-bold whitespace-nowrap"
                  >
                    Browse All Published »
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {customAssets.slice(0, 4).map(item => {
                    const wearing =
                      (item.category === 'shirt' && avatarColors?.shirtId === item.id) ||
                      (item.category === 'tshirt' && avatarColors?.tshirtId === item.id) ||
                      (item.category === 'pants' && avatarColors?.pantsId === item.id) ||
                      (item.category === 'mesh' && avatarColors?.customMeshId === item.id) ||
                      (item.category === 'gear' && avatarColors?.customGearId === item.id) ||
                      (item.category === 'face' && avatarColors?.customFaceId === item.id) ||
                      ((item.category === 'hat' || item.category === 'hair') && avatarColors?.equippedHatId === item.id);
                    return (
                      <div key={item.id} className="border border-[#c4d2e0] rounded p-2 flex flex-col justify-between gap-1.5 bg-[#f9fbfd]">
                        <div>
                          <div className="h-14 rounded bg-white border border-[#e2e8f0] flex items-center justify-center relative overflow-hidden mb-1">
                            {item.imageDataUrl ? (
                              <img src={item.imageDataUrl} alt={item.name} className="max-h-12 max-w-full object-contain" />
                            ) : (
                              <div className="w-8 h-8 rounded border border-black/20 flex items-center justify-center text-[9px] font-black text-white uppercase" style={{ backgroundColor: item.primaryColor }}>
                                {item.category}
                              </div>
                            )}
                            <span className="absolute top-0.5 left-0.5 bg-[#005fb8] text-white text-[8px] font-black px-1 rounded uppercase">
                              {item.category}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-zinc-900 truncate">{item.name}</div>
                          <div className="text-[10px] text-zinc-500 truncate">By {item.creator}</div>
                        </div>
                        <CustomAssetPriceActions
                          asset={item}
                          isEquipped={wearing}
                          isOwned={isCustomAssetOwned(item)}
                          compact
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                        />
                      </div>
                    );
                  })}
                  {publishedToolboxModels.slice(0, 2).map(model => (
                    <div key={model.id} className="border border-[#c4d2e0] rounded p-2 flex flex-col justify-between gap-1.5 bg-[#fffbf5]">
                      <div>
                        <div className="h-14 rounded bg-white border border-[#fed7aa] flex items-center justify-center relative overflow-hidden mb-1">
                          {model.thumbnailDataUrl ? (
                            <img src={model.thumbnailDataUrl} alt={model.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded border border-black/20 flex items-center justify-center text-[9px] font-black text-white" style={{ backgroundColor: model.previewColor }}>
                              3D
                            </div>
                          )}
                          <span className="absolute top-0.5 left-0.5 bg-amber-600 text-white text-[8px] font-black px-1 rounded uppercase">
                            MODEL
                          </span>
                        </div>
                        <div className="text-xs font-bold text-zinc-900 truncate">{model.name}</div>
                        <div className="text-[10px] text-zinc-500 truncate">By {model.creator} · {model.parts.length}p</div>
                      </div>
                      {onInsertToolboxModelInStudio && (
                        <button
                          type="button"
                          onClick={() => onInsertToolboxModelInStudio(model)}
                          className="w-full py-1 rounded text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          In Studio
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Classic Era Featured Games */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-zinc-900">Featured Classic Games of {year}</h2>
                <span className="text-xs text-zinc-500">Click &quot;Play in 3D&quot; to launch map in client</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {eraGames.map(game => (
                  <div
                    key={game.title}
                    className="bg-white border border-[#c4d2e0] rounded-lg overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                        <span>By <span className="font-bold text-[#005fb8]">{game.creator}</span></span>
                        <span className="text-[11px] font-semibold text-zinc-600">{game.year}</span>
                      </div>
                      <h3 className="text-base font-bold text-zinc-900">{game.title}</h3>
                      <p className="text-xs text-zinc-600 mt-2 line-clamp-2">{game.desc}</p>
                    </div>

                    <div className="bg-[#f7fafc] border-t border-[#e2e8f0] p-3 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-zinc-500">
                        <div>Visits: <span className="font-semibold text-zinc-700 tabular-nums">{game.visits}</span></div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {onEditInStudio && (
                          <button
                            onClick={() => onEditInStudio(game.mapId)}
                            className="px-2 py-1.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 rounded text-xs font-bold flex items-center gap-1 transition"
                            title="Open in DOLOX Studio"
                          >
                            <Wrench size={12} />
                            <span>Edit</span>
                          </button>
                        )}
                        {onHostWithFriends && (
                          <button
                            onClick={() => onHostWithFriends(game.mapId)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold flex items-center gap-1 shadow transition"
                            title="Host server & invite friends to play this map with you"
                          >
                            <Users size={12} />
                            <span>With Friends</span>
                          </button>
                        )}
                        <button
                          onClick={() => onLaunchMap(game.mapId)}
                          className="px-3 py-1.5 bg-[#0084ff] hover:bg-[#0070d6] text-white rounded text-xs font-bold flex items-center gap-1.5 shadow transition"
                        >
                          <Play size={13} fill="white" />
                          <span>Play in 3D</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Catalog (2007+ only) */}
        {activeWebTab === 'catalog' && !isPreCatalogEra && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">DOLOX Catalog ({year})</h2>
                <p className="text-xs text-zinc-500">
                  Equip Hats, Hair, Shirts, T-Shirts, Pants, 3D Meshes, Gear, Faces, BrickColors, and UGC directly onto your 3D character!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {supportsCustomUploads && onOpenAssetUpload && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenAssetUpload('gear')}
                      className="px-3 py-1.5 rounded bg-orange-600 hover:bg-orange-500 text-white text-xs font-black flex items-center gap-1.5 shadow transition"
                    >
                      <Sword size={14} />
                      <span>+ Upload Gear</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAssetUpload('face')}
                      className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 shadow transition"
                    >
                      <Smile size={14} />
                      <span>+ Upload Face</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAssetUpload('shirt')}
                      className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow transition"
                    >
                      <UploadCloud size={14} />
                      <span>Templates &amp; PC Upload</span>
                    </button>
                  </>
                )}
                <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded border border-emerald-200">
                  Buy w/ R$ or Tix, or set prices on custom items
                </div>
              </div>
            </div>

            {/* Catalog Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-white p-2 rounded-lg border border-[#c4d2e0] shadow-xs">
              {(
                [
                  { id: 'all', label: 'All Catalog' },
                  { id: 'published', label: `Published (${customAssets.length + publishedToolboxModels.length})` },
                  { id: 'models', label: `Models (${publishedToolboxModels.length + getCuratedToolboxModelsForYear(year).length})` },
                  { id: 'hair', label: `Hair (${hairItems.length + uploadedHairs.length})` },
                  { id: 'hats', label: `Hats (${hatItems.length + uploadedHats.length})` },
                  { id: 'shirts', label: `Shirts (${visibleShirts.length + uploadedShirts.length})` },
                  { id: 'tshirts', label: `T-Shirts (${visibleTShirts.length + uploadedTShirts.length})` },
                  { id: 'pants', label: `Pants (${CLASSIC_PANTS.length + uploadedPants.length})` },
                  { id: 'meshes', label: `Meshes (${uploadedMeshes.length})` },
                  { id: 'gears', label: `Gear (${uploadedGears.length})` },
                  { id: 'faces', label: `Faces (${CLASSIC_FACES.length + uploadedFaces.length})` },
                  { id: 'colors', label: `Colors (${RETRO_PALETTE.length})` },
                  { id: 'ugc', label: `UGC (${UGC_ITEMS.length})` },
                  { id: 'heads', label: `Heads (${CLASSIC_HEADS.length})` },
                  { id: 'rigs', label: 'Rigs (2)' }
                ] as { id: CatalogCategory; label: string }[]
              ).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCatalogCategory(cat.id)}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition whitespace-nowrap ${
                    catalogCategory === cat.id
                      ? cat.id === 'hair'
                        ? 'bg-pink-600 text-white shadow'
                        : cat.id === 'gears'
                        ? 'bg-orange-600 text-white shadow'
                        : cat.id === 'faces'
                        ? 'bg-amber-500 text-black shadow'
                        : cat.id === 'rigs'
                        ? 'bg-cyan-600 text-white shadow'
                        : cat.id === 'published' || cat.id === 'models'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-[#005fb8] text-white shadow'
                      : 'bg-[#f0f4f8] text-zinc-700 hover:bg-[#dfe8f2]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* 0a. Community Published Clothes, Hats, Meshes Showcase */}
            {(catalogCategory === 'published' || (catalogCategory === 'all' && customAssets.length > 0)) && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-zinc-900">
                      Player Published Shirts, T-Shirts, Pants, Hats, Hair, Gear, Faces &amp; Meshes ({customAssets.length})
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Published by players for everyone to see &amp; wear in 3D multiplayer
                    </p>
                  </div>
                  {supportsCustomUploads && onOpenAssetUpload && (
                    <button
                      type="button"
                      onClick={() => onOpenAssetUpload('shirt')}
                      className="text-xs font-bold text-[#005fb8] hover:underline whitespace-nowrap"
                    >
                      + Publish Clothing / Gear / Face / Hat
                    </button>
                  )}
                </div>
                {customAssets.length === 0 ? (
                  <div className="bg-white border border-dashed border-[#c4d2e0] rounded-lg p-5 text-center text-xs text-zinc-500">
                    No player clothes, hats, gear, faces, or meshes published yet. Click &quot;+ Publish Clothing / Gear / Face / Hat&quot; above to share one!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {customAssets.map(item => {
                      const isEquipped =
                        (item.category === 'shirt' && avatarColors?.shirtId === item.id) ||
                        (item.category === 'tshirt' && avatarColors?.tshirtId === item.id) ||
                        (item.category === 'pants' && avatarColors?.pantsId === item.id) ||
                        (item.category === 'mesh' && avatarColors?.customMeshId === item.id) ||
                        (item.category === 'gear' && avatarColors?.customGearId === item.id) ||
                        (item.category === 'face' && avatarColors?.customFaceId === item.id) ||
                        ((item.category === 'hat' || item.category === 'hair') && avatarColors?.equippedHatId === item.id);
                      const canDelete =
                        Boolean(onDeleteCustomAsset) &&
                        (!item.creatorId || item.creatorId === currentUser?.id || item.creator === guestTag);
                      return (
                        <div
                          key={item.id}
                          className={`bg-white border rounded-lg p-3.5 shadow-sm flex flex-col justify-between transition ${
                            isEquipped ? 'border-emerald-500 ring-2 ring-emerald-400/30' : 'border-[#c4d2e0]'
                          }`}
                        >
                          <div>
                            <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-2.5 overflow-hidden relative border border-[#dce6f2]">
                              {item.imageDataUrl ? (
                                <img src={item.imageDataUrl} alt={item.name} className="h-20 w-20 object-contain rounded" />
                              ) : (
                                <div
                                  className="w-12 h-12 rounded border border-black/25 flex items-center justify-center font-black text-white text-xs uppercase"
                                  style={{ backgroundColor: item.primaryColor }}
                                >
                                  {item.category}
                                </div>
                              )}
                              <span className="absolute top-1.5 left-1.5 bg-[#005fb8] text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                                {item.category}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-zinc-900 truncate">{item.name}</h4>
                            <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                              By {item.creator} · {item.year}
                            </div>
                          </div>
                          <CustomAssetPriceActions
                            asset={item}
                            isEquipped={isEquipped}
                            isOwned={isCustomAssetOwned(item)}
                            canDelete={canDelete}
                            onEquipOrBuy={handleEquipCustomAssetQuick}
                            onUpdatePrice={onUpdateCustomAssetPrice}
                            onDelete={onDeleteCustomAsset}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 0b. Published Toolbox Models Section */}
            {(catalogCategory === 'all' || catalogCategory === 'published' || catalogCategory === 'models') && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                      <Box size={16} className="text-amber-600" />
                      <span>Published Toolbox Models ({publishedToolboxModels.length})</span>
                    </h3>
                    <p className="text-xs text-zinc-500">
                      3D brick models built &amp; published from DOLOX Studio Toolbox for all builders to insert
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    {onOpenToolboxModelUpload && (
                      <button
                        type="button"
                        onClick={onOpenToolboxModelUpload}
                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold whitespace-nowrap"
                      >
                        + Publish Model from PC (.obj / .rbxmx / .json)
                      </button>
                    )}
                    {onEditInStudio && (
                      <button
                        type="button"
                        onClick={() => onEditInStudio('classic_baseplate')}
                        className="text-xs font-bold text-emerald-700 hover:underline whitespace-nowrap"
                      >
                        + Build in Studio
                      </button>
                    )}
                  </div>
                </div>
                {publishedToolboxModels.length === 0 ? (
                  <div className="bg-white border border-dashed border-[#c4d2e0] rounded-lg p-5 text-center text-xs text-zinc-500">
                    No Toolbox Models published yet. Click &quot;+ Publish Model from PC&quot; above or build bricks inside DOLOX Studio!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {publishedToolboxModels.map(model => {
                      const canDelete =
                        Boolean(onDeleteToolboxModel) &&
                        (!model.creatorId || model.creatorId === currentUser?.id || model.creator === guestTag);
                      return (
                        <div
                          key={model.id}
                          className="bg-white border border-[#c4d2e0] rounded-lg p-3.5 shadow-sm flex flex-col justify-between transition hover:border-amber-500"
                        >
                          <div>
                            <div className="w-full h-24 rounded-md bg-amber-50 flex items-center justify-center mb-2.5 overflow-hidden relative border border-amber-200/80">
                              {model.thumbnailDataUrl ? (
                                <img src={model.thumbnailDataUrl} alt={model.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="flex items-end gap-1">
                                  {model.parts.slice(0, 4).map((p, idx) => (
                                    <div
                                      key={idx}
                                      className="border border-black/30"
                                      style={{
                                        backgroundColor: p.color || model.previewColor,
                                        width: `${Math.max(10, Math.min(26, p.sizeX * 3.5))}px`,
                                        height: `${Math.max(10, Math.min(36, p.sizeY * 6))}px`
                                      }}
                                    />
                                  ))}
                                </div>
                              )}
                              <span className="absolute top-1.5 left-1.5 bg-amber-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                                {model.category} · {model.parts.length} parts
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-zinc-900 truncate">{model.name}</h4>
                            <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                              By {model.creator} · {model.year}
                            </div>
                            <p className="text-xs text-zinc-600 mt-1 line-clamp-2">{model.description}</p>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1">
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteToolboxModel?.(model.id)}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                                  title="Delete Published Toolbox Model"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  exportToolboxModelToPcFile(model.name, model.parts, {
                                    description: model.description,
                                    category: model.category,
                                    previewColor: model.previewColor
                                  })
                                }
                                className="p-1 text-[#005fb8] hover:bg-blue-50 rounded"
                                title="Download Model to PC (.dolox-model.json)"
                              >
                                <Download size={13} />
                              </button>
                            </div>
                            {onInsertToolboxModelInStudio && (
                              <button
                                type="button"
                                onClick={() => onInsertToolboxModelInStudio(model)}
                                className="ml-auto px-3 py-1 rounded text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white whitespace-nowrap"
                              >
                                Insert in Studio
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {catalogCategory === 'models' && (
                  <div className="mt-6">
                    <div className="mb-3">
                      <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                        <Box size={16} className="text-[#0070d6]" />
                        <span>Toolbox Model Items ({getCuratedToolboxModelsForYear(year).length})</span>
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Built-in classic Toolbox models{year >= 2007 && year <= 2015 ? ' including Car, Truck, Bus, Rocket & Plane Spawners (2007–2015)' : ''}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {getCuratedToolboxModelsForYear(year).map(item => {
                        const isSpawner = item.id.endsWith('_spawner');
                        const rangeLabel = item.minYear && item.maxYear ? `${item.minYear}–${item.maxYear}` : String(item.year);
                        return (
                          <div
                            key={item.id}
                            className="bg-white border border-[#c4d2e0] rounded-lg p-3.5 shadow-sm flex flex-col justify-between transition hover:border-[#0070d6]"
                          >
                            <div>
                              <div className="w-full h-24 rounded-md bg-slate-100 flex items-center justify-center mb-2.5 overflow-hidden relative border border-slate-200">
                                <div className="flex items-end gap-1">
                                  {item.parts.slice(0, 5).map((p, idx) => (
                                    <div
                                      key={idx}
                                      className="border border-black/30"
                                      style={{
                                        backgroundColor: p.color || item.previewColor,
                                        width: `${Math.max(10, Math.min(26, p.sizeX * 3.2))}px`,
                                        height: `${Math.max(8, Math.min(38, p.sizeY * 6.5))}px`
                                      }}
                                    />
                                  ))}
                                </div>
                                <span
                                  className={`absolute top-1.5 left-1.5 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                                    isSpawner ? 'bg-amber-600' : 'bg-[#0070d6]'
                                  }`}
                                >
                                  {isSpawner ? 'Spawner' : 'Model'} · {item.parts.length}p
                                </span>
                                <span className="absolute top-1.5 right-1.5 bg-black/70 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                                  {rangeLabel}
                                </span>
                              </div>
                              <h4 className="font-bold text-sm text-zinc-900 truncate">{item.name}</h4>
                              <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                                By {item.creator} · {rangeLabel}
                              </div>
                              <p className="text-xs text-zinc-600 mt-1 line-clamp-2">{item.description}</p>
                            </div>
                            <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-end gap-1.5">
                              {onInsertToolboxModelInStudio && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onInsertToolboxModelInStudio({
                                      id: item.id,
                                      name: item.name,
                                      creator: item.creator,
                                      year: item.year,
                                      category: 'models',
                                      previewColor: item.previewColor,
                                      description: item.description,
                                      parts: item.parts,
                                      createdAt: new Date().toISOString()
                                    })
                                  }
                                  className="px-3 py-1 rounded text-xs font-bold bg-[#0070d6] hover:bg-[#005fb8] text-white whitespace-nowrap"
                                >
                                  Insert in Studio
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 1. Hair Section */}
            {(catalogCategory === 'all' || catalogCategory === 'hair') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                    <Sparkles size={16} className="text-pink-600" />
                    <span>
                      {supportsGuest ? 'Hair & Guest Hairstyles' : 'Classic Hairstyles'} ({hairItems.length + uploadedHairs.length})
                    </span>
                  </h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('hair')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload Hair
                      </button>
                    )}
                    {equippedHatId && (hairItems.some(h => h.id === equippedHatId) || uploadedHairs.some(h => h.id === equippedHatId)) && avatarColors && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, equippedHatId: undefined }, 'Removed Hair')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Unequip Current Hair
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {hairItems.map(hair => {
                    const isEquipped = equippedHatId === hair.id;
                    const hairBadgeMap: Record<string, { bg: string; border: string; pill: string; tag: string; freeLabel: string }> = {
                      guest_wife_hair: { bg: '#351c17', border: '#ff4db8', pill: '#ff4db8', tag: 'WIFE', freeLabel: 'Free (Guest Wife)' },
                      girl_guest_hair: { bg: '#2d1b12', border: '#ff66cc', pill: '#ff66cc', tag: 'GIRL', freeLabel: 'Free (Girl Guest)' },
                      pal_hair: { bg: '#c99846', border: '#f5cd2f', pill: '#9a6d20', tag: 'PAL', freeLabel: 'Free' },
                      beautiful_hair: { bg: '#231712', border: '#785243', pill: '#573b30', tag: '2010', freeLabel: 'Free' },
                      red_shaggy: { bg: '#8f2518', border: '#e05743', pill: '#b33824', tag: 'SHAGGY', freeLabel: 'Free' },
                      golden_princess_hair: { bg: '#eab84e', border: '#fde68a', pill: '#b47b16', tag: 'BLONDE', freeLabel: 'Free' }
                    };
                    const visual = hairBadgeMap[hair.id] ?? {
                      bg: hair.color,
                      border: '#cbd5e1',
                      pill: '#475569',
                      tag: 'CLASSIC',
                      freeLabel: 'Free'
                    };
                    return (
                      <div
                        key={hair.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-pink-500 ring-2 ring-pink-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div
                            className="w-full h-24 rounded-md flex items-center justify-center mb-3 shadow-inner"
                            style={{ backgroundColor: `${hair.color}22` }}
                          >
                            <div
                              className="w-14 h-14 rounded-lg shadow-md border-2 flex flex-col items-center justify-center font-bold text-white text-xs"
                              style={{
                                backgroundColor: visual.bg,
                                borderColor: visual.border
                              }}
                            >
                              <span>HAIR</span>
                              <span
                                className="text-[9px] px-1 rounded mt-0.5"
                                style={{ backgroundColor: visual.pill }}
                              >
                                {visual.tag}
                              </span>
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{hair.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">Introduced: {hair.introducedYear}</div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{hair.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div className="text-xs font-bold">
                            {hair.priceTix > 0 ? (
                              <span className="text-emerald-600">{hair.priceTix} Tix</span>
                            ) : hair.priceRobux > 0 ? (
                              <span className="text-amber-600">{hair.priceRobux} R$</span>
                            ) : (
                              <span className="text-pink-600">{visual.freeLabel}</span>
                            )}
                          </div>

                          <button
                            onClick={() => {
                              if (isEquipped && avatarColors && onChangeAvatar) {
                                onChangeAvatar({ ...avatarColors, equippedHatId: undefined }, 'Removed Hair');
                              } else {
                                handleBuyHat(hair);
                              }
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-pink-600 hover:bg-pink-500 text-white shadow'
                            }`}
                          >
                            {isEquipped ? 'Equipped' : 'Equip Hair'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {uploadedHairs.map(item => {
                    const isEquipped = equippedHatId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-pink-500 ring-2 ring-pink-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-pink-50 flex items-center justify-center mb-3 overflow-hidden relative">
                            {item.imageDataUrl ? (
                              <img src={item.imageDataUrl} alt={item.name} className="h-20 w-20 object-contain rounded" />
                            ) : (
                              <div
                                className="w-14 h-14 rounded-lg shadow border-2 flex items-center justify-center font-black text-white text-xs"
                                style={{ backgroundColor: item.primaryColor, borderColor: item.accentColor }}
                              >
                                HAIR
                              </div>
                            )}
                            <span className="absolute top-1.5 left-1.5 bg-pink-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                              UPLOADED
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{item.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">By {item.creator} • {item.year}</div>
                        </div>
                        <CustomAssetPriceActions
                          asset={item}
                          isEquipped={isEquipped}
                          isOwned={isCustomAssetOwned(item)}
                          canDelete={Boolean(onDeleteCustomAsset)}
                          wearLabel="Equip Hair"
                          accentButtonClass="bg-pink-600 hover:bg-pink-500 text-white"
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                          onDelete={onDeleteCustomAsset}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Hats Section */}
            {(catalogCategory === 'all' || catalogCategory === 'hats') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900">Classic &amp; Uploaded Hats ({hatItems.length + uploadedHats.length})</h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('hat')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload Hat
                      </button>
                    )}
                    {equippedHatId && (hatItems.some(h => h.id === equippedHatId) || uploadedHats.some(h => h.id === equippedHatId)) && avatarColors && onChangeAvatar && (
                    <button
                      onClick={() => onChangeAvatar({ ...avatarColors, equippedHatId: undefined }, 'Removed Hat')}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Unequip Current Hat
                    </button>
                  )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {hatItems.map(hat => {
                    const isEquipped = equippedHatId === hat.id;
                    return (
                      <div
                        key={hat.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div
                            className="w-full h-24 rounded-md flex items-center justify-center mb-3 shadow-inner"
                            style={{ backgroundColor: `${hat.color}22` }}
                          >
                            <div
                              className="w-14 h-14 rounded-lg shadow-md border-2 border-white/50 flex items-center justify-center font-bold text-white text-xs"
                              style={{
                                backgroundColor:
                                  hat.id === 'tbc_hardhat'
                                    ? '#1c1f24'
                                    : hat.id === 'obc_hardhat'
                                    ? '#111419'
                                    : hat.color,
                                borderColor:
                                  hat.id === 'tbc_hardhat'
                                    ? '#ff6a00'
                                    : hat.id === 'obc_hardhat'
                                    ? '#dc2626'
                                    : undefined
                              }}
                            >
                              {hat.id === 'tbc_hardhat'
                                ? 'TBC'
                                : hat.id === 'obc_hardhat'
                                ? 'OBC'
                                : hat.id === 'girl_guest_hair' || hat.id === 'guest_wife_hair'
                                ? 'HAIR'
                                : 'HAT'}
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{hat.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">Introduced: {hat.introducedYear}</div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{hat.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div className="text-xs font-bold text-zinc-700">
                            {hat.priceTix > 0 ? (
                              <span className="text-emerald-600">{hat.priceTix} Tix</span>
                            ) : hat.priceRobux > 0 ? (
                              <span className="text-amber-600">{hat.priceRobux} R$</span>
                            ) : hat.id === 'guest_cap' || hat.id === 'guest_wife_cap' || hat.id === 'guest_wife_hair' || hat.id === 'girl_guest_cap' || hat.id === 'girl_guest_hair' ? (
                              <span className="text-pink-600">
                                {hat.id === 'girl_guest_cap' || hat.id === 'girl_guest_hair'
                                  ? 'Free (Girl Guest)'
                                  : hat.id === 'guest_wife_cap' || hat.id === 'guest_wife_hair'
                                  ? 'Free (Guest Wife)'
                                  : 'Free (Guest)'}
                              </span>
                            ) : hat.id === 'tbc_hardhat' ? (
                              <span className="text-orange-600">Free (TBC)</span>
                            ) : hat.id === 'obc_hardhat' ? (
                              <span className="text-red-600">Free (OBC)</span>
                            ) : (
                              <span className="text-blue-600">Free (BC)</span>
                            )}
                          </div>

                          <button
                            onClick={() => {
                              if (isEquipped && avatarColors && onChangeAvatar) {
                                onChangeAvatar({ ...avatarColors, equippedHatId: undefined }, 'Removed Hat');
                              } else {
                                handleBuyHat(hat);
                              }
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                            }`}
                          >
                            {isEquipped ? 'Equipped' : 'Equip Hat'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {uploadedHats.map(item => {
                    const isEquipped = equippedHatId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-amber-50 flex items-center justify-center mb-3 overflow-hidden relative">
                            {item.imageDataUrl ? (
                              <img src={item.imageDataUrl} alt={item.name} className="h-20 w-20 object-contain rounded" />
                            ) : (
                              <div
                                className="w-14 h-14 rounded-lg shadow border-2 flex items-center justify-center font-black text-white text-xs"
                                style={{ backgroundColor: item.primaryColor, borderColor: item.accentColor }}
                              >
                                HAT
                              </div>
                            )}
                            <span className="absolute top-1.5 left-1.5 bg-amber-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                              UPLOADED
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{item.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">By {item.creator} • {item.year}</div>
                        </div>
                        <CustomAssetPriceActions
                          asset={item}
                          isEquipped={isEquipped}
                          isOwned={isCustomAssetOwned(item)}
                          canDelete={Boolean(onDeleteCustomAsset)}
                          wearLabel="Equip Hat"
                          accentButtonClass="bg-emerald-600 hover:bg-emerald-500 text-white"
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                          onDelete={onDeleteCustomAsset}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Shirts Section */}
            {(catalogCategory === 'all' || catalogCategory === 'shirts') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                    <Shirt size={16} className="text-[#005fb8]" />
                    <span>Shirts ({visibleShirts.length + uploadedShirts.length})</span>
                  </h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('shirt')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload Shirt
                      </button>
                    )}
                    {avatarColors?.shirtId && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, shirtId: undefined }, 'Removed Shirt')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Remove Shirt
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleShirts.map(shirt => {
                    const isEquipped = avatarColors?.shirtId === shirt.id;
                    return (
                      <div
                        key={shirt.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-3 shadow-inner">
                            <div
                              className="w-16 h-14 rounded border-2 border-black/20 flex flex-col items-center justify-center relative overflow-hidden shadow"
                              style={{ backgroundColor: shirt.primaryColor }}
                            >
                              <div
                                className="w-2 h-full"
                                style={{ backgroundColor: shirt.accentColor }}
                              />
                              <span className="absolute bottom-1 right-1 text-[9px] font-black text-white/90 bg-black/40 px-1 rounded">
                                SHIRT
                              </span>
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{shirt.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            By {shirt.creator} • {shirt.introducedYear}
                          </div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{shirt.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div className="text-xs font-bold">
                            {shirt.priceTix > 0 ? (
                              <span className="text-emerald-600">{shirt.priceTix} Tix</span>
                            ) : shirt.priceRobux > 0 ? (
                              <span className="text-amber-600">{shirt.priceRobux} R$</span>
                            ) : (
                              <span className="text-pink-600">Free (Girl Guest)</span>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              if (!avatarColors || !onChangeAvatar) return;
                              if (isEquipped) {
                                onChangeAvatar({ ...avatarColors, shirtId: undefined }, 'Removed Shirt');
                              } else {
                                confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
                                onChangeAvatar({ ...avatarColors, shirtId: shirt.id }, shirt.name);
                              }
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-[#0070d6] hover:bg-[#005fb8] text-white shadow'
                            }`}
                          >
                            {isEquipped ? 'Wearing' : 'Wear Shirt'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {uploadedShirts.map(shirt => {
                    const isEquipped = avatarColors?.shirtId === shirt.id;
                    return (
                      <div
                        key={shirt.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-3 overflow-hidden relative">
                            {shirt.imageDataUrl ? (
                              <img src={shirt.imageDataUrl} alt={shirt.name} className="h-20 w-20 object-contain rounded" />
                            ) : (
                              <div
                                className="w-16 h-14 rounded border-2 border-black/20 flex items-center justify-center shadow"
                                style={{ backgroundColor: shirt.primaryColor }}
                              >
                                <div className="w-2 h-full" style={{ backgroundColor: shirt.accentColor }} />
                              </div>
                            )}
                            <span className="absolute top-1.5 left-1.5 bg-[#005fb8] text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                              UPLOADED
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{shirt.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">By {shirt.creator} • {shirt.year}</div>
                        </div>
                        <CustomAssetPriceActions
                          asset={shirt}
                          isEquipped={isEquipped}
                          isOwned={isCustomAssetOwned(shirt)}
                          canDelete={Boolean(onDeleteCustomAsset)}
                          wearLabel="Wear Shirt"
                          accentButtonClass="bg-[#0070d6] hover:bg-[#005fb8] text-white"
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                          onDelete={onDeleteCustomAsset}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. T-Shirts Section */}
            {(catalogCategory === 'all' || catalogCategory === 'tshirts') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900">T-Shirts &amp; Chest Decals ({visibleTShirts.length + uploadedTShirts.length})</h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('tshirt')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload T-Shirt
                      </button>
                    )}
                    {avatarColors?.tshirtId && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, tshirtId: undefined }, 'Removed T-Shirt')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Remove T-Shirt
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleTShirts.map(tee => {
                    const isEquipped = avatarColors?.tshirtId === tee.id;
                    return (
                      <div
                        key={tee.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-3 shadow-inner">
                            <div
                              className="w-14 h-14 rounded-lg border-2 border-white shadow-md flex items-center justify-center font-black text-white text-xs"
                              style={{ backgroundColor: tee.badgeColor }}
                            >
                              T-SHIRT
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{tee.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            By {tee.creator} • {tee.introducedYear}
                          </div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{tee.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div className="text-xs font-bold">
                            {tee.priceTix > 0 ? (
                              <span className="text-emerald-600">{tee.priceTix} Tix</span>
                            ) : tee.priceRobux > 0 ? (
                              <span className="text-amber-600">{tee.priceRobux} R$</span>
                            ) : (
                              <span className="text-blue-600">Free</span>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              if (!avatarColors || !onChangeAvatar) return;
                              if (isEquipped) {
                                onChangeAvatar({ ...avatarColors, tshirtId: undefined }, 'Removed T-Shirt');
                              } else {
                                confetti({ particleCount: 30, spread: 55, origin: { y: 0.7 } });
                                onChangeAvatar({ ...avatarColors, tshirtId: tee.id }, tee.name);
                              }
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                            }`}
                          >
                            {isEquipped ? 'Wearing' : 'Wear T-Shirt'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {uploadedTShirts.map(tee => {
                    const isEquipped = avatarColors?.tshirtId === tee.id;
                    return (
                      <div
                        key={tee.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-3 overflow-hidden relative">
                            {tee.imageDataUrl ? (
                              <img src={tee.imageDataUrl} alt={tee.name} className="h-20 w-20 object-contain rounded" />
                            ) : (
                              <div
                                className="w-14 h-14 rounded-lg border-2 border-white shadow flex items-center justify-center font-black text-white text-xs"
                                style={{ backgroundColor: tee.primaryColor }}
                              >
                                TEE
                              </div>
                            )}
                            <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                              UPLOADED
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{tee.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">By {tee.creator} • {tee.year}</div>
                        </div>
                        <CustomAssetPriceActions
                          asset={tee}
                          isEquipped={isEquipped}
                          isOwned={isCustomAssetOwned(tee)}
                          canDelete={Boolean(onDeleteCustomAsset)}
                          wearLabel="Wear T-Shirt"
                          accentButtonClass="bg-emerald-600 hover:bg-emerald-500 text-white"
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                          onDelete={onDeleteCustomAsset}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3b. Pants Section (2008-2015) */}
            {(catalogCategory === 'all' || catalogCategory === 'pants') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900">
                    Pants ({CLASSIC_PANTS.length + uploadedPants.length})
                  </h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('pants')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload Pants
                      </button>
                    )}
                    {avatarColors?.pantsId && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, pantsId: undefined }, 'Removed Pants')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Remove Pants
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {CLASSIC_PANTS.map(pants => {
                    const isEquipped = avatarColors?.pantsId === pants.id;
                    return (
                      <div
                        key={pants.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-3 shadow-inner">
                            <div className="flex gap-1">
                              <div
                                className="w-6 h-14 rounded border border-black/25"
                                style={{ backgroundColor: pants.primaryColor, borderTopColor: pants.accentColor, borderTopWidth: 4 }}
                              />
                              <div
                                className="w-6 h-14 rounded border border-black/25"
                                style={{ backgroundColor: pants.primaryColor, borderTopColor: pants.accentColor, borderTopWidth: 4 }}
                              />
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{pants.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            By {pants.creator} • {pants.introducedYear}
                          </div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{pants.description}</p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-600">
                            {pants.priceTix > 0 ? `${pants.priceTix} Tix` : 'Free'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (!avatarColors || !onChangeAvatar) return;
                              onChangeAvatar(
                                { ...avatarColors, pantsId: isEquipped ? undefined : pants.id },
                                isEquipped ? 'Removed Pants' : pants.name
                              );
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold ${
                              isEquipped ? 'bg-zinc-800 text-white' : 'bg-[#0070d6] hover:bg-[#005fb8] text-white'
                            }`}
                          >
                            {isEquipped ? 'Wearing' : 'Wear Pants'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {uploadedPants.map(pants => {
                    const isEquipped = avatarColors?.pantsId === pants.id;
                    return (
                      <div
                        key={pants.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-[#f0f4f8] flex items-center justify-center mb-3 overflow-hidden relative">
                            {pants.imageDataUrl ? (
                              <img src={pants.imageDataUrl} alt={pants.name} className="h-20 w-20 object-contain rounded" />
                            ) : (
                              <div className="flex gap-1">
                                <div className="w-6 h-14 rounded border border-black/25" style={{ backgroundColor: pants.primaryColor }} />
                                <div className="w-6 h-14 rounded border border-black/25" style={{ backgroundColor: pants.primaryColor }} />
                              </div>
                            )}
                            <span className="absolute top-1.5 left-1.5 bg-[#005fb8] text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                              UPLOADED
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{pants.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">By {pants.creator} • {pants.year}</div>
                        </div>
                        <CustomAssetPriceActions
                          asset={pants}
                          isEquipped={isEquipped}
                          isOwned={isCustomAssetOwned(pants)}
                          canDelete={Boolean(onDeleteCustomAsset)}
                          wearLabel="Wear Pants"
                          accentButtonClass="bg-[#0070d6] hover:bg-[#005fb8] text-white"
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                          onDelete={onDeleteCustomAsset}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3c. Uploaded 3D Meshes Section (2008-2015) */}
            {(catalogCategory === 'all' || catalogCategory === 'meshes') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                    <Box size={16} className="text-indigo-600" />
                    <span>Uploaded 3D Meshes ({uploadedMeshes.length})</span>
                  </h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('mesh')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload .obj / 3D Mesh
                      </button>
                    )}
                    {avatarColors?.customMeshId && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, customMeshId: undefined }, 'Removed 3D Mesh')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Unequip Mesh
                      </button>
                    )}
                  </div>
                </div>
                {uploadedMeshes.length === 0 ? (
                  <div className="bg-white border border-dashed border-[#c4d2e0] rounded-lg p-4 text-center text-xs text-zinc-500">
                    No 3D Meshes uploaded yet. {supportsCustomUploads ? 'Click "+ Upload .obj / 3D Mesh" to upload a Wavefront .obj file or custom 3D accessory!' : 'Custom mesh uploads unlock in 2008–2015.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {uploadedMeshes.map(mesh => {
                      const isEquipped = avatarColors?.customMeshId === mesh.id;
                      return (
                        <div
                          key={mesh.id}
                          className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                            isEquipped ? 'border-indigo-500 ring-2 ring-indigo-400/30' : 'border-[#c4d2e0]'
                          }`}
                        >
                          <div>
                            <div className="w-full h-24 rounded-md bg-indigo-50 flex items-center justify-center mb-3 relative">
                              {mesh.imageDataUrl ? (
                                <img src={mesh.imageDataUrl} alt={mesh.name} className="h-20 w-20 object-contain rounded" />
                              ) : (
                                <div
                                  className="w-14 h-14 rounded-xl border-2 shadow flex items-center justify-center font-black text-white text-xs"
                                  style={{ backgroundColor: mesh.primaryColor, borderColor: mesh.accentColor }}
                                >
                                  {mesh.meshObjText ? '.OBJ' : '3D'}
                                </div>
                              )}
                              <span className="absolute top-1.5 left-1.5 bg-indigo-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                                {mesh.meshSlot || 'Head'} · {mesh.meshPreset || 'OBJ'}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-zinc-900 truncate">{mesh.name}</h4>
                            <div className="text-[11px] text-zinc-500 mt-0.5">By {mesh.creator} • {mesh.year}</div>
                          </div>
                          <CustomAssetPriceActions
                            asset={mesh}
                            isEquipped={isEquipped}
                            isOwned={isCustomAssetOwned(mesh)}
                            canDelete={Boolean(onDeleteCustomAsset)}
                            wearLabel="Equip Mesh"
                            accentButtonClass="bg-indigo-600 hover:bg-indigo-500 text-white"
                            onEquipOrBuy={handleEquipCustomAssetQuick}
                            onUpdatePrice={onUpdateCustomAssetPrice}
                            onDelete={onDeleteCustomAsset}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3d. Uploaded Gear Section (2008-2015) */}
            {(catalogCategory === 'all' || catalogCategory === 'gears') && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                    <Sword size={16} className="text-orange-600" />
                    <span>Uploaded Gear ({uploadedGears.length})</span>
                  </h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('gear')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload Gear
                      </button>
                    )}
                    {avatarColors?.customGearId && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, customGearId: undefined }, 'Removed Gear')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Unequip Gear
                      </button>
                    )}
                  </div>
                </div>
                {uploadedGears.length === 0 ? (
                  <div className="bg-white border border-dashed border-[#c4d2e0] rounded-lg p-4 text-center text-xs text-zinc-500">
                    No Gear uploaded yet. {supportsCustomUploads ? 'Click "+ Upload Gear" to upload a custom sword, blaster, wand, shield, potion, or boombox!' : 'Custom gear uploads unlock in 2008–2015.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {uploadedGears.map(gear => {
                      const isEquipped = avatarColors?.customGearId === gear.id;
                      const canDelete =
                        Boolean(onDeleteCustomAsset) &&
                        (!gear.creatorId || gear.creatorId === currentUser?.id || gear.creator === guestTag);
                      return (
                        <div
                          key={gear.id}
                          className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                            isEquipped ? 'border-orange-500 ring-2 ring-orange-400/30' : 'border-[#c4d2e0]'
                          }`}
                        >
                          <div>
                            <div className="w-full h-24 rounded-md bg-orange-50 flex items-center justify-center mb-3 relative">
                              {gear.imageDataUrl ? (
                                <img src={gear.imageDataUrl} alt={gear.name} className="h-20 w-20 object-contain rounded" />
                              ) : (
                                <div
                                  className="w-14 h-14 rounded-xl border-2 shadow flex items-center justify-center font-black text-white text-[10px] uppercase"
                                  style={{ backgroundColor: gear.primaryColor, borderColor: gear.accentColor }}
                                >
                                  {gear.gearStyle || 'GEAR'}
                                </div>
                              )}
                              <span className="absolute top-1.5 left-1.5 bg-orange-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                                {gear.gearStyle || 'sword'}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-zinc-900 truncate">{gear.name}</h4>
                            <div className="text-[11px] text-zinc-500 mt-0.5">By {gear.creator} • {gear.year}</div>
                          </div>
                          <CustomAssetPriceActions
                            asset={gear}
                            isEquipped={isEquipped}
                            isOwned={isCustomAssetOwned(gear)}
                            canDelete={canDelete}
                            wearLabel="Equip Gear"
                            accentButtonClass="bg-orange-600 hover:bg-orange-500 text-white"
                            onEquipOrBuy={handleEquipCustomAssetQuick}
                            onUpdatePrice={onUpdateCustomAssetPrice}
                            onDelete={onDeleteCustomAsset}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 4. Faces Section */}
            {(catalogCategory === 'all' || catalogCategory === 'faces') && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                    <Smile size={16} className="text-amber-600" />
                    <span>Faces ({CLASSIC_FACES.length + uploadedFaces.length})</span>
                  </h3>
                  <div className="flex items-center gap-3">
                    {supportsCustomUploads && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('face')}
                        className="text-xs font-bold text-[#005fb8] hover:underline"
                      >
                        + Upload Face
                      </button>
                    )}
                    {avatarColors?.customFaceId && onChangeAvatar && (
                      <button
                        onClick={() => onChangeAvatar({ ...avatarColors, customFaceId: undefined }, 'Default Face')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Reset Custom Face
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CLASSIC_FACES.map(face => {
                    const isEquipped = !avatarColors?.customFaceId && avatarColors?.faceType === face.id;
                    const faceGlyph: Record<FaceType, string> = {
                      defaultSmile: ':)',
                      classicOof: 'X O',
                      cool: 'B)',
                      epicFace: ':D',
                      chill: ';)',
                      sillyTongue: ':P',
                      stare: 'o_o',
                      vintageDyna: '[_]'
                    };
                    return (
                      <div
                        key={face.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-amber-50 flex items-center justify-center mb-3 shadow-inner">
                            <div className="w-14 h-14 rounded-full bg-[#f5cd2f] border-2 border-yellow-600/40 flex items-center justify-center font-black text-base text-zinc-900 shadow">
                              {faceGlyph[face.id]}
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{face.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">Introduced: {face.introducedYear}</div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{face.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div className="text-xs font-bold">
                            {face.priceTix > 0 ? (
                              <span className="text-emerald-600">{face.priceTix} Tix</span>
                            ) : (
                              <span className="text-blue-600">Free</span>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              if (!avatarColors || !onChangeAvatar) return;
                              confetti({ particleCount: 25, spread: 50, origin: { y: 0.7 } });
                              onChangeAvatar({ ...avatarColors, faceType: face.id, customFaceId: undefined }, face.name);
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                            }`}
                          >
                            {isEquipped ? 'Equipped' : 'Equip Face'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {uploadedFaces.map(face => {
                    const isEquipped = avatarColors?.customFaceId === face.id;
                    const canDelete =
                      Boolean(onDeleteCustomAsset) &&
                      (!face.creatorId || face.creatorId === currentUser?.id || face.creator === guestTag);
                    return (
                      <div
                        key={face.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-amber-50 flex items-center justify-center mb-3 shadow-inner relative">
                            <div className="w-16 h-16 rounded-full bg-[#f5cd2f] border-2 border-yellow-600/40 flex items-center justify-center overflow-hidden shadow">
                              {face.imageDataUrl ? (
                                <img src={face.imageDataUrl} alt={face.name} className="w-12 h-12 object-contain" />
                              ) : (
                                <span className="font-black text-xs text-zinc-900">: )</span>
                              )}
                            </div>
                            <span className="absolute top-1.5 left-1.5 bg-amber-500 text-black text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                              Custom
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{face.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">By {face.creator} • {face.year}</div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{face.description}</p>
                        </div>
                        <CustomAssetPriceActions
                          asset={face}
                          isEquipped={isEquipped}
                          isOwned={isCustomAssetOwned(face)}
                          canDelete={canDelete}
                          wearLabel="Equip Face"
                          accentButtonClass="bg-amber-500 hover:bg-amber-400 text-black"
                          onEquipOrBuy={handleEquipCustomAssetQuick}
                          onUpdatePrice={onUpdateCustomAssetPrice}
                          onDelete={onDeleteCustomAsset}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Colors (BrickColors) Section */}
            {(catalogCategory === 'all' || catalogCategory === 'colors') && avatarColors && onChangeAvatar && (
              <div className="bg-white border border-[#c4d2e0] rounded-lg p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                      <Palette size={16} className="text-[#005fb8]" />
                      <span>Avatar BrickColors</span>
                    </h3>
                    <p className="text-xs text-zinc-500">Pick a body part and apply any classic DOLOX color!</p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'skin', label: 'All Skin' },
                        { id: 'head', label: 'Head' },
                        { id: 'torso', label: 'Torso' },
                        { id: 'leftArm', label: 'L Arm' },
                        { id: 'rightArm', label: 'R Arm' },
                        { id: 'leftLeg', label: 'L Leg' },
                        { id: 'rightLeg', label: 'R Leg' }
                      ] as { id: ColorTargetPart; label: string }[]
                    ).map(part => (
                      <button
                        key={part.id}
                        onClick={() => setColorTargetPart(part.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold border transition ${
                          colorTargetPart === part.id
                            ? 'bg-[#005fb8] text-white border-[#003b73]'
                            : 'bg-[#f0f4f8] text-zinc-700 border-[#c4d2e0] hover:bg-[#e2eaf4]'
                        }`}
                      >
                        {part.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-11 gap-2">
                  {RETRO_PALETTE.map(c => (
                    <button
                      key={c.name}
                      onClick={() => {
                        if (colorTargetPart === 'skin') {
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              head: c.hex,
                              leftArm: c.hex,
                              rightArm: c.hex
                            },
                            `Skin: ${c.name}`
                          );
                        } else {
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              [colorTargetPart]: c.hex
                            },
                            `${colorTargetPart}: ${c.name}`
                          );
                        }
                      }}
                      className="flex flex-col items-center gap-1 p-1.5 rounded border border-zinc-200 hover:border-[#005fb8] bg-[#f8fafc] transition active:scale-95"
                      title={c.name}
                    >
                      <span
                        className="w-8 h-8 rounded border border-black/25 shadow-xs"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-[10px] font-semibold text-zinc-700 truncate w-full text-center">
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 6. UGC Accessories Section */}
            {(catalogCategory === 'all' || catalogCategory === 'ugc') && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-zinc-900 flex items-center gap-1.5">
                    <Sparkles size={16} className="text-purple-600" />
                    <span>UGC Community Accessories ({UGC_ITEMS.length})</span>
                  </h3>
                  {avatarColors?.equippedUgcId && onChangeAvatar && (
                    <button
                      onClick={() => onChangeAvatar({ ...avatarColors, equippedUgcId: undefined }, 'Removed UGC')}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Unequip UGC
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {UGC_ITEMS.map(ugc => {
                    const isEquipped = avatarColors?.equippedUgcId === ugc.id;
                    return (
                      <div
                        key={ugc.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped ? 'border-purple-500 ring-2 ring-purple-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div
                            className="w-full h-24 rounded-md flex items-center justify-center mb-3 shadow-inner relative"
                            style={{ backgroundColor: `${ugc.color}22` }}
                          >
                            <span className="absolute top-2 left-2 bg-purple-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                              UGC • {ugc.slot}
                            </span>
                            <div
                              className="w-14 h-14 rounded-xl shadow-md border-2 flex items-center justify-center font-black text-white text-xs"
                              style={{ backgroundColor: ugc.color, borderColor: ugc.accentColor }}
                            >
                              UGC
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">{ugc.name}</h4>
                          <div className="text-[11px] text-purple-700 font-semibold mt-0.5">
                            By {ugc.creator}
                          </div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{ugc.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-600">{ugc.priceRobux} R$</span>
                          <button
                            onClick={() => {
                              if (!avatarColors || !onChangeAvatar) return;
                              if (isEquipped) {
                                onChangeAvatar({ ...avatarColors, equippedUgcId: undefined }, 'Removed UGC');
                              } else {
                                confetti({ particleCount: 40, spread: 65, origin: { y: 0.7 } });
                                onChangeAvatar({ ...avatarColors, equippedUgcId: ugc.id }, ugc.name);
                              }
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-purple-600 hover:bg-purple-500 text-white shadow'
                            }`}
                          >
                            {isEquipped ? 'Equipped' : 'Equip UGC'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. Classic Heads Section (Ball Head 2004–2005 vs Peabrain Head 2006–2015) */}
            {(catalogCategory === 'all' || catalogCategory === 'heads') && (
              <div>
                <h3 className="text-base font-bold text-zinc-900 mb-3">Heads &amp; Meshes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CLASSIC_HEADS.map((headItem: ClassicHead) => {
                    const isSupported =
                      headItem.id === 'ball' ? supportsBallHead : supportsPeabrainHead;
                    const isEquipped = isSupported && resolvedEquippedHead === headItem.id;
                    return (
                      <div
                        key={headItem.id}
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isEquipped
                            ? 'border-amber-500 ring-2 ring-amber-400/30'
                            : isSupported
                            ? 'border-[#c4d2e0]'
                            : 'border-zinc-200 opacity-75'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-yellow-100/60 flex items-center justify-center mb-3 shadow-inner">
                            <div
                              className={`w-12 h-12 shadow-md border-2 border-yellow-600/40 bg-[#f5cd2f] flex items-center justify-center font-bold text-zinc-900 text-xs ${
                                headItem.id === 'ball' ? 'rounded-full' : 'rounded-xl'
                              }`}
                            >
                              {headItem.id === 'ball' ? '' : ':)'}
                            </div>
                          </div>

                          <h4 className="font-bold text-sm text-zinc-900">{headItem.name}</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            {headItem.id === 'ball' ? 'Era: 2004–2005 Only' : 'Era: 2006–2015'}
                          </div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">{headItem.description}</p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div className="text-xs font-bold text-zinc-700">
                            {headItem.priceTix > 0 ? (
                              <span className="text-emerald-600">{headItem.priceTix} Tix</span>
                            ) : (
                              <span className="text-blue-600">Free</span>
                            )}
                          </div>

                          <button
                            disabled={!isSupported}
                            onClick={() => {
                              if (!isSupported) return;
                              confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
                              onEquipHead?.(headItem.id);
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              !isSupported
                                ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                                : isEquipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                            }`}
                          >
                            {!isSupported
                              ? headItem.id === 'ball'
                                ? '2004–2005 Only'
                                : 'Not Supported'
                              : isEquipped
                              ? 'Equipped'
                              : 'Equip Head'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 8. Avatar Rigs Section (Classic R6 vs 2015 R15) */}
            {(catalogCategory === 'all' || catalogCategory === 'rigs') && (
              <div>
                <h3 className="text-base font-bold text-zinc-900 mb-3">Avatar Rigs (R6 &amp; 2015 R15)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* R6 Classic Card */}
                  {(() => {
                    const isR6Equipped = !(supportsR15 && avatarColors?.rigType === 'r15');
                    return (
                      <div
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isR6Equipped ? 'border-amber-500 ring-2 ring-amber-400/30' : 'border-[#c4d2e0]'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-blue-50 flex flex-col items-center justify-center mb-3 shadow-inner gap-0.5">
                            <div className="w-5 h-5 rounded-full bg-[#f5cd2f] border border-black/25" />
                            <div className="flex gap-0.5">
                              <div className="w-3 h-7 rounded-xs bg-[#f5cd2f] border border-black/25" />
                              <div className="w-6 h-7 rounded-xs bg-[#0d69ac] border border-black/25" />
                              <div className="w-3 h-7 rounded-xs bg-[#f5cd2f] border border-black/25" />
                            </div>
                            <div className="flex gap-0.5">
                              <div className="w-3 h-7 rounded-xs bg-[#4b974b] border border-black/25" />
                              <div className="w-3 h-7 rounded-xs bg-[#4b974b] border border-black/25" />
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">R6 Classic Rig</h4>
                          <div className="text-[11px] text-zinc-500 mt-0.5">Era: 2004–2015 • 6 Joints</div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">
                            The iconic blocky 6-part DOLOX body with timeless classic animations.
                          </p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-blue-600">Free</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (!onChangeAvatar || !avatarColors) return;
                              onChangeAvatar({ ...avatarColors, rigType: 'r6' }, 'R6 Classic Rig');
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              isR6Equipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                            }`}
                          >
                            {isR6Equipped ? 'Equipped' : 'Equip R6'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 2015 R15 Rig Card */}
                  {(() => {
                    const isR15Equipped = supportsR15 && avatarColors?.rigType === 'r15';
                    return (
                      <div
                        className={`bg-white border rounded-lg p-4 shadow-sm flex flex-col justify-between transition ${
                          isR15Equipped
                            ? 'border-cyan-500 ring-2 ring-cyan-400/35'
                            : supportsR15
                            ? 'border-[#c4d2e0]'
                            : 'border-zinc-200 opacity-75'
                        }`}
                      >
                        <div>
                          <div className="w-full h-24 rounded-md bg-gradient-to-b from-slate-900 to-cyan-950 flex flex-col items-center justify-center mb-3 shadow-inner gap-0.5">
                            <div className="w-4.5 h-4.5 rounded-full bg-[#d7c599] border border-cyan-400/60" />
                            <div className="flex items-start gap-0.5">
                              <div className="flex flex-col gap-px">
                                <div className="w-2.5 h-3 rounded-xs bg-[#d7c599] border border-black/30" />
                                <div className="w-2.5 h-2.5 rounded-xs bg-[#d7c599] border border-black/30" />
                                <div className="w-2.5 h-1.5 rounded-xs bg-[#d7c599] border border-black/30" />
                              </div>
                              <div className="flex flex-col gap-px">
                                <div className="w-5.5 h-5 rounded-xs bg-[#06b6d4] border border-black/30" />
                                <div className="w-5.5 h-2 rounded-xs bg-[#0f172a] border border-cyan-400/40" />
                              </div>
                              <div className="flex flex-col gap-px">
                                <div className="w-2.5 h-3 rounded-xs bg-[#d7c599] border border-black/30" />
                                <div className="w-2.5 h-2.5 rounded-xs bg-[#d7c599] border border-black/30" />
                                <div className="w-2.5 h-1.5 rounded-xs bg-[#d7c599] border border-black/30" />
                              </div>
                            </div>
                            <div className="flex gap-0.5">
                              <div className="flex flex-col gap-px">
                                <div className="w-2.5 h-3 rounded-xs bg-[#0f172a] border border-cyan-400/40" />
                                <div className="w-2.5 h-2.5 rounded-xs bg-[#0f172a] border border-cyan-400/40" />
                                <div className="w-2.5 h-1.5 rounded-xs bg-[#06b6d4] border border-black/30" />
                              </div>
                              <div className="flex flex-col gap-px">
                                <div className="w-2.5 h-3 rounded-xs bg-[#0f172a] border border-cyan-400/40" />
                                <div className="w-2.5 h-2.5 rounded-xs bg-[#0f172a] border border-cyan-400/40" />
                                <div className="w-2.5 h-1.5 rounded-xs bg-[#06b6d4] border border-black/30" />
                              </div>
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900">2015 R15 Rig</h4>
                          <div className="text-[11px] text-cyan-700 font-semibold mt-0.5">
                            Era: 2015 Only • 15 Joints
                          </div>
                          <p className="text-xs text-zinc-600 mt-1.5 line-clamp-2">
                            15-joint articulated body with bending elbows, knees, waist, wrists, and ankles.
                          </p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-blue-600">Free</span>
                          <button
                            type="button"
                            disabled={!supportsR15}
                            onClick={() => {
                              if (!supportsR15 || !onChangeAvatar || !avatarColors) return;
                              confetti({ particleCount: 45, spread: 65, origin: { y: 0.7 } });
                              onChangeAvatar({ ...avatarColors, rigType: 'r15' }, '2015 R15 Rig (15 Joints)');
                            }}
                            className={`px-3 py-1 rounded text-xs font-bold transition ${
                              !supportsR15
                                ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                                : isR15Equipped
                                ? 'bg-zinc-800 text-white'
                                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow'
                            }`}
                          >
                            {!supportsR15
                              ? '2015 Only'
                              : isR15Equipped
                              ? 'Equipped'
                              : 'Equip R15'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2b: Avatar Colours 2000 */}
        {activeWebTab === 'colors2000' && avatarColors && onChangeAvatar && (
          <div className="bg-white border border-[#c4d2e0] rounded-lg p-5 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                  <Palette size={18} className="text-[#005fb8]" />
                  <span>Avatar Colours 2000 ({year})</span>
                </h2>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Click any body part and choose a classic 2000s DOLOX BrickColor!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {supportsCustomUploads && onOpenAssetUpload && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenAssetUpload('gear')}
                      className="px-3 py-1.5 rounded bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                    >
                      <Sword size={13} />
                      <span>+ Upload Gear</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAssetUpload('face')}
                      className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-1.5 shadow-xs"
                    >
                      <Smile size={13} />
                      <span>+ Upload Face</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onChangeAvatar(
                      {
                        ...avatarColors,
                        head: '#f5cd2f',
                        torso: '#0d69ac',
                        leftArm: '#f5cd2f',
                        rightArm: '#f5cd2f',
                        leftLeg: '#4b974b',
                        rightLeg: '#4b974b'
                      },
                      'Default 2000s Colours'
                    )
                  }
                  className="px-3 py-1.5 rounded bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-xs font-bold text-zinc-800"
                >
                  Reset Default Colours
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 items-start">
              {/* Clickable R6 Body Map */}
              <div className="bg-[#f0f4f8] border border-[#c4d2e0] rounded-lg p-4 flex flex-col items-center">
                <span className="text-[11px] font-bold text-zinc-600 uppercase mb-3">
                  Select Part ({colorTargetPart})
                </span>
                <button
                  type="button"
                  onClick={() => setColorTargetPart('head')}
                  className={`w-12 h-12 rounded-full border-2 mb-1 transition ${
                    colorTargetPart === 'head' || colorTargetPart === 'skin'
                      ? 'border-[#005fb8] ring-2 ring-blue-400/50 scale-105'
                      : 'border-zinc-500'
                  }`}
                  style={{ backgroundColor: avatarColors.head }}
                  title="Head"
                />
                <div className="flex items-center gap-1 mb-1">
                  <button
                    type="button"
                    onClick={() => setColorTargetPart('leftArm')}
                    className={`w-9 h-16 rounded border-2 transition ${
                      colorTargetPart === 'leftArm' || colorTargetPart === 'skin'
                        ? 'border-[#005fb8] ring-2 ring-blue-400/50 scale-105'
                        : 'border-zinc-500'
                    }`}
                    style={{ backgroundColor: avatarColors.leftArm }}
                    title="Left Arm"
                  />
                  <button
                    type="button"
                    onClick={() => setColorTargetPart('torso')}
                    className={`w-16 h-16 rounded border-2 transition ${
                      colorTargetPart === 'torso'
                        ? 'border-[#005fb8] ring-2 ring-blue-400/50 scale-105'
                        : 'border-zinc-500'
                    }`}
                    style={{ backgroundColor: avatarColors.torso }}
                    title="Torso"
                  />
                  <button
                    type="button"
                    onClick={() => setColorTargetPart('rightArm')}
                    className={`w-9 h-16 rounded border-2 transition ${
                      colorTargetPart === 'rightArm' || colorTargetPart === 'skin'
                        ? 'border-[#005fb8] ring-2 ring-blue-400/50 scale-105'
                        : 'border-zinc-500'
                    }`}
                    style={{ backgroundColor: avatarColors.rightArm }}
                    title="Right Arm"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setColorTargetPart('leftLeg')}
                    className={`w-9 h-16 rounded border-2 transition ${
                      colorTargetPart === 'leftLeg'
                        ? 'border-[#005fb8] ring-2 ring-blue-400/50 scale-105'
                        : 'border-zinc-500'
                    }`}
                    style={{ backgroundColor: avatarColors.leftLeg }}
                    title="Left Leg"
                  />
                  <button
                    type="button"
                    onClick={() => setColorTargetPart('rightLeg')}
                    className={`w-9 h-16 rounded border-2 transition ${
                      colorTargetPart === 'rightLeg'
                        ? 'border-[#005fb8] ring-2 ring-blue-400/50 scale-105'
                        : 'border-zinc-500'
                    }`}
                    style={{ backgroundColor: avatarColors.rightLeg }}
                    title="Right Leg"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setColorTargetPart('skin')}
                  className={`mt-3 px-3 py-1 rounded text-xs font-bold border transition ${
                    colorTargetPart === 'skin'
                      ? 'bg-[#005fb8] text-white border-[#003b73]'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                  }`}
                >
                  All Skin (Head + Arms)
                </button>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeAvatar({ ...avatarColors, torsoType: 'classic' }, 'Classic Torso')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                      (avatarColors.torsoType || 'classic') === 'classic'
                        ? 'bg-[#005fb8] text-white border-[#003b73]'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                    }`}
                  >
                    Classic Torso
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeAvatar({ ...avatarColors, torsoType: 'girl' }, 'Girl Torso')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                      avatarColors.torsoType === 'girl'
                        ? 'bg-pink-600 text-white border-pink-700'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                    }`}
                  >
                    Girl Torso
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!supportsBallHead}
                    onClick={() => onChangeAvatar({ ...avatarColors, headType: 'ball' }, 'Ball Head')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                      supportsBallHead && activeHeadType === 'ball'
                        ? 'bg-[#005fb8] text-white border-[#003b73]'
                        : 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed'
                    }`}
                    title={supportsBallHead ? 'Classic 2004–2005 Ball Head' : 'Ball Head only supported in 2004–2005'}
                  >
                    Ball Head (04–05)
                  </button>
                  <button
                    type="button"
                    disabled={!supportsPeabrainHead}
                    onClick={() => onChangeAvatar({ ...avatarColors, headType: 'peabrain' }, 'Peabrain Head')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                      supportsPeabrainHead && activeHeadType === 'peabrain'
                        ? 'bg-[#005fb8] text-white border-[#003b73]'
                        : 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed'
                    }`}
                    title={supportsPeabrainHead ? 'Classic 2006–2015 Peabrain Head' : 'Peabrain Head not supported in 2004–2005'}
                  >
                    Peabrain (06–15)
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeAvatar({ ...avatarColors, rigType: 'r6' }, 'R6 Classic Rig')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                      !(supportsR15 && avatarColors.rigType === 'r15')
                        ? 'bg-[#005fb8] text-white border-[#003b73]'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                    }`}
                  >
                    R6 Classic
                  </button>
                  <button
                    type="button"
                    disabled={!supportsR15}
                    onClick={() => onChangeAvatar({ ...avatarColors, rigType: 'r15' }, '2015 R15 Rig (15 Joints)')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border transition ${
                      supportsR15 && avatarColors.rigType === 'r15'
                        ? 'bg-cyan-600 text-white border-cyan-700'
                        : supportsR15
                        ? 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                        : 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed'
                    }`}
                    title={
                      supportsR15
                        ? 'Switch to 2015 R15 15-joint articulated rig'
                        : 'R15 is only available in 2015'
                    }
                  >
                    {supportsR15 ? 'R15 (2015)' : 'R15 (2015 Only)'}
                  </button>
                </div>
              </div>

              {/* 2000s BrickColors Grid */}
              <div>
                <div className="text-xs font-bold text-zinc-700 mb-2">
                  2000s BrickColor Palette ({AVATAR_COLORS_2000.length} Colours)
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                  {AVATAR_COLORS_2000.map(c => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        if (colorTargetPart === 'skin') {
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              head: c.hex,
                              leftArm: c.hex,
                              rightArm: c.hex
                            },
                            `Skin: ${c.name}`
                          );
                        } else {
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              [colorTargetPart]: c.hex
                            },
                            `${colorTargetPart}: ${c.name}`
                          );
                        }
                      }}
                      className="flex flex-col items-center gap-1 p-2 rounded border border-zinc-200 hover:border-[#005fb8] bg-[#f8fafc] transition active:scale-95"
                      title={c.name}
                    >
                      <span
                        className="w-9 h-9 rounded border border-black/25 shadow-xs"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-[10px] font-semibold text-zinc-700 truncate w-full text-center">
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Historical Forum Threads */}
        {activeWebTab === 'forum' && (
          <div className="bg-white border border-[#c4d2e0] rounded-lg p-5 shadow-sm">
            <h2 className="text-lg font-bold text-zinc-900 mb-3">DOLOX Historical Forum Archives ({year})</h2>

            <div className="space-y-4">
              {/* Highlighted admin thread */}
              <div className="border border-blue-200 bg-blue-50/50 rounded-lg p-4">
                <div className="flex items-center justify-between border-b border-blue-200/60 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#005fb8]">{eraData.historicalForumPost.author}</span>
                    <span className="text-[10px] bg-[#005fb8] text-white px-1.5 py-0.2 rounded font-bold uppercase">
                      {eraData.historicalForumPost.badge}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-500">{eraData.historicalForumPost.date}</span>
                </div>
                <h3 className="font-bold text-zinc-900 text-base">{eraData.historicalForumPost.title}</h3>
                <p className="text-xs text-zinc-700 mt-2 leading-relaxed whitespace-pre-line">
                  {eraData.historicalForumPost.content}
                </p>
              </div>

              {/* Other historical forum snippets */}
              <div className="border border-zinc-200 rounded-lg p-3 text-xs space-y-2">
                <div className="font-bold text-zinc-800 border-b border-zinc-100 pb-1">Community Discussions:</div>
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="font-semibold text-zinc-800 hover:text-blue-600 cursor-pointer">
                    How do I anchor bricks so they don&apos;t fall over when building roofs?
                  </span>
                  <span>14 replies</span>
                </div>
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="font-semibold text-zinc-800 hover:text-blue-600 cursor-pointer">
                    Tips for mastering the double-click sword lunge at Crossroads
                  </span>
                  <span>48 replies</span>
                </div>
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="font-semibold text-zinc-800 hover:text-blue-600 cursor-pointer">
                    Anyone trading Tickets for Robux in the Currency Exchange?
                  </span>
                  <span>32 replies</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Historical Lore & Updates */}
        {activeWebTab === 'news' && (
          <div className="bg-white border border-[#c4d2e0] rounded-lg p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-zinc-900">What Happened in DOLOX in {year}?</h2>

            <div>
              <h3 className="text-sm font-bold text-[#005fb8] mb-2 uppercase tracking-wide">Key Historical Milestones</h3>
              <ul className="space-y-1.5 text-xs text-zinc-700">
                {eraData.notableUpdates.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-zinc-200">
              <h3 className="text-sm font-bold text-[#005fb8] mb-2 uppercase tracking-wide">Client & Engine Capabilities</h3>
              <ul className="space-y-1.5 text-xs text-zinc-700">
                {eraData.clientFeatures.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <AppDownloadsModal
        isOpen={downloadModalTab !== null}
        initialTab={downloadModalTab ?? 'mobile'}
        defaultYear={year}
        onClose={() => setDownloadModalTab(null)}
      />
    </div>
  );
};
