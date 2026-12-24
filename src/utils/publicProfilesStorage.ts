import type { AvatarColors, MembershipTier, RobloxYear } from '../types/roblox';
import { isSafeBannerDataUrl } from './profileBannerStorage';

export interface PublicPlayerProfile {
  username: string;
  userId?: string;
  bio?: string;
  profileBannerUrl?: string;
  membership?: MembershipTier;
  joinYear?: RobloxYear;
  avatarColors: AvatarColors;
  knockouts: number;
  wipes: number;
  updatedAt: string;
}

const LOCAL_PROFILES_KEY = 'dolox_public_profiles_cache_v1';
const OWNER_USERNAMES = new Set(['abdulaziz', 'abdulaziz9022', 'builderman']);

export function isOwnerUsername(username?: string): boolean {
  return typeof username === 'string' && OWNER_USERNAMES.has(username.trim().toLowerCase());
}

function readLocalCache(): Record<string, PublicPlayerProfile> {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, PublicPlayerProfile>) : {};
  } catch {
    return {};
  }
}

function writeLocalCache(map: Record<string, PublicPlayerProfile>): void {
  try {
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export async function syncMyPublicProfile(input: {
  username: string;
  userId?: string;
  bio?: string;
  profileBannerUrl?: string | null;
  membership?: MembershipTier;
  joinYear?: RobloxYear;
  avatarColors: AvatarColors;
  knockouts?: number;
  wipes?: number;
}): Promise<PublicPlayerProfile | null> {
  const username = input.username.trim();
  if (!username) return null;

  const safeBanner =
    input.profileBannerUrl === null
      ? null
      : isSafeBannerDataUrl(input.profileBannerUrl)
      ? input.profileBannerUrl
      : undefined;

  const payload = {
    username,
    ...(input.userId ? { userId: input.userId } : {}),
    ...(input.bio?.trim() ? { bio: input.bio.trim().slice(0, 200) } : {}),
    ...(safeBanner !== undefined ? { profileBannerUrl: safeBanner } : {}),
    ...(input.membership ? { membership: input.membership } : {}),
    ...(input.joinYear ? { joinYear: input.joinYear } : {}),
    avatarColors: input.avatarColors,
    knockouts: Math.max(0, Math.floor(input.knockouts ?? 0)),
    wipes: Math.max(0, Math.floor(input.wipes ?? 0))
  };

  try {
    const res = await fetch(`/api/profiles/${encodeURIComponent(username)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const data = await res.json();
    const profile = data?.profile as PublicPlayerProfile | undefined;
    if (profile) {
      const cache = readLocalCache();
      cache[profile.username.toLowerCase()] = profile;
      writeLocalCache(cache);
      return profile;
    }
    return null;
  } catch {
    const fallback: PublicPlayerProfile = {
      username,
      ...(input.userId ? { userId: input.userId } : {}),
      ...(input.bio?.trim() ? { bio: input.bio.trim().slice(0, 200) } : {}),
      ...(typeof safeBanner === 'string' ? { profileBannerUrl: safeBanner } : {}),
      ...(input.membership ? { membership: input.membership } : {}),
      ...(input.joinYear ? { joinYear: input.joinYear } : {}),
      avatarColors: input.avatarColors,
      knockouts: payload.knockouts,
      wipes: payload.wipes,
      updatedAt: new Date().toISOString()
    };
    const cache = readLocalCache();
    cache[username.toLowerCase()] = fallback;
    writeLocalCache(cache);
    return fallback;
  }
}

export async function fetchPublicProfiles(query = ''): Promise<PublicPlayerProfile[]> {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  try {
    const res = await fetch(`/api/profiles${params.toString() ? `?${params.toString()}` : ''}`);
    if (!res.ok) throw new Error('Failed to load profiles');
    const data = await res.json();
    const list = Array.isArray(data?.profiles) ? (data.profiles as PublicPlayerProfile[]) : [];
    return list;
  } catch {
    const q = query.trim().toLowerCase();
    return Object.values(readLocalCache())
      .filter(p => (!q ? true : p.username.toLowerCase().includes(q)))
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  }
}

export async function fetchPublicProfileByUsername(username: string): Promise<PublicPlayerProfile | null> {
  const clean = username.trim();
  if (!clean) return null;
  try {
    const res = await fetch(`/api/profiles/${encodeURIComponent(clean)}`);
    if (!res.ok) return readLocalCache()[clean.toLowerCase()] ?? null;
    const data = await res.json();
    return (data?.profile as PublicPlayerProfile) ?? null;
  } catch {
    return readLocalCache()[clean.toLowerCase()] ?? null;
  }
}
