import React, { useState } from 'react';
import {
  RobloxYear,
  ToolType,
  BrickSize,
  SurfaceType,
  BrickInstance,
  TouchActionType,
  PublishedGame,
  PublishedToolboxModel,
  ToolboxModelCategory,
  GameGenre,
  DynamicLightingSettings
} from '../types/roblox';
import {
  MAP_PRESETS,
  RETRO_PALETTE,
  isGamePictureUploadSupportedYear,
  isDynamicLightingSupportedYear,
  DEFAULT_DYNAMIC_LIGHTING
} from '../data/robloxHistory';
import { processUploadedImageFile } from '../utils/customAssetsStorage';
import { exportToolboxModelToPcFile } from '../utils/toolboxModelFiles';
import {
  PublishToolboxModelModal,
  PublishToolboxModelSource
} from './PublishToolboxModelModal';
import { AppDownloadsModal } from './AppDownloadsModal';
import {
  queryToolboxAssets,
  ToolboxAssetItem,
  ToolboxCategory,
  ToolboxEraFilter
} from '../data/studioToolbox';
import {
  Play,
  Square,
  FastForward,
  MousePointer,
  Move,
  Hammer,
  Paintbrush,
  Trash2,
  Copy,
  Lock,
  Unlock,
  PlusSquare,
  FolderTree,
  Sliders,
  Terminal,
  Sun,
  Crosshair,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Save,
  FolderOpen,
  Boxes,
  X,
  Scaling,
  Maximize2,
  Minimize2,
  Search,
  UploadCloud,
  FilePlus2,
  Users,
  Globe,
  CheckCircle2,
  Flame,
  Flag,
  Coins,
  Zap,
  Camera,
  ImagePlus,
  Share2,
  FileUp,
  Download,
  RotateCw
} from 'lucide-react';

export type StudioSimState = 'edit' | 'run' | 'play';

interface RobloxStudioViewProps {
  year: RobloxYear;
  currentMapId: string;
  onSelectMap: (mapId: string) => void;
  publishedGames?: PublishedGame[];
  editingPublishedGame?: PublishedGame | null;
  publishedToolboxModels?: PublishedToolboxModel[];
  onPublishToolboxModel?: (input: {
    name: string;
    description: string;
    category: ToolboxModelCategory;
    previewColor: string;
    thumbnailDataUrl?: string;
    parts: Omit<BrickInstance, 'id'>[];
  }) => Promise<PublishedToolboxModel | null>;
  onDeleteToolboxModel?: (modelId: string) => void;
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
  bricks: BrickInstance[];
  selectedBrick: BrickInstance | null;
  simState: StudioSimState;
  onSetSimState: (next: StudioSimState) => void;
  onSelectBrickById: (id: string | null) => void;
  onFocusBrick: (id: string) => void;
  onInsertBrick: (partial: Partial<BrickInstance>) => void;
  onInsertModel: (modelId: 'tree' | 'stairs' | 'arch') => void;
  onInsertToolboxAsset?: (asset: ToolboxAssetItem) => void;
  onUpdateBrick: (id: string, patch: Partial<BrickInstance>) => void;
  onDuplicateBrick: (id: string) => void;
  onDeleteBrick: (id: string) => void;
  onNudgeBrick: (dx: number, dy: number, dz: number) => void;
  onRotateBrick?: (dxDeg: number, dyDeg: number, dzDeg: number) => void;
  lighting: { skyColor: string; fogColor: string; skyPresetId?: string };
  onUpdateLighting: (skyColor: string, fogColor: string) => void;
  dynamicLighting?: DynamicLightingSettings;
  onUpdateDynamicLighting?: (patch: Partial<DynamicLightingSettings>) => void;
  baseplateColor: string;
  onUpdateBaseplateColor: (color: string) => void;
  onNewPlace: (template: 'blank' | 'obby' | 'arena') => void;
  onPublishGame: (input: {
    existingId?: string;
    title: string;
    description: string;
    genre: GameGenre;
    baseplateColor: string;
    thumbnailDataUrl?: string | null;
  }) => Promise<PublishedGame | null>;
  onCaptureViewportThumbnail?: () => string | undefined;
  onCopyGameLink?: (gameId: string) => void;
  onPlayPublishedGame?: (gameId: string) => void;
  onHostPublishedGame?: (gameId: string) => void;
  onViewGamesWebsite?: () => void;
  onViewCatalogModels?: () => void;
  outputLogs: string[];
  onRunCommand: (cmd: string) => void;
  onClearLogs: () => void;
  onSaveBuild: () => void;
  onLoadBuild: () => void;
  children: React.ReactNode;
}

type MobileDrawerTab = 'none' | 'toolbox' | 'explorer' | 'properties' | 'output';
type RibbonTab = 'home' | 'model' | 'test' | 'view';

const GAME_GENRES: GameGenre[] = [
  'Obby',
  'Brickbattle',
  'Town & City',
  'Sandbox',
  'Adventure',
  'Physics Lab'
];

