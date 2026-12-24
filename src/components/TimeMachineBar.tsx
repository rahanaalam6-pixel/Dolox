import React from 'react';
import { AccountSession, RobloxYear, ViewMode } from '../types/roblox';
import {
  HISTORICAL_YEARS,
  isWindowsXpSupportedYear,
  isWindows7SupportedYear,
  isWindows10SupportedYear
} from '../data/robloxHistory';
import { ChevronLeft, ChevronRight, History, Play, Globe, Smartphone, Wrench, Monitor, User, LogIn, Palette, Users } from 'lucide-react';

interface TimeMachineBarProps {
  currentYear: RobloxYear;
  onSelectYear: (year: RobloxYear) => void;
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  onOpenAvatar: () => void;
  onOpenHistory: () => void;
  onOpenMultiplayer?: () => void;
  onlineCount?: number;
  isMultiplayerConnected?: boolean;
  showTouchControls: boolean;
  onToggleTouchControls: () => void;
  currentUser?: AccountSession | null;
  onOpenAuth?: (tab?: 'login' | 'signup') => void;
}

export const TimeMachineBar: React.FC<TimeMachineBarProps> = ({
  currentYear,
  onSelectYear,
  viewMode,
  onToggleViewMode,
  onOpenAvatar,
  onOpenHistory,
  onOpenMultiplayer,
  onlineCount = 0,
  isMultiplayerConnected = false,
  showTouchControls,
  onToggleTouchControls,
  currentUser,
  onOpenAuth
}) => {
  const currentData = HISTORICAL_YEARS.find(y => y.year === currentYear) || HISTORICAL_YEARS[2];
  const currentIndex = HISTORICAL_YEARS.findIndex(y => y.year === currentYear);
  const supportsWinXp = isWindowsXpSupportedYear(currentYear);
  const supportsWin7 = isWindows7SupportedYear(currentYear);
  const supportsWin10 = isWindows10SupportedYear(currentYear);

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectYear(HISTORICAL_YEARS[currentIndex - 1].year);
    }
  };

  const handleNext = () => {
    if (currentIndex < HISTORICAL_YEARS.length - 1) {
      onSelectYear(HISTORICAL_YEARS[currentIndex + 1].year);
    }
  };

  return (
    <header className="w-full bg-[#1b1e24]/95 border-b border-[#313642] shadow-md z-40 text-white select-none">
      {/* Top Banner with Year Selector */}
      <div className="max-w-7xl mx-auto px-2 sm:px-3 py-1.5 sm:py-2 flex flex-col md:flex-row items-center justify-between gap-2">
        {/* Row 1: Logo & Year Info + Quick Mobile Controls Toggle */}
        <div className="w-full md:w-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className={`px-2 py-0.5 rounded font-black text-xs sm:text-sm tracking-wider uppercase ${
              currentYear === 2004 
                ? 'bg-emerald-600 text-black font-mono' 
                : currentYear <= 2005
                ? 'bg-red-600 text-white'
                : currentYear <= 2012
                ? 'bg-[#005fb8] text-white shadow-sm'
                : 'bg-[#e61c24] text-white'
            }`}>
              {currentData.logoText}
            </div>
            <span className="font-extrabold text-amber-400 text-base sm:text-lg tracking-tight">
              {currentYear}
            </span>
          </div>

          <div className="hidden lg:block text-xs border-l border-zinc-700 pl-3">
            <div className="font-semibold text-zinc-200">{currentData.title}</div>
            <div className="text-[11px] text-zinc-400">{currentData.subtitle}</div>
          </div>

          {/* Quick buttons on mobile */}
          <div className="flex md:hidden items-center gap-1">
            {onOpenMultiplayer && (
              <button
                onClick={onOpenMultiplayer}
                className={`px-2 py-1 text-xs font-bold rounded border flex items-center gap-1 ${
                  isMultiplayerConnected
                    ? 'bg-emerald-700 border-emerald-400 text-white'
                    : 'bg-blue-700/80 border-blue-500 text-white'
                }`}
                title="Play Multiplayer With Friends (2004-2015)"
              >
                <Users size={13} />
                <span>{isMultiplayerConnected ? `${onlineCount}` : 'Friends'}</span>
              </button>
            )}
            <button
              onClick={onToggleTouchControls}
              className={`p-1.5 rounded text-xs font-bold border transition ${
                showTouchControls
                  ? 'bg-amber-500 border-amber-400 text-black'
                  : 'bg-zinc-800 border-zinc-700 text-zinc-300'
              }`}
              title="Toggle Mobile Touch Joystick & Buttons"
            >
              <Smartphone size={15} />
            </button>
            <button
              onClick={onOpenAvatar}
              className="px-2 py-1 text-xs font-bold rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 flex items-center gap-1"
            >
              {currentYear <= 2006 && <Palette size={12} className="text-amber-400" />}
              <span className="hidden xs:inline">{currentYear <= 2006 ? 'Colours 2000' : 'Avatar'}</span>
            </button>
            {onOpenAuth && (
              <button
                onClick={() => onOpenAuth('login')}
                className={`px-2 py-1 text-xs font-bold rounded border flex items-center gap-1 ${
                  currentUser
                    ? 'bg-emerald-700/80 border-emerald-500 text-white'
                    : 'bg-[#0070d6] border-[#268be8] text-white'
                }`}
                title={currentUser ? `Account: ${currentUser.username}` : 'Log In or Sign Up'}
              >
                {currentUser ? <User size={13} /> : <LogIn size={13} />}
                <span className="max-w-[64px] truncate">
                  {currentUser ? currentUser.username : 'Log In'}
                </span>
              </button>
            )}
            <button
              onClick={onOpenHistory}
              className="p-1.5 rounded bg-zinc-800 text-amber-400 border border-zinc-700"
              title="Lore & History"
            >
              <History size={15} />
            </button>
          </div>
        </div>

        {/* Center: Year Timeline Buttons (2004 to 2015) - Smooth horizontal scroll on touch */}
        <div className="w-full md:w-auto flex items-center justify-between sm:justify-center gap-1 overflow-x-auto py-1 px-1 bg-[#121418] rounded-lg border border-[#2a2f3a] touch-pan-x">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition shrink-0"
            title="Previous Year"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {HISTORICAL_YEARS.map(y => {
              const isSelected = y.year === currentYear;
              return (
                <button
                  key={y.year}
                  onClick={() => onSelectYear(y.year)}
                  className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded transition-all duration-150 whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-amber-500 text-black shadow-md scale-105'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-800 active:scale-95'
                  }`}
                >
                  {y.year}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleNext}
            disabled={currentIndex === HISTORICAL_YEARS.length - 1}
            className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition shrink-0"
            title="Next Year"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Right: Mode Switcher & Extras (Hidden on mobile row, shown on md screens) */}
        <div className="hidden md:flex items-center gap-2">
          {/* View mode toggle: 3D Client vs Studio vs Classic roblox.com site */}
          <div className="flex items-center bg-[#121418] rounded p-0.5 border border-[#2a2f3a] text-xs font-medium">
            <button
              onClick={() => onToggleViewMode('client')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition whitespace-nowrap shrink-0 ${
                viewMode === 'client'
                  ? 'bg-[#0070d6] text-white font-bold shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Play size={13} />
              <span>3D Game</span>
            </button>
            <button
              onClick={() => onToggleViewMode('studio')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition whitespace-nowrap shrink-0 ${
                viewMode === 'studio'
                  ? 'bg-amber-500 text-black font-bold shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Wrench size={13} />
              <span>Studio</span>
            </button>
            {supportsWinXp && (
              <button
                onClick={() => onToggleViewMode('xp')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded transition whitespace-nowrap shrink-0 ${
                  viewMode === 'xp'
                    ? 'bg-[#245edb] text-white font-bold shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Launch 2004-2009 Windows XP Desktop"
              >
                <Monitor size={13} />
                <span>Win XP</span>
              </button>
            )}
            {supportsWin7 && (
              <button
                onClick={() => onToggleViewMode('win7')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded transition whitespace-nowrap shrink-0 ${
                  viewMode === 'win7'
                    ? 'bg-[#0284c7] text-white font-bold shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Launch 2010-2015 Windows 7 Ultimate Desktop"
              >
                <Monitor size={13} />
                <span>Win 7</span>
              </button>
            )}
            {supportsWin10 && (
              <button
                onClick={() => onToggleViewMode('win10')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded transition whitespace-nowrap shrink-0 ${
                  viewMode === 'win10'
                    ? 'bg-[#0078d7] text-white font-bold shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Launch 2015 Windows 10 Pro + Google Work Desktop"
              >
                <Monitor size={13} />
                <span>Win 10</span>
              </button>
            )}
            <button
              onClick={() => onToggleViewMode('website')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition whitespace-nowrap shrink-0 ${
                viewMode === 'website'
                  ? 'bg-[#0070d6] text-white font-bold shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Globe size={13} />
              <span>{currentYear} Web</span>
            </button>
          </div>

          {onOpenMultiplayer && (
            <button
              onClick={onOpenMultiplayer}
              className={`px-2.5 py-1 text-xs font-bold rounded border transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                isMultiplayerConnected
                  ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white shadow'
                  : 'bg-[#0070d6] hover:bg-[#005fb8] border-[#2f8ee6] text-white'
              }`}
              title="Host or Join Friends Multiplayer Server (2004-2015)"
            >
              <Users size={13} />
              <span>{isMultiplayerConnected ? `Online (${onlineCount})` : 'Friends'}</span>
            </button>
          )}

          {/* Toggle Mobile Touch Controls */}
          <button
            onClick={onToggleTouchControls}
            className={`p-1.5 rounded text-xs font-bold border transition flex items-center gap-1 ${
              showTouchControls
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
            }`}
            title="Toggle On-Screen Touch Joystick & Jump Controls"
          >
            <Smartphone size={15} />
            <span className="hidden xl:inline text-[11px]">Mobile Controls</span>
          </button>

          <button
            onClick={onOpenAvatar}
            className="px-2.5 py-1 text-xs font-bold rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition flex items-center gap-1"
          >
            {currentYear <= 2006 && <Palette size={13} className="text-amber-400" />}
            <span>{currentYear <= 2006 ? 'Colours 2000' : 'Avatar'}</span>
          </button>

          {onOpenAuth && (
            currentUser ? (
              <button
                onClick={() => onOpenAuth('login')}
                className="px-2.5 py-1 text-xs font-bold rounded bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/70 transition flex items-center gap-1.5"
                title="View Account Profile"
              >
                <User size={13} />
                <span className="max-w-[96px] truncate">{currentUser.username}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-2.5 py-1 text-xs font-bold rounded bg-[#0070d6] hover:bg-[#005fb8] text-white border border-[#2f8ee6] transition"
                >
                  Log In
                </button>
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="px-2.5 py-1 text-xs font-bold rounded bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/70 transition"
                >
                  Sign Up
                </button>
              </div>
            )
          )}

          <button
            onClick={onOpenHistory}
            className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-zinc-700 transition"
            title="Year History & Lore"
          >
            <History size={16} />
          </button>
        </div>

        {/* Mobile View Mode Switcher Row */}
        <div className="flex md:hidden w-full items-center justify-between pt-1 border-t border-zinc-800/80">
          <div className="flex items-center bg-[#121418] rounded p-0.5 border border-[#2a2f3a] text-xs font-medium w-full">
            <button
              onClick={() => onToggleViewMode('client')}
              className={`flex-1 flex items-center justify-center gap-1 py-1 rounded transition text-xs whitespace-nowrap ${
                viewMode === 'client'
                  ? 'bg-[#0070d6] text-white font-bold shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Play size={13} />
              <span>3D Game</span>
            </button>
            <button
              onClick={() => onToggleViewMode('studio')}
              className={`flex-1 flex items-center justify-center gap-1 py-1 rounded transition text-xs whitespace-nowrap ${
                viewMode === 'studio'
                  ? 'bg-amber-500 text-black font-bold shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Wrench size={13} />
              <span>Studio</span>
            </button>
            {supportsWinXp && (
              <button
                onClick={() => onToggleViewMode('xp')}
                className={`flex-1 flex items-center justify-center gap-1 py-1 rounded transition text-xs whitespace-nowrap ${
                  viewMode === 'xp'
                    ? 'bg-[#245edb] text-white font-bold shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Monitor size={13} />
                <span>Win XP</span>
              </button>
            )}
            {supportsWin7 && (
              <button
                onClick={() => onToggleViewMode('win7')}
                className={`flex-1 flex items-center justify-center gap-1 py-1 rounded transition text-xs whitespace-nowrap ${
                  viewMode === 'win7'
                    ? 'bg-[#0284c7] text-white font-bold shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Monitor size={13} />
                <span>Win 7</span>
              </button>
            )}
            {supportsWin10 && (
              <button
                onClick={() => onToggleViewMode('win10')}
                className={`flex-1 flex items-center justify-center gap-1 py-1 rounded transition text-xs whitespace-nowrap ${
                  viewMode === 'win10'
                    ? 'bg-[#0078d7] text-white font-bold shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Monitor size={13} />
                <span>Win 10</span>
              </button>
            )}
            <button
              onClick={() => onToggleViewMode('website')}
              className={`flex-1 flex items-center justify-center gap-1 py-1 rounded transition text-xs whitespace-nowrap ${
                viewMode === 'website'
                  ? 'bg-[#0070d6] text-white font-bold shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Globe size={13} />
              <span>{currentYear} Web</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
