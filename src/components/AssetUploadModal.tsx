import React, { useMemo, useState } from 'react';
import {
  CustomAssetCategory,
  CustomAssetItem,
  CustomGearStyle,
  CustomHairStyle,
  CustomHatStyle,
  CustomMeshPreset,
  RobloxYear
} from '../types/roblox';
import { isCustomAssetUploadSupportedYear } from '../data/robloxHistory';
import {
  GEAR_STYLE_DEFS,
  HAIR_STYLE_DEFS,
  HAT_STYLE_DEFS,
  getGearStyleDef,
  getHairStyleDef,
  getHatStyleDef,
  groupStyleDefs
} from '../data/customModelStyles';
import {
  clampAssetPrice,
  processUploadedImageFile,
  processUploadedObjFile,
  UploadCustomAssetInput
} from '../utils/customAssetsStorage';
import {
  ASSET_TEMPLATE_INFO,
  downloadAssetTemplateToPc,
  renderTemplatePngDataUrl
} from '../utils/assetTemplates';
import {
  X,
  UploadCloud,
  Shirt,
  Image as ImageIcon,
  Box,
  Crown,
  Sparkles,
  CheckCircle2,
  FileCode,
  Download,
  FolderUp,
  Coins,
  Sword,
  Smile,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface AssetUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: RobloxYear;
  creatorName: string;
  creatorId?: string;
  initialCategory?: CustomAssetCategory;
  onUploadAsset: (
    input: UploadCustomAssetInput,
    equipImmediately: boolean
  ) => Promise<CustomAssetItem | null>;
}

const CATEGORIES: { id: CustomAssetCategory; label: string; desc: string }[] = [
  { id: 'shirt', label: 'Shirt', desc: 'Download the 585×559 R6 Shirt template to your PC, paint it, and upload it back to wrap onto your torso.' },
  { id: 'tshirt', label: 'T-Shirt', desc: 'Download the 256×256 T-Shirt template or upload any transparent PNG/JPG decal for your front chest.' },
  { id: 'pants', label: 'Pants', desc: 'Download the 585×559 R6 Pants template to your PC, paint it, and upload it back to wear on both legs.' },
  { id: 'mesh', label: 'Mesh (.obj / 3D)', desc: 'Download the .OBJ + UV texture templates to your PC, edit in Blender, or drop your .OBJ mesh from PC.' },
  { id: 'hat', label: 'Hat', desc: 'Download the Hat UV texture template or upload a custom PNG/JPG hat texture paired with a 3D Hat mesh.' },
  { id: 'hair', label: 'Hair', desc: 'Download the Hair texture template or upload a custom PNG/JPG hair texture paired with a 3D Hair style.' },
  { id: 'gear', label: 'Gear', desc: 'Download the Gear skin template or upload a custom PNG/JPG texture paired with a 3D held Gear item.' },
  { id: 'face', label: 'Face', desc: 'Download the 256×256 transparent Face template or upload your own PNG face decal for your avatar head.' }
];

const MESH_PRESETS: { id: CustomMeshPreset; label: string }[] = [
  { id: 'octahedron', label: 'Diamond Crystal' },
  { id: 'sphere', label: 'Orbital Planet' },
  { id: 'wings', label: 'Guardian Wings' },
  { id: 'torus', label: 'Halo Ring' },
  { id: 'cone', label: 'Spike / Horn' },
  { id: 'cylinder', label: 'Cylinder Jet' },
  { id: 'box', label: 'Classic Block' }
];

const HAT_STYLES = HAT_STYLE_DEFS;
const HAIR_STYLES = HAIR_STYLE_DEFS;
const GEAR_STYLES = GEAR_STYLE_DEFS;

