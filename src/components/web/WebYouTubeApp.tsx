import React, { useState, useEffect } from 'react';
import { RobloxYear } from '../../types/roblox';
import { playBlockSnapSound, playToolEquipSound } from '../../audio/retroSounds';
import {
  Search,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Play,
  Maximize2,
  Minimize2,
  Share2,
  Check,
  Tv,
  Sparkles,
  Flame,
  Music,
  Gamepad2,
  Monitor
} from 'lucide-react';

export interface YouTubeVideoItem {
  id: string;
  title: string;
  channel: string;
  views: string;
  duration: string;
  published: string;
  category?: 'featured' | 'gaming' | 'music' | 'tech' | 'classics';
  description?: string;
  thumbnail?: string;
}

const CURATED_YOUTUBE_VIDEOS: YouTubeVideoItem[] = [
  {
    id: 'jNQXAC9IVRw',
    title: 'Me at the zoo',
    channel: 'jawed',
    views: '335M views',
    duration: '0:19',
    published: '2005',
    category: 'classics',
    description: 'The very first video ever uploaded to YouTube in April 2005 at the San Diego Zoo.'
  },
  {
    id: 'QH2-TGUlwu4',
    title: 'Nyan Cat [original]',
    channel: 'saraj00n',
    views: '215M views',
    duration: '3:37',
    published: '2011',
    category: 'classics',
    description: 'Classic 2011 rainbow Pop-Tart space cat internet anthem.'
  },
  {
    id: 'y6120QOlsfU',
    title: 'Darude - Sandstorm',
    channel: 'Darude',
    views: '280M views',
    duration: '3:52',
    published: '2009',
    category: 'music',
    description: 'Legendary electronic track heard across classic 2007–2012 gaming arenas.'
  },
  {
    id: 'dQw4w9WgXcQ',
    title: 'Rick Astley - Never Gonna Give You Up (Official 4K)',
    channel: 'Rick Astley',
    views: '1.6B views',
    duration: '3:33',
    published: '2009',
    category: 'music',
    description: 'The most iconic music video on the internet since 2007.'
  },
  {
    id: 'jfKfPfyJRdk',
    title: 'lofi hip hop radio - beats to relax/study to',
    channel: 'Lofi Girl',
    views: 'LIVE',
    duration: 'LIVE',
    published: 'Live Radio',
    category: 'music',
    description: 'Continuous chill beats stream while building maps in DOLOX Studio.'
  },
  {
    id: 'J---aiyznGQ',
    title: 'Keyboard Cat! - THE ORIGINAL!',
    channel: 'KeyboardCat',
    views: '74M views',
    duration: '0:55',
    published: '2007',
    category: 'classics',
    description: 'Play him off, Keyboard Cat! Classic 2007 YouTube favorite.'
  },
  {
    id: '9bZkp7q19f0',
    title: 'PSY - GANGNAM STYLE(강남스타일) M/V',
    channel: 'officialpsy',
    views: '5.3B views',
    duration: '4:13',
    published: '2012',
    category: 'music',
    description: 'The first YouTube video to surpass 1 billion views in 2012.'
  },
  {
    id: 'M7lc1UVf-VE',
    title: 'YouTube Embedded Player Demo & Classic Tech',
    channel: 'YouTube Developers',
    views: '42M views',
    duration: '1:58',
    published: '2012',
    category: 'tech',
    description: 'Official YouTube player showcase verified for embedded playback.'
  },
  {
    id: 'aqz-KE-bpKQ',
    title: 'Big Buck Bunny 60fps 4K - Blender Open Movie',
    channel: 'Blender Foundation',
    views: '19M views',
    duration: '10:34',
    published: '2008',
    category: 'featured',
    description: '2008 open-source 3D animated short film rendered in Blender.'
  },
  {
    id: 'YE7VzlLtp-4',
    title: 'Big Buck Bunny (Classic 2008 Original Release)',
    channel: 'Blender Foundation',
    views: '12M views',
    duration: '9:56',
    published: '2008',
    category: 'gaming',
    description: '2008 3D animation showcase from the golden Windows XP / Vista era.'
  },
  {
    id: 'fJ9rUzIMcZQ',
    title: 'Queen - Bohemian Rhapsody (Official Video)',
    channel: 'Queen Official',
    views: '1.8B views',
    duration: '6:00',
    published: '2008',
    category: 'music',
    description: 'Classic rock masterpiece remastered for YouTube.'
  },
  {
    id: 'ZZ5LpwO-An4',
    title: 'HEYYEYAAEYAAAEYAEYAA',
    channel: 'ProtoOfSnagem',
    views: '220M views',
    duration: '2:06',
    published: '2010',
    category: 'classics',
    description: 'Classic 2010 internet animation meme.'
  }
];

