import React, { useEffect, useState } from 'react';
import {
  X,
  UserPlus,
  UserCheck,
  UserX,
  Clock,
  Flag,
  Crown,
  ShieldAlert,
  Copy,
  Check,
  Swords,
  Skull,
  Heart,
  Wrench,
  Sparkles
} from 'lucide-react';
import type { AvatarColors, MembershipTier, RobloxYear, ToolType } from '../types/roblox';
import { fetchPublicProfileByUsername, type PublicPlayerProfile } from '../utils/publicProfilesStorage';
import { isSafeBannerDataUrl } from '../utils/profileBannerStorage';

export interface PublicProfileData {
  id: string;
  username: string;
  isSelf: boolean;
  isNpc: boolean;
  isOwner: boolean;
  isBanned: boolean;
  knockouts: number;
  wipes: number;
  health?: number;
  activeTool?: ToolType;
  avatarColors: AvatarColors;
  bio?: string;
  bannerUrl?: string;
  membership?: MembershipTier;
  joinedYear?: RobloxYear;
}

interface PublicProfileModalProps {
  profile: PublicProfileData | null;
  year: RobloxYear;
  onClose: () => void;
  isFriend: boolean;
  isPending: boolean;
  isIncoming: boolean;
  canFriendRequest: boolean;
  canReport: boolean;
  onAddFriend?: () => void;
  onRemoveFriend?: () => void;
  onRespondFriend?: (accept: boolean) => void;
  onReport?: () => void;
}

const TOOL_LABELS: Record<ToolType, string> = {
  cursor: 'Select / Arrow',
  trowel: 'Wall Trowel',
  move: 'Move Tool',
  resize: 'Resize Tool',
  rotate: 'Rotate Tool',
  delete: 'Hammer / Delete',
  paint: 'Paint Tool',
  sword: 'Linked Sword',
  rocket: 'Rocket Launcher',
  superball: 'Superball',
  slingshot: 'Slingshot',
  timebomb: 'Timebomb'
};

function getDefaultBio(profile: PublicProfileData, year: RobloxYear): string {
  if (profile.bio) return profile.bio;
  const lower = profile.username.trim().toLowerCase();
  if (lower === 'builderman') {
    return 'Welcome to DOLOX! Official co-owner & master builder. Keep building awesome places!';
  }
  if (lower === 'abdulaziz' || lower === 'abdulaziz9022') {
    return 'DOLOX Owner & creator. Thanks for playing the classic 2004–2015 Time Machine!';
  }
  if (lower === 'telamon') {
    return 'Sword Fight on the Heights champion. Bring your Linked Sword and watch out for the Illumina!';
  }
  if (profile.isBanned) {
    return 'This account is currently banned for 1 month. Avatar hats, shirts, t-shirts, and pants have been removed.';
  }
  if (profile.isSelf) {
    return `Playing DOLOX ${year} Classic Time Machine. Add friends, customize your avatar, and build worlds!`;
  }
  return `DOLOX ${year} player currently online in this server. Send a friend request to team up!`;
}

