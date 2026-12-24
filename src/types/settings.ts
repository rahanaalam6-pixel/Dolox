import type { RobloxYear } from './roblox';

export type GraphicsQuality = 'auto' | 'low' | 'medium' | 'high';
export type CameraMode = 'classic' | 'follow';

export interface GameSettings {
  volume: number; // 0-100
  muted: boolean;
  graphicsQuality: GraphicsQuality;
  shadowsEnabled: boolean;
  renderDistance: number; // 120-500 studs
  fieldOfView: number; // 50-100
  cameraSensitivity: number; // 0.3-2.0
  cameraMode: CameraMode;
  invertCameraY: boolean;
  shiftLockEnabled: boolean;
  showFps: boolean;
  showBubbles: boolean;
  showNameplates: boolean;
  showChatBox: boolean;
  dynamicLightingEnabled: boolean;
  showTouchControls: boolean;
}

export const SETTINGS_STORAGE_KEY = 'dolox_settings_v1';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  volume: 80,
  muted: false,
  graphicsQuality: 'auto',
  shadowsEnabled: true,
  renderDistance: 245,
  fieldOfView: 70,
  cameraSensitivity: 1.0,
  cameraMode: 'classic',
  invertCameraY: false,
  shiftLockEnabled: true,
  showFps: false,
  showBubbles: true,
  showNameplates: true,
  showChatBox: true,
  dynamicLightingEnabled: true,
  showTouchControls: false
};

export interface ClientVersionInfo {
  build: string;
  engine: string;
  features: string;
}

export function getClientVersionInfo(year: RobloxYear): ClientVersionInfo {
  const table: Record<RobloxYear, ClientVersionInfo> = {
    2004: { build: 'DynaBlocks v0.2.1 Alpha', engine: 'Physics Sim 60Hz', features: 'Wireframe / Basic Bricks / No Combat' },
    2005: { build: 'DOLOX Beta v0.3.4', engine: 'Classic Studs v1', features: 'Building / GoBlocks Legacy / Leaderstats' },
    2006: { build: 'DOLOX Client v0.18', engine: 'BrickBattle v1', features: 'Swords & Rockets / Report Abuse / Vertical HP' },
    2007: { build: 'DOLOX Client v0.32', engine: 'OG Catalog v1', features: 'Safe Chat / Hats & T-Shirts / Fullscreen' },
    2008: { build: 'DOLOX Client v0.54', engine: 'Ogre Shadow v1', features: 'Real-Time Shadows / Shirts & Pants / Guests' },
    2009: { build: 'DOLOX Client v0.78', engine: 'CoreGui Classic', features: 'Horizontal Health / Gears / Terrain Studs' },
    2010: { build: 'DOLOX Client v0.96', engine: 'CoreGui v2', features: '3D Bubble Chat / Outlines / Classic Tools' },
    2011: { build: 'DOLOX Player v0.118', engine: 'ShiftLock v1', features: 'Shift-Lock Switch / Bevels / Bubble Chat' },
    2012: { build: 'DOLOX Player v0.142', engine: 'Social Core v1', features: 'Friend Requests / Shift-Lock / SmoothStuds' },
    2013: { build: 'DOLOX Player v0.168', engine: 'Voxel Lighting v1', features: 'Dynamic Lighting / Emotes / PointLights' },
    2014: { build: 'DOLOX Player v0.194', engine: 'Topbar Dark v1', features: 'Dance1–3 Emotes / Dark Topbar / Bubble Chat' },
    2015: { build: 'DOLOX Player v0.220', engine: 'R15 & Esc Menu', features: 'R15 Rig / Translucent Esc Menu / Full Settings' }
  };
  return table[year];
}

export function loadGameSettings(): GameSettings {
  const defaultTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);

  if (typeof window === 'undefined') {
    return { ...DEFAULT_GAME_SETTINGS, showTouchControls: defaultTouch };
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_GAME_SETTINGS, showTouchControls: defaultTouch };
    }
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const q = parsed.graphicsQuality;
    const cm = parsed.cameraMode;
    return {
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(100, Math.round(parsed.volume)))
          : DEFAULT_GAME_SETTINGS.volume,
      muted: Boolean(parsed.muted),
      graphicsQuality:
        q === 'low' || q === 'medium' || q === 'high' || q === 'auto'
          ? q
          : DEFAULT_GAME_SETTINGS.graphicsQuality,
      shadowsEnabled:
        typeof parsed.shadowsEnabled === 'boolean'
          ? parsed.shadowsEnabled
          : DEFAULT_GAME_SETTINGS.shadowsEnabled,
      renderDistance:
        typeof parsed.renderDistance === 'number' && Number.isFinite(parsed.renderDistance)
          ? Math.max(120, Math.min(500, Math.round(parsed.renderDistance)))
          : DEFAULT_GAME_SETTINGS.renderDistance,
      fieldOfView:
        typeof parsed.fieldOfView === 'number' && Number.isFinite(parsed.fieldOfView)
          ? Math.max(50, Math.min(100, Math.round(parsed.fieldOfView)))
          : DEFAULT_GAME_SETTINGS.fieldOfView,
      cameraSensitivity:
        typeof parsed.cameraSensitivity === 'number' && Number.isFinite(parsed.cameraSensitivity)
          ? Math.max(0.3, Math.min(2.0, Math.round(parsed.cameraSensitivity * 10) / 10))
          : DEFAULT_GAME_SETTINGS.cameraSensitivity,
      cameraMode: cm === 'classic' || cm === 'follow' ? cm : DEFAULT_GAME_SETTINGS.cameraMode,
      invertCameraY: Boolean(parsed.invertCameraY),
      shiftLockEnabled:
        typeof parsed.shiftLockEnabled === 'boolean'
          ? parsed.shiftLockEnabled
          : DEFAULT_GAME_SETTINGS.shiftLockEnabled,
      showFps: Boolean(parsed.showFps),
      showBubbles:
        typeof parsed.showBubbles === 'boolean'
          ? parsed.showBubbles
          : DEFAULT_GAME_SETTINGS.showBubbles,
      showNameplates:
        typeof parsed.showNameplates === 'boolean'
          ? parsed.showNameplates
          : DEFAULT_GAME_SETTINGS.showNameplates,
      showChatBox:
        typeof parsed.showChatBox === 'boolean'
          ? parsed.showChatBox
          : DEFAULT_GAME_SETTINGS.showChatBox,
      dynamicLightingEnabled:
        typeof parsed.dynamicLightingEnabled === 'boolean'
          ? parsed.dynamicLightingEnabled
          : DEFAULT_GAME_SETTINGS.dynamicLightingEnabled,
      showTouchControls:
        typeof parsed.showTouchControls === 'boolean'
          ? parsed.showTouchControls
          : defaultTouch
    };
  } catch {
    return { ...DEFAULT_GAME_SETTINGS, showTouchControls: defaultTouch };
  }
}

export function saveGameSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}