export const RobloxStudioView: React.FC<RobloxStudioViewProps> = ({
  year,
  currentMapId,
  onSelectMap,
  publishedGames = [],
  editingPublishedGame = null,
  publishedToolboxModels = [],
  onPublishToolboxModel,
  onDeleteToolboxModel,
  activeTool,
  onSelectTool,
  selectedColor,
  onChangeColor,
  selectedSurface,
  onChangeSurface,
  isAnchored,
  onToggleAnchored,
  bricks,
  selectedBrick,
  simState,
  onSetSimState,
  onSelectBrickById,
  onFocusBrick,
  onInsertBrick,
  onInsertModel,
  onInsertToolboxAsset,
  onUpdateBrick,
  onDuplicateBrick,
  onDeleteBrick,
  onNudgeBrick,
  onRotateBrick,
  lighting,
  onUpdateLighting,
  dynamicLighting = DEFAULT_DYNAMIC_LIGHTING,
  onUpdateDynamicLighting,
  baseplateColor,
  onUpdateBaseplateColor,
  onNewPlace,
  onPublishGame,
  onCaptureViewportThumbnail,
  onCopyGameLink,
  onPlayPublishedGame,
  onHostPublishedGame,
  onViewGamesWebsite,
  onViewCatalogModels,
  outputLogs,
  onRunCommand,
  onClearLogs,
  onSaveBuild,
  onLoadBuild,
  children
}) => {
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>('home');
  const [showToolbox, setShowToolbox] = useState(true);
  const [showExplorer, setShowExplorer] = useState(true);
  const [showOutput, setShowOutput] = useState(true);
  const [workspaceExpanded, setWorkspaceExpanded] = useState(true);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [inspectorTarget, setInspectorTarget] = useState<'part' | 'lighting'>('part');
  const [commandInput, setCommandInput] = useState('');
  const [mobileDrawer, setMobileDrawer] = useState<MobileDrawerTab>('none');
  const [mobileDrawerSize, setMobileDrawerSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [wideSidebars, setWideSidebars] = useState(false);

  // New Place menu + Publish to DOLOX Modal State
  const [showNewPlaceMenu, setShowNewPlaceMenu] = useState(false);
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isStudioDownloadOpen, setIsStudioDownloadOpen] = useState(false);
  const [pubTitle, setPubTitle] = useState('');
  const [pubDesc, setPubDesc] = useState('');
  const [pubGenre, setPubGenre] = useState<GameGenre>('Sandbox');
  const [pubBaseplate, setPubBaseplate] = useState(baseplateColor);
  const [pubThumbnail, setPubThumbnail] = useState<string | undefined>(undefined);
  const [pubMode, setPubMode] = useState<'update' | 'new'>('new');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedResult, setPublishedResult] = useState<PublishedGame | null>(null);

  // 2004-2015 Toolbox State & Publish Model Modal State
  const [toolboxSearch, setToolboxSearch] = useState('');
  const [toolboxEra, setToolboxEra] = useState<ToolboxEraFilter>('all');
  const [toolboxCategory, setToolboxCategory] = useState<ToolboxCategory>('all');
  const [toolboxPage, setToolboxPage] = useState(0);

  const [isPublishModelOpen, setIsPublishModelOpen] = useState(false);
  const [publishModelInitialSource, setPublishModelInitialSource] =
    useState<PublishToolboxModelSource>('selected');
  const [rotateStepDeg, setRotateStepDeg] = useState<15 | 45 | 90>(45);
  const [activeScriptAsset, setActiveScriptAsset] = useState<ToolboxAssetItem | null>(null);
  const [scriptCodeDraft, setScriptCodeDraft] = useState('');
  const [scriptCopied, setScriptCopied] = useState(false);

  const supportsPictureUpload = isGamePictureUploadSupportedYear(year);

  const openPublishModelModal = (sourceOverride?: PublishToolboxModelSource) => {
    setPublishModelInitialSource(
      sourceOverride || (selectedBrick ? 'selected' : 'workspace')
    );
    setIsPublishModelOpen(true);
  };

  const openPublishModal = () => {
    setPublishedResult(null);
    if (editingPublishedGame) {
      setPubMode('update');
      setPubTitle(editingPublishedGame.title);
      setPubDesc(editingPublishedGame.description);
      setPubGenre(editingPublishedGame.genre);
      setPubBaseplate(baseplateColor || editingPublishedGame.baseplateColor);
      setPubThumbnail(editingPublishedGame.thumbnailDataUrl);
    } else {
      setPubMode('new');
      const presetName = MAP_PRESETS.find(m => m.id === currentMapId)?.name;
      setPubTitle(presetName ? `My ${presetName} Remix` : `My DOLOX ${year} Place`);
      setPubDesc(`Built in DOLOX Studio (${year}) with ${bricks.length} interactive bricks!`);
      setPubGenre(currentMapId.includes('obby') ? 'Obby' : currentMapId === 'crossroads' || currentMapId === 'doomspire' || currentMapId === 'sfoth' ? 'Brickbattle' : 'Sandbox');
      setPubBaseplate(baseplateColor);
      setPubThumbnail(supportsPictureUpload ? onCaptureViewportThumbnail?.() : undefined);
    }
    setIsPublishOpen(true);
  };

  const handleConfirmPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim() || isPublishing) return;
    setIsPublishing(true);
    try {
      const result = await onPublishGame({
        existingId: pubMode === 'update' && editingPublishedGame ? editingPublishedGame.id : undefined,
        title: pubTitle.trim(),
        description: pubDesc.trim(),
        genre: pubGenre,
        baseplateColor: pubBaseplate,
        thumbnailDataUrl: supportsPictureUpload ? (pubThumbnail || null) : undefined
      });
      if (result) {
        setPublishedResult(result);
      }
    } finally {
      setIsPublishing(false);
    }
  };

  // Determine historical Studio skin from year (2004-2015)
  const eraSkin =
    year === 2004
      ? 'dynablocks'
      : year <= 2008
      ? 'classicWin'
      : year <= 2012
      ? 'studio2010'
      : 'ribbon2013';

  const isDarkStudio = eraSkin === 'dynablocks';

  const shellBg = isDarkStudio
    ? 'bg-[#1c2028] text-zinc-100'
    : eraSkin === 'classicWin'
    ? 'bg-[#ece9d8] text-[#111111]'
    : eraSkin === 'studio2010'
    ? 'bg-[#f0f2f5] text-[#15181e]'
    : 'bg-[#f5f6f8] text-[#1a1d24]';

  const panelBg = isDarkStudio
    ? 'bg-[#232833] border-[#333c4d] text-zinc-100'
    : eraSkin === 'classicWin'
    ? 'bg-[#f4f3ee] border-[#9d9b92] text-[#111111]'
    : 'bg-white border-[#cfd5df] text-[#1a1d24]';

  const panelHeaderBg = isDarkStudio
    ? 'bg-[#2a313d] border-[#394254] text-emerald-300'
    : eraSkin === 'classicWin'
    ? 'bg-[#0a246a] border-[#0a246a] text-white'
    : eraSkin === 'studio2010'
    ? 'bg-[#dbe5f1] border-[#b7c4d6] text-[#1d2d44]'
    : 'bg-[#e6eaf0] border-[#cfd5df] text-[#222834]';

  const btnSurface = isDarkStudio
    ? 'bg-[#2a303d] hover:bg-[#363e4f] border-[#414a5e] text-zinc-100'
    : 'bg-white hover:bg-zinc-100 border-[#b8c0cc] text-[#15181e]';

  const activeBtnSurface = isDarkStudio
    ? 'bg-emerald-600 border-emerald-400 text-black font-bold'
    : 'bg-[#cce4ff] border-[#0078d7] text-[#003e75] font-bold';

  const inputSurface = isDarkStudio
    ? 'bg-[#161a21] border-[#3b4457] text-zinc-100'
    : 'bg-white border-[#bcc4d0] text-[#111111]';

  const filteredBricks = bricks.filter(b => {
    const label = (b.name || (b.isLava ? 'LavaPart' : 'Part')).toLowerCase();
    return label.includes(explorerSearch.toLowerCase()) || b.id.toLowerCase().includes(explorerSearch.toLowerCase());
  });

  const handleSelectExplorerPart = (id: string) => {
    setInspectorTarget('part');
    onSelectBrickById(id);
  };

  const handleSubmitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    onRunCommand(commandInput.trim());
    setCommandInput('');
  };

  const surfaceOptions: SurfaceType[] = ['studs', 'inlets', 'universal', 'smooth', 'neon', 'wood', 'slate'];

  const resizeSelectedBrick = (dx: number, dy: number, dz: number) => {
    if (!selectedBrick) return;
    const nextX = Math.max(0.5, Number((selectedBrick.sizeX + dx).toFixed(1)));
    const nextY = Math.max(0.5, Number((selectedBrick.sizeY + dy).toFixed(1)));
    const nextZ = Math.max(0.5, Number((selectedBrick.sizeZ + dz).toFixed(1)));
    onUpdateBrick(selectedBrick.id, {
      sizeX: nextX,
      sizeY: nextY,
      sizeZ: nextZ,
      y: dy !== 0 ? Math.max(nextY / 2, Number((selectedBrick.y + dy / 2).toFixed(2))) : selectedBrick.y
    });
  };

  const scaleSelectedBrick = (factor: number) => {
    if (!selectedBrick) return;
    const nextX = Math.max(0.5, Number((selectedBrick.sizeX * factor).toFixed(1)));
    const nextY = Math.max(0.5, Number((selectedBrick.sizeY * factor).toFixed(1)));
    const nextZ = Math.max(0.5, Number((selectedBrick.sizeZ * factor).toFixed(1)));
    onUpdateBrick(selectedBrick.id, {
      sizeX: nextX,
      sizeY: nextY,
      sizeZ: nextZ,
      y: Math.max(nextY / 2, Number((selectedBrick.y + (nextY - selectedBrick.sizeY) / 2).toFixed(2)))
    });
  };

  const normalizeAngleDeg = (deg: number) => {
    const wrapped = ((((deg + 180) % 360) + 360) % 360) - 180;
    const clean = Math.round(wrapped * 10) / 10;
    return Object.is(clean, -0) || clean === -180 ? (clean === -180 ? 180 : 0) : clean;
  };

  const rotateSelectedBrickBy = (dxDeg: number, dyDeg: number, dzDeg: number) => {
    if (!selectedBrick) return;
    if (onRotateBrick) {
      onRotateBrick(dxDeg, dyDeg, dzDeg);
      return;
    }
    onUpdateBrick(selectedBrick.id, {
      rotX: normalizeAngleDeg((selectedBrick.rotX || 0) + dxDeg),
      rotY: normalizeAngleDeg((selectedBrick.rotY || 0) + dyDeg),
      rotZ: normalizeAngleDeg((selectedBrick.rotZ || 0) + dzDeg)
    });
  };

  const handleInsertAsset = (asset: ToolboxAssetItem) => {
    if (asset.scriptCode) {
      setActiveScriptAsset(asset);
      setScriptCodeDraft(asset.scriptCode);
      setScriptCopied(false);
      return;
    }
    if (onInsertToolboxAsset) {
      onInsertToolboxAsset(asset);
    } else if (asset.skyPreset) {
      onUpdateLighting(asset.skyPreset.skyColor, asset.skyPreset.fogColor);
    } else {
      asset.parts.forEach(p => onInsertBrick(p));
    }
  };

  const toolboxQuery = queryToolboxAssets(
    toolboxEra,
    toolboxCategory,
    toolboxSearch,
    toolboxPage,
    12,
    publishedToolboxModels
  );

  const renderToolboxContent = () => (
    <div className="flex flex-col h-full text-xs overflow-hidden">
      {/* Toolbox Header & Search */}
      <div className="p-2 border-b border-black/10 space-y-1.5 shrink-0">
        <div className="flex items-center justify-between gap-1 text-[10px]">
          <span className="font-black text-blue-500 truncate">
            {toolboxQuery.totalCount.toLocaleString()} {toolboxQuery.totalCount === 1 ? 'Asset' : 'Assets'} (04–15)
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {onPublishToolboxModel && (
              <>
                <button
                  type="button"
                  onClick={() => openPublishModelModal('pc_file')}
                  className="px-1.5 py-0.5 rounded bg-[#0070d6] hover:bg-[#005fb8] text-white font-bold text-[10px] flex items-center gap-0.5"
                  title="Upload & Publish a Toolbox Model from a PC file (.obj, .rbxmx, .json)"
                >
                  <FileUp size={10} />
                  <span>PC File</span>
                </button>
                <button
                  type="button"
                  onClick={() => openPublishModelModal()}
                  className="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-0.5"
                  title="Publish Selected Part or Build as a Toolbox Model"
                >
                  <UploadCloud size={10} />
                  <span>+ Publish</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="relative">
          <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={toolboxSearch}
            onChange={(e) => {
              setToolboxSearch(e.target.value);
              setToolboxPage(0);
            }}
            placeholder="Search Toolbox & Player models..."
            className={`w-full pl-6 pr-2 py-1 rounded border text-[11px] focus:outline-none ${inputSurface}`}
          />
        </div>

        {/* 2004-2015 Era Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'All 04–15' },
              { id: '2004', label: '2004' },
              { id: '2005-2006', label: '05–06' },
              { id: '2007-2008', label: '07–08' },
              { id: '2009-2010', label: '09–10' },
              { id: '2011-2013', label: '11–13' },
              { id: '2014-2015', label: '14–15' }
            ] as { id: ToolboxEraFilter; label: string }[]
          ).map(era => (
            <button
              key={era.id}
              type="button"
              onClick={() => {
                setToolboxEra(era.id);
                setToolboxPage(0);
              }}
              className={`px-1.5 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap shrink-0 transition ${
                toolboxEra === era.id ? activeBtnSurface : btnSurface
              }`}
            >
              {era.label}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'published', label: `Published (${publishedToolboxModels.length})` },
              { id: 'parts', label: 'Parts' },
              { id: 'models', label: 'Models' },
              { id: 'gear', label: 'Gear' },
              { id: 'sky', label: 'Sky' },
              { id: 'scripts', label: 'Scripts (20K)' },
              { id: 'brickbattle', label: 'Combat' },
              { id: 'obby', label: 'Obby' },
              { id: 'buildings', label: 'Build' }
            ] as { id: ToolboxCategory; label: string }[]
          ).map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setToolboxCategory(cat.id);
                setToolboxPage(0);
              }}
              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 transition ${
                toolboxCategory === cat.id
                  ? cat.id === 'published'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0078d7] text-white'
                  : 'opacity-75 hover:opacity-100 hover:bg-black/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Toolbox Grid */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {toolboxQuery.items.length === 0 ? (
          <div className="border border-dashed border-black/20 rounded p-3 text-center space-y-2 opacity-80">
            <div className="font-bold text-[11px]">
              {toolboxCategory === 'published'
                ? 'No published Toolbox models yet'
                : 'No matching Toolbox assets'}
            </div>
            <p className="text-[10px]">
              {toolboxCategory === 'published'
                ? 'Build bricks in Studio and click "+ Publish" so all players can see and insert it!'
                : 'Try clearing your search or choosing a different era or category.'}
            </p>
            {toolboxCategory === 'published' && onPublishToolboxModel && (
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => openPublishModelModal()}
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                >
                  Publish Build
                </button>
                <button
                  type="button"
                  onClick={() => openPublishModelModal('pc_file')}
                  className="px-2.5 py-1 rounded bg-[#0070d6] hover:bg-[#005fb8] text-white font-bold text-[10px]"
                >
                  Upload PC File
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            {toolboxQuery.items.map(asset => (
              <div
                key={asset.id}
                className={`p-1.5 rounded border text-left transition flex flex-col justify-between relative group ${
                  asset.isPublished ? 'border-emerald-500/60 ' : ''
                }${btnSurface}`}
              >
                <button
                  type="button"
                  onClick={() => handleInsertAsset(asset)}
                  className="text-left w-full flex-1 active:scale-95"
                  title={`${asset.name} by ${asset.creator} (${asset.year}) — ${asset.description}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      {asset.thumbnailDataUrl ? (
                        <img
                          src={asset.thumbnailDataUrl}
                          alt={asset.name}
                          className="w-6 h-5 rounded-xs object-cover border border-black/30 shrink-0"
                        />
                      ) : asset.skyPreset ? (
                        <span
                          className="w-6 h-4 rounded-xs border border-black/30 shrink-0"
                          style={{ background: asset.skyPreset.previewGradient }}
                        />
                      ) : (
                        <span
                          className="w-3.5 h-3.5 rounded-xs border border-black/30 shrink-0"
                          style={{ backgroundColor: asset.previewColor }}
                        />
                      )}
                      <div className="flex items-center gap-0.5">
                        {asset.isPublished && (
                          <span className="text-[8px] font-black px-1 rounded bg-emerald-600 text-white">
                            PUB
                          </span>
                        )}
                        {!asset.isPublished && asset.skyPreset && (
                          <span className="text-[8px] font-black px-1 rounded bg-sky-500 text-white">
                            SKY
                          </span>
                        )}
                        {!asset.isPublished && asset.scriptCode && (
                          <span className="text-[8px] font-black px-1 rounded bg-violet-600 text-white">
                            LUA
                          </span>
                        )}
                        {!asset.isPublished && asset.category === 'gear' && (
                          <span className="text-[8px] font-black px-1 rounded bg-orange-500 text-white">
                            GEAR
                          </span>
                        )}
                        {!asset.isPublished && asset.id.endsWith('_spawner') && (
                          <span className="text-[8px] font-black px-1 rounded bg-amber-500 text-white">
                            SPAWN
                          </span>
                        )}
                        <span className="text-[9px] font-mono font-bold px-1 rounded bg-black/10 opacity-80">
                          {asset.minYear && asset.maxYear
                            ? `${String(asset.minYear).slice(2)}–${String(asset.maxYear).slice(2)}`
                            : asset.year}
                        </span>
                      </div>
                    </div>
                    <div className="font-semibold text-[11px] leading-tight line-clamp-2">
                      {asset.name}
                    </div>
                  </div>
                  <div className="text-[9px] opacity-65 truncate mt-1">
                    {asset.skyPreset
                      ? `${asset.creator} • Apply Sky`
                      : asset.scriptCode
                      ? `${asset.creator} • Open Script`
                      : `${asset.creator} • ${asset.parts.length}p`}
                  </div>
                </button>
                {asset.isPublished && (
                  <div className="absolute bottom-1 right-1 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        exportToolboxModelToPcFile(asset.name, asset.parts, {
                          description: asset.description,
                          previewColor: asset.previewColor
                        });
                      }}
                      className="p-0.5 rounded bg-[#0070d6]/90 hover:bg-[#005fb8] text-white"
                      title="Save Toolbox Model to PC (.dolox-model.json)"
                    >
                      <Download size={9} />
                    </button>
                    {onDeleteToolboxModel && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteToolboxModel(asset.id);
                        }}
                        className="p-0.5 rounded bg-red-600/85 hover:bg-red-600 text-white"
                        title="Delete Published Toolbox Model"
                      >
                        <Trash2 size={9} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Quick Classic Models Shortcut */}
        <div className="pt-1 border-t border-black/10">
          <div className="font-bold text-[10px] opacity-70 mb-1">Quick Preset Models</div>
          <div className="grid grid-cols-3 gap-1">
            <button onClick={() => onInsertModel('tree')} className={`px-1.5 py-1 rounded border text-[10px] font-semibold truncate ${btnSurface}`}>
              + Tree
            </button>
            <button onClick={() => onInsertModel('stairs')} className={`px-1.5 py-1 rounded border text-[10px] font-semibold truncate ${btnSurface}`}>
              + Stairs
            </button>
            <button onClick={() => onInsertModel('arch')} className={`px-1.5 py-1 rounded border text-[10px] font-semibold truncate ${btnSurface}`}>
              + Arch
            </button>
          </div>
        </div>
      </div>

      {/* Pagination Footer */}
      <div className="px-2 py-1.5 border-t border-black/10 flex items-center justify-between gap-1 text-[10px] shrink-0">
        <button
          type="button"
          disabled={toolboxPage <= 0}
          onClick={() => setToolboxPage(p => Math.max(0, Math.min(toolboxQuery.totalPages - 1, p) - 1))}
          className={`px-1.5 py-0.5 rounded border disabled:opacity-35 flex items-center ${btnSurface}`}
        >
          <ChevronLeft size={11} />
          <span>Prev</span>
        </button>
        <span className="font-mono font-bold opacity-80 tabular-nums truncate">
          Pg {(Math.min(toolboxPage, toolboxQuery.totalPages - 1) + 1).toLocaleString()} / {toolboxQuery.totalPages.toLocaleString()}
        </span>
        <button
          type="button"
          disabled={toolboxPage >= toolboxQuery.totalPages - 1}
          onClick={() => setToolboxPage(p => Math.min(toolboxQuery.totalPages - 1, p + 1))}
          className={`px-1.5 py-0.5 rounded border disabled:opacity-35 flex items-center ${btnSurface}`}
        >
          <span>Next</span>
          <ChevronRight size={11} />
        </button>
      </div>
    </div>
  );

  const renderExplorerContent = () => (
    <div className="flex flex-col h-full text-xs">
      <div className="p-1.5 border-b border-black/10">
        <input
          type="text"
          value={explorerSearch}
          onChange={(e) => setExplorerSearch(e.target.value)}
          placeholder="Filter workspace..."
          className={`w-full px-2 py-1 rounded border text-[11px] focus:outline-none ${inputSurface}`}
        />
      </div>
      <div className="flex-1 overflow-y-auto p-1 space-y-0.5">
        <button
          onClick={() => setWorkspaceExpanded(!workspaceExpanded)}
          className="w-full flex items-center gap-1 px-1.5 py-1 rounded hover:bg-black/5 font-bold text-left"
        >
          {workspaceExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <Boxes size={13} className="text-blue-500 shrink-0" />
          <span>Workspace ({bricks.length})</span>
        </button>

        {workspaceExpanded && (
          <div className="pl-4 space-y-0.5">
            <div className="flex items-center gap-1.5 px-1.5 py-0.5 text-[11px] opacity-70">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 border border-black/30 shrink-0" />
              <span>Baseplate</span>
            </div>
            {filteredBricks.slice(0, 120).map((b, idx) => {
              const isSelected = selectedBrick?.id === b.id && inspectorTarget === 'part';
              const displayName = b.name || (b.touchAction ? `${b.touchAction}Pad` : b.isLava ? 'LavaPart' : `Part_${idx + 1}`);
              return (
                <div
                  key={b.id}
                  onClick={() => handleSelectExplorerPart(b.id)}
                  className={`flex items-center justify-between gap-1 px-1.5 py-0.5 rounded cursor-pointer transition ${
                    isSelected ? 'bg-[#0078d7] text-white font-semibold' : 'hover:bg-black/5'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs border border-black/30 shrink-0"
                      style={{ backgroundColor: b.color }}
                    />
                    <span className="truncate text-[11px]">{displayName}</span>
                  </div>
                  {isSelected && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onFocusBrick(b.id);
                        }}
                        className="p-0.5 rounded hover:bg-white/20"
                        title="Focus Camera (F)"
                      >
                        <Crosshair size={11} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteBrick(b.id);
                        }}
                        className="p-0.5 rounded hover:bg-red-500"
                        title="Delete Part"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredBricks.length > 120 && (
              <div className="text-[10px] opacity-60 px-2 py-1">
                Showing first 120 of {filteredBricks.length} parts. Use filter to narrow.
              </div>
            )}
          </div>
        )}

        <button
          onClick={() => {
            setInspectorTarget('lighting');
            onSelectBrickById(null);
          }}
          className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-left font-bold transition ${
            inspectorTarget === 'lighting' && !selectedBrick
              ? 'bg-[#0078d7] text-white'
              : 'hover:bg-black/5'
          }`}
        >
          <Sun size={13} className="text-amber-500 shrink-0" />
          <span>Lighting</span>
        </button>
      </div>
    </div>
  );

  const renderPropertiesContent = () => {
    if (inspectorTarget === 'lighting' && !selectedBrick) {
      return (
        <div className="p-2.5 space-y-3 text-xs overflow-y-auto h-full">
          <div className="font-bold border-b border-black/10 pb-1">Lighting Properties</div>
          <div className="grid grid-cols-2 gap-2 items-center">
            <span className="opacity-75">SkyColor</span>
            <input
              type="color"
              value={lighting.skyColor}
              onChange={(e) => onUpdateLighting(e.target.value, lighting.fogColor)}
              className="w-full h-7 rounded border border-black/20 cursor-pointer"
            />
            <span className="opacity-75">FogColor</span>
            <input
              type="color"
              value={lighting.fogColor}
              onChange={(e) => onUpdateLighting(lighting.skyColor, e.target.value)}
              className="w-full h-7 rounded border border-black/20 cursor-pointer"
            />
            <span className="opacity-75">Baseplate</span>
            <input
              type="color"
              value={baseplateColor}
              onChange={(e) => onUpdateBaseplateColor(e.target.value)}
              className="w-full h-7 rounded border border-black/20 cursor-pointer"
            />
          </div>

          {lighting.skyPresetId && (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-sky-500/40 bg-sky-500/10 text-[10px]">
              <span className="font-bold truncate">
                Sky: {lighting.skyPresetId.replace(/^sky_/, '').replace(/_/g, ' ')}
              </span>
              <button
                type="button"
                onClick={() => onUpdateLighting(lighting.skyColor, lighting.fogColor)}
                className="px-1.5 py-0.5 rounded bg-black/15 hover:bg-black/25 font-bold shrink-0"
              >
                Clear
              </button>
            </div>
          )}

          <div className="space-y-1.5 pt-1">
            <div className="font-bold text-[11px] opacity-75">Sky Presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => onUpdateLighting('#5c94cc', '#a8d2ff')} className={`px-2 py-1 rounded border ${btnSurface}`}>
                2007 Noon
              </button>
              <button onClick={() => onUpdateLighting('#e0a96d', '#ffd9aa')} className={`px-2 py-1 rounded border ${btnSurface}`}>
                Desert Sunset
              </button>
              <button onClick={() => onUpdateLighting('#0f172a', '#1e293b')} className={`px-2 py-1 rounded border ${btnSurface}`}>
                Midnight
              </button>
              <button onClick={() => onUpdateLighting('#2b303c', '#414856')} className={`px-2 py-1 rounded border ${btnSurface}`}>
                2004 Void
              </button>
            </div>
          </div>

          {/* 2013 Dynamic Lighting Section */}
          {(() => {
            const supportsDynamic = isDynamicLightingSupportedYear(year);
            const h = Math.floor(dynamicLighting.timeOfDay) % 24;
            const m = Math.floor((dynamicLighting.timeOfDay % 1) * 60);
            const formattedTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            return (
              <div className="space-y-2 pt-2 border-t border-black/15">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-[11px] flex items-center gap-1">
                    <Sun size={12} className="text-amber-500" />
                    <span>Dynamic Lighting</span>
                  </span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      supportsDynamic && dynamicLighting.enabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-black/15 opacity-70'
                    }`}
                  >
                    {supportsDynamic ? (dynamicLighting.enabled ? '2013+ ON' : 'OFF') : '2013+ Only'}
                  </span>
                </div>

                <label className={`flex items-center justify-between gap-2 ${supportsDynamic ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}>
                  <span className="text-[11px]">Enable Voxel Shadows</span>
                  <input
                    type="checkbox"
                    disabled={!supportsDynamic}
                    checked={supportsDynamic && dynamicLighting.enabled}
                    onChange={(e) => onUpdateDynamicLighting?.({ enabled: e.target.checked })}
                  />
                </label>

                <div className={supportsDynamic && dynamicLighting.enabled ? 'space-y-2' : 'space-y-2 opacity-45 pointer-events-none'}>
                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-0.5">
                      <span>TimeOfDay</span>
                      <span className="font-mono font-bold tabular-nums">{formattedTime}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={0.25}
                      value={dynamicLighting.timeOfDay}
                      onChange={(e) => onUpdateDynamicLighting?.({ timeOfDay: Number(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                    <div className="grid grid-cols-4 gap-1 mt-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => onUpdateDynamicLighting?.({ timeOfDay: 6.2 })}
                        className={`px-1 py-0.5 rounded border ${btnSurface}`}
                      >
                        Dawn
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateDynamicLighting?.({ timeOfDay: 12.5 })}
                        className={`px-1 py-0.5 rounded border ${btnSurface}`}
                      >
                        Noon
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateDynamicLighting?.({ timeOfDay: 18.2 })}
                        className={`px-1 py-0.5 rounded border ${btnSurface}`}
                      >
                        Sunset
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateDynamicLighting?.({ timeOfDay: 23.0 })}
                        className={`px-1 py-0.5 rounded border ${btnSurface}`}
                      >
                        Night
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-0.5">
                      <span>Shadow Softness</span>
                      <span className="font-mono font-bold tabular-nums">
                        {dynamicLighting.shadowSoftness.toFixed(1)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={5}
                      step={0.5}
                      value={dynamicLighting.shadowSoftness}
                      onChange={(e) => onUpdateDynamicLighting?.({ shadowSoftness: Number(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-0.5">
                      <span>Exposure</span>
                      <span className="font-mono font-bold tabular-nums">
                        {dynamicLighting.exposure.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.8}
                      max={1.6}
                      step={0.04}
                      value={dynamicLighting.exposure}
                      onChange={(e) => onUpdateDynamicLighting?.({ exposure: Number(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-[11px]">PointLights (Neon/Lava/Torch)</span>
                    <input
                      type="checkbox"
                      checked={dynamicLighting.pointLights}
                      onChange={(e) => onUpdateDynamicLighting?.({ pointLights: e.target.checked })}
                    />
                  </label>
                </div>
              </div>
            );
          })()}
        </div>
      );
    }

    if (!selectedBrick) {
      return (
        <div className="p-3 text-xs space-y-2 opacity-80">
          <div className="font-bold">No Part Selected</div>
          <p className="text-[11px] leading-relaxed">
            Tap or click any brick in the 3D Viewport or Explorer tree to inspect and edit its Position, Size, Color, Surface, Anchored, and TouchAction properties.
          </p>
          <button
            onClick={() => setInspectorTarget('lighting')}
            className={`px-2.5 py-1 rounded border text-[11px] font-semibold flex items-center gap-1.5 ${btnSurface}`}
          >
            <Sun size={12} className="text-amber-500" />
            <span>Edit Sky Lighting</span>
          </button>
        </div>
      );
    }

    return (
      <div className="p-2.5 space-y-2.5 text-xs overflow-y-auto h-full">
        {/* Quick actions */}
        <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-black/10">
          <button
            onClick={() => onFocusBrick(selectedBrick.id)}
            className={`px-2 py-1 rounded border text-[11px] flex items-center gap-1 ${btnSurface}`}
          >
            <Crosshair size={11} />
            <span>Focus</span>
          </button>
          <button
            onClick={() => onDuplicateBrick(selectedBrick.id)}
            className={`px-2 py-1 rounded border text-[11px] flex items-center gap-1 ${btnSurface}`}
          >
            <Copy size={11} />
            <span>Clone</span>
          </button>
          <button
            onClick={() => onDeleteBrick(selectedBrick.id)}
            className="px-2 py-1 rounded border border-red-400 bg-red-600/15 hover:bg-red-600 hover:text-white text-red-500 text-[11px] flex items-center gap-1 transition"
          >
            <Trash2 size={11} />
            <span>Delete</span>
          </button>
        </div>

        {/* Name */}
        <div className="grid grid-cols-3 gap-1.5 items-center">
          <span className="opacity-75 text-[11px]">Name</span>
          <input
            type="text"
            value={selectedBrick.name || 'Part'}
            onChange={(e) => onUpdateBrick(selectedBrick.id, { name: e.target.value })}
            className={`col-span-2 px-1.5 py-0.5 rounded border text-[11px] ${inputSurface}`}
          />
        </div>

        {/* BrickColor */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="opacity-75 text-[11px]">BrickColor</span>
            <input
              type="color"
              value={selectedBrick.color}
              onChange={(e) => onUpdateBrick(selectedBrick.id, { color: e.target.value })}
              className="w-6 h-5 rounded border border-black/20 cursor-pointer"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {RETRO_PALETTE.map(c => (
              <button
                key={c.hex}
                onClick={() => onUpdateBrick(selectedBrick.id, { color: c.hex })}
                title={c.name}
                className={`w-4 h-4 rounded-xs border ${
                  selectedBrick.color.toLowerCase() === c.hex.toLowerCase()
                    ? 'border-black ring-2 ring-blue-500 scale-110'
                    : 'border-black/30'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {/* Surface / Material */}
        <div className="grid grid-cols-3 gap-1.5 items-center">
          <span className="opacity-75 text-[11px]">Material</span>
          <select
            value={selectedBrick.surface}
            onChange={(e) => onUpdateBrick(selectedBrick.id, { surface: e.target.value as SurfaceType })}
            className={`col-span-2 px-1.5 py-0.5 rounded border text-[11px] ${inputSurface}`}
          >
            {surfaceOptions.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Position */}
        <div>
          <div className="opacity-75 text-[11px] mb-1">Position (X, Y, Z)</div>
          <div className="grid grid-cols-3 gap-1">
            {(['x', 'y', 'z'] as const).map(axis => (
              <input
                key={axis}
                type="number"
                step={0.5}
                value={Number(selectedBrick[axis].toFixed(1))}
                onChange={(e) => onUpdateBrick(selectedBrick.id, { [axis]: parseFloat(e.target.value) || 0 })}
                className={`px-1.5 py-0.5 rounded border text-[11px] tabular-nums ${inputSurface}`}
              />
            ))}
          </div>
        </div>

        {/* Size */}
        <div>
          <div className="opacity-75 text-[11px] mb-1">Size (X, Y, Z)</div>
          <div className="grid grid-cols-3 gap-1">
            {(['sizeX', 'sizeY', 'sizeZ'] as const).map(axis => (
              <input
                key={axis}
                type="number"
                min={0.4}
                step={0.5}
                value={Number(selectedBrick[axis].toFixed(1))}
                onChange={(e) =>
                  onUpdateBrick(selectedBrick.id, { [axis]: Math.max(0.4, parseFloat(e.target.value) || 1) })
                }
                className={`px-1.5 py-0.5 rounded border text-[11px] tabular-nums ${inputSurface}`}
              />
            ))}
          </div>
        </div>

        {/* Orientation (Rotation in Degrees) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="opacity-75 text-[11px]">Orientation (X°, Y°, Z°)</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => rotateSelectedBrickBy(0, 45, 0)}
                className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${btnSurface}`}
                title="Rotate 45° around Y (Hotkey: R)"
              >
                +45° Y
              </button>
              <button
                type="button"
                onClick={() => onUpdateBrick(selectedBrick.id, { rotX: 0, rotY: 0, rotZ: 0 })}
                className={`px-1.5 py-0.5 rounded border text-[10px] ${btnSurface}`}
                title="Reset Orientation to 0, 0, 0"
              >
                0°
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(['rotX', 'rotY', 'rotZ'] as const).map(axis => (
              <input
                key={axis}
                type="number"
                step={15}
                value={Number((selectedBrick[axis] || 0).toFixed(1))}
                onChange={(e) =>
                  onUpdateBrick(selectedBrick.id, { [axis]: normalizeAngleDeg(parseFloat(e.target.value) || 0) })
                }
                className={`px-1.5 py-0.5 rounded border text-[11px] tabular-nums ${inputSurface}`}
              />
            ))}
          </div>
        </div>

        {/* Anchored */}
        <div className="flex items-center justify-between">
          <span className="opacity-75 text-[11px]">Anchored</span>
          <button
            onClick={() => onUpdateBrick(selectedBrick.id, { anchored: !selectedBrick.anchored })}
            className={`px-2 py-0.5 rounded border text-[11px] font-bold flex items-center gap-1 ${
              selectedBrick.anchored
                ? 'bg-emerald-600/20 border-emerald-500 text-emerald-600'
                : 'bg-red-600/20 border-red-500 text-red-500'
            }`}
          >
            {selectedBrick.anchored ? <Lock size={11} /> : <Unlock size={11} />}
            <span>{selectedBrick.anchored ? 'true' : 'false'}</span>
          </button>
        </div>

        {/* Transparency */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-0.5">
            <span className="opacity-75">Transparency</span>
            <span className="tabular-nums font-mono">{(selectedBrick.transparency || 0).toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.9}
            step={0.05}
            value={selectedBrick.transparency || 0}
            onChange={(e) => onUpdateBrick(selectedBrick.id, { transparency: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>

        {/* TouchAction (Part.Touched behavior) */}
        <div className="grid grid-cols-3 gap-1.5 items-center">
          <span className="opacity-75 text-[11px]">Touched</span>
          <select
            value={selectedBrick.touchAction || (selectedBrick.isLava ? 'kill' : '')}
            onChange={(e) => {
              const val = e.target.value as TouchActionType | '';
              onUpdateBrick(selectedBrick.id, { touchAction: val || undefined });
            }}
            className={`col-span-2 px-1.5 py-0.5 rounded border text-[11px] ${inputSurface}`}
          >
            <option value="">None (Solid)</option>
            <option value="kill">Kill (Lava)</option>
            <option value="jump">Bounce Pad</option>
            <option value="speed">Speed Coil</option>
            <option value="heal">Heal Shrine</option>
            <option value="checkpoint">Checkpoint</option>
            <option value="collect">Collect Tix</option>
            <option value="spawn_car">Car Spawner (2007-2015)</option>
            <option value="spawn_truck">Truck Spawner (2007-2015)</option>
            <option value="spawn_bus">Bus Spawner (2007-2015)</option>
            <option value="spawn_rocket">Rocket Spawner (2007-2015)</option>
            <option value="spawn_plane">Plane Spawner (2007-2015)</option>
            <option value="give_sword">Give Sword Gear (2007-2015)</option>
            <option value="give_rocket">Give Rocket Gear (2007-2015)</option>
            <option value="give_superball">Give Superball Gear (2007-2015)</option>
            <option value="give_timebomb">Give Timebomb Gear (2007-2015)</option>
          </select>
        </div>
      </div>
    );
  };

  const renderOutputContent = () => (
    <div className="flex flex-col h-full text-[11px] font-mono">
      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {outputLogs.map((line, i) => (
          <div key={i} className="leading-snug opacity-90">{line}</div>
        ))}
      </div>
      <form onSubmit={handleSubmitCommand} className="flex items-center border-t border-black/15 px-2 py-1 gap-1.5">
        <span className="font-bold text-blue-500">&gt;</span>
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder='Command Bar: Instance.new("Part") or print("Hello") or help'
          className={`flex-1 bg-transparent focus:outline-none text-[11px]`}
        />
      </form>
    </div>
  );

  return (
    <div className={`w-full h-full flex flex-col overflow-hidden ${shellBg}`}>
      {/* Era-Authentic Studio Top Bar / Ribbon */}
      <div className={`border-b shrink-0 ${panelBg}`}>
        {/* 2013-2015 Ribbon Tabs OR 2005-2012 Classic Menu Strip OR 2004 DynaBlocks Header */}
        <div className="px-2 py-1 border-b border-black/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-black tracking-tight text-xs sm:text-sm">
              {year === 2004
                ? 'DynaBlocks Studio v0.2'
                : year <= 2012
                ? `DOLOX Studio (${year})`
                : `DOLOX Studio ${year}`}
            </span>

            {eraSkin === 'ribbon2013' ? (
              <div className="flex items-center gap-0.5 ml-2">
                {(['home', 'model', 'test', 'view'] as RibbonTab[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setRibbonTab(t)}
                    className={`px-2.5 py-0.5 rounded-t text-[11px] uppercase font-bold transition ${
                      ribbonTab === t ? 'bg-[#0078d7] text-white' : 'hover:bg-black/5 opacity-75'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-3 ml-2 text-[11px] opacity-85">
                <button onClick={() => setShowNewPlaceMenu(!showNewPlaceMenu)} className="hover:underline font-semibold">
                  File: New
                </button>
                <button onClick={onSaveBuild} className="hover:underline">Save</button>
                <button onClick={onLoadBuild} className="hover:underline">Open</button>
                <button onClick={openPublishModal} className="hover:underline font-bold text-emerald-600">
                  Publish to DOLOX
                </button>
                <button onClick={() => setShowToolbox(!showToolbox)} className="hover:underline">Toolbox</button>
                <button onClick={() => setShowExplorer(!showExplorer)} className="hover:underline">Explorer</button>
                <button onClick={() => setShowOutput(!showOutput)} className="hover:underline">Output</button>
              </div>
            )}
          </div>

          {/* Place Selector + New Place + Save/Load + Publish */}
          <div className="flex items-center gap-1.5 flex-wrap relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNewPlaceMenu(!showNewPlaceMenu)}
                className={`px-2 py-0.5 rounded border text-[11px] font-bold flex items-center gap-1 ${btnSurface}`}
                title="Start a brand new custom place"
              >
                <FilePlus2 size={12} className="text-blue-500" />
                <span>+ New Place</span>
                <ChevronDown size={11} />
              </button>
              {showNewPlaceMenu && (
                <div className={`absolute right-0 mt-1 w-48 rounded-md border shadow-xl z-40 py-1 text-xs ${panelBg}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewPlaceMenu(false);
                      onNewPlace('blank');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#0078d7] hover:text-white font-semibold"
                  >
                    Blank Baseplate + Spawn
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewPlaceMenu(false);
                      onNewPlace('obby');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#0078d7] hover:text-white font-semibold"
                  >
                    Obby Starter Course
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewPlaceMenu(false);
                      onNewPlace('arena');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#0078d7] hover:text-white font-semibold"
                  >
                    Brickbattle Starter Arena
                  </button>
                </div>
              )}
            </div>

            <select
              value={currentMapId}
              onChange={(e) => onSelectMap(e.target.value)}
              className={`px-2 py-0.5 rounded border text-[11px] font-semibold max-w-[190px] ${inputSurface}`}
              title="Open Place Template or Published Game"
            >
              <optgroup label="Classic Place Templates">
                {MAP_PRESETS.map(mp => (
                  <option key={mp.id} value={mp.id}>
                    {mp.name} ({mp.year})
                  </option>
                ))}
              </optgroup>
              {publishedGames.length > 0 && (
                <optgroup label="Published Player Games">
                  {publishedGames.map(pg => (
                    <option key={pg.id} value={pg.id}>
                      {pg.title} ({pg.year})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <button onClick={onSaveBuild} className={`p-1 rounded border ${btnSurface}`} title="Save Local Slot">
              <Save size={13} />
            </button>
            <button onClick={onLoadBuild} className={`p-1 rounded border ${btnSurface}`} title="Load Local Slot">
              <FolderOpen size={13} />
            </button>

            <button
              type="button"
              onClick={openPublishModal}
              className="px-2.5 py-0.5 rounded border border-emerald-600 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black flex items-center gap-1 shadow-xs active:scale-95 transition"
              title="Publish your game so anyone can play or host multiplayer on it"
            >
              <UploadCloud size={13} />
              <span>{editingPublishedGame ? 'Update / Publish' : 'Publish to DOLOX...'}</span>
            </button>

            {onPublishToolboxModel && (
              <button
                type="button"
                onClick={() => openPublishModelModal()}
                className="px-2.5 py-0.5 rounded border border-[#005fb8] bg-[#0070d6] hover:bg-[#005fb8] text-white text-[11px] font-black flex items-center gap-1 shadow-xs active:scale-95 transition"
                title="Publish selected part, build, or PC file (.obj/.rbxmx/.json) as a Toolbox Model"
              >
                <Boxes size={13} />
                <span>Publish Model...</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsStudioDownloadOpen(true)}
              className="px-2.5 py-0.5 rounded border border-indigo-700 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black flex items-center gap-1 shadow-xs active:scale-95 transition cursor-pointer"
              title="Download DOLOX Studio PC Launcher (.bat / .url)"
            >
              <Download size={13} />
              <span>Studio PC</span>
            </button>
          </div>
        </div>

        {/* Main Studio Action Toolbar */}
        <div className="px-2 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
          {/* Play / Run / Stop Group */}
          <div className="flex items-center gap-1 pr-2 border-r border-black/15 shrink-0">
            <button
              onClick={() => onSetSimState(simState === 'play' ? 'edit' : 'play')}
              className={`px-2.5 py-1 rounded border flex items-center gap-1 whitespace-nowrap transition ${
                simState === 'play'
                  ? 'bg-emerald-600 border-emerald-500 text-white font-bold'
                  : btnSurface
              }`}
              title="Play Solo (Spawn character to test)"
            >
              <Play size={13} />
              <span>Play</span>
            </button>
            <button
              onClick={() => onSetSimState(simState === 'run' ? 'edit' : 'run')}
              className={`px-2.5 py-1 rounded border flex items-center gap-1 whitespace-nowrap transition ${
                simState === 'run'
                  ? 'bg-blue-600 border-blue-500 text-white font-bold'
                  : btnSurface
              }`}
              title="Run World Physics"
            >
              <FastForward size={13} />
              <span>Run</span>
            </button>
            {simState !== 'edit' && (
              <button
                onClick={() => onSetSimState('edit')}
                className="px-2.5 py-1 rounded border border-red-500 bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1 whitespace-nowrap"
                title="Stop Simulation & Restore Snapshot"
              >
                <Square size={12} fill="white" />
                <span>Stop</span>
              </button>
            )}
          </div>

          {/* Studio Tools */}
          <div className="flex items-center gap-1 pr-2 border-r border-black/15 shrink-0">
            <button
              onClick={() => onSelectTool('cursor')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'cursor' ? activeBtnSurface : btnSurface
              }`}
            >
              <MousePointer size={13} />
              <span>Select</span>
            </button>
            <button
              onClick={() => onSelectTool('move')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'move' ? activeBtnSurface : btnSurface
              }`}
            >
              <Move size={13} />
              <span>Move</span>
            </button>
            <button
              onClick={() => onSelectTool('resize')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'resize' ? activeBtnSurface : btnSurface
              }`}
              title="Resize Selected Part"
            >
              <Scaling size={13} />
              <span>Resize</span>
            </button>
            <button
              onClick={() => onSelectTool('rotate')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'rotate' ? activeBtnSurface : btnSurface
              }`}
              title="Rotate Selected Part (Drag 3D Rings or Press R / T)"
            >
              <RotateCw size={13} />
              <span>Rotate</span>
            </button>
            <button
              onClick={() => onSelectTool('trowel')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'trowel' ? activeBtnSurface : btnSurface
              }`}
            >
              <Hammer size={13} />
              <span>Stamp</span>
            </button>
            <button
              onClick={() => onSelectTool('paint')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'paint' ? activeBtnSurface : btnSurface
              }`}
            >
              <Paintbrush size={13} />
              <span>Paint</span>
            </button>
            <button
              onClick={() => onSelectTool('delete')}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                activeTool === 'delete' ? activeBtnSurface : btnSurface
              }`}
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          </div>

          {/* Quick Part Insert & Gameplay Bricks & Anchor */}
          <div className="flex items-center gap-1 pr-2 border-r border-black/15 shrink-0">
            <button
              onClick={() => onInsertBrick({ name: 'Part', sizeX: 2, sizeY: 1, sizeZ: 4, color: selectedColor, surface: selectedSurface, anchored: isAnchored })}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${btnSurface}`}
              title="Insert Basic Brick"
            >
              <PlusSquare size={13} className="text-blue-500" />
              <span>Part</span>
            </button>
            <button
              onClick={() => onInsertBrick({ name: 'SpawnLocation', sizeX: 6, sizeY: 1, sizeZ: 6, color: '#a19f9d', surface: 'universal', anchored: true })}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${btnSurface}`}
              title="Insert SpawnLocation Pad"
            >
              <Flag size={12} className="text-emerald-600" />
              <span>Spawn</span>
            </button>
            <button
              onClick={() => onInsertBrick({ name: 'LavaHazard', sizeX: 6, sizeY: 0.6, sizeZ: 2, color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill' })}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${btnSurface}`}
              title="Insert Kill Lava Brick"
            >
              <Flame size={12} className="text-red-500" />
              <span>Lava</span>
            </button>
            <button
              onClick={() => onInsertBrick({ name: 'BouncePad', sizeX: 4, sizeY: 0.4, sizeZ: 4, color: '#00d8ff', surface: 'neon', anchored: true, touchAction: 'jump' })}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${btnSurface}`}
              title="Insert Bounce Pad"
            >
              <Zap size={12} className="text-sky-500" />
              <span>Bounce</span>
            </button>
            <button
              onClick={() => onInsertBrick({ name: 'CollectTix', sizeX: 1.5, sizeY: 1.5, sizeZ: 0.6, color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'collect' })}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${btnSurface}`}
              title="Insert Collectible Tix"
            >
              <Coins size={12} className="text-amber-500" />
              <span>Tix</span>
            </button>
            <button
              onClick={onToggleAnchored}
              className={`px-2 py-1 rounded border flex items-center gap-1 whitespace-nowrap ${
                isAnchored ? btnSurface : 'bg-amber-500/20 border-amber-500 text-amber-600 font-bold'
              }`}
              title="Default Anchor for New Parts"
            >
              {isAnchored ? <Lock size={13} /> : <Unlock size={13} />}
              <span>{isAnchored ? 'Anchor' : 'Unanchored'}</span>
            </button>
            <div className="flex items-center gap-0.5 pl-1">
              {RETRO_PALETTE.slice(0, 7).map(c => (
                <button
                  key={c.hex}
                  onClick={() => {
                    onChangeColor(c.hex);
                    if (selectedBrick) onUpdateBrick(selectedBrick.id, { color: c.hex });
                  }}
                  title={c.name}
                  className={`w-4 h-4 rounded-xs border ${
                    selectedColor === c.hex ? 'ring-2 ring-blue-500 border-black' : 'border-black/30'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Surface quick toggle + Desktop Pane Visibility */}
          <div className="flex items-center gap-1 shrink-0">
            <select
              value={selectedSurface}
              onChange={(e) => {
                const nextSurf = e.target.value as SurfaceType;
                onChangeSurface(nextSurf);
                if (selectedBrick) onUpdateBrick(selectedBrick.id, { surface: nextSurf });
              }}
              className={`px-1.5 py-1 rounded border text-[11px] ${inputSurface}`}
            >
              {surfaceOptions.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button
              onClick={() => setShowToolbox(!showToolbox)}
              className={`hidden lg:flex px-2 py-1 rounded border items-center gap-1 ${showToolbox ? activeBtnSurface : btnSurface}`}
            >
              <Boxes size={12} />
              <span>Toolbox</span>
            </button>
            <button
              onClick={() => setShowExplorer(!showExplorer)}
              className={`hidden lg:flex px-2 py-1 rounded border items-center gap-1 ${showExplorer ? activeBtnSurface : btnSurface}`}
            >
              <FolderTree size={12} />
              <span>Explorer</span>
            </button>
            <button
              onClick={() => setShowOutput(!showOutput)}
              className={`hidden lg:flex px-2 py-1 rounded border items-center gap-1 ${showOutput ? activeBtnSurface : btnSurface}`}
            >
              <Terminal size={12} />
              <span>Output</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Pane Studio Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Left Pane: Toolbox (Desktop, resizable width) */}
        {showToolbox && (
          <aside className={`hidden lg:flex flex-col ${wideSidebars ? 'w-72' : 'w-60'} border-r shrink-0 transition-all ${panelBg}`}>
            <div className={`px-2.5 py-1 border-b text-[11px] font-bold flex items-center justify-between ${panelHeaderBg}`}>
              <span>Toolbox</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setWideSidebars(!wideSidebars)}
                  className="opacity-70 hover:opacity-100"
                  title={wideSidebars ? 'Compact Panels' : 'Widen Panels'}
                >
                  {wideSidebars ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                </button>
                <button onClick={() => setShowToolbox(false)} className="opacity-70 hover:opacity-100">
                  <X size={12} />
                </button>
              </div>
            </div>
            {renderToolboxContent()}
          </aside>
        )}

        {/* Center: Live 3D Viewport + Optional Bottom Output */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
          <div className="flex-1 relative min-h-0 overflow-hidden bg-black">
            {children}

            {/* Floating Move, Resize OR Rotate Handles Bar when Selected Brick */}
            {simState === 'edit' && selectedBrick && (activeTool === 'move' || activeTool === 'cursor' || activeTool === 'resize' || activeTool === 'rotate') && (
              <div className="absolute top-2 left-2 right-2 sm:right-auto z-20 bg-[#1b1f27]/95 border border-[#3a4252] text-white rounded-md px-2 py-1.5 text-[11px] flex flex-wrap items-center gap-1 shadow-lg pointer-events-auto">
                <span className="font-bold text-amber-300 mr-1 truncate max-w-[96px]">
                  {selectedBrick.name || 'Part'}
                </span>

                {activeTool === 'rotate' ? (
                  <>
                    <span className="text-[10px] text-emerald-300 font-bold mr-0.5 tabular-nums">
                      ROT ({Math.round(selectedBrick.rotX || 0)}°, {Math.round(selectedBrick.rotY || 0)}°, {Math.round(selectedBrick.rotZ || 0)}°):
                    </span>
                    <button onClick={() => rotateSelectedBrickBy(-rotateStepDeg, 0, 0)} className="px-1.5 py-0.5 bg-red-700 hover:bg-red-600 rounded font-mono font-bold active:scale-95" title="Tilt -X (Pitch)">-X</button>
                    <button onClick={() => rotateSelectedBrickBy(rotateStepDeg, 0, 0)} className="px-1.5 py-0.5 bg-red-600 hover:bg-red-500 rounded font-mono font-bold active:scale-95" title="Tilt +X (Pitch, Hotkey: T)">+X</button>
                    <button onClick={() => rotateSelectedBrickBy(0, -rotateStepDeg, 0)} className="px-1.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 rounded font-mono font-bold active:scale-95" title="Turn -Y (Yaw)">-Y</button>
                    <button onClick={() => rotateSelectedBrickBy(0, rotateStepDeg, 0)} className="px-1.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 rounded font-mono font-bold active:scale-95" title="Turn +Y (Yaw, Hotkey: R)">+Y</button>
                    <button onClick={() => rotateSelectedBrickBy(0, 0, -rotateStepDeg)} className="px-1.5 py-0.5 bg-blue-700 hover:bg-blue-600 rounded font-mono font-bold active:scale-95" title="Roll -Z">-Z</button>
                    <button onClick={() => rotateSelectedBrickBy(0, 0, rotateStepDeg)} className="px-1.5 py-0.5 bg-blue-600 hover:bg-blue-500 rounded font-mono font-bold active:scale-95" title="Roll +Z">+Z</button>
                    <button
                      onClick={() => setRotateStepDeg(prev => (prev === 15 ? 45 : prev === 45 ? 90 : 15))}
                      className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono font-bold active:scale-95"
                      title="Change Rotation Snap Step (15° / 45° / 90°)"
                    >
                      {rotateStepDeg}°
                    </button>
                    <button
                      onClick={() => onUpdateBrick(selectedBrick.id, { rotX: 0, rotY: 0, rotZ: 0 })}
                      className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95"
                      title="Reset Rotation to 0°"
                    >
                      Reset
                    </button>
                    <button onClick={() => onSelectTool('move')} className="px-1.5 py-0.5 bg-[#0078d7] hover:bg-[#0066b8] rounded font-bold ml-0.5">Move</button>
                  </>
                ) : activeTool === 'resize' ? (
                  <>
                    <span className="text-[10px] text-sky-300 font-bold mr-0.5">
                      SIZE ({selectedBrick.sizeX.toFixed(1)}×{selectedBrick.sizeY.toFixed(1)}×{selectedBrick.sizeZ.toFixed(1)}):
                    </span>
                    <button onClick={() => resizeSelectedBrick(-1, 0, 0)} className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 rounded font-mono font-bold active:scale-95">-X</button>
                    <button onClick={() => resizeSelectedBrick(1, 0, 0)} className="px-1.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 rounded font-mono font-bold active:scale-95">+X</button>
                    <button onClick={() => resizeSelectedBrick(0, -1, 0)} className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 rounded font-mono font-bold active:scale-95">-Y</button>
                    <button onClick={() => resizeSelectedBrick(0, 1, 0)} className="px-1.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 rounded font-mono font-bold active:scale-95">+Y</button>
                    <button onClick={() => resizeSelectedBrick(0, 0, -1)} className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 rounded font-mono font-bold active:scale-95">-Z</button>
                    <button onClick={() => resizeSelectedBrick(0, 0, 1)} className="px-1.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 rounded font-mono font-bold active:scale-95">+Z</button>
                    <button onClick={() => scaleSelectedBrick(0.5)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">½×</button>
                    <button onClick={() => scaleSelectedBrick(2)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">2×</button>
                    <button onClick={() => onSelectTool('rotate')} className="px-1.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 rounded font-bold ml-0.5 flex items-center gap-0.5">
                      <RotateCw size={10} />
                      <span>Rotate</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => onNudgeBrick(-1, 0, 0)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">-X</button>
                    <button onClick={() => onNudgeBrick(1, 0, 0)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">+X</button>
                    <button onClick={() => onNudgeBrick(0, 1, 0)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">+Y</button>
                    <button onClick={() => onNudgeBrick(0, -1, 0)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">-Y</button>
                    <button onClick={() => onNudgeBrick(0, 0, -1)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">-Z</button>
                    <button onClick={() => onNudgeBrick(0, 0, 1)} className="px-1.5 py-0.5 bg-zinc-700 hover:bg-zinc-600 rounded font-mono active:scale-95">+Z</button>
                    <button onClick={() => onSelectTool('resize')} className="px-1.5 py-0.5 bg-[#0078d7] hover:bg-[#0066b8] rounded font-bold ml-0.5 flex items-center gap-0.5">
                      <Scaling size={10} />
                      <span>Resize</span>
                    </button>
                    <button onClick={() => onSelectTool('rotate')} className="px-1.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 rounded font-bold flex items-center gap-0.5">
                      <RotateCw size={10} />
                      <span>Rotate</span>
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Mobile Studio Quick Edit Action Strip */}
            {simState === 'edit' && (
              <div className="lg:hidden absolute bottom-2 left-2 right-2 z-20 flex items-center justify-between gap-1 pointer-events-auto">
                <div className="flex items-center gap-1 bg-[#1b1f27]/90 border border-[#3a4252] rounded-md p-1 shadow-lg overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => onInsertBrick({ name: 'Part', sizeX: 2, sizeY: 1, sizeZ: 4, color: selectedColor, surface: selectedSurface, anchored: isAnchored })}
                    className="px-2 py-1 rounded bg-[#0078d7] text-white text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
                  >
                    <PlusSquare size={11} />
                    <span>+ Part</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTool(activeTool === 'resize' ? 'move' : 'resize')}
                    className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95 ${
                      activeTool === 'resize' ? 'bg-amber-500 text-black' : 'bg-zinc-700 text-white'
                    }`}
                  >
                    <Scaling size={11} />
                    <span>{activeTool === 'resize' ? 'Resize On' : 'Resize'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTool(activeTool === 'rotate' ? 'move' : 'rotate')}
                    className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95 ${
                      activeTool === 'rotate' ? 'bg-emerald-500 text-black' : 'bg-zinc-700 text-white'
                    }`}
                  >
                    <RotateCw size={11} />
                    <span>{activeTool === 'rotate' ? 'Rotate On' : 'Rotate'}</span>
                  </button>
                  {selectedBrick && (
                    <>
                      <button
                        type="button"
                        onClick={() => onFocusBrick(selectedBrick.id)}
                        className="px-2 py-1 rounded bg-zinc-700 text-white text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <Crosshair size={11} />
                        <span>Focus</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateBrick(selectedBrick.id)}
                        className="px-2 py-1 rounded bg-zinc-700 text-white text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <Copy size={11} />
                        <span>Clone</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBrick(selectedBrick.id)}
                        className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <Trash2 size={11} />
                        <span>Del</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={openPublishModal}
                    className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
                  >
                    <UploadCloud size={11} />
                    <span>Publish</span>
                  </button>
                </div>
              </div>
            )}

            {/* Studio Camera Hint */}
            <div className="absolute bottom-2 left-2 z-10 pointer-events-none hidden lg:block">
              <span className="bg-black/65 text-zinc-200 text-[10px] px-2 py-0.5 rounded border border-white/10">
                {simState === 'edit'
                  ? activeTool === 'rotate'
                    ? 'Drag Red/Green/Blue Rings (Shift = 1° Fine) · R/T Hotkeys · Right-Drag Orbit'
                    : 'WASD/QE Pan · Right-Drag Orbit · R/T Rotate Part · Click Part to Select'
                  : simState === 'run'
                  ? 'Physics Running · Press Stop to Restore Build'
                  : 'Play Solo Active · Press Stop to Return to Edit'}
              </span>
            </div>
          </div>

          {/* Bottom Output & Command Bar (Desktop) */}
          {showOutput && (
            <div className={`hidden lg:flex flex-col h-36 border-t shrink-0 ${panelBg}`}>
              <div className={`px-2.5 py-1 border-b text-[11px] font-bold flex items-center justify-between ${panelHeaderBg}`}>
                <span>Output</span>
                <div className="flex items-center gap-2">
                  <button onClick={onClearLogs} className="text-[10px] hover:underline opacity-80">Clear</button>
                  <button onClick={() => setShowOutput(false)} className="opacity-70 hover:opacity-100">
                    <X size={12} />
                  </button>
                </div>
              </div>
              {renderOutputContent()}
            </div>
          )}
        </div>

        {/* Right Pane: Explorer & Properties (Desktop, resizable width) */}
        {showExplorer && (
          <aside className={`hidden lg:flex flex-col ${wideSidebars ? 'w-76' : 'w-64'} border-l shrink-0 transition-all ${panelBg}`}>
            <div className="flex-1 flex flex-col min-h-0 border-b border-black/15">
              <div className={`px-2.5 py-1 border-b text-[11px] font-bold flex items-center justify-between ${panelHeaderBg}`}>
                <span>Explorer</span>
                <button onClick={() => setShowExplorer(false)} className="opacity-70 hover:opacity-100">
                  <X size={12} />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">{renderExplorerContent()}</div>
            </div>

            <div className="h-[54%] flex flex-col min-h-0">
              <div className={`px-2.5 py-1 border-b text-[11px] font-bold ${panelHeaderBg}`}>
                <span>
                  Properties {selectedBrick ? `- ${selectedBrick.name || 'Part'}` : inspectorTarget === 'lighting' ? '- Lighting' : ''}
                </span>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">{renderPropertiesContent()}</div>
            </div>
          </aside>
        )}

        {/* Mobile/Tablet Resizable Studio Drawer Sheet */}
        {mobileDrawer !== 'none' && (
          <div
            className={`lg:hidden absolute inset-x-0 bottom-0 z-30 border-t shadow-2xl flex flex-col transition-all ${
              mobileDrawerSize === 'sm'
                ? 'h-[38%]'
                : mobileDrawerSize === 'lg'
                ? 'h-[76%]'
                : 'h-[55%]'
            } ${panelBg}`}
          >
            <div className={`px-3 py-1.5 border-b text-xs font-bold flex items-center justify-between ${panelHeaderBg}`}>
              <span className="capitalize">
                {mobileDrawer === 'toolbox' ? 'Toolbox (2004–2015)' : mobileDrawer}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setMobileDrawerSize(prev => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'))
                  }
                  className="px-1.5 py-0.5 rounded bg-black/15 hover:bg-black/25 text-[10px] flex items-center gap-1"
                  title="Resize mobile Studio panel"
                >
                  {mobileDrawerSize === 'lg' ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                  <span>{mobileDrawerSize === 'sm' ? '38%' : mobileDrawerSize === 'md' ? '55%' : '76%'}</span>
                </button>
                <button onClick={() => setMobileDrawer('none')} className="p-0.5 rounded hover:bg-black/15">
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {mobileDrawer === 'toolbox' && renderToolboxContent()}
              {mobileDrawer === 'explorer' && renderExplorerContent()}
              {mobileDrawer === 'properties' && renderPropertiesContent()}
              {mobileDrawer === 'output' && renderOutputContent()}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Studio Pane Switcher Bar */}
      <div className={`lg:hidden flex items-center border-t text-[11px] font-bold shrink-0 ${panelBg}`}>
        {[
          { id: 'toolbox', label: 'Toolbox', icon: <Boxes size={13} /> },
          { id: 'explorer', label: `Explorer (${bricks.length})`, icon: <FolderTree size={13} /> },
          { id: 'properties', label: 'Properties', icon: <Sliders size={13} /> },
          { id: 'output', label: 'Output', icon: <Terminal size={13} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMobileDrawer(mobileDrawer === tab.id ? 'none' : (tab.id as MobileDrawerTab))}
            className={`flex-1 py-2.5 flex items-center justify-center gap-1 border-r last:border-r-0 border-black/10 transition ${
              mobileDrawer === tab.id ? 'bg-[#0078d7] text-white' : ''
            }`}
          >
            {tab.icon}
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Publish to DOLOX Modal */}
      {isPublishOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3">
          <div className={`w-full max-w-lg rounded-lg border-2 shadow-2xl overflow-hidden ${panelBg}`}>
            <div className={`px-4 py-2.5 border-b flex items-center justify-between ${panelHeaderBg}`}>
              <div className="flex items-center gap-2 font-black text-sm">
                <UploadCloud size={16} />
                <span>Publish Place to DOLOX ({year})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsPublishOpen(false)}
                className="p-0.5 rounded hover:bg-black/20"
              >
                <X size={16} />
              </button>
            </div>

            {publishedResult ? (
              <div className="p-5 space-y-4 text-xs">
                <div className="flex items-start gap-3 bg-emerald-600/15 border border-emerald-500/40 rounded-lg p-3">
                  <CheckCircle2 size={22} className="text-emerald-500 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="font-black text-sm">
                      &quot;{publishedResult.title}&quot; is now live on DOLOX!
                    </div>
                    <div className="opacity-80">
                      {publishedResult.genre} · {publishedResult.bricks.length} parts · {publishedResult.year} Edition
                    </div>
                    <div className="text-[11px] opacity-75">
                      Anyone can launch it from the DOLOX Games page, open the direct play link, or join your multiplayer room.
                    </div>
                  </div>
                </div>

                {publishedResult.thumbnailDataUrl && (
                  <div className="rounded-lg border border-black/20 overflow-hidden bg-black/10">
                    <img
                      src={publishedResult.thumbnailDataUrl}
                      alt={publishedResult.title}
                      className="w-full h-36 object-cover"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {onPlayPublishedGame && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsPublishOpen(false);
                        onPlayPublishedGame(publishedResult.id);
                      }}
                      className="px-3 py-2 rounded bg-[#0078d7] hover:bg-[#0063b1] text-white font-bold flex items-center justify-center gap-1.5"
                    >
                      <Play size={13} fill="white" />
                      <span>Play Published</span>
                    </button>
                  )}
                  {onHostPublishedGame && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsPublishOpen(false);
                        onHostPublishedGame(publishedResult.id);
                      }}
                      className="px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1.5"
                    >
                      <Users size={13} />
                      <span>Host With Friends</span>
                    </button>
                  )}
                  {onCopyGameLink && (
                    <button
                      type="button"
                      onClick={() => onCopyGameLink(publishedResult.id)}
                      className={`px-3 py-2 rounded border font-bold flex items-center justify-center gap-1.5 ${btnSurface}`}
                    >
                      <Share2 size={13} />
                      <span>Copy Play Link</span>
                    </button>
                  )}
                  {onViewGamesWebsite && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsPublishOpen(false);
                        onViewGamesWebsite();
                      }}
                      className={`px-3 py-2 rounded border font-bold flex items-center justify-center gap-1.5 ${btnSurface}`}
                    >
                      <Globe size={13} />
                      <span>View on Website</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmPublish} className="p-4 space-y-3 text-xs">
                {editingPublishedGame && (
                  <div className="grid grid-cols-2 gap-2 p-2 rounded border border-black/15 bg-black/5">
                    <button
                      type="button"
                      onClick={() => setPubMode('update')}
                      className={`px-2.5 py-1.5 rounded border text-[11px] font-bold ${
                        pubMode === 'update' ? activeBtnSurface : btnSurface
                      }`}
                    >
                      Update Existing Place
                    </button>
                    <button
                      type="button"
                      onClick={() => setPubMode('new')}
                      className={`px-2.5 py-1.5 rounded border text-[11px] font-bold ${
                        pubMode === 'new' ? activeBtnSurface : btnSurface
                      }`}
                    >
                      Publish as New Place
                    </button>
                  </div>
                )}

                <div>
                  <label className="block font-bold mb-1">Place Title *</label>
                  <input
                    type="text"
                    required
                    maxLength={48}
                    value={pubTitle}
                    onChange={(e) => setPubTitle(e.target.value)}
                    placeholder="My Epic Obby or Brickbattle Arena"
                    className={`w-full px-2.5 py-1.5 rounded border text-xs ${inputSurface}`}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Description</label>
                  <textarea
                    rows={3}
                    maxLength={240}
                    value={pubDesc}
                    onChange={(e) => setPubDesc(e.target.value)}
                    placeholder="Tell players how to play your game..."
                    className={`w-full px-2.5 py-1.5 rounded border text-xs resize-none ${inputSurface}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Genre</label>
                    <select
                      value={pubGenre}
                      onChange={(e) => setPubGenre(e.target.value as GameGenre)}
                      className={`w-full px-2 py-1.5 rounded border text-xs ${inputSurface}`}
                    >
                      {GAME_GENRES.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Baseplate Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={pubBaseplate}
                        onChange={(e) => {
                          setPubBaseplate(e.target.value);
                          onUpdateBaseplateColor(e.target.value);
                        }}
                        className="w-10 h-8 rounded border border-black/20 cursor-pointer"
                      />
                      <span className="font-mono text-[11px] opacity-80">{pubBaseplate}</span>
                    </div>
                  </div>
                </div>

                {/* 2012-2015 Game Picture Upload OR Live Build Preview Strip */}
                {supportsPictureUpload ? (
                  <div className="rounded border border-black/20 p-2.5 space-y-2 bg-black/5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[11px]">
                        Game Picture / Thumbnail (2012–2015)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <label
                          className={`px-2 py-1 rounded border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${btnSurface}`}
                        >
                          <ImagePlus size={12} />
                          <span>Upload Picture...</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              try {
                                const dataUrl = await processUploadedImageFile(file, 480, 270, false);
                                setPubThumbnail(dataUrl);
                              } catch {
                                // Ignore corrupt image
                              }
                            }}
                          />
                        </label>
                        {onCaptureViewportThumbnail && (
                          <button
                            type="button"
                            onClick={() => {
                              const snap = onCaptureViewportThumbnail();
                              if (snap) setPubThumbnail(snap);
                            }}
                            className={`px-2 py-1 rounded border text-[11px] font-bold flex items-center gap-1 ${btnSurface}`}
                          >
                            <Camera size={12} />
                            <span>Snap 3D View</span>
                          </button>
                        )}
                        {pubThumbnail && (
                          <button
                            type="button"
                            onClick={() => setPubThumbnail(undefined)}
                            className="px-2 py-1 rounded border border-red-400/50 text-red-500 text-[11px] font-bold hover:bg-red-500/10"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className="w-28 h-16 rounded border border-black/30 overflow-hidden shrink-0 flex flex-col justify-end"
                        style={{ backgroundColor: lighting.skyColor }}
                      >
                        {pubThumbnail ? (
                          <img src={pubThumbnail} alt="Game Thumbnail" className="w-full h-full object-cover" />
                        ) : (
                          <div className="h-4 w-full" style={{ backgroundColor: pubBaseplate }} />
                        )}
                      </div>
                      <div className="text-[11px] space-y-0.5">
                        <div className="font-bold">{bricks.length} Workspace Parts</div>
                        <div className="opacity-75">
                          {pubThumbnail
                            ? 'Custom picture ready — appears on Games page & Home feed!'
                            : 'Upload any PNG/JPG picture or click Snap 3D View.'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded border border-black/15 p-2.5 flex items-center justify-between gap-3 bg-black/5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-14 h-10 rounded border border-black/30 flex flex-col justify-end overflow-hidden shrink-0"
                        style={{ backgroundColor: lighting.skyColor }}
                      >
                        <div className="h-3.5 w-full" style={{ backgroundColor: pubBaseplate }} />
                      </div>
                      <div className="text-[11px] space-y-0.5">
                        <div className="font-bold">{bricks.length} Workspace Parts</div>
                        <div className="opacity-75">
                          DOLOX {year} · Sky {lighting.skyColor} · Custom game picture upload unlocks in 2012–2015
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-black/10">
                  <button
                    type="button"
                    onClick={() => setIsPublishOpen(false)}
                    className={`px-3 py-1.5 rounded border font-bold ${btnSurface}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPublishing || !pubTitle.trim()}
                    className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black flex items-center gap-1.5 shadow"
                  >
                    <UploadCloud size={14} />
                    <span>
                      {isPublishing
                        ? 'Publishing...'
                        : pubMode === 'update' && editingPublishedGame
                        ? 'Save & Update Game'
                        : 'Publish Game Now'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Publish Toolbox Model Modal (Studio Selection, Full Build, or PC File) */}
      {onPublishToolboxModel && (
        <PublishToolboxModelModal
          isOpen={isPublishModelOpen}
          onClose={() => setIsPublishModelOpen(false)}
          year={year}
          inStudio={true}
          initialSource={publishModelInitialSource}
          selectedBrick={selectedBrick}
          bricks={bricks}
          selectedColor={selectedColor}
          selectedSurface={selectedSurface}
          isAnchored={isAnchored}
          onCaptureViewportThumbnail={onCaptureViewportThumbnail}
          onPublishModel={async (input) => {
            const saved = await onPublishToolboxModel(input);
            if (saved) {
              setToolboxCategory('published');
              setToolboxPage(0);
            }
            return saved;
          }}
          onViewCatalogModels={onViewCatalogModels}
        />
      )}

      {/* 2007-2015 Toolbox Lua Script Viewer & Editor Modal */}
      {activeScriptAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3">
          <div className="w-full max-w-2xl rounded-lg overflow-hidden bg-[#1e1e24] border border-zinc-700 text-white shadow-2xl flex flex-col max-h-[85vh]">
            <div className="px-3 py-2 bg-violet-700 border-b border-violet-900 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="font-black text-xs sm:text-sm truncate">
                  {activeScriptAsset.name}
                </div>
                <div className="text-[10px] text-violet-100 truncate">
                  By {activeScriptAsset.creator} · Year {activeScriptAsset.year} · {activeScriptAsset.description}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveScriptAsset(null)}
                className="px-2 py-1 rounded bg-black/25 hover:bg-black/40 text-xs font-bold shrink-0 cursor-pointer"
              >
                Close
              </button>
            </div>
            <textarea
              value={scriptCodeDraft}
              onChange={(e) => setScriptCodeDraft(e.target.value)}
              spellCheck={false}
              className="flex-1 min-h-[260px] w-full p-3 bg-[#141418] text-emerald-300 font-mono text-xs leading-relaxed outline-none resize-none"
            />
            <div className="px-3 py-2 bg-[#25252d] border-t border-zinc-700 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(scriptCodeDraft);
                    setScriptCopied(true);
                    window.setTimeout(() => setScriptCopied(false), 1800);
                  }}
                  className="px-3 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-bold cursor-pointer"
                >
                  {scriptCopied ? 'Copied!' : 'Copy Lua'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([scriptCodeDraft], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${activeScriptAsset.name.replace(/[^a-zA-Z0-9_-]+/g, '_')}.lua`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                  }}
                  className="px-3 py-1.5 rounded bg-[#0074bd] hover:bg-[#008ae0] text-white text-xs font-bold cursor-pointer"
                >
                  Download .lua
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onInsertToolboxAsset) {
                    onInsertToolboxAsset({ ...activeScriptAsset, scriptCode: undefined });
                  } else {
                    activeScriptAsset.parts.forEach(p => onInsertBrick(p));
                  }
                  setActiveScriptAsset(null);
                }}
                className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
              >
                Insert Script Part into Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      <AppDownloadsModal
        isOpen={isStudioDownloadOpen}
        onClose={() => setIsStudioDownloadOpen(false)}
        initialTab="studio"
        defaultYear={year}
      />
    </div>
  );
};
