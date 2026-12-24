import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  AccountSession,
  RobloxYear, 
  ToolType, 
  AvatarColors, 
  BrickSize, 
  SurfaceType, 
  BrickInstance,
  ViewMode,
  GameGenre,
  PublishedGame,
  PublishedToolboxModel,
  ToolboxModelCategory,
  CustomAssetCategory,
  CustomAssetItem,
  DynamicLightingSettings,
  VehicleHudState
} from './types/roblox';
import {
  DEFAULT_GAME_SETTINGS,
  loadGameSettings,
  saveGameSettings,
  type GameSettings
} from './types/settings';
import { setAudioMuted, setMasterVolume } from './audio/retroSounds';
import {
  CLASSIC_AVATARS,
  MAP_PRESETS,
  isGuestSupportedYear,
  isWindowsXpSupportedYear,
  isWindows7SupportedYear,
  isWindows10SupportedYear,
  isBallHeadSupportedYear,
  isPeabrainHeadSupportedYear,
  isGearSupportedYear,
  isDefaultPlayerGearYear,
  isGearTool,
  normalizeAvatarHeadForYear,
  normalizeAvatarRigForYear,
  stripGuestAvatarItems,
  DEFAULT_DYNAMIC_LIGHTING,
  isDynamicLightingSupportedYear
} from './data/robloxHistory';
import { RobloxEngine, StudioModeState } from './game/RobloxEngine';
import { Viewport3D } from './components/Viewport3D';
import { VehicleDriveHUD } from './components/VehicleDriveHUD';
import { GearToolboxHUD } from './components/GearToolboxHUD';
import { TimeMachineBar } from './components/TimeMachineBar';
import { ClientHUD } from './components/ClientHUD';
import { DockControls } from './components/DockControls';
import { MobileTouchControls } from './components/MobileTouchControls';
import { RetroWebsiteView } from './components/RetroWebsiteView';
import { RobloxStudioView, StudioSimState } from './components/RobloxStudioView';
import { WindowsXPDesktop, XPAppId } from './components/WindowsXPDesktop';
import { Windows7Desktop } from './components/Windows7Desktop';
import { Windows10Desktop } from './components/Windows10Desktop';
import { AvatarCustomizerModal } from './components/AvatarCustomizerModal';
import { AssetUploadModal } from './components/AssetUploadModal';
import { PublishToolboxModelModal } from './components/PublishToolboxModelModal';
import { HistoryTimelineModal } from './components/HistoryTimelineModal';
import { AuthModal } from './components/AuthModal';
import { MultiplayerModal } from './components/MultiplayerModal';
import { useMultiplayer } from './multiplayer/useMultiplayer';
import { getCurrentUser, logoutAccount, updateCurrentUserProfile } from './utils/authStorage';
import {
  loadLocalPublishedGames,
  fetchPublishedGames,
  fetchPublishedGameById,
  publishGameToServer,
  deletePublishedGameFromServer,
  updatePublishedGameThumbnail,
  recordPublishedGameVisit,
  isPublishedGameId
} from './utils/publishedGamesStorage';
import {
  loadLocalCustomAssets,
  fetchCustomAssets,
  uploadCustomAssetToServer,
  updateCustomAssetPriceOnServer,
  deleteCustomAssetFromServer,
  loadOwnedCustomAssetIds,
  markCustomAssetOwned,
  UploadCustomAssetInput
} from './utils/customAssetsStorage';
import {
  loadLocalPublishedToolboxModels,
  fetchPublishedToolboxModels,
  publishToolboxModelToServer,
  deletePublishedToolboxModelFromServer
} from './utils/toolboxModelsStorage';
import { playBlockSnapSound, playToolEquipSound } from './audio/retroSounds';
import { getClassicArrowCursor, isClassicRobloxCursorEra } from './utils/robloxCursors';
import confetti from 'canvas-confetti';

const DEFAULT_AVATAR_COLORS: AvatarColors = {
  head: '#f5cd2f',
  torso: '#0d69ac',
  leftArm: '#f5cd2f',
  rightArm: '#f5cd2f',
  leftLeg: '#4b974b',
  rightLeg: '#4b974b',
  faceType: 'defaultSmile',
  equippedHatId: undefined,
  headType: 'peabrain',
  torsoType: 'classic',
  rigType: 'r6'
};