export function extractYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProto);
    const host = u.hostname.toLowerCase();
    if (host.includes('youtu.be')) {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    // ignore invalid URL
  }
  return null;
}

interface WebYouTubeAppProps {
  year: RobloxYear;
  currentUrl: string;
  username?: string;
  refreshNonce?: number;
  onNavigateUrl?: (url: string) => void;
}

interface VideoComment {
  id: string;
  author: string;
  text: string;
  time: string;
}

export const WebYouTubeApp: React.FC<WebYouTubeAppProps> = ({
  year,
  currentUrl,
  username = 'Viewer',
  refreshNonce = 0,
  onNavigateUrl
}) => {
  const isClassicXpEra = year <= 2009;
  const isWin7Era = year >= 2010 && year <= 2014;

  const parseUrlState = (urlStr: string) => {
    const directId = extractYouTubeVideoId(urlStr);
    let q = '';
    try {
      const u = new URL(/^https?:\/\//i.test(urlStr) ? urlStr : `https://${urlStr}`);
      q = u.searchParams.get('search_query') || u.searchParams.get('q') || '';
    } catch {
      // ignore
    }
    return { directId, q };
  };

  const initialParsed = parseUrlState(currentUrl);
  const [searchInput, setSearchInput] = useState(initialParsed.q);
  const [activeCategory, setActiveCategory] = useState<'all' | 'featured' | 'gaming' | 'music' | 'tech' | 'classics'>('all');
  const [videos, setVideos] = useState<YouTubeVideoItem[]>(CURATED_YOUTUBE_VIDEOS);
  const [activeVideo, setActiveVideo] = useState<YouTubeVideoItem | null>(() => {
    if (initialParsed.directId) {
      const match = CURATED_YOUTUBE_VIDEOS.find(v => v.id === initialParsed.directId);
      return (
        match || {
          id: initialParsed.directId,
          title: `YouTube Video (${initialParsed.directId})`,
          channel: 'YouTube',
          views: 'Watch Now',
          duration: 'HD',
          published: 'YouTube'
        }
      );
    }
    return CURATED_YOUTUBE_VIDEOS[0];
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchSource, setSearchSource] = useState<'curated' | 'live' | 'fallback'>('curated');
  const [theaterMode, setTheaterMode] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, 'up' | 'down' | undefined>>({});
  const [subscribedChannels, setSubscribedChannels] = useState<Record<string, boolean>>({});
  const [copiedShare, setCopiedShare] = useState(false);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, VideoComment[]>>({
    jNQXAC9IVRw: [
      { id: 'c1', author: 'Builderman', text: 'History right here from 2005!', time: '14 years ago' },
      { id: 'c2', author: 'Telamon', text: 'Classic YouTube inside Windows XP!', time: '12 years ago' }
    ],
    'QH2-TGUlwu4': [
      { id: 'c3', author: 'Bloxxer2011', text: 'Listened to this for 3 hours straight while building Doomspire!', time: '10 years ago' }
    ]
  });
  const [commentDraft, setCommentDraft] = useState('');

  const runLiveSearch = async (query: string) => {
    const trimmed = query.trim();
    const directId = extractYouTubeVideoId(trimmed);
    if (directId) {
      const found = CURATED_YOUTUBE_VIDEOS.find(v => v.id === directId);
      const item: YouTubeVideoItem = found || {
        id: directId,
        title: `YouTube Video (${directId})`,
        channel: 'YouTube',
        views: 'Playing from URL',
        duration: 'HD',
        published: 'YouTube'
      };
      setActiveVideo(item);
      playToolEquipSound();
      return;
    }

    if (!trimmed) {
      setVideos(CURATED_YOUTUBE_VIDEOS);
      setSearchSource('curated');
      return;
    }

    setIsSearching(true);
    try {
      const resp = await fetch(`/api/youtube/search?q=${encodeURIComponent(trimmed)}`);
      if (resp.ok) {
        const data = (await resp.json()) as { videos?: YouTubeVideoItem[]; source?: string };
        const liveList = Array.isArray(data.videos) ? data.videos : [];
        const lower = trimmed.toLowerCase();
        const curatedMatches = CURATED_YOUTUBE_VIDEOS.filter(v =>
          `${v.title} ${v.channel} ${v.description || ''} ${v.category || ''}`.toLowerCase().includes(lower)
        );
        const mergedMap = new Map<string, YouTubeVideoItem>();
        for (const v of liveList) mergedMap.set(v.id, v);
        for (const v of curatedMatches) {
          if (!mergedMap.has(v.id)) mergedMap.set(v.id, v);
        }
        const merged = Array.from(mergedMap.values());
        if (merged.length > 0) {
          setVideos(merged);
          setActiveVideo(merged[0]);
          setSearchSource(liveList.length > 0 ? 'live' : 'fallback');
          return;
        }
      }
      const lower = trimmed.toLowerCase();
      const localMatches = CURATED_YOUTUBE_VIDEOS.filter(v =>
        `${v.title} ${v.channel} ${v.description || ''}`.toLowerCase().includes(lower)
      );
      const next = localMatches.length > 0 ? localMatches : CURATED_YOUTUBE_VIDEOS;
      setVideos(next);
      setActiveVideo(next[0]);
      setSearchSource('fallback');
    } catch {
      setVideos(CURATED_YOUTUBE_VIDEOS);
      setSearchSource('fallback');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const parsed = parseUrlState(currentUrl);
    if (parsed.directId) {
      const found = CURATED_YOUTUBE_VIDEOS.find(v => v.id === parsed.directId);
      setActiveVideo(
        found || {
          id: parsed.directId,
          title: `YouTube Video (${parsed.directId})`,
          channel: 'YouTube',
          views: 'Direct Watch Link',
          duration: 'HD',
          published: 'YouTube'
        }
      );
    } else if (parsed.q) {
      setSearchInput(parsed.q);
      void runLiveSearch(parsed.q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl, refreshNonce]);

  const displayedVideos =
    activeCategory === 'all'
      ? videos
      : videos.filter(v => (v.category || 'featured') === activeCategory);

  const selectVideo = (video: YouTubeVideoItem) => {
    setActiveVideo(video);
    playBlockSnapSound();
    onNavigateUrl?.(`https://www.youtube.com/watch?v=${video.id}`);
  };

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void runLiveSearch(searchInput);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVideo) return;
    const text = commentDraft.trim();
    if (!text) return;
    setCommentsByVideo(prev => ({
      ...prev,
      [activeVideo.id]: [
        { id: `cmt_${Date.now()}`, author: username, text, time: 'Just now' },
        ...(prev[activeVideo.id] || [])
      ]
    }));
    setCommentDraft('');
    playBlockSnapSound();
  };

  const handleCopyShare = async () => {
    if (!activeVideo) return;
    const shareUrl = `https://www.youtube.com/watch?v=${activeVideo.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard restrictions in iframe
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1600);
  };

  const activeComments = activeVideo ? commentsByVideo[activeVideo.id] || [] : [];

  return (
    <div className="w-full min-h-full bg-[#f1f1f1] text-[#111] font-sans flex flex-col">
      {/* Top YouTube Header (Era-Adaptive: 2007 XP / 2012 Win 7 / 2015 Win 10) */}
      <div
        className={`px-3 sm:px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          isClassicXpEra
            ? 'bg-gradient-to-b from-[#ffffff] to-[#e6e6e6] border-[#cccccc]'
            : isWin7Era
            ? 'bg-white border-[#d8d8d8]'
            : 'bg-white border-[#e5e5e5] shadow-xs'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setSearchInput('');
            setActiveCategory('all');
            setVideos(CURATED_YOUTUBE_VIDEOS);
            setSearchSource('curated');
          }}
          className="flex items-center gap-1.5 text-left shrink-0"
        >
          <span className="font-black text-lg tracking-tight text-[#222]">You</span>
          <span className="px-1.5 py-0.5 rounded bg-[#e62117] text-white font-black text-base leading-none shadow-xs">
            Tube
          </span>
          <span className="text-[10px] text-zinc-500 font-semibold hidden sm:inline ml-1">
            {isClassicXpEra ? 'Broadcast Yourself™' : isWin7Era ? `${year}` : 'HD'}
          </span>
        </button>

        <form onSubmit={handleSubmitSearch} className="flex-1 max-w-lg flex items-center gap-1 min-w-[180px]">
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search YouTube or paste any YouTube URL / Video ID..."
            className="flex-1 px-2.5 py-1 bg-white border border-[#ccc] text-xs focus:outline-none focus:border-[#167ac6]"
          />
          <button
            type="submit"
            disabled={isSearching}
            className="px-3 py-1 bg-[#f8f8f8] hover:bg-[#e8e8e8] border border-[#ccc] text-xs font-bold text-[#333] flex items-center gap-1"
          >
            <Search size={13} />
            <span>{isSearching ? '...' : 'Search'}</span>
          </button>
        </form>

        <div className="flex items-center gap-1.5 text-[11px]">
          {searchSource === 'live' && (
            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
              Live YouTube
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-300 text-zinc-700 font-semibold truncate max-w-[110px]">
            {username}
          </span>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="bg-white border-b border-[#e2e2e2] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
        {[
          { id: 'all', label: 'Home', icon: <Tv size={12} /> },
          { id: 'classics', label: 'Internet Classics', icon: <Sparkles size={12} /> },
          { id: 'music', label: 'Music & Radio', icon: <Music size={12} /> },
          { id: 'gaming', label: 'Gaming & 3D', icon: <Gamepad2 size={12} /> },
          { id: 'tech', label: 'Retro & Tech', icon: <Monitor size={12} /> }
        ].map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id as typeof activeCategory)}
            className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 whitespace-nowrap transition ${
              activeCategory === cat.id
                ? 'bg-[#cc181e] text-white'
                : 'bg-[#f4f4f4] hover:bg-[#e6e6e6] text-[#333]'
            }`}
          >
            {cat.icon}
            <span>{cat.label}</span>
          </button>
        ))}

        <div className="ml-auto flex items-center gap-1.5 shrink-0">
          {['Roblox 2008', 'Minecraft', 'Nyan Cat', 'Lofi Music'].map(q => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setSearchInput(q);
                void runLiveSearch(q);
              }}
              className="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#167ac6] font-semibold whitespace-nowrap hidden md:inline-flex"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className={`p-3 grid gap-3 ${theaterMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-[1fr_290px]'}`}>
        {/* Left: Video Player + Info + Comments */}
        <div className="space-y-3 min-w-0">
          {activeVideo && (
            <div className="bg-white border border-[#dcdcdc] shadow-xs">
              {/* Embedded Live YouTube Player */}
              <div className={`w-full bg-black relative ${theaterMode ? 'aspect-[21/9]' : 'aspect-video'}`}>
                <iframe
                  key={`${activeVideo.id}-${refreshNonce}`}
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Video Title & Controls */}
              <div className="p-3 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h1 className="text-sm sm:text-base font-bold text-[#111] leading-snug">
                      {activeVideo.title}
                    </h1>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      {activeVideo.channel} · {activeVideo.views} · {activeVideo.published}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTheaterMode(!theaterMode)}
                    className="px-2 py-1 rounded bg-[#f4f4f4] hover:bg-[#e5e5e5] border border-[#ccc] text-[11px] font-semibold flex items-center gap-1"
                    title="Toggle Theater Mode"
                  >
                    {theaterMode ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                    <span>{theaterMode ? 'Normal' : 'Theater'}</span>
                  </button>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded bg-[#cc181e] text-white font-black text-xs flex items-center justify-center uppercase">
                      {activeVideo.channel.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-bold text-xs">{activeVideo.channel}</div>
                      <button
                        type="button"
                        onClick={() =>
                          setSubscribedChannels(prev => ({
                            ...prev,
                            [activeVideo.channel]: !prev[activeVideo.channel]
                          }))
                        }
                        className={`mt-0.5 px-2.5 py-0.5 rounded-xs text-[10px] font-bold transition ${
                          subscribedChannels[activeVideo.channel]
                            ? 'bg-zinc-200 text-zinc-700'
                            : 'bg-[#cc181e] hover:bg-[#a91217] text-white'
                        }`}
                      >
                        {subscribedChannels[activeVideo.channel] ? 'Subscribed ✓' : 'Subscribe'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setLikedIds(prev => ({
                          ...prev,
                          [activeVideo.id]: prev[activeVideo.id] === 'up' ? undefined : 'up'
                        }))
                      }
                      className={`px-2.5 py-1 rounded border text-[11px] font-bold flex items-center gap-1 ${
                        likedIds[activeVideo.id] === 'up'
                          ? 'bg-sky-50 border-[#167ac6] text-[#167ac6]'
                          : 'bg-[#f8f8f8] border-[#ccc] text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <ThumbsUp size={12} />
                      <span>Like</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLikedIds(prev => ({
                          ...prev,
                          [activeVideo.id]: prev[activeVideo.id] === 'down' ? undefined : 'down'
                        }))
                      }
                      className={`px-2.5 py-1 rounded border text-[11px] font-bold flex items-center gap-1 ${
                        likedIds[activeVideo.id] === 'down'
                          ? 'bg-red-50 border-red-400 text-red-700'
                          : 'bg-[#f8f8f8] border-[#ccc] text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <ThumbsDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyShare}
                      className="px-2.5 py-1 rounded border bg-[#f8f8f8] hover:bg-zinc-100 border-[#ccc] text-[11px] font-bold flex items-center gap-1 text-zinc-700"
                    >
                      {copiedShare ? <Check size={12} className="text-emerald-600" /> : <Share2 size={12} />}
                      <span>{copiedShare ? 'Copied' : 'Share'}</span>
                    </button>
                  </div>
                </div>

                {activeVideo.description && (
                  <p className="text-[11px] text-zinc-700 bg-[#fafafa] border border-zinc-200 p-2 rounded">
                    {activeVideo.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Comments Section */}
          {activeVideo && (
            <div className="bg-white border border-[#dcdcdc] p-3 space-y-2.5">
              <div className="font-bold text-xs text-zinc-800 flex items-center gap-1.5">
                <MessageSquare size={13} className="text-[#cc181e]" />
                <span>Comments ({activeComments.length})</span>
              </div>
              <form onSubmit={handlePostComment} className="flex gap-1.5">
                <input
                  type="text"
                  value={commentDraft}
                  onChange={e => setCommentDraft(e.target.value)}
                  placeholder={`Add a comment as ${username}...`}
                  className="flex-1 px-2.5 py-1 border border-[#ccc] text-xs focus:outline-none focus:border-[#167ac6]"
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-[#167ac6] hover:bg-[#1262a0] text-white text-xs font-bold"
                >
                  Post
                </button>
              </form>
              <div className="space-y-2">
                {activeComments.length === 0 ? (
                  <div className="text-[11px] text-zinc-400">No comments yet. Be the first to comment!</div>
                ) : (
                  activeComments.map(c => (
                    <div key={c.id} className="border-t border-zinc-100 pt-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#167ac6]">{c.author}</span>
                        <span className="text-zinc-400 text-[10px]">{c.time}</span>
                      </div>
                      <div className="text-zinc-800 mt-0.5">{c.text}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Up Next / Search Results Queue */}
        <div className="bg-white border border-[#dcdcdc] p-2.5 space-y-2">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-1.5">
            <span className="font-bold text-xs text-zinc-800 flex items-center gap-1">
              <Flame size={13} className="text-[#cc181e]" />
              <span>Up Next ({displayedVideos.length})</span>
            </span>
            <span className="text-[10px] text-zinc-500">Click to Watch</span>
          </div>

          <div className={`grid gap-2 ${theaterMode ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {displayedVideos.map(video => {
              const isPlaying = activeVideo?.id === video.id;
              return (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => selectVideo(video)}
                  className={`flex gap-2 p-1.5 rounded text-left border transition ${
                    isPlaying
                      ? 'bg-red-50 border-[#cc181e]'
                      : 'bg-white border-transparent hover:bg-zinc-50 hover:border-zinc-200'
                  }`}
                >
                  <div className="w-28 h-16 bg-zinc-900 rounded-xs overflow-hidden relative shrink-0">
                    <img
                      src={video.thumbnail || `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                      alt={video.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-white text-[9px] font-bold px-1 rounded-xs">
                      {video.duration}
                    </span>
                    {isPlaying && (
                      <span className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        <Play size={16} className="text-white fill-white" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[11px] text-[#111] line-clamp-2 leading-tight">
                      {video.title}
                    </div>
                    <div className="text-[10px] text-zinc-500 truncate mt-0.5">{video.channel}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{video.views}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
