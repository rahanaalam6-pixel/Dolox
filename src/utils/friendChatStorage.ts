export interface FriendChatMessage {
  id: string;
  roomKey: string;
  from: string;
  to: string;
  text: string;
  createdAt: string;
}

const LOCAL_CHAT_KEY = 'dolox_friend_chat_cache_v1';

function makeRoomKey(a: string, b: string): string {
  return [a.trim().toLowerCase(), b.trim().toLowerCase()].sort().join('::');
}

function readLocalMessages(): FriendChatMessage[] {
  try {
    const raw = localStorage.getItem(LOCAL_CHAT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FriendChatMessage[]) : [];
  } catch {
    return [];
  }
}

function writeLocalMessages(messages: FriendChatMessage[]): void {
  try {
    localStorage.setItem(LOCAL_CHAT_KEY, JSON.stringify(messages.slice(-300)));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchFriendChatMessages(
  user: string,
  friend: string
): Promise<FriendChatMessage[]> {
  const me = user.trim();
  const them = friend.trim();
  if (!me || !them) return [];

  const params = new URLSearchParams({ user: me, friend: them });
  try {
    const res = await fetch(`/api/friend-chat?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to load friend chat');
    const data = await res.json();
    const list = Array.isArray(data?.messages) ? (data.messages as FriendChatMessage[]) : [];
    return list;
  } catch {
    const key = makeRoomKey(me, them);
    return readLocalMessages().filter(m => m.roomKey === key);
  }
}

export async function sendFriendChatMessage(
  from: string,
  to: string,
  text: string
): Promise<{ message?: FriendChatMessage; error?: string }> {
  const cleanFrom = from.trim();
  const cleanTo = to.trim();
  const cleanText = text.trim().slice(0, 300);
  if (!cleanFrom || !cleanTo) return { error: 'Pick a friend to chat with.' };
  if (!cleanText) return { error: 'Type a message first.' };

  try {
    const res = await fetch('/api/friend-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: cleanFrom, to: cleanTo, text: cleanText })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: typeof data?.error === 'string' ? data.error : 'Could not send message.' };
    }
    return { message: data.message as FriendChatMessage };
  } catch {
    const fallback: FriendChatMessage = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      roomKey: makeRoomKey(cleanFrom, cleanTo),
      from: cleanFrom,
      to: cleanTo,
      text: cleanText,
      createdAt: new Date().toISOString()
    };
    const next = [...readLocalMessages(), fallback];
    writeLocalMessages(next);
    return { message: fallback };
  }
}