function AvatarPortraitSVG({
  avatar,
  isBanned
}: {
  avatar: AvatarColors;
  isBanned: boolean;
}) {
  const head = avatar.head || '#f5cd2f';
  const torso = avatar.torso || '#0d69ac';
  const leftArm = avatar.leftArm || head;
  const rightArm = avatar.rightArm || head;
  const leftLeg = avatar.leftLeg || '#4b974a';
  const rightLeg = avatar.rightLeg || '#4b974a';
  const hasHat = !isBanned && Boolean(avatar.equippedHatId || avatar.equippedUgcId);
  const hasShirt = !isBanned && Boolean(avatar.shirtId);
  const hasTShirt = !isBanned && Boolean(avatar.tshirtId);
  const hasPants = !isBanned && Boolean(avatar.pantsId);
  const isRound = avatar.headType === 'ball';

  return (
    <svg viewBox="0 0 110 130" className="w-24 h-28 drop-shadow-md">
      {/* Legs */}
      <rect x="33" y="80" width="20" height="40" rx="2" fill={hasPants ? '#1f2937' : leftLeg} stroke="#111827" strokeWidth="1.5" />
      <rect x="57" y="80" width="20" height="40" rx="2" fill={hasPants ? '#1f2937' : rightLeg} stroke="#111827" strokeWidth="1.5" />
      {/* Arms */}
      <rect x="13" y="42" width="18" height="38" rx="2" fill={hasShirt ? torso : leftArm} stroke="#111827" strokeWidth="1.5" />
      <rect x="79" y="42" width="18" height="38" rx="2" fill={hasShirt ? torso : rightArm} stroke="#111827" strokeWidth="1.5" />
      {/* Hands if wearing shirt */}
      {hasShirt && (
        <>
          <rect x="13" y="68" width="18" height="12" rx="1" fill={leftArm} stroke="#111827" strokeWidth="1.2" />
          <rect x="79" y="68" width="18" height="12" rx="1" fill={rightArm} stroke="#111827" strokeWidth="1.2" />
        </>
      )}
      {/* Torso */}
      <rect x="33" y="42" width="44" height="38" rx="2" fill={torso} stroke="#111827" strokeWidth="1.5" />
      {hasTShirt && (
        <rect x="40" y="48" width="30" height="24" rx="2" fill="#facc15" fillOpacity="0.9" stroke="#111827" strokeWidth="1" />
      )}
      {/* Head */}
      {isRound ? (
        <circle cx="55" cy="26" r="15" fill={head} stroke="#111827" strokeWidth="1.5" />
      ) : (
        <rect x="40" y="12" width="30" height="28" rx="6" fill={head} stroke="#111827" strokeWidth="1.5" />
      )}
      {/* Classic Face */}
      <circle cx="49" cy="24" r="2.1" fill="#111827" />
      <circle cx="61" cy="24" r="2.1" fill="#111827" />
      <path d="M48 31 Q55 36 62 31" stroke="#111827" strokeWidth="2.1" fill="none" strokeLinecap="round" />
      {/* Hat / Hair indicator when not banned */}
      {hasHat && (
        <g>
          <path d="M36 16 Q55 2 74 16 Z" fill="#1e40af" stroke="#111827" strokeWidth="1.5" />
          <rect x="34" y="15" width="46" height="4.5" rx="2" fill="#1d4ed8" stroke="#111827" strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({
  profile,
  year,
  onClose,
  isFriend,
  isPending,
  isIncoming,
  canFriendRequest,
  canReport,
  onAddFriend,
  onRemoveFriend,
  onRespondFriend,
  onReport
}) => {
  const [copied, setCopied] = useState(false);
  const [liveProfile, setLiveProfile] = useState<PublicPlayerProfile | null>(null);

  useEffect(() => {
    let active = true;
    setLiveProfile(null);
    if (!profile?.username || profile.isNpc) return;
    fetchPublicProfileByUsername(profile.username).then(fetched => {
      if (active && fetched) {
        setLiveProfile(fetched);
      }
    });
    return () => {
      active = false;
    };
  }, [profile?.username, profile?.isNpc]);

  if (!profile) return null;

  const is2004 = year === 2004;
  const isClassicXP = year >= 2005 && year <= 2010;
  const isDark = year >= 2014;
  const kdRatio =
    profile.wipes > 0 ? (profile.knockouts / profile.wipes).toFixed(2) : profile.knockouts.toFixed(2);
  const effectiveBio = liveProfile?.bio || profile.bio;
  const bio = getDefaultBio({ ...profile, bio: effectiveBio }, year);
  const bannerUrl =
    (isSafeBannerDataUrl(liveProfile?.profileBannerUrl) ? liveProfile?.profileBannerUrl : undefined) ||
    (isSafeBannerDataUrl(profile.bannerUrl) ? profile.bannerUrl : undefined);
  const effectiveMembership = liveProfile?.membership || profile.membership;
  const joinYear =
    liveProfile?.joinYear ??
    profile.joinedYear ??
    (profile.username.toLowerCase() === 'builderman' || profile.username.toLowerCase() === 'telamon'
      ? 2006
      : profile.isOwner
      ? 2004
      : year);

  const equippedTags: string[] = [];
  if (!profile.isBanned) {
    if (profile.avatarColors.equippedHatId) equippedTags.push('Hat');
    if (profile.avatarColors.equippedUgcId) equippedTags.push('Hair / UGC');
    if (profile.avatarColors.shirtId) equippedTags.push('Shirt');
    if (profile.avatarColors.tshirtId) equippedTags.push('T-Shirt');
    if (profile.avatarColors.pantsId) equippedTags.push('Pants');
    if (profile.avatarColors.customGearId) equippedTags.push('Gear');
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.username);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const renderActions = (classicStyle: boolean) => (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {!profile.isSelf && canFriendRequest && !profile.isBanned && (
        isIncoming ? (
          <>
            <button
              type="button"
              onClick={() => onRespondFriend?.(true)}
              className="flex-1 min-w-[90px] py-1.5 px-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
            >
              <UserCheck size={13} />
              <span>Accept Friend</span>
            </button>
            <button
              type="button"
              onClick={() => onRespondFriend?.(false)}
              className="py-1.5 px-2.5 rounded bg-zinc-700 hover:bg-red-600 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
            >
              <UserX size={13} />
              <span>Decline</span>
            </button>
          </>
        ) : isFriend ? (
          <button
            type="button"
            onClick={onRemoveFriend}
            className="flex-1 min-w-[110px] py-1.5 px-2.5 rounded bg-emerald-600 hover:bg-red-600 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition"
            title="Click to unfriend"
          >
            <UserCheck size={13} />
            <span>Friends · Unfriend</span>
          </button>
        ) : isPending ? (
          <span className="flex-1 min-w-[110px] py-1.5 px-2.5 rounded bg-amber-500/80 text-zinc-950 font-bold text-xs flex items-center justify-center gap-1">
            <Clock size={13} />
            <span>Request Pending</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={onAddFriend}
            className="flex-1 min-w-[110px] py-1.5 px-2.5 rounded bg-[#0074bd] hover:bg-[#008ae0] text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
          >
            <UserPlus size={13} />
            <span>Add Friend</span>
          </button>
        )
      )}

      <button
        type="button"
        onClick={handleCopy}
        className={`py-1.5 px-2.5 rounded font-bold text-xs flex items-center gap-1 active:scale-95 ${
          classicStyle
            ? 'bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] text-zinc-900'
            : 'bg-zinc-700 hover:bg-zinc-600 text-zinc-100'
        }`}
        title="Copy username"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        <span>{copied ? 'Copied!' : 'Copy Name'}</span>
      </button>

      {!profile.isSelf && canReport && !profile.isOwner && !profile.isBanned && (
        <button
          type="button"
          onClick={onReport}
          className="py-1.5 px-2.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95"
          title="Report Abuse (1-month ban)"
        >
          <Flag size={12} />
          <span>Report</span>
        </button>
      )}
    </div>
  );

  const shellClass = is2004
    ? 'bg-[#1a1f28] border-2 border-emerald-500/80 text-emerald-100 font-mono rounded shadow-2xl'
    : isClassicXP
    ? 'bg-[#d4d0c8] border-2 border-t-white border-l-white border-r-[#444] border-b-[#444] text-zinc-900 shadow-2xl'
    : isDark
    ? 'bg-[#232527]/95 border border-white/15 text-white rounded-md shadow-2xl'
    : 'bg-[#1f2633]/95 border border-[#465570] text-white rounded-md shadow-2xl';

  const headerClass = is2004
    ? 'bg-[#0f1318] border-b border-emerald-500/50 text-emerald-300'
    : isClassicXP
    ? 'bg-gradient-to-r from-[#0054e3] to-[#2785ff] text-white'
    : isDark
    ? 'bg-[#191919] border-b border-white/10 text-white'
    : 'bg-[#123c6e] border-b border-[#2b62a6] text-white';

  const panelClass = is2004
    ? 'bg-[#12161d] border border-emerald-500/35 rounded p-2.5'
    : isClassicXP
    ? 'bg-white border border-[#888] p-2.5'
    : 'bg-black/30 border border-white/10 rounded p-2.5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 pointer-events-auto p-3">
      <div className={`w-full max-w-md overflow-hidden text-xs ${shellClass}`}>
        {/* Header */}
        <div className={`px-3 py-2 flex items-center justify-between gap-2 ${headerClass}`}>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-black text-sm truncate">{profile.username}'s Profile</span>
            {profile.isOwner && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[9px] font-black uppercase shrink-0">
                <Crown size={9} />
                <span>Owner</span>
              </span>
            )}
            {profile.isBanned && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase shrink-0">
                <ShieldAlert size={9} />
                <span>Banned</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={
              isClassicXP
                ? 'w-5 h-5 bg-[#d64428] hover:bg-[#eb5638] border border-white/60 rounded-xs flex items-center justify-center text-white'
                : 'p-1 rounded hover:bg-white/15'
            }
            title="Close Profile"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[78vh] overflow-y-auto">
          {/* Public Profile Banner */}
          <div className="relative h-24 w-full overflow-hidden bg-gradient-to-r from-[#0055a5] via-[#0074bd] to-[#34a2e3] border-b border-black/20">
            {bannerUrl && (
              <img
                src={bannerUrl}
                alt={`${profile.username}'s banner`}
                className="w-full h-full object-cover object-center"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
            <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2 text-white">
              <span className="font-black text-sm drop-shadow truncate">{profile.username}</span>
              {effectiveMembership && effectiveMembership !== 'None' && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/90 text-zinc-950 text-[9px] font-black uppercase shrink-0">
                  {effectiveMembership}
                </span>
              )}
            </div>
          </div>

          <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-[108px_1fr] gap-3">
            {/* Avatar Card */}
            <div className={`${panelClass} flex flex-col items-center justify-center gap-1`}>
              <AvatarPortraitSVG avatar={profile.avatarColors} isBanned={profile.isBanned} />
              <div className="flex items-center gap-1 text-[10px] font-bold">
                <span
                  className={`w-2 h-2 rounded-full ${
                    profile.isBanned
                      ? 'bg-red-500'
                      : profile.isNpc
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span>
                  {profile.isBanned
                    ? 'Banned'
                    : profile.isSelf
                    ? 'You'
                    : profile.isNpc
                    ? 'Legend'
                    : 'Online'}
                </span>
              </div>
            </div>

            {/* Public Details */}
            <div className="space-y-2 min-w-0">
              <div className={panelClass}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-black text-sm truncate">{profile.username}</span>
                  <span className="text-[10px] opacity-70 shrink-0">Joined {joinYear}</span>
                </div>
                <p className="text-[11px] leading-snug opacity-85">{bio}</p>
              </div>

              {/* Stats Strip */}
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className={panelClass}>
                  <div className="flex items-center justify-center gap-0.5 text-[9px] uppercase opacity-70 font-bold">
                    <Swords size={10} />
                    <span>KOs</span>
                  </div>
                  <div className="font-black text-sm text-emerald-500 tabular-nums">{profile.knockouts}</div>
                </div>
                <div className={panelClass}>
                  <div className="flex items-center justify-center gap-0.5 text-[9px] uppercase opacity-70 font-bold">
                    <Skull size={10} />
                    <span>Wipes</span>
                  </div>
                  <div className="font-black text-sm text-red-500 tabular-nums">{profile.wipes}</div>
                </div>
                <div className={panelClass}>
                  <div className="flex items-center justify-center gap-0.5 text-[9px] uppercase opacity-70 font-bold">
                    <Sparkles size={10} />
                    <span>K/D</span>
                  </div>
                  <div className="font-black text-sm text-amber-500 tabular-nums">{kdRatio}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Status & Equipped Items */}
          <div className={`${panelClass} flex flex-wrap items-center justify-between gap-2 text-[11px]`}>
            <div className="flex items-center gap-3">
              {typeof profile.health === 'number' && (
                <span className="inline-flex items-center gap-1 font-bold">
                  <Heart size={12} className="text-red-500" />
                  <span>{Math.max(0, Math.round(profile.health))}% HP</span>
                </span>
              )}
              {profile.activeTool && (
                <span className="inline-flex items-center gap-1 font-bold">
                  <Wrench size={12} className="text-sky-400" />
                  <span>{TOOL_LABELS[profile.activeTool] || profile.activeTool}</span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {profile.isBanned ? (
                <span className="px-1.5 py-0.5 rounded bg-red-600/20 border border-red-500/40 text-red-400 text-[10px] font-bold">
                  Bare Avatar (No Hat / Clothes)
                </span>
              ) : equippedTags.length > 0 ? (
                equippedTags.map(tag => (
                  <span
                    key={tag}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      isClassicXP
                        ? 'bg-[#e6eefc] text-[#004280] border border-[#93c5fd]'
                        : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                    }`}
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-[10px] opacity-60">Classic Default Outfit</span>
              )}
            </div>
          </div>

          {/* Actions */}
          {renderActions(isClassicXP)}
          </div>
        </div>
      </div>
    </div>
  );
};
