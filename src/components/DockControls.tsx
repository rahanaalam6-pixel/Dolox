import React, { useState } from 'react';
import { ToolType, BrickSize, SurfaceType, AvatarColors, RobloxYear, PublishedGame } from '../types/roblox';
import {
  RETRO_PALETTE,
  MAP_PRESETS,
  CLASSIC_AVATARS,
  AVATAR_COLORS_2000,
  isGuestSupportedYear,
  isGearSupportedYear,
  isDefaultPlayerGearYear,
  isGearTool,
  GUEST_AVATAR_IDS
} from '../data/robloxHistory';
import { 
  Sword, 
  Flame, 
  CircleDot, 
  Bomb, 
  Hammer, 
  Paintbrush, 
  Trash2, 
  MousePointer, 
  ChevronDown, 
  ChevronUp, 
  Map, 
  Layers, 
  Palette, 
  Save, 
  FolderOpen,
  User,
  SlidersHorizontal
} from 'lucide-react';

interface DockControlsProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  selectedSize: BrickSize;
  onChangeSize: (size: BrickSize) => void;
  selectedColor: string;
  onChangeColor: (color: string) => void;
  selectedSurface: SurfaceType;
  onChangeSurface: (surface: SurfaceType) => void;
  isAnchored: boolean;
  onToggleAnchored: () => void;
  currentMapId: string;
  onSelectMap: (mapId: string) => void;
  publishedGames?: PublishedGame[];
  onSaveBuild: () => void;
  onLoadBuild: () => void;
  onSpawnObby: () => void;
  avatarColors: AvatarColors;
  onChangeAvatar: (colors: AvatarColors, label?: string) => void;
  onOpenWardrobe: () => void;
  contained?: boolean;
  year?: RobloxYear;
  unlockedGears?: ToolType[];
  onOpenGearToolbox?: () => void;
}

