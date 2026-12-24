import React, { useEffect, useRef, useState } from 'react';
import { AvatarColors, EmoteType, RobloxYear, ToolType } from '../types/roblox';
import { 
  Sword, 
  Flame, 
  CircleDot, 
  Bomb, 
  Hammer, 
  Paintbrush, 
  Trash2, 
  MousePointer, 
  Menu, 
  MessageSquare, 
  Users, 
  RotateCcw,
  Plus,
  Maximize2,
  Minimize2,
  HelpCircle,
  LogOut,
  X,
  Link2,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Smile,
  UserPlus,
  UserCheck,
  UserX,
  Clock,
  Settings
} from 'lucide-react';
import { FriendRequestEvent, MultiplayerChatMessage, MultiplayerPlayer } from '../types/multiplayer';
import { DEFAULT_GAME_SETTINGS, type GameSettings } from '../types/settings';

const DISCORD_INVITE_URL = 'https://discord.gg/N2caQX696';

const DiscordIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className="fill-current shrink-0" aria-hidden="true">
    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);
import { SettingsModal } from './SettingsModal';
import { PublicProfileModal, type PublicProfileData } from './PublicProfileModal';

interface SafeChatCategory {
  label: string;
  phrases: string[];
}

const SAFE_CHAT_CATEGORIES: SafeChatCategory[] = [
  {
    label: 'Hello',
    phrases: ['Hi!', 'Hello!', 'Hey there!', 'Welcome!', 'How are you?']
  },
  {
    label: 'Goodbye',
    phrases: ['Bye!', 'See you later!', 'Gotta go!', 'GG!']
  },
  {
    label: 'Friend',
    phrases: ['Want to be friends?', 'Follow me!', 'Wait up!', 'Play with me!', "You're awesome!"]
  },
  {
    label: 'Questions',
    phrases: ['Who?', 'What?', 'Where?', 'Why?', 'What game is this?']
  },
  {
    label: 'Answers',
    phrases: ['Yes', 'No', 'Maybe', 'Okay!', "I don't know", 'No problem']
  },
  {
    label: 'Game',
    phrases: ['Nice build!', 'Watch out!', 'Epic sword fight!', "Let's build!", 'OOF!', 'Pwned!']
  },
  {
    label: 'Emotes',
    phrases: ['Haha!', 'LOL!', ':D', 'Yay!', 'Whoa!', 'Cool!']
  }
];

interface ClientHUDProps {
  year: RobloxYear;
  health: number;
  knockouts: number;
  wipes: number;
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  onResetPlayer: () => void;
  mapName: string;
  username?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onExitGame?: () => void;
  roomCode?: string | null;
  remotePlayers?: MultiplayerPlayer[];
  selfPlayerId?: string | null;
  multiplayerChat?: MultiplayerChatMessage[];
  onSendMultiplayerChat?: (text: string) => void;
  onOpenMultiplayer?: () => void;
  inviteUrl?: string;
  obbyStage?: number;
  obbyMaxStages?: number;
  onJumpToStage?: (stage: number) => void;
  onOpenAuth?: (tab?: 'login' | 'signup') => void;
  onChatBubble?: (text: string) => void;
  onEmote?: (emote: EmoteType) => void;
  friendNames?: string[];
  friendIds?: string[];
  outgoingFriendIds?: string[];
  incomingFriendRequests?: FriendRequestEvent[];
  onSendFriendRequest?: (targetId: string) => void;
  onRespondFriendRequest?: (fromId: string, accept: boolean) => void;
  onRemoveFriend?: (targetId: string, targetName: string) => void;
  onAddLocalFriend?: (name: string) => void;
  onRemoveLocalFriend?: (name: string) => void;
  onReportPlayer?: (targetId: string, reason: string, details?: string) => void;
  bannedNpcNames?: string[];
  onRecordLocalBan?: (targetName: string, reason: string, details?: string) => void;
  settings?: GameSettings;
  onChangeSettings?: (patch: Partial<GameSettings>) => void;
  onResetSettings?: () => void;
  avatarColors?: AvatarColors;
}

