import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, ChevronUp, ChevronDown, UserPlus, ArrowLeft } from 'lucide-react';
import type { RobloxYear } from '../types/roblox';
import {
  FriendChatMessage,
  fetchFriendChatMessages,
  sendFriendChatMessage
} from '../utils/friendChatStorage';

const FRIENDS_STORAGE_KEY = 'dolox_friends_v1';

function loadFriends(): string[] {
  try {
    const raw = localStorage.getItem(FRIENDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function saveFriends(list: string[]): void {
  try {
    localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

interface HomepageFriendChatProps {
  year: RobloxYear;
  currentUsername: string;
}

export const HomepageFriendChat: React.FC<HomepageFriendChatProps> = ({
  year,
  currentUsername
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [friends, setFriends] = useState<string[]>(() => loadFriends());
  const [activeFriend, setActiveFriend] = useState<string | null>(null);
  const [messages, setMessages] = useState<FriendChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [addFriendInput, setAddFriendInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const isClassicBlue = year <= 2012;

  const refreshFriends = useCallback(() => {
    setFriends(loadFriends());
  }, []);

  useEffect(() => {
    if (isOpen) {
      refreshFriends();
    }
  }, [isOpen, refreshFriends]);

  const loadThread = useCallback(async () => {
    if (!activeFriend || !currentUsername.trim()) return;
    const list = await fetchFriendChatMessages(currentUsername, activeFriend);
    setMessages(list);
  }, [activeFriend, currentUsername]);

  useEffect(() => {
    if (!isOpen || !activeFriend) return;
    loadThread();
    const timer = window.setInterval(loadThread, 3000);
    return () => window.clearInterval(timer);
  }, [isOpen, activeFriend, loadThread]);

  useEffect(() => {
    if (isOpen && activeFriend) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isOpen, activeFriend]);

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = addFriendInput.trim().slice(0, 32);
    if (!clean) return;
    setAddFriendInput('');
    setFriends(prev => {
      if (prev.some(f => f.toLowerCase() === clean.toLowerCase())) return prev;
      const next = [...prev, clean];
      saveFriends(next);
      return next;
    });
    setActiveFriend(clean);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFriend || !draft.trim() || sending) return;
    setSending(true);
    setError(null);
    const res = await sendFriendChatMessage(currentUsername, activeFriend, draft);
    setSending(false);
    if (res.error || !res.message) {
      setError(res.error || 'Could not send message.');
      return;
    }
    setDraft('');
    setMessages(prev => [...prev, res.message!]);
  };

  const headerBg = isClassicBlue
    ? 'bg-gradient-to-b from-[#0066cc] to-[#004c99] border-[#003366]'
    : 'bg-[#0074bd] border-[#00558a]';

  return (
    <div className="fixed bottom-0 right-2 sm:right-4 z-40 flex items-end gap-2 pointer-events-none max-w-[calc(100vw-16px)]">
      {/* Active Friend DM Window (desktop side-by-side) */}
      {isOpen && activeFriend && (
        <div className="hidden sm:flex flex-col w-64 h-80 bg-white border border-zinc-400 rounded-t-md shadow-2xl overflow-hidden pointer-events-auto">
          <div className={`px-2.5 py-1.5 text-white border-b flex items-center justify-between gap-2 ${headerBg}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="font-bold text-xs truncate">{activeFriend}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveFriend(null)}
              className="p-0.5 rounded hover:bg-white/20"
              title="Close chat"
            >
              <X size={13} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 bg-[#f7f9fc] text-xs">
            {messages.length === 0 ? (
              <div className="text-center text-[11px] text-zinc-500 py-8">
                Say hi to <strong>{activeFriend}</strong>!
              </div>
            ) : (
              messages.map(m => {
                const isMine = m.from.toLowerCase() === currentUsername.trim().toLowerCase();
                return (
                  <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-zinc-500 px-1 mb-0.5">
                      {isMine ? 'You' : m.from}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-lg px-2 py-1 text-[11px] break-words shadow-xs ${
                        isMine
                          ? 'bg-[#0074bd] text-white'
                          : 'bg-white text-zinc-900 border border-zinc-200'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={scrollEndRef} />
          </div>

          {error && (
            <div className="px-2 py-1 text-[10px] font-bold bg-red-50 text-red-700 border-t border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSend} className="p-1.5 border-t border-zinc-300 bg-white flex gap-1">
            <input
              type="text"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              maxLength={300}
              placeholder="Send a message..."
              className="flex-1 min-w-0 bg-zinc-50 border border-zinc-300 rounded px-2 py-1 text-xs text-zinc-900 focus:outline-none focus:border-[#0074bd]"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="px-2 py-1 rounded bg-[#0074bd] hover:bg-[#005f9c] text-white disabled:opacity-50 shrink-0"
              title="Send"
            >
              <Send size={13} />
            </button>
          </form>
        </div>
      )}

      {/* Main Friend Chat Dock (Friends List + Mobile Thread View) */}
      <div className="w-60 sm:w-56 bg-white border border-b-0 border-zinc-400 rounded-t-md shadow-2xl overflow-hidden pointer-events-auto">
        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className={`w-full px-3 py-1.5 text-white border-b flex items-center justify-between gap-2 ${headerBg}`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <MessageSquare size={13} />
            <span className="font-bold text-xs truncate">
              Chat ({friends.length})
            </span>
          </div>
          {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>

        {isOpen && (
          <div className="h-72 flex flex-col bg-white">
            {/* On mobile, switch inside the dock when a friend chat is active */}
            {activeFriend ? (
              <div className="flex sm:hidden flex-col h-full">
                <div className="px-2 py-1.5 bg-zinc-100 border-b border-zinc-300 flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                  <button
                    type="button"
                    onClick={() => setActiveFriend(null)}
                    className="p-0.5 rounded hover:bg-zinc-200"
                    title="Back to friends"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="truncate">{activeFriend}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5 bg-[#f7f9fc] text-xs">
                  {messages.length === 0 ? (
                    <div className="text-center text-[11px] text-zinc-500 py-8">
                      Say hi to <strong>{activeFriend}</strong>!
                    </div>
                  ) : (
                    messages.map(m => {
                      const isMine = m.from.toLowerCase() === currentUsername.trim().toLowerCase();
                      return (
                        <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                          <span className="text-[9px] text-zinc-500 px-1 mb-0.5">
                            {isMine ? 'You' : m.from}
                          </span>
                          <div
                            className={`max-w-[85%] rounded-lg px-2 py-1 text-[11px] break-words shadow-xs ${
                              isMine
                                ? 'bg-[#0074bd] text-white'
                                : 'bg-white text-zinc-900 border border-zinc-200'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={scrollEndRef} />
                </div>
                <form onSubmit={handleSend} className="p-1.5 border-t border-zinc-300 bg-white flex gap-1">
                  <input
                    type="text"
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                    maxLength={300}
                    placeholder="Message..."
                    className="flex-1 min-w-0 bg-zinc-50 border border-zinc-300 rounded px-2 py-1 text-xs text-zinc-900 focus:outline-none focus:border-[#0074bd]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="px-2 py-1 rounded bg-[#0074bd] hover:bg-[#005f9c] text-white disabled:opacity-50 shrink-0"
                  >
                    <Send size={13} />
                  </button>
                </form>
              </div>
            ) : null}

            {/* Friends List (always shown on sm+, shown when no active friend on mobile) */}
            <div className={`${activeFriend ? 'hidden sm:flex' : 'flex'} flex-col h-full`}>
              <form onSubmit={handleAddFriend} className="p-1.5 border-b border-zinc-200 bg-zinc-50 flex gap-1">
                <input
                  type="text"
                  value={addFriendInput}
                  onChange={e => setAddFriendInput(e.target.value)}
                  maxLength={32}
                  placeholder="Chat friend name..."
                  className="flex-1 min-w-0 bg-white border border-zinc-300 rounded px-2 py-1 text-[11px] text-zinc-900 focus:outline-none focus:border-[#0074bd]"
                />
                <button
                  type="submit"
                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white shrink-0"
                  title="Add friend to chat"
                >
                  <UserPlus size={12} />
                </button>
              </form>

              <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
                {friends.length === 0 ? (
                  <div className="p-3 text-center text-[11px] text-zinc-500">
                    No friends yet. Add a friend above or from <strong>Search Players &amp; Friends</strong> to start chatting!
                  </div>
                ) : (
                  friends.map(friend => {
                    const isSelected = activeFriend?.toLowerCase() === friend.toLowerCase();
                    return (
                      <button
                        key={friend}
                        type="button"
                        onClick={() => setActiveFriend(friend)}
                        className={`w-full px-2.5 py-2 flex items-center gap-2 text-left text-xs transition ${
                          isSelected
                            ? 'bg-sky-50 text-[#0055a5] font-bold'
                            : 'hover:bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate flex-1">{friend}</span>
                        <MessageSquare size={11} className="text-zinc-400 shrink-0" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
