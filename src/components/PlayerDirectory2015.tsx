import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Users, Search, RefreshCw, Crown, Eye, UserCheck } from 'lucide-react';
import type { AvatarColors, RobloxYear } from '../types/roblox';
import {
  PublicPlayerProfile,
  fetchPublicProfiles,
  isOwnerUsername
} from '../utils/publicProfilesStorage';
import { isSafeBannerDataUrl } from '../utils/profileBannerStorage';
import { PublicProfileModal, type PublicProfileData } from './PublicProfileModal';

const FRIENDS_STORAGE_KEY = 'dolox_friends_v1';

function loadSavedFriends(): string[] {
  try {
    const raw = localStorage.getItem(FRIENDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((name): name is string => typeof name === 'string' && name.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function saveFriendsList(friends: string[]): void {
  try {
    localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(friends));
  } catch {
    // Ignore storage quota errors
  }
}

const DEFAULT_FRIEND_AVATAR: AvatarColors = {
  head: '#f5cd2f',
  torso: '#0d69ab',
  leftArm: '#f5cd2f',
  rightArm: '#f5cd2f',
  leftLeg: '#4b974a',
  rightLeg: '#4b974a',
  faceType: 'defaultSmile',
  headType: 'peabrain'
};

interface PlayerDirectory2015Props {
  year: RobloxYear;
  currentUsername: string;
}

export const PlayerDirectory2015: React.FC<PlayerDirectory2015Props> = ({
  year,
  currentUsername
}) => {
  const [profiles, setProfiles] = useState<PublicPlayerProfile[]>([]);
  const [friendNames, setFriendNames] = useState<string[]>(() => loadSavedFriends());
  const [filterMode, setFilterMode] = useState<'all' | 'friends'>('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<PublicProfileData | null>(null);

  const loadProfiles = useCallback(async (search: string) => {
    setLoading(true);
    try {
      const list = await fetchPublicProfiles(search);
      setProfiles(list);
      setFriendNames(loadSavedFriends());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfiles(query);
  }, [loadProfiles, query]);

  const friendSet = useMemo(
    () => new Set(friendNames.map(f => f.trim().toLowerCase())),
    [friendNames]
  );

  // Merge saved friends that don't have a synced server profile yet so they can still be searched/viewed
  const combinedProfiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, PublicPlayerProfile>();
    for (const p of profiles) {
      map.set(p.username.trim().toLowerCase(), p);
    }
    for (const friend of friendNames) {
      const key = friend.trim().toLowerCase();
      if (!key || map.has(key)) continue;
      if (q && !key.includes(q)) continue;
      map.set(key, {
        username: friend.trim(),
        avatarColors: DEFAULT_FRIEND_AVATAR,
        knockouts: 0,
        wipes: 0,
        joinYear: year,
        updatedAt: new Date(0).toISOString()
      });
    }
    const list = Array.from(map.values()).filter(p => {
      if (q && !p.username.toLowerCase().includes(q)) return false;
      if (filterMode === 'friends') return friendSet.has(p.username.trim().toLowerCase());
      return true;
    });
    // Sort friends first, then most recently updated
    return list.sort((a, b) => {
      const aFriend = friendSet.has(a.username.trim().toLowerCase()) ? 1 : 0;
      const bFriend = friendSet.has(b.username.trim().toLowerCase()) ? 1 : 0;
      if (aFriend !== bFriend) return bFriend - aFriend;
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
  }, [profiles, friendNames, friendSet, filterMode, query, year]);

  const handleAddFriend = (username: string) => {
    const clean = username.trim();
    if (!clean) return;
    setFriendNames(prev => {
      if (prev.some(f => f.toLowerCase() === clean.toLowerCase())) return prev;
      const next = [...prev, clean];
      saveFriendsList(next);
      return next;
    });
  };

  const handleRemoveFriend = (username: string) => {
    const lower = username.trim().toLowerCase();
    setFriendNames(prev => {
      const next = prev.filter(f => f.toLowerCase() !== lower);
      saveFriendsList(next);
      return next;
    });
  };

  const openProfile = (p: PublicPlayerProfile) => {
    setSelectedProfile({
      id: p.userId || `pub_${p.username.toLowerCase()}`,
      username: p.username,
      isSelf: p.username.toLowerCase() === currentUsername.trim().toLowerCase(),
      isNpc: false,
      isOwner: isOwnerUsername(p.username),
      isBanned: false,
      knockouts: p.knockouts,
      wipes: p.wipes,
      avatarColors: p.avatarColors || DEFAULT_FRIEND_AVATAR,
      bio: p.bio,
      bannerUrl: isSafeBannerDataUrl(p.profileBannerUrl) ? p.profileBannerUrl : undefined,
      membership: p.membership,
      joinedYear: p.joinYear || year
    });
  };

  const selectedIsFriend = Boolean(
    selectedProfile && friendSet.has(selectedProfile.username.trim().toLowerCase())
  );

  return (
    <>
      <div className="mb-3 rounded-lg border border-[#b8c6d4] bg-white shadow-sm overflow-hidden">
        <div className="px-3.5 py-2.5 bg-[#f4f7fb] border-b border-[#d2dce6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Users size={16} className="text-[#0074bd]" />
            <h3 className="text-xs sm:text-sm font-black text-[#111]">
              Search Players &amp; Friends ({combinedProfiles.length})
            </h3>
            <div className="inline-flex rounded-md border border-zinc-300 overflow-hidden text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2 py-0.5 transition ${
                  filterMode === 'all'
                    ? 'bg-[#0074bd] text-white'
                    : 'bg-white text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                All Players
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('friends')}
                className={`px-2 py-0.5 border-l border-zinc-300 flex items-center gap-1 transition ${
                  filterMode === 'friends'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <UserCheck size={11} />
                <span>Friends ({friendNames.length})</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search player or friend..."
                className="w-full bg-white border border-zinc-300 rounded-md pl-7 pr-2.5 py-1 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#0074bd]"
              />
            </div>
            <button
              type="button"
              onClick={() => loadProfiles(query)}
              disabled={loading}
              className="px-2 py-1 rounded-md bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 text-[11px] font-bold flex items-center gap-1 shrink-0 disabled:opacity-50"
              title="Refresh player & friend profiles"
            >
              <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        <div className="p-3">
          {combinedProfiles.length === 0 ? (
            <div className="text-center py-4 text-xs text-zinc-500 bg-[#f8fafc] rounded-md border border-zinc-200">
              {filterMode === 'friends'
                ? 'No matching friends yet. Switch to All Players to search and add friends!'
                : 'No matching players found. Try another name or click Refresh.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {combinedProfiles.map(p => {
                const lower = p.username.trim().toLowerCase();
                const isSelf = lower === currentUsername.trim().toLowerCase();
                const isFriend = friendSet.has(lower);
                const hasBanner = isSafeBannerDataUrl(p.profileBannerUrl);
                return (
                  <button
                    key={p.username}
                    type="button"
                    onClick={() => openProfile(p)}
                    className={`text-left rounded-lg overflow-hidden border bg-white shadow-xs hover:shadow transition group ${
                      isFriend ? 'border-emerald-400 hover:border-emerald-600' : 'border-zinc-200 hover:border-[#0074bd]'
                    }`}
                  >
                    {/* Mini Banner Preview */}
                    <div className="relative h-14 w-full bg-gradient-to-r from-[#0055a5] via-[#0074bd] to-[#34a2e3] overflow-hidden">
                      {hasBanner && (
                        <img
                          src={p.profileBannerUrl}
                          alt={`${p.username}'s banner`}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                        {isFriend && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-black uppercase shadow-xs">
                            <UserCheck size={9} />
                            Friend
                          </span>
                        )}
                        {isOwnerUsername(p.username) && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[9px] font-black uppercase shadow-xs">
                            <Crown size={9} />
                            Owner
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Profile Row */}
                    <div className="p-2.5 pt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 -mt-5 relative z-10 rounded-full border-2 border-white bg-[#eef3f8] shadow flex flex-col items-center justify-end overflow-hidden shrink-0">
                          <div
                            className="w-3.5 h-3.5 rounded-xs border border-black/20"
                            style={{ backgroundColor: p.avatarColors?.head || '#f5cd2f' }}
                          />
                          <div
                            className="w-5 h-3.5 border-t border-black/15"
                            style={{ backgroundColor: p.avatarColors?.torso || '#0d69ab' }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="font-black text-xs text-zinc-900 truncate">
                              {p.username}
                            </span>
                            {isSelf && (
                              <span className="text-[9px] font-bold px-1 rounded bg-sky-100 text-sky-700 border border-sky-200">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-zinc-500 truncate">
                            {p.bio || `Joined ${p.joinYear || year}`}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded bg-[#0074bd] group-hover:bg-[#005f9c] text-white text-[10px] font-bold flex items-center gap-1 shrink-0">
                        <Eye size={11} />
                        <span>View</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <PublicProfileModal
        profile={selectedProfile}
        year={year}
        onClose={() => setSelectedProfile(null)}
        isFriend={selectedIsFriend}
        isPending={false}
        isIncoming={false}
        canFriendRequest={Boolean(selectedProfile && !selectedProfile.isSelf)}
        canReport={false}
        onAddFriend={selectedProfile ? () => handleAddFriend(selectedProfile.username) : undefined}
        onRemoveFriend={selectedProfile ? () => handleRemoveFriend(selectedProfile.username) : undefined}
      />
    </>
  );
};