export const DockControls: React.FC<DockControlsProps> = ({
  activeTool,
  onSelectTool,
  selectedSize,
  onChangeSize,
  selectedColor,
  onChangeColor,
  selectedSurface,
  onChangeSurface,
  isAnchored,
  onToggleAnchored,
  currentMapId,
  onSelectMap,
  publishedGames = [],
  onSaveBuild,
  onLoadBuild,
  onSpawnObby,
  avatarColors,
  onChangeAvatar,
  onOpenWardrobe,
  contained = false,
  year = 2007,
  unlockedGears = [],
  onOpenGearToolbox
}) => {
  const isPreCatalogEra = year <= 2006;
  const supportsGuest = isGuestSupportedYear(year);
  const supportsGear = isGearSupportedYear(year);
  const hasDefaultGear = isDefaultPlayerGearYear(year);
  const [colorPart, setColorPart] = useState<'skin' | 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg'>('torso');
  // On mobile screens, collapse dock by default to give full screen to joystick and jump controls
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  });
  const [activeTab, setActiveTab] = useState<'tools' | 'build' | 'maps' | 'avatar' | 'save'>('tools');

  const tools: { id: ToolType; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'sword', label: 'Sword', icon: <Sword size={16} />, desc: 'Slash & Lunge' },
    { id: 'rocket', label: 'Rocket', icon: <Flame size={16} />, desc: 'Explosive blast' },
    { id: 'superball', label: 'Ball', icon: <CircleDot size={16} />, desc: 'Bouncing physics' },
    { id: 'timebomb', label: 'Bomb', icon: <Bomb size={16} />, desc: '3s blast' },
    { id: 'trowel', label: 'Trowel', icon: <Hammer size={16} />, desc: 'Build bricks' },
    { id: 'paint', label: 'Paint', icon: <Paintbrush size={16} />, desc: 'Color / surface' },
    { id: 'delete', label: 'Delete', icon: <Trash2 size={16} />, desc: 'Destroy' },
    { id: 'cursor', label: 'Select', icon: <MousePointer size={16} />, desc: 'Inspect' }
  ];
  const visibleTools = tools.filter(t => {
    if (!isGearTool(t.id)) return true;
    if (!supportsGear) return false;
    return hasDefaultGear || unlockedGears.includes(t.id);
  });

  const brickSizes: BrickSize[] = ['1x1x1', '2x2x1', '2x4x1', '4x4x1', '4x2x2', '8x8x1'];
  const surfaceTypes: { id: SurfaceType; name: string }[] = [
    { id: 'studs', name: 'Studs' },
    { id: 'inlets', name: 'Inlets' },
    { id: 'universal', name: 'Universal' },
    { id: 'smooth', name: 'Smooth' },
    { id: 'neon', name: 'Neon' }
  ];

  return (
    <div 
      className={`${contained ? 'absolute bottom-1' : 'fixed bottom-1 sm:bottom-3'} left-1/2 -translate-x-1/2 z-30 transition-transform duration-300 pointer-events-auto`}
      style={{
        maxWidth: contained ? 'min(900px, 96%)' : 'min(940px, 96vw)',
        width: '100%',
        transform: `translateX(-50%) translateY(${isCollapsed ? 'calc(100% - 32px)' : '0'})`
      }}
    >
      {/* Toggle Button attached to top edge of bottom dock */}
      <div className="flex justify-center -mb-px">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="bg-[#1f242d] hover:bg-[#282e3a] text-zinc-300 hover:text-white px-3 sm:px-4 py-1 rounded-t-lg border-t border-x border-[#333b49] text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition"
        >
          {isCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span>{isCollapsed ? 'Build & Weapon Tools ▾' : 'Hide Tools ▴'}</span>
        </button>
      </div>

      {/* Main Dock Container - Solid surface */}
      <div className="bg-[#1b1f27] border border-[#333b49] rounded-b-xl rounded-t-sm shadow-2xl p-2 sm:p-3 text-zinc-200">
        {/* Navigation Tabs - Horizontal Scroll on Mobile */}
        <div className="flex items-center justify-between border-b border-[#2d3440] pb-2 mb-2 gap-2 overflow-x-auto touch-pan-x no-scrollbar">
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setActiveTab('tools')}
              className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                activeTab === 'tools'
                  ? 'bg-[#0070d6] text-white shadow'
                  : 'bg-[#15181f] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sword size={13} />
              <span>{supportsGear ? 'Weapons & Tools' : 'Build Tools'}</span>
            </button>

            <button
              onClick={() => setActiveTab('build')}
              className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                activeTab === 'build'
                  ? 'bg-[#0070d6] text-white shadow'
                  : 'bg-[#15181f] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Palette size={13} />
              <span>Brick Styles</span>
            </button>

            <button
              onClick={() => setActiveTab('maps')}
              className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                activeTab === 'maps'
                  ? 'bg-[#0070d6] text-white shadow'
                  : 'bg-[#15181f] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Map size={13} />
              <span>Maps</span>
            </button>

            <button
              onClick={() => setActiveTab('avatar')}
              className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                activeTab === 'avatar'
                  ? 'bg-[#0070d6] text-white shadow'
                  : 'bg-[#15181f] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {isPreCatalogEra ? <Palette size={13} /> : <User size={13} />}
              <span>{isPreCatalogEra ? 'Colours 2000' : 'Avatar'}</span>
            </button>

            <button
              onClick={() => setActiveTab('save')}
              className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                activeTab === 'save'
                  ? 'bg-[#0070d6] text-white shadow'
                  : 'bg-[#15181f] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Save size={13} />
              <span>Save & Obby</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[11px] text-zinc-400 shrink-0">
            <span>Tap to action</span>
            <span>•</span>
            <span>Drag screen to orbit</span>
          </div>
        </div>

        {/* Tab 1: Weapons & Tools (2006+) or Build Tools only (2004-2005) */}
        {activeTab === 'tools' && (
          <div className="space-y-1.5">
            {!supportsGear && (
              <div className="text-[10px] text-zinc-400 px-0.5">
                No combat gear in 2004–2005 (Sword, Rocket, Superball &amp; Bomb unlock in 2006).
              </div>
            )}
            {supportsGear && !hasDefaultGear && (
              <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400 px-0.5">
                <span>
                  {unlockedGears.length === 0
                    ? '2007–2015 default gear removed — pick gear from the Gear Toolbox.'
                    : 'Equipped from Gear Toolbox.'}
                </span>
                {onOpenGearToolbox && (
                  <button
                    type="button"
                    onClick={onOpenGearToolbox}
                    className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 font-bold shrink-0"
                  >
                    Open Gear Toolbox
                  </button>
                )}
              </div>
            )}
            <div className={`grid gap-1.5 sm:gap-2 ${visibleTools.length >= 7 ? 'grid-cols-4 sm:grid-cols-8' : 'grid-cols-4 sm:grid-cols-6'}`}>
              {visibleTools.map(tool => {
                const isEquipped = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    onClick={() => onSelectTool(tool.id)}
                    className={`flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-lg border text-xs font-medium transition-all active:scale-95 ${
                      isEquipped
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold scale-[1.02] shadow-md'
                        : 'bg-[#14171e] border-[#29303c] text-zinc-300 hover:bg-[#202530] hover:border-zinc-500'
                    }`}
                  >
                    <div className={`p-1.5 rounded-full mb-0.5 sm:mb-1 ${isEquipped ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                      {tool.icon}
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-center truncate w-full">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Brick Customizer */}
        {activeTab === 'build' && (
          <div className="space-y-2 text-xs">
            {/* Row 1: Brick Sizes & Anchored Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1 overflow-x-auto">
                <span className="text-zinc-400 font-semibold mr-0.5 shrink-0">Size:</span>
                {brickSizes.map(sz => (
                  <button
                    key={sz}
                    onClick={() => onChangeSize(sz)}
                    className={`px-2 py-1 rounded text-xs font-mono font-bold border transition shrink-0 ${
                      selectedSize === sz
                        ? 'bg-amber-500 border-amber-400 text-black shadow'
                        : 'bg-[#15181f] border-[#2d3440] text-zinc-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {/* Anchored physics switch */}
              <button
                onClick={onToggleAnchored}
                className={`px-2.5 py-1 rounded text-xs font-bold border flex items-center gap-1.5 transition shrink-0 ${
                  isAnchored
                    ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300'
                    : 'bg-red-600/30 border-red-500 text-red-300'
                }`}
              >
                <Layers size={13} />
                <span>{isAnchored ? 'Anchored' : 'Unanchored (Physics)'}</span>
              </button>
            </div>

            {/* Row 2: Colors Palette */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 touch-pan-x">
              <span className="text-zinc-400 font-semibold mr-0.5 shrink-0">Palette:</span>
              {RETRO_PALETTE.map(c => (
                <button
                  key={c.name}
                  onClick={() => onChangeColor(c.hex)}
                  className={`w-7 h-7 sm:w-6 sm:h-6 rounded-md border-2 shrink-0 transition-transform ${
                    selectedColor === c.hex ? 'border-white scale-110 shadow-md ring-2 ring-white/40' : 'border-black/50 active:scale-95'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>

            {/* Row 3: Surface Finish */}
            <div className="flex items-center gap-1 overflow-x-auto">
              <span className="text-zinc-400 font-semibold mr-0.5 shrink-0">Surface:</span>
              {surfaceTypes.map(st => (
                <button
                  key={st.id}
                  onClick={() => onChangeSurface(st.id)}
                  className={`px-2 py-1 rounded text-xs font-semibold border transition shrink-0 ${
                    selectedSurface === st.id
                      ? 'bg-blue-600 border-blue-400 text-white shadow'
                      : 'bg-[#15181f] border-[#2d3440] text-zinc-300'
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Maps */}
        {activeTab === 'maps' && (
          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
              {MAP_PRESETS.map(mp => {
                const isSelected = currentMapId === mp.id;
                return (
                  <button
                    key={mp.id}
                    onClick={() => onSelectMap(mp.id)}
                    className={`p-2 rounded-lg border text-left transition active:scale-95 ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-white font-bold shadow'
                        : 'bg-[#14171e] border-[#282f3b] text-zinc-300 hover:bg-[#202530]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-300 truncate">{mp.name}</span>
                      <span className="text-[10px] bg-zinc-800 px-1 py-0.5 rounded text-zinc-400 shrink-0 ml-1">{mp.year}</span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-zinc-400 mt-0.5 line-clamp-1">{mp.description}</p>
                  </button>
                );
              })}
            </div>

            {publishedGames.length > 0 && (
              <div className="pt-1 border-t border-zinc-700/60">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
                  Player-Published Games ({publishedGames.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
                  {publishedGames.map(pg => {
                    const isSelected = currentMapId === pg.id;
                    return (
                      <button
                        key={pg.id}
                        onClick={() => onSelectMap(pg.id)}
                        className={`p-2 rounded-lg border text-left transition active:scale-95 ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold shadow'
                            : 'bg-[#14171e] border-[#282f3b] text-zinc-300 hover:bg-[#202530]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-300 truncate">{pg.title}</span>
                          <span className="text-[10px] text-zinc-400 shrink-0 ml-1">{pg.year}</span>
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                          by {pg.creator} · {pg.bricks.length} parts
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Avatar Colours 2000 (2004-2006) or Instant Avatar Changer (2007+) */}
        {activeTab === 'avatar' && (
          isPreCatalogEra ? (
            <div className="space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-amber-300 font-bold">Avatar Colours 2000 ({year}):</span>
                  <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px] font-semibold text-zinc-300">
                    {year <= 2005 ? 'Ball Head (No Face)' : 'Peabrain Head'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'skin', label: 'All Skin' },
                      { id: 'head', label: 'Head' },
                      { id: 'torso', label: 'Torso' },
                      { id: 'leftArm', label: 'L Arm' },
                      { id: 'rightArm', label: 'R Arm' },
                      { id: 'leftLeg', label: 'L Leg' },
                      { id: 'rightLeg', label: 'R Leg' }
                    ] as const
                  ).map(part => (
                    <button
                      key={part.id}
                      onClick={() => setColorPart(part.id)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                        colorPart === part.id
                          ? 'bg-[#0070d6] border-blue-400 text-white'
                          : 'bg-[#14171e] border-[#29303c] text-zinc-300'
                      }`}
                    >
                      {part.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-1">
                  {AVATAR_COLORS_2000.map(c => (
                    <button
                      key={c.name}
                      onClick={() => {
                        if (colorPart === 'skin') {
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              head: c.hex,
                              leftArm: c.hex,
                              rightArm: c.hex
                            },
                            `Skin: ${c.name}`
                          );
                        } else {
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              [colorPart]: c.hex
                            },
                            `${colorPart}: ${c.name}`
                          );
                        }
                      }}
                      className="w-7 h-7 rounded-md border-2 border-black/50 hover:border-white shrink-0 transition-transform active:scale-95"
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => onChangeAvatar({ ...avatarColors, torsoType: 'classic' }, 'Classic Torso')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border ${
                      (avatarColors.torsoType || 'classic') === 'classic'
                        ? 'bg-amber-500 border-amber-400 text-black'
                        : 'bg-[#14171e] border-[#29303c] text-zinc-300'
                    }`}
                  >
                    Classic Torso
                  </button>
                  <button
                    onClick={() => onChangeAvatar({ ...avatarColors, torsoType: 'girl' }, 'Girl Torso')}
                    className={`px-2 py-1 rounded text-[11px] font-bold border ${
                      avatarColors.torsoType === 'girl'
                        ? 'bg-pink-600 border-pink-400 text-white'
                        : 'bg-[#14171e] border-[#29303c] text-zinc-300'
                    }`}
                  >
                    Girl Torso
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-zinc-400 font-semibold">Torso:</span>
                  <button
                    onClick={() => onChangeAvatar({ ...avatarColors, torsoType: 'classic' }, 'Classic Torso')}
                    className={`px-2 py-1 rounded font-bold text-[11px] border transition ${
                      (avatarColors.torsoType || 'classic') === 'classic'
                        ? 'bg-amber-500 border-amber-400 text-black'
                        : 'bg-zinc-800 border-zinc-600 text-zinc-300'
                    }`}
                  >
                    Classic
                  </button>
                  <button
                    onClick={() => onChangeAvatar({ ...avatarColors, torsoType: 'girl' }, 'Girl Torso')}
                    className={`px-2 py-1 rounded font-bold text-[11px] border transition ${
                      avatarColors.torsoType === 'girl'
                        ? 'bg-pink-600 border-pink-400 text-white'
                        : 'bg-zinc-800 border-zinc-600 text-zinc-300'
                    }`}
                  >
                    Girl Torso
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {supportsGuest && (
                    <>
                      <button
                        onClick={() =>
                          onChangeAvatar(
                            { ...avatarColors, equippedHatId: 'guest_cap' },
                            'Classic Guest Cap'
                          )
                        }
                        className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 shadow active:scale-95 transition ${
                          avatarColors.equippedHatId === 'guest_cap'
                            ? 'bg-red-600 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600'
                        }`}
                      >
                        <span>Guest Cap</span>
                      </button>
                      <button
                        onClick={() =>
                          onChangeAvatar(
                            { ...avatarColors, equippedHatId: 'girl_guest_cap' },
                            'Girl Guest Cap'
                          )
                        }
                        className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 shadow active:scale-95 transition ${
                          avatarColors.equippedHatId === 'girl_guest_cap'
                            ? 'bg-pink-600 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600'
                        }`}
                      >
                        <span>Girl Guest Cap</span>
                      </button>
                      <button
                        onClick={() =>
                          onChangeAvatar(
                            { ...avatarColors, equippedHatId: 'girl_guest_hair' },
                            'Girl Guest Hair'
                          )
                        }
                        className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 shadow active:scale-95 transition ${
                          avatarColors.equippedHatId === 'girl_guest_hair'
                            ? 'bg-pink-500 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600'
                        }`}
                      >
                        <span>Girl Guest Hair</span>
                      </button>
                      <button
                        onClick={() =>
                          onChangeAvatar(
                            {
                              ...avatarColors,
                              shirtId: 'girl_guest_shirt',
                              tshirtId: 'girl_guest_tee',
                              torsoType: 'girl'
                            },
                            'Girl Guest Shirt'
                          )
                        }
                        className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 shadow active:scale-95 transition ${
                          avatarColors.shirtId === 'girl_guest_shirt'
                            ? 'bg-pink-700 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600'
                        }`}
                      >
                        <span>Girl Guest Shirt</span>
                      </button>
                      <button
                        onClick={() =>
                          onChangeAvatar(
                            { ...avatarColors, equippedHatId: 'guest_wife_cap' },
                            'Guest Wife Pink Cap'
                          )
                        }
                        className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 shadow active:scale-95 transition ${
                          avatarColors.equippedHatId === 'guest_wife_cap'
                            ? 'bg-fuchsia-600 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600'
                        }`}
                      >
                        <span>Guest Wife Cap</span>
                      </button>
                      <button
                        onClick={() =>
                          onChangeAvatar(
                            { ...avatarColors, equippedHatId: 'guest_wife_hair' },
                            'Guest Wife Hair'
                          )
                        }
                        className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 shadow active:scale-95 transition ${
                          avatarColors.equippedHatId === 'guest_wife_hair'
                            ? 'bg-fuchsia-500 text-white'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600'
                        }`}
                      >
                        <span>Guest Wife Hair</span>
                      </button>
                    </>
                  )}
                  <button
                    onClick={onOpenWardrobe}
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 shadow active:scale-95"
                  >
                    <SlidersHorizontal size={12} />
                    <span>Full Wardrobe</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
                {CLASSIC_AVATARS.filter(p => supportsGuest || !GUEST_AVATAR_IDS.has(p.id)).map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => onChangeAvatar({ ...preset.colors }, preset.name)}
                    className="p-1.5 rounded-lg border bg-[#14171e] border-[#29303c] hover:border-amber-400 hover:bg-[#202530] text-left transition flex items-center gap-2 active:scale-95"
                  >
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className="w-3 h-3 rounded-full border border-black/40"
                        style={{ backgroundColor: preset.colors.head }}
                      />
                      <div
                        className="w-4 h-3 rounded-xs border border-black/40 mt-0.5"
                        style={{ backgroundColor: preset.colors.torso }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[11px] text-zinc-100 truncate">{preset.name}</div>
                      <div className="text-[10px] text-zinc-400 truncate">{preset.era}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )
        )}

        {/* Tab 5: Save & Templates */}
        {activeTab === 'save' && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={onSaveBuild}
                className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 shadow active:scale-95"
              >
                <Save size={13} />
                <span>Save World</span>
              </button>

              <button
                onClick={onLoadBuild}
                className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 shadow active:scale-95"
              >
                <FolderOpen size={13} />
                <span>Load World</span>
              </button>
            </div>

            <button
              onClick={onSpawnObby}
              className="px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white font-bold flex items-center gap-1.5 shadow active:scale-95"
            >
              <span>▶ Play 100-Stage Obby</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
