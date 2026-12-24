export interface InviteKeyItem {
  code: string;
  creator: string;
  creatorId?: string;
  label?: string;
  maxUses: number;
  uses: number;
  redeemedBy: string[];
  createdAt: string;
}

const LOCAL_STORAGE_KEY = 'dolox_invite_keys_v1';
const INVITE_KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_KEY_REGEX = /^DOLOX-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

export function isValidInviteCode(raw: string): boolean {
  return INVITE_KEY_REGEX.test(normalizeInviteCode(raw));
}

export function buildInviteKeyUrl(code: string): string {
  const normalized = normalizeInviteCode(code);
  if (typeof window === 'undefined') {
    return `?invite=${encodeURIComponent(normalized)}`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('invite', normalized);
  return url.toString();
}

function readLocalKeys(): InviteKeyItem[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalKeys(keys: InviteKeyItem[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(keys.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

function generateLocalFallbackCode(): string {
  const bytes = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let p1 = '';
  let p2 = '';
  for (let i = 0; i < 4; i++) {
    p1 += INVITE_KEY_ALPHABET[bytes[i] % INVITE_KEY_ALPHABET.length];
    p2 += INVITE_KEY_ALPHABET[bytes[i + 4] % INVITE_KEY_ALPHABET.length];
  }
  return `DOLOX-${p1}-${p2}`;
}

export async function fetchInviteKeys(
  creator: string,
  creatorId?: string
): Promise<InviteKeyItem[]> {
  const params = new URLSearchParams();
  if (creator.trim()) params.set('creator', creator.trim());
  if (creatorId?.trim()) params.set('creatorId', creatorId.trim());

  try {
    const res = await fetch(`/api/invite-keys?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch invite keys');
    const data = await res.json();
    const keys = Array.isArray(data?.keys) ? (data.keys as InviteKeyItem[]) : [];
    return keys;
  } catch {
    const lower = creator.trim().toLowerCase();
    return readLocalKeys().filter(k =>
      creatorId && k.creatorId ? k.creatorId === creatorId : k.creator.toLowerCase() === lower
    );
  }
}

export async function createInviteKey(input: {
  creator: string;
  creatorId?: string;
  label?: string;
  maxUses: number;
}): Promise<{ key?: InviteKeyItem; error?: string }> {
  try {
    const res = await fetch('/api/invite-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: typeof data?.error === 'string' ? data.error : 'Could not create invite key.' };
    }
    return { key: data.key as InviteKeyItem };
  } catch {
    const fallback: InviteKeyItem = {
      code: generateLocalFallbackCode(),
      creator: input.creator.trim().slice(0, 32),
      ...(input.creatorId ? { creatorId: input.creatorId } : {}),
      ...(input.label?.trim() ? { label: input.label.trim().slice(0, 48) } : {}),
      maxUses: Math.max(1, Math.min(100, Math.floor(input.maxUses || 1))),
      uses: 0,
      redeemedBy: [],
      createdAt: new Date().toISOString()
    };
    const next = [fallback, ...readLocalKeys()];
    writeLocalKeys(next);
    return { key: fallback };
  }
}

export async function verifyInviteKey(input: {
  code: string;
  username?: string;
}): Promise<{ ok: boolean; creator?: string; remainingUses?: number; error?: string }> {
  const code = normalizeInviteCode(input.code);
  if (!isValidInviteCode(code)) {
    return { ok: false, error: 'Invalid invite key format. Use DOLOX-XXXX-XXXX.' };
  }
  try {
    const res = await fetch('/api/invite-keys/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, username: input.username?.trim() || '' })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: typeof data?.error === 'string' ? data.error : 'Invalid invite key.' };
    }
    return {
      ok: true,
      creator: typeof data?.creator === 'string' ? data.creator : undefined,
      remainingUses: typeof data?.remainingUses === 'number' ? data.remainingUses : undefined
    };
  } catch {
    const target = readLocalKeys().find(k => k.code === code);
    if (!target) {
      return { ok: false, error: 'Invite key not found or server is offline.' };
    }
    if (
      input.username?.trim() &&
      target.redeemedBy.some(u => u.toLowerCase() === input.username!.trim().toLowerCase())
    ) {
      return { ok: false, error: 'This username has already redeemed this invite key.' };
    }
    if (target.uses >= target.maxUses) {
      return { ok: false, error: 'This invite key has reached its maximum uses.' };
    }
    return {
      ok: true,
      creator: target.creator,
      remainingUses: Math.max(0, target.maxUses - target.uses)
    };
  }
}

export async function redeemInviteKey(input: {
  code: string;
  username: string;
}): Promise<{ key?: InviteKeyItem; error?: string }> {
  const code = normalizeInviteCode(input.code);
  if (!isValidInviteCode(code)) {
    return { error: 'Invalid invite key format. Use DOLOX-XXXX-XXXX.' };
  }
  try {
    const res = await fetch('/api/invite-keys/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, username: input.username })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: typeof data?.error === 'string' ? data.error : 'Could not redeem invite key.' };
    }
    return { key: data.key as InviteKeyItem };
  } catch {
    const list = readLocalKeys();
    const target = list.find(k => k.code === code);
    if (!target) {
      return { error: 'Invite key not found or server is offline.' };
    }
    if (target.redeemedBy.some(u => u.toLowerCase() === input.username.trim().toLowerCase())) {
      return { error: 'You have already redeemed this invite key.' };
    }
    if (target.uses >= target.maxUses) {
      return { error: 'This invite key has reached its maximum uses.' };
    }
    target.uses += 1;
    target.redeemedBy = [...target.redeemedBy, input.username.trim().slice(0, 32)];
    writeLocalKeys(list);
    return { key: target };
  }
}

export async function revokeInviteKey(input: {
  code: string;
  creator: string;
  creatorId?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const code = normalizeInviteCode(input.code);
  const params = new URLSearchParams();
  if (input.creator.trim()) params.set('creator', input.creator.trim());
  if (input.creatorId?.trim()) params.set('creatorId', input.creatorId.trim());

  try {
    const res = await fetch(`/api/invite-keys/${encodeURIComponent(code)}?${params.toString()}`, {
      method: 'DELETE'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: typeof data?.error === 'string' ? data.error : 'Could not revoke invite key.' };
    }
    return { ok: true };
  } catch {
    const next = readLocalKeys().filter(k => k.code !== code);
    writeLocalKeys(next);
    return { ok: true };
  }
}
