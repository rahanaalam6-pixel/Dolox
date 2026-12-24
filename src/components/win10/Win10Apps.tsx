import React, { useState, useEffect } from 'react';
import { RobloxYear } from '../../types/roblox';
import { XPGoogleTargetApp } from '../xp/XPGoogleSearch';
import { RetroInternetContent } from '../web/RetroInternetContent';
import { SavedPaintDrawing } from '../xp/XPClassicApps';
import { RetroStoreBrowser } from '../xp/RetroStoreBrowser';
import {
  playBlockSnapSound,
  playToolEquipSound,
  playWin10NotificationSound,
  playXpDingSound
} from '../../audio/retroSounds';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Search,
  Globe,
  FileText,
  Mail,
  HardDrive,
  Plus,
  Send,
  Trash2,
  Star,
  Play,
  Sun,
  Cloud,
  Check,
  Lock,
  Monitor,
  Palette,
  Sliders,
  Volume2,
  VolumeX,
  Timer,
  Clock,
  Tv,
  BookOpen
} from 'lucide-react';

export type Win10WallpaperId = 'hero_blue' | 'mountain_dawn' | 'fluent_ocean' | 'midnight_grid';
export type Win10AccentColor = '#0078d7' | '#0099bc' | '#744da9' | '#e74856' | '#10893e';

/* ============================================================================
 * 1. GOOGLE WORKSPACE APPS (Google Docs, Gmail, Google Drive)
 * ============================================================================ */
