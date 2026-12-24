import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AvatarColors,
  BrickInstance,
  CustomAssetItem,
  PublishedGame,
  PublishedToolboxModel,
  RobloxYear
} from '../types/roblox';
import {
  BanNotice,
  FriendRequestEvent,
  MultiplayerChatMessage,
  MultiplayerPlayer,
  ProjectileKind,
  PublicRoomSummary,
  RemoteExplosionEvent,
  RemoteProjectileEvent,
  RoomInitPayload
} from '../types/multiplayer';
import { RobloxEngine } from '../game/RobloxEngine';
import {
  getPublishedGameById,
  isPublishedGameId,
  removeLocalPublishedGame,
  upsertLocalPublishedGame
} from '../utils/publishedGamesStorage';
import {
  ensureCustomAssetsLoaded,
  isCustomAssetId,
  removeLocalCustomAsset,
  upsertLocalCustomAsset
} from '../utils/customAssetsStorage';
import {
  removeLocalPublishedToolboxModel,
  upsertLocalPublishedToolboxModel
} from '../utils/toolboxModelsStorage';

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

interface UseMultiplayerOptions {
  engineRef: React.MutableRefObject<RobloxEngine | null>;
  username: string;
  avatarColors: AvatarColors;
  year: RobloxYear;
  mapId: string;
  onSyncEraAndMap: (year: RobloxYear, mapId: string) => void;
  onPublishedGameSync?: (game: PublishedGame) => void;
  onPublishedGameDelete?: (gameId: string) => void;
  onCustomAssetSync?: (asset: CustomAssetItem) => void;
  onCustomAssetDelete?: (assetId: string) => void;
  onToolboxModelSync?: (model: PublishedToolboxModel) => void;
  onToolboxModelDelete?: (modelId: string) => void;
  onSyncStats: (ko: number, wipes: number) => void;
  onNotify: (msg: string) => void;
  onBanned?: (ban: BanNotice) => void;
}

