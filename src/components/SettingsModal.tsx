import React, { useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Monitor,
  Gamepad2,
  RotateCcw,
  Maximize2,
  Minimize2,
  LogOut,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import type { RobloxYear } from '../types/roblox';
import {
  getClientVersionInfo,
  type CameraMode,
  type GameSettings,
  type GraphicsQuality
} from '../types/settings';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: RobloxYear;
  mapName: string;
  settings: GameSettings;
  onChangeSettings: (patch: Partial<GameSettings>) => void;
  onResetSettings: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onResetPlayer?: () => void;
  onExitGame?: () => void;
}

type SettingsTab = 'graphics' | 'audio' | 'controls';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  year,
  mapName,
  settings,
  onChangeSettings,
  onResetSettings,
  isFullscreen = false,
  onToggleFullscreen,
  onResetPlayer,
  onExitGame
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('graphics');

  if (!isOpen) return null;

  const is2004 = year === 2004;
  const isClassicXP = year >= 2005 && year <= 2010;
  const isCoreGui2011 = year >= 2011 && year <= 2013;
  const isDarkModern = year >= 2014;

  const shadowsSupported = year >= 2008;
  const bubbleChatSupported = year >= 2010;
  const shiftLockSupported = year >= 2011;
  const dynamicLightingSupported = year >= 2013;
  const versionInfo = getClientVersionInfo(year);

  const eraTitle = is2004
    ? 'DYNABLOCKS v0.2 — SETTINGS'
    : year === 2005
    ? 'DOLOX 2005 Settings'
    : isClassicXP
    ? `DOLOX Settings (${year})`
    : isCoreGui2011
    ? `DOLOX Game Settings (${year})`
    : `Settings — DOLOX ${year}`;

  const eraSubtitle = is2004
    ? 'Alpha physics, camera & audio config'
    : year <= 2007
    ? 'Classic client display & input options'
    : year <= 2010
    ? 'Classic CoreGui graphics, audio & camera'
    : year <= 2012
    ? 'Mid-era CoreGui & Bubble Chat controls'
    : year === 2013
    ? 'Dynamic Lighting, camera & audio controls'
    : year === 2014
    ? '2014 Topbar client preferences'
    : '2015 Esc Menu settings & controls';

  const renderSectionControls = (variant: 'alpha' | 'xp' | 'core' | 'dark') => {
    const labelClass =
      variant === 'alpha'
        ? 'text-emerald-300 font-bold text-[11px]'
        : variant === 'xp'
        ? 'text-zinc-900 font-bold text-[11px]'
        : 'text-zinc-100 font-bold text-xs';
    const subClass =
      variant === 'alpha'
        ? 'text-emerald-500/80 text-[10px]'
        : variant === 'xp'
        ? 'text-zinc-600 text-[10px]'
        : 'text-zinc-400 text-[10px]';
    const cardClass =
      variant === 'alpha'
        ? 'bg-[#12161d] border border-emerald-500/40 rounded p-2.5 space-y-2.5'
        : variant === 'xp'
        ? 'bg-white border border-[#888] p-2.5 space-y-2.5'
        : variant === 'core'
        ? 'bg-[#1a1f29] border border-[#3a4559] rounded p-3 space-y-3'
        : 'bg-[#191b1f] border border-white/10 rounded-md p-3 space-y-3';
    const selectClass =
      variant === 'alpha'
        ? 'bg-[#0b0e12] border border-emerald-500/60 text-emerald-200 rounded px-2 py-1 text-[11px]'
        : variant === 'xp'
        ? 'bg-white border border-[#666] text-zinc-900 px-2 py-1 text-[11px]'
        : 'bg-[#2a2f3a] border border-zinc-600 text-white rounded px-2 py-1 text-xs';
    const toggleRow = (
      label: string,
      desc: string,
      checked: boolean,
      onChange: (next: boolean) => void,
      disabled = false
    ) => (
      <label
        className={`flex items-center justify-between gap-3 ${
          disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        <div className="min-w-0">
          <div className={labelClass}>{label}</div>
          <div className={subClass}>{desc}</div>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && onChange(!checked)}
          className={`shrink-0 px-2.5 py-0.5 text-[10px] font-black rounded transition border ${
            checked
              ? variant === 'alpha'
                ? 'bg-emerald-600 border-emerald-300 text-black'
                : variant === 'xp'
                ? 'bg-[#0054e3] border-[#003a9e] text-white'
                : 'bg-[#00a2ff] border-sky-300 text-white'
              : variant === 'xp'
              ? 'bg-[#d4d0c8] border-[#666] text-zinc-800'
              : 'bg-zinc-700 border-zinc-600 text-zinc-300'
          }`}
        >
          {checked ? 'ON' : 'OFF'}
        </button>
      </label>
    );

    const showGraphics = variant === 'alpha' || variant === 'xp' || activeTab === 'graphics';
    const showAudio = variant === 'alpha' || variant === 'xp' || activeTab === 'audio';
    const showControls = variant === 'alpha' || variant === 'xp' || activeTab === 'controls';

    return (
      <div className="space-y-2.5">
        {showGraphics && (
          <div className={cardClass}>
            <div className={`flex items-center gap-1.5 pb-1 border-b ${
              variant === 'alpha'
                ? 'border-emerald-500/30 text-emerald-300 text-[11px] font-black'
                : variant === 'xp'
                ? 'border-zinc-200 text-[#004280] text-[11px] font-bold'
                : 'border-white/10 text-sky-300 text-[11px] font-bold uppercase tracking-wider'
            }`}>
              <Monitor size={13} />
              <span>Graphics &amp; Display</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className={labelClass}>Graphics Quality</div>
                <div className={subClass}>Controls pixel ratio &amp; shadow resolution</div>
              </div>
              <select
                value={settings.graphicsQuality}
                onChange={(e) =>
                  onChangeSettings({ graphicsQuality: e.target.value as GraphicsQuality })
                }
                className={selectClass}
              >
                <option value="auto">Auto</option>
                <option value="low">Low (Fast)</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {toggleRow(
              'Real-Time Shadows',
              shadowsSupported ? 'Soft directional brick & avatar shadows' : 'Unlocked in 2008+',
              shadowsSupported ? settings.shadowsEnabled : false,
              (next) => onChangeSettings({ shadowsEnabled: next }),
              !shadowsSupported
            )}

            {dynamicLightingSupported &&
              toggleRow(
                'Dynamic Lighting (2013+)',
                'Solar arc, warm sunlight & local PointLights',
                settings.dynamicLightingEnabled,
                (next) => onChangeSettings({ dynamicLightingEnabled: next })
              )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className={labelClass}>Render Distance</span>
                <span className={`font-mono text-[11px] ${variant === 'xp' ? 'text-zinc-900' : 'text-sky-300'}`}>
                  {settings.renderDistance} studs
                </span>
              </div>
              <input
                type="range"
                min={120}
                max={500}
                step={5}
                value={settings.renderDistance}
                onChange={(e) => onChangeSettings({ renderDistance: Number(e.target.value) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className={labelClass}>Field of View (FOV)</span>
                <span className={`font-mono text-[11px] ${variant === 'xp' ? 'text-zinc-900' : 'text-amber-300'}`}>
                  {settings.fieldOfView}°
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                step={1}
                value={settings.fieldOfView}
                onChange={(e) => onChangeSettings({ fieldOfView: Number(e.target.value) })}
                className="w-full accent-[#00a2ff] cursor-pointer"
              />
            </div>

            {toggleRow(
              'Show Player Nameplates',
              'Display overhead usernames in 3D multiplayer',
              settings.showNameplates,
              (next) => onChangeSettings({ showNameplates: next })
            )}

            {toggleRow(
              'Show FPS Counter',
              'Display live frame rate in the corner',
              settings.showFps,
              (next) => onChangeSettings({ showFps: next })
            )}

            {onToggleFullscreen && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className={labelClass}>Fullscreen Mode</span>
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold transition active:scale-95 ${
                    variant === 'alpha'
                      ? 'bg-emerald-900/80 hover:bg-emerald-800 border border-emerald-500/60 text-emerald-100'
                      : variant === 'xp'
                      ? 'bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] text-zinc-900'
                      : 'bg-zinc-700 hover:bg-zinc-600 text-white'
                  }`}
                >
                  {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                  <span>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {showAudio && (
          <div className={cardClass}>
            <div className={`flex items-center gap-1.5 pb-1 border-b ${
              variant === 'alpha'
                ? 'border-emerald-500/30 text-emerald-300 text-[11px] font-black'
                : variant === 'xp'
                ? 'border-zinc-200 text-[#004280] text-[11px] font-bold'
                : 'border-white/10 text-emerald-300 text-[11px] font-bold uppercase tracking-wider'
            }`}>
              {settings.muted || settings.volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span>Audio &amp; Chat</span>
            </div>

            {toggleRow(
              'Mute All Audio',
              'Silence OOF, weapons, jump & UI sounds',
              settings.muted,
              (next) => onChangeSettings({ muted: next })
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className={labelClass}>Master Volume</span>
                <span className={`font-mono text-[11px] ${variant === 'xp' ? 'text-zinc-900' : 'text-emerald-300'}`}>
                  {settings.muted ? 'MUTED' : `${settings.volume}%`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={settings.volume}
                onChange={(e) =>
                  onChangeSettings({
                    volume: Number(e.target.value),
                    muted: Number(e.target.value) === 0 ? true : false
                  })
                }
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>

            {toggleRow(
              'Show Chat Box',
              'Toggle the classic in-game chat window',
              settings.showChatBox,
              (next) => onChangeSettings({ showChatBox: next })
            )}

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1.5">
                <MessageSquare size={12} className={variant === 'xp' ? 'text-zinc-600' : 'text-sky-300'} />
                <div>
                  <div className={labelClass}>3D Bubble Chat</div>
                  <div className={subClass}>
                    {bubbleChatSupported ? 'Overhead speech bubbles (2010–2015)' : 'Unlocked in 2010+'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={!bubbleChatSupported}
                onClick={() =>
                  bubbleChatSupported && onChangeSettings({ showBubbles: !settings.showBubbles })
                }
                className={`shrink-0 px-2.5 py-0.5 text-[10px] font-black rounded transition border ${
                  !bubbleChatSupported
                    ? 'opacity-45 cursor-not-allowed bg-zinc-700 border-zinc-600 text-zinc-300'
                    : settings.showBubbles
                    ? variant === 'xp'
                      ? 'bg-[#0054e3] border-[#003a9e] text-white'
                      : 'bg-[#00a2ff] border-sky-300 text-white'
                    : variant === 'xp'
                    ? 'bg-[#d4d0c8] border-[#666] text-zinc-800'
                    : 'bg-zinc-700 border-zinc-600 text-zinc-300'
                }`}
              >
                {bubbleChatSupported && settings.showBubbles ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        )}

        {showControls && (
          <div className={cardClass}>
            <div className={`flex items-center gap-1.5 pb-1 border-b ${
              variant === 'alpha'
                ? 'border-emerald-500/30 text-emerald-300 text-[11px] font-black'
                : variant === 'xp'
                ? 'border-zinc-200 text-[#004280] text-[11px] font-bold'
                : 'border-white/10 text-amber-300 text-[11px] font-bold uppercase tracking-wider'
            }`}>
              <Gamepad2 size={13} />
              <span>Camera &amp; Controls</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className={labelClass}>Camera Mode</div>
                <div className={subClass}>Classic free orbit or follow behind avatar</div>
              </div>
              <select
                value={settings.cameraMode}
                onChange={(e) => onChangeSettings({ cameraMode: e.target.value as CameraMode })}
                className={selectClass}
              >
                <option value="classic">Classic</option>
                <option value="follow">Follow</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className={labelClass}>Camera Sensitivity</span>
                <span className={`font-mono text-[11px] ${variant === 'xp' ? 'text-zinc-900' : 'text-amber-300'}`}>
                  {settings.cameraSensitivity.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={2.0}
                step={0.1}
                value={settings.cameraSensitivity}
                onChange={(e) =>
                  onChangeSettings({ cameraSensitivity: Number(e.target.value) })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {toggleRow(
              'Shift-Lock Switch',
              shiftLockSupported
                ? 'Press Shift to toggle over-the-shoulder lock'
                : 'Unlocked in 2011+',
              shiftLockSupported ? settings.shiftLockEnabled : false,
              (next) => onChangeSettings({ shiftLockEnabled: next }),
              !shiftLockSupported
            )}

            {toggleRow(
              'Invert Camera Y-Axis',
              'Reverse vertical right-drag & touch look',
              settings.invertCameraY,
              (next) => onChangeSettings({ invertCameraY: next })
            )}

            {toggleRow(
              'On-Screen Touch Controls',
              'Show mobile joystick, jump & action buttons',
              settings.showTouchControls,
              (next) => onChangeSettings({ showTouchControls: next })
            )}

            <div className={`text-[10px] pt-1.5 border-t space-y-0.5 ${
              variant === 'alpha'
                ? 'border-emerald-500/20 text-emerald-400/80'
                : variant === 'xp'
                ? 'border-zinc-200 text-zinc-600'
                : 'border-white/10 text-zinc-400'
            }`}>
              <div>
                <span className="font-bold">Client Build:</span> {versionInfo.build} ({versionInfo.engine})
              </div>
              <div>
                <span className="font-bold">Era Features:</span> {versionInfo.features}
              </div>
              <div>
                Move: <span className="font-bold">WASD / Arrows</span> · Jump:{' '}
                <span className="font-bold">Space</span> · Camera:{' '}
                <span className="font-bold">Right-Drag</span> · Zoom:{' '}
                <span className="font-bold">Scroll</span> · Menu:{' '}
                <span className="font-bold">Esc</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================
  // ERA 1: 2004 DynaBlocks Alpha Terminal Settings
  // ============================================================
  if (is2004) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 pointer-events-auto p-3 font-mono">
        <div className="w-full max-w-md bg-[#1a1f28] border-2 border-emerald-500/80 rounded shadow-2xl text-emerald-200 overflow-hidden">
          <div className="px-3 py-2 bg-[#0f1318] border-b border-emerald-500/50 flex items-center justify-between">
            <div>
              <div className="text-xs font-black text-emerald-300 tracking-wider">{eraTitle}</div>
              <div className="text-[10px] text-emerald-500/80">{eraSubtitle}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded hover:bg-emerald-900/60 text-emerald-300"
            >
              <X size={15} />
            </button>
          </div>
          <div className="p-3 max-h-[68vh] overflow-y-auto">
            {renderSectionControls('alpha')}
          </div>
          <div className="px-3 py-2 bg-[#0f1318] border-t border-emerald-500/40 flex items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={onResetSettings}
              className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-200 font-bold flex items-center gap-1"
            >
              <RotateCcw size={11} />
              <span>Defaults</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-black"
            >
              CLOSE
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERA 2: 2005–2010 Classic XP / CoreGui Beveled Dialog
  // ============================================================
  if (isClassicXP) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 pointer-events-auto p-3">
        <div className="w-full max-w-md bg-[#d4d0c8] border-2 border-t-white border-l-white border-r-[#444] border-b-[#444] shadow-2xl text-zinc-900 text-xs overflow-hidden">
          <div className="bg-gradient-to-r from-[#0054e3] to-[#2785ff] text-white font-bold px-2.5 py-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <SlidersHorizontal size={14} />
              <span>{eraTitle}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-5 h-5 bg-[#d64428] hover:bg-[#eb5638] border border-white/60 rounded-xs flex items-center justify-center text-white"
            >
              <X size={12} />
            </button>
          </div>
          <div className="p-3 space-y-2.5 max-h-[70vh] overflow-y-auto">
            <div className="text-[10px] text-zinc-700 font-semibold flex items-center justify-between">
              <span>{eraSubtitle}</span>
              <span className="text-[#004280] font-bold truncate max-w-[140px]">{mapName}</span>
            </div>
            {renderSectionControls('xp')}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onResetSettings}
                className="px-3 py-1 font-bold bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] active:scale-95 flex items-center gap-1"
              >
                <RotateCcw size={11} />
                <span>Defaults</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-1 font-bold bg-[#d4d0c8] hover:bg-[#e6e2da] border-2 border-t-white border-l-white border-r-[#555] border-b-[#555] active:scale-95"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERA 3 & 4: 2011–2013 CoreGui & 2014–2015 Dark Topbar Settings
  // ============================================================
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 pointer-events-auto p-3">
      <div
        className={`w-full max-w-md rounded-md shadow-2xl text-white overflow-hidden border ${
          isDarkModern
            ? 'bg-[#232527]/95 border-white/15'
            : 'bg-[#1f2633]/95 border-[#465570]'
        }`}
      >
        <div
          className={`px-4 py-3 flex items-center justify-between border-b ${
            isCoreGui2011
              ? 'bg-[#123c6e] border-[#2b62a6]'
              : 'bg-[#191919] border-white/10'
          }`}
        >
          <div>
            <div className="font-black text-sm flex items-center gap-1.5">
              {year >= 2013 ? <Sparkles size={14} className="text-sky-300" /> : <SlidersHorizontal size={14} />}
              <span>{eraTitle}</span>
            </div>
            <div className="text-[11px] text-zinc-300/80">{eraSubtitle}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/15 text-zinc-200"
          >
            <X size={16} />
          </button>
        </div>

        {/* Era Tabs */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-black/25 text-xs font-bold">
          {([
            { id: 'graphics', label: 'Graphics', icon: Monitor },
            { id: 'audio', label: 'Audio', icon: Volume2 },
            { id: 'controls', label: 'Controls', icon: Gamepad2 }
          ] as const).map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 flex items-center justify-center gap-1.5 transition border-b-2 ${
                  active
                    ? 'border-[#00a2ff] text-white bg-white/10'
                    : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 max-h-[58vh] overflow-y-auto">
          {renderSectionControls(isCoreGui2011 ? 'core' : 'dark')}
        </div>

        <div className="px-4 py-2.5 bg-black/30 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onResetSettings}
              className="px-2.5 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-zinc-100 font-semibold flex items-center gap-1"
            >
              <RotateCcw size={12} />
              <span>Defaults</span>
            </button>
            {onResetPlayer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onResetPlayer();
                }}
                className="px-2.5 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-amber-300 font-semibold"
              >
                Reset
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {onExitGame && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExitGame();
                }}
                className="px-2.5 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1"
              >
                <LogOut size={12} />
                <span>Leave</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-[#00a2ff] hover:bg-[#19adff] text-white font-bold"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
