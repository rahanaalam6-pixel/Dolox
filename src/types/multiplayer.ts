import { AvatarColors, BrickInstance, PublishedGame, RobloxYear, ToolType } from './roblox';

export interface MultiplayerPlayer {
  id: string;
  username: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isJumping: boolean;
  activeTool: ToolType;
  health: number;
  knockouts: number;
  wipes: number;
  avatarColors: AvatarColors;
}

export interface MultiplayerChatMessage {
  id: string;
  senderId: string;
  sender: string;
  text: string;
  timestamp: number;
  system?: boolean;
}

export interface FriendRequestEvent {
  requestId: string;
  fromId: string;
  fromName: string;
  timestamp: number;
}

export interface BanNotice {
  username: string;
  deviceId?: string;
  reason: string;
  details?: string;
  reportedBy?: string;
  bannedAt: number;
  banUntil: number;
  durationLabel: string;
}

export interface PublicRoomSummary {
  id: string;
  name: string;
  hostName: string;
  year: RobloxYear;
  mapId: string;
  playerCount: number;
  maxPlayers: number;
}

export interface RoomInitPayload {
  selfId: string;
  room: {
    id: string;
    name: string;
    hostId: string;
    year: RobloxYear;
    mapId: string;
    isPublic: boolean;
    maxPlayers: number;
  };
  publishedGame?: PublishedGame;
  players: MultiplayerPlayer[];
  chat: MultiplayerChatMessage[];
  customBricks: BrickInstance[];
  updatedBricks: BrickInstance[];
  deletedBrickIds: string[];
}

export type ProjectileKind = 'rocket' | 'superball' | 'bomb';

export interface RemoteProjectileEvent {
  senderId: string;
  kind: ProjectileKind;
  origin: [number, number, number];
  velocity: [number, number, number];
}

export interface RemoteExplosionEvent {
  senderId: string;
  position: [number, number, number];
  radius: number;
}
