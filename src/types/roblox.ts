import type {
  CustomHatStyle,
  CustomHairStyle,
  CustomGearStyle
} from '../data/customModelStyles';

export type { CustomHatStyle, CustomHairStyle, CustomGearStyle };

export type RobloxYear = 2004 | 2005 | 2006 | 2007 | 2008 | 2009 | 2010 | 2011 | 2012 | 2013 | 2014 | 2015;

export type ToolType = 
  | 'cursor' 
  | 'trowel' 
  | 'move' 
  | 'resize'
  | 'rotate'
  | 'delete' 
  | 'paint' 
  | 'sword' 
  | 'rocket' 
  | 'superball' 
  | 'slingshot' 
  | 'timebomb';

export type BrickSize = '1x1x1' | '2x2x1' | '2x4x1' | '4x4x1' | '4x2x2' | '8x8x1';

export type SurfaceType = 'studs' | 'inlets' | 'smooth' | 'universal' | 'wood' | 'slate' | 'neon';

export type BrickMeshType = 'block' | 'sphere' | 'cylinder' | 'cone' | 'wedge' | 'custom_obj';

export type TouchActionType =
  | 'kill'
  | 'jump'
  | 'speed'
  | 'heal'
  | 'checkpoint'
  | 'teleport'
  | 'collect'
  | 'spawn_car'
  | 'spawn_truck'
  | 'spawn_bus'
  | 'spawn_rocket'
  | 'spawn_plane'
  | 'give_sword'
  | 'give_rocket'
  | 'give_superball'
  | 'give_timebomb';

export interface VehicleHudState {
  nearbyVehicleId: string | null;
  nearbyLabel: string | null;
  nearbyKind: 'car' | 'truck' | 'bus' | 'rocket' | 'plane' | null;
  drivingVehicleId: string | null;
  drivingLabel: string | null;
  drivingKind: 'car' | 'truck' | 'bus' | 'rocket' | 'plane' | null;
  speedMph: number;
  altitude: number;
}

export type ViewMode = 'client' | 'studio' | 'xp' | 'win7' | 'win10' | 'website';

export interface BrickInstance {
  id: string;
  name?: string;
  x: number;
  y: number;
  z: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
  color: string;
  surface: SurfaceType;
  anchored: boolean;
  meshType?: BrickMeshType;
  meshObjText?: string;
  transparency?: number;
  isLava?: boolean;
  touchAction?: TouchActionType;
  stageNumber?: number;
  teleportTarget?: [number, number, number];
  velocity?: { x: number; y: number; z: number };
  rotVelocity?: { x: number; y: number; z: number };
}

export interface ClassicHat {
  id: string;
  name: string;
  introducedYear: number;
  priceTix: number;
  priceRobux: number;
  color: string;
  type:
    | 'hardhat'
    | 'tophat'
    | 'fedora'
    | 'domino'
    | 'valkyrie'
    | 'teapot'
    | 'shades'
    | 'sparkle'
    | 'cap'
    | 'cone'
    | 'wizard'
    | 'viking'
    | 'hair';
  description: string;
}

export type HeadType = 'ball' | 'peabrain';

export type FaceType =
  | 'defaultSmile'
  | 'classicOof'
  | 'cool'
  | 'vintageDyna'
  | 'epicFace'
  | 'chill'
  | 'sillyTongue'
  | 'stare';

export interface ClassicHead {
  id: HeadType;
  name: string;
  introducedYear: number;
  priceTix: number;
  priceRobux: number;
  description: string;
}

export interface CatalogShirt {
  id: string;
  name: string;
  creator: string;
  introducedYear: number;
  priceTix: number;
  priceRobux: number;
  primaryColor: string;
  accentColor: string;
  description: string;
}

export interface CatalogPants {
  id: string;
  name: string;
  creator: string;
  introducedYear: number;
  priceTix: number;
  priceRobux: number;
  primaryColor: string;
  accentColor: string;
  description: string;
}

export interface CatalogTShirt {
  id: string;
  name: string;
  creator: string;
  introducedYear: number;
  priceTix: number;
  priceRobux: number;
  badgeColor: string;
  description: string;
}

export interface CatalogFace {
  id: FaceType;
  name: string;
  introducedYear: number;
  priceTix: number;
  priceRobux: number;
  description: string;
}

export interface CatalogUgcItem {
  id: string;
  name: string;
  creator: string;
  slot: 'Head' | 'Back' | 'Shoulder';
  priceRobux: number;
  color: string;
  accentColor: string;
  description: string;
}

