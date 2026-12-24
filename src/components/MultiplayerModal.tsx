import React, { useEffect, useState } from 'react';
import {
  Users,
  Copy,
  Check,
  Globe,
  PlusCircle,
  RefreshCw,
  LogOut,
  X,
  Link2,
  Play,
  Crown
} from 'lucide-react';
import { PublishedGame, RobloxYear } from '../types/roblox';
import { MultiplayerPlayer, PublicRoomSummary, RoomInitPayload } from '../types/multiplayer';
import { HISTORICAL_YEARS, MAP_PRESETS } from '../data/robloxHistory';
import { ConnectionStatus } from '../multiplayer/useMultiplayer';
import { InviteKeysPanel } from './InviteKeysPanel';
import { PublicProfileModal, type PublicProfileData } from './PublicProfileModal';
import { isOwnerUsername } from '../utils/publicProfilesStorage';

interface MultiplayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: ConnectionStatus;
  selfId: string | null;
  username: string;
  creatorId?: string;
  currentYear: RobloxYear;
  currentMapId: string;
  publishedGames?: PublishedGame[];
  activeRoom: RoomInitPayload['room'] | null;
  players: MultiplayerPlayer[];
  publicRooms: PublicRoomSummary[];
  roomError: string | null;
  onRefreshRooms: () => void;
  onHostRoom: (opts: {
    roomCode?: string;
    roomName?: string;
    year: RobloxYear;
    mapId: string;
    isPublic?: boolean;
  }) => void;
  onJoinRoom: (roomCode: string) => void;
  onLeaveRoom: () => void;
  onChangeRoomEraAndMap: (year: RobloxYear, mapId: string) => void;
  inviteUrl: string;
  onSwitchToClientView?: () => void;
}

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  isOpen,
  onClose,
  status,
  selfId,
  username,
  creatorId,
  currentYear,
  currentMapId,
  publishedGames = [],
  activeRoom,
  players,
  publicRooms,
  roomError,
  onRefreshRooms,
  onHostRoom,
  onJoinRoom,
  onLeaveRoom,
  onChangeRoomEraAndMap,
  inviteUrl,
  onSwitchToClientView
}) => {
  const [hostYear, setHostYear] = useState<RobloxYear>(currentYear);
  const [hostMapId, setHostMapId] = useState<string>(currentMapId);
  const [hostRoomName, setHostRoomName] = useState<string>('');
  const [hostRoomCode, setHostRoomCode] = useState<string>('');
  const [hostIsPublic, setHostIsPublic] = useState<boolean>(true);
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [copiedType, setCopiedType] = useState<'link' | 'code' | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<PublicProfileData | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHostYear(currentYear);
      setHostMapId(currentMapId);
      onRefreshRooms();
    }
  }, [isOpen, currentYear, currentMapId, onRefreshRooms]);

  if (!isOpen) return null;

  const copyText = async (text: string, kind: 'link' | 'code') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedType(kind);
    window.setTimeout(() => setCopiedType(null), 1800);
  };

  const handleHostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onHostRoom({
      roomCode: hostRoomCode.trim() || undefined,
      roomName: hostRoomName.trim() || `${username}'s ${hostYear} Server`,
      year: hostYear,
      mapId: hostMapId,
      isPublic: hostIsPublic
    });
    onSwitchToClientView?.();
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    onJoinRoom(joinCodeInput.trim());
    onSwitchToClientView?.();
  };

  const mapTitle = (id: string) =>
    MAP_PRESETS.find(m => m.id === id)?.name ||
    publishedGames.find(g => g.id === id)?.title ||
    id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4">
      <div className="w-full max-w-2xl bg-[#1a1d24] border border-[#343a46] rounded-xl shadow-2xl text-zinc-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#005fb8] to-[#0078e8] px-4 py-3 flex items-center justify-between border-b border-blue-400/30">
          <div className="flex items-center gap-2.5">
            <Users size={20} className="text-white" />
            <div>
              <h2 className="font-black text-sm sm:text-base tracking-tight text-white">
                DOLOX Multiplayer Servers (2004–2015)
              </h2>
              <div className="text-[11px] text-blue-100 flex items-center gap-2">
                <span>Playing as <strong className="text-amber-300">{username}</strong></span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      status === 'connected'
                        ? 'bg-emerald-400'
                        : status === 'reconnecting' || status === 'connecting'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-red-500'
                    }`}
                  />
                  {status === 'connected' ? 'Live Server Ready' : status}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-white transition"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {roomError && (
            <div className="bg-red-950/70 border border-red-500/60 text-red-200 px-3 py-2 rounded-lg text-xs font-medium">
              {roomError}
            </div>
          )}

          {activeRoom ? (
            /* ACTIVE ROOM VIEW */
            <div className="space-y-4">
              <div className="bg-[#232833] border border-emerald-500/40 rounded-xl p-3 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400">
                      Connected Server
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {activeRoom.name}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Era: <strong className="text-amber-300">DOLOX {activeRoom.year}</strong> • Map:{' '}
                      <strong className="text-zinc-200">{mapTitle(activeRoom.mapId)}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1.5 rounded-lg bg-[#121418] border border-zinc-700 text-center">
                      <div className="text-[10px] text-zinc-400 uppercase">Room Code</div>
                      <div className="font-mono font-black text-base text-amber-400 tracking-widest">
                        {activeRoom.id}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invite Friends Box */}
                <div className="bg-[#14171d] border border-zinc-700/80 rounded-lg p-2.5 space-y-2">
                  <div className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                    <Link2 size={14} className="text-blue-400" />
                    <span>Invite Friends to Play With You</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      readOnly
                      value={inviteUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      className="flex-1 bg-[#0e1014] border border-zinc-700 rounded px-2.5 py-1.5 text-xs font-mono text-zinc-300 focus:outline-none"
                    />
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyText(inviteUrl, 'link')}
                        className="px-3 py-1.5 rounded bg-[#0070d6] hover:bg-[#005fb8] text-white text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
                      >
                        {copiedType === 'link' ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedType === 'link' ? 'Link Copied!' : 'Copy Invite Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(activeRoom.id, 'code')}
                        className="px-2.5 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-bold flex items-center gap-1 transition active:scale-95"
                      >
                        {copiedType === 'code' ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedType === 'code' ? 'Copied' : 'Code'}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Share the invite link (or code <strong className="text-zinc-200">{activeRoom.id}</strong>) so friends join your exact server, era, and map.
                  </p>
                </div>

                {/* Change Server Era / Map Live */}
                <div className="bg-[#181b22] border border-zinc-700/70 rounded-lg p-2.5 space-y-2">
                  <div className="text-xs font-bold text-zinc-300">
                    Switch Server Era & Map (Syncs for all friends)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={activeRoom.year}
                      onChange={(e) => {
                        const yr = Number(e.target.value) as RobloxYear;
                        onChangeRoomEraAndMap(yr, activeRoom.mapId);
                      }}
                      className="bg-[#121418] border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white"
                    >
                      {HISTORICAL_YEARS.map(y => (
                        <option key={y.year} value={y.year}>
                          DOLOX {y.year} — {y.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={activeRoom.mapId}
                      onChange={(e) => onChangeRoomEraAndMap(activeRoom.year, e.target.value)}
                      className="bg-[#121418] border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white sm:col-span-2"
                    >
                      <optgroup label="Classic Maps">
                        {MAP_PRESETS.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.year})
                          </option>
                        ))}
                      </optgroup>
                      {publishedGames.length > 0 && (
                        <optgroup label="Published Player Games">
                          {publishedGames.map(g => (
                            <option key={g.id} value={g.id}>
                              {g.title} — by {g.creator} ({g.year})
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Connected Players List */}
              <div className="bg-[#232833] border border-zinc-700 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-zinc-300">
                    Players in Server ({players.length}/{activeRoom.maxPlayers})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchToClientView?.();
                      onClose();
                    }}
                    className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Play size={12} />
                    <span>Back to Game</span>
                  </button>
                </div>

                <div className="divide-y divide-zinc-700/60">
                  {players.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setSelectedProfile({
                          id: p.id,
                          username: p.username,
                          isSelf: p.id === selfId,
                          isNpc: false,
                          isOwner: isOwnerUsername(p.username),
                          isBanned: false,
                          knockouts: p.knockouts,
                          wipes: p.wipes,
                          health: p.health,
                          activeTool: p.activeTool,
                          avatarColors: p.avatarColors,
                          joinedYear: activeRoom.year
                        })
                      }
                      className="w-full py-2 px-1 flex items-center justify-between text-xs hover:bg-white/5 rounded transition text-left"
                      title={`View ${p.username}'s profile`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-xs border border-white/40 shrink-0"
                          style={{ backgroundColor: p.avatarColors.torso }}
                        />
                        <span className="font-bold text-white truncate underline decoration-zinc-500 underline-offset-2">{p.username}</span>
                        {p.id === activeRoom.hostId && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                            <Crown size={10} />
                            Host
                          </span>
                        )}
                        {p.id === selfId && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[11px] shrink-0">
                        <span className="text-emerald-400">{Math.round(p.health)} HP</span>
                        <span className="text-amber-400">{p.knockouts} KO</span>
                        <span className="text-red-400">{p.wipes} W</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <InviteKeysPanel username={username} creatorId={creatorId} compact />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onLeaveRoom}
                  className="px-3.5 py-2 rounded-lg bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <LogOut size={14} />
                  <span>Leave Server</span>
                </button>
              </div>
            </div>
          ) : (
            /* LOBBY / HOST / JOIN VIEW */
            <div className="space-y-4">
              {/* Join by Room Code */}
              <form
                onSubmit={handleJoinSubmit}
                className="bg-[#232833] border border-zinc-700 rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="flex-1">
                  <div className="text-xs font-bold text-zinc-200 mb-1">
                    Join a Friend&apos;s Room Code
                  </div>
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. BLOX42)"
                    maxLength={16}
                    className="w-full bg-[#121418] border border-zinc-600 rounded-lg px-3 py-2 text-xs font-mono uppercase tracking-widest text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!joinCodeInput.trim()}
                  className="px-4 py-2 sm:mt-5 rounded-lg bg-[#0070d6] hover:bg-[#005fb8] disabled:opacity-40 text-white text-xs font-bold transition shrink-0"
                >
                  Join With Code
                </button>
              </form>

              {/* Host a New Server (2004-2015) */}
              <form
                onSubmit={handleHostSubmit}
                className="bg-[#232833] border border-amber-500/40 rounded-xl p-3 sm:p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PlusCircle size={18} className="text-amber-400" />
                    <h3 className="text-sm font-black text-white">
                      Host Server &amp; Play With Friends (2004–2015)
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Era Year (2004–2015)</label>
                    <select
                      value={hostYear}
                      onChange={(e) => {
                        const yr = Number(e.target.value) as RobloxYear;
                        setHostYear(yr);
                        const eraData = HISTORICAL_YEARS.find(y => y.year === yr);
                        if (eraData) setHostMapId(eraData.defaultMapId);
                      }}
                      className="w-full bg-[#121418] border border-zinc-600 rounded-lg px-2.5 py-2 text-xs text-white"
                    >
                      {HISTORICAL_YEARS.map(y => (
                        <option key={y.year} value={y.year}>
                          {y.year} — {y.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Classic Map</label>
                    <select
                      value={hostMapId}
                      onChange={(e) => setHostMapId(e.target.value)}
                      className="w-full bg-[#121418] border border-zinc-600 rounded-lg px-2.5 py-2 text-xs text-white"
                    >
                      <optgroup label="Classic Maps">
                        {MAP_PRESETS.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.year})
                          </option>
                        ))}
                      </optgroup>
                      {publishedGames.length > 0 && (
                        <optgroup label="Published Player Games">
                          {publishedGames.map(g => (
                            <option key={g.id} value={g.id}>
                              {g.title} — by {g.creator} ({g.year})
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Server Name (optional)</label>
                    <input
                      type="text"
                      value={hostRoomName}
                      onChange={(e) => setHostRoomName(e.target.value)}
                      placeholder={`${username}'s ${hostYear} Server`}
                      maxLength={40}
                      className="w-full bg-[#121418] border border-zinc-600 rounded-lg px-2.5 py-2 text-xs text-white placeholder-zinc-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Custom Code (optional)</label>
                    <input
                      type="text"
                      value={hostRoomCode}
                      onChange={(e) => setHostRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
                      placeholder="Auto-generate (e.g. X7K9P2)"
                      maxLength={16}
                      className="w-full bg-[#121418] border border-zinc-600 rounded-lg px-2.5 py-2 text-xs font-mono uppercase text-white placeholder-zinc-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hostIsPublic}
                      onChange={(e) => setHostIsPublic(e.target.checked)}
                      className="rounded border-zinc-600"
                    />
                    <span>Show in Live Servers browser so friends can 1-click join</span>
                  </label>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5 transition active:scale-95"
                  >
                    <Play size={14} />
                    <span>Host Server &amp; Get Invite Link</span>
                  </button>
                </div>
              </form>

              {/* Public Live Servers Browser */}
              <div className="bg-[#232833] border border-zinc-700 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe size={16} className="text-emerald-400" />
                    <h3 className="text-xs sm:text-sm font-black text-white">
                      Active Friend Servers ({publicRooms.length})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onRefreshRooms}
                    className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-bold flex items-center gap-1 border border-zinc-600"
                  >
                    <RefreshCw size={12} />
                    <span>Refresh</span>
                  </button>
                </div>

                {publicRooms.length === 0 ? (
                  <div className="text-center py-5 text-xs text-zinc-400 bg-[#181b22] rounded-lg border border-zinc-800">
                    No active servers right now — click <strong>Host Server &amp; Get Invite Link</strong> above and share the link with your friends!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {publicRooms.map(room => (
                      <div
                        key={room.id}
                        className="flex items-center justify-between gap-2 bg-[#181b22] border border-zinc-700 rounded-lg px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-black text-[10px]">
                              {room.year}
                            </span>
                            <span className="font-bold text-xs text-white truncate">{room.name}</span>
                            <span className="text-[10px] font-mono text-zinc-400">#{room.id}</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-0.5">
                            Host: <span className="text-zinc-200">{room.hostName}</span> • Map:{' '}
                            <span className="text-zinc-200">{mapTitle(room.mapId)}</span> •{' '}
                            <span className="text-emerald-400 font-bold">
                              {room.playerCount}/{room.maxPlayers} online
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onJoinRoom(room.id);
                            onSwitchToClientView?.();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 flex items-center gap-1"
                        >
                          <Play size={12} />
                          <span>Join</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Player-Created Invite Keys */}
              <InviteKeysPanel username={username} creatorId={creatorId} />
            </div>
          )}
        </div>
      </div>

      <PublicProfileModal
        profile={selectedProfile}
        year={activeRoom?.year ?? currentYear}
        onClose={() => setSelectedProfile(null)}
        isFriend={false}
        isPending={false}
        isIncoming={false}
        canFriendRequest={false}
        canReport={false}
      />
    </div>
  );
};