export function useMultiplayer({
  engineRef,
  username,
  avatarColors,
  year,
  mapId,
  onSyncEraAndMap,
  onPublishedGameSync,
  onPublishedGameDelete,
  onCustomAssetSync,
  onCustomAssetDelete,
  onToolboxModelSync,
  onToolboxModelDelete,
  onSyncStats,
  onNotify,
  onBanned
}: UseMultiplayerOptions) {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [selfId, setSelfId] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<RoomInitPayload['room'] | null>(null);
  const [players, setPlayers] = useState<MultiplayerPlayer[]>([]);
  const [chatMessages, setChatMessages] = useState<MultiplayerChatMessage[]>([]);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [incomingFriendRequests, setIncomingFriendRequests] = useState<FriendRequestEvent[]>([]);
  const [outgoingFriendIds, setOutgoingFriendIds] = useState<string[]>([]);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [friendNames, setFriendNames] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('dolox_friends_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((n): n is string => typeof n === 'string') : [];
    } catch {
      return [];
    }
  });

  const persistFriendNames = useCallback((updater: (prev: string[]) => string[]) => {
    setFriendNames(prev => {
      const next = updater(prev);
      try {
        localStorage.setItem('dolox_friends_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const [bansByUsername, setBansByUsername] = useState<Record<string, BanNotice>>(() => {
    try {
      const raw = localStorage.getItem('dolox_bans_v1');
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const now = Date.now();
      const unbanDone = localStorage.getItem('dolox_unban_abdulaziz9022_v1') === '1';
      const cleaned: Record<string, BanNotice> = {};
      for (const [k, v] of Object.entries(parsed as Record<string, BanNotice>)) {
        const lk = k.toLowerCase();
        if (!unbanDone && lk === 'abdulaziz9022') continue;
        if (v && typeof v.banUntil === 'number' && v.banUntil > now) {
          cleaned[lk] = v;
        }
      }
      if (!unbanDone) {
        localStorage.setItem('dolox_bans_v1', JSON.stringify(cleaned));
        localStorage.setItem('dolox_unban_abdulaziz9022_v1', '1');
      }
      return cleaned;
    } catch {
      return {};
    }
  });

  const [deviceId] = useState<string>(() => {
    try {
      const existing = localStorage.getItem('dolox_device_id_v1');
      if (existing && existing.length >= 8) return existing;
      const generated =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem('dolox_device_id_v1', generated);
      return generated;
    } catch {
      return `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    }
  });
  const deviceIdRef = useRef(deviceId);
  deviceIdRef.current = deviceId;

  const [deviceBan, setDeviceBan] = useState<BanNotice | null>(() => {
    try {
      const raw = localStorage.getItem('dolox_device_ban_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as BanNotice;
      if (parsed && typeof parsed.banUntil === 'number' && parsed.banUntil > Date.now()) {
        return parsed;
      }
      localStorage.removeItem('dolox_device_ban_v1');
      return null;
    } catch {
      return null;
    }
  });

  const persistBan = useCallback((ban: BanNotice, applyToDevice = false) => {
    const key = ban.username.trim().toLowerCase();
    if (!key) return;
    setBansByUsername(prev => {
      const next = { ...prev, [key]: ban };
      try {
        localStorage.setItem('dolox_bans_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
    if (applyToDevice) {
      setDeviceBan(ban);
      try {
        localStorage.setItem('dolox_device_ban_v1', JSON.stringify(ban));
      } catch {
        // ignore storage quota errors
      }
    }
  }, []);

  const clearLocalBan = useCallback(() => {
    setDeviceBan(null);
    try {
      localStorage.removeItem('dolox_device_ban_v1');
    } catch {
      // ignore
    }
    const key = usernameRef.current.trim().toLowerCase();
    if (key) {
      setBansByUsername(prev => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        try {
          localStorage.setItem('dolox_bans_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, []);

  const ownerNames = ['abdulaziz', 'abdulaziz9022', 'builderman'];
  const isOwnerUser = ownerNames.includes(username.trim().toLowerCase());
  const nowTs = Date.now();
  const activeBanRaw = bansByUsername[username.trim().toLowerCase()] || null;
  const activeUserBan = activeBanRaw && activeBanRaw.banUntil > nowTs ? activeBanRaw : null;
  const activeBan = isOwnerUser ? null : activeUserBan;
  const bannedNpcNames = Object.values(bansByUsername)
    .filter(
      b =>
        b.banUntil > nowTs &&
        !ownerNames.includes(b.username.trim().toLowerCase())
    )
    .map(b => b.username);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const activeRoomCodeRef = useRef<string | null>(null);
  const pendingJoinRef = useRef<{
    roomCode?: string;
    roomName?: string;
    year: RobloxYear;
    mapId: string;
    create: boolean;
    isPublic: boolean;
  } | null>(null);

  // Keep latest values in refs so socket handlers never use stale closures
  const usernameRef = useRef(username);
  usernameRef.current = username;
  const avatarRef = useRef(avatarColors);
  avatarRef.current = avatarColors;
  const yearRef = useRef(year);
  yearRef.current = year;
  const mapIdRef = useRef(mapId);
  mapIdRef.current = mapId;
  const selfIdRef = useRef<string | null>(null);
  selfIdRef.current = selfId;

  const onSyncEraAndMapRef = useRef(onSyncEraAndMap);
  onSyncEraAndMapRef.current = onSyncEraAndMap;
  const onPublishedGameSyncRef = useRef(onPublishedGameSync);
  onPublishedGameSyncRef.current = onPublishedGameSync;
  const onPublishedGameDeleteRef = useRef(onPublishedGameDelete);
  onPublishedGameDeleteRef.current = onPublishedGameDelete;
  const onCustomAssetSyncRef = useRef(onCustomAssetSync);
  onCustomAssetSyncRef.current = onCustomAssetSync;
  const onCustomAssetDeleteRef = useRef(onCustomAssetDelete);
  onCustomAssetDeleteRef.current = onCustomAssetDelete;
  const onToolboxModelSyncRef = useRef(onToolboxModelSync);
  onToolboxModelSyncRef.current = onToolboxModelSync;
  const onToolboxModelDeleteRef = useRef(onToolboxModelDelete);
  onToolboxModelDeleteRef.current = onToolboxModelDelete;
  const onSyncStatsRef = useRef(onSyncStats);
  onSyncStatsRef.current = onSyncStats;
  const onNotifyRef = useRef(onNotify);
  onNotifyRef.current = onNotify;
  const onBannedRef = useRef(onBanned);
  onBannedRef.current = onBanned;

  const sendRaw = useCallback((type: string, payload: unknown = {}) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, payload }));
      return true;
    }
    return false;
  }, []);

  // Check URL ?room=... on initial mount for instant friend invite joins
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room')?.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
    if (urlRoom) {
      const urlYearRaw = Number(params.get('year'));
      const urlYear: RobloxYear =
        urlYearRaw >= 2004 && urlYearRaw <= 2015 ? (urlYearRaw as RobloxYear) : yearRef.current;
      const urlMap = params.get('map') || mapIdRef.current;
      pendingJoinRef.current = {
        roomCode: urlRoom,
        year: urlYear,
        mapId: urlMap,
        create: true,
        isPublic: true
      };
    }
  }, []);

  const connect = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus('connected');
      setRoomError(null);
      ws.send(JSON.stringify({ type: 'rooms:list', payload: {} }));

      const snap = engineRef.current?.getLocalPlayerSnapshot();
      const targetJoin = pendingJoinRef.current || (
        activeRoomCodeRef.current
          ? {
              roomCode: activeRoomCodeRef.current,
              year: yearRef.current,
              mapId: mapIdRef.current,
              create: true,
              isPublic: true
            }
          : null
      );

      if (targetJoin) {
        const pubGame = isPublishedGameId(targetJoin.mapId)
          ? getPublishedGameById(targetJoin.mapId)
          : undefined;
        ws.send(JSON.stringify({
          type: 'room:join',
          payload: {
            roomCode: targetJoin.roomCode,
            roomName: targetJoin.roomName,
            year: targetJoin.year,
            mapId: targetJoin.mapId,
            publishedGame: pubGame,
            create: targetJoin.create,
            isPublic: targetJoin.isPublic,
            username: usernameRef.current,
            avatarColors: avatarRef.current,
            x: snap?.x ?? 0,
            y: snap?.y ?? 4,
            z: snap?.z ?? 18,
            yaw: snap?.yaw ?? 0,
            activeTool: snap?.activeTool ?? 'sword'
          }
        }));
      }
    };

    ws.onmessage = (event) => {
      let msg: { type: string; payload: unknown };
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }

      const payload = msg.payload as Record<string, unknown>;

      switch (msg.type) {
        case 'welcome': {
          if (typeof payload.clientId === 'string') {
            setSelfId(payload.clientId);
            selfIdRef.current = payload.clientId;
          }
          if (Array.isArray(payload.rooms)) {
            setPublicRooms(payload.rooms as PublicRoomSummary[]);
          }
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'ban:check',
                payload: { username: usernameRef.current, deviceId: deviceIdRef.current }
              })
            );
          }
          break;
        }

        case 'ban:clear': {
          clearLocalBan();
          break;
        }

        case 'rooms:list': {
          if (Array.isArray(payload.rooms)) {
            setPublicRooms(payload.rooms as PublicRoomSummary[]);
          }
          break;
        }

        case 'room:error': {
          const message = typeof payload.message === 'string' ? payload.message : 'Unable to join server.';
          setRoomError(message);
          onNotifyRef.current(message);
          pendingJoinRef.current = null;
          break;
        }

        case 'room:init': {
          const init = payload as unknown as RoomInitPayload;
          pendingJoinRef.current = null;
          setRoomError(null);
          setSelfId(init.selfId);
          selfIdRef.current = init.selfId;
          setActiveRoom(init.room);
          activeRoomCodeRef.current = init.room.id;
          setPlayers(init.players);
          setChatMessages(init.chat);
          setIncomingFriendRequests([]);
          setOutgoingFriendIds([]);
          setFriendIds([]);

          if (init.publishedGame) {
            upsertLocalPublishedGame(init.publishedGame);
            onPublishedGameSyncRef.current?.(init.publishedGame);
          }

          onSyncEraAndMapRef.current(init.room.year, init.room.mapId);

          // Update URL query string cleanly without reloading so user can copy/bookmark URL
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('room', init.room.id);
            url.searchParams.set('year', String(init.room.year));
            url.searchParams.set('map', init.room.mapId);
            window.history.replaceState({}, '', url.toString());
          }

          // Defer slightly if map just switched so base bricks exist before applying room deltas
          window.setTimeout(() => {
            const engine = engineRef.current;
            if (!engine) return;
            engine.setMultiplayerActive(true);
            engine.syncRemotePlayers(init.players, init.selfId);
            init.deletedBrickIds.forEach(bid => engine.applyRemoteBrickDelete(bid));
            init.updatedBricks.forEach(b => engine.applyRemoteBrickUpdate(b));
            init.customBricks.forEach(b => engine.applyRemoteBrickCreate(b));

            const customIds = init.players.flatMap(p => [
              p.avatarColors.shirtId,
              p.avatarColors.tshirtId,
              p.avatarColors.pantsId,
              p.avatarColors.equippedHatId,
              p.avatarColors.customMeshId,
              p.avatarColors.customGearId,
              p.avatarColors.customFaceId
            ]);
            if (customIds.some(id => isCustomAssetId(id))) {
              ensureCustomAssetsLoaded(customIds)
                .then(fetched => {
                  if (fetched && engineRef.current) {
                    engineRef.current.syncRemotePlayers(init.players, init.selfId);
                  }
                })
                .catch(() => {});
            }
          }, 60);

          const me = init.players.find(p => p.id === init.selfId);
          if (me) {
            onSyncStatsRef.current(me.knockouts, me.wipes);
          }

          onNotifyRef.current(`Connected to server ${init.room.id} (DOLOX ${init.room.year})!`);
          break;
        }

        case 'room:left': {
          activeRoomCodeRef.current = null;
          setActiveRoom(null);
          setPlayers([]);
          setChatMessages([]);
          engineRef.current?.setMultiplayerActive(false);
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.delete('room');
            url.searchParams.delete('year');
            url.searchParams.delete('map');
            window.history.replaceState({}, '', url.toString());
          }
          break;
        }

        case 'room:meta': {
          const nextYear = payload.year as RobloxYear | undefined;
          const nextMap = payload.mapId as string | undefined;
          const metaPubGame = payload.publishedGame as PublishedGame | undefined;
          if (metaPubGame) {
            upsertLocalPublishedGame(metaPubGame);
            onPublishedGameSyncRef.current?.(metaPubGame);
          }
          setActiveRoom(prev =>
            prev
              ? {
                  ...prev,
                  hostId: (payload.hostId as string) || prev.hostId,
                  year: nextYear ?? prev.year,
                  mapId: nextMap ?? prev.mapId,
                  name: (payload.name as string) || prev.name
                }
              : prev
          );
          if (nextYear !== undefined && nextMap !== undefined) {
            onSyncEraAndMapRef.current(nextYear, nextMap);
          }
          break;
        }

        case 'player:joined': {
          const joined = payload as unknown as MultiplayerPlayer;
          setPlayers(prev => {
            if (prev.some(p => p.id === joined.id)) return prev;
            return [...prev, joined];
          });
          if (joined.id !== selfIdRef.current) {
            engineRef.current?.upsertRemotePlayer(joined);
            const customIds = [
              joined.avatarColors.shirtId,
              joined.avatarColors.tshirtId,
              joined.avatarColors.pantsId,
              joined.avatarColors.equippedHatId,
              joined.avatarColors.customMeshId,
              joined.avatarColors.customGearId,
              joined.avatarColors.customFaceId
            ];
            if (customIds.some(id => isCustomAssetId(id))) {
              ensureCustomAssetsLoaded(customIds)
                .then(fetched => {
                  if (fetched) engineRef.current?.upsertRemotePlayer(joined);
                })
                .catch(() => {});
            }
            onNotifyRef.current(`${joined.username} joined!`);
          }
          break;
        }

        case 'player:left': {
          const leftId = payload.playerId as string;
          setPlayers(prev => prev.filter(p => p.id !== leftId));
          setIncomingFriendRequests(prev => prev.filter(r => r.fromId !== leftId));
          setOutgoingFriendIds(prev => prev.filter(id => id !== leftId));
          setFriendIds(prev => prev.filter(id => id !== leftId));
          engineRef.current?.removeRemotePlayer(leftId);
          break;
        }

        case 'player:state': {
          const state = payload as unknown as MultiplayerPlayer;
          setPlayers(prev =>
            prev.map(p => (p.id === state.id ? { ...p, ...state } : p))
          );
          if (state.id !== selfIdRef.current) {
            engineRef.current?.upsertRemotePlayer(state);
            const customIds = [
              state.avatarColors.shirtId,
              state.avatarColors.tshirtId,
              state.avatarColors.pantsId,
              state.avatarColors.equippedHatId,
              state.avatarColors.customMeshId,
              state.avatarColors.customGearId,
              state.avatarColors.customFaceId
            ];
            if (customIds.some(id => isCustomAssetId(id))) {
              ensureCustomAssetsLoaded(customIds)
                .then(fetched => {
                  if (fetched) engineRef.current?.upsertRemotePlayer(state);
                })
                .catch(() => {});
            }
          }
          break;
        }

        case 'player:action': {
          const pid = payload.playerId as string;
          if (payload.action === 'slash' && pid !== selfIdRef.current) {
            engineRef.current?.triggerRemoteSlash(pid);
          } else if (
            payload.action === 'emote' &&
            pid !== selfIdRef.current &&
            (payload.emote === 'dance' ||
              payload.emote === 'dance1' ||
              payload.emote === 'dance2' ||
              payload.emote === 'dance3' ||
              payload.emote === 'cheer' ||
              payload.emote === 'wave')
          ) {
            engineRef.current?.triggerRemoteEmote(pid, payload.emote);
          }
          break;
        }

        case 'player:health': {
          const pid = payload.playerId as string;
          const nextHp = Number(payload.health ?? 100);
          const knockback = payload.knockback as [number, number, number] | undefined;
          setPlayers(prev => prev.map(p => (p.id === pid ? { ...p, health: nextHp } : p)));
          if (pid === selfIdRef.current) {
            engineRef.current?.applyAuthoritativeHealth(nextHp, knockback);
          }
          break;
        }

        case 'player:ko': {
          const victimId = payload.victimId as string;
          const attackerId = payload.attackerId as string;
          const attackerName = payload.attackerName as string;
          const victimName = payload.victimName as string;
          const attackerKOs = Number(payload.attackerKOs ?? 0);
          const victimWipes = Number(payload.victimWipes ?? 0);

          setPlayers(prev =>
            prev.map(p => {
              if (p.id === attackerId) return { ...p, knockouts: attackerKOs };
              if (p.id === victimId) return { ...p, wipes: victimWipes, health: 0 };
              return p;
            })
          );

          if (attackerId === selfIdRef.current) {
            onNotifyRef.current(`KO'd ${victimName}!`);
          }
          if (victimId === selfIdRef.current) {
            engineRef.current?.applyAuthoritativeKO();
            onNotifyRef.current(`KO'd by ${attackerName}!`);
          } else {
            engineRef.current?.applyRemotePlayerKO(victimId);
          }
          setPlayers(prev => {
            const me = prev.find(p => p.id === selfIdRef.current);
            if (me) onSyncStatsRef.current(me.knockouts, me.wipes);
            return prev;
          });
          break;
        }

        case 'player:respawn': {
          const pid = payload.playerId as string;
          setPlayers(prev => prev.map(p => (p.id === pid ? { ...p, health: 100 } : p)));
          if (pid !== selfIdRef.current) {
            engineRef.current?.applyRemotePlayerRespawn(pid);
          }
          break;
        }

        case 'player:stats': {
          const pid = payload.playerId as string;
          const knockouts = Number(payload.knockouts ?? 0);
          const wipes = Number(payload.wipes ?? 0);
          const health = Number(payload.health ?? 100);
          setPlayers(prev =>
            prev.map(p => (p.id === pid ? { ...p, knockouts, wipes, health } : p))
          );
          if (pid === selfIdRef.current) {
            onSyncStatsRef.current(knockouts, wipes);
          }
          break;
        }

        case 'chat:message': {
          const chatItem = payload as unknown as MultiplayerChatMessage;
          setChatMessages(prev => {
            if (prev.some(m => m.id === chatItem.id)) return prev;
            return [...prev.slice(-49), chatItem];
          });
          break;
        }

        case 'friend:incoming': {
          const req = payload as unknown as FriendRequestEvent;
          if (!req.fromId || !req.fromName) break;
          setIncomingFriendRequests(prev => {
            if (prev.some(r => r.fromId === req.fromId)) return prev;
            return [...prev, req];
          });
          onNotifyRef.current(`${req.fromName} sent you a Friend Request!`);
          break;
        }

        case 'friend:sent': {
          const targetId = payload.targetId as string | undefined;
          const targetName = payload.targetName as string | undefined;
          if (targetId) {
            setOutgoingFriendIds(prev => (prev.includes(targetId) ? prev : [...prev, targetId]));
          }
          if (targetName) {
            onNotifyRef.current(`Friend request sent to ${targetName}!`);
          }
          break;
        }

        case 'friend:accepted': {
          const peerId = payload.peerId as string | undefined;
          const peerName = payload.peerName as string | undefined;
          if (peerId) {
            setIncomingFriendRequests(prev => prev.filter(r => r.fromId !== peerId));
            setOutgoingFriendIds(prev => prev.filter(id => id !== peerId));
            setFriendIds(prev => (prev.includes(peerId) ? prev : [...prev, peerId]));
          }
          if (peerName) {
            persistFriendNames(prev => (prev.includes(peerName) ? prev : [...prev, peerName]));
            onNotifyRef.current(`You and ${peerName} are now Friends!`);
          }
          break;
        }

        case 'friend:declined': {
          const peerId = payload.peerId as string | undefined;
          const peerName = payload.peerName as string | undefined;
          if (peerId) {
            setOutgoingFriendIds(prev => prev.filter(id => id !== peerId));
          }
          if (peerName) {
            onNotifyRef.current(`${peerName} declined your friend request.`);
          }
          break;
        }

        case 'friend:removed': {
          const peerId = payload.peerId as string | undefined;
          const peerName = payload.peerName as string | undefined;
          if (peerId) {
            setFriendIds(prev => prev.filter(id => id !== peerId));
          }
          if (peerName) {
            persistFriendNames(prev => prev.filter(n => n !== peerName));
          }
          break;
        }

        case 'player:report_confirmed': {
          const targetName = payload.targetName as string | undefined;
          const reason = payload.reason as string | undefined;
          if (targetName) {
            onNotifyRef.current(
              `${targetName} reported and banned for 1 month${reason ? ` (${reason})` : ''}.`
            );
          }
          break;
        }

        case 'player:report_denied': {
          const message =
            typeof payload.message === 'string'
              ? payload.message
              : 'This player is protected and cannot be banned.';
          onNotifyRef.current(message);
          break;
        }

        case 'player:banned': {
          const ban = payload as unknown as BanNotice;
          if (ban && typeof ban.username === 'string' && typeof ban.banUntil === 'number') {
            persistBan(ban, false);
            pendingJoinRef.current = null;
            activeRoomCodeRef.current = null;
            setActiveRoom(null);
            setPlayers([]);
            setChatMessages([]);
            setIncomingFriendRequests([]);
            setOutgoingFriendIds([]);
            setFriendIds([]);
            engineRef.current?.setMultiplayerActive(false);
            onBannedRef.current?.(ban);
            onNotifyRef.current(`Account banned for 1 month: ${ban.reason}. Hat, shirt, t-shirt & pants removed.`);
          }
          break;
        }

        case 'projectile:spawned': {
          const proj = payload as unknown as RemoteProjectileEvent;
          if (proj.senderId !== selfIdRef.current) {
            engineRef.current?.spawnRemoteProjectile(proj);
          }
          break;
        }

        case 'combat:explosion': {
          const exp = payload as unknown as RemoteExplosionEvent;
          if (exp.senderId !== selfIdRef.current) {
            engineRef.current?.spawnRemoteExplosion(exp.position, exp.radius);
          }
          break;
        }

        case 'brick:create': {
          const brick = payload.brick as BrickInstance | undefined;
          if (brick) engineRef.current?.applyRemoteBrickCreate(brick);
          break;
        }

        case 'brick:update': {
          const brick = payload.brick as BrickInstance | undefined;
          if (brick) engineRef.current?.applyRemoteBrickUpdate(brick);
          break;
        }

        case 'brick:delete': {
          const brickId = payload.brickId as string | undefined;
          if (brickId) engineRef.current?.applyRemoteBrickDelete(brickId);
          break;
        }

        case 'catalog:game_published': {
          const game = payload.game as PublishedGame | undefined;
          if (game && typeof game.id === 'string') {
            upsertLocalPublishedGame(game);
            onPublishedGameSyncRef.current?.(game);
          }
          break;
        }

        case 'catalog:game_deleted': {
          const gameId = payload.gameId as string | undefined;
          if (gameId) {
            removeLocalPublishedGame(gameId);
            onPublishedGameDeleteRef.current?.(gameId);
          }
          break;
        }

        case 'catalog:asset_published': {
          const asset = payload.asset as CustomAssetItem | undefined;
          if (asset && typeof asset.id === 'string') {
            upsertLocalCustomAsset(asset);
            onCustomAssetSyncRef.current?.(asset);
            setPlayers(curr => {
              if (engineRef.current && selfIdRef.current) {
                engineRef.current.syncRemotePlayers(curr, selfIdRef.current);
              }
              return curr;
            });
          }
          break;
        }

        case 'catalog:asset_deleted': {
          const assetId = payload.assetId as string | undefined;
          if (assetId) {
            removeLocalCustomAsset(assetId);
            onCustomAssetDeleteRef.current?.(assetId);
          }
          break;
        }

        case 'catalog:toolbox_published': {
          const model = payload.model as PublishedToolboxModel | undefined;
          if (model && typeof model.id === 'string') {
            upsertLocalPublishedToolboxModel(model);
            onToolboxModelSyncRef.current?.(model);
          }
          break;
        }

        case 'catalog:toolbox_deleted': {
          const modelId = payload.modelId as string | undefined;
          if (modelId) {
            removeLocalPublishedToolboxModel(modelId);
            onToolboxModelDeleteRef.current?.(modelId);
          }
          break;
        }
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
      setStatus('reconnecting');
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = window.setTimeout(() => {
        connect();
      }, 1500);
    };

    ws.onerror = () => {
      // Let onclose trigger reconnect
    };
  }, [engineRef]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  // Re-check server ban status whenever the active username changes
  useEffect(() => {
    if (status === 'connected') {
      sendRaw('ban:check', { username, deviceId });
    }
  }, [status, username, deviceId, sendRaw]);

  // Periodically stream local player state at ~18Hz while in an active multiplayer room
  useEffect(() => {
    if (!activeRoom) return;
    const interval = window.setInterval(() => {
      const snap = engineRef.current?.getLocalPlayerSnapshot();
      if (!snap) return;
      sendRaw('player:update', {
        ...snap,
        username: usernameRef.current,
        avatarColors: avatarRef.current
      });
    }, 55);

    return () => window.clearInterval(interval);
  }, [activeRoom, engineRef, sendRaw]);

  const refreshRooms = useCallback(() => {
    sendRaw('rooms:list', {});
  }, [sendRaw]);

  const hostRoom = useCallback((opts: {
    roomCode?: string;
    roomName?: string;
    year: RobloxYear;
    mapId: string;
    isPublic?: boolean;
  }) => {
    setRoomError(null);
    const snap = engineRef.current?.getLocalPlayerSnapshot();
    const pubGame = isPublishedGameId(opts.mapId)
      ? getPublishedGameById(opts.mapId)
      : undefined;
    const joinPayload = {
      roomCode: opts.roomCode,
      roomName: opts.roomName,
      year: opts.year,
      mapId: opts.mapId,
      create: true,
      isPublic: opts.isPublic ?? true
    };
    pendingJoinRef.current = joinPayload;

    sendRaw('room:join', {
      ...joinPayload,
      publishedGame: pubGame,
      username: usernameRef.current,
      deviceId: deviceIdRef.current,
      avatarColors: avatarRef.current,
      x: snap?.x ?? 0,
      y: snap?.y ?? 4,
      z: snap?.z ?? 18,
      yaw: snap?.yaw ?? 0,
      activeTool: snap?.activeTool ?? 'sword'
    });
  }, [engineRef, sendRaw]);

  const joinRoom = useCallback((roomCode: string) => {
    setRoomError(null);
    const cleaned = roomCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleaned) {
      setRoomError('Please enter a valid server code.');
      return;
    }
    const snap = engineRef.current?.getLocalPlayerSnapshot();
    const joinPayload = {
      roomCode: cleaned,
      year: yearRef.current,
      mapId: mapIdRef.current,
      create: false,
      isPublic: true
    };
    pendingJoinRef.current = joinPayload;

    sendRaw('room:join', {
      ...joinPayload,
      username: usernameRef.current,
      deviceId: deviceIdRef.current,
      avatarColors: avatarRef.current,
      x: snap?.x ?? 0,
      y: snap?.y ?? 4,
      z: snap?.z ?? 18,
      yaw: snap?.yaw ?? 0,
      activeTool: snap?.activeTool ?? 'sword'
    });
  }, [engineRef, sendRaw]);

  const leaveRoom = useCallback(() => {
    pendingJoinRef.current = null;
    activeRoomCodeRef.current = null;
    sendRaw('room:leave', {});
    setActiveRoom(null);
    setPlayers([]);
    setChatMessages([]);
    setIncomingFriendRequests([]);
    setOutgoingFriendIds([]);
    setFriendIds([]);
    engineRef.current?.setMultiplayerActive(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      url.searchParams.delete('year');
      url.searchParams.delete('map');
      window.history.replaceState({}, '', url.toString());
    }
  }, [engineRef, sendRaw]);

  const changeRoomEraAndMap = useCallback((nextYear: RobloxYear, nextMapId: string) => {
    if (!activeRoom) return;
    const pubGame = isPublishedGameId(nextMapId)
      ? getPublishedGameById(nextMapId)
      : undefined;
    sendRaw('room:changeEra', { year: nextYear, mapId: nextMapId, publishedGame: pubGame });
  }, [activeRoom, sendRaw]);

  const sendChat = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendRaw('chat:send', { text: trimmed });
  }, [sendRaw]);

  const sendSlash = useCallback((hitPos: { x: number; y: number; z: number }) => {
    if (!activeRoom) return;
    sendRaw('combat:slash', hitPos);
  }, [activeRoom, sendRaw]);

  const sendProjectile = useCallback((kind: ProjectileKind, origin: [number, number, number], velocity: [number, number, number]) => {
    if (!activeRoom) return;
    sendRaw('projectile:spawn', { kind, origin, velocity });
  }, [activeRoom, sendRaw]);

  const sendExplosion = useCallback((position: [number, number, number], radius: number) => {
    if (!activeRoom) return;
    sendRaw('combat:explosion', { position, radius });
  }, [activeRoom, sendRaw]);

  const sendBrickCreate = useCallback((brick: BrickInstance) => {
    if (!activeRoom) return;
    sendRaw('brick:create', { brick });
  }, [activeRoom, sendRaw]);

  const sendBrickUpdate = useCallback((brick: BrickInstance) => {
    if (!activeRoom) return;
    sendRaw('brick:update', { brick });
  }, [activeRoom, sendRaw]);

  const sendBrickDelete = useCallback((brickId: string) => {
    if (!activeRoom) return;
    sendRaw('brick:delete', { brickId });
  }, [activeRoom, sendRaw]);

  const sendWipe = useCallback(() => {
    if (!activeRoom) return;
    sendRaw('player:wipe', {});
  }, [activeRoom, sendRaw]);

  const getInviteUrl = useCallback(() => {
    if (typeof window === 'undefined' || !activeRoom) return '';
    const url = new URL(window.location.href);
    url.searchParams.set('room', activeRoom.id);
    url.searchParams.set('year', String(activeRoom.year));
    url.searchParams.set('map', activeRoom.mapId);
    return url.toString();
  }, [activeRoom]);

  const sendFriendRequest = useCallback((targetId: string) => {
    if (!activeRoom || yearRef.current < 2012) return;
    sendRaw('friend:request', { targetId });
  }, [activeRoom, sendRaw]);

  const respondFriendRequest = useCallback((fromId: string, accept: boolean) => {
    if (!activeRoom || yearRef.current < 2012) return;
    setIncomingFriendRequests(prev => prev.filter(r => r.fromId !== fromId));
    sendRaw('friend:respond', { fromId, accept });
  }, [activeRoom, sendRaw]);

  const removeFriend = useCallback((targetId: string, targetName?: string) => {
    if (targetName) {
      persistFriendNames(prev => prev.filter(n => n !== targetName));
    }
    setFriendIds(prev => prev.filter(id => id !== targetId));
    if (activeRoom && yearRef.current >= 2012 && targetId) {
      sendRaw('friend:remove', { targetId });
    }
  }, [activeRoom, persistFriendNames, sendRaw]);

  const addLocalFriend = useCallback((name: string) => {
    if (!name) return;
    persistFriendNames(prev => (prev.includes(name) ? prev : [...prev, name]));
    onNotifyRef.current(`You and ${name} are now Friends!`);
  }, [persistFriendNames]);

  const removeLocalFriend = useCallback((name: string) => {
    if (!name) return;
    persistFriendNames(prev => prev.filter(n => n !== name));
  }, [persistFriendNames]);

  const reportPlayer = useCallback((targetId: string, reason: string, details?: string) => {
    if (!activeRoom || !targetId || yearRef.current < 2006) return;
    sendRaw('player:report', { targetId, reason, details });
  }, [activeRoom, sendRaw]);

  const recordLocalBan = useCallback((targetName: string, reason: string, details?: string) => {
    if (['abdulaziz', 'abdulaziz9022', 'builderman'].includes(targetName.trim().toLowerCase())) {
      onNotifyRef.current(`${targetName} is a DOLOX Owner and cannot be banned.`);
      return;
    }
    const now = Date.now();
    const ban: BanNotice = {
      username: targetName,
      reason,
      details: details || undefined,
      reportedBy: usernameRef.current,
      bannedAt: now,
      banUntil: now + 30 * 24 * 60 * 60 * 1000,
      durationLabel: '1 Month (30 Days)'
    };
    persistBan(ban, false);
    onNotifyRef.current(`${targetName} reported and banned for 1 month (${reason}). Avatar clothing & hats removed.`);
  }, [persistBan]);

  const checkBanStatus = useCallback(async () => {
    try {
      const qs = new URLSearchParams({
        username: usernameRef.current,
        deviceId: deviceIdRef.current
      });
      const res = await fetch(`/api/ban-status?${qs.toString()}`);
      if (!res.ok) return;
      const data = (await res.json()) as { banned?: boolean; ban?: BanNotice | null };
      if (data.banned && data.ban) {
        persistBan(data.ban, false);
        onBannedRef.current?.(data.ban);
      } else {
        clearLocalBan();
      }
    } catch {
      // ignore network error
    }
  }, [clearLocalBan, persistBan]);

  return {
    status,
    selfId,
    activeRoom,
    players,
    chatMessages,
    publicRooms,
    roomError,
    activeBan,
    bansByUsername,
    bannedNpcNames,
    incomingFriendRequests,
    outgoingFriendIds,
    friendIds,
    friendNames,
    refreshRooms,
    hostRoom,
    joinRoom,
    leaveRoom,
    changeRoomEraAndMap,
    sendChat,
    sendFriendRequest,
    respondFriendRequest,
    removeFriend,
    addLocalFriend,
    removeLocalFriend,
    reportPlayer,
    recordLocalBan,
    checkBanStatus,
    sendSlash,
    sendProjectile,
    sendExplosion,
    sendBrickCreate,
    sendBrickUpdate,
    sendBrickDelete,
    sendWipe,
    getInviteUrl
  };
}
