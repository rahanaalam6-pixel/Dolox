import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Plus, Send, Users, UserPlus, RefreshCw, X } from 'lucide-react';
import {
  FriendChatMessage,
  fetchFriendChatMessages,
  sendFriendChatMessage
} from '../utils/friendChatStorage';

const FRIENDS_STORAGE_KEY = 'dolox_friends_v1';
const LOBBY_CHANNEL = 'DOLOX Lobby';

export type WindowsChatOS = 'xp' | 'win7' | 'win10';

interface WindowsChatAppProps {
  os: WindowsChatOS;
  username: string;
}

function loadFriendsList(): string[] {
  try {
    const raw = localStorage.getItem(FRIENDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(item => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
      .slice(0, 50);
  } catch {
    return [];
  }
}

function saveFriendsList(list: string[]): void {
  try {
    localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const WindowsChatApp: React.FC<WindowsChatAppProps> = ({ os, username }) => {
  const safeUsername = username.trim() || 'Player';
  const [friends, setFriends] = useState<string[]>(() => loadFriendsList());
  const [activePeer, setActivePeer] = useState<string>(LOBBY_CHANNEL);
  const [newFriendName, setNewFriendName] = useState('');
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [messages, setMessages] = useState<FriendChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const isLobby = activePeer === LOBBY_CHANNEL;
  const chatUser = isLobby ? LOBBY_CHANNEL : safeUsername;

  const refreshMessages = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const list = await fetchFriendChatMessages(chatUser, activePeer);
        setMessages(list);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [chatUser, activePeer]
  );

  useEffect(() => {
    void refreshMessages(false);
    const id = window.setInterval(() => {
      void refreshMessages(true);
    }, 3000);
    return () => window.clearInterval(id);
  }, [refreshMessages]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activePeer]);

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFriendName.trim().slice(0, 24);
    if (!clean) return;
    if (clean.toLowerCase() === safeUsername.toLowerCase()) {
      setError('Enter another player username.');
      return;
    }
    const existing = friends.find(f => f.toLowerCase() === clean.toLowerCase());
    if (existing) {
      setActivePeer(existing);
    } else {
      const next = [clean, ...friends];
      setFriends(next);
      saveFriendsList(next);
      setActivePeer(clean);
    }
    setNewFriendName('');
    setShowAddFriend(false);
    setError(null);
  };

  const handleRemoveFriend = (name: string) => {
    const next = friends.filter(f => f.toLowerCase() !== name.toLowerCase());
    setFriends(next);
    saveFriendsList(next);
    if (activePeer.toLowerCase() === name.toLowerCase()) {
      setActivePeer(LOBBY_CHANNEL);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || sending) return;
    setSending(true);
    setError(null);
    const res = await sendFriendChatMessage(safeUsername, activePeer, clean);
    setSending(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setDraft('');
    if (res.message) {
      setMessages(prev =>
        prev.some(m => m.id === res.message!.id) ? prev : [...prev, res.message!]
      );
    } else {
      void refreshMessages(true);
    }
  };

  const theme =
    os === 'xp'
      ? {
          shell: 'bg-[#ece9d8] text-zinc-900',
          sidebar: 'bg-[#f4f7fc] border-r border-[#9db6d8]',
          topBar: 'bg-gradient-to-r from-[#0055ea] via-[#2674f5] to-[#0a51d6] text-white border-b border-[#003c9d]',
          contactActive: 'bg-[#316ac5] text-white',
          contactIdle: 'hover:bg-[#dce8fb] text-zinc-900',
          chatBg: 'bg-white',
          meBubble: 'bg-[#dbeafe] border border-[#93c5fd] text-zinc-900',
          themBubble: 'bg-[#f5f3e7] border border-[#d6d0b8] text-zinc-900',
          inputBar: 'bg-[#ece9d8] border-t border-[#aca899]',
          sendBtn: 'bg-gradient-to-b from-[#ffffff] to-[#d9e5f7] hover:to-[#c2d6f4] border border-[#003c74] text-[#003c74]',
          input: 'bg-white border border-[#7f9db9] text-zinc-900',
          appTitle: 'Windows Messenger',
          subtitle: `Signed in as ${safeUsername}`
        }
      : os === 'win7'
      ? {
          shell: 'bg-[#eef4fa] text-zinc-900',
          sidebar: 'bg-gradient-to-b from-[#f3f8fe] to-[#dfebf7] border-r border-[#a9c0d9]',
          topBar: 'bg-gradient-to-b from-[#4c9be0] via-[#2679c4] to-[#1a5f9e] text-white border-b border-[#164a7c]',
          contactActive: 'bg-gradient-to-b from-[#d8ecff] to-[#b8dcff] text-[#0c3c6e] border border-[#7db4ea]',
          contactIdle: 'hover:bg-white/70 text-zinc-800 border border-transparent',
          chatBg: 'bg-white',
          meBubble: 'bg-gradient-to-b from-[#e4f2ff] to-[#cce5ff] border border-[#8fc0ef] text-zinc-900',
          themBubble: 'bg-gradient-to-b from-[#f8fafc] to-[#edf2f7] border border-[#cbd5e1] text-zinc-900',
          inputBar: 'bg-gradient-to-b from-[#f1f6fb] to-[#dbe8f5] border-t border-[#a9c0d9]',
          sendBtn: 'bg-gradient-to-b from-[#55a4e8] to-[#2172bc] hover:brightness-105 border border-[#1a548d] text-white',
          input: 'bg-white border border-[#8da9c6] text-zinc-900',
          appTitle: 'Windows Live Chat',
          subtitle: `Online · ${safeUsername}`
        }
      : {
          shell: 'bg-[#f3f3f3] text-zinc-900',
          sidebar: 'bg-[#ffffff] border-r border-zinc-200',
          topBar: 'bg-[#0078d7] text-white border-b border-[#005a9e]',
          contactActive: 'bg-[#e5f1fb] text-[#005a9e] border-l-2 border-[#0078d7]',
          contactIdle: 'hover:bg-zinc-100 text-zinc-800 border-l-2 border-transparent',
          chatBg: 'bg-[#fafafa]',
          meBubble: 'bg-[#0078d7] text-white',
          themBubble: 'bg-white border border-zinc-200 text-zinc-900',
          inputBar: 'bg-white border-t border-zinc-200',
          sendBtn: 'bg-[#0078d7] hover:bg-[#006abc] text-white',
          input: 'bg-[#f5f5f5] border border-zinc-300 text-zinc-900 focus:bg-white',
          appTitle: 'DOLOX Chat',
          subtitle: `Synced with Homepage Chat · ${safeUsername}`
        };

  return (
    <div className={`w-full h-full flex flex-col select-text text-xs ${theme.shell}`}>
      {/* Header Bar */}
      <div className={`px-3 py-2 flex items-center justify-between gap-2 shrink-0 ${theme.topBar}`}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
            <MessageSquare size={15} />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-xs leading-tight truncate">{theme.appTitle}</div>
            <div className="text-[10px] opacity-90 truncate">{theme.subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddFriend(v => !v)}
            className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 border border-white/25 flex items-center gap-1 text-[10px] font-bold cursor-pointer"
            title="Add Friend"
          >
            <UserPlus size={12} />
            <span className="hidden sm:inline">Add Friend</span>
          </button>
          <button
            type="button"
            onClick={() => void refreshMessages(false)}
            className="p-1 rounded bg-white/15 hover:bg-white/25 border border-white/25 cursor-pointer"
            title="Refresh messages"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Add Friend Inline Bar */}
      {showAddFriend && (
        <form
          onSubmit={handleAddFriend}
          className="px-3 py-2 bg-[#fffdf0] border-b border-zinc-300 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={newFriendName}
            onChange={e => setNewFriendName(e.target.value)}
            placeholder="Enter friend username..."
            maxLength={24}
            className={`flex-1 px-2 py-1 rounded text-xs outline-none ${theme.input}`}
          />
          <button
            type="submit"
            className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer ${theme.sendBtn}`}
          >
            <Plus size={12} />
            Add
          </button>
          <button
            type="button"
            onClick={() => setShowAddFriend(false)}
            className="p-1 text-zinc-500 hover:text-zinc-800 cursor-pointer"
            title="Close"
          >
            <X size={13} />
          </button>
        </form>
      )}

      {/* Main Split Body */}
      <div className="flex-1 min-h-0 flex">
        {/* Contacts / Channels Sidebar */}
        <aside className={`w-36 sm:w-44 shrink-0 flex flex-col overflow-y-auto p-1.5 gap-1 ${theme.sidebar}`}>
          <div className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Channels
          </div>
          <button
            type="button"
            onClick={() => setActivePeer(LOBBY_CHANNEL)}
            className={`w-full text-left px-2 py-1.5 rounded flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer ${
              activePeer === LOBBY_CHANNEL ? theme.contactActive : theme.contactIdle
            }`}
          >
            <Users size={13} className="shrink-0" />
            <span className="truncate">{LOBBY_CHANNEL}</span>
          </button>

          <div className="px-1.5 pt-2 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Friends ({friends.length})
          </div>
          {friends.length === 0 ? (
            <div className="px-2 py-1.5 text-[10px] text-zinc-500 leading-snug">
              Click <b>Add Friend</b> to DM someone by username.
            </div>
          ) : (
            friends.map(friend => (
              <div
                key={friend}
                className={`group rounded flex items-center justify-between gap-1 px-2 py-1.5 text-[11px] font-semibold cursor-pointer ${
                  activePeer.toLowerCase() === friend.toLowerCase()
                    ? theme.contactActive
                    : theme.contactIdle
                }`}
                onClick={() => setActivePeer(friend)}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="truncate">{friend}</span>
                </div>
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    handleRemoveFriend(friend);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-black/10 shrink-0"
                  title="Remove friend"
                >
                  <X size={10} />
                </button>
              </div>
            ))
          )}
        </aside>

        {/* Active Conversation Pane */}
        <section className="flex-1 min-w-0 flex flex-col">
          <div className="px-3 py-1.5 bg-white border-b border-zinc-200 flex items-center justify-between gap-2 shrink-0">
            <div className="font-bold text-[11px] text-zinc-800 truncate">
              {isLobby ? 'DOLOX Lobby (Shared Room)' : `Chat with ${activePeer}`}
            </div>
            <span className="text-[10px] text-zinc-500 shrink-0">
              {messages.length} {messages.length === 1 ? 'message' : 'messages'}
            </span>
          </div>

          <div className={`flex-1 min-h-0 overflow-y-auto p-3 space-y-2 ${theme.chatBg}`}>
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-zinc-400 px-4">
                <MessageSquare size={26} className="mb-1.5 opacity-50" />
                <div className="text-xs font-semibold text-zinc-500">
                  {isLobby ? 'Welcome to DOLOX Lobby!' : `No messages with ${activePeer} yet.`}
                </div>
                <div className="text-[10px] mt-0.5">
                  Messages sync across Windows XP, 7, 10 &amp; the 2008–2015 Homepage Chat.
                </div>
              </div>
            ) : (
              messages.map(msg => {
                const isMe = msg.from.toLowerCase() === safeUsername.toLowerCase();
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className="text-[10px] text-zinc-500 mb-0.5 px-1">
                      <span className="font-bold">{isMe ? 'You' : msg.from}</span>
                      {msg.createdAt ? ` · ${formatMessageTime(msg.createdAt)}` : ''}
                    </div>
                    <div
                      className={`max-w-[82%] rounded-md px-2.5 py-1.5 text-xs break-words whitespace-pre-wrap shadow-sm ${
                        isMe ? theme.meBubble : theme.themBubble
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={scrollEndRef} />
          </div>

          {error && (
            <div className="px-3 py-1 bg-red-50 border-t border-red-200 text-red-700 text-[10px] font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSend} className={`p-2 flex items-center gap-2 shrink-0 ${theme.inputBar}`}>
            <input
              type="text"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder={`Message ${isLobby ? LOBBY_CHANNEL : activePeer}...`}
              maxLength={300}
              className={`flex-1 px-2.5 py-1.5 rounded text-xs outline-none ${theme.input}`}
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 ${theme.sendBtn}`}
            >
              <Send size={12} />
              <span>Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
