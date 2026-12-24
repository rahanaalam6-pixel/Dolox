import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import express from 'express';
import type { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { HAT_STYLE_IDS, HAIR_STYLE_IDS, GEAR_STYLE_IDS } from './src/data/customModelStyles.ts';

type RobloxYear = 2004 | 2005 | 2006 | 2007 | 2008 | 2009 | 2010 | 2011 | 2012 | 2013 | 2014 | 2015;

interface AvatarColorsPayload {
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
  faceType: string;
  headType?: string;
}

interface BrickPayload {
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
  surface: string;
  anchored: boolean;
  meshType?: string;
  meshObjText?: string;
  transparency?: number;
  isLava?: boolean;
  touchAction?: string;
  stageNumber?: number;
  teleportTarget?: [number, number, number];
}

type GameGenre = 'Obby' | 'Brickbattle' | 'Town & City' | 'Sandbox' | 'Adventure' | 'Physics Lab';

interface PublishedGamePayload {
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
  bricks: BrickPayload[];
  visits: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

type CustomAssetCategory = 'shirt' | 'tshirt' | 'pants' | 'mesh' | 'hat' | 'hair' | 'gear' | 'face';

interface CustomAssetPayload {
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
  meshPreset?: string;
  meshObjText?: string;
  meshSlot?: 'Head' | 'Back' | 'Shoulder';
  hatStyle?: string;
  hairStyle?: string;
  gearStyle?: string;
  priceRobux?: number;
  priceTix?: number;
  createdAt: string;
}

type ToolboxModelCategory = 'models' | 'parts' | 'brickbattle' | 'obby' | 'buildings';

interface PublishedToolboxModelPayload {
  id: string;
  name: string;
  description: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  category: ToolboxModelCategory;
  previewColor: string;
  thumbnailDataUrl?: string;
  parts: Array<Omit<BrickPayload, 'id'>>;
  createdAt: string;
}

interface ServerPlayer {
  id: string;
  username: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isJumping: boolean;
  activeTool: string;
  health: number;
  knockouts: number;
  wipes: number;
  avatarColors: AvatarColorsPayload;
  ws: WebSocket;
  deviceId?: string;
  isAlive: boolean;
  lastSlashAt: number;
  lastExplosionAt: number;
  respawnTimer: ReturnType<typeof setTimeout> | null;
}

interface ChatItem {
  id: string;
  senderId: string;
  sender: string;
  text: string;
  timestamp: number;
  system?: boolean;
}

interface RoomState {
  id: string;
  name: string;
  hostId: string;
  year: RobloxYear;
  mapId: string;
  isPublic: boolean;
  maxPlayers: number;
  createdAt: number;
  players: Map<string, ServerPlayer>;
  customBricks: Map<string, BrickPayload>;
  updatedBricks: Map<string, BrickPayload>;
  deletedBrickIds: Set<string>;
  chat: ChatItem[];
}

const roomPendingFriends = new Map<string, Set<string>>();
const roomFriendPairs = new Map<string, Set<string>>();

function getFriendPairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function getOrCreateSet(map: Map<string, Set<string>>, key: string): Set<string> {
  let set = map.get(key);
  if (!set) {
    set = new Set<string>();
    map.set(key, set);
  }
  return set;
}

interface ClientSocketMeta {
  clientId: string;
  roomId: string | null;
  isAlive: boolean;
}

const VALID_YEARS = new Set<number>([
  2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015
]);

const VALID_MAPS = new Set<string>([
  'dynablocks_grid',
  'classic_baseplate',
  'happy_home',
  'crossroads',
  'doomspire',
  'chaos_canyon',
  'sfoth',
  'mega_obby',
  'obby_100'
]);

const VALID_TOOLS = new Set<string>([
  'cursor',
  'trowel',
  'move',
  'resize',
  'rotate',
  'delete',
  'paint',
  'sword',
  'rocket',
  'superball',
  'slingshot',
  'timebomb'
]);

const VALID_SURFACES = new Set<string>([
  'studs',
  'inlets',
  'smooth',
  'universal',
  'wood',
  'slate',
  'neon'
]);

const VALID_MESH_TYPES = new Set<string>([
  'block',
  'sphere',
  'cylinder',
  'cone',
  'wedge',
  'custom_obj'
]);

const VALID_FACES = new Set<string>([
  'defaultSmile',
  'classicOof',
  'cool',
  'vintageDyna',
  'epicFace',
  'chill',
  'sillyTongue',
  'stare'
]);

const VALID_GENRES = new Set<string>([
  'Obby',
  'Brickbattle',
  'Town & City',
  'Sandbox',
  'Adventure',
  'Physics Lab'
]);

const MAX_ROOM_PLAYERS = 16;
const MAX_CUSTOM_BRICKS = 600;
const MAX_PUBLISHED_BRICKS = 1200;
const MAX_PUBLISHED_GAMES = 200;
const MAX_CUSTOM_ASSETS = 300;
const MAX_TOOLBOX_MODELS = 200;
const MAX_INVITE_KEYS = 500;
const MAX_PUBLIC_PROFILES = 300;
const MAX_PROFILE_BANNER_LENGTH = 600_000;
const MAX_FRIEND_CHAT_MESSAGES = 1000;
const PUBLISHED_GAMES_FILE = path.resolve(process.cwd(), '.dolox-published-games.json');
const CUSTOM_ASSETS_FILE = path.resolve(process.cwd(), '.dolox-custom-assets.json');
const TOOLBOX_MODELS_FILE = path.resolve(process.cwd(), '.dolox-toolbox-models.json');
const INVITE_KEYS_FILE = path.resolve(process.cwd(), '.dolox-invite-keys.json');
const PUBLIC_PROFILES_FILE = path.resolve(process.cwd(), '.dolox-profiles.json');
const FRIEND_CHAT_FILE = path.resolve(process.cwd(), '.dolox-friend-chat.json');
const BANNED_PLAYERS_FILE = path.resolve(process.cwd(), '.dolox-bans.json');
const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
const PORT = Number(process.env.PORT) || 3000;

interface BanRecord {
  username: string;
  deviceId?: string;
  reason: string;
  details?: string;
  reportedBy?: string;
  bannedAt: number;
  banUntil: number;
  durationLabel: string;
}

const bannedPlayers = new Map<string, BanRecord>();
const DOLOX_OWNER_USERNAMES = new Set<string>(['abdulaziz', 'abdulaziz9022', 'builderman']);

function isDoloxOwner(username?: string): boolean {
  return typeof username === 'string' && DOLOX_OWNER_USERNAMES.has(username.trim().toLowerCase());
}

function stripAvatarForBan(colors: AvatarColorsPayload): AvatarColorsPayload {
  return {
    ...colors,
    equippedHatId: undefined,
    equippedUgcId: undefined,
    shirtId: undefined,
    tshirtId: undefined,
    pantsId: undefined,
    customGearId: undefined
  };
}

function sanitizeDeviceId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function sanitizeText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);
}

function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return out;
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function sanitizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw)) {
    return raw.toLowerCase();
  }
  return fallback;
}

function sanitizeOptId(raw: unknown, maxLen = 36): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || undefined;
}

function sanitizeDataImageUrl(raw: unknown, maxLen = 600000): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) return undefined;
  if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

function sanitizeAvatarColors(raw: unknown): AvatarColorsPayload {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const face = typeof src.faceType === 'string' && VALID_FACES.has(src.faceType)
    ? src.faceType
    : 'defaultSmile';
  return {
    head: sanitizeHexColor(src.head, '#f5cd2f'),
    torso: sanitizeHexColor(src.torso, '#0d69ac'),
    leftArm: sanitizeHexColor(src.leftArm, '#f5cd2f'),
    rightArm: sanitizeHexColor(src.rightArm, '#f5cd2f'),
    leftLeg: sanitizeHexColor(src.leftLeg, '#4b974b'),
    rightLeg: sanitizeHexColor(src.rightLeg, '#4b974b'),
    equippedHatId: sanitizeOptId(src.equippedHatId),
    equippedUgcId: sanitizeOptId(src.equippedUgcId),
    shirtId: sanitizeOptId(src.shirtId),
    tshirtId: sanitizeOptId(src.tshirtId),
    pantsId: sanitizeOptId(src.pantsId),
    customMeshId: sanitizeOptId(src.customMeshId),
    customGearId: sanitizeOptId(src.customGearId),
    customFaceId: sanitizeOptId(src.customFaceId),
    faceType: face,
    headType: src.headType === 'peabrain' ? 'peabrain' : undefined
  };
}

function sanitizeBrick(raw: unknown): BrickPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const id = sanitizeOptId(src.id, 64);
  if (!id) return null;

  const sizeX = clampNum(src.sizeX, 0.5, 64, 2);
  const sizeY = clampNum(src.sizeY, 0.5, 64, 1);
  const sizeZ = clampNum(src.sizeZ, 0.5, 64, 4);
  const surface = typeof src.surface === 'string' && VALID_SURFACES.has(src.surface)
    ? src.surface
    : 'studs';

  const brick: BrickPayload = {
    id,
    name: sanitizeText(src.name, 40, 'Part'),
    x: clampNum(src.x, -512, 512, 0),
    y: clampNum(src.y, -40, 256, 1),
    z: clampNum(src.z, -512, 512, 0),
    sizeX,
    sizeY,
    sizeZ,
    color: sanitizeHexColor(src.color, '#c4281c'),
    surface,
    anchored: typeof src.anchored === 'boolean' ? src.anchored : true
  };

  if (typeof src.rotX === 'number' && Number.isFinite(src.rotX) && src.rotX !== 0) {
    brick.rotX = Math.round(clampNum(src.rotX, -360, 360, 0) * 100) / 100;
  }
  if (typeof src.rotY === 'number' && Number.isFinite(src.rotY) && src.rotY !== 0) {
    brick.rotY = Math.round(clampNum(src.rotY, -360, 360, 0) * 100) / 100;
  }
  if (typeof src.rotZ === 'number' && Number.isFinite(src.rotZ) && src.rotZ !== 0) {
    brick.rotZ = Math.round(clampNum(src.rotZ, -360, 360, 0) * 100) / 100;
  }

  if (typeof src.meshType === 'string' && VALID_MESH_TYPES.has(src.meshType)) {
    brick.meshType = src.meshType;
  }
  const cleanBrickObj = sanitizeObjText(src.meshObjText);
  if (cleanBrickObj) {
    brick.meshObjText = cleanBrickObj;
  }
  if (typeof src.transparency === 'number' && Number.isFinite(src.transparency)) {
    brick.transparency = clampNum(src.transparency, 0, 0.95, 0);
  }
  if (typeof src.isLava === 'boolean') {
    brick.isLava = src.isLava;
  }
  if (typeof src.touchAction === 'string') {
    const allowedActions = new Set([
      'kill',
      'jump',
      'speed',
      'heal',
      'checkpoint',
      'teleport',
      'collect',
      'spawn_car',
      'spawn_truck',
      'spawn_bus',
      'spawn_rocket',
      'spawn_plane',
      'give_sword',
      'give_rocket',
      'give_superball',
      'give_timebomb'
    ]);
    if (allowedActions.has(src.touchAction)) {
      brick.touchAction = src.touchAction;
    }
  }
  if (typeof src.stageNumber === 'number' && Number.isFinite(src.stageNumber)) {
    brick.stageNumber = Math.max(1, Math.min(1000, Math.round(src.stageNumber)));
  }
  if (Array.isArray(src.teleportTarget) && src.teleportTarget.length === 3) {
    brick.teleportTarget = [
      clampNum(src.teleportTarget[0], -512, 512, 0),
      clampNum(src.teleportTarget[1], -40, 256, 3),
      clampNum(src.teleportTarget[2], -512, 512, 0)
    ];
  }
  return brick;
}

function isPublishedGameId(raw: unknown): raw is string {
  return typeof raw === 'string' && /^pub_[a-zA-Z0-9_-]{3,48}$/.test(raw);
}