interface GoogleDocRecord {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

interface GmailMessage {
  id: string;
  from: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  unread: boolean;
}

const GDOCS_STORAGE_KEY = 'roblox_win10_gdocs_v1';
const GMAIL_STORAGE_KEY = 'roblox_win10_gmail_v1';

const DEFAULT_DOCS: GoogleDocRecord[] = [
  {
    id: 'doc_1',
    title: 'DOLOX 2015 Build Notes',
    content:
      'Project Roadmap (Windows 10 + Google Work):\n\n1. Test Crossroads & Doomspire 3D physics\n2. Customize avatar with Guest Wife Hair & Pink Cap\n3. Build a new Brickbattle tower in DOLOX Studio\n4. Share builds with Friends Multiplayer',
    updatedAt: 'Today, 9:15 AM'
  },
  {
    id: 'doc_2',
    title: 'Meeting Notes — Brickbattle Cup',
    content:
      'Team Roster:\n- Player1 (LinkedSword + Rocket Launcher)\n- Guest 2012 (Superball + Trowel)\n\nNext scrimmage starts at Crossroads Tower.',
    updatedAt: 'Yesterday'
  }
];

const DEFAULT_GMAILS: GmailMessage[] = [
  {
    id: 'mail_1',
    from: 'Google Team',
    subject: 'Welcome to Google Work on Windows 10',
    preview: 'Your Google Search, Docs, Drive, and Gmail workspace are ready.',
    body: 'Hi there,\n\nGoogle Search, Google Docs, Google Drive, and Gmail are all synced inside your Windows 10 browser. Create documents, save drawings to Drive, or search DOLOX maps instantly.\n\nBest,\nThe Google Workspace Team',
    time: '10:04 AM',
    unread: true
  },
  {
    id: 'mail_2',
    from: 'DOLOX Events',
    subject: '2015 Summer Games & Catalog Hair Update',
    preview: 'New hairstyles and classic guest outfits are live in the Catalog.',
    body: 'Check out the latest Catalog updates including Guest Wife Hair, Girl Guest Cap, Girl Torso, and Builders Club hardhats!',
    time: 'Yesterday',
    unread: false
  }
];

export const GoogleDocsMiniApp: React.FC<{ onSavedToast?: (msg: string) => void }> = ({ onSavedToast }) => {
  const [docs, setDocs] = useState<GoogleDocRecord[]>(() => {
    try {
      const raw = localStorage.getItem(GDOCS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GoogleDocRecord[];
        if (parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_DOCS;
  });
  const [activeId, setActiveId] = useState<string>(() => docs[0]?.id || 'doc_1');

  const activeDoc = docs.find(d => d.id === activeId) || docs[0];

  const persistDocs = (next: GoogleDocRecord[]) => {
    setDocs(next);
    try {
      localStorage.setItem(GDOCS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const createNewDoc = () => {
    const newDoc: GoogleDocRecord = {
      id: `doc_${Date.now()}`,
      title: `Untitled Document ${docs.length + 1}`,
      content: '',
      updatedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    };
    persistDocs([newDoc, ...docs]);
    setActiveId(newDoc.id);
    playBlockSnapSound();
    onSavedToast?.('Created new Google Doc');
  };

  const wordCount = activeDoc ? activeDoc.content.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="w-full h-full flex bg-[#f8f9fa] text-slate-900 text-xs">
      {/* Docs List Sidebar */}
      <div className="w-48 sm:w-56 border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="p-2.5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-bold text-[#1a73e8]">
            <FileText size={14} />
            <span>Google Docs</span>
          </div>
          <button
            type="button"
            onClick={createNewDoc}
            className="px-2 py-1 rounded bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold text-[11px] flex items-center gap-1"
          >
            <Plus size={12} />
            <span>New</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {docs.map(doc => (
            <div
              key={doc.id}
              onClick={() => setActiveId(doc.id)}
              className={`p-2.5 cursor-pointer flex items-start justify-between gap-2 transition ${
                doc.id === activeDoc?.id ? 'bg-[#e8f0fe] text-[#174ea6]' : 'hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <div className="font-semibold truncate">{doc.title || 'Untitled'}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{doc.updatedAt}</div>
              </div>
              {docs.length > 1 && (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    const remaining = docs.filter(d => d.id !== doc.id);
                    persistDocs(remaining);
                    if (activeId === doc.id && remaining[0]) setActiveId(remaining[0].id);
                  }}
                  title="Delete document"
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Document Editor Canvas */}
      {activeDoc ? (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={activeDoc.title}
              onChange={e => {
                const title = e.target.value;
                persistDocs(
                  docs.map(d =>
                    d.id === activeDoc.id
                      ? {
                          ...d,
                          title,
                          updatedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                        }
                      : d
                  )
                );
              }}
              className="font-bold text-sm text-slate-900 bg-transparent border border-transparent hover:border-slate-200 focus:border-[#1a73e8] rounded px-1.5 py-0.5 focus:outline-none flex-1 min-w-[160px]"
            />
            <div className="flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
              <span>{wordCount} words</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <Check size={12} />
                Saved to Drive
              </span>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto flex justify-center">
            <textarea
              value={activeDoc.content}
              onChange={e => {
                const content = e.target.value;
                persistDocs(
                  docs.map(d =>
                    d.id === activeDoc.id
                      ? {
                          ...d,
                          content,
                          updatedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                        }
                      : d
                  )
                );
              }}
              placeholder="Start typing in Google Docs..."
              className="w-full max-w-2xl h-full min-h-[260px] bg-white border border-slate-200 shadow-xs p-5 text-xs sm:text-sm leading-relaxed text-slate-900 resize-none focus:outline-none focus:border-[#1a73e8]"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const GoogleGmailMiniApp: React.FC<{ username: string; onSavedToast?: (msg: string) => void }> = ({
  username,
  onSavedToast
}) => {
  const [messages, setMessages] = useState<GmailMessage[]>(() => {
    try {
      const raw = localStorage.getItem(GMAIL_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as GmailMessage[];
    } catch {
      // ignore
    }
    return DEFAULT_GMAILS;
  });
  const [selectedId, setSelectedId] = useState<string>(messages[0]?.id || '');
  const [composing, setComposing] = useState(false);
  const [toInput, setToInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('');
  const [bodyInput, setBodyInput] = useState('');

  const persist = (next: GmailMessage[]) => {
    setMessages(next);
    try {
      localStorage.setItem(GMAIL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const selected = messages.find(m => m.id === selectedId) || messages[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectInput.trim() && !bodyInput.trim()) return;
    const sent: GmailMessage = {
      id: `mail_${Date.now()}`,
      from: `Me (${username}) -> ${toInput.trim() || 'Team'}`,
      subject: subjectInput.trim() || '(no subject)',
      preview: bodyInput.trim().slice(0, 70) || 'Sent message',
      body: bodyInput.trim() || '(empty)',
      time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      unread: false
    };
    persist([sent, ...messages]);
    setSelectedId(sent.id);
    setComposing(false);
    setToInput('');
    setSubjectInput('');
    setBodyInput('');
    playWin10NotificationSound();
    onSavedToast?.('Email sent via Gmail');
  };

  return (
    <div className="w-full h-full flex bg-white text-slate-900 text-xs">
      <div className="w-56 border-r border-slate-200 flex flex-col shrink-0 bg-[#f6f8fc]">
        <div className="p-2.5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-1.5 font-bold text-[#d93025]">
            <Mail size={14} />
            <span>Gmail</span>
          </div>
          <button
            type="button"
            onClick={() => setComposing(true)}
            className="px-2.5 py-1 rounded bg-[#c2e7ff] hover:bg-[#a8d8f8] text-[#001d35] font-bold text-[11px]"
          >
            Compose
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/70">
          {messages.map(msg => (
            <button
              key={msg.id}
              type="button"
              onClick={() => {
                setComposing(false);
                setSelectedId(msg.id);
                if (msg.unread) {
                  persist(messages.map(m => (m.id === msg.id ? { ...m, unread: false } : m)));
                }
              }}
              className={`w-full p-2.5 text-left transition ${
                !composing && selected?.id === msg.id ? 'bg-[#d3e3fd]' : 'hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`truncate ${msg.unread ? 'font-bold text-slate-950' : 'font-medium text-slate-700'}`}>
                  {msg.from}
                </span>
                <span className="text-[10px] text-slate-500 tabular-nums shrink-0">{msg.time}</span>
              </div>
              <div className={`truncate mt-0.5 ${msg.unread ? 'font-bold text-slate-900' : 'text-slate-800'}`}>
                {msg.subject}
              </div>
              <div className="text-[11px] text-slate-500 truncate">{msg.preview}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        {composing ? (
          <form onSubmit={handleSend} className="max-w-lg space-y-2.5">
            <div className="font-bold text-sm text-slate-900">New Message</div>
            <input
              type="text"
              value={toInput}
              onChange={e => setToInput(e.target.value)}
              placeholder="To (e.g. friend@dolox.com)"
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#1a73e8]"
            />
            <input
              type="text"
              value={subjectInput}
              onChange={e => setSubjectInput(e.target.value)}
              placeholder="Subject"
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#1a73e8]"
            />
            <textarea
              value={bodyInput}
              onChange={e => setBodyInput(e.target.value)}
              rows={7}
              placeholder="Write your email..."
              className="w-full border border-slate-300 rounded p-2.5 text-xs resize-none focus:outline-none focus:border-[#1a73e8]"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold flex items-center gap-1.5"
              >
                <Send size={12} />
                <span>Send</span>
              </button>
              <button
                type="button"
                onClick={() => setComposing(false)}
                className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : selected ? (
          <div className="max-w-2xl space-y-3">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div>
                <h3 className="font-bold text-base text-slate-950">{selected.subject}</h3>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  From: <span className="font-semibold text-slate-800">{selected.from}</span> · {selected.time}
                </div>
              </div>
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = messages.filter(m => m.id !== selected.id);
                    persist(next);
                    if (next[0]) setSelectedId(next[0].id);
                  }}
                  className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600"
                  title="Delete email"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-800 leading-relaxed">
              {selected.body}
            </pre>
          </div>
        ) : (
          <div className="text-slate-500">Inbox is empty.</div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. WINDOWS 10 BROWSER (Google Chrome / Microsoft Edge + Google Work)
 * ============================================================================ */
export const Win10GoogleBrowser: React.FC<{
  mode: 'chrome' | 'edge';
  year: RobloxYear;
  username: string;
  currentUrl: string;
  refreshNonce?: number;
  canGoBack: boolean;
  canGoForward: boolean;
  savedDrawings: SavedPaintDrawing[];
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onRefresh: () => void;
  onHome: () => void;
  onOpenAuth?: () => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onOpenWin10App: (appId: XPGoogleTargetApp) => void;
  websiteContent: React.ReactNode;
  onSavedToast?: (msg: string) => void;
}> = ({
  mode,
  year,
  username,
  currentUrl,
  refreshNonce = 0,
  canGoBack,
  canGoForward,
  savedDrawings,
  onNavigate,
  onBack,
  onForward,
  onRefresh,
  onHome,
  onOpenAuth,
  onLaunchMapInPlayer,
  onOpenWin10App,
  websiteContent,
  onSavedToast
}) => {
  const [urlInput, setUrlInput] = useState(currentUrl);
  useEffect(() => {
    setUrlInput(currentUrl);
  }, [currentUrl]);

  const isChrome = mode === 'chrome';
  const lowerUrl = currentUrl.toLowerCase();
  const isYouTube = /youtube\.com|youtu\.be/i.test(lowerUrl);
  const isWiki = /wikipedia\.org/i.test(lowerUrl);
  const isDocs = lowerUrl.includes('docs.google.com');
  const isGmail = lowerUrl.includes('mail.google.com');
  const isDrive = lowerUrl.includes('drive.google.com');
  const isNewTab = lowerUrl === 'chrome://newtab' || lowerUrl === 'edge://newtab';
  const isGoogleSearch = !isDocs && !isGmail && !isDrive && /google\.com/i.test(currentUrl);

  return (
    <div className="w-full h-full flex flex-col bg-white text-slate-900 text-xs">
      {/* Top Browser Tabs */}
      <div
        className={`px-2 pt-1.5 flex items-end gap-1 border-b overflow-x-auto no-scrollbar ${
          isChrome
            ? 'bg-[#dfe3e7] border-[#b8c0c8]'
            : 'bg-[#e6e9ed] border-[#c4cbd4]'
        }`}
      >
        <button
          type="button"
          onClick={() => onNavigate('https://www.google.com/')}
          className={`px-3 py-1 rounded-t text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
            isGoogleSearch
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
        >
          <Search size={11} className="text-[#1a73e8]" />
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('https://www.youtube.com/')}
          className={`px-3 py-1 rounded-t text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
            isYouTube
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
        >
          <Tv size={11} className="text-[#cc0000]" />
          <span>YouTube</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('https://en.wikipedia.org/wiki/Roblox')}
          className={`px-3 py-1 rounded-t text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
            isWiki
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
        >
          <BookOpen size={11} className="text-slate-700" />
          <span>Wiki</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('https://docs.google.com/')}
          className={`px-3 py-1 rounded-t text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
            isDocs
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
        >
          <FileText size={11} className="text-[#1a73e8]" />
          <span>Docs</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('https://mail.google.com/')}
          className={`px-3 py-1 rounded-t text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
            isGmail
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
        >
          <Mail size={11} className="text-[#d93025]" />
          <span>Gmail</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(`https://www.dolox.com/Games.aspx?year=${year}`)}
          className={`px-3 py-1 rounded-t text-[11px] font-semibold flex items-center gap-1.5 border-t border-x shrink-0 ${
            !isGoogleSearch && !isYouTube && !isWiki && !isDocs && !isGmail && !isDrive && !isNewTab
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
        >
          <Globe size={11} className="text-[#0078d7]" />
          <span>DOLOX ({year})</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(isChrome ? 'chrome://newtab' : 'edge://newtab')}
          className={`px-2.5 py-1 rounded-t text-[11px] font-bold border-t border-x shrink-0 ${
            isNewTab
              ? 'bg-white border-[#c4cbd4] text-slate-900'
              : 'bg-[#cfd5dc] border-transparent text-slate-700 hover:bg-[#e8ecf0]'
          }`}
          title="New Tab"
        >
          +
        </button>
      </div>

      {/* Omnibox Navigation Bar */}
      <div className="px-2.5 py-1.5 bg-white border-b border-slate-200 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center disabled:opacity-35"
          title="Back"
        >
          <ArrowLeft size={13} />
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canGoForward}
          className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center disabled:opacity-35"
          title="Forward"
        >
          <ArrowRight size={13} />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center"
          title="Reload"
        >
          <RotateCw size={12} />
        </button>
        <button
          type="button"
          onClick={onHome}
          className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center"
          title="Home"
        >
          <Home size={12} />
        </button>

        <form
          onSubmit={e => {
            e.preventDefault();
            onNavigate(urlInput);
          }}
          className="flex-1 flex items-center gap-1.5"
        >
          <div className="flex-1 flex items-center bg-[#f1f3f4] border border-transparent focus-within:bg-white focus-within:border-[#1a73e8] rounded-full px-3 py-1">
            <Lock size={11} className="text-emerald-700 mr-2 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              placeholder="Search Google or type a URL..."
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1 rounded-full bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold text-[11px]"
          >
            Go
          </button>
        </form>
      </div>

      {/* Google Work & DOLOX Bookmarks Strip */}
      <div className="px-3 py-1 bg-[#f8f9fa] border-b border-slate-200 flex items-center gap-3 overflow-x-auto no-scrollbar text-[11px]">
        <button
          type="button"
          onClick={() => onNavigate('https://www.google.com/')}
          className="flex items-center gap-1 text-[#1a73e8] font-semibold hover:underline whitespace-nowrap"
        >
          <Search size={11} />
          <span>Google Search</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://www.youtube.com/')}
          className="flex items-center gap-1 text-[#cc0000] font-semibold hover:underline whitespace-nowrap"
        >
          <Tv size={11} />
          <span>YouTube</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://en.wikipedia.org/wiki/Roblox')}
          className="flex items-center gap-1 text-slate-700 hover:text-[#1a73e8] hover:underline whitespace-nowrap"
        >
          <BookOpen size={11} className="text-slate-600" />
          <span>Wikipedia</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://images.google.com/')}
          className="flex items-center gap-1 text-slate-700 hover:text-[#1a73e8] hover:underline whitespace-nowrap"
        >
          <Star size={11} className="text-amber-500" />
          <span>Images</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://docs.google.com/')}
          className="flex items-center gap-1 text-slate-700 hover:text-[#1a73e8] hover:underline whitespace-nowrap"
        >
          <FileText size={11} className="text-[#1a73e8]" />
          <span>Docs</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('https://mail.google.com/')}
          className="flex items-center gap-1 text-slate-700 hover:text-[#d93025] hover:underline whitespace-nowrap"
        >
          <Mail size={11} className="text-[#d93025]" />
          <span>Gmail</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(`https://www.dolox.com/Games.aspx?year=${year}`)}
          className="flex items-center gap-1 text-slate-700 hover:text-[#0078d7] hover:underline whitespace-nowrap"
        >
          <Globe size={11} className="text-[#0078d7]" />
          <span>DOLOX ({year})</span>
        </button>
        <button
          type="button"
          onClick={() => onLaunchMapInPlayer('crossroads')}
          className="flex items-center gap-1 text-slate-700 hover:text-emerald-700 hover:underline whitespace-nowrap"
        >
          <Play size={11} className="text-emerald-600" />
          <span>Crossroads 3D</span>
        </button>
        {onOpenAuth && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-slate-700 hover:text-[#1a73e8] hover:underline whitespace-nowrap ml-auto"
          >
            Sign Up / Account
          </button>
        )}
      </div>

      {/* Viewport */}
      <div className="flex-1 overflow-y-auto bg-white">
        {isNewTab ? (
          <div className="p-6 max-w-2xl mx-auto space-y-5">
            <div className="text-center space-y-1">
              <div className="text-xl font-bold text-slate-900">
                {isChrome ? 'Google Chrome — Workspace' : 'Microsoft Edge — New Tab'}
              </div>
              <p className="text-xs text-slate-500">Windows 10 ({year}) · Live Internet, YouTube &amp; Workspace</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { title: 'YouTube', sub: 'youtube.com', fg: '#cc0000', bg: '#fef2f2', onClick: () => onNavigate('https://www.youtube.com/') },
                { title: 'Google Search', sub: 'google.com', fg: '#1a73e8', bg: '#eff6ff', onClick: () => onNavigate('https://www.google.com/') },
                { title: 'Wikipedia', sub: 'wikipedia.org', fg: '#334155', bg: '#f8fafc', onClick: () => onNavigate('https://en.wikipedia.org/wiki/Roblox') },
                { title: 'Google Docs', sub: 'docs.google.com', fg: '#1557b0', bg: '#f0f7ff', onClick: () => onNavigate('https://docs.google.com/') },
                { title: 'Gmail Inbox', sub: 'mail.google.com', fg: '#c5221f', bg: '#fef2f2', onClick: () => onNavigate('https://mail.google.com/') },
                { title: `DOLOX (${year})`, sub: 'dolox.com', fg: '#0078d7', bg: '#f0f9ff', onClick: () => onNavigate(`https://www.dolox.com/Games.aspx?year=${year}`) }
              ].map(card => (
                <button
                  key={card.title}
                  type="button"
                  onClick={card.onClick}
                  className="p-4 rounded border border-slate-200 hover:border-[#1a73e8] text-left transition"
                  style={{ backgroundColor: card.bg }}
                >
                  <div className="font-bold text-sm" style={{ color: card.fg }}>{card.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{card.sub}</div>
                </button>
              ))}
            </div>
          </div>
        ) : isDocs ? (
          <GoogleDocsMiniApp onSavedToast={onSavedToast} />
        ) : isGmail ? (
          <GoogleGmailMiniApp username={username} onSavedToast={onSavedToast} />
        ) : isDrive ? (
          <div className="p-5 max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                <HardDrive size={16} className="text-emerald-600" />
                <span>Google Drive — My Drive ({username})</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('https://docs.google.com/')}
                className="px-3 py-1 rounded bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold text-[11px]"
              >
                Open Google Docs
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('https://docs.google.com/')}
                className="p-3 rounded border border-slate-200 hover:border-[#1a73e8] flex items-center gap-2.5 text-left"
              >
                <FileText size={18} className="text-[#1a73e8]" />
                <div>
                  <div className="font-bold">DOLOX 2015 Build Notes.gdoc</div>
                  <div className="text-[10px] text-slate-500">Google Docs · Editable</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenWin10App('documents')}
                className="p-3 rounded border border-slate-200 hover:border-[#1a73e8] flex items-center gap-2.5 text-left"
              >
                <Monitor size={18} className="text-amber-600" />
                <div>
                  <div className="font-bold">Pictures &amp; Snips ({savedDrawings.length})</div>
                  <div className="text-[10px] text-slate-500">Synced local Paint &amp; Snip files</div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <RetroInternetContent
            year={year}
            currentUrl={currentUrl}
            username={username}
            browserLabel={isChrome ? 'Google Chrome (Win10)' : 'Microsoft Edge'}
            refreshNonce={refreshNonce}
            onNavigate={onNavigate}
            onLaunchMapInPlayer={onLaunchMapInPlayer}
            onOpenDesktopApp={onOpenWin10App}
            websiteContent={websiteContent}
            savedDrawings={savedDrawings}
            onSavedToast={onSavedToast}
          />
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. WINDOWS 10 SETTINGS APP
 * ============================================================================ */
const ACCENT_PALETTE: { color: Win10AccentColor; name: string }[] = [
  { color: '#0078d7', name: 'Windows Blue' },
  { color: '#0099bc', name: 'Fluent Cyan' },
  { color: '#744da9', name: 'Iris Purple' },
  { color: '#e74856', name: 'Crimson Red' },
  { color: '#10893e', name: 'Emerald Green' }
];

const WALLPAPER_OPTIONS: { id: Win10WallpaperId; name: string; desc: string }[] = [
  { id: 'hero_blue', name: 'Windows 10 Hero', desc: 'Classic luminous blue glass light beams' },
  { id: 'mountain_dawn', name: 'Mountain Dawn', desc: 'Crisp alpine sunrise peaks' },
  { id: 'fluent_ocean', name: 'Fluent Ocean', desc: 'Deep Pacific gradient curves' },
  { id: 'midnight_grid', name: 'Midnight Dark', desc: 'Minimal dark slate geometric canvas' }
];

export const Win10SettingsApp: React.FC<{
  year: RobloxYear;
  username: string;
  wallpaper: Win10WallpaperId;
  onChangeWallpaper: (wp: Win10WallpaperId) => void;
  accentColor: Win10AccentColor;
  onChangeAccent: (color: Win10AccentColor) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  showSearchBox: boolean;
  onToggleSearchBox: () => void;
  password: string;
  passwordHint: string;
  onSavePassword: (pass: string, hint: string) => void;
  onLockScreen: () => void;
  volumeLevel: number;
  isMuted: boolean;
  onChangeVolume: (v: number) => void;
  onToggleMute: () => void;
}> = ({
  year,
  username,
  wallpaper,
  onChangeWallpaper,
  accentColor,
  onChangeAccent,
  darkMode,
  onToggleDarkMode,
  showSearchBox,
  onToggleSearchBox,
  password,
  passwordHint,
  onSavePassword,
  onLockScreen,
  volumeLevel,
  isMuted,
  onChangeVolume,
  onToggleMute
}) => {
  const [section, setSection] = useState<'personalization' | 'accounts' | 'system'>('personalization');
  const [passInput, setPassInput] = useState(password);
  const [hintInput, setHintInput] = useState(passwordHint);

  return (
    <div className="w-full h-full flex bg-white text-slate-900 text-xs">
      {/* Settings Sidebar */}
      <div className="w-40 sm:w-48 bg-[#f2f2f2] border-r border-slate-200 p-2 space-y-1 shrink-0">
        <div className="px-2.5 py-2 font-bold text-sm text-slate-900">Settings</div>
        {[
          { id: 'personalization' as const, label: 'Personalization', icon: <Palette size={14} /> },
          { id: 'accounts' as const, label: 'Accounts & Lock', icon: <Lock size={14} /> },
          { id: 'system' as const, label: 'System & Audio', icon: <Sliders size={14} /> }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`w-full px-2.5 py-2 rounded flex items-center gap-2 text-left transition ${
              section === tab.id ? 'bg-white font-bold shadow-xs text-slate-950' : 'hover:bg-slate-200/70 text-slate-700'
            }`}
            style={section === tab.id ? { color: accentColor } : undefined}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-5">
        {section === 'personalization' && (
          <>
            <div>
              <div className="font-bold text-sm mb-2">Background Wallpaper</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WALLPAPER_OPTIONS.map(wp => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => {
                      onChangeWallpaper(wp.id);
                      playBlockSnapSound();
                    }}
                    className={`p-2.5 rounded border text-left transition ${
                      wallpaper === wp.id ? 'bg-sky-50 border-[#0078d7]' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold">{wp.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{wp.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-bold text-sm mb-2">Accent Color</div>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PALETTE.map(ac => (
                  <button
                    key={ac.color}
                    type="button"
                    onClick={() => {
                      onChangeAccent(ac.color);
                      playToolEquipSound();
                    }}
                    className={`px-2.5 py-1.5 rounded border flex items-center gap-2 ${
                      accentColor === ac.color ? 'border-slate-900 font-bold bg-slate-50' : 'border-slate-200'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-xs" style={{ backgroundColor: ac.color }} />
                    <span>{ac.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 font-semibold"
              >
                Taskbar &amp; Start Theme: {darkMode ? 'Dark' : 'Light'}
              </button>
              <button
                type="button"
                onClick={onToggleSearchBox}
                className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 font-semibold"
              >
                Taskbar Search Box: {showSearchBox ? 'Shown' : 'Compact Icon'}
              </button>
            </div>
          </>
        )}

        {section === 'accounts' && (
          <div className="max-w-md space-y-3">
            <div className="font-bold text-sm">Sign-In Password ({username})</div>
            <p className="text-[11px] text-slate-600">
              Set the Windows 10 lock screen password. Leave blank to sign in without a password.
            </p>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Password</label>
              <input
                type="password"
                value={passInput}
                onChange={e => setPassInput(e.target.value)}
                placeholder="Enter password (default 1234)"
                className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0078d7]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Password Hint</label>
              <input
                type="text"
                value={hintInput}
                onChange={e => setHintInput(e.target.value)}
                placeholder="Optional hint"
                className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#0078d7]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onSavePassword(passInput, hintInput)}
                className="px-3.5 py-1.5 rounded text-white font-semibold"
                style={{ backgroundColor: accentColor }}
              >
                Save Password
              </button>
              <button
                type="button"
                onClick={onLockScreen}
                className="px-3.5 py-1.5 rounded border border-slate-300 hover:bg-slate-100 font-semibold"
              >
                Lock PC Now
              </button>
            </div>
          </div>
        )}

        {section === 'system' && (
          <div className="max-w-md space-y-4">
            <div>
              <div className="font-bold text-sm mb-1">About Windows 10 Pro</div>
              <div className="border border-slate-200 rounded p-3 space-y-1 text-[11px] bg-slate-50 tabular-nums">
                <div>Edition: Windows 10 Pro (DOLOX {year})</div>
                <div>Account: {username}</div>
                <div>Windows Update: Up to date</div>
              </div>
            </div>

            <div>
              <div className="font-bold text-sm mb-1.5 flex items-center gap-2">
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>Master Volume ({isMuted ? 'Muted' : `${volumeLevel}%`})</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : volumeLevel}
                  onChange={e => onChangeVolume(Number(e.target.value))}
                  className="flex-1 accent-[#0078d7]"
                />
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-100 font-semibold"
                >
                  {isMuted ? 'Unmute' : 'Mute'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. MICROSOFT STORE, WEATHER/NEWS, & ALARMS/CLOCK
 * ============================================================================ */
export const Win10StoreApp: React.FC<{
  year: RobloxYear;
  onLaunchApp: (app: string) => void;
  onLaunchMap: (mapId: string) => void;
  onOpenGoogle?: (query?: string) => void;
  onToast?: (msg: string) => void;
}> = ({ year, onLaunchApp, onLaunchMap, onOpenGoogle, onToast }) => {
  return (
    <RetroStoreBrowser
      osMode="win10"
      year={year}
      onLaunchDesktopApp={onLaunchApp}
      onLaunchMapInPlayer={onLaunchMap}
      onOpenGoogle={onOpenGoogle}
      onToast={onToast}
    />
  );
};

export const Win10WeatherNewsApp: React.FC<{ year: RobloxYear }> = ({ year }) => {
  const cities = [
    { name: 'Crossroads, DOLOX', f: 74, cond: 'Sunny', wind: '6 mph' },
    { name: 'Redmond, WA', f: 59, cond: 'Partly Cloudy', wind: '9 mph' },
    { name: 'Mountain View, CA', f: 71, cond: 'Clear Sky', wind: '5 mph' },
    { name: 'London, UK', f: 55, cond: 'Light Breeze', wind: '11 mph' }
  ];
  const [cityIdx, setCityIdx] = useState(0);
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const city = cities[cityIdx];
  const temp = unit === 'F' ? city.f : Math.round(((city.f - 32) * 5) / 9);

  return (
    <div className="w-full h-full bg-gradient-to-b from-[#0b4f8a] to-[#082c52] text-white p-4 overflow-y-auto text-xs space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {cities.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setCityIdx(idx)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                cityIdx === idx ? 'bg-white text-slate-900' : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              {c.name.split(',')[0]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setUnit(u => (u === 'F' ? 'C' : 'F'))}
          className="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 font-bold"
        >
          °{unit}
        </button>
      </div>

      <div className="bg-white/10 border border-white/20 rounded-lg p-4 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-sky-200">{city.name}</div>
          <div className="text-4xl font-bold tabular-nums mt-1">
            {temp}°{unit}
          </div>
          <div className="text-xs text-sky-100 mt-1">
            {city.cond} · Wind {city.wind}
          </div>
        </div>
        {city.f >= 70 ? <Sun size={48} className="text-amber-300" /> : <Cloud size={48} className="text-sky-200" />}
      </div>

      <div className="bg-white/10 border border-white/15 rounded-lg p-3 space-y-1.5">
        <div className="font-bold text-sky-200">DOLOX &amp; Tech Headlines ({year})</div>
        <div className="text-[11px] text-white/90">· Windows 10 desktop &amp; Google Chrome workspace live</div>
        <div className="text-[11px] text-white/90">· Classic Guest Wife Hair &amp; Girl Torso available in Catalog</div>
      </div>
    </div>
  );
};

export const Win10AlarmsClockApp: React.FC = () => {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - ms;
    const id = window.setInterval(() => setMs(Date.now() - start), 50);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const secs = Math.floor(ms / 1000);
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  const tenths = Math.floor((ms % 1000) / 100);

  return (
    <div className="w-full h-full bg-[#1f1f1f] text-white p-4 flex flex-col justify-between text-xs">
      <div className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm text-sky-300">
          <Timer size={16} />
          <span>Stopwatch</span>
        </div>
        <div className="text-4xl font-mono font-bold tabular-nums text-center py-6 bg-black/35 border border-white/10 rounded">
          {String(mins).padStart(2, '0')}:{String(remSecs).padStart(2, '0')}.{tenths}
        </div>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning(r => !r)}
            className="px-4 py-1.5 rounded bg-[#0078d7] hover:bg-[#1a8ae8] font-bold"
          >
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setMs(0);
            }}
            className="px-4 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 font-bold"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="border-t border-white/10 pt-3 flex items-center justify-between text-[11px] text-zinc-300 tabular-nums">
        <span className="flex items-center gap-1.5">
          <Clock size={12} />
          <span>Local Time</span>
        </span>
        <span>{new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
      </div>
    </div>
  );
};