export type TorsoType = 'classic' | 'girl';

export type RigType = 'r6' | 'r15';

export type EmoteType = 'dance' | 'dance1' | 'dance2' | 'dance3' | 'cheer' | 'wave';

export interface AvatarColors {
  head: string;
  torso: string;
  leftArm: string;
  rightArm: string;
  leftLeg: string;
  rightLeg: string;
  equippedHatId?: string;
  equippedUgcId?: string;
  shirtId?: string;
  tshirtId?: string;
  pantsId?: string;
  customMeshId?: string;
  customGearId?: string;
  customFaceId?: string;
  faceType: FaceType;
  headType?: HeadType;
  torsoType?: TorsoType;
  rigType?: RigType;
}

export interface AvatarPreset {
  id: string;
  name: string;
  era: string;
  description: string;
  colors: AvatarColors;
}

export interface SavedAvatar {
  id: string;
  name: string;
  colors: AvatarColors;
}

export interface MapPreset {
  id: string;
  name: string;
  year: number;
  description: string;
  spawnPoint: [number, number, number];
  skyColor: string;
  fogColor: string;
  baseplateColor: string;
}

export interface DynamicLightingSettings {
  enabled: boolean;
  timeOfDay: number;       // 0..24 hours (14.2 = crisp afternoon sun)
  shadowSoftness: number;  // 0.5..5.0 PCF soft shadow radius
  exposure: number;        // 0.8..1.6 tone-mapping exposure
  pointLights: boolean;    // local glowing PointLights on neon/lava/torch parts
}

export interface YearEraData {
  year: RobloxYear;
  title: string;
  subtitle: string;
  codename: string;
  logoText: string;
  tixActive: boolean;
  robuxRate: string;
  topbarTheme: 'dynablocks' | 'beta2005' | 'classicBlue' | 'navyBlue' | 'darkTopbar';
  notableUpdates: string[];
  clientFeatures: string[];
  defaultMapId: string;
  quote: string;
  historicalForumPost: {
    author: string;
    badge: string;
    title: string;
    date: string;
    content: string;
  };
}

export type MembershipTier = 'None' | 'Builders Club' | 'Turbo BC' | 'Outrageous BC';

export interface RobloxAccount {
  id: string;
  username: string;
  email?: string;
  gender?: 'boy' | 'girl';
  birthday?: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  joinYear: RobloxYear;
  membership: MembershipTier;
  robux: number;
  tix: number;
  blurb: string;
  profileBannerUrl?: string;
  avatarColors: AvatarColors;
  stats: {
    knockouts: number;
    wipes: number;
  };
}

export type AccountSession = Omit<RobloxAccount, 'passwordHash' | 'salt'>;

export type GameGenre =
  | 'Obby'
  | 'Brickbattle'
  | 'Town & City'
  | 'Sandbox'
  | 'Adventure'
  | 'Physics Lab';

export interface PublishedGame {
  id: string;
  title: string;
  description: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  genre: GameGenre;
  skyColor: string;
  fogColor: string;
  skyPresetId?: string;
  baseplateColor: string;
  thumbnailDataUrl?: string;
  bricks: BrickInstance[];
  visits: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export type CustomAssetCategory = 'shirt' | 'tshirt' | 'pants' | 'mesh' | 'hat' | 'hair' | 'gear' | 'face';

export type CustomMeshPreset =
  | 'box'
  | 'sphere'
  | 'cylinder'
  | 'cone'
  | 'torus'
  | 'octahedron'
  | 'wings'
  | 'custom_obj';

// CustomHatStyle, CustomHairStyle, and CustomGearStyle are re-exported from ../data/customModelStyles

export interface CustomAssetItem {
  id: string;
  category: CustomAssetCategory;
  name: string;
  description: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  primaryColor: string;
  accentColor: string;
  imageDataUrl?: string;
  meshPreset?: CustomMeshPreset;
  meshObjText?: string;
  meshSlot?: 'Head' | 'Back' | 'Shoulder';
  hatStyle?: CustomHatStyle;
  hairStyle?: CustomHairStyle;
  gearStyle?: CustomGearStyle;
  priceRobux?: number;
  priceTix?: number;
  createdAt: string;
}

export type ToolboxModelCategory = 'models' | 'parts' | 'brickbattle' | 'obby' | 'buildings';

export interface PublishedToolboxModel {
  id: string;
  name: string;
  description: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  category: ToolboxModelCategory;
  previewColor: string;
  thumbnailDataUrl?: string;
  parts: Omit<BrickInstance, 'id'>[];
  createdAt: string;
}