function sanitizePublishedGame(raw: unknown, existing?: PublishedGamePayload): PublishedGamePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const rawId = typeof src.id === 'string' ? src.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) : '';
  const id = isPublishedGameId(rawId)
    ? rawId
    : existing?.id || `pub_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;

  const title = sanitizeText(src.title, 48, 'Untitled Place');
  const description = sanitizeText(src.description, 240, 'A custom DOLOX place built in Studio.');
  const creator = sanitizeText(src.creator, 24, 'Player1');
  const creatorId = sanitizeOptId(src.creatorId, 48);
  const year = sanitizeYear(src.year, 2007);
  const genre = (typeof src.genre === 'string' && VALID_GENRES.has(src.genre)
    ? src.genre
    : 'Sandbox') as GameGenre;

  const rawBricks = Array.isArray(src.bricks) ? src.bricks.slice(0, MAX_PUBLISHED_BRICKS) : [];
  const bricks: BrickPayload[] = [];
  for (const item of rawBricks) {
    const clean = sanitizeBrick(item);
    if (clean) bricks.push(clean);
  }

  const nowIso = new Date().toISOString();
  const thumbnailDataUrl =
    src.thumbnailDataUrl === null
      ? undefined
      : sanitizeDataImageUrl(src.thumbnailDataUrl) ?? existing?.thumbnailDataUrl;

  return {
    id,
    title,
    description,
    creator,
    creatorId,
    year,
    genre,
    skyColor: sanitizeHexColor(src.skyColor, '#5c94cc'),
    fogColor: sanitizeHexColor(src.fogColor, '#a8d2ff'),
    skyPresetId:
      typeof src.skyPresetId === 'string' && /^[a-z0-9_]{3,40}$/.test(src.skyPresetId)
        ? src.skyPresetId
        : undefined,
    baseplateColor: sanitizeHexColor(src.baseplateColor, '#3c7a2b'),
    thumbnailDataUrl,
    bricks,
    visits: existing ? existing.visits : clampNum(src.visits, 0, 10000000, 0),
    likes: existing ? existing.likes : clampNum(src.likes, 0, 10000000, 1),
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso
  };
}

const VALID_ASSET_CATEGORIES = new Set<string>(['shirt', 'tshirt', 'pants', 'mesh', 'hat', 'hair', 'gear', 'face']);
const VALID_MESH_PRESETS = new Set<string>(['box', 'sphere', 'cylinder', 'cone', 'torus', 'octahedron', 'wings', 'custom_obj']);
const VALID_HAT_STYLES = new Set<string>(HAT_STYLE_IDS);
const VALID_HAIR_STYLES = new Set<string>(HAIR_STYLE_IDS);
const VALID_GEAR_STYLES = new Set<string>(GEAR_STYLE_IDS);

function isCustomAssetId(raw: unknown): raw is string {
  return typeof raw === 'string' && /^cust_[a-zA-Z0-9_-]{3,48}$/.test(raw);
}

function sanitizeObjText(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const lines = raw
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => /^(v|vt|vn|f)\s+[0-9eE.+\-\s/]+$/.test(l))
    .slice(0, 1600);
  if (lines.length < 4) return undefined;
  return lines.join('\n').slice(0, 48000);
}

function sanitizeAssetPrice(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(1000000, Math.floor(num));
}

function sanitizeCustomAsset(raw: unknown): CustomAssetPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const category = typeof src.category === 'string' && VALID_ASSET_CATEGORIES.has(src.category)
    ? (src.category as CustomAssetCategory)
    : null;
  if (!category) return null;

  const rawId = typeof src.id === 'string' ? src.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) : '';
  const id = isCustomAssetId(rawId)
    ? rawId
    : `cust_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;

  const yearNum = Number(src.year);
  const year = (yearNum >= 2008 && yearNum <= 2015 ? yearNum : 2008) as RobloxYear;
  const slot = src.meshSlot === 'Head' || src.meshSlot === 'Back' || src.meshSlot === 'Shoulder'
    ? src.meshSlot
    : 'Head';

  return {
    id,
    category,
    name: sanitizeText(src.name, 48, `Custom ${category}`),
    description: sanitizeText(src.description, 160, `Uploaded in DOLOX ${year}`),
    creator: sanitizeText(src.creator, 24, 'Player1'),
    creatorId: sanitizeOptId(src.creatorId, 48),
    year,
    primaryColor: sanitizeHexColor(src.primaryColor, '#0d69ac'),
    accentColor: sanitizeHexColor(src.accentColor, '#f5cd2f'),
    imageDataUrl: sanitizeDataImageUrl(src.imageDataUrl, 450000),
    meshPreset: typeof src.meshPreset === 'string' && VALID_MESH_PRESETS.has(src.meshPreset)
      ? src.meshPreset
      : undefined,
    meshObjText: sanitizeObjText(src.meshObjText),
    meshSlot: category === 'mesh' ? slot : undefined,
    hatStyle: typeof src.hatStyle === 'string' && VALID_HAT_STYLES.has(src.hatStyle)
      ? src.hatStyle
      : undefined,
    hairStyle: typeof src.hairStyle === 'string' && VALID_HAIR_STYLES.has(src.hairStyle)
      ? src.hairStyle
      : undefined,
    gearStyle: typeof src.gearStyle === 'string' && VALID_GEAR_STYLES.has(src.gearStyle)
      ? src.gearStyle
      : undefined,
    priceRobux: sanitizeAssetPrice(src.priceRobux),
    priceTix: sanitizeAssetPrice(src.priceTix),
    createdAt: typeof src.createdAt === 'string' ? src.createdAt.slice(0, 40) : new Date().toISOString()
  };
}

const VALID_TOOLBOX_CATEGORIES = new Set<string>(['models', 'parts', 'brickbattle', 'obby', 'buildings']);

function isToolboxModelId(raw: unknown): raw is string {
  return typeof raw === 'string' && /^tb_pub_[a-zA-Z0-9_-]{3,48}$/.test(raw);
}

