import React, { useEffect, useRef, useState } from 'react';
import {
  BrickInstance,
  PublishedToolboxModel,
  RobloxYear,
  SurfaceType,
  ToolboxModelCategory
} from '../types/roblox';
import { normalizeToolboxModelParts } from '../utils/toolboxModelsStorage';
import {
  downloadSamplePcModelTemplate,
  exportToolboxModelToPcFile,
  parsePcToolboxModelFile,
  ParsedPcToolboxModel
} from '../utils/toolboxModelFiles';
import { processUploadedImageFile } from '../utils/customAssetsStorage';
import {
  Boxes,
  Camera,
  CheckCircle2,
  Download,
  FileUp,
  Globe,
  ImagePlus,
  UploadCloud,
  Wrench,
  X
} from 'lucide-react';

export type PublishToolboxModelSource = 'selected' | 'workspace' | 'pc_file';

interface PublishToolboxModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: RobloxYear;
  inStudio?: boolean;
  initialSource?: PublishToolboxModelSource;
  selectedBrick?: BrickInstance | null;
  bricks?: BrickInstance[];
  selectedColor?: string;
  selectedSurface?: SurfaceType;
  isAnchored?: boolean;
  onCaptureViewportThumbnail?: () => string | undefined;
  onPublishModel: (input: {
    name: string;
    description: string;
    category: ToolboxModelCategory;
    previewColor: string;
    thumbnailDataUrl?: string;
    parts: Omit<BrickInstance, 'id'>[];
  }) => Promise<PublishedToolboxModel | null>;
  onInsertPublishedModelInStudio?: (model: PublishedToolboxModel) => void;
  onViewCatalogModels?: () => void;
}