export const ClientHUD: React.FC<ClientHUDProps> = ({
  year,
  health,
  knockouts,
  wipes,
  activeTool,
  onSelectTool,
  onResetPlayer,
  mapName,
  username = 'Player1',
  isFullscreen = false,
  onToggleFullscreen,
  onExitGame,
  roomCode = null,
  remotePlayers = [],
  selfPlayerId = null,
  multiplayerChat = [],
  onSendMultiplayerChat,
  onOpenMultiplayer,
  inviteUrl = '',
  obbyStage = 0,
  obbyMaxStages = 0,
  onJumpToStage,
  onOpenAuth,
  onChatBubble,
  onEmote,
  friendNames = [],
  friendIds = [],
  outgoingFriendIds = [],
  incomingFriendRequests = [],
  onSendFriendRequest,
  onRespondFriendRequest,
  onRemoveFriend,
  onAddLocalFriend,
  onRemoveLocalFriend,
  onReportPlayer,
  bannedNpcNames: persistedBannedNames = [],
  onRecordLocalBan,
  settings = DEFAULT_GAME_SETTINGS,
  onChangeSettings,
  onResetSettings,
  avatarColors
}) => {
  const [chatMessage, setChatMessage] = useState('');
  const [localChatHistory, setLocalChatHistory] = useState<string[]>([
    'System: Welcome to DOLOX Classic Time Machine!',
    'Builderman: Click "Friends" to play 2004-2015 together!'
  ]);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSafeChatOpen, setIsSafeChatOpen] = useState(false);
  const [activeSafeChatCat, setActiveSafeChatCat] = useState<string>(SAFE_CHAT_CATEGORIES[0].label);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [fps, setFps] = useState(60);
  const [shiftLockOn, setShiftLockOn] = useState(false);
  const [profileTarget, setProfileTarget] = useState<PublicProfileData | null>(null);
  const [damageFlash, setDamageFlash] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [localPendingNpc, setLocalPendingNpc] = useState<string[]>([]);
  const bannedNpcNames = persistedBannedNames;
  const [reportTarget, setReportTarget] = useState<{
    id: string;
    name: string;
    isNpc: boolean;
  } | null>(null);
  const [reportReason, setReportReason] = useState<string>('Bullying / Harassment');
  const [reportDetails, setReportDetails] = useState<string>('');
  const prevHealthRef = useRef(health);
  const npcTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      npcTimersRef.current.forEach(t => window.clearTimeout(t));
      npcTimersRef.current = [];
    };
  }, []);

  // Escape opens/closes Settings across all 2004-2015 eras; Shift toggles Shift-Lock crosshair in 2011+
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat && year >= 2011 && settings.shiftLockEnabled) {
        setShiftLockOn(prev => !prev);
        return;
      }
      if (e.key !== 'Escape') return;
      if (isSettingsOpen) {
        setIsSettingsOpen(false);
      } else if (isHelpOpen) {
        setIsHelpOpen(false);
      } else if (isExitConfirmOpen) {
        setIsExitConfirmOpen(false);
      } else if (year === 2015) {
        setIsHelpOpen(true);
      } else {
        setIsSettingsOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen, isHelpOpen, isExitConfirmOpen, year, settings.shiftLockEnabled]);

  useEffect(() => {
    if (!settings.shiftLockEnabled || year < 2011) {
      setShiftLockOn(false);
    }
  }, [settings.shiftLockEnabled, year]);

  // Lightweight live FPS readout when enabled in Settings
  useEffect(() => {
    if (!settings.showFps) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      frames += 1;
      if (now - last >= 500) {
        setFps(Math.max(1, Math.round((frames * 1000) / (now - last))));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [settings.showFps]);

  const handleChangeSettingsSafe = (patch: Partial<GameSettings>) => {
    onChangeSettings?.(patch);
  };
  const handleResetSettingsSafe = () => {
    onResetSettings?.();
  };

  const renderFpsBadge = (posClass: string) => {
    if (!settings.showFps) return null;
    return (
      <div
        className={`absolute ${posClass} z-20 pointer-events-none px-1.5 py-0.5 rounded bg-black/75 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-bold tabular-nums shadow`}
      >
        {fps} FPS
      </div>
    );
  };

  const renderShiftLockCrosshair = () => {
    if (!shiftLockOn || year < 2011 || !settings.shiftLockEnabled) return null;
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="relative w-5 h-5">
          <span className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-1.5 bg-white shadow" />
          <span className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[2px] h-1.5 bg-white shadow" />
          <span className="absolute top-1/2 left-0 -translate-y-1/2 h-[2px] w-1.5 bg-white shadow" />
          <span className="absolute top-1/2 right-0 -translate-y-1/2 h-[2px] w-1.5 bg-white shadow" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-white border border-black/60" />
        </div>
      </div>
    );
  };

  const defaultSelfAvatar: AvatarColors = avatarColors || {
    head: '#f5cd2f',
    torso: '#0d69ac',
    leftArm: '#f5cd2f',
    rightArm: '#f5cd2f',
    leftLeg: '#4b974a',
    rightLeg: '#4b974a',
    faceType: 'defaultSmile'
  };

  const openPublicProfileForPlayer = (player: MultiplayerPlayer) => {
    setProfileTarget({
      id: player.id,
      username: player.username,
      isSelf: player.id === selfPlayerId,
      isNpc: false,
      isOwner: isDoloxOwnerName(player.username),
      isBanned: false,
      knockouts: player.knockouts,
      wipes: player.wipes,
      health: player.health,
      activeTool: player.activeTool,
      avatarColors: player.avatarColors
    });
  };

  const openPublicProfileForSelf = () => {
    setProfileTarget({
      id: selfPlayerId || 'self',
      username,
      isSelf: true,
      isNpc: false,
      isOwner: isDoloxOwnerName(username),
      isBanned: false,
      knockouts,
      wipes,
      health,
      activeTool,
      avatarColors: defaultSelfAvatar
    });
  };

  const openPublicProfileForNpc = (npcName: 'Builderman' | 'Telamon') => {
    const isBanned = bannedNpcNames.some(n => n.toLowerCase() === npcName.toLowerCase());
    const avatar: AvatarColors =
      npcName === 'Builderman'
        ? {
            head: '#f5cd2f',
            torso: '#1b2a35',
            leftArm: '#f5cd2f',
            rightArm: '#f5cd2f',
            leftLeg: '#1b2a35',
            rightLeg: '#1b2a35',
            faceType: 'defaultSmile',
            equippedHatId: isBanned ? undefined : 'hardhat',
            shirtId: isBanned ? undefined : 'builder_jacket',
            pantsId: isBanned ? undefined : 'jeans'
          }
        : {
            head: '#f5cd2f',
            torso: '#0d69ac',
            leftArm: '#f5cd2f',
            rightArm: '#f5cd2f',
            leftLeg: '#4b974a',
            rightLeg: '#4b974a',
            faceType: 'epicFace',
            tshirtId: isBanned ? undefined : 'telamon_shirt'
          };
    setProfileTarget({
      id: npcName === 'Builderman' ? 'npc_builderman' : 'npc_telamon',
      username: npcName,
      isSelf: false,
      isNpc: true,
      isOwner: isDoloxOwnerName(npcName),
      isBanned,
      knockouts: npcName === 'Builderman' ? 99 : 42,
      wipes: npcName === 'Builderman' ? 0 : 1,
      health: isBanned ? 0 : 100,
      activeTool: npcName === 'Builderman' ? 'trowel' : 'sword',
      avatarColors: avatar
    });
  };

  const renderPublicProfileModal = () => {
    if (!profileTarget) return null;
    const isIncoming =
      !profileTarget.isNpc &&
      incomingFriendRequests.some(r => r.fromId === profileTarget.id);
    const isFriend = profileTarget.isNpc
      ? friendNames.includes(profileTarget.username)
      : friendIds.includes(profileTarget.id) || friendNames.includes(profileTarget.username);
    const isPending = profileTarget.isNpc
      ? localPendingNpc.includes(profileTarget.username)
      : outgoingFriendIds.includes(profileTarget.id);

    return (
      <PublicProfileModal
        profile={profileTarget}
        year={year}
        onClose={() => setProfileTarget(null)}
        isFriend={isFriend}
        isPending={isPending}
        isIncoming={isIncoming}
        canFriendRequest={isFriendRequestEra}
        canReport={isReportEra}
        onAddFriend={() => {
          if (profileTarget.isNpc) handleSoloNpcFriendRequest(profileTarget.username);
          else onSendFriendRequest?.(profileTarget.id);
        }}
        onRemoveFriend={() => {
          if (profileTarget.isNpc) onRemoveLocalFriend?.(profileTarget.username);
          else onRemoveFriend?.(profileTarget.id, profileTarget.username);
        }}
        onRespondFriend={(accept) => {
          onRespondFriendRequest?.(profileTarget.id, accept);
        }}
        onReport={() => {
          setReportTarget({
            id: profileTarget.id,
            name: profileTarget.username,
            isNpc: profileTarget.isNpc
          });
          setProfileTarget(null);
        }}
      />
    );
  };

  const renderSettingsModal = () => (
    <SettingsModal
      isOpen={isSettingsOpen}
      onClose={() => setIsSettingsOpen(false)}
      year={year}
      mapName={mapName}
      settings={settings}
      onChangeSettings={handleChangeSettingsSafe}
      onResetSettings={handleResetSettingsSafe}
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
      onResetPlayer={onResetPlayer}
      onExitGame={onExitGame}
    />
  );

  const isSafeChatEra = year >= 2007 && year <= 2014;
  const isBubbleChatEra = year >= 2010;
  const isFriendRequestEra = year >= 2012;
  const isReportEra = year >= 2006;
  const isMultiplayer = Boolean(roomCode);

  const handleSoloNpcFriendRequest = (npcName: string) => {
    if (!isFriendRequestEra) return;
    if (friendNames.includes(npcName) || localPendingNpc.includes(npcName)) return;
    setLocalPendingNpc(prev => [...prev, npcName]);
    setLocalChatHistory(prev => [...prev.slice(-8), `System: Friend request sent to ${npcName}!`]);
    const timer = window.setTimeout(() => {
      setLocalPendingNpc(prev => prev.filter(n => n !== npcName));
      onAddLocalFriend?.(npcName);
      setLocalChatHistory(prev => [...prev.slice(-8), `System: ${npcName} accepted your friend request!`]);
    }, 850);
    npcTimersRef.current.push(timer);
  };

  const renderFriendActionControl = (
    targetId: string,
    targetName: string,
    isNpc: boolean,
    darkTheme: boolean
  ) => {
    if (!isFriendRequestEra) return null;
    const isIncoming = !isNpc && incomingFriendRequests.some(r => r.fromId === targetId);
    const isFriend = isNpc
      ? friendNames.includes(targetName)
      : friendIds.includes(targetId) || friendNames.includes(targetName);
    const isPending = isNpc
      ? localPendingNpc.includes(targetName)
      : outgoingFriendIds.includes(targetId);

    if (isIncoming) {
      return (
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onRespondFriendRequest?.(targetId, true)}
            className="px-1 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold flex items-center gap-0.5 active:scale-95"
            title={`Accept friend request from ${targetName}`}
          >
            <Check size={9} />
          </button>
          <button
            type="button"
            onClick={() => onRespondFriendRequest?.(targetId, false)}
            className="px-1 py-0.5 rounded bg-red-600 hover:bg-red-500 text-white text-[9px] font-bold flex items-center gap-0.5 active:scale-95"
            title={`Decline friend request from ${targetName}`}
          >
            <X size={9} />
          </button>
        </div>
      );
    }

    if (isFriend) {
      return (
        <button
          type="button"
          onClick={() =>
            isNpc ? onRemoveLocalFriend?.(targetName) : onRemoveFriend?.(targetId, targetName)
          }
          className={`px-1 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 shrink-0 active:scale-95 ${
            darkTheme
              ? 'bg-emerald-600/25 hover:bg-red-600/35 text-emerald-300 hover:text-red-200 border border-emerald-500/40'
              : 'bg-emerald-600/90 hover:bg-red-600 text-white'
          }`}
          title={`${targetName} is your Friend — click to unfriend`}
        >
          <UserCheck size={9} />
          <span className="hidden sm:inline">Friend</span>
        </button>
      );
    }

    if (isPending) {
      return (
        <span
          className={`px-1 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 shrink-0 ${
            darkTheme
              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              : 'bg-amber-500/80 text-white'
          }`}
          title={`Friend request sent to ${targetName}`}
        >
          <Clock size={9} />
          <span className="hidden sm:inline">Pending</span>
        </span>
      );
    }

    return (
      <button
        type="button"
        onClick={() =>
          isNpc ? handleSoloNpcFriendRequest(targetName) : onSendFriendRequest?.(targetId)
        }
        className={`px-1 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 shrink-0 active:scale-95 ${
          darkTheme
            ? 'bg-[#0074bd] hover:bg-[#008ae0] text-white'
            : 'bg-sky-500 hover:bg-sky-400 text-white border border-sky-200/40'
        }`}
        title={`Send Friend Request to ${targetName}`}
      >
        <UserPlus size={9} />
        <span className="hidden sm:inline">Add</span>
      </button>
    );
  };

  const renderIncomingFriendRequestsPopup = (darkTheme: boolean) => {
    if (!isFriendRequestEra || incomingFriendRequests.length === 0) return null;
    const req = incomingFriendRequests[0];
    return (
      <div
        className={`absolute bottom-24 right-2 sm:bottom-16 sm:right-3 z-40 pointer-events-auto w-60 sm:w-64 rounded-md shadow-2xl overflow-hidden text-xs ${
          darkTheme
            ? 'bg-[#1f2023]/95 border border-[#00a2ff]/60 text-white'
            : 'bg-[#005fb8]/95 border-2 border-white/80 text-white'
        }`}
      >
        <div
          className={`px-2.5 py-1.5 font-bold flex items-center justify-between text-[11px] ${
            darkTheme ? 'bg-[#0074bd]' : 'bg-[#003b73]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <UserPlus size={12} />
            <span>Friend Request ({year})</span>
          </span>
          {incomingFriendRequests.length > 1 && (
            <span className="text-[10px] bg-white/20 px-1.5 rounded-full">
              +{incomingFriendRequests.length - 1}
            </span>
          )}
        </div>
        <div className="p-2.5 space-y-2">
          <div className="text-[11px] leading-snug">
            <button
              type="button"
              onClick={() => {
                const match = remotePlayers.find(p => p.id === req.fromId);
                if (match) openPublicProfileForPlayer(match);
              }}
              className="font-black text-amber-300 hover:underline"
              title={`View ${req.fromName}'s public profile`}
            >
              {req.fromName}
            </button>{' '}
            sent you a friend request!
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRespondFriendRequest?.(req.fromId, true)}
              className="flex-1 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1 active:scale-95"
            >
              <UserCheck size={12} />
              <span>Accept</span>
            </button>
            <button
              type="button"
              onClick={() => onRespondFriendRequest?.(req.fromId, false)}
              className="flex-1 py-1 rounded bg-zinc-700 hover:bg-red-600 text-white font-bold text-[11px] flex items-center justify-center gap-1 active:scale-95"
            >
              <UserX size={12} />
              <span>Decline</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const REPORT_REASONS = [
    'Bullying / Harassment',
    'Bad Language / Swearing',
    'Cheating / Exploiting',
    'Scamming',
    'Spamming',
    'Inappropriate Content'
  ];

  const isDoloxOwnerName = (name: string) =>
    ['abdulaziz', 'abdulaziz9022', 'builderman'].includes(name.trim().toLowerCase());

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    if (isDoloxOwnerName(reportTarget.name)) {
      setLocalChatHistory(prev => [
        ...prev.slice(-8),
        `[Moderation] ${reportTarget.name} is the DOLOX Owner and cannot be banned.`
      ]);
      setReportTarget(null);
      setReportDetails('');
      return;
    }
    if (reportTarget.isNpc) {
      onRecordLocalBan?.(reportTarget.name, reportReason, reportDetails.trim() || undefined);
      setLocalChatHistory(prev => [
        ...prev.slice(-8),
        `[Moderation] ${reportTarget.name} was reported and banned for 1 month (${reportReason}). Avatar clothing & hats removed.`
      ]);
    } else {
      onReportPlayer?.(reportTarget.id, reportReason, reportDetails.trim() || undefined);
    }
    setReportTarget(null);
    setReportDetails('');
  };

  const renderReportButton = (
    targetId: string,
    targetName: string,
    isNpc: boolean,
    darkTheme: boolean
  ) => {
    if (!isReportEra) return null;
    if (isDoloxOwnerName(targetName)) {
      return (
        <span
          className="px-1 py-0.5 rounded bg-amber-500/90 text-zinc-950 text-[8px] font-black uppercase tracking-wide shrink-0"
          title="DOLOX Owner — cannot be banned"
        >
          Owner
        </span>
      );
    }
    if (isNpc && bannedNpcNames.some(n => n.toLowerCase() === targetName.toLowerCase())) {
      return (
        <span
          className="px-1 py-0.5 rounded bg-red-700/90 text-white text-[8px] font-black uppercase tracking-wide shrink-0"
          title={`${targetName} is banned for 1 month (no hat, shirt, t-shirt, or pants)`}
        >
          Banned
        </span>
      );
    }
    return (
      <button
        type="button"
        onClick={() => {
          setReportReason('Bullying / Harassment');
          setReportDetails('');
          setReportTarget({ id: targetId, name: targetName, isNpc });
        }}
        className={`p-0.5 rounded shrink-0 active:scale-95 ${
          darkTheme
            ? 'bg-zinc-700/80 hover:bg-red-600 text-red-300 hover:text-white'
            : 'bg-red-600/85 hover:bg-red-500 text-white'
        }`}
        title={`Report ${targetName} (1-Month Ban)`}
      >
        <Flag size={10} />
      </button>
    );
  };

  const renderReportAbuseModal = (darkTheme: boolean) => {
    if (!isReportEra || !reportTarget) return null;
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 pointer-events-auto p-3">
        <form
          onSubmit={handleSubmitReport}
          className={`w-full max-w-xs rounded-md shadow-2xl overflow-hidden text-xs ${
            darkTheme
              ? 'bg-[#232527] border border-red-500/50 text-white'
              : 'bg-[#d4d0c8] border-2 border-t-white border-l-white border-r-[#444] border-b-[#444] text-zinc-900'
          }`}
        >
          <div
            className={`px-3 py-2 font-bold flex items-center justify-between ${
              darkTheme
                ? 'bg-red-700 text-white'
                : 'bg-gradient-to-r from-[#b91c1c] to-[#dc2626] text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Flag size={13} />
              <span>Report Abuse</span>
            </span>
            <button
              type="button"
              onClick={() => setReportTarget(null)}
              className="p-0.5 rounded hover:bg-black/20 text-white"
            >
              <X size={13} />
            </button>
          </div>
          <div className="p-3 space-y-2.5">
            <div className="text-[11px] leading-snug">
              Report <span className="font-black text-red-500">{reportTarget.name}</span>. Confirmed
              reports issue a <span className="font-bold">1-month (30-day) ban</span>.
            </div>
            <div>
              <label className="block text-[10px] font-bold mb-1 opacity-80">Reason</label>
              <select
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
                className={`w-full rounded px-2 py-1 text-[11px] focus:outline-none ${
                  darkTheme
                    ? 'bg-[#191919] border border-zinc-600 text-white'
                    : 'bg-white border border-[#888] text-zinc-900'
                }`}
              >
                {REPORT_REASONS.map(r => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold mb-1 opacity-80">
                Comment (optional)
              </label>
              <textarea
                value={reportDetails}
                onChange={e => setReportDetails(e.target.value)}
                maxLength={180}
                rows={2}
                placeholder="Describe what happened..."
                className={`w-full rounded px-2 py-1 text-[11px] resize-none focus:outline-none ${
                  darkTheme
                    ? 'bg-[#191919] border border-zinc-600 text-white placeholder-zinc-500'
                    : 'bg-white border border-[#888] text-zinc-900 placeholder-zinc-400'
                }`}
              />
            </div>
            <div className="flex justify-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className={`px-3 py-1 rounded font-bold text-[11px] active:scale-95 ${
                  darkTheme
                    ? 'bg-zinc-700 hover:bg-zinc-600 text-white'
                    : 'bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555]'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-[11px] active:scale-95 flex items-center gap-1"
              >
                <Flag size={11} />
                <span>Report &amp; Ban</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };
  const chatLines = isMultiplayer
    ? multiplayerChat.map(m => (m.system ? `[Server] ${m.text}` : `${m.sender}: ${m.text}`))
    : localChatHistory;

  useEffect(() => {
    if (!isSafeChatEra) {
      setIsSafeChatOpen(false);
    }
  }, [isSafeChatEra]);

  const handleCopyQuickInvite = async () => {
    if (!inviteUrl) {
      onOpenMultiplayer?.();
      return;
    }
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = inviteUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 1600);
  };

  useEffect(() => {
    if (year >= 2006 && health < prevHealthRef.current) {
      setDamageFlash(true);
      const t = window.setTimeout(() => setDamageFlash(false), 260);
      prevHealthRef.current = health;
      return () => window.clearTimeout(t);
    }
    prevHealthRef.current = health;
  }, [health, year]);

  const clampedHealth = Math.max(0, Math.min(100, Math.round(health)));
  const healthBarColor =
    clampedHealth > 50 ? '#22c55e' : clampedHealth > 25 ? '#f59e0b' : '#ef4444';

  const sendChatText = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const emoteMatch = trimmed.match(/^\/(?:e|emote)\s+(dance[123]?|cheer|wave)$/i);
    if (emoteMatch) {
      const emote = emoteMatch[1].toLowerCase() as EmoteType;
      const is2014Dance = emote === 'dance1' || emote === 'dance2' || emote === 'dance3';
      const minYear = is2014Dance ? 2014 : 2013;
      if (year >= minYear) {
        onEmote?.(emote);
        if (isMultiplayer && onSendMultiplayerChat) {
          onSendMultiplayerChat(trimmed);
        }
        if (!isMultiplayer) {
          setLocalChatHistory(prev => [...prev.slice(-8), `* ${username} uses /e ${emote}`]);
        }
      } else if (is2014Dance) {
        setLocalChatHistory(prev => [...prev.slice(-8), 'System: /e dance1, /e dance2, /e dance3 unlock in 2014+!']);
      } else {
        setLocalChatHistory(prev => [...prev.slice(-8), 'System: Emotes (/e dance, /e cheer, /e wave) unlock in 2013+!']);
      }
      return;
    }
    if (isMultiplayer && onSendMultiplayerChat) {
      onSendMultiplayerChat(trimmed);
    } else {
      setLocalChatHistory(prev => [...prev.slice(-8), `${username}: ${trimmed}`]);
    }
    if (isBubbleChatEra) {
      onChatBubble?.(trimmed);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    sendChatText(chatMessage);
    setChatMessage('');
  };

  const renderSafeChatPopover = () => {
    if (!isSafeChatEra || !isSafeChatOpen) return null;
    const currentCat =
      SAFE_CHAT_CATEGORIES.find(c => c.label === activeSafeChatCat) || SAFE_CHAT_CATEGORIES[0];

    return (
      <div className="mt-1.5 bg-[#f8fafc] border-2 border-[#005fb8] rounded-md shadow-xl overflow-hidden text-xs text-zinc-900 w-72 sm:w-80">
        <div className="bg-[#005fb8] text-white px-2.5 py-1 font-bold flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1.5">
            <Smile size={13} />
            <span>Safe Chat ({year})</span>
          </span>
          <button
            type="button"
            onClick={() => setIsSafeChatOpen(false)}
            className="hover:bg-white/20 rounded px-1"
            title="Close Safe Chat"
          >
            <X size={12} />
          </button>
        </div>
        <div className="grid grid-cols-[105px_1fr] bg-white">
          <div className="border-r border-zinc-200 bg-[#eef3f9] divide-y divide-zinc-200">
            {SAFE_CHAT_CATEGORIES.map(cat => (
              <button
                key={cat.label}
                type="button"
                onMouseEnter={() => setActiveSafeChatCat(cat.label)}
                onClick={() => setActiveSafeChatCat(cat.label)}
                className={`w-full text-left px-2 py-1.5 text-[11px] font-bold flex items-center justify-between transition ${
                  activeSafeChatCat === cat.label
                    ? 'bg-[#005fb8] text-white'
                    : 'text-zinc-800 hover:bg-[#dbe8f7]'
                }`}
              >
                <span>{cat.label}</span>
                <span>›</span>
              </button>
            ))}
          </div>
          <div className="p-1.5 space-y-1 max-h-48 overflow-y-auto">
            {currentCat.phrases.map(phrase => (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  sendChatText(phrase);
                  setIsSafeChatOpen(false);
                }}
                className="w-full text-left px-2 py-1 rounded text-[11px] font-semibold text-[#004b93] hover:bg-[#e0edff] border border-transparent hover:border-[#93c5fd] transition"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderObbyStageTracker = (topClass: string) => {
    if (obbyMaxStages <= 1 || obbyStage <= 0) return null;
    const pct = Math.max(0, Math.min(100, Math.round((obbyStage / obbyMaxStages) * 100)));
    const isFinished = obbyStage >= obbyMaxStages;

    return (
      <div className={`absolute ${topClass} left-1/2 -translate-x-1/2 z-20 pointer-events-auto`}>
        <div className="bg-[#161b24]/92 border border-amber-400/70 rounded-lg px-2.5 py-1 shadow-xl flex items-center gap-2 text-white">
          <button
            type="button"
            onClick={() => onJumpToStage?.(Math.max(1, obbyStage - 1))}
            disabled={obbyStage <= 1}
            className="p-0.5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-200 active:scale-95"
            title="Previous Stage"
          >
            <ChevronLeft size={14} />
          </button>

          <div className="flex flex-col items-center min-w-[115px] sm:min-w-[140px]">
            <div className="flex items-center justify-between w-full gap-2 text-[10px] sm:text-[11px] font-black leading-tight">
              <span className="flex items-center gap-1 text-amber-300">
                <Flag size={11} />
                <span>Stage {obbyStage} / {obbyMaxStages}</span>
              </span>
              <span className="font-mono text-[9px] text-emerald-300">{pct}%</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-0.5 border border-zinc-700">
              <div
                className={`h-full transition-all duration-300 ${
                  isFinished ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJumpToStage?.(obbyStage)}
            className="px-1.5 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-[9px] font-bold text-white active:scale-95"
            title="Return to Current Stage Checkpoint"
          >
            CP
          </button>

          <button
            type="button"
            onClick={() => onJumpToStage?.(Math.min(obbyMaxStages, obbyStage + 1))}
            disabled={obbyStage >= obbyMaxStages}
            className="p-0.5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-200 active:scale-95"
            title="Skip to Next Stage"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  };

  // Era 1: 2004 DynaBlocks Physics HUD
  if (year === 2004) {
    return (
      <div className="absolute inset-0 pointer-events-none select-none font-mono text-xs">
        {/* Top-left DynaBlocks diagnostic panel */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-[#1e222b]/90 border border-emerald-500/60 p-2 sm:p-2.5 rounded shadow-lg pointer-events-auto text-emerald-400 max-w-[240px] sm:max-w-xs">
          <div className="text-xs sm:text-sm font-black tracking-wider text-emerald-300">DYNABLOCKS v0.2 ALPHA</div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-0.5">Physics Simulation Engine (2004)</div>
          <div className="mt-1.5 space-y-0.5 text-[10px] sm:text-[11px]">
            <div>Rate: <span className="text-white font-bold">60 Hz</span></div>
            <div className="truncate">Map: <span className="text-amber-300">{mapName}</span></div>
            <div>Gravity: <span className="text-white">-32 studs/s²</span></div>
          </div>
          <div className="mt-1.5 pt-1 border-t border-emerald-500/30 flex items-center justify-between">
            <span className="text-zinc-400">Integrity:</span>
            <span className="font-bold text-emerald-300">{health}%</span>
          </div>
        </div>

        {/* 2004 Toolbar */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex gap-1 pointer-events-auto">
          {onOpenMultiplayer && (
            <button
              onClick={isMultiplayer ? handleCopyQuickInvite : onOpenMultiplayer}
              className="px-2 py-1 bg-emerald-900/90 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/60 rounded text-xs flex items-center gap-1 active:scale-95 transition"
              title={isMultiplayer ? 'Copy Invite Link' : 'Host or Join Friends'}
            >
              {isMultiplayer ? (copiedInvite ? <Check size={12} /> : <Link2 size={12} />) : <Users size={12} />}
              <span className="text-[11px]">
                {isMultiplayer
                  ? (copiedInvite ? 'Copied!' : `${roomCode} (${remotePlayers.length})`)
                  : 'Multiplayer'}
              </span>
            </button>
          )}
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 py-1 bg-[#5865f2] hover:bg-[#4752c4] text-white border border-indigo-300/60 rounded text-xs font-bold flex items-center gap-1 active:scale-95 transition"
            title="Join Discord (discord.gg/N2caQX696)"
          >
            <DiscordIcon size={12} />
            <span className="text-[11px]">Discord</span>
          </a>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="px-2 py-1 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/60 rounded text-xs flex items-center gap-1 active:scale-95 transition"
            title="DynaBlocks Settings (Esc)"
          >
            <Settings size={12} />
            <span className="text-[11px]">Settings</span>
          </button>
          <button
            onClick={onResetPlayer}
            className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600 rounded text-xs flex items-center gap-1 active:scale-95 transition"
          >
            <RotateCcw size={12} />
            <span className="text-[11px]">Reset</span>
          </button>
        </div>

        {/* 2004 Multiplayer Chat & Roster */}
        {isMultiplayer && settings.showChatBox && (
          <div className="absolute bottom-3 left-2 sm:left-3 w-64 sm:w-72 pointer-events-auto z-20 space-y-1">
            <div className="bg-[#1e222b]/90 border border-emerald-500/40 rounded p-1.5 text-[10px] text-emerald-200 max-h-24 overflow-y-auto space-y-0.5">
              {chatLines.slice(-6).map((msg, i) => (
                <div key={i} className="break-words">{msg}</div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-1">
              <input
                type="text"
                value={chatMessage}
                onChange={e => setChatMessage(e.target.value)}
                placeholder="Chat with friends..."
                className="flex-1 bg-[#121418] border border-emerald-500/50 rounded px-2 py-1 text-[11px] text-emerald-100 placeholder-zinc-500 focus:outline-none"
              />
            </form>
          </div>
        )}

        {renderObbyStageTracker('top-28 sm:top-3')}
        {renderFpsBadge('bottom-2 right-2')}
        {renderPublicProfileModal()}
        {renderSettingsModal()}
      </div>
    );
  }

  // Era 3: 2014-2015 Dark Topbar HUD (with dedicated 2015 Roblox UI + Esc Menu)
  if (year >= 2014) {
    const is2015 = year === 2015;
    return (
      <div className="absolute inset-0 pointer-events-none select-none">
        {/* Damage Flash & Low Health Overlay */}
        {(damageFlash || clampedHealth <= 25) && (
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
              damageFlash || clampedHealth <= 0
                ? 'border-4 border-red-500/80 bg-red-600/25'
                : 'border-2 border-red-600/45 bg-red-900/10 animate-pulse'
            }`}
          />
        )}

        {clampedHealth <= 0 && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded bg-red-700/95 border border-red-300/70 text-white font-black text-xs shadow-xl tracking-wide">
            OOF! Respawning...
          </div>
        )}

        {/* Iconic 2014-2015 Dark Topbar */}
        <div
          className={`absolute top-0 left-0 right-0 h-10 flex items-center justify-between px-2 sm:px-3 pointer-events-auto text-zinc-200 text-xs shadow-md ${
            is2015
              ? 'bg-[#191919]/85 border-b border-white/10'
              : 'bg-[#1f2023] border-b border-[#2d2e33]'
          }`}
        >
          {/* Left: Hamburger / 2015 Esc Menu, chat & player list */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              onClick={() => (is2015 ? setIsHelpOpen(prev => !prev) : onResetPlayer())}
              className="p-1 hover:bg-[#33353b] rounded transition text-zinc-200 active:scale-95 flex items-center gap-1.5"
              title={is2015 ? 'DOLOX 2015 Menu (Settings / Help / Leave)' : 'Reset Character (OOF)'}
            >
              {is2015 ? (
                <span className="w-5 h-5 rounded-xs bg-white text-[#191919] font-black text-[11px] flex items-center justify-center shadow-xs">
                  D
                </span>
              ) : (
                <Menu size={18} />
              )}
            </button>
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`p-1 rounded transition active:scale-95 ${
                isChatOpen ? 'bg-[#33353b] text-white' : 'text-zinc-300 hover:bg-[#33353b]'
              }`}
              title={isBubbleChatEra ? 'Toggle Bubble Chat' : 'Toggle Chat'}
            >
              <MessageSquare size={16} />
            </button>
            {isSafeChatEra && (
              <button
                type="button"
                onClick={() => {
                  setIsChatOpen(true);
                  setIsSafeChatOpen(prev => !prev);
                }}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition active:scale-95 ${
                  isSafeChatOpen
                    ? 'bg-[#0074bd] text-white'
                    : 'bg-zinc-800 hover:bg-[#33353b] text-sky-300 border border-zinc-700'
                }`}
                title="Safe Chat (2007-2014)"
              >
                <Smile size={13} />
                <span className="hidden sm:inline">SafeChat</span>
              </button>
            )}
            <button
              onClick={() => setIsLeaderboardOpen(!isLeaderboardOpen)}
              className={`relative p-1 rounded transition active:scale-95 ${
                isLeaderboardOpen ? 'bg-[#33353b] text-white' : 'text-zinc-300 hover:bg-[#33353b]'
              }`}
              title={isFriendRequestEra ? 'Players & Friend Requests' : 'Toggle Leaderboard'}
            >
              <Users size={16} />
              {isFriendRequestEra && incomingFriendRequests.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center leading-none">
                  {incomingFriendRequests.length}
                </span>
              )}
            </button>
            <div className="hidden xs:flex font-bold tracking-tight text-white items-center gap-1.5">
              <span className={is2015 ? 'text-white font-black' : 'text-red-500 font-black'}>
                DOLOX
              </span>
              <span className="text-[10px] text-zinc-400 tabular-nums">{year}</span>
            </div>
          </div>

          {/* Center: 2014-2015 Topbar Health Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold text-zinc-300 tracking-wide">
              HEALTH
            </span>
            <div className="w-24 sm:w-40 h-3 bg-[#7f1d1d] rounded-xs overflow-hidden border border-zinc-600 shadow-inner">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${clampedHealth}%`,
                  backgroundColor:
                    clampedHealth > 50 ? '#00e676' : clampedHealth > 25 ? '#ffb300' : '#ef4444'
                }}
              />
            </div>
            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-zinc-200 tabular-nums">
              {clampedHealth}
            </span>
          </div>

          {/* Right: Currency, Friends, Fullscreen & Account */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] font-semibold">
            {onOpenMultiplayer && (
              <button
                onClick={isMultiplayer ? handleCopyQuickInvite : onOpenMultiplayer}
                className={`px-2 py-0.5 rounded border font-bold flex items-center gap-1 active:scale-95 ${
                  isMultiplayer
                    ? 'bg-emerald-700/80 hover:bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-blue-300'
                }`}
                title={isMultiplayer ? 'Copy Friend Invite Link' : 'Play With Friends'}
              >
                {isMultiplayer ? (
                  copiedInvite ? (
                    <Check size={11} />
                  ) : (
                    <Link2 size={11} />
                  )
                ) : (
                  <Users size={11} />
                )}
                <span>
                  {isMultiplayer
                    ? copiedInvite
                      ? 'Copied!'
                      : `${roomCode} (${remotePlayers.length})`
                    : 'Friends'}
                </span>
              </button>
            )}
            <span className="hidden sm:inline text-emerald-400 tabular-nums">1,850 Tix</span>
            <span className="hidden xs:inline text-amber-400 tabular-nums">420 R$</span>
            {is2015 && onToggleFullscreen && (
              <button
                onClick={onToggleFullscreen}
                className="hidden sm:flex p-1 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              </button>
            )}
            {onOpenAuth && (
              <button
                onClick={() => onOpenAuth(username.startsWith('Guest') ? 'signup' : 'login')}
                className="px-2 py-0.5 rounded bg-[#0074bd] hover:bg-[#005f9c] border border-sky-400/50 text-white font-bold active:scale-95 truncate max-w-[100px]"
                title="Account / Sign Up"
              >
                {username.startsWith('Guest') ? 'Sign Up' : `${username} 13+`}
              </button>
            )}
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-0.5 rounded bg-[#5865f2] hover:bg-[#4752c4] border border-indigo-300/50 text-white font-bold flex items-center gap-1 active:scale-95"
              title="Join Discord (discord.gg/N2caQX696)"
            >
              <DiscordIcon size={11} />
              <span className="hidden sm:inline">Discord</span>
            </a>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 active:scale-95"
              title={`Settings (${year})`}
            >
              <Settings size={12} />
            </button>
            <button
              onClick={onResetPlayer}
              className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-red-400 font-bold active:scale-95"
            >
              Reset
            </button>
          </div>
        </div>

        {/* 2015 Escape / Game Menu Modal */}
        {is2015 && isHelpOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 pointer-events-auto p-3">
            <div className="w-full max-w-sm bg-[#232527] border border-white/15 rounded-md shadow-2xl text-white overflow-hidden">
              <div className="px-4 py-3 bg-[#191919] border-b border-white/10 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm">DOLOX Menu ({year})</div>
                  <div className="text-[11px] text-zinc-400">{mapName}</div>
                </div>
                <button
                  onClick={() => setIsHelpOpen(false)}
                  className="p-1 rounded hover:bg-white/10 text-zinc-300"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="p-4 space-y-2 text-xs">
                <button
                  onClick={() => setIsHelpOpen(false)}
                  className="w-full py-2 rounded bg-[#00a2ff] hover:bg-[#19adff] font-bold text-white"
                >
                  Resume Game
                </button>
                <button
                  onClick={() => {
                    setIsHelpOpen(false);
                    setIsSettingsOpen(true);
                  }}
                  className="w-full py-2 rounded bg-zinc-700 hover:bg-zinc-600 font-semibold flex items-center justify-center gap-1.5"
                >
                  <Settings size={13} />
                  <span>Settings</span>
                </button>
                <button
                  onClick={() => {
                    setIsHelpOpen(false);
                    onResetPlayer();
                  }}
                  className="w-full py-2 rounded bg-zinc-700 hover:bg-zinc-600 font-semibold"
                >
                  Reset Character (OOF)
                </button>
                {onToggleFullscreen && (
                  <button
                    onClick={() => {
                      setIsHelpOpen(false);
                      onToggleFullscreen();
                    }}
                    className="w-full py-2 rounded bg-zinc-700 hover:bg-zinc-600 font-semibold"
                  >
                    {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                  </button>
                )}
                {onExitGame && (
                  <button
                    onClick={() => {
                      setIsHelpOpen(false);
                      onExitGame();
                    }}
                    className="w-full py-2 rounded bg-red-600 hover:bg-red-500 font-bold"
                  >
                    Leave Game
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2014-2015 Leaderboard Overlay */}
        {isLeaderboardOpen && (
          <div
            className={`absolute top-12 right-2 sm:right-3 ${
              isFriendRequestEra ? 'w-64 sm:w-72' : 'w-52 sm:w-60'
            } rounded shadow-xl pointer-events-auto p-2 text-xs z-30 ${
              is2015
                ? 'bg-[#191919]/85 border border-white/10'
                : 'bg-[#1f2023]/95 border border-[#33353b]'
            }`}
          >
            <div className="font-bold text-zinc-200 border-b border-zinc-700 pb-1 flex justify-between">
              <span>{isMultiplayer ? `Server ${roomCode}` : 'Players'}</span>
              <span className="text-zinc-400">
                {isFriendRequestEra ? 'KOs/Wipes · Friend' : 'KOs / Wipes'}
              </span>
            </div>
            <div className="mt-1.5 space-y-1.5 max-h-48 overflow-y-auto">
              {isMultiplayer ? (
                remotePlayers.map(p => (
                  <div key={p.id} className="flex items-center justify-between gap-1.5 text-zinc-300">
                    <button
                      type="button"
                      onClick={() => openPublicProfileForPlayer(p)}
                      className={`flex items-center gap-1 truncate min-w-0 hover:underline text-left ${
                        p.id === selfPlayerId ? 'font-bold text-white' : 'hover:text-sky-300'
                      }`}
                      title={`View ${p.username}'s public profile`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shrink-0" />
                      <span className="truncate">{p.username}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-mono text-amber-400 tabular-nums mr-0.5">
                        {p.knockouts}/{p.wipes}
                      </span>
                      {p.id !== selfPlayerId && (
                        <>
                          {renderFriendActionControl(p.id, p.username, false, true)}
                          {renderReportButton(p.id, p.username, false, true)}
                        </>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <div className="flex items-center justify-between gap-1.5 text-zinc-300">
                    <button
                      type="button"
                      onClick={openPublicProfileForSelf}
                      className="font-medium text-white flex items-center gap-1 truncate min-w-0 hover:underline text-left"
                      title="View your public profile"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shrink-0" />
                      <span className="truncate">{username}</span>
                    </button>
                    <span className="font-mono text-amber-400 shrink-0 tabular-nums">
                      {knockouts}/{wipes}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 text-zinc-400">
                    <button
                      type="button"
                      onClick={() => openPublicProfileForNpc('Builderman')}
                      className="flex items-center gap-1 truncate min-w-0 hover:underline hover:text-amber-300 text-left"
                      title="View Builderman's public profile"
                    >
                      <span className="w-2 h-2 rounded-full bg-zinc-500 inline-block shrink-0" />
                      <span
                        className={`truncate ${
                          bannedNpcNames.includes('Builderman') ? 'line-through text-red-400' : ''
                        }`}
                      >
                        Builderman
                      </span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-mono tabular-nums mr-0.5">99/0</span>
                      {!bannedNpcNames.includes('Builderman') &&
                        renderFriendActionControl('npc_builderman', 'Builderman', true, true)}
                      {renderReportButton('npc_builderman', 'Builderman', true, true)}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* In-game Chat & 2014 Bubble / Safe Chat */}
        {settings.showChatBox && (isChatOpen || isSafeChatOpen) && (
          <div className="absolute top-12 left-2 sm:left-3 w-72 sm:w-80 pointer-events-auto z-30">
            <div
              className={`rounded p-2 text-[11px] space-y-1 border max-h-32 overflow-y-auto ${
                is2015
                  ? 'bg-[#191919]/85 border-white/10'
                  : 'bg-[#1f2023]/90 border-zinc-800'
              }`}
            >
              {isBubbleChatEra && (
                <div className="text-[9px] uppercase tracking-wider font-bold text-sky-300 border-b border-white/10 pb-0.5 mb-1">
                  2010–2015 Bubble Chat Active
                </div>
              )}
              {chatLines.map((msg, i) => (
                <div key={i} className="text-zinc-200 break-words">
                  {msg}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="mt-1 flex gap-1">
              <input
                type="text"
                value={chatMessage}
                onChange={e => setChatMessage(e.target.value)}
                placeholder={
                  year >= 2014
                    ? 'Chat or /e dance1-3, cheer, wave'
                    : year >= 2013
                    ? 'Chat or /e dance, /e cheer, /e wave'
                    : isBubbleChatEra
                    ? 'Type to show 3D bubble...'
                    : "To chat click here or press '/'"
                }
                className="flex-1 bg-[#1f2023] border border-zinc-700 rounded px-2 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#00a2ff]"
              />
              {isSafeChatEra && (
                <button
                  type="button"
                  onClick={() => setIsSafeChatOpen(prev => !prev)}
                  className={`px-2 py-1 rounded border text-xs font-bold flex items-center gap-1 shrink-0 ${
                    isSafeChatOpen
                      ? 'bg-[#0074bd] border-sky-400 text-white'
                      : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-600 text-sky-300'
                  }`}
                  title="Open Safe Chat Phrases"
                >
                  <Smile size={14} />
                </button>
              )}
            </form>
            {renderSafeChatPopover()}
          </div>
        )}

        {renderObbyStageTracker('top-11')}
        {renderShiftLockCrosshair()}
        {renderFpsBadge('bottom-2 right-2')}
        {renderIncomingFriendRequestsPopup(true)}
        {renderReportAbuseModal(true)}
        {renderPublicProfileModal()}
        {renderSettingsModal()}
      </div>
    );
  }

  // Era 2: 2005-2013 Classic Era HUD (2006-2008 Vertical Health + 2009-2013 Horizontal CoreGui Health)
  const showClassicHealth = year >= 2006;

  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      {/* Damage Flash & Low Health Overlay (2006-2013) */}
      {showClassicHealth && (damageFlash || clampedHealth <= 25) && (
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
            damageFlash || clampedHealth <= 0
              ? 'border-4 border-red-500/80 bg-red-600/25'
              : 'border-2 border-red-600/45 bg-red-900/10 animate-pulse'
          }`}
        />
      )}

      {clampedHealth <= 0 && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded bg-red-700/95 border border-red-300/70 text-white font-black text-xs shadow-xl tracking-wide">
          OOF! Respawning...
        </div>
      )}

      {renderObbyStageTracker(
        year >= 2009 && year <= 2010
          ? 'top-[88px]'
          : year >= 2006 && year <= 2008
          ? 'top-11'
          : year >= 2011 && year <= 2013
          ? 'top-14'
          : 'top-2'
      )}

      {/* Mobile Chat & Leaderboard Toggle Buttons */}
      <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-auto sm:hidden z-20">
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="p-1.5 rounded-md bg-[#005fb8]/90 border border-[#003b73] text-white shadow"
          title="Toggle Chat"
        >
          <MessageSquare size={15} />
        </button>
        <button
          onClick={() => setIsLeaderboardOpen(!isLeaderboardOpen)}
          className="relative p-1.5 rounded-md bg-[#005fb8]/90 border border-[#003b73] text-white shadow"
          title="Toggle Leaderstats"
        >
          <Users size={15} />
          {isFriendRequestEra && incomingFriendRequests.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center leading-none">
              {incomingFriendRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* 2006-2008 Classic Vertical Health Bar (Right Edge, Always Visible) */}
      {year >= 2006 && year <= 2008 && (
        <div className="absolute top-16 right-2 sm:top-1/2 sm:-translate-y-1/2 sm:right-3 z-20 pointer-events-auto flex flex-col items-center bg-[#d4d0c8]/95 border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] rounded-xs px-1.5 py-2 shadow-lg">
          <span className="text-[9px] font-black uppercase tracking-wider text-zinc-900 mb-1">
            Health
          </span>
          <div className="w-4 sm:w-5 h-24 sm:h-32 bg-[#8b0000] border border-[#333] shadow-inner relative overflow-hidden flex flex-col justify-end">
            <div
              className="w-full transition-all duration-150"
              style={{
                height: `${clampedHealth}%`,
                background:
                  clampedHealth > 50
                    ? 'linear-gradient(90deg, #4ade80 0%, #22c55e 55%, #15803d 100%)'
                    : clampedHealth > 25
                    ? 'linear-gradient(90deg, #fde047 0%, #eab308 100%)'
                    : 'linear-gradient(90deg, #f87171 0%, #dc2626 100%)'
              }}
            />
          </div>
          <span className="text-[10px] font-mono font-black text-zinc-900 mt-1 tabular-nums">
            {clampedHealth}
          </span>
        </div>
      )}

      {/* 2009-2013 Classic Horizontal CoreGui Health Bar (Top Center / Mobile Top Right, Always Visible) */}
      {year >= 2009 && year <= 2013 && (
        <div className="absolute top-2 right-2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-20 pointer-events-auto flex items-center gap-2 bg-[#1a1e26]/90 border-2 border-[#4b5563] rounded-md px-2.5 py-1 shadow-lg">
          <div className="w-5 h-5 rounded-xs bg-[#e53935] border border-white/60 flex items-center justify-center shrink-0 shadow-xs">
            <Plus size={14} className="text-white stroke-[3.5]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 text-[10px] font-bold text-white leading-none mb-1">
              <span className="tracking-wide uppercase">Health</span>
              <span className="font-mono text-zinc-200 tabular-nums">{clampedHealth}/100</span>
            </div>
            <div className="w-28 sm:w-36 h-3 bg-[#7f1d1d] rounded-xs overflow-hidden border border-black/70">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${clampedHealth}%`,
                  background:
                    clampedHealth > 50
                      ? 'linear-gradient(180deg, #4ade80 0%, #16a34a 100%)'
                      : clampedHealth > 25
                      ? 'linear-gradient(180deg, #fde047 0%, #d97706 100%)'
                      : 'linear-gradient(180deg, #f87171 0%, #dc2626 100%)'
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Classic Top Chat Bar: "Say: [input]" + 2007-2014 Safe Chat & 2010-2015 Bubble Chat */}
      <div className={`absolute top-2 left-2 sm:left-3 w-72 sm:w-80 pointer-events-auto z-20 ${
        settings.showChatBox ? (isChatOpen || isSafeChatOpen ? 'block' : 'hidden sm:block') : 'hidden'
      }`}>
        <form onSubmit={handleSendChat} className="flex items-center gap-1 bg-[#005fb8]/90 border-2 border-[#003b73] rounded-md px-2 py-1 shadow-md">
          {isSafeChatEra && (
            <button
              type="button"
              onClick={() => setIsSafeChatOpen(prev => !prev)}
              className={`p-1 rounded border transition active:scale-95 shrink-0 ${
                isSafeChatOpen
                  ? 'bg-amber-400 text-black border-amber-200'
                  : 'bg-[#004280] hover:bg-[#003366] text-white border-blue-300/40'
              }`}
              title="Safe Chat (2007-2014)"
            >
              <Smile size={13} />
            </button>
          )}
          <span className="font-bold text-white text-xs mr-1">Say:</span>
          <input
            type="text"
            value={chatMessage}
            onChange={e => setChatMessage(e.target.value)}
            placeholder={
              year >= 2014
                ? 'Bubble chat or /e dance1-3, cheer, wave'
                : year >= 2013
                ? 'Bubble chat or /e dance, cheer, wave'
                : isBubbleChatEra
                ? 'Bubble chat...'
                : 'Type your message...'
            }
            className="flex-1 bg-white text-black text-xs px-1.5 py-0.5 rounded border border-[#003b73] focus:outline-none min-w-0"
          />
          {isBubbleChatEra && (
            <span
              className="text-[9px] font-black bg-white/90 text-[#004b93] px-1 py-0.5 rounded shrink-0"
              title="3D Overhead Bubble Chat Active (2010-2015)"
            >
              BUBBLE
            </span>
          )}
        </form>

        {renderSafeChatPopover()}

        {/* Chat History Box */}
        <div className="mt-1 bg-black/70 rounded p-1.5 text-[11px] space-y-0.5 text-white max-h-24 overflow-y-auto">
          {chatLines.map((msg, i) => (
            <div key={i} className="leading-tight drop-shadow">{msg}</div>
          ))}
        </div>
      </div>

      {/* Classic Top-Right Leaderstats Table (Collapsible on mobile) */}
      <div className={`absolute top-12 sm:top-2 right-2 sm:right-3 pointer-events-auto z-20 ${
        isLeaderboardOpen ? 'block' : 'hidden sm:block'
      }`}>
        <div className="bg-[#005fb8]/90 border-2 border-[#003b73] rounded-md overflow-hidden shadow-lg text-white text-xs max-w-[215px] sm:max-w-none">
          {/* Header */}
          <div className="bg-[#004280] px-2.5 py-1 font-bold flex items-center justify-between gap-2 border-b border-[#003b73]">
            <span className="truncate">
              {isMultiplayer ? `Server ${roomCode}` : 'DOLOX Classic'}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {onOpenMultiplayer && (
                <button
                  onClick={isMultiplayer ? handleCopyQuickInvite : onOpenMultiplayer}
                  className="text-[10px] bg-emerald-600 hover:bg-emerald-500 px-1.5 py-0.5 rounded text-white font-bold active:scale-95 flex items-center gap-0.5"
                  title={isMultiplayer ? 'Copy Friend Invite Link' : 'Host / Join Friends'}
                >
                  {isMultiplayer ? (copiedInvite ? <Check size={10} /> : <Link2 size={10} />) : <Users size={10} />}
                  <span>{isMultiplayer ? (copiedInvite ? 'Copied' : 'Invite') : 'Friends'}</span>
                </button>
              )}
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] bg-[#5865f2] hover:bg-[#4752c4] px-1.5 py-0.5 rounded text-white font-bold active:scale-95 flex items-center gap-0.5"
                title="Join Discord (discord.gg/N2caQX696)"
              >
                <DiscordIcon size={10} />
                <span className="hidden sm:inline">Discord</span>
              </a>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="text-[10px] bg-zinc-700 hover:bg-zinc-600 px-1.5 py-0.5 rounded text-white font-bold active:scale-95 flex items-center gap-0.5"
                title={`Settings (${year})`}
              >
                <Settings size={10} />
                <span className="hidden sm:inline">Settings</span>
              </button>
              <button
                onClick={onResetPlayer}
                className="text-[10px] bg-red-600 hover:bg-red-700 px-1.5 py-0.5 rounded text-white font-bold active:scale-95"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="p-1.5 sm:p-2 space-y-1 max-h-40 overflow-y-auto">
            <div
              className={`grid ${
                isReportEra ? 'grid-cols-[minmax(0,1fr)_28px_32px_auto]' : 'grid-cols-3'
              } gap-2 sm:gap-2.5 font-semibold text-[10px] sm:text-[11px] text-zinc-200 border-b border-blue-400/30 pb-0.5`}
            >
              <span>Name</span>
              <span className="text-center">KOs</span>
              <span className="text-center">Wipes</span>
              {isReportEra && (
                <span className="text-right">{isFriendRequestEra ? 'Actions' : 'Report'}</span>
              )}
            </div>
            {isMultiplayer ? (
              remotePlayers.map(p => (
                <div
                  key={p.id}
                  className={`grid ${
                    isReportEra
                      ? 'grid-cols-[minmax(0,1fr)_28px_32px_auto] items-center'
                      : 'grid-cols-3'
                  } gap-2 sm:gap-2.5 text-[10px] sm:text-[11px] ${
                    p.id === selfPlayerId ? 'font-bold text-amber-300' : 'text-blue-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openPublicProfileForPlayer(p)}
                    className="truncate text-left hover:underline"
                    title={`View ${p.username}'s public profile`}
                  >
                    {p.username}
                  </button>
                  <span className="text-center font-mono text-emerald-300">{p.knockouts}</span>
                  <span className="text-center font-mono text-red-300">{p.wipes}</span>
                  {isReportEra && (
                    <div className="flex justify-end items-center gap-1">
                      {p.id !== selfPlayerId ? (
                        <>
                          {isFriendRequestEra &&
                            renderFriendActionControl(p.id, p.username, false, false)}
                          {renderReportButton(p.id, p.username, false, false)}
                        </>
                      ) : (
                        <span className="text-[9px] text-blue-200/70">You</span>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <>
                <div
                  className={`grid ${
                    isReportEra
                      ? 'grid-cols-[minmax(0,1fr)_28px_32px_auto] items-center'
                      : 'grid-cols-3'
                  } gap-2 sm:gap-2.5 text-[10px] sm:text-[11px]`}
                >
                  <button
                    type="button"
                    onClick={openPublicProfileForSelf}
                    className="font-bold text-amber-300 truncate text-left hover:underline"
                    title="View your public profile"
                  >
                    {username}
                  </button>
                  <span className="text-center font-mono text-emerald-300">{knockouts}</span>
                  <span className="text-center font-mono text-red-300">{wipes}</span>
                  {isReportEra && (
                    <span className="text-right text-[9px] text-blue-200/70">You</span>
                  )}
                </div>
                <div
                  className={`grid ${
                    isReportEra
                      ? 'grid-cols-[minmax(0,1fr)_28px_32px_auto] items-center'
                      : 'grid-cols-3'
                  } gap-2 sm:gap-2.5 text-[10px] sm:text-[11px] text-blue-200`}
                >
                  <button
                    type="button"
                    onClick={() => openPublicProfileForNpc('Telamon')}
                    className={`truncate text-left hover:underline ${
                      isReportEra && bannedNpcNames.includes('Telamon')
                        ? 'line-through text-red-300'
                        : 'hover:text-amber-300'
                    }`}
                    title="View Telamon's public profile"
                  >
                    Telamon
                  </button>
                  <span className="text-center font-mono">42</span>
                  <span className="text-center font-mono">1</span>
                  {isReportEra && (
                    <div className="flex justify-end items-center gap-1">
                      {isFriendRequestEra &&
                        !bannedNpcNames.includes('Telamon') &&
                        renderFriendActionControl('npc_telamon', 'Telamon', true, false)}
                      {renderReportButton('npc_telamon', 'Telamon', true, false)}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Classic Green/Red Health Bar inside Leaderstats */}
          <div className="bg-[#002f5c] p-1 sm:p-1.5 flex items-center justify-between border-t border-[#003b73]">
            <span className="text-[9px] sm:text-[10px] font-bold">HEALTH:</span>
            <div className="w-20 sm:w-28 h-3 sm:h-3.5 bg-[#7f1d1d] rounded overflow-hidden border border-blue-300/40 p-0.5">
              <div
                className="h-full rounded transition-all duration-150"
                style={{
                  width: `${clampedHealth}%`,
                  backgroundColor: healthBarColor
                }}
              />
            </div>
            <span className="text-[9px] sm:text-[10px] font-mono ml-1 tabular-nums">{clampedHealth}%</span>
          </div>
        </div>
      </div>

      {renderIncomingFriendRequestsPopup(false)}
      {renderReportAbuseModal(false)}
      {/* 2006-2010 Classic CoreGui Bar: Fullscreen, Help..., Exit */}
      {year >= 2006 && year <= 2010 && (
        <div
          className={`absolute z-20 pointer-events-auto flex items-center gap-1 ${
            year <= 2008
              ? 'top-2 right-2 sm:top-2 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto'
              : 'top-14 right-2 sm:top-14 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto'
          }`}
        >
          <button
            type="button"
            onClick={() => onToggleFullscreen?.()}
            className="flex items-center gap-1 px-2 py-1 text-[10px] sm:text-[11px] font-bold bg-[#d4d0c8]/95 hover:bg-[#e8e4dc] active:bg-[#bfbbb2] text-zinc-900 border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] rounded-xs shadow-md active:scale-95 transition"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            <span>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsExitConfirmOpen(false);
              setIsHelpOpen(prev => !prev);
            }}
            className="flex items-center gap-1 px-2 py-1 text-[10px] sm:text-[11px] font-bold bg-[#d4d0c8]/95 hover:bg-[#e8e4dc] active:bg-[#bfbbb2] text-zinc-900 border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] rounded-xs shadow-md active:scale-95 transition"
            title="DOLOX Help & Controls"
          >
            <HelpCircle size={12} />
            <span>Help...</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsHelpOpen(false);
              setIsExitConfirmOpen(false);
              setIsSettingsOpen(true);
            }}
            className="flex items-center gap-1 px-2 py-1 text-[10px] sm:text-[11px] font-bold bg-[#d4d0c8]/95 hover:bg-[#e8e4dc] active:bg-[#bfbbb2] text-zinc-900 border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] rounded-xs shadow-md active:scale-95 transition"
            title={`DOLOX Settings (${year})`}
          >
            <Settings size={12} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsHelpOpen(false);
              setIsExitConfirmOpen(true);
            }}
            className="flex items-center gap-1 px-2 py-1 text-[10px] sm:text-[11px] font-bold bg-[#d4d0c8]/95 hover:bg-red-100 active:bg-red-200 text-[#991b1b] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] rounded-xs shadow-md active:scale-95 transition"
            title="Exit Place"
          >
            <LogOut size={12} />
            <span>Exit</span>
          </button>
        </div>
      )}

      {/* 2011-2013 Classic CoreGui Settings Pill */}
      {year >= 2011 && year <= 2013 && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1a1e26]/90 hover:bg-[#273040] border border-[#4b5563] text-white text-[10px] sm:text-[11px] font-bold shadow-lg active:scale-95 transition"
            title={`DOLOX Settings (${year})`}
          >
            <Settings size={12} className="text-sky-300" />
            <span>Settings</span>
          </button>
        </div>
      )}

      {/* 2006-2010 Classic Help Dialog */}
      {year >= 2006 && year <= 2010 && isHelpOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 pointer-events-auto p-3">
          <div className="w-full max-w-sm bg-[#d4d0c8] border-2 border-t-white border-l-white border-r-[#444] border-b-[#444] shadow-2xl text-zinc-900 text-xs">
            <div className="bg-gradient-to-r from-[#0054e3] to-[#2785ff] text-white font-bold px-2.5 py-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <HelpCircle size={14} />
                <span>DOLOX Help ({year})</span>
              </span>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                className="w-5 h-5 bg-[#d64428] hover:bg-[#eb5638] border border-white/60 rounded-xs flex items-center justify-center text-white"
              >
                <X size={12} />
              </button>
            </div>
            <div className="p-3 space-y-2.5">
              <div className="bg-white border border-[#888] p-2 space-y-1.5 text-[11px]">
                <div className="font-bold text-[#004280] border-b border-zinc-200 pb-1">
                  Controls & Gameplay
                </div>
                <div className="grid grid-cols-[95px_1fr] gap-y-1">
                  <span className="font-bold">Move:</span>
                  <span>W A S D / Arrows / Touch Joystick</span>
                  <span className="font-bold">Jump:</span>
                  <span>Spacebar or JUMP Button</span>
                  <span className="font-bold">Camera:</span>
                  <span>Right-Drag or Swipe Screen</span>
                  <span className="font-bold">Zoom:</span>
                  <span>Mouse Scroll or Pinch</span>
                  <span className="font-bold">Weapons/Tools:</span>
                  <span>Keys 1–8 or Mobile Tool Bar</span>
                  <span className="font-bold">Use Tool:</span>
                  <span>Left-Click or Action Button</span>
                  <span className="font-bold">Reset (OOF):</span>
                  <span>Click Reset in Leaderstats</span>
                </div>
              </div>
              <div className="text-[10px] text-zinc-700">
                Tip: Health regenerates gradually after taking damage. Use Fullscreen for full-window classic play.
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsHelpOpen(false)}
                  className="px-4 py-1 font-bold bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] active:scale-95"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2006-2010 Classic Exit Confirmation Dialog */}
      {year >= 2006 && year <= 2010 && isExitConfirmOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 pointer-events-auto p-3">
          <div className="w-full max-w-xs bg-[#d4d0c8] border-2 border-t-white border-l-white border-r-[#444] border-b-[#444] shadow-2xl text-zinc-900 text-xs">
            <div className="bg-gradient-to-r from-[#0054e3] to-[#2785ff] text-white font-bold px-2.5 py-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <LogOut size={14} />
                <span>Leave DOLOX Place?</span>
              </span>
              <button
                type="button"
                onClick={() => setIsExitConfirmOpen(false)}
                className="w-5 h-5 bg-[#d64428] hover:bg-[#eb5638] border border-white/60 rounded-xs flex items-center justify-center text-white"
              >
                <X size={12} />
              </button>
            </div>
            <div className="p-3 space-y-3">
              <p className="text-[11px] leading-snug">
                Are you sure you want to exit <span className="font-bold">{mapName}</span> and leave the DOLOX {year} client?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsExitConfirmOpen(false)}
                  className="px-3 py-1 font-bold bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsExitConfirmOpen(false);
                    onExitGame?.();
                  }}
                  className="px-3 py-1 font-bold bg-[#c4281c] hover:bg-[#dc3528] text-white border-2 border-t-[#ff8f85] border-l-[#ff8f85] border-r-[#691009] border-b-[#691009] active:scale-95"
                >
                  Exit Place
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {renderShiftLockCrosshair()}
      {renderFpsBadge('bottom-2 right-2')}
      {renderPublicProfileModal()}
      {renderSettingsModal()}
    </div>
  );
};