export default function App() {
  const [currentYear, setCurrentYear] = useState<RobloxYear>(() => {
    if (typeof window !== 'undefined') {
      const yrRaw = Number(new URLSearchParams(window.location.search).get('year'));
      if (Number.isInteger(yrRaw) && yrRaw >= 2004 && yrRaw <= 2015) {
        return yrRaw as RobloxYear;
      }
    }
    return 2007;
  });
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('room') || params.get('game')) {
        return 'client';
      }
      if (params.get('view') === 'studio') {
        return 'studio';
      }
      if (params.get('view') === 'website' || params.get('year')) {
        return 'website';
      }
    }
    return 'xp';
  });
  const [activeTool, setActiveTool] = useState<ToolType>('cursor');
  const [unlockedGears, setUnlockedGears] = useState<ToolType[]>([]);
  const [isGearToolboxOpen, setIsGearToolboxOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<BrickSize>('2x4x1');
  const [selectedColor, setSelectedColor] = useState<string>('#c4281c');
  const [selectedSurface, setSelectedSurface] = useState<SurfaceType>('studs');
  const [isAnchored, setIsAnchored] = useState<boolean>(true);
  const [currentMapId, setCurrentMapId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const gameParam = new URLSearchParams(window.location.search).get('game');
      if (gameParam && isPublishedGameId(gameParam)) {
        return gameParam;
      }
    }
    return 'crossroads';
  });

  // Studio IDE & Published Games State
  const [studioSimState, setStudioSimState] = useState<StudioSimState>('edit');
  const [bricks, setBricks] = useState<BrickInstance[]>([]);
  const [selectedBrick, setSelectedBrick] = useState<BrickInstance | null>(null);
  const [lightingState, setLightingState] = useState<{ skyColor: string; fogColor: string; skyPresetId?: string }>({
    skyColor: '#5c94cc',
    fogColor: '#a8d2ff'
  });
  const [dynamicLighting, setDynamicLighting] = useState<DynamicLightingSettings>({
    ...DEFAULT_DYNAMIC_LIGHTING
  });
  const [baseplateColor, setBaseplateColor] = useState<string>('#3c7a2b');
  const [publishedGames, setPublishedGames] = useState<PublishedGame[]>(() => loadLocalPublishedGames());
  const [publishedToolboxModels, setPublishedToolboxModels] = useState<PublishedToolboxModel[]>(() =>
    loadLocalPublishedToolboxModels()
  );
  const [customAssets, setCustomAssets] = useState<CustomAssetItem[]>(() => loadLocalCustomAssets());
  const [isAssetUploadOpen, setIsAssetUploadOpen] = useState(false);
  const [assetUploadCategory, setAssetUploadCategory] = useState<CustomAssetCategory>('shirt');
  const [isPcModelUploadOpen, setIsPcModelUploadOpen] = useState(false);
  const [websiteInitialTab, setWebsiteInitialTab] = useState<'home' | 'games' | 'catalog' | undefined>(undefined);
  const [websiteInitialCatalogCategory, setWebsiteInitialCatalogCategory] = useState<
    'all' | 'published' | 'models' | undefined
  >(undefined);
  const [studioLogs, setStudioLogs] = useState<string[]>([
    'DOLOX Studio Time Machine initialized.',
    'Tip: Click any brick to inspect Properties, or press Play / Publish to DOLOX!'
  ]);
  const studioSnapshotRef = useRef<BrickInstance[] | null>(null);
  const pendingNewTemplateRef = useRef<'blank' | 'obby' | 'arena' | null>(null);
  const pendingToolboxModelRef = useRef<PublishedToolboxModel | null>(null);

  // Global 2004-2015 Game Settings (persisted in localStorage)
  const [gameSettings, setGameSettings] = useState<GameSettings>(() => loadGameSettings());

  // Mobile Touch Controls toggle (synced with gameSettings.showTouchControls)
  const showTouchControls = gameSettings.showTouchControls;
  const setShowTouchControls = useCallback((next: boolean) => {
    setGameSettings(prev => {
      const updated = { ...prev, showTouchControls: next };
      saveGameSettings(updated);
      return updated;
    });
  }, []);

  const handleChangeSettings = useCallback((patch: Partial<GameSettings>) => {
    setGameSettings(prev => {
      const updated = { ...prev, ...patch };
      saveGameSettings(updated);
      return updated;
    });
    if (typeof patch.dynamicLightingEnabled === 'boolean') {
      setDynamicLighting(prev => ({ ...prev, enabled: patch.dynamicLightingEnabled! }));
    }
  }, []);

  const handleResetSettings = useCallback(() => {
    const defaultTouch =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);
    const resetVal: GameSettings = { ...DEFAULT_GAME_SETTINGS, showTouchControls: defaultTouch };
    setGameSettings(resetVal);
    saveGameSettings(resetVal);
    setDynamicLighting(prev => ({ ...prev, enabled: resetVal.dynamicLightingEnabled }));
  }, []);

  // Sync master audio & 3D engine whenever settings or era change
  useEffect(() => {
    setMasterVolume(gameSettings.volume / 100);
    setAudioMuted(gameSettings.muted);
    engineRef.current?.applyClientSettings(gameSettings);
  }, [gameSettings, currentYear, viewMode]);

  // Stats
  const [health, setHealth] = useState(100);
  const [knockouts, setKnockouts] = useState(0);
  const [wipes, setWipes] = useState(0);
  const [obbyStage, setObbyStage] = useState(0);
  const [obbyMaxStages, setObbyMaxStages] = useState(0);
  const [vehicleHud, setVehicleHud] = useState<VehicleHudState>({
    nearbyVehicleId: null,
    nearbyLabel: null,
    nearbyKind: null,
    drivingVehicleId: null,
    drivingLabel: null,
    drivingKind: null,
    speedMph: 0,
    altitude: 0
  });

  // Windows XP Desktop State
  const [xpActive3DApp, setXpActive3DApp] = useState<'player' | 'studio'>('player');
  const [xpOpenSignal, setXpOpenSignal] = useState<{ app: XPAppId; nonce: number } | null>(null);
  const [xpCloseSignal, setXpCloseSignal] = useState<{ app: XPAppId; nonce: number } | null>(null);

  // Classic 2006-2010 GUI Fullscreen State
  const [isGuiFullscreen, setIsGuiFullscreen] = useState(false);
  const fullscreenOriginModeRef = useRef<'xp' | 'win7' | 'win10' | null>(null);

  // Account & Auth State
  const [currentUser, setCurrentUser] = useState<AccountSession | null>(() => getCurrentUser());
  const [guestTag] = useState<string>(() => `Guest ${Math.floor(1000 + Math.random() * 9000)}`);
  const [isAuthOpen, setIsAuthOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const hasInvite = Boolean(new URLSearchParams(window.location.search).get('invite'));
      return hasInvite && !getCurrentUser();
    }
    return false;
  });
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'signup'>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('invite') ? 'signup' : 'login';
    }
    return 'login';
  });

  // Modals
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isMultiplayerOpen, setIsMultiplayerOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const hasInvite = Boolean(new URLSearchParams(window.location.search).get('invite'));
      return hasInvite && Boolean(getCurrentUser());
    }
    return false;
  });
  const [notification, setNotification] = useState<string | null>(null);
  const notifTimerRef = useRef<number | null>(null);

  // Avatar state (initialized from active user if signed in)
  const [avatarColors, setAvatarColors] = useState<AvatarColors>(() => {
    const user = getCurrentUser();
    return user ? user.avatarColors : DEFAULT_AVATAR_COLORS;
  });

  const engineRef = useRef<RobloxEngine | null>(null);
  const supportsGuest = isGuestSupportedYear(currentYear);
  const displayVisitorTag = supportsGuest ? guestTag : 'Player1';
  const activeUsername = currentUser ? currentUser.username : displayVisitorTag;
  const assetOwnerKey = currentUser ? currentUser.id : 'guest';
  const [ownedCustomAssetIds, setOwnedCustomAssetIds] = useState<string[]>(() =>
    loadOwnedCustomAssetIds(currentUser ? currentUser.id : 'guest')
  );

  useEffect(() => {
    setOwnedCustomAssetIds(loadOwnedCustomAssetIds(assetOwnerKey));
  }, [assetOwnerKey]);

  const appendStudioLog = useCallback((msg: string) => {
    const now = new Date();
    const stamp = now.toTimeString().slice(0, 8);
    setStudioLogs(prev => [...prev.slice(-80), `[${stamp}] ${msg}`]);
  }, []);

  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    if (notifTimerRef.current) {
      window.clearTimeout(notifTimerRef.current);
    }
    notifTimerRef.current = window.setTimeout(() => {
      setNotification(null);
    }, 2800);
  }, []);

  const handleSyncEraAndMap = useCallback((nextYear: RobloxYear, nextMapId: string) => {
    setCurrentYear(nextYear);
    setCurrentMapId(nextMapId);
    setAvatarColors(prev => {
      const guestClean = isGuestSupportedYear(nextYear) ? prev : stripGuestAvatarItems(prev);
      return normalizeAvatarRigForYear(normalizeAvatarHeadForYear(guestClean, nextYear), nextYear);
    });
    if (!isGearSupportedYear(nextYear)) {
      setActiveTool(prev => (isGearTool(prev) ? 'cursor' : prev));
    }
  }, []);

  const handleSelectTool = useCallback((tool: ToolType) => {
    if (!isGearSupportedYear(currentYear) && isGearTool(tool)) {
      showNotification('Combat gear is not supported in 2004–2005 (available 2006–2015).');
      return;
    }
    setActiveTool(tool);
  }, [currentYear, showNotification]);

  const handlePickGearFromToolbox = useCallback((gear: ToolType, label?: string) => {
    if (!isGearSupportedYear(currentYear)) {
      showNotification('Combat gear unlocks in 2006+.');
      return;
    }
    setUnlockedGears(prev => (prev.includes(gear) ? prev : [...prev, gear]));
    setActiveTool(gear);
    setIsGearToolboxOpen(false);
    if (label) {
      showNotification(`Equipped ${label} from Gear Toolbox!`);
    }
  }, [currentYear, showNotification]);

  const handlePublishedGameSync = useCallback((game: PublishedGame) => {
    setPublishedGames(prev => {
      const next = [game, ...prev.filter(g => g.id !== game.id)];
      next.sort((a, b) => Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt));
      return next;
    });
  }, []);

  const handlePublishedGameDeleteSync = useCallback((gameId: string) => {
    setPublishedGames(prev => prev.filter(g => g.id !== gameId));
  }, []);

  const handleCustomAssetSync = useCallback((asset: CustomAssetItem) => {
    setCustomAssets(prev => {
      const next = [asset, ...prev.filter(a => a.id !== asset.id)];
      next.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      return next;
    });
  }, []);

  const handleCustomAssetDeleteSync = useCallback((assetId: string) => {
    setCustomAssets(prev => prev.filter(a => a.id !== assetId));
  }, []);

  const handleToolboxModelSync = useCallback((model: PublishedToolboxModel) => {
    setPublishedToolboxModels(prev => {
      const next = [model, ...prev.filter(m => m.id !== model.id)];
      next.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      return next;
    });
  }, []);

  const handleToolboxModelDeleteSync = useCallback((modelId: string) => {
    setPublishedToolboxModels(prev => prev.filter(m => m.id !== modelId));
  }, []);

  const handleSyncMultiplayerStats = useCallback((ko: number, w: number) => {
    setKnockouts(ko);
    setWipes(w);
  }, []);

  const stripBannedAvatarItems = useCallback((colors: AvatarColors): AvatarColors => ({
    ...colors,
    equippedHatId: undefined,
    equippedUgcId: undefined,
    shirtId: undefined,
    tshirtId: undefined,
    pantsId: undefined,
    customGearId: undefined
  }), []);

  const handlePlayerBanned = useCallback(() => {
    setAvatarColors(prev => {
      const stripped = stripBannedAvatarItems(prev);
      if (currentUser) {
        const updated = updateCurrentUserProfile({ avatarColors: stripped });
        if (updated) setCurrentUser(updated);
      }
      return stripped;
    });
  }, [currentUser, stripBannedAvatarItems]);

  const multiplayer = useMultiplayer({
    engineRef,
    username: activeUsername,
    avatarColors,
    year: currentYear,
    mapId: currentMapId,
    onSyncEraAndMap: handleSyncEraAndMap,
    onPublishedGameSync: handlePublishedGameSync,
    onPublishedGameDelete: handlePublishedGameDeleteSync,
    onCustomAssetSync: handleCustomAssetSync,
    onCustomAssetDelete: handleCustomAssetDeleteSync,
    onToolboxModelSync: handleToolboxModelSync,
    onToolboxModelDelete: handleToolboxModelDeleteSync,
    onSyncStats: handleSyncMultiplayerStats,
    onNotify: showNotification,
    onBanned: handlePlayerBanned
  });

  const [banTickNow, setBanTickNow] = useState<number>(() => Date.now());
  useEffect(() => {
    if (!multiplayer.activeBan) return;
    setAvatarColors(prev => {
      if (
        !prev.equippedHatId &&
        !prev.equippedUgcId &&
        !prev.shirtId &&
        !prev.tshirtId &&
        !prev.pantsId &&
        !prev.customGearId
      ) {
        return prev;
      }
      const stripped = stripBannedAvatarItems(prev);
      if (currentUser) {
        const updated = updateCurrentUserProfile({ avatarColors: stripped });
        if (updated) setCurrentUser(updated);
      }
      return stripped;
    });
    const timer = window.setInterval(() => setBanTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [multiplayer.activeBan, currentUser, stripBannedAvatarItems]);

  // Load published games, shared ?game= deep-link, custom assets, and toolbox models on startup
  useEffect(() => {
    fetchPublishedGames().then(setPublishedGames).catch(() => {});
    fetchCustomAssets().then(setCustomAssets).catch(() => {});
    fetchPublishedToolboxModels().then(setPublishedToolboxModels).catch(() => {});

    if (typeof window !== 'undefined') {
      const gameParam = new URLSearchParams(window.location.search).get('game');
      if (gameParam && isPublishedGameId(gameParam)) {
        fetchPublishedGameById(gameParam)
          .then(game => {
            if (!game) return;
            setPublishedGames(prev => [game, ...prev.filter(g => g.id !== game.id)]);
            setCurrentYear(game.year);
            setCurrentMapId(game.id);
            setViewMode('client');
            recordPublishedGameVisit(game.id).catch(() => {});
          })
          .catch(() => {});
      }
    }
  }, []);

  // Trigger 2010-2015 3D overhead Bubble Chat when remote multiplayer messages arrive
  const lastBubbleMsgIdRef = useRef<string | null>(null);
  useEffect(() => {
    const msgs = multiplayer.chatMessages;
    if (msgs.length === 0) return;
    const latest = msgs[msgs.length - 1];
    if (latest.id === lastBubbleMsgIdRef.current) return;
    lastBubbleMsgIdRef.current = latest.id;
    if (latest.system) return;
    if (currentYear >= 2010) {
      engineRef.current?.showChatBubble(latest.text, latest.sender, latest.senderId);
    }
  }, [multiplayer.chatMessages, currentYear]);

  // Sync lighting & baseplate state when map changes
  useEffect(() => {
    const preset = MAP_PRESETS.find(m => m.id === currentMapId);
    if (preset) {
      setLightingState({ skyColor: preset.skyColor, fogColor: preset.fogColor, skyPresetId: undefined });
      setBaseplateColor('#3c7a2b');
      return;
    }
    const pub = publishedGames.find(g => g.id === currentMapId);
    if (pub) {
      setLightingState({ skyColor: pub.skyColor, fogColor: pub.fogColor, skyPresetId: pub.skyPresetId });
      setBaseplateColor(pub.baseplateColor || '#3c7a2b');
    }
  }, [currentMapId, publishedGames]);

  // Keyboard shortcuts (1-8 for tools when not typing in inputs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === '1') handleSelectTool('sword');
      if (e.key === '2') handleSelectTool('rocket');
      if (e.key === '3') handleSelectTool('superball');
      if (e.key === '4') handleSelectTool('timebomb');
      if (e.key === '5') handleSelectTool('trowel');
      if (e.key === '6') handleSelectTool('paint');
      if (e.key === '7') handleSelectTool('delete');
      if (e.key === '8') handleSelectTool('cursor');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSelectTool]);

  const handleOpenAuth = (tab: 'login' | 'signup' = 'login') => {
    setAuthInitialTab(tab);
    setIsAuthOpen(true);
  };

  const handleAuthSuccess = (user: AccountSession, isNewSignup?: boolean) => {
    setCurrentUser(user);
    setAvatarColors(normalizeAvatarRigForYear(normalizeAvatarHeadForYear(user.avatarColors, currentYear), currentYear));
    playToolEquipSound();
    showNotification(
      isNewSignup
        ? `Welcome to DOLOX, ${user.username}!`
        : `Logged in as ${user.username}!`
    );
  };

  const handleLogout = () => {
    logoutAccount();
    setCurrentUser(null);
    showNotification(
      supportsGuest ? `Logged out. Playing as ${guestTag}.` : 'Logged out of DOLOX.'
    );
  };

  const handleSelectGuestPreset = (presetId: 'guest' | 'guest_wife') => {
    if (!isGuestSupportedYear(currentYear)) {
      showNotification('Guest & Guest Wife are not supported in 2004–2009 (available 2010–2015).');
      return;
    }
    logoutAccount();
    setCurrentUser(null);
    const preset = CLASSIC_AVATARS.find(a => a.id === presetId);
    if (preset) {
      const nextColors: AvatarColors =
        currentYear <= 2006
          ? {
              ...preset.colors,
              equippedHatId: undefined,
              equippedUgcId: undefined,
              shirtId: undefined,
              tshirtId: undefined
            }
          : { ...preset.colors };
      setAvatarColors(nextColors);
    }
    playToolEquipSound();
    showNotification(
      presetId === 'guest_wife'
        ? `Playing as Girl Wife Guest (${guestTag})!`
        : `Playing as Boy Guest (${guestTag})!`
    );
  };

  const handleUpdateAvatarColors = useCallback((nextColors: AvatarColors) => {
    const guestNormalized = isGuestSupportedYear(currentYear)
      ? nextColors
      : stripGuestAvatarItems(nextColors);
    const normalized = normalizeAvatarRigForYear(normalizeAvatarHeadForYear(guestNormalized, currentYear), currentYear);
    setAvatarColors(normalized);
    if (currentUser) {
      const updated = updateCurrentUserProfile({ avatarColors: normalized });
      if (updated) setCurrentUser(updated);
    }
  }, [currentUser, currentYear]);

  useEffect(() => {
    if (viewMode === 'xp' && !isWindowsXpSupportedYear(currentYear)) {
      setViewMode(currentYear >= 2015 ? 'win10' : 'win7');
    } else if (viewMode === 'win7' && !isWindows7SupportedYear(currentYear)) {
      setViewMode('xp');
    } else if (viewMode === 'win10' && !isWindows10SupportedYear(currentYear)) {
      setViewMode(currentYear <= 2009 ? 'xp' : 'win7');
    }
  }, [currentYear, viewMode]);

  const handleSelectYear = (year: RobloxYear) => {
    setCurrentYear(year);
    setAvatarColors(prev => {
      const guestClean = isGuestSupportedYear(year) ? prev : stripGuestAvatarItems(prev);
      return normalizeAvatarRigForYear(normalizeAvatarHeadForYear(guestClean, year), year);
    });
    if (!isGearSupportedYear(year)) {
      setActiveTool(prev => (isGearTool(prev) ? 'cursor' : prev));
      setUnlockedGears([]);
      setIsGearToolboxOpen(false);
    } else if (!isDefaultPlayerGearYear(year)) {
      setActiveTool(prev => (isGearTool(prev) ? 'cursor' : prev));
      setUnlockedGears([]);
    }
    let osTransitionMsg: string | null = null;
    if (viewMode === 'xp' && !isWindowsXpSupportedYear(year)) {
      const targetOs = year >= 2015 ? 'win10' : 'win7';
      setViewMode(targetOs);
      osTransitionMsg = `Windows XP does not support 2010–2015 DOLOX client. Switched to ${targetOs === 'win10' ? 'Windows 10' : 'Windows 7'} (${year})!`;
    } else if (viewMode === 'win7' && !isWindows7SupportedYear(year)) {
      setViewMode('xp');
      osTransitionMsg = `Windows 7 does not support 2004–2009 DOLOX client. Switched to Windows XP (${year})!`;
    } else if (viewMode === 'win10' && !isWindows10SupportedYear(year)) {
      const targetOs = year <= 2009 ? 'xp' : 'win7';
      setViewMode(targetOs);
      osTransitionMsg = `Windows 10 does not support 2004–2014 DOLOX client. Switched to ${targetOs === 'xp' ? 'Windows XP' : 'Windows 7'} (${year})!`;
    }
    const inStudioNow =
      viewMode === 'studio' ||
      ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');
    if (!inStudioNow) {
      let nextMapId = 'chaos_canyon';
      if (year === 2004) nextMapId = 'dynablocks_grid';
      else if (year === 2005) nextMapId = 'classic_baseplate';
      else if (year <= 2007) nextMapId = 'happy_home';
      else if (year <= 2008) nextMapId = 'crossroads';
      else if (year <= 2011) nextMapId = 'doomspire';
      else if (year === 2013) nextMapId = 'crossroads';
      else if (year === 2014) nextMapId = 'happy_home';
      else if (year === 2015) nextMapId = 'doomspire';
      setCurrentMapId(nextMapId);
      if (multiplayer.activeRoom) {
        multiplayer.changeRoomEraAndMap(year, nextMapId);
      }
      showNotification(osTransitionMsg || `Traveled to DOLOX ${year}!`);
    } else {
      appendStudioLog(`Switched Studio UI theme to DOLOX ${year}.`);
      showNotification(osTransitionMsg || `DOLOX Studio ${year} Theme`);
    }
  };

  const handleToggleViewMode = (mode: ViewMode) => {
    const wasInStudio =
      viewMode === 'studio' ||
      ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');
    if (wasInStudio && mode !== 'studio' && studioSimState !== 'edit') {
      if (studioSnapshotRef.current && engineRef.current) {
        engineRef.current.loadSavedBricks(studioSnapshotRef.current);
        studioSnapshotRef.current = null;
      }
      setStudioSimState('edit');
    }

    if (mode === 'studio') {
      setStudioSimState('edit');
      if (activeTool === 'sword' || activeTool === 'rocket' || activeTool === 'superball' || activeTool === 'timebomb') {
        setActiveTool('cursor');
      }
      if (engineRef.current) {
        setBricks(engineRef.current.getBricks());
        setLightingState(engineRef.current.getLighting());
        setBaseplateColor(engineRef.current.getBaseplateColor());
      }
      appendStudioLog(`Opened DOLOX Studio (${currentYear}).`);
    } else if (mode === 'xp') {
      if (!isWindowsXpSupportedYear(currentYear)) {
        showNotification('Windows XP does not support 2010–2015 DOLOX client (2004–2009 only).');
        return;
      }
      showNotification(`Booted Windows XP (${currentYear})!`);
      setXpActive3DApp('player');
      if (isDefaultPlayerGearYear(currentYear) && (activeTool === 'cursor' || activeTool === 'move' || activeTool === 'resize' || activeTool === 'rotate')) {
        setActiveTool('sword');
      } else if (!isGearSupportedYear(currentYear) && isGearTool(activeTool)) {
        setActiveTool('cursor');
      }
    } else if (mode === 'win7') {
      if (!isWindows7SupportedYear(currentYear)) {
        showNotification('Windows 7 does not support 2004–2009 DOLOX client (2010–2015 only).');
        return;
      }
      showNotification(`Booted Windows 7 Ultimate (${currentYear})!`);
      setXpActive3DApp('player');
      if (isDefaultPlayerGearYear(currentYear) && (activeTool === 'cursor' || activeTool === 'move' || activeTool === 'resize' || activeTool === 'rotate')) {
        setActiveTool('sword');
      }
    } else if (mode === 'win10') {
      if (!isWindows10SupportedYear(currentYear)) {
        showNotification('Windows 10 does not support 2004–2014 DOLOX client (2015 only).');
        return;
      }
      showNotification(`Booted Windows 10 Pro (${currentYear})!`);
      setXpActive3DApp('player');
      if (isDefaultPlayerGearYear(currentYear) && (activeTool === 'cursor' || activeTool === 'move' || activeTool === 'resize' || activeTool === 'rotate')) {
        setActiveTool('sword');
      }
    } else if (mode === 'client') {
      if (isDefaultPlayerGearYear(currentYear) && (activeTool === 'cursor' || activeTool === 'move' || activeTool === 'resize' || activeTool === 'rotate')) {
        setActiveTool('sword');
      } else if (!isGearSupportedYear(currentYear) && isGearTool(activeTool)) {
        setActiveTool('cursor');
      }
    }

    if (mode !== 'website') {
      setWebsiteInitialTab(undefined);
      setWebsiteInitialCatalogCategory(undefined);
    }
    setViewMode(mode);
  };

  const handleSwitchXp3DApp = (nextApp: 'player' | 'studio') => {
    if (nextApp === xpActive3DApp) return;

    if (xpActive3DApp === 'studio' && studioSimState !== 'edit') {
      if (studioSnapshotRef.current && engineRef.current) {
        engineRef.current.loadSavedBricks(studioSnapshotRef.current);
        studioSnapshotRef.current = null;
      }
      setStudioSimState('edit');
    }

    if (nextApp === 'studio') {
      setStudioSimState('edit');
      if (activeTool === 'sword' || activeTool === 'rocket' || activeTool === 'superball' || activeTool === 'timebomb') {
        setActiveTool('cursor');
      }
      if (engineRef.current) {
        setBricks(engineRef.current.getBricks());
        setLightingState(engineRef.current.getLighting());
        setBaseplateColor(engineRef.current.getBaseplateColor());
      }
      appendStudioLog(
        `Opened DOLOX Studio on ${
          viewMode === 'win10' ? 'Windows 10' : viewMode === 'win7' ? 'Windows 7' : 'Windows XP'
        } (${currentYear}).`
      );
    } else {
      if (isDefaultPlayerGearYear(currentYear) && (activeTool === 'cursor' || activeTool === 'move' || activeTool === 'resize' || activeTool === 'rotate')) {
        setActiveTool('sword');
      } else if (!isGearSupportedYear(currentYear) && isGearTool(activeTool)) {
        setActiveTool('cursor');
      }
    }

    setXpActive3DApp(nextApp);
  };

  const resolveMapTitle = useCallback(
    (mapId: string) =>
      publishedGames.find(g => g.id === mapId)?.title ||
      MAP_PRESETS.find(m => m.id === mapId)?.name ||
      mapId,
    [publishedGames]
  );

  const trackVisitIfPublished = useCallback((mapId: string) => {
    if (!isPublishedGameId(mapId)) return;
    recordPublishedGameVisit(mapId)
      .then(updated => {
        if (updated) {
          setPublishedGames(prev => prev.map(g => (g.id === updated.id ? updated : g)));
        }
      })
      .catch(() => {});
  }, []);

  const applyNewPlaceTemplate = useCallback(
    (template: 'blank' | 'obby' | 'arena') => {
      if (!engineRef.current) return false;
      engineRef.current.resetToBlankPlace(template);
      setBricks(engineRef.current.getBricks());
      setLightingState(engineRef.current.getLighting());
      setBaseplateColor(engineRef.current.getBaseplateColor());
      setSelectedBrick(null);
      setCurrentMapId('classic_baseplate');
      const label =
        template === 'obby'
          ? 'Obby Starter Course'
          : template === 'arena'
          ? 'Brickbattle Starter Arena'
          : 'Blank Baseplate';
      appendStudioLog(`Created new place: ${label}. Build parts and click "Publish to DOLOX..." when ready!`);
      showNotification(`Created new place: ${label}!`);
      return true;
    },
    [appendStudioLog, showNotification]
  );

  const handleNewPlace = useCallback(
    (template: 'blank' | 'obby' | 'arena') => {
      const inStudioRightNow =
        viewMode === 'studio' ||
        ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');

      if (inStudioRightNow && engineRef.current) {
        applyNewPlaceTemplate(template);
        return;
      }

      pendingNewTemplateRef.current = template;
      if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
        handleSwitchXp3DApp('studio');
        setXpOpenSignal({ app: 'studio', nonce: Date.now() });
      } else {
        handleToggleViewMode('studio');
      }
    },
    [viewMode, xpActive3DApp, applyNewPlaceTemplate]
  );

  useEffect(() => {
    const pending = pendingNewTemplateRef.current;
    if (!pending) return;
    const inStudioNow =
      viewMode === 'studio' ||
      ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');
    if (!inStudioNow) return;

    if (engineRef.current) {
      pendingNewTemplateRef.current = null;
      applyNewPlaceTemplate(pending);
      return;
    }

    const timer = window.setTimeout(() => {
      const tpl = pendingNewTemplateRef.current;
      if (tpl && engineRef.current) {
        pendingNewTemplateRef.current = null;
        applyNewPlaceTemplate(tpl);
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [viewMode, xpActive3DApp, applyNewPlaceTemplate]);

  useEffect(() => {
    const pendingModel = pendingToolboxModelRef.current;
    if (!pendingModel) return;
    const inStudioNow =
      viewMode === 'studio' ||
      ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');
    if (!inStudioNow) return;

    if (engineRef.current) {
      pendingToolboxModelRef.current = null;
      engineRef.current.insertToolboxParts(pendingModel.name, pendingModel.parts);
      appendStudioLog(`Inserted Toolbox Model: ${pendingModel.name} (${pendingModel.parts.length} parts).`);
      showNotification(`Inserted "${pendingModel.name}" into Studio!`);
      return;
    }

    const timer = window.setTimeout(() => {
      const queued = pendingToolboxModelRef.current;
      if (queued && engineRef.current) {
        pendingToolboxModelRef.current = null;
        engineRef.current.insertToolboxParts(queued.name, queued.parts);
        appendStudioLog(`Inserted Toolbox Model: ${queued.name} (${queued.parts.length} parts).`);
        showNotification(`Inserted "${queued.name}" into Studio!`);
      }
    }, 90);
    return () => window.clearTimeout(timer);
  }, [viewMode, xpActive3DApp, appendStudioLog, showNotification]);

  const handlePublishGame = useCallback(
    async (input: {
      existingId?: string;
      title: string;
      description: string;
      genre: GameGenre;
      baseplateColor: string;
      thumbnailDataUrl?: string | null;
    }): Promise<PublishedGame | null> => {
      const liveBricks = engineRef.current ? engineRef.current.getSavedBricks() : bricks;
      const liveLighting = engineRef.current ? engineRef.current.getLighting() : lightingState;
      if (engineRef.current && input.baseplateColor !== baseplateColor) {
        engineRef.current.updateBaseplateColor(input.baseplateColor);
        setBaseplateColor(input.baseplateColor);
      }
      const res = await publishGameToServer({
        id: input.existingId,
        title: input.title,
        description: input.description,
        creator: activeUsername,
        creatorId: currentUser?.id,
        year: currentYear,
        genre: input.genre,
        skyColor: liveLighting.skyColor,
        fogColor: liveLighting.fogColor,
        skyPresetId: liveLighting.skyPresetId,
        baseplateColor: input.baseplateColor,
        thumbnailDataUrl: input.thumbnailDataUrl || undefined,
        bricks: liveBricks
      });
      setPublishedGames(res.games);
      setCurrentMapId(res.game.id);
      appendStudioLog(
        `${input.existingId ? 'Updated' : 'Published'} "${res.game.title}" (${res.game.bricks.length} parts) to DOLOX Games!`
      );
      showNotification(`Published "${res.game.title}" to DOLOX!`);
      try {
        confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      } catch {
        // Ignore confetti failures
      }
      return res.game;
    },
    [
      bricks,
      lightingState,
      baseplateColor,
      activeUsername,
      currentUser?.id,
      currentYear,
      appendStudioLog,
      showNotification
    ]
  );

  const handleDeletePublishedGame = useCallback(
    async (gameId: string) => {
      const next = await deletePublishedGameFromServer(gameId);
      setPublishedGames(next);
      if (currentMapId === gameId) {
        setCurrentMapId('crossroads');
      }
      showNotification('Deleted published game.');
    },
    [currentMapId, showNotification]
  );

  const handleUpdateGameThumbnail = useCallback(
    async (gameId: string, dataUrl: string) => {
      const updated = await updatePublishedGameThumbnail(gameId, dataUrl);
      if (updated) {
        setPublishedGames(prev => prev.map(g => (g.id === updated.id ? updated : g)));
        showNotification(`Updated picture for "${updated.title}"!`);
      }
    },
    [showNotification]
  );

  const handleCopyGameLink = useCallback(
    (gameId: string) => {
      if (typeof window === 'undefined') return;
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      url.searchParams.set('game', gameId);
      const shareStr = url.toString();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(shareStr).catch(() => {});
      }
      showNotification('Copied playable game link to clipboard!');
    },
    [showNotification]
  );

  const handleOpenAssetUpload = useCallback((category: CustomAssetCategory = 'shirt') => {
    setAssetUploadCategory(category);
    setIsAssetUploadOpen(true);
  }, []);

  const handleUploadCustomAsset = useCallback(
    async (input: UploadCustomAssetInput, equipImmediately: boolean): Promise<CustomAssetItem | null> => {
      const res = await uploadCustomAssetToServer(input);
      setCustomAssets(res.assets);
      setOwnedCustomAssetIds(markCustomAssetOwned(assetOwnerKey, res.asset.id));
      if (equipImmediately) {
        const patch: Partial<AvatarColors> = {};
        if (res.asset.category === 'shirt') patch.shirtId = res.asset.id;
        else if (res.asset.category === 'tshirt') patch.tshirtId = res.asset.id;
        else if (res.asset.category === 'pants') patch.pantsId = res.asset.id;
        else if (res.asset.category === 'mesh') patch.customMeshId = res.asset.id;
        else if (res.asset.category === 'gear') patch.customGearId = res.asset.id;
        else if (res.asset.category === 'face') patch.customFaceId = res.asset.id;
        else if (res.asset.category === 'hat' || res.asset.category === 'hair') {
          patch.equippedHatId = res.asset.id;
        }
        handleUpdateAvatarColors({ ...avatarColors, ...patch });
      }
      showNotification(`Uploaded "${res.asset.name}" to Catalog!`);
      return res.asset;
    },
    [assetOwnerKey, avatarColors, handleUpdateAvatarColors, showNotification]
  );

  const handleUpdateCustomAssetPrice = useCallback(
    async (assetId: string, priceRobux: number, priceTix: number): Promise<CustomAssetItem | null> => {
      const res = await updateCustomAssetPriceOnServer(assetId, priceRobux, priceTix);
      setCustomAssets(res.assets);
      if (res.asset) {
        const r = res.asset.priceRobux || 0;
        const t = res.asset.priceTix || 0;
        const priceLabel =
          r === 0 && t === 0
            ? 'Free'
            : [r > 0 ? `${r} R$` : '', t > 0 ? `${t} Tix` : ''].filter(Boolean).join(' / ');
        showNotification(`Set "${res.asset.name}" price to ${priceLabel}!`);
      }
      return res.asset;
    },
    [showNotification]
  );

  const handleEquipOrBuyCustomAsset = useCallback(
    (asset: CustomAssetItem, payWith?: 'robux' | 'tix') => {
      const isWearing =
        (asset.category === 'shirt' && avatarColors.shirtId === asset.id) ||
        (asset.category === 'tshirt' && avatarColors.tshirtId === asset.id) ||
        (asset.category === 'pants' && avatarColors.pantsId === asset.id) ||
        (asset.category === 'mesh' && avatarColors.customMeshId === asset.id) ||
        (asset.category === 'gear' && avatarColors.customGearId === asset.id) ||
        (asset.category === 'face' && avatarColors.customFaceId === asset.id) ||
        ((asset.category === 'hat' || asset.category === 'hair') && avatarColors.equippedHatId === asset.id);

      const applyEquip = (equip: boolean) => {
        const patch: Partial<AvatarColors> = {};
        if (asset.category === 'shirt') patch.shirtId = equip ? asset.id : undefined;
        else if (asset.category === 'tshirt') patch.tshirtId = equip ? asset.id : undefined;
        else if (asset.category === 'pants') patch.pantsId = equip ? asset.id : undefined;
        else if (asset.category === 'mesh') patch.customMeshId = equip ? asset.id : undefined;
        else if (asset.category === 'gear') patch.customGearId = equip ? asset.id : undefined;
        else if (asset.category === 'face') patch.customFaceId = equip ? asset.id : undefined;
        else patch.equippedHatId = equip ? asset.id : undefined;
        playToolEquipSound();
        handleUpdateAvatarColors({ ...avatarColors, ...patch });
      };

      if (isWearing) {
        applyEquip(false);
        showNotification(`Removed "${asset.name}".`);
        return;
      }

      const priceR = Math.max(0, Math.floor(asset.priceRobux || 0));
      const priceT = Math.max(0, Math.floor(asset.priceTix || 0));
      const isCreator =
        Boolean(asset.creatorId && currentUser?.id && asset.creatorId === currentUser.id) ||
        asset.creator === activeUsername;
      const isOwned = isCreator || ownedCustomAssetIds.includes(asset.id) || (priceR === 0 && priceT === 0);

      if (!isOwned) {
        const chosenCurrency: 'robux' | 'tix' =
          payWith || (priceR > 0 ? 'robux' : 'tix');
        if (!currentUser) {
          showNotification('Sign in or Sign Up (2011–2014 grants Free Tix & R$) to buy paid avatar items!');
          setAuthInitialTab('signup');
          setIsAuthOpen(true);
          return;
        }
        if (chosenCurrency === 'robux') {
          if (priceR <= 0) return;
          if (currentUser.robux < priceR) {
            showNotification(`Not enough Robux! Need ${priceR} R$ (you have ${currentUser.robux} R$).`);
            return;
          }
          const updated = updateCurrentUserProfile({ robux: currentUser.robux - priceR });
          if (updated) setCurrentUser(updated);
          showNotification(`Bought & equipped "${asset.name}" for ${priceR} R$!`);
        } else {
          if (priceT <= 0) return;
          if (currentUser.tix < priceT) {
            showNotification(`Not enough Tix! Need ${priceT} Tix (you have ${currentUser.tix} Tix).`);
            return;
          }
          const updated = updateCurrentUserProfile({ tix: currentUser.tix - priceT });
          if (updated) setCurrentUser(updated);
          showNotification(`Bought & equipped "${asset.name}" for ${priceT} Tix!`);
        }
        setOwnedCustomAssetIds(markCustomAssetOwned(assetOwnerKey, asset.id));
        try {
          confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
        } catch {
          // Ignore confetti error
        }
        applyEquip(true);
        return;
      }

      applyEquip(true);
      showNotification(`Equipped "${asset.name}"!`);
    },
    [
      activeUsername,
      assetOwnerKey,
      avatarColors,
      currentUser,
      handleUpdateAvatarColors,
      ownedCustomAssetIds,
      showNotification
    ]
  );

  const handleDeleteCustomAsset = useCallback(
    async (assetId: string) => {
      const next = await deleteCustomAssetFromServer(assetId);
      setCustomAssets(next);
      const updatedColors: AvatarColors = { ...avatarColors };
      let changed = false;
      if (updatedColors.shirtId === assetId) {
        updatedColors.shirtId = undefined;
        changed = true;
      }
      if (updatedColors.tshirtId === assetId) {
        updatedColors.tshirtId = undefined;
        changed = true;
      }
      if (updatedColors.pantsId === assetId) {
        updatedColors.pantsId = undefined;
        changed = true;
      }
      if (updatedColors.customMeshId === assetId) {
        updatedColors.customMeshId = undefined;
        changed = true;
      }
      if (updatedColors.customGearId === assetId) {
        updatedColors.customGearId = undefined;
        changed = true;
      }
      if (updatedColors.customFaceId === assetId) {
        updatedColors.customFaceId = undefined;
        changed = true;
      }
      if (updatedColors.equippedHatId === assetId) {
        updatedColors.equippedHatId = undefined;
        changed = true;
      }
      if (changed) handleUpdateAvatarColors(updatedColors);
      showNotification('Deleted custom upload.');
    },
    [avatarColors, handleUpdateAvatarColors, showNotification]
  );

  const handlePublishToolboxModel = useCallback(
    async (input: {
      name: string;
      description: string;
      category: ToolboxModelCategory;
      previewColor: string;
      thumbnailDataUrl?: string;
      parts: Omit<BrickInstance, 'id'>[];
    }): Promise<PublishedToolboxModel | null> => {
      const res = await publishToolboxModelToServer({
        name: input.name,
        description: input.description,
        creator: activeUsername,
        creatorId: currentUser?.id,
        year: currentYear,
        category: input.category,
        previewColor: input.previewColor,
        thumbnailDataUrl: input.thumbnailDataUrl,
        parts: input.parts
      });
      setPublishedToolboxModels(res.models);
      appendStudioLog(`Published Toolbox Model "${res.model.name}" (${res.model.parts.length} parts) for all players!`);
      showNotification(`Published model "${res.model.name}" to Toolbox & Catalog!`);
      try {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
      } catch {
        // Ignore confetti failures
      }
      return res.model;
    },
    [activeUsername, currentUser?.id, currentYear, appendStudioLog, showNotification]
  );

  const handleDeleteToolboxModel = useCallback(
    async (modelId: string) => {
      const next = await deletePublishedToolboxModelFromServer(modelId);
      setPublishedToolboxModels(next);
      showNotification('Deleted published toolbox model.');
    },
    [showNotification]
  );

  const handleInsertPublishedModelInStudio = useCallback(
    (model: PublishedToolboxModel) => {
      const inStudioNow =
        viewMode === 'studio' ||
        ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');

      if (inStudioNow && engineRef.current) {
        engineRef.current.insertToolboxParts(model.name, model.parts);
        appendStudioLog(`Inserted Toolbox Model: ${model.name} (${model.parts.length} parts).`);
        showNotification(`Inserted "${model.name}" into Studio!`);
        return;
      }

      pendingToolboxModelRef.current = model;
      if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
        handleSwitchXp3DApp('studio');
        setXpOpenSignal({ app: 'studio', nonce: Date.now() });
      } else {
        handleToggleViewMode('studio');
      }
    },
    [viewMode, xpActive3DApp, appendStudioLog, showNotification]
  );

  const handleSetStudioSimState = (next: StudioSimState) => {
    if (!engineRef.current) return;

    if (studioSimState === 'edit' && (next === 'run' || next === 'play')) {
      studioSnapshotRef.current = engineRef.current.getSavedBricks();
      if (next === 'play') {
        const placeName = resolveMapTitle(currentMapId);
        engineRef.current.selectBrickById(null);
        // Reset player cleanly to place spawn without counting as a wipe
        engineRef.current.loadSavedBricks(studioSnapshotRef.current);
        setActiveTool(isDefaultPlayerGearYear(currentYear) ? 'sword' : 'cursor');
        appendStudioLog(`Play Solo started at ${placeName}.`);
      } else {
        appendStudioLog('Simulation Run started (physics active).');
      }
      setStudioSimState(next);
    } else if (next === 'edit' && studioSimState !== 'edit') {
      if (studioSnapshotRef.current) {
        engineRef.current.loadSavedBricks(studioSnapshotRef.current);
        studioSnapshotRef.current = null;
      }
      setActiveTool('cursor');
      setStudioSimState('edit');
      appendStudioLog('Simulation stopped. Workspace restored to pre-run snapshot.');
    } else {
      setStudioSimState(next);
    }
  };

  const handleResetPlayer = () => {
    if (engineRef.current) {
      engineRef.current.resetPlayer();
    }
  };

  const saveKeyPrefix = currentUser ? `roblox_saved_build_${currentUser.id}` : 'roblox_saved_build';

  const handleSaveBuild = () => {
    if (engineRef.current) {
      const saved = engineRef.current.getSavedBricks();
      localStorage.setItem(`${saveKeyPrefix}_${currentYear}`, JSON.stringify(saved));
      appendStudioLog(`Saved place (${saved.length} parts) to DOLOX ${currentYear} slot.`);
      showNotification(`Saved world to slot (DOLOX ${currentYear})!`);
    }
  };

  const handleLoadBuild = () => {
    const raw =
      localStorage.getItem(`${saveKeyPrefix}_${currentYear}`) ??
      localStorage.getItem(`roblox_saved_build_${currentYear}`);
    if (raw && engineRef.current) {
      try {
        const parsed = JSON.parse(raw);
        engineRef.current.loadSavedBricks(parsed);
        appendStudioLog(`Loaded saved place (${parsed.length} parts) for ${currentYear}.`);
        showNotification(`Loaded saved world for ${currentYear}!`);
      } catch {
        showNotification('Failed to load saved world.');
      }
    } else {
      showNotification('No saved world found for this year.');
    }
  };

  const handleSpawnObby = () => {
    playBlockSnapSound();
    setCurrentMapId('obby_100');
    if (multiplayer.activeRoom) {
      multiplayer.changeRoomEraAndMap(currentYear, 'obby_100');
    }
    showNotification('Loaded 100-Stage Mega Obby!');
  };

  const handleInsertModel = (modelId: 'tree' | 'stairs' | 'arch') => {
    if (!engineRef.current) return;
    if (modelId === 'tree') {
      engineRef.current.insertBrick({ name: 'TreeTrunk', x: 0, y: 3, z: 0, sizeX: 1.5, sizeY: 6, sizeZ: 1.5, color: '#6b4226', surface: 'wood', anchored: true });
      engineRef.current.insertBrick({ name: 'TreeLeavesBottom', x: 0, y: 6.5, z: 0, sizeX: 5, sizeY: 2.5, sizeZ: 5, color: '#2d8028', surface: 'studs', anchored: true });
      engineRef.current.insertBrick({ name: 'TreeLeavesTop', x: 0, y: 8.5, z: 0, sizeX: 3, sizeY: 2, sizeZ: 3, color: '#4b974b', surface: 'studs', anchored: true });
      appendStudioLog('Inserted Model: Classic Pine Tree (3 Parts).');
    } else if (modelId === 'stairs') {
      const cols = ['#c4281c', '#da8540', '#f5cd2f', '#4b974b'];
      for (let i = 0; i < 4; i++) {
        engineRef.current.insertBrick({
          name: `ObbyStep_${i + 1}`,
          x: i * 4 - 6,
          y: 1.5 + i * 1.5,
          z: 0,
          sizeX: 3.5,
          sizeY: 1,
          sizeZ: 3.5,
          color: cols[i],
          surface: 'studs',
          anchored: true
        });
      }
      appendStudioLog('Inserted Model: Obby Staircase (4 Parts).');
    } else if (modelId === 'arch') {
      engineRef.current.insertBrick({ name: 'ArchLeft', x: -4, y: 4, z: 0, sizeX: 2, sizeY: 8, sizeZ: 2, color: '#a19f9d', surface: 'studs', anchored: true });
      engineRef.current.insertBrick({ name: 'ArchRight', x: 4, y: 4, z: 0, sizeX: 2, sizeY: 8, sizeZ: 2, color: '#a19f9d', surface: 'studs', anchored: true });
      engineRef.current.insertBrick({ name: 'ArchTop', x: 0, y: 8.5, z: 0, sizeX: 10, sizeY: 1.5, sizeZ: 2.5, color: '#635f61', surface: 'studs', anchored: true });
      appendStudioLog('Inserted Model: Stone Archway (3 Parts).');
    }
  };

  const handleRunStudioCommand = (cmd: string) => {
    appendStudioLog(`> ${cmd}`);
    const trimmed = cmd.trim();
    const lower = trimmed.toLowerCase();

    if (lower === 'help') {
      appendStudioLog('Commands: print("text") | Instance.new("Part") | workspace:ClearAllChildren() | game.Lighting.TimeOfDay = "00:00:00" | "18:00:00" | "12:00:00"');
      return;
    }

    const printMatch = trimmed.match(/^print\((['"`])(.*)\1\)$/i);
    if (printMatch) {
      appendStudioLog(printMatch[2]);
      return;
    }

    if (lower.includes('instance.new') && lower.includes('part')) {
      engineRef.current?.insertBrick({
        name: 'ScriptedPart',
        sizeX: 4,
        sizeY: 1,
        sizeZ: 4,
        color: selectedColor,
        surface: selectedSurface,
        anchored: isAnchored
      });
      return;
    }

    if (lower.includes('clearallchildren')) {
      engineRef.current?.loadSavedBricks([]);
      appendStudioLog('Cleared all Workspace Parts.');
      return;
    }

    if (lower.includes('timeofday')) {
      const match = lower.match(/(\d{1,2})(?::(\d{2}))?/);
      const parsedHour = match ? Math.min(24, Number(match[1]) + (match[2] ? Number(match[2]) / 60 : 0)) : null;
      if (isDynamicLightingSupportedYear(currentYear) && parsedHour !== null && !Number.isNaN(parsedHour)) {
        const nextDyn = { ...dynamicLighting, timeOfDay: parsedHour, enabled: true };
        setDynamicLighting(nextDyn);
        engineRef.current?.updateDynamicLighting(nextDyn);
        if (engineRef.current) setLightingState(engineRef.current.getLighting());
        appendStudioLog(`Dynamic Lighting TimeOfDay set to ${parsedHour.toFixed(1)}h.`);
        return;
      }
      if (lower.includes('00:00')) {
        engineRef.current?.updateLighting('#0f172a', '#1e293b');
        setLightingState({ skyColor: '#0f172a', fogColor: '#1e293b' });
      } else if (lower.includes('18:00')) {
        engineRef.current?.updateLighting('#e0a96d', '#ffd9aa');
        setLightingState({ skyColor: '#e0a96d', fogColor: '#ffd9aa' });
      } else {
        engineRef.current?.updateLighting('#5c94cc', '#a8d2ff');
        setLightingState({ skyColor: '#5c94cc', fogColor: '#a8d2ff' });
      }
      return;
    }

    appendStudioLog('Command executed. Type "help" to see Studio Lua shortcuts.');
  };

  // Mobile Handlers
  const handleMobileMove = (x: number, z: number) => {
    if (engineRef.current) {
      engineRef.current.setTouchMoveVector(x, z);
    }
  };

  const handleMobileJump = () => {
    if (engineRef.current) {
      engineRef.current.triggerJump();
    }
  };

  const handleMobileAction = () => {
    if (engineRef.current) {
      engineRef.current.triggerAction();
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isGuiFullscreen) {
        setIsGuiFullscreen(false);
        if (fullscreenOriginModeRef.current) {
          const origin = fullscreenOriginModeRef.current;
          fullscreenOriginModeRef.current = null;
          setViewMode(origin);
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isGuiFullscreen]);

  const handleToggleFullscreen = useCallback(() => {
    if (!isGuiFullscreen) {
      if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
        fullscreenOriginModeRef.current = viewMode;
        setViewMode('client');
      }
      setIsGuiFullscreen(true);
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          void document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch {
        // Fallback to in-app full viewport when iframe blocks browser fullscreen
      }
    } else {
      setIsGuiFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          void document.exitFullscreen().catch(() => {});
        }
      } catch {
        // Ignore
      }
      if (fullscreenOriginModeRef.current) {
        const origin = fullscreenOriginModeRef.current;
        fullscreenOriginModeRef.current = null;
        setViewMode(origin);
      }
    }
  }, [isGuiFullscreen, viewMode]);

  const handleExitGame = useCallback(() => {
    setIsGuiFullscreen(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }

    if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10' || fullscreenOriginModeRef.current) {
      const targetOs =
        viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10'
          ? viewMode
          : fullscreenOriginModeRef.current || 'xp';
      fullscreenOriginModeRef.current = null;
      setViewMode(targetOs);
      setXpCloseSignal({ app: 'player', nonce: Date.now() });
      setXpOpenSignal({ app: 'ie', nonce: Date.now() });
      showNotification('Exited DOLOX place.');
    } else {
      setViewMode('website');
      showNotification('Exited DOLOX place.');
    }
  }, [viewMode, showNotification]);

  const editingPublishedGame = publishedGames.find(g => g.id === currentMapId) || null;
  const currentMapTitle = resolveMapTitle(currentMapId);
  const isInStudio =
    viewMode === 'studio' ||
    ((viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') && xpActive3DApp === 'studio');
  const engineStudioState: StudioModeState = !isInStudio
    ? 'client'
    : studioSimState === 'play'
    ? 'play'
    : studioSimState === 'run'
    ? 'run'
    : 'edit';

  const viewportElement = (
    <Viewport3D
      year={currentYear}
      activeTool={activeTool}
      selectedSize={selectedSize}
      selectedColor={selectedColor}
      selectedSurface={selectedSurface}
      isAnchored={isAnchored}
      avatarColors={avatarColors}
      currentMapId={currentMapId}
      studioModeState={engineStudioState}
      clientSettings={gameSettings}
      onHealthChange={setHealth}
      onKnockoutsChange={(ko) => {
        setKnockouts(ko);
        if (currentUser && ko > 0) {
          const updated = updateCurrentUserProfile({
            stats: { knockouts: ko, wipes }
          });
          if (updated) setCurrentUser(updated);
        }
      }}
      onWipesChange={(w) => {
        setWipes(w);
        if (currentUser && w > 0) {
          const updated = updateCurrentUserProfile({
            stats: { knockouts, wipes: w }
          });
          if (updated) setCurrentUser(updated);
        }
      }}
      onSelectedBrickChange={setSelectedBrick}
      onTouchEvent={(msg) => {
        showNotification(msg);
        if (isInStudio) appendStudioLog(`Part.Touched: ${msg}`);
      }}
      onBricksChange={setBricks}
      onStudioLog={appendStudioLog}
      onLocalSlash={(hitPos) => multiplayer.sendSlash(hitPos)}
      onLocalProjectile={(kind, origin, vel) => multiplayer.sendProjectile(kind, origin, vel)}
      onLocalExplosion={(pos, radius) => multiplayer.sendExplosion(pos, radius)}
      onLocalBrickCreate={(brick) => multiplayer.sendBrickCreate(brick)}
      onLocalBrickUpdate={(brick) => multiplayer.sendBrickUpdate(brick)}
      onLocalBrickDelete={(brickId) => multiplayer.sendBrickDelete(brickId)}
      onLocalWipe={() => multiplayer.sendWipe()}
      onStageChange={(stage, maxStages) => {
        setObbyStage(stage);
        setObbyMaxStages(maxStages);
      }}
      onVehicleChange={setVehicleHud}
      onGearPickup={(gear, label) => handlePickGearFromToolbox(gear, label)}
      engineRefOut={engineRef}
    />
  );

  const renderClientView = (contained: boolean) => (
    <div
      className="relative w-full h-full overflow-hidden"
      style={isClassicRobloxCursorEra(currentYear) ? { cursor: getClassicArrowCursor(false, currentYear) } : undefined}
    >
      {viewportElement}

      <ClientHUD
        year={currentYear}
        health={health}
        knockouts={knockouts}
        wipes={wipes}
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        onResetPlayer={handleResetPlayer}
        mapName={currentMapTitle}
        username={activeUsername}
        isFullscreen={isGuiFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onExitGame={handleExitGame}
        roomCode={multiplayer.activeRoom?.id || null}
        remotePlayers={multiplayer.players}
        selfPlayerId={multiplayer.selfId}
        multiplayerChat={multiplayer.chatMessages}
        onSendMultiplayerChat={multiplayer.sendChat}
        onOpenMultiplayer={() => setIsMultiplayerOpen(true)}
        inviteUrl={multiplayer.getInviteUrl()}
        obbyStage={obbyStage}
        obbyMaxStages={obbyMaxStages}
        onJumpToStage={(stage) => engineRef.current?.jumpToStage(stage)}
        onOpenAuth={handleOpenAuth}
        onChatBubble={(text) => engineRef.current?.showChatBubble(text)}
        onEmote={(emote) => engineRef.current?.playEmote(emote)}
        friendNames={multiplayer.friendNames}
        friendIds={multiplayer.friendIds}
        outgoingFriendIds={multiplayer.outgoingFriendIds}
        incomingFriendRequests={multiplayer.incomingFriendRequests}
        onSendFriendRequest={multiplayer.sendFriendRequest}
        onRespondFriendRequest={multiplayer.respondFriendRequest}
        onRemoveFriend={multiplayer.removeFriend}
        onAddLocalFriend={multiplayer.addLocalFriend}
        onRemoveLocalFriend={multiplayer.removeLocalFriend}
        onReportPlayer={multiplayer.reportPlayer}
        bannedNpcNames={multiplayer.bannedNpcNames}
        onRecordLocalBan={multiplayer.recordLocalBan}
        settings={gameSettings}
        onChangeSettings={handleChangeSettings}
        onResetSettings={handleResetSettings}
        avatarColors={avatarColors}
      />

      <VehicleDriveHUD
        status={vehicleHud}
        isTouchVisible={showTouchControls}
        onEnterOrExit={() => engineRef.current?.toggleDriveVehicle()}
        onBoost={() => engineRef.current?.triggerVehicleHornOrBoost()}
        onVerticalChange={(up, down) => engineRef.current?.setVehicleVerticalInput(up, down)}
      />

      <GearToolboxHUD
        visible={isGearSupportedYear(currentYear) && !isDefaultPlayerGearYear(currentYear)}
        isOpen={isGearToolboxOpen}
        onToggleOpen={() => setIsGearToolboxOpen(prev => !prev)}
        activeTool={activeTool}
        unlockedGears={unlockedGears}
        onPickGear={(gear) => handlePickGearFromToolbox(gear)}
        onUnequip={() => {
          setActiveTool('cursor');
          setIsGearToolboxOpen(false);
        }}
        isTouchVisible={showTouchControls}
      />

      {showTouchControls && (
        <MobileTouchControls
          year={currentYear}
          activeTool={activeTool}
          onSelectTool={handleSelectTool}
          unlockedGears={unlockedGears}
          onOpenGearToolbox={() => setIsGearToolboxOpen(prev => !prev)}
          onMove={handleMobileMove}
          onJump={handleMobileJump}
          onAction={handleMobileAction}
        />
      )}

      <DockControls
        contained={contained}
        year={currentYear}
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        unlockedGears={unlockedGears}
        onOpenGearToolbox={() => setIsGearToolboxOpen(true)}
        selectedSize={selectedSize}
        onChangeSize={setSelectedSize}
        selectedColor={selectedColor}
        onChangeColor={setSelectedColor}
        selectedSurface={selectedSurface}
        onChangeSurface={setSelectedSurface}
        isAnchored={isAnchored}
        onToggleAnchored={() => setIsAnchored(!isAnchored)}
        currentMapId={currentMapId}
        publishedGames={publishedGames}
        onSelectMap={(mapId) => {
          setCurrentMapId(mapId);
          trackVisitIfPublished(mapId);
          if (multiplayer.activeRoom) {
            multiplayer.changeRoomEraAndMap(currentYear, mapId);
          }
        }}
        onSaveBuild={handleSaveBuild}
        onLoadBuild={handleLoadBuild}
        onSpawnObby={handleSpawnObby}
        avatarColors={avatarColors}
        onChangeAvatar={(nextColors, label) => {
          playToolEquipSound();
          handleUpdateAvatarColors(
            currentYear <= 2006
              ? {
                  ...nextColors,
                  equippedHatId: undefined,
                  equippedUgcId: undefined,
                  shirtId: undefined,
                  tshirtId: undefined
                }
              : nextColors
          );
          if (label) showNotification(`Switched avatar to ${label}!`);
        }}
        onOpenWardrobe={() => setIsAvatarOpen(true)}
      />
    </div>
  );

  const renderStudioView = () => (
    <RobloxStudioView
      year={currentYear}
      currentMapId={currentMapId}
      onSelectMap={setCurrentMapId}
      publishedGames={publishedGames}
      editingPublishedGame={editingPublishedGame}
      publishedToolboxModels={publishedToolboxModels}
      onPublishToolboxModel={handlePublishToolboxModel}
      onDeleteToolboxModel={handleDeleteToolboxModel}
      activeTool={activeTool}
      onSelectTool={setActiveTool}
      selectedSize={selectedSize}
      onChangeSize={setSelectedSize}
      selectedColor={selectedColor}
      onChangeColor={setSelectedColor}
      selectedSurface={selectedSurface}
      onChangeSurface={setSelectedSurface}
      isAnchored={isAnchored}
      onToggleAnchored={() => setIsAnchored(!isAnchored)}
      bricks={bricks}
      selectedBrick={selectedBrick}
      simState={studioSimState}
      onSetSimState={handleSetStudioSimState}
      onSelectBrickById={(id) => engineRef.current?.selectBrickById(id)}
      onFocusBrick={(id) => engineRef.current?.focusOnBrick(id)}
      onInsertBrick={(partial) => engineRef.current?.insertBrick(partial)}
      onInsertModel={handleInsertModel}
      onInsertToolboxAsset={(asset) => {
        if (asset.skyPreset) {
          engineRef.current?.applyToolboxSky(
            asset.skyPreset.id,
            asset.skyPreset.skyColor,
            asset.skyPreset.fogColor,
            asset.name
          );
          setLightingState({
            skyColor: asset.skyPreset.skyColor,
            fogColor: asset.skyPreset.fogColor,
            skyPresetId: asset.skyPreset.id
          });
          showNotification(`Applied ${asset.name}`);
          return;
        }
        engineRef.current?.insertToolboxParts(asset.name, asset.parts);
        showNotification(`Inserted ${asset.name} (${asset.year})`);
      }}
      onUpdateBrick={(id, patch) => engineRef.current?.updateBrick(id, patch)}
      onDuplicateBrick={(id) => engineRef.current?.duplicateBrick(id)}
      onDeleteBrick={(id) => engineRef.current?.deleteBrickById(id)}
      onNudgeBrick={(dx, dy, dz) => engineRef.current?.nudgeSelectedBrick(dx, dy, dz)}
      onRotateBrick={(dx, dy, dz) => engineRef.current?.rotateSelectedBrick(dx, dy, dz)}
      lighting={lightingState}
      onUpdateLighting={(sky, fog) => {
        setLightingState({ skyColor: sky, fogColor: fog, skyPresetId: undefined });
        engineRef.current?.updateLighting(sky, fog);
        if (engineRef.current) {
          setDynamicLighting(engineRef.current.getDynamicLighting());
        }
      }}
      dynamicLighting={dynamicLighting}
      onUpdateDynamicLighting={(patch) => {
        const next = { ...dynamicLighting, ...patch };
        setDynamicLighting(next);
        engineRef.current?.updateDynamicLighting(patch);
        if (engineRef.current) {
          setLightingState(engineRef.current.getLighting());
        }
      }}
      baseplateColor={baseplateColor}
      onUpdateBaseplateColor={(color) => {
        setBaseplateColor(color);
        engineRef.current?.updateBaseplateColor(color);
      }}
      onNewPlace={handleNewPlace}
      onPublishGame={handlePublishGame}
      onCaptureViewportThumbnail={() => engineRef.current?.captureThumbnailDataUrl()}
      onCopyGameLink={handleCopyGameLink}
      onPlayPublishedGame={(gameId) => {
        setCurrentMapId(gameId);
        trackVisitIfPublished(gameId);
        if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
          handleSwitchXp3DApp('player');
          setXpOpenSignal({ app: 'player', nonce: Date.now() });
        } else {
          handleToggleViewMode('client');
        }
        showNotification(`Playing ${resolveMapTitle(gameId)}!`);
      }}
      onHostPublishedGame={(gameId) => {
        setCurrentMapId(gameId);
        multiplayer.hostRoom({
          year: currentYear,
          mapId: gameId,
          isPublic: true
        });
        setIsMultiplayerOpen(true);
        if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
          handleSwitchXp3DApp('player');
          setXpOpenSignal({ app: 'player', nonce: Date.now() });
        } else {
          handleToggleViewMode('client');
        }
      }}
      onViewGamesWebsite={() => {
        setWebsiteInitialCatalogCategory(undefined);
        setWebsiteInitialTab('games');
        if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
          setXpCloseSignal({ app: 'studio', nonce: Date.now() });
          setXpOpenSignal({ app: 'ie', nonce: Date.now() });
        } else {
          setViewMode('website');
        }
      }}
      onViewCatalogModels={() => {
        setWebsiteInitialCatalogCategory('models');
        setWebsiteInitialTab('catalog');
        if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
          setXpCloseSignal({ app: 'studio', nonce: Date.now() });
          setXpOpenSignal({ app: 'ie', nonce: Date.now() });
        } else {
          setViewMode('website');
        }
      }}
      outputLogs={studioLogs}
      onRunCommand={handleRunStudioCommand}
      onClearLogs={() => setStudioLogs([])}
      onSaveBuild={handleSaveBuild}
      onLoadBuild={handleLoadBuild}
    >
      {viewportElement}
      {studioSimState === 'play' && (
        <VehicleDriveHUD
          status={vehicleHud}
          isTouchVisible={showTouchControls}
          onEnterOrExit={() => engineRef.current?.toggleDriveVehicle()}
          onBoost={() => engineRef.current?.triggerVehicleHornOrBoost()}
          onVerticalChange={(up, down) => engineRef.current?.setVehicleVerticalInput(up, down)}
        />
      )}
      {studioSimState === 'play' && (
        <GearToolboxHUD
          visible={isGearSupportedYear(currentYear) && !isDefaultPlayerGearYear(currentYear)}
          isOpen={isGearToolboxOpen}
          onToggleOpen={() => setIsGearToolboxOpen(prev => !prev)}
          activeTool={activeTool}
          unlockedGears={unlockedGears}
          onPickGear={(gear) => handlePickGearFromToolbox(gear)}
          onUnequip={() => {
            setActiveTool('cursor');
            setIsGearToolboxOpen(false);
          }}
          isTouchVisible={showTouchControls}
        />
      )}
      {studioSimState === 'play' && showTouchControls && (
        <MobileTouchControls
          year={currentYear}
          activeTool={activeTool}
          onSelectTool={handleSelectTool}
          unlockedGears={unlockedGears}
          onOpenGearToolbox={() => setIsGearToolboxOpen(prev => !prev)}
          onMove={handleMobileMove}
          onJump={handleMobileJump}
          onAction={handleMobileAction}
        />
      )}
    </RobloxStudioView>
  );

  const renderWebsiteView = (inXP: boolean) => (
    <div className="w-full h-full overflow-y-auto">
      <RetroWebsiteView
        year={currentYear}
        currentUser={currentUser}
        guestTag={displayVisitorTag}
        publishedGames={publishedGames}
        publishedToolboxModels={publishedToolboxModels}
        onDeleteToolboxModel={handleDeleteToolboxModel}
        onInsertToolboxModelInStudio={handleInsertPublishedModelInStudio}
        onOpenToolboxModelUpload={() => setIsPcModelUploadOpen(true)}
        customAssets={customAssets}
        ownedCustomAssetIds={ownedCustomAssetIds}
        initialTab={websiteInitialTab}
        initialCatalogCategory={websiteInitialCatalogCategory}
        onOpenAuth={handleOpenAuth}
        onAuthSuccess={handleAuthSuccess}
        onSelectGuestPreset={supportsGuest ? handleSelectGuestPreset : undefined}
        onLogout={handleLogout}
        onCreateNewGame={() => handleNewPlace('blank')}
        onDeletePublishedGame={handleDeletePublishedGame}
        onUpdateGameThumbnail={handleUpdateGameThumbnail}
        onCopyGameLink={handleCopyGameLink}
        onOpenAssetUpload={handleOpenAssetUpload}
        onUpdateCustomAssetPrice={handleUpdateCustomAssetPrice}
        onEquipOrBuyCustomAsset={handleEquipOrBuyCustomAsset}
        onDeleteCustomAsset={handleDeleteCustomAsset}
        onLaunchMap={(mapId) => {
          setCurrentMapId(mapId);
          trackVisitIfPublished(mapId);
          if (multiplayer.activeRoom) {
            multiplayer.changeRoomEraAndMap(currentYear, mapId);
          }
          const title = resolveMapTitle(mapId);
          if (inXP) {
            handleSwitchXp3DApp('player');
            setXpOpenSignal({ app: 'player', nonce: Date.now() });
            showNotification(`Launched ${title} in DOLOX Player!`);
          } else {
            handleToggleViewMode('client');
            showNotification(`Loaded ${title} in 3D Client!`);
          }
        }}
        onHostWithFriends={(mapId) => {
          setCurrentMapId(mapId);
          multiplayer.hostRoom({
            year: currentYear,
            mapId,
            isPublic: true
          });
          setIsMultiplayerOpen(true);
          if (inXP) {
            handleSwitchXp3DApp('player');
            setXpOpenSignal({ app: 'player', nonce: Date.now() });
          } else {
            handleToggleViewMode('client');
          }
        }}
        onEditInStudio={(mapId) => {
          setCurrentMapId(mapId);
          const title = resolveMapTitle(mapId);
          if (inXP) {
            handleSwitchXp3DApp('studio');
            setXpOpenSignal({ app: 'studio', nonce: Date.now() });
            showNotification(`Opened ${title} in DOLOX Studio!`);
          } else {
            handleToggleViewMode('studio');
            showNotification(`Opened ${title} in DOLOX Studio ${currentYear}!`);
          }
        }}
        onEquipHat={(hatId) => {
          handleUpdateAvatarColors({ ...avatarColors, equippedHatId: hatId });
          showNotification('Equipped classic hat!');
        }}
        equippedHatId={avatarColors.equippedHatId}
        onEquipHead={(headType) => {
          if (headType === 'peabrain' && !isPeabrainHeadSupportedYear(currentYear)) {
            showNotification('Peabrain Head is not supported in 2004–2005 (uses Ball Head).');
            return;
          }
          if (headType === 'ball' && !isBallHeadSupportedYear(currentYear)) {
            showNotification('Ball Head is only supported in 2004–2005 (uses Peabrain Head in 2006–2015).');
            return;
          }
          handleUpdateAvatarColors({ ...avatarColors, headType });
          showNotification(headType === 'ball' ? 'Equipped Ball Head!' : 'Equipped Peabrain Head!');
        }}
        equippedHeadType={normalizeAvatarHeadForYear(avatarColors, currentYear).headType}
        avatarColors={avatarColors}
        onChangeAvatar={(nextColors, label) => {
          playToolEquipSound();
          handleUpdateAvatarColors(nextColors);
          if (label) showNotification(`Switched avatar to ${label}!`);
        }}
        onOpenWardrobe={() => setIsAvatarOpen(true)}
      />
    </div>
  );

  if (multiplayer.activeBan) {
    const ban = multiplayer.activeBan;
    const remainingMs = Math.max(0, ban.banUntil - banTickNow);
    const totalSec = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const bareHead = avatarColors.head || '#f5cd2f';
    const bareTorso = avatarColors.torso || '#0d69ac';
    const bareLeftArm = avatarColors.leftArm || '#f5cd2f';
    const bareRightArm = avatarColors.rightArm || '#f5cd2f';
    const bareLeftLeg = avatarColors.leftLeg || '#a4bd47';
    const bareRightLeg = avatarColors.rightLeg || '#a4bd47';

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#121418] p-4 select-none">
        <div className="w-full max-w-lg rounded-md border-2 border-red-600 bg-white text-zinc-900 shadow-2xl overflow-hidden">
          <div className="bg-[#b91c1c] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-black text-lg tracking-tight">Banned for 1 Month</span>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded">
              30 Days
            </span>
          </div>
          <div className="p-5 space-y-4 text-xs leading-relaxed">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Bare Banned Avatar Preview: No hat, no shirt, no t-shirt, no pants */}
              <div className="shrink-0 w-24 h-28 rounded border border-zinc-300 bg-zinc-100 flex flex-col items-center justify-center p-2">
                <svg viewBox="0 0 80 100" className="w-16 h-20">
                  <rect x="28" y="6" width="24" height="22" rx="4" fill={bareHead} stroke="#333" strokeWidth="1.5" />
                  <circle cx="36" cy="16" r="1.8" fill="#111" />
                  <circle cx="44" cy="16" r="1.8" fill="#111" />
                  <path d="M35 22 Q40 20 45 22" fill="none" stroke="#111" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="24" y="30" width="32" height="30" fill={bareTorso} stroke="#333" strokeWidth="1.5" />
                  <rect x="10" y="30" width="13" height="29" fill={bareLeftArm} stroke="#333" strokeWidth="1.5" />
                  <rect x="57" y="30" width="13" height="29" fill={bareRightArm} stroke="#333" strokeWidth="1.5" />
                  <rect x="24" y="62" width="15" height="32" fill={bareLeftLeg} stroke="#333" strokeWidth="1.5" />
                  <rect x="41" y="62" width="15" height="32" fill={bareRightLeg} stroke="#333" strokeWidth="1.5" />
                </svg>
                <span className="text-[9px] font-bold text-red-600 uppercase tracking-tight mt-0.5">
                  Stripped
                </span>
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <p className="font-semibold text-zinc-800 text-[13px]">
                  Our content monitors have determined that the behavior of{' '}
                  <span className="font-black text-red-700">{ban.username}</span> violated the
                  DOLOX Terms of Use.
                </p>
                <p className="text-[11px] font-semibold text-red-700">
                  All hats, shirts, t-shirts, and pants have been removed from this avatar.
                </p>
                <div className="inline-block px-2.5 py-1 rounded bg-red-50 border border-red-200 font-mono text-[11px] font-black text-red-700 tabular-nums">
                  {days}d {String(hours).padStart(2, '0')}h {String(mins).padStart(2, '0')}m{' '}
                  {String(secs).padStart(2, '0')}s remaining
                </div>
              </div>
            </div>

            <div className="bg-zinc-100 border border-zinc-300 rounded p-3 space-y-1">
              <div>
                <span className="font-bold">Reviewed: </span>
                <span>{new Date(ban.bannedAt).toLocaleString()}</span>
              </div>
              <div>
                <span className="font-bold">Reason: </span>
                <span className="text-red-700 font-bold">{ban.reason}</span>
              </div>
              {ban.details && (
                <div>
                  <span className="font-bold">Report Note: </span>
                  <span>{ban.details}</span>
                </div>
              )}
              <div>
                <span className="font-bold">Duration: </span>
                <span>{ban.durationLabel}</span>
              </div>
              <div>
                <span className="font-bold">Reactivates: </span>
                <span className="font-bold text-zinc-900">
                  {new Date(ban.banUntil).toLocaleString()}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-600">
              Moderator Note: This account is suspended for 1 month (30 days) following an in-game
              player report. Sign up for a new account to play.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => void multiplayer.checkBanStatus()}
                className="px-3.5 py-1.5 rounded bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold text-xs active:scale-95"
              >
                Check Ban Status
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth('signup')}
                className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs active:scale-95"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          year={currentYear}
          currentUser={currentUser}
          guestTag={displayVisitorTag}
          currentAvatarColors={avatarColors}
          initialTab={authInitialTab}
          forceForm
          onAuthSuccess={(user, isNewSignup) => {
            handleAuthSuccess(user, isNewSignup);
            setIsAuthOpen(false);
          }}
          onLogout={handleLogout}
          onSelectGuestPreset={supportsGuest ? handleSelectGuestPreset : undefined}
        />
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#121418] flex flex-col font-sans select-none touch-manipulation">
      {/* Time Machine Top Bar (hidden when 2006-2010 GUI Fullscreen is active) */}
      {!isGuiFullscreen && (
        <TimeMachineBar
          currentYear={currentYear}
          onSelectYear={handleSelectYear}
          viewMode={viewMode}
          onToggleViewMode={handleToggleViewMode}
          onOpenAvatar={() => setIsAvatarOpen(true)}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenMultiplayer={() => setIsMultiplayerOpen(true)}
          onlineCount={multiplayer.players.length}
          isMultiplayerConnected={Boolean(multiplayer.activeRoom)}
          showTouchControls={showTouchControls}
          onToggleTouchControls={() => setShowTouchControls(!showTouchControls)}
          currentUser={currentUser}
          onOpenAuth={handleOpenAuth}
        />
      )}

      {/* Main View Area */}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        {viewMode === 'client' ? (
          renderClientView(false)
        ) : viewMode === 'studio' ? (
          renderStudioView()
        ) : viewMode === 'xp' && isWindowsXpSupportedYear(currentYear) ? (
          <WindowsXPDesktop
            year={currentYear}
            onSelectYear={handleSelectYear}
            active3DApp={xpActive3DApp}
            onSwitch3DApp={handleSwitchXp3DApp}
            onLaunchMapInPlayer={(mapId) => {
              setCurrentMapId(mapId);
              trackVisitIfPublished(mapId);
              handleSwitchXp3DApp('player');
              setXpOpenSignal({ app: 'player', nonce: Date.now() });
              showNotification(`Loaded ${resolveMapTitle(mapId)} inside Windows XP!`);
            }}
            onExitXP={() => handleToggleViewMode('client')}
            playerContent={renderClientView(true)}
            studioContent={renderStudioView()}
            websiteContent={renderWebsiteView(true)}
            externalOpenAppSignal={xpOpenSignal}
            externalCloseAppSignal={xpCloseSignal}
            username={activeUsername}
            onOpenAuth={() => handleOpenAuth('login')}
          />
        ) : viewMode === 'win7' && isWindows7SupportedYear(currentYear) ? (
          <Windows7Desktop
            year={currentYear}
            onSelectYear={handleSelectYear}
            active3DApp={xpActive3DApp}
            onSwitch3DApp={handleSwitchXp3DApp}
            onLaunchMapInPlayer={(mapId) => {
              setCurrentMapId(mapId);
              trackVisitIfPublished(mapId);
              handleSwitchXp3DApp('player');
              setXpOpenSignal({ app: 'player', nonce: Date.now() });
              showNotification(`Loaded ${resolveMapTitle(mapId)} inside Windows 7!`);
            }}
            onExitWin7={() => handleToggleViewMode('client')}
            playerContent={renderClientView(true)}
            studioContent={renderStudioView()}
            websiteContent={renderWebsiteView(true)}
            externalOpenAppSignal={xpOpenSignal}
            externalCloseAppSignal={xpCloseSignal}
            username={activeUsername}
            onOpenAuth={() => handleOpenAuth('login')}
          />
        ) : viewMode === 'win10' && isWindows10SupportedYear(currentYear) ? (
          <Windows10Desktop
            year={currentYear}
            onSelectYear={handleSelectYear}
            active3DApp={xpActive3DApp}
            onSwitch3DApp={handleSwitchXp3DApp}
            onLaunchMapInPlayer={(mapId) => {
              setCurrentMapId(mapId);
              trackVisitIfPublished(mapId);
              handleSwitchXp3DApp('player');
              setXpOpenSignal({ app: 'player', nonce: Date.now() });
              showNotification(`Loaded ${resolveMapTitle(mapId)} inside Windows 10!`);
            }}
            onExitWin10={() => handleToggleViewMode('client')}
            playerContent={renderClientView(true)}
            studioContent={renderStudioView()}
            websiteContent={renderWebsiteView(true)}
            externalOpenAppSignal={xpOpenSignal}
            externalCloseAppSignal={xpCloseSignal}
            username={activeUsername}
            onOpenAuth={() => handleOpenAuth('login')}
          />
        ) : (
          renderWebsiteView(false)
        )}

        {/* Global Toast Notification */}
        {notification && (
          <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-50 bg-[#1f242d] border border-amber-500/80 text-amber-300 font-bold px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg shadow-xl text-xs flex items-center gap-2 pointer-events-none animate-bounce">
            <span>★</span>
            <span>{notification}</span>
          </div>
        )}
      </main>

      {/* Avatar Customizer Modal */}
      <AvatarCustomizerModal
        isOpen={isAvatarOpen}
        onClose={() => setIsAvatarOpen(false)}
        colors={avatarColors}
        onChangeColors={handleUpdateAvatarColors}
        year={currentYear}
        customAssets={customAssets}
        ownedCustomAssetIds={ownedCustomAssetIds}
        onEquipOrBuyCustomAsset={handleEquipOrBuyCustomAsset}
        onOpenAssetUpload={(cat) => {
          setIsAvatarOpen(false);
          handleOpenAssetUpload(cat);
        }}
      />

      {/* 2008-2015 Custom Shirt / T-Shirt / Pants / Mesh / Hat / Hair Upload Modal */}
      <AssetUploadModal
        isOpen={isAssetUploadOpen}
        onClose={() => setIsAssetUploadOpen(false)}
        year={currentYear}
        creatorName={activeUsername}
        creatorId={currentUser?.id}
        initialCategory={assetUploadCategory}
        onUploadAsset={handleUploadCustomAsset}
      />

      {/* PC File Toolbox Model Upload & Publish Modal (Website / Catalog / Homepage) */}
      <PublishToolboxModelModal
        isOpen={isPcModelUploadOpen}
        onClose={() => setIsPcModelUploadOpen(false)}
        year={currentYear}
        inStudio={false}
        initialSource="pc_file"
        onPublishModel={handlePublishToolboxModel}
        onInsertPublishedModelInStudio={handleInsertPublishedModelInStudio}
        onViewCatalogModels={() => {
          setWebsiteInitialCatalogCategory('models');
          setWebsiteInitialTab('catalog');
          if (viewMode === 'xp' || viewMode === 'win7' || viewMode === 'win10') {
            setXpOpenSignal({ app: 'ie', nonce: Date.now() });
          } else {
            setViewMode('website');
          }
        }}
      />

      {/* Login / Sign Up / Account Profile Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        year={currentYear}
        currentUser={currentUser}
        guestTag={displayVisitorTag}
        currentAvatarColors={avatarColors}
        initialTab={authInitialTab}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onSelectGuestPreset={supportsGuest ? handleSelectGuestPreset : undefined}
      />

      {/* Complete Historical Archives Modal */}
      <HistoryTimelineModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectYear={handleSelectYear}
        currentYear={currentYear}
      />

      {/* Multiplayer Server Browser & Invite Modal (2004-2015) */}
      <MultiplayerModal
        isOpen={isMultiplayerOpen}
        onClose={() => setIsMultiplayerOpen(false)}
        status={multiplayer.status}
        selfId={multiplayer.selfId}
        username={activeUsername}
        creatorId={currentUser?.id}
        currentYear={currentYear}
        currentMapId={currentMapId}
        publishedGames={publishedGames}
        activeRoom={multiplayer.activeRoom}
        players={multiplayer.players}
        publicRooms={multiplayer.publicRooms}
        roomError={multiplayer.roomError}
        onRefreshRooms={multiplayer.refreshRooms}
        onHostRoom={multiplayer.hostRoom}
        onJoinRoom={multiplayer.joinRoom}
        onLeaveRoom={multiplayer.leaveRoom}
        onChangeRoomEraAndMap={multiplayer.changeRoomEraAndMap}
        inviteUrl={multiplayer.getInviteUrl()}
        onSwitchToClientView={() => {
          if (viewMode === 'website' || viewMode === 'studio') {
            handleToggleViewMode('client');
          }
        }}
      />
    </div>
  );
}
