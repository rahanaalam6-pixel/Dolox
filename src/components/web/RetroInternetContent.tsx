import React, { useState, useEffect } from 'react';
import { RobloxYear } from '../../types/roblox';
import { XPGoogleSearch, XPGoogleTargetApp } from '../xp/XPGoogleSearch';
import { SavedPaintDrawing } from '../xp/XPClassicApps';
import { WebYouTubeApp } from './WebYouTubeApp';
import { GoogleDocsMiniApp, GoogleGmailMiniApp } from '../win10/Win10Apps';
import { playBlockSnapSound } from '../../audio/retroSounds';
import {
  Globe,
  BookOpen,
  Search,
  Tv,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  HardDrive,
  FileText,
  Monitor,
  AlertCircle,
  Lock
} from 'lucide-react';

interface WikiArticleData {
  ok: boolean;
  title?: string;
  url?: string;
  thumbnail?: string | null;
  paragraphs?: string[];
  error?: string;
}

interface BrowsePageData {
  ok: boolean;
  finalUrl?: string;
  title?: string;
  description?: string;
  image?: string | null;
  headings?: string[];
  paragraphs?: string[];
  links?: Array<{ label: string; url: string }>;
  error?: string;
}

function safeHttpHref(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

const WebWikipediaView: React.FC<{
  currentUrl: string;
  refreshNonce: number;
  onNavigate: (url: string) => void;
}> = ({ currentUrl, refreshNonce, onNavigate }) => {
  const parseWikiTitle = (rawUrl: string): string => {
    try {
      const u = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
      const qTitle = u.searchParams.get('search') || u.searchParams.get('title') || u.searchParams.get('q');
      if (qTitle) return qTitle.trim();
      const wikiPrefix = '/wiki/';
      if (u.pathname.startsWith(wikiPrefix)) {
        const slug = decodeURIComponent(u.pathname.slice(wikiPrefix.length));
        if (slug && slug !== 'Main_Page') return slug.replace(/_/g, ' ');
      }
    } catch {
      // ignore
    }
    return 'Roblox';
  };

  const initialTitle = parseWikiTitle(currentUrl);
  const [searchInput, setSearchInput] = useState(initialTitle);
  const [loading, setLoading] = useState(true);
  const [article, setArticle] = useState<WikiArticleData | null>(null);

  useEffect(() => {
    const targetTitle = parseWikiTitle(currentUrl);
    setSearchInput(targetTitle);
    let cancelled = false;
    setLoading(true);
    fetch(`/api/web/wiki?title=${encodeURIComponent(targetTitle)}`)
      .then(async res => {
        const data = (await res.json()) as WikiArticleData;
        if (!cancelled) {
          setArticle(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setArticle({ ok: false, error: 'Unable to reach Wikipedia right now.' });
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [currentUrl, refreshNonce]);

  const quickTopics = ['Roblox', 'Windows XP', 'Windows 7', 'Windows 10', 'YouTube', 'Internet'];

  return (
    <div className="min-h-full bg-[#f6f6f6] text-slate-900 font-sans">
      {/* Wikipedia Header */}
      <div className="bg-white border-b border-slate-300 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center">
            <BookOpen size={16} className="text-slate-700" />
          </div>
          <div>
            <div className="font-serif text-base font-bold leading-none text-slate-900">WIKIPEDIA</div>
            <div className="text-[10px] text-slate-500">The Free Encyclopedia · Live Reader</div>
          </div>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            const q = searchInput.trim() || 'Roblox';
            playBlockSnapSound();
            onNavigate(`https://en.wikipedia.org/wiki/${encodeURIComponent(q.replace(/\s+/g, '_'))}`);
          }}
          className="flex items-center gap-1.5 flex-1 max-w-sm"
        >
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search Wikipedia articles..."
            className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded-xs bg-white focus:outline-none focus:border-[#3366cc]"
          />
          <button
            type="submit"
            className="px-3 py-1 bg-[#3366cc] hover:bg-[#254ea3] text-white text-xs font-bold rounded-xs"
          >
            Search
          </button>
        </form>
      </div>

      {/* Topic Pills */}
      <div className="bg-[#eaecf0] border-b border-slate-300 px-4 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px]">
        <span className="font-bold text-slate-600 shrink-0">Popular:</span>
        {quickTopics.map(topic => (
          <button
            key={topic}
            type="button"
            onClick={() => onNavigate(`https://en.wikipedia.org/wiki/${encodeURIComponent(topic.replace(/\s+/g, '_'))}`)}
            className="px-2 py-0.5 bg-white hover:bg-sky-50 border border-slate-300 rounded-xs text-[#0645ad] font-medium whitespace-nowrap"
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Article Body */}
      <div className="max-w-3xl mx-auto bg-white border-x border-b border-slate-200 p-5 sm:p-6 min-h-[380px]">
        {loading ? (
          <div className="py-12 text-center space-y-2 text-slate-600">
            <RefreshCw size={22} className="animate-spin mx-auto text-[#3366cc]" />
            <div className="text-xs font-semibold">Loading Wikipedia article...</div>
          </div>
        ) : article?.ok && article.title ? (
          <article className="space-y-4">
            <div className="border-b border-slate-300 pb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="font-serif text-2xl font-bold text-slate-950">{article.title}</h1>
              {safeHttpHref(article.url) && (
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Lock size={10} className="text-emerald-700" />
                  <span>en.wikipedia.org</span>
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="flex-1 space-y-3 text-[13px] leading-relaxed text-slate-800">
                {(article.paragraphs || []).length > 0 ? (
                  article.paragraphs!.map((p, idx) => <p key={idx}>{p}</p>)
                ) : (
                  <p className="text-slate-500">No text summary available for this article.</p>
                )}
              </div>

              {safeHttpHref(article.thumbnail) && (
                <div className="w-full sm:w-52 shrink-0 bg-[#f8f9fa] border border-slate-300 p-2 rounded-xs">
                  <img
                    src={safeHttpHref(article.thumbnail)!}
                    alt={article.title}
                    className="w-full h-auto max-h-60 object-contain rounded-xs bg-white"
                  />
                  <div className="text-[11px] text-slate-600 mt-1.5 text-center font-medium">
                    {article.title}
                  </div>
                </div>
              )}
            </div>
          </article>
        ) : (
          <div className="py-10 text-center space-y-3">
            <AlertCircle size={26} className="mx-auto text-amber-600" />
            <div className="font-bold text-sm text-slate-900">
              {article?.error || 'Wikipedia article could not be loaded.'}
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(`https://www.google.com/search?q=${encodeURIComponent(initialTitle)}`)}
                className="px-3 py-1.5 bg-[#1a73e8] text-white rounded-xs text-xs font-bold"
              >
                Search on Google
              </button>
              <button
                type="button"
                onClick={() => onNavigate(`https://www.youtube.com/results?search_query=${encodeURIComponent(initialTitle)}`)}
                className="px-3 py-1.5 bg-[#cc0000] text-white rounded-xs text-xs font-bold"
              >
                Watch on YouTube
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const WebPageReaderView: React.FC<{
  currentUrl: string;
  refreshNonce: number;
  onNavigate: (url: string) => void;
}> = ({ currentUrl, refreshNonce, onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState<BrowsePageData | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/web/browse?url=${encodeURIComponent(currentUrl)}`)
      .then(async res => {
        const data = (await res.json()) as BrowsePageData;
        if (!cancelled) {
          setPageData(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPageData({ ok: false, error: 'Connection failed while loading that web address.' });
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [currentUrl, refreshNonce]);

  if (loading) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-2.5 text-slate-600">
        <RefreshCw size={24} className="animate-spin mx-auto text-[#1859d8]" />
        <div className="font-bold text-sm text-slate-800">Connecting to {currentUrl}...</div>
        <p className="text-xs text-slate-500">Fetching live web page content safely</p>
      </div>
    );
  }

  if (!pageData?.ok) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-3">
        <AlertCircle size={30} className="mx-auto text-amber-600" />
        <div className="text-base font-bold text-slate-900">Unable to load page directly</div>
        <p className="text-xs text-slate-600">
          {pageData?.error || 'This website did not respond or blocked automated readers.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => onNavigate(`https://www.google.com/search?q=${encodeURIComponent(currentUrl)}`)}
            className="px-3.5 py-1.5 rounded bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold text-xs flex items-center gap-1.5"
          >
            <Search size={12} />
            <span>Search Google Instead</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('https://www.youtube.com/')}
            className="px-3.5 py-1.5 rounded bg-[#cc0000] hover:bg-[#a80000] text-white font-bold text-xs flex items-center gap-1.5"
          >
            <Tv size={12} />
            <span>Open YouTube</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('https://en.wikipedia.org/wiki/Internet')}
            className="px-3.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs flex items-center gap-1.5"
          >
            <BookOpen size={12} />
            <span>Wikipedia</span>
          </button>
        </div>
      </div>
    );
  }

  const safeImage = safeHttpHref(pageData.image);
  const safeLinks = (pageData.links || []).filter(l => safeHttpHref(l.url));

  return (
    <div className="min-h-full bg-[#f8fafc] text-slate-900 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-md shadow-xs overflow-hidden">
        {/* Page Meta Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold truncate">
              <Globe size={12} className="shrink-0" />
              <span className="truncate">{pageData.finalUrl || currentUrl}</span>
            </div>
            <h1 className="text-lg font-bold text-slate-950 mt-0.5">
              {pageData.title || currentUrl}
            </h1>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(`https://www.google.com/search?q=${encodeURIComponent(pageData.title || currentUrl)}`)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => onNavigate('https://www.youtube.com/')}
              className="px-2.5 py-1 rounded bg-[#cc0000] hover:bg-[#aa0000] text-white text-[11px] font-bold"
            >
              YouTube
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {safeImage && (
            <img
              src={safeImage}
              alt={pageData.title || 'Preview'}
              className="w-full max-h-56 object-cover rounded border border-slate-200 bg-slate-100"
            />
          )}

          {pageData.description && (
            <p className="text-xs sm:text-sm font-medium text-slate-700 bg-sky-50/70 border border-sky-200 rounded p-3">
              {pageData.description}
            </p>
          )}

          {(pageData.headings || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {pageData.headings!.slice(0, 6).map((h, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
                >
                  {h}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-800">
            {(pageData.paragraphs || []).map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {safeLinks.length > 0 && (
            <div className="border-t border-slate-200 pt-3 space-y-2">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ExternalLink size={12} />
                <span>Links on this page ({safeLinks.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {safeLinks.map((link, idx) => (
                  <button
                    key={`${link.url}-${idx}`}
                    type="button"
                    onClick={() => onNavigate(link.url)}
                    className="px-2.5 py-1.5 rounded border border-slate-200 hover:border-[#1a73e8] hover:bg-sky-50 text-left flex items-center justify-between gap-2 text-[11px] text-[#1a73e8] font-medium"
                  >
                    <span className="truncate">{link.label}</span>
                    <ArrowRight size={11} className="shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface RetroInternetContentProps {
  year: RobloxYear;
  currentUrl: string;
  username?: string;
  browserLabel?: string;
  refreshNonce?: number;
  onNavigate: (url: string) => void;
  onLaunchMapInPlayer: (mapId: string) => void;
  onOpenDesktopApp: (appId: XPGoogleTargetApp) => void;
  websiteContent: React.ReactNode;
  savedDrawings?: SavedPaintDrawing[];
  onSavedToast?: (msg: string) => void;
}

export const RetroInternetContent: React.FC<RetroInternetContentProps> = ({
  year,
  currentUrl,
  username = 'Player1',
  browserLabel,
  refreshNonce = 0,
  onNavigate,
  onLaunchMapInPlayer,
  onOpenDesktopApp,
  websiteContent,
  savedDrawings = [],
  onSavedToast
}) => {
  const lower = currentUrl.trim().toLowerCase();

  // 1. YouTube
  if (/(^|\/\/|www\.)(youtube\.com|youtu\.be)/i.test(lower)) {
    return (
      <WebYouTubeApp
        year={year}
        currentUrl={currentUrl}
        username={username}
        refreshNonce={refreshNonce}
        onNavigateUrl={onNavigate}
      />
    );
  }

  // 2. Wikipedia
  if (/wikipedia\.org/i.test(lower)) {
    return (
      <WebWikipediaView
        currentUrl={currentUrl}
        refreshNonce={refreshNonce}
        onNavigate={onNavigate}
      />
    );
  }

  // 3. Google Workspace (Docs, Gmail, Drive) across XP / Win7 / Win10
  if (lower.includes('docs.google.com')) {
    return <GoogleDocsMiniApp onSavedToast={onSavedToast} />;
  }
  if (lower.includes('mail.google.com')) {
    return <GoogleGmailMiniApp username={username} onSavedToast={onSavedToast} />;
  }
  if (lower.includes('drive.google.com')) {
    return (
      <div className="p-5 max-w-2xl mx-auto space-y-4 text-xs text-slate-900">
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
              <div className="font-bold">DOLOX Build Notes.gdoc</div>
              <div className="text-[10px] text-slate-500">Google Docs · Editable</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onOpenDesktopApp('documents')}
            className="p-3 rounded border border-slate-200 hover:border-[#1a73e8] flex items-center gap-2.5 text-left"
          >
            <Monitor size={18} className="text-amber-600" />
            <div>
              <div className="font-bold">Pictures &amp; Drawings ({savedDrawings.length})</div>
              <div className="text-[10px] text-slate-500">Local Paint &amp; Snip files</div>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // 4. Google Search & Google Images
  if (/google\.com/i.test(lower)) {
    let googleQuery = '';
    const qMatch = currentUrl.match(/[?&]q=([^&]+)/i);
    if (qMatch) {
      try {
        googleQuery = decodeURIComponent(qMatch[1]);
      } catch {
        googleQuery = qMatch[1];
      }
    }
    const isGoogleImages = /images\.google\.com/i.test(lower);
    return (
      <XPGoogleSearch
        year={year}
        initialQuery={googleQuery}
        initialTab={isGoogleImages ? 'images' : 'web'}
        browserLabel={browserLabel}
        onOpenDoloxUrl={onNavigate}
        onLaunchMapInPlayer={onLaunchMapInPlayer}
        onOpenXpApp={onOpenDesktopApp}
      />
    );
  }

  // 5. DOLOX / ROBLOX / DynaBlocks Portal
  if (
    !lower ||
    /dolox\.com|roblox\.com|dynablocks\.com/i.test(lower)
  ) {
    return <>{websiteContent}</>;
  }

  // 6. Any other real website URL -> Live Web Reader
  return (
    <WebPageReaderView
      currentUrl={currentUrl}
      refreshNonce={refreshNonce}
      onNavigate={onNavigate}
    />
  );
};