function sanitizeToolboxModel(raw: unknown): PublishedToolboxModelPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const rawId = typeof src.id === 'string' ? src.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) : '';
  const id = isToolboxModelId(rawId)
    ? rawId
    : `tb_pub_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;

  const category = (
    typeof src.category === 'string' && VALID_TOOLBOX_CATEGORIES.has(src.category)
      ? src.category
      : 'models'
  ) as ToolboxModelCategory;

  const rawParts = Array.isArray(src.parts) ? src.parts.slice(0, 180) : [];
  const parts: Array<Omit<BrickPayload, 'id'>> = [];
  for (let i = 0; i < rawParts.length; i++) {
    const entry = rawParts[i];
    if (!entry || typeof entry !== 'object') continue;
    const clean = sanitizeBrick({ ...(entry as Record<string, unknown>), id: `tb_part_${i}` });
    if (clean) {
      const { id: _ignored, ...rest } = clean;
      parts.push(rest);
    }
  }
  if (parts.length === 0) return null;

  return {
    id,
    name: sanitizeText(src.name, 48, 'Player Model'),
    description: sanitizeText(src.description, 180, 'Published Toolbox model in DOLOX Studio.'),
    creator: sanitizeText(src.creator, 24, 'Player1'),
    creatorId: sanitizeOptId(src.creatorId, 48),
    year: sanitizeYear(src.year, 2008),
    category,
    previewColor: sanitizeHexColor(src.previewColor, parts[0]?.color || '#0d69ac'),
    thumbnailDataUrl: sanitizeDataImageUrl(src.thumbnailDataUrl, 450000),
    parts,
    createdAt: typeof src.createdAt === 'string' ? src.createdAt.slice(0, 40) : new Date().toISOString()
  };
}

function sanitizeYear(raw: unknown, fallback: RobloxYear = 2007): RobloxYear {
  const num = Number(raw);
  if (VALID_YEARS.has(num)) return num as RobloxYear;
  return fallback;
}

function sanitizeMapId(raw: unknown, year: RobloxYear): string {
  if (typeof raw === 'string' && (VALID_MAPS.has(raw) || isPublishedGameId(raw))) return raw;
  if (year === 2004) return 'dynablocks_grid';
  if (year === 2005) return 'classic_baseplate';
  if (year <= 2007) return 'happy_home';
  if (year <= 2008) return 'crossroads';
  if (year <= 2011) return 'doomspire';
  return 'chaos_canyon';
}

function serializePlayer(p: ServerPlayer) {
  return {
    id: p.id,
    username: p.username,
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    isMoving: p.isMoving,
    isJumping: p.isJumping,
    activeTool: p.activeTool,
    health: p.health,
    knockouts: p.knockouts,
    wipes: p.wipes,
    avatarColors: p.avatarColors
  };
}

const rooms = new Map<string, RoomState>();
const socketMeta = new Map<WebSocket, ClientSocketMeta>();
const publishedGames = new Map<string, PublishedGamePayload>();
const customAssets = new Map<string, CustomAssetPayload>();
const publishedToolboxModels = new Map<string, PublishedToolboxModelPayload>();

interface InviteKeyPayload {
  code: string;
  creator: string;
  creatorId?: string;
  label?: string;
  maxUses: number;
  uses: number;
  redeemedBy: string[];
  createdAt: string;
}

const INVITE_KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_KEY_REGEX = /^DOLOX-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const inviteKeys = new Map<string, InviteKeyPayload>();

function normalizeInviteKeyCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase();
}

function generateInviteKeyCode(): string {
  const bytes = crypto.randomBytes(8);
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += INVITE_KEY_ALPHABET[bytes[i] % INVITE_KEY_ALPHABET.length];
    part2 += INVITE_KEY_ALPHABET[bytes[i + 4] % INVITE_KEY_ALPHABET.length];
  }
  return `DOLOX-${part1}-${part2}`;
}

function sanitizeInviteKey(raw: unknown): InviteKeyPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const code = normalizeInviteKeyCode(obj.code);
  if (!INVITE_KEY_REGEX.test(code)) return null;
  const creator = typeof obj.creator === 'string' ? obj.creator.trim().slice(0, 32) : '';
  if (!creator) return null;
  const creatorId =
    typeof obj.creatorId === 'string' && obj.creatorId.trim()
      ? obj.creatorId.trim().slice(0, 64)
      : undefined;
  const label =
    typeof obj.label === 'string' && obj.label.trim()
      ? obj.label.trim().slice(0, 48)
      : undefined;
  const maxUsesRaw = Number(obj.maxUses);
  const maxUses = Number.isFinite(maxUsesRaw)
    ? Math.max(1, Math.min(100, Math.floor(maxUsesRaw)))
    : 1;
  const usesRaw = Number(obj.uses);
  const uses = Number.isFinite(usesRaw)
    ? Math.max(0, Math.min(maxUses, Math.floor(usesRaw)))
    : 0;
  const redeemedBy = Array.isArray(obj.redeemedBy)
    ? obj.redeemedBy
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .map(u => u.trim().slice(0, 32))
        .slice(0, 100)
    : [];
  const createdAt =
    typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
      ? obj.createdAt
      : new Date().toISOString();

  return {
    code,
    creator,
    ...(creatorId ? { creatorId } : {}),
    ...(label ? { label } : {}),
    maxUses,
    uses,
    redeemedBy,
    createdAt
  };
}

function loadInviteKeysFromDisk() {
  try {
    if (!fs.existsSync(INVITE_KEYS_FILE)) return;
    const raw = fs.readFileSync(INVITE_KEYS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      const clean = sanitizeInviteKey(entry);
      if (clean) inviteKeys.set(clean.code, clean);
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function saveInviteKeysToDisk() {
  try {
    const list = Array.from(inviteKeys.values())
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, MAX_INVITE_KEYS);
    fs.writeFileSync(INVITE_KEYS_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

function loadPublishedGamesFromDisk() {
  try {
    if (!fs.existsSync(PUBLISHED_GAMES_FILE)) return;
    const raw = fs.readFileSync(PUBLISHED_GAMES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      const clean = sanitizePublishedGame(entry);
      if (clean) publishedGames.set(clean.id, clean);
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function savePublishedGamesToDisk() {
  try {
    const list = Array.from(publishedGames.values())
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      .slice(0, MAX_PUBLISHED_GAMES);
    fs.writeFileSync(PUBLISHED_GAMES_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors in ephemeral containers
  }
}

function loadCustomAssetsFromDisk() {
  try {
    if (!fs.existsSync(CUSTOM_ASSETS_FILE)) return;
    const raw = fs.readFileSync(CUSTOM_ASSETS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      const clean = sanitizeCustomAsset(entry);
      if (clean) customAssets.set(clean.id, clean);
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function saveCustomAssetsToDisk() {
  try {
    const list = Array.from(customAssets.values())
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, MAX_CUSTOM_ASSETS);
    fs.writeFileSync(CUSTOM_ASSETS_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

function loadToolboxModelsFromDisk() {
  try {
    if (!fs.existsSync(TOOLBOX_MODELS_FILE)) return;
    const raw = fs.readFileSync(TOOLBOX_MODELS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      const clean = sanitizeToolboxModel(entry);
      if (clean) publishedToolboxModels.set(clean.id, clean);
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function saveToolboxModelsToDisk() {
  try {
    const list = Array.from(publishedToolboxModels.values())
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, MAX_TOOLBOX_MODELS);
    fs.writeFileSync(TOOLBOX_MODELS_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

interface PublicProfilePayload {
  username: string;
  userId?: string;
  bio?: string;
  profileBannerUrl?: string;
  membership?: string;
  joinYear?: number;
  avatarColors: AvatarColorsPayload;
  knockouts: number;
  wipes: number;
  updatedAt: string;
}

const SAFE_BANNER_DATA_URL_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ALLOWED_MEMBERSHIPS = new Set(['None', 'Builders Club', 'Turbo BC', 'Outrageous BC']);
const publicProfiles = new Map<string, PublicProfilePayload>();

function sanitizeProfileHexColor(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && SAFE_HEX_COLOR_RE.test(raw.trim()) ? raw.trim() : fallback;
}

function sanitizePublicProfile(raw: unknown, usernameOverride?: string): PublicProfilePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const username = (typeof usernameOverride === 'string' ? usernameOverride : typeof obj.username === 'string' ? obj.username : '')
    .trim()
    .slice(0, 32);
  if (!username) return null;

  const userId =
    typeof obj.userId === 'string' && obj.userId.trim() ? obj.userId.trim().slice(0, 64) : undefined;
  const bio =
    typeof obj.bio === 'string' && obj.bio.trim() ? obj.bio.trim().slice(0, 200) : undefined;

  let profileBannerUrl: string | undefined;
  if (typeof obj.profileBannerUrl === 'string') {
    const trimmed = obj.profileBannerUrl.trim();
    if (trimmed.length > 0 && trimmed.length <= MAX_PROFILE_BANNER_LENGTH && SAFE_BANNER_DATA_URL_RE.test(trimmed)) {
      profileBannerUrl = trimmed;
    }
  }

  const membership =
    typeof obj.membership === 'string' && ALLOWED_MEMBERSHIPS.has(obj.membership)
      ? obj.membership
      : undefined;

  const joinYearRaw = Number(obj.joinYear);
  const joinYear =
    Number.isFinite(joinYearRaw) && joinYearRaw >= 2004 && joinYearRaw <= 2015
      ? Math.floor(joinYearRaw)
      : undefined;

  const rawAvatar = obj.avatarColors && typeof obj.avatarColors === 'object' ? (obj.avatarColors as Record<string, unknown>) : {};
  const avatarColors: AvatarColorsPayload = {
    head: sanitizeProfileHexColor(rawAvatar.head, '#f5cd2f'),
    torso: sanitizeProfileHexColor(rawAvatar.torso, '#0d69ab'),
    leftArm: sanitizeProfileHexColor(rawAvatar.leftArm, '#f5cd2f'),
    rightArm: sanitizeProfileHexColor(rawAvatar.rightArm, '#f5cd2f'),
    leftLeg: sanitizeProfileHexColor(rawAvatar.leftLeg, '#4b974a'),
    rightLeg: sanitizeProfileHexColor(rawAvatar.rightLeg, '#4b974a'),
    faceType: typeof rawAvatar.faceType === 'string' ? rawAvatar.faceType.slice(0, 32) : 'classic',
    ...(typeof rawAvatar.headType === 'string' ? { headType: rawAvatar.headType.slice(0, 32) } : {}),
    ...(typeof rawAvatar.equippedHatId === 'string' ? { equippedHatId: rawAvatar.equippedHatId.slice(0, 64) } : {}),
    ...(typeof rawAvatar.equippedUgcId === 'string' ? { equippedUgcId: rawAvatar.equippedUgcId.slice(0, 64) } : {}),
    ...(typeof rawAvatar.shirtId === 'string' ? { shirtId: rawAvatar.shirtId.slice(0, 64) } : {}),
    ...(typeof rawAvatar.tshirtId === 'string' ? { tshirtId: rawAvatar.tshirtId.slice(0, 64) } : {}),
    ...(typeof rawAvatar.pantsId === 'string' ? { pantsId: rawAvatar.pantsId.slice(0, 64) } : {}),
    ...(typeof rawAvatar.customGearId === 'string' ? { customGearId: rawAvatar.customGearId.slice(0, 64) } : {})
  };

  const koRaw = Number(obj.knockouts);
  const knockouts = Number.isFinite(koRaw) ? Math.max(0, Math.min(999999, Math.floor(koRaw))) : 0;
  const wipeRaw = Number(obj.wipes);
  const wipes = Number.isFinite(wipeRaw) ? Math.max(0, Math.min(999999, Math.floor(wipeRaw))) : 0;
  const updatedAt =
    typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
      ? obj.updatedAt
      : new Date().toISOString();

  return {
    username,
    ...(userId ? { userId } : {}),
    ...(bio ? { bio } : {}),
    ...(profileBannerUrl ? { profileBannerUrl } : {}),
    ...(membership ? { membership } : {}),
    ...(joinYear ? { joinYear } : {}),
    avatarColors,
    knockouts,
    wipes,
    updatedAt
  };
}

function loadPublicProfilesFromDisk() {
  try {
    if (!fs.existsSync(PUBLIC_PROFILES_FILE)) return;
    const raw = fs.readFileSync(PUBLIC_PROFILES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      const clean = sanitizePublicProfile(entry);
      if (clean) publicProfiles.set(clean.username.toLowerCase(), clean);
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function savePublicProfilesToDisk() {
  try {
    const list = Array.from(publicProfiles.values())
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      .slice(0, MAX_PUBLIC_PROFILES);
    fs.writeFileSync(PUBLIC_PROFILES_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

interface FriendChatMessagePayload {
  id: string;
  roomKey: string;
  from: string;
  to: string;
  text: string;
  createdAt: string;
}

const friendChatMessages: FriendChatMessagePayload[] = [];

function makeFriendChatRoomKey(userA: string, userB: string): string {
  return [userA.trim().toLowerCase(), userB.trim().toLowerCase()].sort().join('::');
}

function sanitizeFriendChatMessage(raw: unknown): FriendChatMessagePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const from = typeof obj.from === 'string' ? obj.from.trim().slice(0, 32) : '';
  const to = typeof obj.to === 'string' ? obj.to.trim().slice(0, 32) : '';
  const text = typeof obj.text === 'string' ? obj.text.trim().slice(0, 300) : '';
  if (!from || !to || !text) return null;
  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.trim().slice(0, 64)
      : crypto.randomUUID();
  const createdAt =
    typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
      ? obj.createdAt
      : new Date().toISOString();
  return {
    id,
    roomKey: makeFriendChatRoomKey(from, to),
    from,
    to,
    text,
    createdAt
  };
}

function loadFriendChatFromDisk() {
  try {
    if (!fs.existsSync(FRIEND_CHAT_FILE)) return;
    const raw = fs.readFileSync(FRIEND_CHAT_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const entry of parsed) {
      const clean = sanitizeFriendChatMessage(entry);
      if (clean) friendChatMessages.push(clean);
    }
    if (friendChatMessages.length > MAX_FRIEND_CHAT_MESSAGES) {
      friendChatMessages.splice(0, friendChatMessages.length - MAX_FRIEND_CHAT_MESSAGES);
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function saveFriendChatToDisk() {
  try {
    const trimmed = friendChatMessages.slice(-MAX_FRIEND_CHAT_MESSAGES);
    fs.writeFileSync(FRIEND_CHAT_FILE, JSON.stringify(trimmed, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

loadPublishedGamesFromDisk();
loadCustomAssetsFromDisk();
loadToolboxModelsFromDisk();
loadInviteKeysFromDisk();
loadPublicProfilesFromDisk();
loadFriendChatFromDisk();

const UNBANNED_ACCOUNTS = new Set<string>(['abdulaziz9022']);

function loadBansFromDisk() {
  try {
    if (!fs.existsSync(BANNED_PLAYERS_FILE)) return;
    const raw = fs.readFileSync(BANNED_PLAYERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    const now = Date.now();
    let purged = false;
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry.username === 'string' &&
        typeof entry.banUntil === 'number' &&
        entry.banUntil > now
      ) {
        const cleanName = sanitizeText(entry.username, 24, 'Player');
        if (isDoloxOwner(cleanName) || UNBANNED_ACCOUNTS.has(cleanName.toLowerCase())) {
          purged = true;
          continue;
        }
        bannedPlayers.set(cleanName.toLowerCase(), {
          username: cleanName,
          deviceId: typeof entry.deviceId === 'string' ? sanitizeDeviceId(entry.deviceId) || undefined : undefined,
          reason: sanitizeText(entry.reason, 80, 'Rule Violation'),
          details: typeof entry.details === 'string' ? sanitizeText(entry.details, 200) : undefined,
          reportedBy: typeof entry.reportedBy === 'string' ? sanitizeText(entry.reportedBy, 24) : undefined,
          bannedAt: typeof entry.bannedAt === 'number' ? entry.bannedAt : now,
          banUntil: entry.banUntil,
          durationLabel: '1 Month (30 Days)'
        });
      }
    }
    if (purged) saveBansToDisk();
  } catch {
    // Ignore corrupt bans file
  }
}

function saveBansToDisk() {
  try {
    const now = Date.now();
    const list = Array.from(bannedPlayers.values()).filter(b => b.banUntil > now);
    fs.writeFileSync(BANNED_PLAYERS_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors
  }
}

function getActiveBan(username?: string, _deviceId?: string): BanRecord | null {
  if (isDoloxOwner(username)) return null;
  const now = Date.now();
  const nameKey = typeof username === 'string' ? username.trim().toLowerCase() : '';
  if (!nameKey) return null;
  const byName = bannedPlayers.get(nameKey);
  if (!byName) return null;
  if (now >= byName.banUntil) {
    bannedPlayers.delete(nameKey);
    saveBansToDisk();
    return null;
  }
  return byName;
}

loadBansFromDisk();

function getPublicRoomSummaries() {
  const list = Array.from(rooms.values())
    .filter(r => r.isPublic && r.players.size > 0)
    .map(r => {
      const host = r.players.get(r.hostId);
      const firstPlayer = r.players.values().next().value as ServerPlayer | undefined;
      return {
        id: r.id,
        name: r.name,
        hostName: host?.username || firstPlayer?.username || 'Host',
        year: r.year,
        mapId: r.mapId,
        playerCount: r.players.size,
        maxPlayers: r.maxPlayers
      };
    });

  list.sort((a, b) => b.playerCount - a.playerCount);
  return list;
}

function sendJson(ws: WebSocket, type: string, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type, payload }));
  }
}

function broadcastRoom(room: RoomState, type: string, payload: unknown, excludeId?: string) {
  const serialized = JSON.stringify({ type, payload });
  for (const player of room.players.values()) {
    if (excludeId && player.id === excludeId) continue;
    if (player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(serialized);
    }
  }
}

function appendSystemChat(room: RoomState, text: string) {
  const item: ChatItem = {
    id: `sys_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    senderId: 'system',
    sender: 'Server',
    text,
    timestamp: Date.now(),
    system: true
  };
  room.chat.push(item);
  if (room.chat.length > 40) {
    room.chat.splice(0, room.chat.length - 40);
  }
  broadcastRoom(room, 'chat:message', item);
}