export const PublishToolboxModelModal: React.FC<PublishToolboxModelModalProps> = ({
  isOpen,
  onClose,
  year,
  inStudio = true,
  initialSource,
  selectedBrick = null,
  bricks = [],
  selectedColor = '#0d69ac',
  selectedSurface = 'studs',
  isAnchored = true,
  onCaptureViewportThumbnail,
  onPublishModel,
  onInsertPublishedModelInStudio,
  onViewCatalogModels
}) => {
  const [source, setSource] = useState<PublishToolboxModelSource>('pc_file');
  const [modelTitle, setModelTitle] = useState('');
  const [modelDesc, setModelDesc] = useState('');
  const [modelCategory, setModelCategory] = useState<ToolboxModelCategory>('models');
  const [modelColor, setModelColor] = useState(selectedColor);
  const [modelThumbnail, setModelThumbnail] = useState<string | undefined>(undefined);
  const [objScale, setObjScale] = useState<number>(6);
  const [pcParsed, setPcParsed] = useState<ParsedPcToolboxModel | null>(null);
  const [pcFileName, setPcFileName] = useState<string>('');
  const [pcError, setPcError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedResult, setPublishedResult] = useState<PublishedToolboxModel | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastPcFileRef = useRef<File | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPublishedResult(null);
    setPcError(null);
    setDownloadedNotice(null);

    const resolvedSource: PublishToolboxModelSource =
      initialSource ||
      (!inStudio ? 'pc_file' : selectedBrick ? 'selected' : 'workspace');

    setSource(resolvedSource);
    setPcParsed(null);
    setPcFileName('');
    lastPcFileRef.current = null;

    if (resolvedSource === 'selected' && selectedBrick) {
      setModelTitle(selectedBrick.name ? `${selectedBrick.name} Model` : `Custom ${year} Part`);
      setModelDesc(`Published Toolbox Model from DOLOX Studio (${year}).`);
      setModelColor(selectedBrick.color || selectedColor);
    } else if (resolvedSource === 'workspace') {
      setModelTitle(`Custom ${year} Model`);
      setModelDesc(`Published Toolbox Model from DOLOX Studio (${year}).`);
      setModelColor(bricks[0]?.color || selectedColor);
    } else {
      setModelTitle('');
      setModelDesc('');
      setModelColor(selectedColor);
    }

    setModelCategory('models');
    setModelThumbnail(inStudio ? onCaptureViewportThumbnail?.() : undefined);
  }, [isOpen, inStudio, initialSource, selectedBrick, bricks, selectedColor, year, onCaptureViewportThumbnail]);

  if (!isOpen) return null;

  const isDarkStudio = inStudio && year >= 2013;
  const panelBg = isDarkStudio
    ? 'bg-[#2d2d30] text-[#f1f1f1] border-[#434346]'
    : 'bg-white text-[#111827] border-[#7e95b0]';
  const headerBg = isDarkStudio
    ? 'bg-[#252526] text-white border-[#3e3e42]'
    : 'bg-[#005fb8] text-white border-[#004488]';
  const btnSurface = isDarkStudio
    ? 'bg-[#3e3e42] hover:bg-[#4e4e52] border-[#55555a] text-[#f1f1f1]'
    : 'bg-[#f4f7fb] hover:bg-[#e5edf6] border-[#cbd5e1] text-[#111827]';
  const activeBtnSurface = isDarkStudio
    ? 'bg-[#007acc] border-[#1c97ea] text-white'
    : 'bg-[#005fb8] border-[#004488] text-white';
  const inputSurface = isDarkStudio
    ? 'bg-[#1e1e1e] border-[#3e3e42] text-white'
    : 'bg-white border-[#94a3b8] text-[#111827]';

  const handlePcFileSelect = async (file: File, nextScale = objScale) => {
    setPcError(null);
    lastPcFileRef.current = file;
    try {
      const parsed = await parsePcToolboxModelFile(file, {
        defaultColor: modelColor,
        defaultSurface: selectedSurface,
        objScale: nextScale
      });
      setPcParsed(parsed);
      setPcFileName(file.name);
      setModelTitle(parsed.suggestedName);
      setModelDesc(parsed.suggestedDesc);
      setModelCategory(parsed.suggestedCategory);
      setModelColor(parsed.previewColor);
    } catch (err) {
      setPcParsed(null);
      setPcFileName(file.name);
      setPcError(err instanceof Error ? err.message : 'Unable to parse PC model file.');
    }
  };

  const handleObjScaleOrColorChange = (nextScale: number, nextColor: string) => {
    setObjScale(nextScale);
    setModelColor(nextColor);
    if (pcParsed && pcParsed.fileFormat === 'obj' && lastPcFileRef.current) {
      void parsePcToolboxModelFile(lastPcFileRef.current, {
        defaultColor: nextColor,
        defaultSurface: selectedSurface,
        objScale: nextScale
      })
        .then(updated => setPcParsed(updated))
        .catch(() => {});
    }
  };

  const handleDownloadTemplate = (fmt: 'obj' | 'rbxmx' | 'json') => {
    downloadSamplePcModelTemplate(fmt);
    const names = {
      obj: 'Dolox_Pyramid_Model_Template.obj',
      rbxmx: 'Dolox_Watchtower_Template.rbxmx',
      json: 'Dolox_Arch_Template.dolox-model.json'
    };
    setDownloadedNotice(`Saved "${names[fmt]}" to your PC Downloads!`);
  };

  const handleExportCurrentToPc = () => {
    const rawTarget =
      source === 'selected' && selectedBrick
        ? [selectedBrick]
        : source === 'workspace' && bricks.length > 0
        ? bricks
        : [];
    const cleanParts =
      source === 'pc_file' && pcParsed
        ? pcParsed.parts
        : normalizeToolboxModelParts(rawTarget);
    if (cleanParts.length === 0) return;
    exportToolboxModelToPcFile(modelTitle.trim() || 'DoloxModel', cleanParts, {
      description: modelDesc.trim(),
      category: modelCategory,
      previewColor: modelColor
    });
    setDownloadedNotice('Exported .dolox-model.json to your PC!');
  };

  const resolvePartsToPublish = (): Omit<BrickInstance, 'id'>[] => {
    if (source === 'pc_file') {
      if (!pcParsed) return [];
      if (pcParsed.fileFormat === 'obj') {
        return pcParsed.parts.map(p => ({ ...p, color: modelColor }));
      }
      return pcParsed.parts;
    }

    const targetBricks =
      source === 'selected' && selectedBrick
        ? [selectedBrick]
        : bricks.length > 0
        ? bricks
        : [
            {
              id: 'fallback_model_part',
              name: modelTitle.trim() || 'Custom Part',
              x: 0,
              y: 1,
              z: 0,
              sizeX: 4,
              sizeY: 2,
              sizeZ: 4,
              color: modelColor,
              surface: selectedSurface,
              anchored: isAnchored
            }
          ];
    return normalizeToolboxModelParts(targetBricks);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPublishing) return;
    setPcError(null);

    if (source === 'pc_file' && !pcParsed) {
      setPcError('Please select a .OBJ, .RBXMX, or .JSON model file from your PC first.');
      return;
    }

    const parts = resolvePartsToPublish();
    if (parts.length === 0) {
      setPcError('No bricks or mesh parts found to publish.');
      return;
    }

    const finalName = modelTitle.trim() || pcParsed?.suggestedName || 'Player Model';
    setIsPublishing(true);
    try {
      const saved = await onPublishModel({
        name: finalName,
        description: modelDesc.trim() || `Published Toolbox Model (${parts.length} parts)`,
        category: modelCategory,
        previewColor: modelColor,
        thumbnailDataUrl: modelThumbnail,
        parts
      });
      if (saved) {
        setPublishedResult(saved);
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const currentPartsPreviewCount =
    source === 'pc_file'
      ? pcParsed?.parts.length || 0
      : source === 'selected' && selectedBrick
      ? 1
      : bricks.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3">
      <div className={`w-full max-w-lg rounded-lg border-2 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${panelBg}`}>
        <div className={`px-4 py-2.5 border-b flex items-center justify-between shrink-0 ${headerBg}`}>
          <div className="flex items-center gap-2 font-black text-sm">
            <Boxes size={16} />
            <span>Publish Toolbox Model ({year})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-0.5 rounded hover:bg-black/20"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 text-xs space-y-3">
          {publishedResult ? (
            <div className="space-y-4 py-1">
              <div className="flex items-start gap-3 bg-emerald-600/15 border border-emerald-500/40 rounded-lg p-3">
                <CheckCircle2 size={22} className="text-emerald-500 shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="font-black text-sm">
                    &quot;{publishedResult.name}&quot; Published to Toolbox!
                  </div>
                  <div className="opacity-80">
                    {publishedResult.parts.length} part(s) · {publishedResult.category} · {publishedResult.year}
                  </div>
                  <div className="text-[11px] opacity-75">
                    Every player can now see and insert this model inside Studio Toolbox, Homepage, and Website Catalog.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    exportToolboxModelToPcFile(publishedResult.name, publishedResult.parts, {
                      description: publishedResult.description,
                      category: publishedResult.category,
                      previewColor: publishedResult.previewColor
                    })
                  }
                  className={`px-3 py-1.5 rounded border font-bold flex items-center gap-1 ${btnSurface}`}
                >
                  <Download size={13} />
                  <span>Save .JSON to PC</span>
                </button>
                {onInsertPublishedModelInStudio && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInsertPublishedModelInStudio(publishedResult);
                    }}
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1"
                  >
                    <Wrench size={13} />
                    <span>Insert in Studio</span>
                  </button>
                )}
                {onViewCatalogModels && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewCatalogModels();
                    }}
                    className="px-3 py-1.5 rounded bg-[#0070d6] hover:bg-[#005fb8] text-white font-bold flex items-center gap-1"
                  >
                    <Globe size={13} />
                    <span>See in Catalog</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className={`px-3 py-1.5 rounded border font-bold ${btnSurface}`}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Source selector (Studio gives all 3; Website opens on PC File) */}
              <div>
                <label className="block font-bold mb-1">Model Source</label>
                <div className={`grid gap-1.5 ${inStudio ? 'grid-cols-3' : 'grid-cols-1'}`}>
                  {inStudio && (
                    <>
                      <button
                        type="button"
                        disabled={!selectedBrick}
                        onClick={() => {
                          setSource('selected');
                          setPcError(null);
                        }}
                        className={`px-2 py-1.5 rounded border text-[11px] font-bold disabled:opacity-40 truncate ${
                          source === 'selected' ? activeBtnSurface : btnSurface
                        }`}
                      >
                        Selected Part
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSource('workspace');
                          setPcError(null);
                        }}
                        className={`px-2 py-1.5 rounded border text-[11px] font-bold truncate ${
                          source === 'workspace' ? activeBtnSurface : btnSurface
                        }`}
                      >
                        Full Build ({bricks.length})
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSource('pc_file');
                      setPcError(null);
                    }}
                    className={`px-2 py-1.5 rounded border text-[11px] font-bold flex items-center justify-center gap-1 truncate ${
                      source === 'pc_file' ? activeBtnSurface : btnSurface
                    }`}
                  >
                    <FileUp size={12} />
                    <span>PC File (.OBJ / .RBXMX / .JSON)</span>
                  </button>
                </div>
              </div>

              {/* PC File Upload & Templates Section */}
              {source === 'pc_file' && (
                <div className="space-y-2.5 rounded-lg border border-[#5f89ba]/45 bg-black/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-[11px]">
                      Download Starter Model File to PC (Optional)
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadTemplate('obj')}
                        className={`px-2 py-1 rounded border text-[10px] font-bold flex items-center gap-1 ${btnSurface}`}
                      >
                        <Download size={10} /> .OBJ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadTemplate('rbxmx')}
                        className={`px-2 py-1 rounded border text-[10px] font-bold flex items-center gap-1 ${btnSurface}`}
                      >
                        <Download size={10} /> .RBXMX
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadTemplate('json')}
                        className={`px-2 py-1 rounded border text-[10px] font-bold flex items-center gap-1 ${btnSurface}`}
                      >
                        <Download size={10} /> .JSON
                      </button>
                    </div>
                  </div>

                  {downloadedNotice && (
                    <div className="rounded border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 px-2.5 py-1 text-[11px] font-semibold">
                      {downloadedNotice}
                    </div>
                  )}

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void handlePcFileSelect(file);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-3.5 text-center cursor-pointer transition ${
                      isDragging
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-[#5f89ba]/60 hover:border-[#0070d6] bg-black/5'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".obj,.rbxmx,.rbxm,.json,.xml"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) void handlePcFileSelect(file);
                      }}
                    />
                    <FileUp size={20} className="mx-auto mb-1 text-[#0070d6]" />
                    <div className="font-bold text-xs">
                      {pcFileName ? `Selected: ${pcFileName}` : 'Click or Drop Model File from Your PC'}
                    </div>
                    <div className="text-[10px] opacity-75 mt-0.5">
                      Supports Wavefront 3D (.OBJ), Roblox XML (.RBXMX), and DOLOX Model (.JSON)
                    </div>
                  </div>

                  {pcParsed && (
                    <div className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 flex flex-wrap items-center justify-between gap-2">
                      <span>{pcParsed.summary}</span>
                      <span>Ready to publish</span>
                    </div>
                  )}

                  {pcParsed?.fileFormat === 'obj' && (
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-[11px] font-bold">.OBJ World Size ({objScale} studs)</span>
                      <input
                        type="range"
                        min={2}
                        max={16}
                        step={1}
                        value={objScale}
                        onChange={(e) => handleObjScaleOrColorChange(Number(e.target.value), modelColor)}
                        className="w-40"
                      />
                    </div>
                  )}
                </div>
              )}

              {pcError && (
                <div className="rounded border border-red-400 bg-red-500/15 text-red-600 px-3 py-1.5 text-[11px] font-semibold">
                  {pcError}
                </div>
              )}

              {/* Name & Description */}
              <div>
                <label className="block font-bold mb-1">Model Name *</label>
                <input
                  type="text"
                  required
                  maxLength={48}
                  value={modelTitle}
                  onChange={(e) => setModelTitle(e.target.value)}
                  placeholder="My Classic Tower or 3D Prop"
                  className={`w-full px-2.5 py-1.5 rounded border text-xs ${inputSurface}`}
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <input
                  type="text"
                  maxLength={160}
                  value={modelDesc}
                  onChange={(e) => setModelDesc(e.target.value)}
                  placeholder="Describe your Toolbox model..."
                  className={`w-full px-2.5 py-1.5 rounded border text-xs ${inputSurface}`}
                />
              </div>

              {/* Category + Color + Picture */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Toolbox Category</label>
                  <select
                    value={modelCategory}
                    onChange={(e) => setModelCategory(e.target.value as ToolboxModelCategory)}
                    className={`w-full px-2 py-1.5 rounded border text-xs ${inputSurface}`}
                  >
                    <option value="models">Models</option>
                    <option value="buildings">Buildings</option>
                    <option value="obby">Obby</option>
                    <option value="brickbattle">Brickbattle</option>
                    <option value="parts">Parts</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Swatch / Mesh Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={modelColor}
                      onChange={(e) => handleObjScaleOrColorChange(objScale, e.target.value)}
                      className="w-10 h-8 rounded border border-black/20 cursor-pointer"
                    />
                    <span className="font-mono text-[11px] opacity-80">{modelColor}</span>
                  </div>
                </div>
              </div>

              {/* Thumbnail / Preview Row */}
              <div className="rounded border border-black/15 p-2 bg-black/5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-12 h-9 rounded border border-black/30 overflow-hidden shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: modelColor }}
                  >
                    {modelThumbnail ? (
                      <img src={modelThumbnail} alt="Model Thumbnail" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[9px] font-black text-white">3D</span>
                    )}
                  </div>
                  <div className="text-[10px] truncate">
                    <div className="font-bold">
                      {currentPartsPreviewCount} part(s) ready
                    </div>
                    <div className="opacity-70">Visible to all players</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <label className={`px-2 py-1 rounded border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${btnSurface}`}>
                    <ImagePlus size={11} />
                    <span>Pic</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const dataUrl = await processUploadedImageFile(file, 320, 240, false);
                          setModelThumbnail(dataUrl);
                        } catch {
                          // Ignore bad image
                        }
                      }}
                    />
                  </label>
                  {inStudio && onCaptureViewportThumbnail && (
                    <button
                      type="button"
                      onClick={() => {
                        const snap = onCaptureViewportThumbnail();
                        if (snap) setModelThumbnail(snap);
                      }}
                      className={`px-2 py-1 rounded border text-[10px] font-bold flex items-center gap-1 ${btnSurface}`}
                    >
                      <Camera size={11} />
                      <span>Snap</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10">
                {inStudio && (source !== 'pc_file' || pcParsed) ? (
                  <button
                    type="button"
                    onClick={handleExportCurrentToPc}
                    className={`px-2.5 py-1.5 rounded border text-[11px] font-bold flex items-center gap-1 ${btnSurface}`}
                    title="Download this model to your PC as a .dolox-model.json file"
                  >
                    <Download size={12} />
                    <span>Save to PC (.JSON)</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`px-3 py-1.5 rounded border font-bold ${btnSurface}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPublishing || (source === 'pc_file' && !pcParsed) || !modelTitle.trim()}
                    className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black flex items-center gap-1.5 shadow"
                  >
                    <UploadCloud size={14} />
                    <span>
                      {isPublishing
                        ? 'Publishing...'
                        : source === 'pc_file'
                        ? 'Publish PC File Model'
                        : 'Publish to Toolbox'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