export const AssetUploadModal: React.FC<AssetUploadModalProps> = ({
  isOpen,
  onClose,
  year,
  creatorName,
  creatorId,
  initialCategory = 'shirt',
  onUploadAsset
}) => {
  const [category, setCategory] = useState<CustomAssetCategory>(initialCategory);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#0d69ac');
  const [accentColor, setAccentColor] = useState('#f5cd2f');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [meshPreset, setMeshPreset] = useState<CustomMeshPreset>('octahedron');
  const [meshObjText, setMeshObjText] = useState<string | undefined>(undefined);
  const [objFileName, setObjFileName] = useState<string>('');
  const [meshSlot, setMeshSlot] = useState<'Head' | 'Back' | 'Shoulder'>('Head');
  const [hatStyle, setHatStyle] = useState<CustomHatStyle>('cap');
  const [hairStyle, setHairStyle] = useState<CustomHairStyle>('spiky');
  const [gearStyle, setGearStyle] = useState<CustomGearStyle>('sword');
  const [styleSearch, setStyleSearch] = useState('');
  const [priceRobux, setPriceRobux] = useState<number>(0);
  const [priceTix, setPriceTix] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedOk, setUploadedOk] = useState<CustomAssetItem | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setUploadedOk(null);
      setErrorMsg(null);
      setDownloadedNotice(null);
      setStyleSearch('');
    }
  }, [isOpen, initialCategory]);

  React.useEffect(() => {
    setStyleSearch('');
  }, [category]);

  const templatePreviewUrl = useMemo(() => {
    if (typeof document === 'undefined') return '';
    return renderTemplatePngDataUrl(category);
  }, [category]);

  if (!isOpen) return null;

  const isSupportedEra = isCustomAssetUploadSupportedYear(year);
  const activeMeta = CATEGORIES.find(c => c.id === category) || CATEGORIES[0];
  const activeTemplateInfo = ASSET_TEMPLATE_INFO[category];

  const processPcFile = async (file: File) => {
    setErrorMsg(null);
    const lower = file.name.toLowerCase();

    if (lower.endsWith('.obj')) {
      if (category !== 'mesh') {
        setCategory('mesh');
      }
      try {
        const parsed = await processUploadedObjFile(file);
        setMeshObjText(parsed);
        setMeshPreset('custom_obj');
        setObjFileName(file.name);
        if (!name.trim()) {
          setName(file.name.replace(/\.[^.]+$/, '').slice(0, 36));
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to read .obj mesh from PC.');
      }
      return;
    }

    if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(lower)) {
      const targetCategory = category;
      const maxDim = targetCategory === 'shirt' || targetCategory === 'pants' ? 600 : 256;
      try {
        const dataUrl = await processUploadedImageFile(
          file,
          maxDim,
          maxDim,
          targetCategory === 'tshirt' || targetCategory === 'face'
        );
        setImageDataUrl(dataUrl);
        setImageFileName(file.name);
        if (!name.trim()) {
          setName(file.name.replace(/\.[^.]+$/, '').slice(0, 36));
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to process image from PC.');
      }
      return;
    }

    setErrorMsg('Unsupported file type. Choose a PNG/JPG/WebP image or a 3D .OBJ file from your PC.');
  };

  const handlePcFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processPcFile(file);
  };

  const handleObjSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processPcFile(file);
  };

  const handleDropPcFile = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processPcFile(file);
  };

  const handleDownloadCurrentTemplate = (meshPart: 'obj' | 'texture' = 'obj') => {
    const savedName = downloadAssetTemplateToPc(category, meshPart);
    setDownloadedNotice(`Downloaded "${savedName}" to your PC Downloads folder.`);
  };

  const handleDownloadAllTemplates = () => {
    const queue: Array<{ cat: CustomAssetCategory; part?: 'obj' | 'texture' }> = [
      { cat: 'shirt' },
      { cat: 'tshirt' },
      { cat: 'pants' },
      { cat: 'hat' },
      { cat: 'hair' },
      { cat: 'gear' },
      { cat: 'face' },
      { cat: 'mesh', part: 'obj' },
      { cat: 'mesh', part: 'texture' }
    ];
    queue.forEach((item, index) => {
      window.setTimeout(() => {
        downloadAssetTemplateToPc(item.cat, item.part || 'obj');
      }, index * 180);
    });
    setDownloadedNotice('Downloading all 9 Shirt, T-Shirt, Pants, Hat, Hair, Gear, Face & Mesh (.OBJ + PNG) templates to your PC.');
  };

  const submitAsset = async (equipImmediately: boolean) => {
    if (!isSupportedEra) return;
    setErrorMsg(null);
    const cleanName = name.trim() || `My ${activeMeta.label} (${year})`;
    setSubmitting(true);
    try {
      const resolvedImageDataUrl =
        imageDataUrl ||
        (category === 'face' && typeof document !== 'undefined'
          ? renderTemplatePngDataUrl('face')
          : undefined);
      const saved = await onUploadAsset(
        {
          category,
          name: cleanName,
          description: description.trim() || `${activeMeta.label} uploaded from PC by ${creatorName} in DOLOX ${year}.`,
          creator: creatorName,
          creatorId,
          year,
          primaryColor,
          accentColor,
          imageDataUrl: resolvedImageDataUrl,
          meshPreset: category === 'mesh' ? (meshObjText ? 'custom_obj' : meshPreset) : undefined,
          meshObjText: category === 'mesh' ? meshObjText : undefined,
          meshSlot: category === 'mesh' ? meshSlot : undefined,
          hatStyle: category === 'hat' ? hatStyle : undefined,
          hairStyle: category === 'hair' ? hairStyle : undefined,
          gearStyle: category === 'gear' ? gearStyle : undefined,
          priceRobux: clampAssetPrice(priceRobux),
          priceTix: clampAssetPrice(priceTix)
        },
        equipImmediately
      );
      if (saved) {
        setUploadedOk(saved);
        setName('');
        setDescription('');
        setImageDataUrl(undefined);
        setImageFileName('');
        setMeshObjText(undefined);
        setObjFileName('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 pointer-events-auto">
      <div className="w-full max-w-3xl bg-white border-2 border-[#005fb8] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#005fb8] to-[#0074bd] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <UploadCloud size={18} />
            <div>
              <h2 className="text-sm sm:text-base font-black leading-tight">
                DOLOX PC Templates &amp; Upload Studio ({year})
              </h2>
              <p className="text-[11px] text-blue-100">
                2007–2015 Shirt, T-Shirt, Pants, Mesh (.OBJ), Hat, Hair, Gear &amp; Face Templates + PC Upload
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/20 transition"
            aria-label="Close Upload Studio"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-zinc-900 text-xs">
          {!isSupportedEra ? (
            <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 text-amber-900 space-y-1.5">
              <div className="font-black text-sm">
                Custom Templates &amp; PC File Upload Unlocked in 2007–2015
              </div>
              <p className="text-xs leading-relaxed">
                You are currently in <strong>DOLOX {year}</strong>. Switch the Time Machine year to any year from <strong>2007 to 2015</strong> to download templates and publish Shirts, T-Shirts, Pants, 3D Meshes, Hats, Hair, Gear, and Faces for all players to wear.
              </p>
            </div>
          ) : (
            <>
              {/* Category Selector Tabs */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {CATEGORIES.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCategory(c.id);
                      setUploadedOk(null);
                      setErrorMsg(null);
                      setDownloadedNotice(null);
                    }}
                    className={`py-2 px-1.5 rounded-lg border font-bold text-[11px] flex flex-col items-center gap-1 transition ${
                      category === c.id
                        ? 'bg-[#005fb8] border-[#004488] text-white shadow'
                        : 'bg-[#f4f7fb] border-[#cbd5e1] text-zinc-700 hover:bg-[#e8eff8]'
                    }`}
                  >
                    {c.id === 'shirt' && <Shirt size={15} />}
                    {c.id === 'tshirt' && <ImageIcon size={15} />}
                    {c.id === 'pants' && <Shirt size={15} />}
                    {c.id === 'mesh' && <Box size={15} />}
                    {c.id === 'hat' && <Crown size={15} />}
                    {c.id === 'hair' && <Sparkles size={15} />}
                    {c.id === 'gear' && <Sword size={15} />}
                    {c.id === 'face' && <Smile size={15} />}
                    <span className="whitespace-nowrap">{c.id === 'mesh' ? 'Mesh' : c.label}</span>
                  </button>
                ))}
              </div>

              <div className="bg-[#f8fafc] border border-[#d6e0ec] rounded-lg px-3 py-2 text-[11px] text-zinc-600">
                {activeMeta.desc}
              </div>

              {/* Step 1: Download Template to PC */}
              <div className="bg-[#f0f6fd] border border-[#b9d2ee] rounded-lg p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-black text-xs text-[#004488]">
                      Step 1: Download {activeMeta.label} Template to Your PC
                    </div>
                    <div className="text-[11px] text-zinc-600">
                      {activeTemplateInfo.dimensionsLabel} · File: <span className="font-mono">{activeTemplateInfo.filename}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadAllTemplates}
                    className="px-2.5 py-1.5 rounded border border-[#93b7e0] bg-white hover:bg-[#e6f0fc] text-[#004488] font-bold text-[11px] flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download size={13} />
                    <span>Download All Templates</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-[#d3e2f4] rounded-lg p-2.5">
                  <div className="w-24 h-20 rounded border border-zinc-300 bg-[#f8fafc] flex items-center justify-center overflow-hidden shrink-0">
                    {templatePreviewUrl && (
                      <img
                        src={templatePreviewUrl}
                        alt={`${activeMeta.label} Template Preview`}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
                    <div className="font-bold text-zinc-900">{activeTemplateInfo.label}</div>
                    <div className="text-[11px] text-zinc-500">
                      Save the template to your computer, edit it in Paint / Photoshop / Blender, then drop or browse your file below.
                    </div>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                      {category === 'mesh' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDownloadCurrentTemplate('obj')}
                            className="px-3 py-1.5 rounded bg-[#005fb8] hover:bg-[#004b93] text-white font-bold text-[11px] flex items-center gap-1.5 shadow-xs"
                          >
                            <Download size={13} />
                            <span>Download .OBJ Mesh Template</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadCurrentTemplate('texture')}
                            className="px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1.5 shadow-xs"
                          >
                            <Download size={13} />
                            <span>Download Mesh UV Texture (.PNG)</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDownloadCurrentTemplate('obj')}
                          className="px-3 py-1.5 rounded bg-[#005fb8] hover:bg-[#004b93] text-white font-bold text-[11px] flex items-center gap-1.5 shadow-xs"
                        >
                          <Download size={13} />
                          <span>Download {activeMeta.label} Template (.PNG)</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {downloadedNotice && (
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 rounded px-2.5 py-1.5 text-[11px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>{downloadedNotice}</span>
                  </div>
                )}
              </div>

              {uploadedOk && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3 flex items-center justify-between gap-2 text-emerald-900">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-black">
                        Published &quot;{uploadedOk.name}&quot; ({uploadedOk.category}) —{' '}
                        {(uploadedOk.priceRobux || 0) === 0 && (uploadedOk.priceTix || 0) === 0
                          ? 'Free'
                          : [
                              (uploadedOk.priceRobux || 0) > 0 ? `${uploadedOk.priceRobux} R$` : '',
                              (uploadedOk.priceTix || 0) > 0 ? `${uploadedOk.priceTix} Tix` : ''
                            ]
                              .filter(Boolean)
                              .join(' / ')}
                        !
                      </div>
                      <div className="text-[11px] opacity-80">All players can now see, buy &amp; wear it in Catalog, Homepage, and 3D Multiplayer.</div>
                    </div>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-3 py-2 font-semibold">
                  {errorMsg}
                </div>
              )}

              {/* Step 2: Upload Edited File from PC */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Left: Live Visual Preview */}
                <div className="md:col-span-4 bg-[#f0f4f8] border border-[#cbd5e1] rounded-lg p-3 flex flex-col items-center justify-center gap-2">
                  <div
                    className="w-32 h-32 rounded-lg border-2 shadow-inner flex items-center justify-center overflow-hidden relative"
                    style={{
                      backgroundColor:
                        category === 'face'
                          ? '#f5cd2f'
                          : imageDataUrl
                          ? '#ffffff'
                          : primaryColor,
                      borderColor: category === 'face' ? '#ca8a04' : accentColor
                    }}
                  >
                    {imageDataUrl ? (
                      <img
                        src={imageDataUrl}
                        alt="Uploaded PC Asset preview"
                        className={
                          category === 'face'
                            ? 'w-24 h-24 object-contain'
                            : 'w-full h-full object-contain'
                        }
                      />
                    ) : (
                      <div className="text-center font-black text-white drop-shadow px-2">
                        <div className="text-xs uppercase">{category}</div>
                        <div
                          className="text-[10px] px-1.5 py-0.5 rounded mt-1 text-black font-bold"
                          style={{ backgroundColor: accentColor }}
                        >
                          {category === 'mesh'
                            ? objFileName
                              ? 'OBJ READY'
                              : meshPreset.toUpperCase()
                            : category === 'hat'
                            ? getHatStyleDef(hatStyle).label
                            : category === 'hair'
                            ? getHairStyleDef(hairStyle).label
                            : category === 'gear'
                            ? getGearStyleDef(gearStyle).label
                            : category === 'face'
                            ? 'FACE PNG'
                            : `${year}`}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-zinc-700 text-center truncate w-full">
                    {name.trim() || `Custom ${activeMeta.label}`}
                  </div>
                  {category === 'shirt' && imageDataUrl && (
                    <div className="text-[10px] text-[#005fb8] text-center leading-tight">
                      Wraps onto Torso + Left Arm + Right Arm (all sides) — not Left Leg or Right Leg.
                    </div>
                  )}
                  {category === 'pants' && imageDataUrl && (
                    <div className="text-[10px] text-[#005fb8] text-center leading-tight">
                      585×559 R6 Pants templates automatically wrap both legs in 3D.
                    </div>
                  )}
                </div>

                {/* Right: PC File Dropzone & Controls */}
                <div className="md:col-span-8 space-y-3">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingOver(true);
                    }}
                    onDragLeave={() => setIsDraggingOver(false)}
                    onDrop={handleDropPcFile}
                    className={`border-2 border-dashed rounded-lg p-3 transition ${
                      isDraggingOver
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-[#005fb8] bg-[#f4f8fd]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FolderUp size={18} className="text-[#005fb8] shrink-0" />
                        <div className="min-w-0">
                          <div className="font-black text-xs text-[#004488]">
                            Step 2: Upload Edited File from Your PC
                          </div>
                          <div className="text-[11px] text-zinc-600 truncate">
                            {imageFileName
                              ? `Image loaded: ${imageFileName}`
                              : objFileName
                              ? `3D Mesh loaded: ${objFileName}`
                              : 'Drag & drop .PNG, .JPG, or .OBJ here — or browse your PC'}
                          </div>
                        </div>
                      </div>

                      <label className="px-3 py-1.5 rounded bg-[#005fb8] hover:bg-[#004b93] text-white text-[11px] font-bold cursor-pointer shrink-0 shadow-xs">
                        Browse PC Files...
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,.gif,.bmp,.obj,image/*"
                          onChange={handlePcFileInput}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold mb-1">Asset Name *</label>
                      <input
                        type="text"
                        maxLength={48}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={`My ${activeMeta.label}`}
                        className="w-full border border-zinc-300 rounded px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Description</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Optional item description..."
                        className="w-full border border-zinc-300 rounded px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                  </div>

                  {/* Category-Specific 3D Controls */}
                  {category === 'mesh' && (
                    <div className="space-y-2.5 bg-[#f4f7fb] border border-[#cbd5e1] rounded-lg p-2.5">
                      <div>
                        <label className="block font-bold mb-1 flex items-center gap-1">
                          <FileCode size={13} />
                          <span>3D Wavefront .OBJ File from PC (or pick preset shape):</span>
                        </label>
                        <label className="flex items-center justify-between gap-2 border border-dashed border-purple-500 bg-purple-50 hover:bg-purple-100 rounded px-2.5 py-1.5 cursor-pointer transition">
                          <span className="text-[11px] font-semibold text-purple-900 truncate">
                            {objFileName ? `OBJ Loaded: ${objFileName}` : 'Choose .obj 3D Mesh file from PC...'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-purple-600 text-white text-[10px] font-bold shrink-0">
                            Load .OBJ
                          </span>
                          <input
                            type="file"
                            accept=".obj,text/plain"
                            onChange={handleObjSelect}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block font-bold mb-1">3D Mesh Shape</label>
                          <select
                            value={meshPreset}
                            onChange={(e) => {
                              setMeshPreset(e.target.value as CustomMeshPreset);
                              if (e.target.value !== 'custom_obj') {
                                setMeshObjText(undefined);
                                setObjFileName('');
                              }
                            }}
                            className="w-full border border-zinc-300 rounded px-2 py-1 text-xs bg-white"
                          >
                            {objFileName && <option value="custom_obj">Uploaded OBJ ({objFileName})</option>}
                            {MESH_PRESETS.map(mp => (
                              <option key={mp.id} value={mp.id}>{mp.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Attach Slot</label>
                          <select
                            value={meshSlot}
                            onChange={(e) => setMeshSlot(e.target.value as 'Head' | 'Back' | 'Shoulder')}
                            className="w-full border border-zinc-300 rounded px-2 py-1 text-xs bg-white"
                          >
                            <option value="Head">Head (Overhead / Halo)</option>
                            <option value="Back">Back (Wings / Pack)</option>
                            <option value="Shoulder">Left Shoulder</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {(category === 'hat' || category === 'hair' || category === 'gear') && (() => {
                    const allDefs =
                      category === 'hat' ? HAT_STYLES : category === 'hair' ? HAIR_STYLES : GEAR_STYLES;
                    const activeVal =
                      category === 'hat' ? hatStyle : category === 'hair' ? hairStyle : gearStyle;
                    const setActiveVal = (nextId: string) => {
                      if (category === 'hat') setHatStyle(nextId as CustomHatStyle);
                      else if (category === 'hair') setHairStyle(nextId as CustomHairStyle);
                      else setGearStyle(nextId as CustomGearStyle);
                    };
                    const q = styleSearch.trim().toLowerCase();
                    const filtered = q
                      ? allDefs.filter(
                          d =>
                            d.label.toLowerCase().includes(q) ||
                            d.group.toLowerCase().includes(q) ||
                            d.id.toLowerCase().includes(q)
                        )
                      : allDefs;
                    const groups = groupStyleDefs(filtered);
                    const currentIdx = Math.max(
                      0,
                      filtered.findIndex(d => d.id === activeVal)
                    );
                    const cycle = (delta: number) => {
                      if (filtered.length === 0) return;
                      const next = filtered[(currentIdx + delta + filtered.length) % filtered.length];
                      setActiveVal(next.id);
                    };
                    const titleLabel =
                      category === 'hat'
                        ? 'Hat Mesh Style'
                        : category === 'hair'
                        ? 'Hair Mesh Style'
                        : 'Gear 3D Model Style';

                    return (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="font-bold">{titleLabel}</label>
                          <span className="text-[10px] font-bold text-zinc-500">
                            {filtered.length} / {allDefs.length} styles
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="relative flex-1">
                            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                              type="text"
                              value={styleSearch}
                              onChange={(e) => setStyleSearch(e.target.value)}
                              placeholder={`Search ${allDefs.length} ${category} styles...`}
                              className="w-full border border-zinc-300 rounded pl-6 pr-2 py-1 text-[11px] bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => cycle(-1)}
                            disabled={filtered.length === 0}
                            title="Previous style"
                            className="p-1 border border-zinc-300 rounded bg-white hover:bg-zinc-100 disabled:opacity-40"
                          >
                            <ChevronLeft size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => cycle(1)}
                            disabled={filtered.length === 0}
                            title="Next style"
                            className="p-1 border border-zinc-300 rounded bg-white hover:bg-zinc-100 disabled:opacity-40"
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                        <select
                          value={filtered.some(d => d.id === activeVal) ? activeVal : filtered[0]?.id || activeVal}
                          onChange={(e) => setActiveVal(e.target.value)}
                          className="w-full border border-zinc-300 rounded px-2 py-1.5 text-xs bg-white"
                        >
                          {groups.length === 0 ? (
                            <option value={activeVal}>No matching styles</option>
                          ) : (
                            groups.map(g => (
                              <optgroup key={g.group} label={g.group}>
                                {g.items.map(item => (
                                  <option key={item.id} value={item.id}>
                                    {item.label}
                                  </option>
                                ))}
                              </optgroup>
                            ))
                          )}
                        </select>
                      </div>
                    );
                  })()}

                  {/* Colors */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold mb-1">Primary Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-9 h-7 rounded border border-zinc-300 cursor-pointer"
                        />
                        <span className="font-mono text-[11px] text-zinc-600">{primaryColor}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Accent / Trim Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={accentColor}
                          onChange={(e) => setAccentColor(e.target.value)}
                          className="w-9 h-7 rounded border border-zinc-300 cursor-pointer"
                        />
                        <span className="font-mono text-[11px] text-zinc-600">{accentColor}</span>
                      </div>
                    </div>
                  </div>

                  {/* Robux & Tix Selling Price */}
                  <div className="bg-amber-50/70 border border-amber-300 rounded-lg p-2.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-xs text-amber-950 flex items-center gap-1.5">
                        <Coins size={14} className="text-amber-600" />
                        <span>Catalog Price (Robux &amp; Tickets)</span>
                      </span>
                      <span className="text-[11px] font-black px-2 py-0.5 rounded bg-white border border-amber-300 text-zinc-800">
                        {priceRobux === 0 && priceTix === 0
                          ? 'FREE'
                          : [
                              priceRobux > 0 ? `${priceRobux} R$` : '',
                              priceTix > 0 ? `${priceTix} Tix` : ''
                            ]
                              .filter(Boolean)
                              .join(' or ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-amber-800 mb-0.5">
                          Robux (R$) — 0 = Off/Free
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={1000000}
                          step={1}
                          value={priceRobux}
                          onChange={(e) => setPriceRobux(clampAssetPrice(e.target.value))}
                          className="w-full border border-amber-300 rounded px-2 py-1 text-xs font-bold bg-white text-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-emerald-800 mb-0.5">
                          Tickets (Tix) — 0 = Off/Free
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={1000000}
                          step={1}
                          value={priceTix}
                          onChange={(e) => setPriceTix(clampAssetPrice(e.target.value))}
                          className="w-full border border-emerald-300 rounded px-2 py-1 text-xs font-bold bg-white text-zinc-900"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="font-bold text-zinc-500">Quick Price:</span>
                      {[
                        { label: 'Free', r: 0, t: 0 },
                        { label: '5 R$ / 50 Tix', r: 5, t: 50 },
                        { label: '25 R$ / 150 Tix', r: 25, t: 150 },
                        { label: '100 R$', r: 100, t: 0 },
                        { label: '75 Tix', r: 0, t: 75 }
                      ].map(p => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setPriceRobux(p.r);
                            setPriceTix(p.t);
                          }}
                          className={`px-2 py-0.5 rounded border font-bold transition ${
                            priceRobux === p.r && priceTix === p.t
                              ? 'bg-amber-600 border-amber-700 text-white'
                              : 'bg-white border-zinc-300 text-zinc-700 hover:bg-amber-100'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#f4f7fb] border-t border-[#d6e0ec] px-4 py-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-bold text-zinc-700"
          >
            Close
          </button>
          {isSupportedEra && (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitAsset(false)}
                className="px-3.5 py-1.5 rounded bg-[#005fb8] hover:bg-[#004c94] disabled:opacity-50 text-white text-xs font-bold shadow"
              >
                {submitting ? 'Publishing...' : 'Publish to Catalog'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitAsset(true)}
                className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black shadow flex items-center gap-1.5"
              >
                <UploadCloud size={14} />
                <span>{submitting ? 'Publishing...' : 'Publish & Wear Now'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