function leaveCurrentRoom(ws: WebSocket) {
  const meta = socketMeta.get(ws);
  if (!meta || !meta.roomId) return;

  const room = rooms.get(meta.roomId);
  meta.roomId = null;
  if (!room) return;

  const player = room.players.get(meta.clientId);
  if (!player) return;

  if (player.respawnTimer) {
    clearTimeout(player.respawnTimer);
    player.respawnTimer = null;
  }

  room.players.delete(meta.clientId);

  const pendingSet = roomPendingFriends.get(room.id);
  if (pendingSet) {
    for (const key of Array.from(pendingSet)) {
      const [fromId, toId] = key.split('->');
      if (fromId === meta.clientId || toId === meta.clientId) {
        pendingSet.delete(key);
      }
    }
  }
  const friendSet = roomFriendPairs.get(room.id);
  if (friendSet) {
    for (const key of Array.from(friendSet)) {
      const [a, b] = key.split('|');
      if (a === meta.clientId || b === meta.clientId) {
        friendSet.delete(key);
      }
    }
  }

  if (room.players.size === 0) {
    rooms.delete(room.id);
    roomPendingFriends.delete(room.id);
    roomFriendPairs.delete(room.id);
    return;
  }

  if (room.hostId === meta.clientId) {
    const nextHost = room.players.values().next().value as ServerPlayer | undefined;
    if (nextHost) {
      room.hostId = nextHost.id;
      broadcastRoom(room, 'room:meta', {
        hostId: room.hostId,
        year: room.year,
        mapId: room.mapId,
        name: room.name
      });
    }
  }

  broadcastRoom(room, 'player:left', { playerId: meta.clientId });
  appendSystemChat(room, `${player.username} left the server.`);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  let wssRef: WebSocketServer | null = null;
  const broadcastAllClients = (type: string, payload: unknown) => {
    if (!wssRef) return;
    const serialized = JSON.stringify({ type, payload });
    for (const client of wssRef.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    let totalPlayers = 0;
    for (const r of rooms.values()) totalPlayers += r.players.size;
    res.json({
      ok: true,
      rooms: rooms.size,
      players: totalPlayers,
      games: publishedGames.size,
      assets: customAssets.size,
      toolboxModels: publishedToolboxModels.size
    });
  });

  app.get('/api/rooms', (_req: Request, res: Response) => {
    res.json({ rooms: getPublicRoomSummaries() });
  });

  app.get('/api/ban-status', (req: Request, res: Response) => {
    const username = typeof req.query.username === 'string' ? req.query.username : '';
    const deviceId = typeof req.query.deviceId === 'string' ? req.query.deviceId : '';
    const ban = getActiveBan(username, deviceId);
    res.json({ banned: Boolean(ban), ban });
  });

  app.get('/api/games', (_req: Request, res: Response) => {
    const games = Array.from(publishedGames.values()).sort(
      (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
    );
    res.json({ games });
  });

  app.get('/api/games/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    const game = isPublishedGameId(id) ? publishedGames.get(id) : undefined;
    if (!game) {
      res.status(404).json({ error: 'Published game not found.' });
      return;
    }
    res.json({ game });
  });

  app.post('/api/games', (req: Request, res: Response) => {
    const reqId = typeof req.body?.id === 'string' ? req.body.id : '';
    const existing = isPublishedGameId(reqId) ? publishedGames.get(reqId) : undefined;
    const game = sanitizePublishedGame(req.body, existing);
    if (!game) {
      res.status(400).json({ error: 'Invalid game payload.' });
      return;
    }
    if (!publishedGames.has(game.id) && publishedGames.size >= MAX_PUBLISHED_GAMES) {
      const oldest = Array.from(publishedGames.values()).sort(
        (a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt)
      )[0];
      if (oldest) publishedGames.delete(oldest.id);
    }
    publishedGames.set(game.id, game);
    savePublishedGamesToDisk();
    broadcastAllClients('catalog:game_published', { game });
    res.json({ game });
  });

  app.patch('/api/games/:id/thumbnail', (req: Request, res: Response) => {
    const id = req.params.id;
    const existing = isPublishedGameId(id) ? publishedGames.get(id) : undefined;
    if (!existing) {
      res.status(404).json({ error: 'Published game not found.' });
      return;
    }
    const cleanThumb = sanitizeDataImageUrl(req.body?.thumbnailDataUrl, 600000);
    if (!cleanThumb) {
      res.status(400).json({ error: 'Invalid image thumbnail payload.' });
      return;
    }
    const updated: PublishedGamePayload = {
      ...existing,
      thumbnailDataUrl: cleanThumb,
      updatedAt: new Date().toISOString()
    };
    publishedGames.set(existing.id, updated);
    savePublishedGamesToDisk();
    broadcastAllClients('catalog:game_published', { game: updated });
    res.json({ game: updated });
  });

  app.post('/api/games/:id/visit', (req: Request, res: Response) => {
    const id = req.params.id;
    const existing = isPublishedGameId(id) ? publishedGames.get(id) : undefined;
    if (!existing) {
      res.status(404).json({ error: 'Published game not found.' });
      return;
    }
    existing.visits += 1;
    publishedGames.set(existing.id, existing);
    savePublishedGamesToDisk();
    res.json({ game: existing });
  });

  app.delete('/api/games/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!isPublishedGameId(id) || !publishedGames.has(id)) {
      res.status(404).json({ error: 'Published game not found.' });
      return;
    }
    publishedGames.delete(id);
    savePublishedGamesToDisk();
    broadcastAllClients('catalog:game_deleted', { gameId: id });
    res.json({ ok: true });
  });

  // --- 2008-2015 Custom Player Asset Uploads (Shirt, T-Shirt, Pants, Mesh, Hat, Hair) ---
  app.get('/api/assets', (_req: Request, res: Response) => {
    const assets = Array.from(customAssets.values()).sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    res.json({ assets });
  });

  app.post('/api/assets', (req: Request, res: Response) => {
    const asset = sanitizeCustomAsset(req.body);
    if (!asset) {
      res.status(400).json({ error: 'Invalid custom asset payload.' });
      return;
    }
    if (!customAssets.has(asset.id) && customAssets.size >= MAX_CUSTOM_ASSETS) {
      const oldest = Array.from(customAssets.values()).sort(
        (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
      )[0];
      if (oldest) customAssets.delete(oldest.id);
    }
    customAssets.set(asset.id, asset);
    saveCustomAssetsToDisk();
    broadcastAllClients('catalog:asset_published', { asset });
    res.json({ asset });
  });

  const handleUpdateAssetPrice = (req: Request, res: Response) => {
    const id = req.params.id;
    const existing = isCustomAssetId(id) ? customAssets.get(id) : undefined;
    if (!existing) {
      res.status(404).json({ error: 'Custom asset not found.' });
      return;
    }
    const updated: CustomAssetPayload = {
      ...existing,
      priceRobux:
        req.body?.priceRobux !== undefined
          ? sanitizeAssetPrice(req.body.priceRobux)
          : existing.priceRobux ?? 0,
      priceTix:
        req.body?.priceTix !== undefined
          ? sanitizeAssetPrice(req.body.priceTix)
          : existing.priceTix ?? 0
    };
    customAssets.set(existing.id, updated);
    saveCustomAssetsToDisk();
    broadcastAllClients('catalog:asset_published', { asset: updated });
    res.json({ asset: updated });
  };

  app.patch('/api/assets/:id', handleUpdateAssetPrice);
  app.patch('/api/assets/:id/price', handleUpdateAssetPrice);

  app.delete('/api/assets/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!isCustomAssetId(id) || !customAssets.has(id)) {
      res.status(404).json({ error: 'Custom asset not found.' });
      return;
    }
    customAssets.delete(id);
    saveCustomAssetsToDisk();
    broadcastAllClients('catalog:asset_deleted', { assetId: id });
    res.json({ ok: true });
  });

  // --- Player-Published Studio Toolbox Models ---
  app.get('/api/toolbox-models', (_req: Request, res: Response) => {
    const models = Array.from(publishedToolboxModels.values()).sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    res.json({ models });
  });

  app.post('/api/toolbox-models', (req: Request, res: Response) => {
    const model = sanitizeToolboxModel(req.body);
    if (!model) {
      res.status(400).json({ error: 'Invalid toolbox model payload.' });
      return;
    }
    if (!publishedToolboxModels.has(model.id) && publishedToolboxModels.size >= MAX_TOOLBOX_MODELS) {
      const oldest = Array.from(publishedToolboxModels.values()).sort(
        (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
      )[0];
      if (oldest) publishedToolboxModels.delete(oldest.id);
    }
    publishedToolboxModels.set(model.id, model);
    saveToolboxModelsToDisk();
    broadcastAllClients('catalog:toolbox_published', { model });
    res.json({ model });
  });

  app.delete('/api/toolbox-models/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!isToolboxModelId(id) || !publishedToolboxModels.has(id)) {
      res.status(404).json({ error: 'Published toolbox model not found.' });
      return;
    }
    publishedToolboxModels.delete(id);
    saveToolboxModelsToDisk();
    broadcastAllClients('catalog:toolbox_deleted', { modelId: id });
    res.json({ ok: true });
  });

  // --- Player-Created Invite Keys ---
  app.get('/api/invite-keys', (req: Request, res: Response) => {
    const creatorParam = typeof req.query.creator === 'string' ? req.query.creator.trim().toLowerCase() : '';
    const creatorIdParam = typeof req.query.creatorId === 'string' ? req.query.creatorId.trim() : '';
    if (!creatorParam && !creatorIdParam) {
      res.json({ keys: [] });
      return;
    }
    const keys = Array.from(inviteKeys.values())
      .filter(key => {
        if (creatorIdParam && key.creatorId) {
          return key.creatorId === creatorIdParam;
        }
        return creatorParam.length > 0 && key.creator.toLowerCase() === creatorParam;
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    res.json({ keys });
  });

  app.post('/api/invite-keys', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const creator = typeof body.creator === 'string' ? body.creator.trim().slice(0, 32) : '';
    if (!creator) {
      res.status(400).json({ error: 'A valid creator username is required.' });
      return;
    }
    const creatorId =
      typeof body.creatorId === 'string' && body.creatorId.trim()
        ? body.creatorId.trim().slice(0, 64)
        : undefined;
    const label =
      typeof body.label === 'string' && body.label.trim()
        ? body.label.trim().slice(0, 48)
        : undefined;
    const maxUsesRaw = Number(body.maxUses);
    const maxUses = Number.isFinite(maxUsesRaw)
      ? Math.max(1, Math.min(100, Math.floor(maxUsesRaw)))
      : 1;

    let code = '';
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = generateInviteKeyCode();
      if (!inviteKeys.has(candidate)) {
        code = candidate;
        break;
      }
    }
    if (!code) {
      res.status(500).json({ error: 'Could not generate a unique invite key. Please try again.' });
      return;
    }

    if (inviteKeys.size >= MAX_INVITE_KEYS) {
      const oldest = Array.from(inviteKeys.values()).sort(
        (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
      )[0];
      if (oldest) inviteKeys.delete(oldest.code);
    }

    const key: InviteKeyPayload = {
      code,
      creator,
      ...(creatorId ? { creatorId } : {}),
      ...(label ? { label } : {}),
      maxUses,
      uses: 0,
      redeemedBy: [],
      createdAt: new Date().toISOString()
    };

    inviteKeys.set(key.code, key);
    saveInviteKeysToDisk();
    res.status(201).json({ key });
  });

  app.post('/api/invite-keys/verify', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const code = normalizeInviteKeyCode(body.code);
    const username = typeof body.username === 'string' ? body.username.trim().slice(0, 32) : '';
    if (!INVITE_KEY_REGEX.test(code)) {
      res.status(400).json({ error: 'Invalid invite key format. Use DOLOX-XXXX-XXXX.' });
      return;
    }
    const key = inviteKeys.get(code);
    if (!key) {
      res.status(404).json({ error: 'Invite key not found or has been revoked.' });
      return;
    }
    if (username && key.redeemedBy.some(u => u.toLowerCase() === username.toLowerCase())) {
      res.status(409).json({ error: 'This username has already redeemed this invite key.' });
      return;
    }
    if (key.uses >= key.maxUses) {
      res.status(409).json({ error: 'This invite key has reached its maximum uses.' });
      return;
    }
    res.json({
      ok: true,
      code: key.code,
      creator: key.creator,
      remainingUses: Math.max(0, key.maxUses - key.uses)
    });
  });

  app.post('/api/invite-keys/redeem', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const code = normalizeInviteKeyCode(body.code);
    const username = typeof body.username === 'string' ? body.username.trim().slice(0, 32) : '';
    if (!INVITE_KEY_REGEX.test(code)) {
      res.status(400).json({ error: 'Invalid invite key format. Use DOLOX-XXXX-XXXX.' });
      return;
    }
    if (!username) {
      res.status(400).json({ error: 'Player username is required to redeem an invite key.' });
      return;
    }

    const key = inviteKeys.get(code);
    if (!key) {
      res.status(404).json({ error: 'Invite key not found or has been revoked.' });
      return;
    }
    if (key.redeemedBy.some(u => u.toLowerCase() === username.toLowerCase())) {
      res.status(409).json({ error: 'You have already redeemed this invite key.' });
      return;
    }
    if (key.uses >= key.maxUses) {
      res.status(409).json({ error: 'This invite key has reached its maximum uses.' });
      return;
    }

    key.uses += 1;
    key.redeemedBy = [...key.redeemedBy, username].slice(0, 100);
    inviteKeys.set(key.code, key);
    saveInviteKeysToDisk();
    res.json({ ok: true, key });
  });

  app.delete('/api/invite-keys/:code', (req: Request, res: Response) => {
    const code = normalizeInviteKeyCode(req.params.code);
    if (!INVITE_KEY_REGEX.test(code)) {
      res.status(400).json({ error: 'Invalid invite key code.' });
      return;
    }
    const key = inviteKeys.get(code);
    if (!key) {
      res.status(404).json({ error: 'Invite key not found.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const creatorParam =
      typeof req.query.creator === 'string'
        ? req.query.creator.trim().toLowerCase()
        : typeof body.creator === 'string'
        ? body.creator.trim().toLowerCase()
        : '';
    const creatorIdParam =
      typeof req.query.creatorId === 'string'
        ? req.query.creatorId.trim()
        : typeof body.creatorId === 'string'
        ? body.creatorId.trim()
        : '';

    const ownsById = Boolean(key.creatorId && creatorIdParam && key.creatorId === creatorIdParam);
    const ownsByName = Boolean(creatorParam && key.creator.toLowerCase() === creatorParam);
    const isOwner = key.creatorId ? ownsById : ownsByName;
    if (!isOwner) {
      res.status(403).json({ error: 'Only the creator of this invite key can revoke it.' });
      return;
    }

    inviteKeys.delete(code);
    saveInviteKeysToDisk();
    res.json({ ok: true });
  });

  // --- Public Player Profiles & Banners ---
  app.get('/api/profiles', (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const list = Array.from(publicProfiles.values())
      .filter(p => (!q ? true : p.username.toLowerCase().includes(q)))
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      .slice(0, 100);
    res.json({ profiles: list });
  });

  app.get('/api/profiles/:username', (req: Request, res: Response) => {
    const key = String(req.params.username || '').trim().toLowerCase();
    if (!key) {
      res.status(400).json({ error: 'Username is required.' });
      return;
    }
    const found = publicProfiles.get(key);
    if (!found) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    res.json({ profile: found });
  });

  app.put('/api/profiles/:username', (req: Request, res: Response) => {
    const rawUsername = String(req.params.username || '').trim().slice(0, 32);
    if (!rawUsername) {
      res.status(400).json({ error: 'Invalid username.' });
      return;
    }
    const key = rawUsername.toLowerCase();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const existing = publicProfiles.get(key);

    // Ownership guard: if an account userId owns this public profile, require matching userId to overwrite
    if (existing?.userId) {
      const incomingUserId = typeof body.userId === 'string' ? body.userId.trim() : '';
      if (!incomingUserId || incomingUserId !== existing.userId) {
        res.status(403).json({ error: 'Cannot update another player profile.' });
        return;
      }
    }

    const clean = sanitizePublicProfile(
      {
        ...(existing || {}),
        ...body,
        username: rawUsername,
        profileBannerUrl:
          body.profileBannerUrl === null
            ? undefined
            : body.profileBannerUrl !== undefined
            ? body.profileBannerUrl
            : existing?.profileBannerUrl,
        updatedAt: new Date().toISOString()
      },
      rawUsername
    );
    if (!clean) {
      res.status(400).json({ error: 'Invalid profile payload.' });
      return;
    }

    if (!publicProfiles.has(key) && publicProfiles.size >= MAX_PUBLIC_PROFILES) {
      const oldest = Array.from(publicProfiles.values()).sort(
        (a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt)
      )[0];
      if (oldest) publicProfiles.delete(oldest.username.toLowerCase());
    }

    publicProfiles.set(key, clean);
    savePublicProfilesToDisk();
    res.json({ profile: clean });
  });

  // --- 2008-2015 Homepage Friend Chat ---
  app.get('/api/friend-chat', (req: Request, res: Response) => {
    const user = typeof req.query.user === 'string' ? req.query.user.trim().slice(0, 32) : '';
    const friend = typeof req.query.friend === 'string' ? req.query.friend.trim().slice(0, 32) : '';
    if (!user || !friend) {
      res.status(400).json({ error: 'Both user and friend usernames are required.' });
      return;
    }
    const roomKey = makeFriendChatRoomKey(user, friend);
    const messages = friendChatMessages
      .filter(m => m.roomKey === roomKey)
      .slice(-100);
    res.json({ messages });
  });

  app.post('/api/friend-chat', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const from = typeof body.from === 'string' ? body.from.trim().slice(0, 32) : '';
    const to = typeof body.to === 'string' ? body.to.trim().slice(0, 32) : '';
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 300) : '';
    if (!from || !to) {
      res.status(400).json({ error: 'Sender and recipient usernames are required.' });
      return;
    }
    if (!text) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }
    const message: FriendChatMessagePayload = {
      id: crypto.randomUUID(),
      roomKey: makeFriendChatRoomKey(from, to),
      from,
      to,
      text,
      createdAt: new Date().toISOString()
    };
    friendChatMessages.push(message);
    if (friendChatMessages.length > MAX_FRIEND_CHAT_MESSAGES) {
      friendChatMessages.splice(0, friendChatMessages.length - MAX_FRIEND_CHAT_MESSAGES);
    }
    saveFriendChatToDisk();
    res.status(201).json({ message });
  });

  // --- Windows PC Launcher & Shortcut Downloads (strict origin sanitization) ---
  function resolveSafeAppOrigin(req: Request): string {
    const safeOriginRe = /^https?:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?$/;
    const queryOrigin = typeof req.query.origin === 'string' ? req.query.origin.trim() : '';
    if (queryOrigin && safeOriginRe.test(queryOrigin)) {
      return queryOrigin;
    }
    const hostHeader = typeof req.headers['x-forwarded-host'] === 'string'
      ? req.headers['x-forwarded-host'].split(',')[0].trim()
      : typeof req.headers.host === 'string'
      ? req.headers.host.trim()
      : '';
    const protoHeader = typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto'].split(',')[0].trim()
      : req.protocol || 'https';
    const proto = protoHeader === 'http' ? 'http' : 'https';
    const candidate = hostHeader ? `${proto}://${hostHeader}` : '';
    if (candidate && safeOriginRe.test(candidate)) {
      return candidate;
    }
    return 'http://localhost:3000';
  }

  app.get('/api/downloads/setup.bat', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const setupLines = [
      '@echo off',
      'setlocal',
      'title DOLOX Time Machine Windows Setup',
      'echo Installing DOLOX Time Machine Launcher...',
      'set "INSTALL_DIR=%LOCALAPPDATA%\\DOLOXLauncher"',
      'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
      'set "LAUNCHER=%INSTALL_DIR%\\DOLOX-Launcher.bat"',
      '> "%LAUNCHER%" echo @echo off',
      '>> "%LAUNCHER%" echo title DOLOX Time Machine Launcher',
      `>> "%LAUNCHER%" echo set "APP_URL=${appUrl}"`,
      '>> "%LAUNCHER%" echo where msedge ^>nul 2^>nul',
      '>> "%LAUNCHER%" echo if %%errorlevel%%==0 ( start "" msedge --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo start "" "%%APP_URL%%"',
      '>> "%LAUNCHER%" echo exit /b 0',
      'set "VBS=%TEMP%\\dolox_make_shortcuts.vbs"',
      '> "%VBS%" echo Set WshShell = CreateObject("WScript.Shell")',
      '>> "%VBS%" echo DesktopPath = WshShell.SpecialFolders("Desktop")',
      '>> "%VBS%" echo ProgramsPath = WshShell.SpecialFolders("Programs")',
      '>> "%VBS%" echo Set L1 = WshShell.CreateShortcut(DesktopPath ^& "\\DOLOX.lnk")',
      '>> "%VBS%" echo L1.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L1.WorkingDirectory = "%INSTALL_DIR%"',
      '>> "%VBS%" echo L1.Description = "Launch DOLOX Time Machine"',
      '>> "%VBS%" echo L1.Save',
      '>> "%VBS%" echo Set L2 = WshShell.CreateShortcut(ProgramsPath ^& "\\DOLOX.lnk")',
      '>> "%VBS%" echo L2.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L2.WorkingDirectory = "%INSTALL_DIR%"',
      '>> "%VBS%" echo L2.Description = "Launch DOLOX Time Machine"',
      '>> "%VBS%" echo L2.Save',
      'cscript //nologo "%VBS%"',
      'del /q "%VBS%" >nul 2>nul',
      'echo.',
      'echo Done! Shortcuts created on your Desktop and Start Menu.',
      'start "" "%LAUNCHER%"',
      'endlocal',
      'exit /b 0',
      ''
    ];
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="DOLOX-Setup.bat"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(setupLines.join('\r\n'));
  });

  app.get('/api/downloads/launcher.bat', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const batLines = [
      '@echo off',
      'title DOLOX Time Machine Launcher',
      `set "APP_URL=${appUrl}"`,
      'where msedge >nul 2>nul',
      'if %errorlevel%==0 (',
      '  start "" msedge --app="%APP_URL%"',
      '  exit /b 0',
      ')',
      'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" (',
      '  start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%APP_URL%"',
      '  exit /b 0',
      ')',
      'if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (',
      '  start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%"',
      '  exit /b 0',
      ')',
      'if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" (',
      '  start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%"',
      '  exit /b 0',
      ')',
      'start "" "%APP_URL%"',
      'exit /b 0',
      ''
    ];
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="DOLOX-Launcher.bat"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(batLines.join('\r\n'));
  });

  app.get('/api/downloads/installer.ps1', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const psLines = [
      '$ErrorActionPreference = "Stop"',
      `$AppUrl = "${appUrl}"`,
      '$InstallDir = Join-Path $env:LOCALAPPDATA "DOLOXLauncher"',
      'New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null',
      '$LauncherBat = Join-Path $InstallDir "DOLOX-Launcher.bat"',
      '$BatLines = @(',
      '  "@echo off",',
      '  "title DOLOX Time Machine Launcher",',
      `  "set ""APP_URL=${appUrl}""",`,
      '  "where msedge >nul 2>nul",',
      '  "if %errorlevel%==0 ( start """" msedge --app=""%APP_URL%"" & exit /b 0 )",',
      '  "if exist ""%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"" ( start """" ""%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"" --app=""%APP_URL%"" & exit /b 0 )",',
      '  "if exist ""%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe"" ( start """" ""%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe"" --app=""%APP_URL%"" & exit /b 0 )",',
      '  "start """" ""%APP_URL%""",',
      '  "exit /b 0"',
      ')',
      'Set-Content -Path $LauncherBat -Value ($BatLines -join "`r`n") -Encoding ASCII',
      '$WshShell = New-Object -ComObject WScript.Shell',
      '$DesktopLnk = Join-Path ([Environment]::GetFolderPath("Desktop")) "DOLOX.lnk"',
      '$StartMenuDir = Join-Path ([Environment]::GetFolderPath("StartMenu")) "Programs"',
      '$StartLnk = Join-Path $StartMenuDir "DOLOX.lnk"',
      'foreach ($LnkPath in @($DesktopLnk, $StartLnk)) {',
      '  $Shortcut = $WshShell.CreateShortcut($LnkPath)',
      '  $Shortcut.TargetPath = $LauncherBat',
      '  $Shortcut.WorkingDirectory = $InstallDir',
      '  $Shortcut.Description = "Launch DOLOX Time Machine in standalone app mode"',
      '  $Shortcut.Save()',
      '}',
      'Write-Host "DOLOX installed to $InstallDir with Desktop & Start Menu shortcuts!" -ForegroundColor Green',
      'Start-Process -FilePath $LauncherBat',
      ''
    ];
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="Install-DOLOX-Launcher.ps1"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(psLines.join('\r\n'));
  });

  app.get('/api/downloads/shortcut.url', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const content = [
      '[InternetShortcut]',
      `URL=${appUrl}`,
      'IconIndex=0',
      ''
    ].join('\r\n');
    res.setHeader('Content-Type', 'application/internet-shortcut');
    res.setHeader('Content-Disposition', 'attachment; filename="DOLOX.url"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(content);
  });

  function resolveSafeStudioYear(req: Request): number {
    const raw = Number(req.query.year);
    if (Number.isInteger(raw) && raw >= 2006 && raw <= 2015) {
      return raw;
    }
    return 2015;
  }

  app.get('/api/downloads/studio-setup.bat', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const year = resolveSafeStudioYear(req);
    const studioUrl = `${appUrl}/?view=studio^&year=${year}`;
    const setupLines = [
      '@echo off',
      'setlocal',
      `title DOLOX Studio (${year}) Windows Setup`,
      `echo Installing DOLOX Studio (${year}) PC Launcher...`,
      'set "INSTALL_DIR=%LOCALAPPDATA%\\DOLOXStudio"',
      'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
      'set "LAUNCHER=%INSTALL_DIR%\\DOLOX-Studio-Launcher.bat"',
      '> "%LAUNCHER%" echo @echo off',
      `>> "%LAUNCHER%" echo title DOLOX Studio (${year}) Launcher`,
      `>> "%LAUNCHER%" echo set "STUDIO_URL=${studioUrl}"`,
      '>> "%LAUNCHER%" echo where msedge ^>nul 2^>nul',
      '>> "%LAUNCHER%" echo if %%errorlevel%%==0 ( start "" msedge --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo start "" "%%STUDIO_URL%%"',
      '>> "%LAUNCHER%" echo exit /b 0',
      'set "VBS=%TEMP%\\dolox_studio_shortcuts.vbs"',
      '> "%VBS%" echo Set WshShell = CreateObject("WScript.Shell")',
      '>> "%VBS%" echo DesktopPath = WshShell.SpecialFolders("Desktop")',
      '>> "%VBS%" echo ProgramsPath = WshShell.SpecialFolders("Programs")',
      '>> "%VBS%" echo Set L1 = WshShell.CreateShortcut(DesktopPath ^& "\\DOLOX Studio.lnk")',
      '>> "%VBS%" echo L1.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L1.WorkingDirectory = "%INSTALL_DIR%"',
      `>> "%VBS%" echo L1.Description = "Launch DOLOX Studio (${year})"`,
      '>> "%VBS%" echo L1.Save',
      '>> "%VBS%" echo Set L2 = WshShell.CreateShortcut(ProgramsPath ^& "\\DOLOX Studio.lnk")',
      '>> "%VBS%" echo L2.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L2.WorkingDirectory = "%INSTALL_DIR%"',
      `>> "%VBS%" echo L2.Description = "Launch DOLOX Studio (${year})"`,
      '>> "%VBS%" echo L2.Save',
      'cscript //nologo "%VBS%"',
      'del /q "%VBS%" >nul 2>nul',
      'echo.',
      'echo Done! DOLOX Studio shortcuts created on your Desktop and Start Menu.',
      'start "" "%LAUNCHER%"',
      'endlocal',
      'exit /b 0',
      ''
    ];
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="DOLOX-Studio-Setup.bat"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(setupLines.join('\r\n'));
  });

  app.get('/api/downloads/studio-launcher.bat', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const year = resolveSafeStudioYear(req);
    const studioUrl = `${appUrl}/?view=studio&year=${year}`;
    const batLines = [
      '@echo off',
      `title DOLOX Studio (${year}) Launcher`,
      `set "STUDIO_URL=${studioUrl}"`,
      'where msedge >nul 2>nul',
      'if %errorlevel%==0 ( start "" msedge --app="%STUDIO_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%STUDIO_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="%STUDIO_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="%STUDIO_URL%" & exit /b 0 )',
      'start "" "%STUDIO_URL%"',
      'exit /b 0',
      ''
    ];
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="DOLOX-Studio-Launcher.bat"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(batLines.join('\r\n'));
  });

  app.get('/api/downloads/studio-shortcut.url', (req: Request, res: Response) => {
    const appUrl = resolveSafeAppOrigin(req);
    const year = resolveSafeStudioYear(req);
    const content = [
      '[InternetShortcut]',
      `URL=${appUrl}/?view=studio&year=${year}`,
      'IconIndex=0',
      ''
    ].join('\r\n');
    res.setHeader('Content-Type', 'application/internet-shortcut');
    res.setHeader('Content-Disposition', 'attachment; filename="DOLOX-Studio.url"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(content);
  });

  // --- Live Internet & YouTube Endpoints (SSRF-safe, structured JSON) ---
  const BROWSER_UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

  function isPrivateOrReservedIp(rawIp: string): boolean {
    const ip = rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
    const kind = net.isIP(ip);
    if (kind === 4) {
      const parts = ip.split('.').map(n => Number(n));
      if (parts.length !== 4 || parts.some(n => Number.isNaN(n))) return true;
      const [a, b] = parts;
      if (a === 0 || a === 10 || a === 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      if (a === 100 && b >= 64 && b <= 127) return true;
      if (a >= 224) return true;
      return false;
    }
    if (kind === 6) {
      const lower = ip.toLowerCase();
      if (lower === '::' || lower === '::1') return true;
      if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
      if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true;
      if (lower.startsWith('ff')) return true;
      return false;
    }
    return true;
  }

  async function validatePublicHttpUrl(rawUrl: string): Promise<URL> {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Only http and https URLs are supported.');
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localhost')
    ) {
      throw new Error('Private or local addresses are not allowed.');
    }
    if (net.isIP(host) && isPrivateOrReservedIp(host)) {
      throw new Error('Private IP addresses are not allowed.');
    }
    const resolved = await dns.lookup(host, { all: true });
    if (!resolved.length || resolved.some(r => isPrivateOrReservedIp(r.address))) {
      throw new Error('Host resolves to a restricted address.');
    }
    return parsed;
  }

  function decodeHtmlEntities(str: string): string {
    return str
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#(\d+);/g, (_m, dec) => {
        const code = Number(dec);
        return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCharCode(code) : '';
      })
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripTags(htmlFragment: string): string {
    return decodeHtmlEntities(htmlFragment.replace(/<[^>]+>/g, ' '));
  }

  function safeExternalHttpUrl(raw: string, baseUrl: string): string | null {
    try {
      const resolved = new URL(raw, baseUrl);
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
      return resolved.toString();
    } catch {
      return null;
    }
  }

  async function fetchTextWithTimeout(url: string, timeoutMs = 5500, maxBytes = 600_000): Promise<{ finalUrl: string; contentType: string; text: string }> {
    let currentUrl = url;
    for (let hop = 0; hop < 4; hop++) {
      await validatePublicHttpUrl(currentUrl);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const resp = await fetch(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': BROWSER_UA,
            'Accept': 'text/html,application/xhtml+xml,application/json,text/plain;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9'
          }
        });
        if (resp.status >= 300 && resp.status < 400) {
          const loc = resp.headers.get('location');
          if (!loc) throw new Error('Redirect without location');
          const next = new URL(loc, currentUrl).toString();
          currentUrl = next;
          continue;
        }
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const contentType = (resp.headers.get('content-type') || 'text/html').toLowerCase();
        const reader = resp.body?.getReader();
        if (!reader) {
          const text = (await resp.text()).slice(0, maxBytes);
          return { finalUrl: currentUrl, contentType, text };
        }
        const chunks: Uint8Array[] = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            received += value.byteLength;
            chunks.push(value);
            if (received >= maxBytes) {
              await reader.cancel();
              break;
            }
          }
        }
        const text = Buffer.concat(chunks).toString('utf8').slice(0, maxBytes);
        return { finalUrl: currentUrl, contentType, text };
      } finally {
        clearTimeout(timer);
      }
    }
    throw new Error('Too many redirects.');
  }

  app.get('/api/youtube/search', async (req: Request, res: Response) => {
    const q = sanitizeText(req.query.q, 120, 'roblox classic');
    try {
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=en&gl=US`;
      const { text: html } = await fetchTextWithTimeout(searchUrl, 6000, 950_000);
      const marker = 'var ytInitialData = ';
      const idx = html.indexOf(marker);
      if (idx === -1) {
        return res.json({ videos: [], source: 'fallback' });
      }
      const after = html.slice(idx + marker.length);
      const endIdx = after.indexOf(';</script>');
      if (endIdx === -1) {
        return res.json({ videos: [], source: 'fallback' });
      }
      const parsed = JSON.parse(after.slice(0, endIdx)) as Record<string, unknown>;
      const videos: Array<{
        id: string;
        title: string;
        channel: string;
        views: string;
        duration: string;
        published: string;
        thumbnail: string;
      }> = [];
      const seen = new Set<string>();

      const walk = (node: unknown) => {
        if (!node || typeof node !== 'object' || videos.length >= 16) return;
        if (Array.isArray(node)) {
          for (const item of node) walk(item);
          return;
        }
        const obj = node as Record<string, unknown>;
        if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
          const vr = obj.videoRenderer as Record<string, unknown>;
          const vid = typeof vr.videoId === 'string' ? vr.videoId : '';
          if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {
            seen.add(vid);
            const titleObj = vr.title as { runs?: Array<{ text?: string }>; simpleText?: string } | undefined;
            const title =
              titleObj?.runs?.map(r => r.text || '').join('') ||
              titleObj?.simpleText ||
              'YouTube Video';
            const ownerObj = vr.ownerText as { runs?: Array<{ text?: string }> } | undefined;
            const channel = ownerObj?.runs?.[0]?.text || 'YouTube Creator';
            const viewsObj = vr.shortViewCountText as { simpleText?: string; runs?: Array<{ text?: string }> } | undefined;
            const views =
              viewsObj?.simpleText ||
              viewsObj?.runs?.map(r => r.text || '').join('') ||
              'Watch on YouTube';
            const lenObj = vr.lengthText as { simpleText?: string } | undefined;
            const duration = lenObj?.simpleText || 'HD';
            const pubObj = vr.publishedTimeText as { simpleText?: string } | undefined;
            const published = pubObj?.simpleText || 'YouTube';
            videos.push({
              id: vid,
              title: title.slice(0, 110),
              channel: channel.slice(0, 50),
              views: views.slice(0, 32),
              duration: duration.slice(0, 16),
              published: published.slice(0, 32),
              thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`
            });
          }
        }
        for (const val of Object.values(obj)) {
          walk(val);
        }
      };

      walk(parsed);
      return res.json({ videos, source: videos.length > 0 ? 'live' : 'fallback' });
    } catch {
      return res.json({ videos: [], source: 'fallback' });
    }
  });

  app.get('/api/web/search', async (req: Request, res: Response) => {
    const q = sanitizeText(req.query.q, 140, '');
    if (!q) {
      return res.json({ abstract: null, wikiResults: [] });
    }
    try {
      const [ddgRes, wikiRes] = await Promise.allSettled([
        fetchTextWithTimeout(
          `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`,
          4500,
          150_000
        ),
        fetchTextWithTimeout(
          `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&srlimit=6&utf8=1`,
          4500,
          150_000
        )
      ]);

      let abstract: { title: string; text: string; url: string } | null = null;
      if (ddgRes.status === 'fulfilled') {
        try {
          const ddgJson = JSON.parse(ddgRes.value.text) as {
            Heading?: string;
            AbstractText?: string;
            AbstractURL?: string;
          };
          if (ddgJson.AbstractText) {
            abstract = {
              title: ddgJson.Heading || q,
              text: ddgJson.AbstractText.slice(0, 500),
              url: ddgJson.AbstractURL && /^https?:\/\//i.test(ddgJson.AbstractURL)
                ? ddgJson.AbstractURL
                : `https://en.wikipedia.org/wiki/${encodeURIComponent(ddgJson.Heading || q)}`
            };
          }
        } catch {
          // ignore
        }
      }

      let wikiResults: Array<{ title: string; snippet: string; url: string }> = [];
      if (wikiRes.status === 'fulfilled') {
        try {
          const wJson = JSON.parse(wikiRes.value.text) as {
            query?: { search?: Array<{ title?: string; snippet?: string }> };
          };
          wikiResults = (wJson.query?.search || [])
            .filter(item => item.title)
            .map(item => ({
              title: item.title || '',
              snippet: stripTags(item.snippet || '').slice(0, 220),
              url: `https://en.wikipedia.org/wiki/${encodeURIComponent((item.title || '').replace(/\s+/g, '_'))}`
            }));
        } catch {
          // ignore
        }
      }

      return res.json({ abstract, wikiResults });
    } catch {
      return res.json({ abstract: null, wikiResults: [] });
    }
  });

  app.get('/api/web/wiki', async (req: Request, res: Response) => {
    const title = sanitizeText(req.query.title, 120, 'Roblox');
    try {
      const apiUrl =
        `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|info` +
        `&inprop=url&explaintext=1&exsectionformat=plain&pithumbsize=420&titles=${encodeURIComponent(title)}&format=json&redirects=1`;
      const { text } = await fetchTextWithTimeout(apiUrl, 5500, 300_000);
      const data = JSON.parse(text) as {
        query?: {
          pages?: Record<string, {
            missing?: boolean;
            title?: string;
            fullurl?: string;
            extract?: string;
            thumbnail?: { source?: string };
          }>;
        };
      };
      const pages = Object.values(data.query?.pages || {});
      const page = pages[0];
      if (!page || page.missing) {
        return res.status(404).json({ ok: false, error: 'Article not found' });
      }
      const paragraphs = (page.extract || '')
        .split(/\n+/)
        .map(p => p.trim())
        .filter(p => p.length > 25)
        .slice(0, 18);
      return res.json({
        ok: true,
        title: page.title || title,
        url: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
        thumbnail: page.thumbnail?.source && /^https?:\/\//i.test(page.thumbnail.source) ? page.thumbnail.source : null,
        paragraphs
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to load Wikipedia article'
      });
    }
  });

  app.get('/api/web/browse', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl || rawUrl.length > 500) {
      return res.status(400).json({ ok: false, error: 'Please provide a valid web URL.' });
    }
    try {
      const target = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
      const { finalUrl, contentType, text } = await fetchTextWithTimeout(target, 6000, 512_000);

      if (!contentType.includes('html') && !contentType.includes('text') && !contentType.includes('json')) {
        return res.json({
          ok: true,
          finalUrl,
          title: finalUrl,
          description: `Loaded resource (${contentType})`,
          image: null,
          headings: [],
          paragraphs: [`Content-Type: ${contentType}`],
          links: []
        });
      }

      if (contentType.includes('json')) {
        return res.json({
          ok: true,
          finalUrl,
          title: `JSON: ${new URL(finalUrl).hostname}`,
          description: 'Live JSON Response',
          image: null,
          headings: ['Response Body'],
          paragraphs: [text.slice(0, 4000)],
          links: []
        });
      }

      const cleanedHtml = text
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
        .replace(/<svg[\s\S]*?<\/svg>/gi, ' ');

      const titleMatch = cleanedHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? stripTags(titleMatch[1]).slice(0, 140) : new URL(finalUrl).hostname;

      const descMatch =
        cleanedHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
        cleanedHtml.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
      const description = descMatch ? decodeHtmlEntities(descMatch[1]).slice(0, 280) : '';

      const imgMatch = cleanedHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
      const image = imgMatch ? safeExternalHttpUrl(imgMatch[1], finalUrl) : null;

      const headings: string[] = [];
      const hRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
      let hm: RegExpExecArray | null;
      while ((hm = hRegex.exec(cleanedHtml)) !== null && headings.length < 12) {
        const hText = stripTags(hm[1]);
        if (hText.length >= 2 && hText.length <= 140) headings.push(hText);
      }

      const paragraphs: string[] = [];
      const pRegex = /<(?:p|li)[^>]*>([\s\S]*?)<\/(?:p|li)>/gi;
      let pm: RegExpExecArray | null;
      while ((pm = pRegex.exec(cleanedHtml)) !== null && paragraphs.length < 24) {
        const pText = stripTags(pm[1]);
        if (pText.length >= 20 && pText.length <= 700) {
          paragraphs.push(pText);
        }
      }
      if (paragraphs.length === 0) {
        const fallbackText = stripTags(cleanedHtml).slice(0, 1800);
        if (fallbackText) paragraphs.push(fallbackText);
      }

      const links: Array<{ label: string; url: string }> = [];
      const seenLinks = new Set<string>();
      const aRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let am: RegExpExecArray | null;
      while ((am = aRegex.exec(cleanedHtml)) !== null && links.length < 30) {
        const href = safeExternalHttpUrl(am[1], finalUrl);
        const label = stripTags(am[2]).slice(0, 80);
        if (href && label.length >= 2 && !seenLinks.has(href)) {
          seenLinks.add(href);
          links.push({ label, url: href });
        }
      }

      return res.json({
        ok: true,
        finalUrl,
        title,
        description,
        image,
        headings,
        paragraphs,
        links
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to reach website.'
      });
    }
  });

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
    maxPayload: 64 * 1024
  });
  wssRef = wss;

  wss.on('connection', (ws: WebSocket) => {
    const clientId = `plr_${crypto.randomBytes(6).toString('hex')}`;
    const meta: ClientSocketMeta = {
      clientId,
      roomId: null,
      isAlive: true
    };
    socketMeta.set(ws, meta);

    ws.on('pong', () => {
      meta.isAlive = true;
    });

    sendJson(ws, 'welcome', {
      clientId,
      rooms: getPublicRoomSummaries()
    });

    ws.on('message', (rawData) => {
      let parsed: { type?: unknown; payload?: unknown };
      try {
        parsed = JSON.parse(rawData.toString()) as { type?: unknown; payload?: unknown };
      } catch {
        return;
      }
      if (typeof parsed.type !== 'string') return;
      const type = parsed.type;
      const payload = (parsed.payload && typeof parsed.payload === 'object'
        ? parsed.payload
        : {}) as Record<string, unknown>;

      if (type === 'rooms:list') {
        sendJson(ws, 'rooms:list', { rooms: getPublicRoomSummaries() });
        return;
      }

      if (type === 'room:leave') {
        leaveCurrentRoom(ws);
        sendJson(ws, 'room:left', {});
        return;
      }

      if (type === 'ban:check') {
        const username = sanitizeText(payload.username, 24, '');
        const deviceId = sanitizeDeviceId(payload.deviceId);
        const existingBan = getActiveBan(username, deviceId);
        if (existingBan) {
          sendJson(ws, 'player:banned', existingBan);
        } else {
          sendJson(ws, 'ban:clear', {});
        }
        return;
      }

      if (type === 'room:join') {
        leaveCurrentRoom(ws);

        const requestedCode = sanitizeRoomCode(payload.roomCode);
        const createIfMissing = payload.create !== false;
        const year = sanitizeYear(payload.year, 2007);
        const mapId = sanitizeMapId(payload.mapId, year);
        if (isPublishedGameId(mapId) && payload.publishedGame && !publishedGames.has(mapId)) {
          const cleanGame = sanitizePublishedGame({ ...(payload.publishedGame as Record<string, unknown>), id: mapId });
          if (cleanGame) {
            publishedGames.set(cleanGame.id, cleanGame);
            savePublishedGamesToDisk();
          }
        }
        const username = sanitizeText(payload.username, 24, `Guest ${crypto.randomInt(1000, 9999)}`);
        const deviceId = sanitizeDeviceId(payload.deviceId);
        const existingBan = getActiveBan(username, deviceId);
        if (existingBan) {
          sendJson(ws, 'player:banned', existingBan);
          return;
        }
        const avatarColors = sanitizeAvatarColors(payload.avatarColors);
        const isPublic = typeof payload.isPublic === 'boolean' ? payload.isPublic : true;

        let roomId = requestedCode;
        if (!roomId) {
          roomId = generateRoomCode();
          while (rooms.has(roomId)) {
            roomId = generateRoomCode();
          }
        }

        let room = rooms.get(roomId);
        if (!room) {
          if (!createIfMissing) {
            sendJson(ws, 'room:error', { message: `Server "${roomId}" was not found.` });
            return;
          }
          const customName = sanitizeText(payload.roomName, 40, `${username}'s ${year} Server`);
          room = {
            id: roomId,
            name: customName,
            hostId: clientId,
            year,
            mapId,
            isPublic,
            maxPlayers: MAX_ROOM_PLAYERS,
            createdAt: Date.now(),
            players: new Map(),
            customBricks: new Map(),
            updatedBricks: new Map(),
            deletedBrickIds: new Set(),
            chat: [
              {
                id: `sys_init_${Date.now()}`,
                senderId: 'system',
                sender: 'Server',
                text: `Welcome to ${customName} (DOLOX ${year})! Share code ${roomId} with friends.`,
                timestamp: Date.now(),
                system: true
              }
            ]
          };
          rooms.set(roomId, room);
        }

        if (room.players.size >= room.maxPlayers) {
          sendJson(ws, 'room:error', { message: `Server "${roomId}" is full (${room.maxPlayers}/${room.maxPlayers}).` });
          return;
        }

        const startX = clampNum(payload.x, -256, 256, (Math.random() - 0.5) * 6);
        const startY = clampNum(payload.y, 0, 120, 4);
        const startZ = clampNum(payload.z, -256, 256, 18 + (Math.random() - 0.5) * 4);

        const newPlayer: ServerPlayer = {
          id: clientId,
          username,
          x: startX,
          y: startY,
          z: startZ,
          yaw: clampNum(payload.yaw, -Math.PI * 4, Math.PI * 4, 0),
          isMoving: false,
          isJumping: false,
          activeTool: typeof payload.activeTool === 'string' && VALID_TOOLS.has(payload.activeTool)
            ? payload.activeTool
            : 'sword',
          health: 100,
          knockouts: 0,
          wipes: 0,
          avatarColors,
          ws,
          deviceId: deviceId || undefined,
          isAlive: true,
          lastSlashAt: 0,
          lastExplosionAt: 0,
          respawnTimer: null
        };

        room.players.set(clientId, newPlayer);
        meta.roomId = room.id;

        sendJson(ws, 'room:init', {
          selfId: clientId,
          room: {
            id: room.id,
            name: room.name,
            hostId: room.hostId,
            year: room.year,
            mapId: room.mapId,
            isPublic: room.isPublic,
            maxPlayers: room.maxPlayers
          },
          publishedGame: isPublishedGameId(room.mapId) ? publishedGames.get(room.mapId) : undefined,
          players: Array.from(room.players.values()).map(serializePlayer),
          chat: room.chat,
          customBricks: Array.from(room.customBricks.values()),
          updatedBricks: Array.from(room.updatedBricks.values()),
          deletedBrickIds: Array.from(room.deletedBrickIds.values())
        });

        broadcastRoom(room, 'player:joined', serializePlayer(newPlayer), clientId);
        appendSystemChat(room, `${newPlayer.username} joined the server.`);
        return;
      }

      if (!meta.roomId) return;
      const room = rooms.get(meta.roomId);
      if (!room) return;
      const player = room.players.get(meta.clientId);
      if (!player) return;

      const activePlayerBan = getActiveBan(player.username, player.deviceId);
      if (activePlayerBan) {
        player.avatarColors = stripAvatarForBan(player.avatarColors);
        sendJson(ws, 'player:banned', activePlayerBan);
        leaveCurrentRoom(ws);
        return;
      }

      if (type === 'player:update') {
        player.x = clampNum(payload.x, -512, 512, player.x);
        player.y = clampNum(payload.y, -40, 300, player.y);
        player.z = clampNum(payload.z, -512, 512, player.z);
        player.yaw = clampNum(payload.yaw, -Math.PI * 8, Math.PI * 8, player.yaw);
        player.isMoving = Boolean(payload.isMoving);
        player.isJumping = Boolean(payload.isJumping);
        if (typeof payload.activeTool === 'string' && VALID_TOOLS.has(payload.activeTool)) {
          player.activeTool = payload.activeTool;
        }
        if (payload.avatarColors) {
          player.avatarColors = sanitizeAvatarColors(payload.avatarColors);
        }
        if (typeof payload.username === 'string') {
          const nextName = sanitizeText(payload.username, 24, player.username);
          const nextBan = getActiveBan(nextName, player.deviceId);
          if (nextBan) {
            player.avatarColors = stripAvatarForBan(player.avatarColors);
            sendJson(ws, 'player:banned', nextBan);
            leaveCurrentRoom(ws);
            return;
          }
          player.username = nextName;
        }
        if (typeof payload.health === 'number' && Number.isFinite(payload.health)) {
          player.health = clampNum(payload.health, 0, 100, player.health);
        }

        broadcastRoom(
          room,
          'player:state',
          {
            id: player.id,
            username: player.username,
            x: player.x,
            y: player.y,
            z: player.z,
            yaw: player.yaw,
            isMoving: player.isMoving,
            isJumping: player.isJumping,
            activeTool: player.activeTool,
            health: player.health,
            avatarColors: player.avatarColors
          },
          player.id
        );
        return;
      }

      if (type === 'room:changeEra') {
        const nextYear = payload.year !== undefined ? sanitizeYear(payload.year, room.year) : room.year;
        const nextMapId = payload.mapId !== undefined ? sanitizeMapId(payload.mapId, nextYear) : room.mapId;
        if (isPublishedGameId(nextMapId) && payload.publishedGame) {
          const cleanGame = sanitizePublishedGame({ ...(payload.publishedGame as Record<string, unknown>), id: nextMapId });
          if (cleanGame) {
            publishedGames.set(cleanGame.id, cleanGame);
            savePublishedGamesToDisk();
          }
        }
        const mapChanged = nextMapId !== room.mapId;
        room.year = nextYear;
        room.mapId = nextMapId;

        if (mapChanged) {
          room.customBricks.clear();
          room.updatedBricks.clear();
          room.deletedBrickIds.clear();
        }

        const pubGame = isPublishedGameId(room.mapId) ? publishedGames.get(room.mapId) : undefined;
        broadcastRoom(room, 'room:meta', {
          hostId: room.hostId,
          year: room.year,
          mapId: room.mapId,
          name: room.name,
          publishedGame: pubGame,
          resetBricks: mapChanged
        });
        appendSystemChat(room, `${player.username} switched to DOLOX ${room.year} (${pubGame?.title || room.mapId}).`);
        return;
      }

      if (type === 'chat:send') {
        const text = sanitizeText(payload.text, 160);
        if (!text) return;
        const emoteMatch = text.match(/^\/(?:e|emote)\s+(dance[123]?|cheer|wave)$/i);
        if (emoteMatch) {
          const emote = emoteMatch[1].toLowerCase();
          const minYear =
            emote === 'dance1' || emote === 'dance2' || emote === 'dance3' ? 2014 : 2013;
          if (room.year >= minYear) {
            broadcastRoom(
              room,
              'player:action',
              { playerId: player.id, action: 'emote', emote },
              player.id
            );
          }
          return;
        }
        const msg: ChatItem = {
          id: `msg_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          senderId: player.id,
          sender: player.username,
          text,
          timestamp: Date.now()
        };
        room.chat.push(msg);
        if (room.chat.length > 40) {
          room.chat.splice(0, room.chat.length - 40);
        }
        broadcastRoom(room, 'chat:message', msg);
        return;
      }

      if (type === 'friend:request') {
        if (room.year < 2012) return;
        const targetId = typeof payload.targetId === 'string' ? payload.targetId : '';
        if (!targetId || targetId === player.id) return;
        const target = room.players.get(targetId);
        if (!target) return;

        const pairKey = getFriendPairKey(player.id, targetId);
        const friends = getOrCreateSet(roomFriendPairs, room.id);
        if (friends.has(pairKey)) return;

        const pending = getOrCreateSet(roomPendingFriends, room.id);
        const reverseKey = `${targetId}->${player.id}`;
        const forwardKey = `${player.id}->${targetId}`;

        // Mutual request: auto-accept both sides
        if (pending.has(reverseKey)) {
          pending.delete(reverseKey);
          friends.add(pairKey);
          sendJson(player.ws, 'friend:accepted', {
            peerId: target.id,
            peerName: target.username
          });
          sendJson(target.ws, 'friend:accepted', {
            peerId: player.id,
            peerName: player.username
          });
          return;
        }

        if (pending.has(forwardKey)) return;
        pending.add(forwardKey);
        const requestId = `fr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
        sendJson(player.ws, 'friend:sent', {
          targetId: target.id,
          targetName: target.username
        });
        sendJson(target.ws, 'friend:incoming', {
          requestId,
          fromId: player.id,
          fromName: player.username,
          timestamp: Date.now()
        });
        return;
      }

      if (type === 'friend:respond') {
        if (room.year < 2012) return;
        const fromId = typeof payload.fromId === 'string' ? payload.fromId : '';
        const accept = Boolean(payload.accept);
        if (!fromId || fromId === player.id) return;

        const pending = roomPendingFriends.get(room.id);
        const key = `${fromId}->${player.id}`;
        if (!pending || !pending.has(key)) return;
        pending.delete(key);

        const sender = room.players.get(fromId);
        if (accept) {
          const friends = getOrCreateSet(roomFriendPairs, room.id);
          friends.add(getFriendPairKey(fromId, player.id));
          sendJson(player.ws, 'friend:accepted', {
            peerId: fromId,
            peerName: sender?.username || 'Player'
          });
          if (sender) {
            sendJson(sender.ws, 'friend:accepted', {
              peerId: player.id,
              peerName: player.username
            });
          }
        } else if (sender) {
          sendJson(sender.ws, 'friend:declined', {
            peerId: player.id,
            peerName: player.username
          });
        }
        return;
      }

      if (type === 'friend:remove') {
        if (room.year < 2012) return;
        const targetId = typeof payload.targetId === 'string' ? payload.targetId : '';
        if (!targetId || targetId === player.id) return;

        const friends = roomFriendPairs.get(room.id);
        const pairKey = getFriendPairKey(player.id, targetId);
        if (friends) friends.delete(pairKey);

        const target = room.players.get(targetId);
        sendJson(player.ws, 'friend:removed', {
          peerId: targetId,
          peerName: target?.username || ''
        });
        if (target) {
          sendJson(target.ws, 'friend:removed', {
            peerId: player.id,
            peerName: player.username
          });
        }
        return;
      }

      if (type === 'player:report') {
        if (room.year < 2006) return;
        const targetId = typeof payload.targetId === 'string' ? payload.targetId : '';
        if (!targetId || targetId === player.id) return;
        const target = room.players.get(targetId);
        if (!target) return;

        if (isDoloxOwner(target.username)) {
          sendJson(player.ws, 'player:report_denied', {
            targetName: target.username,
            message: `${target.username} is the DOLOX Owner and cannot be banned.`
          });
          return;
        }

        const reason = sanitizeText(payload.reason, 80, 'Inappropriate Behavior');
        const details = sanitizeText(payload.details, 200, '');
        const bannedAt = Date.now();
        const targetName = target.username;
        const targetDeviceId =
          target.deviceId && target.deviceId !== player.deviceId ? target.deviceId : undefined;
        const banRecord: BanRecord = {
          username: targetName,
          deviceId: targetDeviceId,
          reason,
          details: details || undefined,
          reportedBy: player.username,
          bannedAt,
          banUntil: bannedAt + ONE_MONTH_MS,
          durationLabel: '1 Month (30 Days)'
        };

        bannedPlayers.set(targetName.trim().toLowerCase(), banRecord);
        saveBansToDisk();

        sendJson(player.ws, 'player:report_confirmed', {
          targetId: target.id,
          targetName,
          reason,
          banUntil: banRecord.banUntil
        });

        // Strip hat, shirt, t-shirt, and pants and kick every matching session across ALL rooms
        const targetKey = targetName.trim().toLowerCase();
        const toKick: { ws: WebSocket; roomRef: RoomState; kickedPlayer: ServerPlayer }[] = [];
        for (const r of rooms.values()) {
          for (const p of r.players.values()) {
            if (p.id === player.id) continue;
            const matchesName = p.username.trim().toLowerCase() === targetKey;
            const matchesDevice = Boolean(targetDeviceId && p.deviceId === targetDeviceId);
            if (matchesName || matchesDevice) {
              toKick.push({ ws: p.ws, roomRef: r, kickedPlayer: p });
            }
          }
        }

        for (const entry of toKick) {
          entry.kickedPlayer.avatarColors = stripAvatarForBan(entry.kickedPlayer.avatarColors);
          broadcastRoom(
            entry.roomRef,
            'player:state',
            {
              id: entry.kickedPlayer.id,
              username: entry.kickedPlayer.username,
              x: entry.kickedPlayer.x,
              y: entry.kickedPlayer.y,
              z: entry.kickedPlayer.z,
              yaw: entry.kickedPlayer.yaw,
              isMoving: false,
              isJumping: false,
              activeTool: entry.kickedPlayer.activeTool,
              health: entry.kickedPlayer.health,
              avatarColors: entry.kickedPlayer.avatarColors
            },
            entry.kickedPlayer.id
          );
          sendJson(entry.ws, 'player:banned', banRecord);
          leaveCurrentRoom(entry.ws);
        }

        appendSystemChat(
          room,
          `[Moderation] ${targetName} was reported and banned for 1 month (${reason}). Avatar clothing & hats removed.`
        );
        return;
      }

      if (type === 'combat:slash') {
        const now = Date.now();
        if (now - player.lastSlashAt < 180) return;
        player.lastSlashAt = now;

        broadcastRoom(room, 'player:action', { playerId: player.id, action: 'slash' }, player.id);

        const hitX = clampNum(payload.x, -512, 512, player.x);
        const hitY = clampNum(payload.y, -40, 300, player.y);
        const hitZ = clampNum(payload.z, -512, 512, player.z);

        for (const target of room.players.values()) {
          if (target.id === player.id || !target.isAlive) continue;
          const horiz = Math.hypot(target.x - hitX, target.z - hitZ);
          const vert = Math.abs(target.y - hitY);
          if (horiz <= 4.8 && vert <= 4.5) {
            target.health = Math.max(0, target.health - 34);
            if (target.health <= 0) {
              target.isAlive = false;
              player.knockouts += 1;
              target.wipes += 1;
              broadcastRoom(room, 'player:ko', {
                victimId: target.id,
                victimName: target.username,
                attackerId: player.id,
                attackerName: player.username,
                attackerKOs: player.knockouts,
                victimWipes: target.wipes
              });
              appendSystemChat(room, `${player.username} KO'd ${target.username}!`);

              if (target.respawnTimer) clearTimeout(target.respawnTimer);
              target.respawnTimer = setTimeout(() => {
                target.health = 100;
                target.isAlive = true;
                target.respawnTimer = null;
                broadcastRoom(room, 'player:respawn', { playerId: target.id, health: 100 });
              }, 1400);
            } else {
              broadcastRoom(room, 'player:health', {
                playerId: target.id,
                health: target.health,
                attackerId: player.id,
                knockback: [
                  (target.x - player.x) * 2.5,
                  4,
                  (target.z - player.z) * 2.5
                ]
              });
            }
          }
        }
        return;
      }

      if (type === 'projectile:spawn') {
        const kind = payload.kind;
        if (kind !== 'rocket' && kind !== 'superball' && kind !== 'bomb') return;
        const originRaw = Array.isArray(payload.origin) ? payload.origin : [player.x, player.y + 2, player.z];
        const velRaw = Array.isArray(payload.velocity) ? payload.velocity : [0, 0, 0];
        const origin: [number, number, number] = [
          clampNum(originRaw[0], -512, 512, player.x),
          clampNum(originRaw[1], -40, 300, player.y + 2),
          clampNum(originRaw[2], -512, 512, player.z)
        ];
        const velocity: [number, number, number] = [
          clampNum(velRaw[0], -120, 120, 0),
          clampNum(velRaw[1], -120, 120, 0),
          clampNum(velRaw[2], -120, 120, 0)
        ];

        broadcastRoom(
          room,
          'projectile:spawned',
          {
            senderId: player.id,
            kind,
            origin,
            velocity
          },
          player.id
        );
        return;
      }

      if (type === 'combat:explosion') {
        const now = Date.now();
        if (now - player.lastExplosionAt < 180) return;
        player.lastExplosionAt = now;

        const posRaw = Array.isArray(payload.position) ? payload.position : [player.x, player.y, player.z];
        const pos: [number, number, number] = [
          clampNum(posRaw[0], -512, 512, player.x),
          clampNum(posRaw[1], -40, 300, player.y),
          clampNum(posRaw[2], -512, 512, player.z)
        ];
        const radius = clampNum(payload.radius, 2, 14, 9);

        broadcastRoom(
          room,
          'combat:explosion',
          { senderId: player.id, position: pos, radius },
          player.id
        );

        for (const target of room.players.values()) {
          if (!target.isAlive) continue;
          const dist = Math.hypot(target.x - pos[0], target.y - pos[1], target.z - pos[2]);
          if (dist < radius + 1.2) {
            const dmg = Math.round((1 - dist / (radius + 1.2)) * 64);
            if (dmg <= 0) continue;

            const dx = target.x - pos[0];
            const dy = Math.max(0.4, target.y - pos[1] + 0.5);
            const dz = target.z - pos[2];
            const len = Math.hypot(dx, dy, dz) || 1;
            const knockback: [number, number, number] = [
              (dx / len) * 14,
              (dy / len) * 12,
              (dz / len) * 14
            ];

            target.health = Math.max(0, target.health - dmg);
            if (target.health <= 0) {
              target.isAlive = false;
              if (target.id !== player.id) {
                player.knockouts += 1;
              }
              target.wipes += 1;
              broadcastRoom(room, 'player:ko', {
                victimId: target.id,
                victimName: target.username,
                attackerId: player.id,
                attackerName: player.username,
                attackerKOs: player.knockouts,
                victimWipes: target.wipes
              });
              if (target.id !== player.id) {
                appendSystemChat(room, `${player.username} blasted ${target.username}!`);
              }

              if (target.respawnTimer) clearTimeout(target.respawnTimer);
              target.respawnTimer = setTimeout(() => {
                target.health = 100;
                target.isAlive = true;
                target.respawnTimer = null;
                broadcastRoom(room, 'player:respawn', { playerId: target.id, health: 100 });
              }, 1400);
            } else {
              broadcastRoom(room, 'player:health', {
                playerId: target.id,
                health: target.health,
                attackerId: player.id,
                knockback
              });
            }
          }
        }
        return;
      }

      if (type === 'player:wipe') {
        player.wipes += 1;
        player.health = 100;
        player.isAlive = true;
        broadcastRoom(room, 'player:stats', {
          playerId: player.id,
          knockouts: player.knockouts,
          wipes: player.wipes,
          health: player.health
        });
        return;
      }

      if (type === 'brick:create') {
        const brick = sanitizeBrick(payload.brick);
        if (!brick) return;
        if (room.customBricks.has(brick.id)) return; // idempotent guard
        if (room.customBricks.size >= MAX_CUSTOM_BRICKS) {
          const oldestKey = room.customBricks.keys().next().value;
          if (oldestKey) room.customBricks.delete(oldestKey);
        }
        room.deletedBrickIds.delete(brick.id);
        room.customBricks.set(brick.id, brick);
        broadcastRoom(room, 'brick:create', { brick }, player.id);
        return;
      }

      if (type === 'brick:update') {
        const brick = sanitizeBrick(payload.brick);
        if (!brick) return;
        if (room.customBricks.has(brick.id)) {
          room.customBricks.set(brick.id, brick);
        } else {
          room.updatedBricks.set(brick.id, brick);
        }
        broadcastRoom(room, 'brick:update', { brick }, player.id);
        return;
      }

      if (type === 'brick:delete') {
        const brickId = sanitizeOptId(payload.brickId, 64);
        if (!brickId) return;
        room.customBricks.delete(brickId);
        room.updatedBricks.delete(brickId);
        room.deletedBrickIds.add(brickId);
        broadcastRoom(room, 'brick:delete', { brickId }, player.id);
        return;
      }
    });

    ws.on('close', () => {
      leaveCurrentRoom(ws);
      socketMeta.delete(ws);
    });

    ws.on('error', () => {
      leaveCurrentRoom(ws);
      socketMeta.delete(ws);
    });
  });

  // Periodic WebSocket heartbeat to clean up dropped clients
  const heartbeatInterval = setInterval(() => {
    for (const [ws, meta] of socketMeta.entries()) {
      if (!meta.isAlive) {
        leaveCurrentRoom(ws);
        socketMeta.delete(ws);
        ws.terminate();
        continue;
      }
      meta.isAlive = false;
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    }
  }, 25000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`DOLOX Time Machine server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
