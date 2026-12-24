import { AccountSession, AvatarColors, MembershipTier, RobloxAccount, RobloxYear } from '../types/roblox';

const ACCOUNTS_KEY = 'roblox_time_machine_accounts_v1';
const SESSION_KEY = 'roblox_time_machine_session_id_v1';

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return toHex(bytes.buffer);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return toHex(digest);
  }
  // Fallback deterministic hash if SubtleCrypto is unavailable in non-HTTPS test environments
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function loadAccounts(): RobloxAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: RobloxAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toSession(account: RobloxAccount): AccountSession {
  const { passwordHash: _ph, salt: _s, ...session } = account;
  return session;
}

export function getCurrentUser(): AccountSession | null {
  try {
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (!sessionId) return null;
    const accounts = loadAccounts();
    const found = accounts.find(a => a.id === sessionId);
    return found ? toSession(found) : null;
  } catch {
    return null;
  }
}

export function listSavedUsernames(): string[] {
  return loadAccounts().map(a => a.username);
}

export interface SignUpInput {
  username: string;
  password: string;
  joinYear: RobloxYear;
  avatarColors: AvatarColors;
  membership?: MembershipTier;
  gender?: 'boy' | 'girl';
  birthday?: string;
}

export async function signUpAccount(input: SignUpInput): Promise<AccountSession> {
  const username = input.username.trim();
  const password = input.password;

  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    throw new Error('Username must be 3–20 characters (letters, numbers, or underscore).');
  }
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }

  const accounts = loadAccounts();
  if (accounts.some(a => a.username.toLowerCase() === username.toLowerCase())) {
    throw new Error(`The username "${username}" is already taken on this device.`);
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const isFreeCurrencyEra2011To2014 = input.joinYear >= 2011 && input.joinYear <= 2014;

  const newAccount: RobloxAccount = {
    id: `rbx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    username,
    gender: input.gender ?? 'boy',
    birthday: input.birthday,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
    joinYear: input.joinYear,
    membership: input.membership ?? 'Builders Club',
    robux: isFreeCurrencyEra2011To2014 ? 1000 : 250,
    tix: isFreeCurrencyEra2011To2014 ? 5000 : 1450,
    blurb: isFreeCurrencyEra2011To2014
      ? `Joined DOLOX ${input.joinYear}! Claimed 5,000 Free Tix & 1,000 Free Robux.`
      : `Joined DOLOX ${input.joinYear} Time Machine! Ready to build and brickbattle.`,
    avatarColors: input.avatarColors,
    stats: {
      knockouts: 0,
      wipes: 0
    }
  };

  saveAccounts([...accounts, newAccount]);
  localStorage.setItem(SESSION_KEY, newAccount.id);
  return toSession(newAccount);
}

export async function loginAccount(identifier: string, password: string): Promise<AccountSession> {
  const query = identifier.trim().toLowerCase();
  if (!query) {
    throw new Error('Enter your username.');
  }
  if (!password) {
    throw new Error('Enter your password.');
  }

  const accounts = loadAccounts();
  const account = accounts.find(a => a.username.toLowerCase() === query);

  if (!account) {
    throw new Error('Account not found. Check your username or sign up!');
  }

  const computedHash = await hashPassword(password, account.salt);
  if (computedHash !== account.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  localStorage.setItem(SESSION_KEY, account.id);
  return toSession(account);
}

export function logoutAccount(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function updateCurrentUserProfile(
  patch: Partial<Pick<RobloxAccount, 'avatarColors' | 'blurb' | 'profileBannerUrl' | 'membership' | 'robux' | 'tix' | 'stats' | 'gender'>>
): AccountSession | null {
  const sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) return null;

  const accounts = loadAccounts();
  const idx = accounts.findIndex(a => a.id === sessionId);
  if (idx === -1) return null;

  const updated: RobloxAccount = {
    ...accounts[idx],
    ...patch
  };
  accounts[idx] = updated;
  saveAccounts(accounts);
  return toSession(updated);
}

export function claimFreeTixAndRobux(tixBonus = 500, robuxBonus = 100): AccountSession | null {
  const sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) return null;

  const accounts = loadAccounts();
  const idx = accounts.findIndex(a => a.id === sessionId);
  if (idx === -1) return null;

  const current = accounts[idx];
  const updated: RobloxAccount = {
    ...current,
    tix: (current.tix || 0) + tixBonus,
    robux: (current.robux || 0) + robuxBonus
  };
  accounts[idx] = updated;
  saveAccounts(accounts);
  return toSession(updated);
}
