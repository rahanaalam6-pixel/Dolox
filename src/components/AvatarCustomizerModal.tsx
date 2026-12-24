import React, { useState } from 'react';
import { AvatarColors, CustomAssetCategory, CustomAssetItem, RobloxYear, SavedAvatar } from '../types/roblox';
import {
  CLASSIC_HATS,
  CLASSIC_AVATARS,
  CLASSIC_FACES,
  CLASSIC_SHIRTS,
  CLASSIC_PANTS,
  CLASSIC_TSHIRTS,
  UGC_ITEMS,
  AVATAR_COLORS_2000,
  isGuestSupportedYear,
  isBallHeadSupportedYear,
  isPeabrainHeadSupportedYear,
  isR15SupportedYear,
  isCustomAssetUploadSupportedYear,
  getDefaultHeadTypeForYear,
  normalizeAvatarHeadForYear,
  normalizeAvatarRigForYear,
  GUEST_AVATAR_IDS,
  R15_AVATAR_IDS,
  GUEST_HAT_IDS,
  GUEST_SHIRT_IDS,
  GUEST_TSHIRT_IDS
} from '../data/robloxHistory';
import { X, User, Shuffle, BookmarkPlus, Trash2, Palette, RotateCcw, UploadCloud } from 'lucide-react';
import { playToolEquipSound } from '../audio/retroSounds';

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  colors: AvatarColors;
  onChangeColors: (colors: AvatarColors) => void;
  year?: RobloxYear;
  customAssets?: CustomAssetItem[];
  ownedCustomAssetIds?: string[];
  onEquipOrBuyCustomAsset?: (asset: CustomAssetItem, payWith?: 'robux' | 'tix') => void;
  onOpenAssetUpload?: (category?: CustomAssetCategory) => void;
}

const STORAGE_KEY = 'roblox_saved_avatars_v1';

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  colors,
  onChangeColors,
  year = 2007,
  customAssets = [],
  ownedCustomAssetIds = [],
  onEquipOrBuyCustomAsset,
  onOpenAssetUpload
}) => {
  const isPreCatalogEra = year <= 2006;
  const supportsGuest = isGuestSupportedYear(year);
  const supportsBallHead = isBallHeadSupportedYear(year);
  const supportsPeabrainHead = isPeabrainHeadSupportedYear(year);
  const supportsR15 = isR15SupportedYear(year);
  const isR15Active = supportsR15 && colors.rigType === 'r15';
  const canUploadAssets = isCustomAssetUploadSupportedYear(year);
  const activeHeadType = getDefaultHeadTypeForYear(year);
  const [activeLimb, setActiveLimb] = useState<'skin' | 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg'>('torso');
  const [outfitName, setOutfitName] = useState('');
  const [savedAvatars, setSavedAvatars] = useState<SavedAvatar[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  if (!isOpen) return null;

  const setLimbColor = (hex: string) => {
    playToolEquipSound();
    if (activeLimb === 'skin') {
      onChangeColors({
        ...colors,
        head: hex,
        leftArm: hex,
        rightArm: hex
      });
    } else {
      onChangeColors({
        ...colors,
        [activeLimb]: hex
      });
    }
  };

  const handleRandomize = () => {
    playToolEquipSound();
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const faces = CLASSIC_FACES.map(f => f.id);
    const hatPool = [undefined, ...CLASSIC_HATS.filter(h => supportsGuest || !GUEST_HAT_IDS.has(h.id)).map(h => h.id)];
    const shirtPool = [undefined, ...CLASSIC_SHIRTS.filter(s => supportsGuest || !GUEST_SHIRT_IDS.has(s.id)).map(s => s.id)];
    const tshirtPool = [undefined, ...CLASSIC_TSHIRTS.filter(t => supportsGuest || !GUEST_TSHIRT_IDS.has(t.id)).map(t => t.id)];
    const ugcPool = [undefined, ...UGC_ITEMS.map(u => u.id)];
    const skinOrColor = pick(AVATAR_COLORS_2000).hex;

    onChangeColors({
      head: skinOrColor,
      torso: pick(AVATAR_COLORS_2000).hex,
      leftArm: skinOrColor,
      rightArm: skinOrColor,
      leftLeg: pick(AVATAR_COLORS_2000).hex,
      rightLeg: pick(AVATAR_COLORS_2000).hex,
      faceType: pick(faces),
      headType: activeHeadType,
      equippedHatId: isPreCatalogEra ? undefined : pick(hatPool),
      equippedUgcId: isPreCatalogEra ? undefined : pick(ugcPool),
      shirtId: isPreCatalogEra ? undefined : pick(shirtPool),
      tshirtId: isPreCatalogEra ? undefined : pick(tshirtPool)
    });
  };

  const handleSaveOutfit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = outfitName.trim() || `Outfit ${savedAvatars.length + 1}`;
    const next: SavedAvatar[] = [
      ...savedAvatars,
      { id: `av_${Date.now()}`, name, colors: { ...colors } }
    ];
    setSavedAvatars(next);
    setOutfitName('');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    playToolEquipSound();
  };

  const handleDeleteSaved = (id: string) => {
    const next = savedAvatars.filter(a => a.id !== id);
    setSavedAvatars(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 pointer-events-auto">
      <div className="bg-[#1b1f27] border border-[#373e4d] rounded-xl shadow-2xl max-w-3xl w-full p-4 sm:p-5 text-zinc-100 flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2d3440] pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2">
            {isPreCatalogEra ? (
              <Palette className="text-amber-400" size={20} />
            ) : (
              <User className="text-amber-400" size={20} />
            )}
            <h2 className="text-base sm:text-lg font-bold">
              {isPreCatalogEra
                ? `Avatar Colours 2000 (${year})`
                : 'Classic Avatar Changer & Wardrobe'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!isPreCatalogEra ? (
              <button
                onClick={handleRandomize}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition active:scale-95"
                title="Generate Random Classic Avatar"
              >
                <Shuffle size={14} />
                <span>Randomize</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  playToolEquipSound();
                  onChangeColors({
                    ...colors,
                    head: '#f5cd2f',
                    torso: '#0d69ac',
                    leftArm: '#f5cd2f',
                    rightArm: '#f5cd2f',
                    leftLeg: '#4b974b',
                    rightLeg: '#4b974b',
                    equippedHatId: undefined,
                    equippedUgcId: undefined,
                    shirtId: undefined,
                    tshirtId: undefined
                  });
                }}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
                title="Reset to default 2000s colors"
              >
                <RotateCcw size={13} />
                <span>Reset Colours</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Classic Robloxian Avatar Presets (2007+ only — no Character Changer in 2004-2006) */}
        {!isPreCatalogEra && (
          <div className="mb-4">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">
              Switch Character Preset
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {CLASSIC_AVATARS.filter(
                p => (supportsGuest || !GUEST_AVATAR_IDS.has(p.id)) && (supportsR15 || !R15_AVATAR_IDS.has(p.id))
              ).map(preset => (
                <button
                  key={preset.id}
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors(
                      normalizeAvatarRigForYear(
                        normalizeAvatarHeadForYear({ ...preset.colors }, year),
                        year
                      )
                    );
                  }}
                  className="p-2 rounded-lg bg-zinc-800/90 hover:bg-zinc-700 text-xs font-bold border border-zinc-700 hover:border-amber-400/70 text-left transition flex items-center gap-2 active:scale-95"
                  title={`${preset.name} (${preset.era}) — ${preset.description}`}
                >
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className="w-3 h-3 rounded-full border border-black/40"
                      style={{ backgroundColor: preset.colors.head }}
                    />
                    <div
                      className="w-4 h-3.5 rounded-xs border border-black/40 mt-0.5"
                      style={{ backgroundColor: preset.colors.torso }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-zinc-100">{preset.name}</div>
                    <div className="text-[10px] font-normal text-zinc-400 truncate">{preset.era}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Limb Selector & Avatar Colours 2000 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
          {/* Left: Avatar Limb Diagram */}
          <div className="bg-[#14171e] p-4 rounded-xl border border-[#272e3a] flex flex-col items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Click a body part to colour
            </span>

            {/* Visual R6 / 2015 R15 Body Map */}
            {isR15Active ? (
              <div className="flex flex-col items-center gap-1 my-2" title="2015 R15 (15-joint articulated rig)">
                <div className="h-14 flex items-end justify-center">
                  <button
                    type="button"
                    onClick={() => setActiveLimb('head')}
                    className={`w-12 h-12 rounded-full border-2 transition-all shadow ${
                      activeLimb === 'head' || activeLimb === 'skin'
                        ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: colors.head }}
                    title="Head (R15 Joint 1)"
                  />
                </div>
                <div className="flex items-start gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveLimb('leftArm')}
                    className={`flex flex-col gap-0.5 rounded-md transition ${
                      activeLimb === 'leftArm' || activeLimb === 'skin' ? 'scale-105' : ''
                    }`}
                    title="Left Arm (UpperArm / LowerArm / Hand)"
                  >
                    <span
                      className={`w-10 h-8 rounded-sm border-2 block ${
                        activeLimb === 'leftArm' || activeLimb === 'skin' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.leftArm }}
                    />
                    <span
                      className={`w-10 h-7 rounded-sm border-2 block ${
                        activeLimb === 'leftArm' || activeLimb === 'skin' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.leftArm }}
                    />
                    <span
                      className={`w-10 h-4 rounded-sm border-2 block ${
                        activeLimb === 'leftArm' || activeLimb === 'skin' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.leftArm }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLimb('torso')}
                    className={`flex flex-col gap-0.5 rounded-md transition ${
                      activeLimb === 'torso' ? 'scale-105' : ''
                    }`}
                    title="Torso (UpperTorso / LowerTorso)"
                  >
                    <span
                      className={`w-20 h-14 rounded-sm border-2 block ${
                        activeLimb === 'torso' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{
                        backgroundColor: colors.torso,
                        clipPath:
                          colors.torsoType === 'girl'
                            ? 'polygon(10% 0%, 90% 0%, 76% 100%, 24% 100%)'
                            : undefined
                      }}
                    />
                    <span
                      className={`w-20 h-5 rounded-sm border-2 block ${
                        activeLimb === 'torso' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.torso }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLimb('rightArm')}
                    className={`flex flex-col gap-0.5 rounded-md transition ${
                      activeLimb === 'rightArm' || activeLimb === 'skin' ? 'scale-105' : ''
                    }`}
                    title="Right Arm (UpperArm / LowerArm / Hand)"
                  >
                    <span
                      className={`w-10 h-8 rounded-sm border-2 block ${
                        activeLimb === 'rightArm' || activeLimb === 'skin' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.rightArm }}
                    />
                    <span
                      className={`w-10 h-7 rounded-sm border-2 block ${
                        activeLimb === 'rightArm' || activeLimb === 'skin' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.rightArm }}
                    />
                    <span
                      className={`w-10 h-4 rounded-sm border-2 block ${
                        activeLimb === 'rightArm' || activeLimb === 'skin' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.rightArm }}
                    />
                  </button>
                </div>
                <div className="flex items-start gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveLimb('leftLeg')}
                    className={`flex flex-col gap-0.5 rounded-md transition ${
                      activeLimb === 'leftLeg' ? 'scale-105' : ''
                    }`}
                    title="Left Leg (UpperLeg / LowerLeg / Foot)"
                  >
                    <span
                      className={`w-10 h-8 rounded-sm border-2 block ${
                        activeLimb === 'leftLeg' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.leftLeg }}
                    />
                    <span
                      className={`w-10 h-7 rounded-sm border-2 block ${
                        activeLimb === 'leftLeg' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.leftLeg }}
                    />
                    <span
                      className={`w-10 h-4 rounded-sm border-2 block ${
                        activeLimb === 'leftLeg' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.leftLeg }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLimb('rightLeg')}
                    className={`flex flex-col gap-0.5 rounded-md transition ${
                      activeLimb === 'rightLeg' ? 'scale-105' : ''
                    }`}
                    title="Right Leg (UpperLeg / LowerLeg / Foot)"
                  >
                    <span
                      className={`w-10 h-8 rounded-sm border-2 block ${
                        activeLimb === 'rightLeg' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.rightLeg }}
                    />
                    <span
                      className={`w-10 h-7 rounded-sm border-2 block ${
                        activeLimb === 'rightLeg' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.rightLeg }}
                    />
                    <span
                      className={`w-10 h-4 rounded-sm border-2 block ${
                        activeLimb === 'rightLeg' ? 'border-amber-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: colors.rightLeg }}
                    />
                  </button>
                </div>
                <span className="text-[10px] font-bold text-cyan-400 tracking-wide mt-0.5">
                  R15 • 15 Joints Active
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 my-2">
                <div className="h-14 flex items-end justify-center">
                  <button
                    onClick={() => setActiveLimb('head')}
                    className={`w-12 h-12 rounded-full border-2 transition-all shadow ${
                      activeLimb === 'head' || activeLimb === 'skin'
                        ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: colors.head }}
                    title="Head"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActiveLimb('leftArm')}
                    className={`w-10 h-20 rounded-md border-2 transition shadow ${
                      activeLimb === 'leftArm' || activeLimb === 'skin'
                        ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: colors.leftArm }}
                    title="Left Arm"
                  />
                  <button
                    onClick={() => setActiveLimb('torso')}
                    className={`w-20 h-20 rounded-md border-2 transition shadow ${
                      activeLimb === 'torso' ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50' : 'border-zinc-700'
                    }`}
                    style={{
                      backgroundColor: colors.torso,
                      clipPath:
                        colors.torsoType === 'girl'
                          ? 'polygon(10% 0%, 90% 0%, 78% 42%, 96% 100%, 4% 100%, 22% 42%)'
                          : undefined
                    }}
                    title="Torso"
                  />
                  <button
                    onClick={() => setActiveLimb('rightArm')}
                    className={`w-10 h-20 rounded-md border-2 transition shadow ${
                      activeLimb === 'rightArm' || activeLimb === 'skin'
                        ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50'
                        : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: colors.rightArm }}
                    title="Right Arm"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActiveLimb('leftLeg')}
                    className={`w-10 h-20 rounded-md border-2 transition shadow ${
                      activeLimb === 'leftLeg' ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50' : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: colors.leftLeg }}
                    title="Left Leg"
                  />
                  <button
                    onClick={() => setActiveLimb('rightLeg')}
                    className={`w-10 h-20 rounded-md border-2 transition shadow ${
                      activeLimb === 'rightLeg' ? 'border-amber-400 scale-105 ring-2 ring-amber-400/50' : 'border-zinc-700'
                    }`}
                    style={{ backgroundColor: colors.rightLeg }}
                    title="Right Leg"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-semibold text-amber-400">
                Editing: <span className="uppercase">{activeLimb === 'skin' ? 'Head + Arms' : activeLimb}</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveLimb('skin')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
                  activeLimb === 'skin'
                    ? 'bg-amber-500 text-black border-amber-400'
                    : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700'
                }`}
              >
                All Skin
              </button>
            </div>

            {/* Save Custom Outfit Bar (2007+ Character Changer only) */}
            {!isPreCatalogEra && (
              <form onSubmit={handleSaveOutfit} className="w-full mt-3 pt-3 border-t border-zinc-800 flex gap-1.5">
                <input
                  type="text"
                  value={outfitName}
                  onChange={e => setOutfitName(e.target.value)}
                  placeholder="Save outfit name..."
                  className="flex-1 bg-[#1b1f27] border border-zinc-700 rounded px-2 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded text-xs flex items-center gap-1 shrink-0"
                >
                  <BookmarkPlus size={13} />
                  <span>Save</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: Avatar Colours 2000 + (2007+ Wardrobe controls) */}
          <div className="space-y-3.5">
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block mb-1">
                Avatar Colours 2000
              </span>
              <p className="text-[11px] text-zinc-400 mb-2">
                Classic 2000s BrickColor palette for your 3D avatar parts.
              </p>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_COLORS_2000.map(c => (
                  <button
                    key={c.name}
                    onClick={() => setLimbColor(c.hex)}
                    className="w-9 h-9 rounded-md border-2 border-zinc-800 hover:border-white hover:scale-110 transition shadow"
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Avatar Rig (Classic R6 vs 2015 R15) */}
            <div>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                Avatar Rig
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors({ ...colors, rigType: 'r6' });
                  }}
                  className={`p-2 rounded border font-bold flex items-center justify-between transition ${
                    !isR15Active
                      ? 'bg-amber-500 border-amber-400 text-black'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                  }`}
                >
                  <span>R6 Classic</span>
                  <span className="text-[10px]">6 Joints</span>
                </button>
                <button
                  type="button"
                  disabled={!supportsR15}
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors({ ...colors, rigType: 'r15' });
                  }}
                  className={`p-2 rounded border font-bold flex items-center justify-between transition ${
                    isR15Active
                      ? 'bg-cyan-500 border-cyan-300 text-black'
                      : supportsR15
                      ? 'bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                  title={
                    supportsR15
                      ? '2015 R15 articulated 15-joint avatar'
                      : 'R15 is only available in 2015'
                  }
                >
                  <span>R15 (2015)</span>
                  <span className="text-[10px]">
                    {supportsR15 ? '15 Joints' : '2015 Only'}
                  </span>
                </button>
              </div>
            </div>

            {/* Torso Shape (Classic vs Girl Torso) */}
            <div>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                Torso Shape
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors({ ...colors, torsoType: 'classic' });
                  }}
                  className={`p-2 rounded border font-bold transition ${
                    (colors.torsoType || 'classic') === 'classic'
                      ? 'bg-amber-500 border-amber-400 text-black'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                  }`}
                >
                  Classic Torso
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors({ ...colors, torsoType: 'girl' });
                  }}
                  className={`p-2 rounded border font-bold transition ${
                    colors.torsoType === 'girl'
                      ? 'bg-pink-500 border-pink-400 text-white'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                  }`}
                >
                  Girl Torso
                </button>
              </div>
            </div>

            {/* Head Mesh (Ball Head 2004-2005 vs Peabrain Head 2006-2015) */}
            <div>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                Head Mesh
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  disabled={!supportsBallHead}
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors({ ...colors, headType: 'ball' });
                  }}
                  className={`p-2 rounded border text-left font-bold flex items-center justify-between transition ${
                    supportsBallHead && activeHeadType === 'ball'
                      ? 'bg-amber-500 border-amber-400 text-black'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                  title={supportsBallHead ? 'Classic 2004–2005 Ball Head' : 'Ball Head is only supported in 2004–2005'}
                >
                  <span>Ball Head (No Face)</span>
                  <span className="text-[10px]">
                    {supportsBallHead ? '2004–2005 Active' : '2004–2005 Only'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!supportsPeabrainHead}
                  onClick={() => {
                    playToolEquipSound();
                    onChangeColors({ ...colors, headType: 'peabrain' });
                  }}
                  className={`p-2 rounded border text-left font-bold flex items-center justify-between transition ${
                    supportsPeabrainHead && activeHeadType === 'peabrain'
                      ? 'bg-amber-500 border-amber-400 text-black'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                  title={supportsPeabrainHead ? 'Classic 2006–2015 Peabrain Head' : 'Peabrain Head is not supported in 2004–2005'}
                >
                  <span>Peabrain Head</span>
                  <span className="text-[10px]">
                    {supportsPeabrainHead ? 'Active' : 'Not supported 2004–2005'}
                  </span>
                </button>
              </div>
            </div>

            {!isPreCatalogEra && (
              <>

                {/* Face Decal Choice (includes 2008-2015 uploaded faces) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      Face Decal
                    </span>
                    {canUploadAssets && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('face')}
                        className="text-[11px] font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                      >
                        <UploadCloud size={12} />
                        <span>+ Upload Face</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    {CLASSIC_FACES.map(f => (
                      <button
                        key={f.id}
                        onClick={() => onChangeColors({ ...colors, faceType: f.id, customFaceId: undefined })}
                        className={`p-1.5 rounded border text-left font-bold truncate transition ${
                          !colors.customFaceId && colors.faceType === f.id
                            ? 'bg-amber-500 border-amber-400 text-black'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                    {customAssets
                      .filter(a => a.category === 'face')
                      .map(a => {
                        const r = a.priceRobux || 0;
                        const t = a.priceTix || 0;
                        const isOwned = ownedCustomAssetIds.includes(a.id) || (r === 0 && t === 0);
                        const priceTag = isOwned
                          ? ''
                          : [r > 0 ? `${r}R$` : '', t > 0 ? `${t}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <button
                            key={a.id}
                            onClick={() => {
                              if (onEquipOrBuyCustomAsset) {
                                onEquipOrBuyCustomAsset(a);
                              } else {
                                onChangeColors({ ...colors, customFaceId: a.id });
                              }
                            }}
                            className={`p-1.5 rounded border text-left font-bold truncate transition ${
                              colors.customFaceId === a.id
                                ? 'bg-amber-500 border-amber-400 text-black'
                                : 'bg-indigo-950/70 border-indigo-700 text-indigo-200 hover:bg-indigo-900'
                            }`}
                            title={`${a.name}${priceTag ? ` (${priceTag})` : ' (Free / Owned)'}`}
                          >
                            {a.name}{priceTag ? ` (${priceTag})` : ''}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Hats & Hair Selection (includes 2008-2015 uploaded hats & hair) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      Equipped Hat / Hair
                    </span>
                    {canUploadAssets && onOpenAssetUpload && (
                      <button
                        type="button"
                        onClick={() => onOpenAssetUpload('hat')}
                        className="text-[11px] font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                      >
                        <UploadCloud size={12} />
                        <span>Upload Hat/Hair/Clothes/Mesh</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-xs max-h-28 overflow-y-auto pr-0.5">
                    <button
                      onClick={() => onChangeColors({ ...colors, equippedHatId: undefined })}
                      className={`p-1.5 rounded border font-semibold truncate ${
                        !colors.equippedHatId
                          ? 'bg-amber-500 border-amber-400 text-black font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                      }`}
                    >
                      No Hat
                    </button>
                    {customAssets
                      .filter(a => a.category === 'hat' || a.category === 'hair')
                      .map(a => {
                        const r = a.priceRobux || 0;
                        const t = a.priceTix || 0;
                        const isOwned = ownedCustomAssetIds.includes(a.id) || (r === 0 && t === 0);
                        const priceTag = isOwned
                          ? ''
                          : [r > 0 ? `${r}R$` : '', t > 0 ? `${t}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <button
                            key={a.id}
                            onClick={() => {
                              if (onEquipOrBuyCustomAsset) {
                                onEquipOrBuyCustomAsset(a);
                              } else {
                                onChangeColors({ ...colors, equippedHatId: a.id });
                              }
                            }}
                            className={`p-1.5 rounded border font-semibold truncate ${
                              colors.equippedHatId === a.id
                                ? 'bg-amber-500 border-amber-400 text-black font-bold'
                                : 'bg-indigo-950/70 border-indigo-700 text-indigo-200'
                            }`}
                            title={`${a.name}${priceTag ? ` (${priceTag})` : ' (Free / Owned)'}`}
                          >
                            {a.name}{priceTag ? ` (${priceTag})` : ''}
                          </button>
                        );
                      })}
                    {CLASSIC_HATS.filter(h => supportsGuest || !GUEST_HAT_IDS.has(h.id)).map(hat => (
                      <button
                        key={hat.id}
                        onClick={() => onChangeColors({ ...colors, equippedHatId: hat.id })}
                        className={`p-1.5 rounded border font-semibold truncate ${
                          colors.equippedHatId === hat.id
                            ? 'bg-amber-500 border-amber-400 text-black font-bold'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                        }`}
                        title={hat.name}
                      >
                        {hat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shirts, T-Shirts, Pants, UGC & Custom Mesh Quick Selectors */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">Shirt</span>
                    <select
                      value={colors.shirtId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const custom = customAssets.find(a => a.id === val);
                        if (custom && onEquipOrBuyCustomAsset) {
                          onEquipOrBuyCustomAsset(custom);
                        } else {
                          onChangeColors({ ...colors, shirtId: val || undefined });
                        }
                      }}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-1 text-zinc-100 font-semibold"
                    >
                      <option value="">None</option>
                      {customAssets.filter(a => a.category === 'shirt').map(s => {
                        const r = s.priceRobux || 0;
                        const t = s.priceTix || 0;
                        const tag = ownedCustomAssetIds.includes(s.id) || (r === 0 && t === 0)
                          ? 'Free'
                          : [r > 0 ? `${r}R$` : '', t > 0 ? `${t}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <option key={s.id} value={s.id}>[Uploaded · {tag}] {s.name}</option>
                        );
                      })}
                      {CLASSIC_SHIRTS.filter(s => supportsGuest || !GUEST_SHIRT_IDS.has(s.id)).map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">T-Shirt</span>
                    <select
                      value={colors.tshirtId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const custom = customAssets.find(a => a.id === val);
                        if (custom && onEquipOrBuyCustomAsset) {
                          onEquipOrBuyCustomAsset(custom);
                        } else {
                          onChangeColors({ ...colors, tshirtId: val || undefined });
                        }
                      }}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-1 text-zinc-100 font-semibold"
                    >
                      <option value="">None</option>
                      {customAssets.filter(a => a.category === 'tshirt').map(t => {
                        const r = t.priceRobux || 0;
                        const tx = t.priceTix || 0;
                        const tag = ownedCustomAssetIds.includes(t.id) || (r === 0 && tx === 0)
                          ? 'Free'
                          : [r > 0 ? `${r}R$` : '', tx > 0 ? `${tx}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <option key={t.id} value={t.id}>[Uploaded · {tag}] {t.name}</option>
                        );
                      })}
                      {CLASSIC_TSHIRTS.filter(t => supportsGuest || !GUEST_TSHIRT_IDS.has(t.id)).map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">Pants</span>
                    <select
                      value={colors.pantsId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const custom = customAssets.find(a => a.id === val);
                        if (custom && onEquipOrBuyCustomAsset) {
                          onEquipOrBuyCustomAsset(custom);
                        } else {
                          onChangeColors({ ...colors, pantsId: val || undefined });
                        }
                      }}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-1 text-zinc-100 font-semibold"
                    >
                      <option value="">None</option>
                      {customAssets.filter(a => a.category === 'pants').map(p => {
                        const r = p.priceRobux || 0;
                        const tx = p.priceTix || 0;
                        const tag = ownedCustomAssetIds.includes(p.id) || (r === 0 && tx === 0)
                          ? 'Free'
                          : [r > 0 ? `${r}R$` : '', tx > 0 ? `${tx}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <option key={p.id} value={p.id}>[Uploaded · {tag}] {p.name}</option>
                        );
                      })}
                      {CLASSIC_PANTS.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">UGC</span>
                    <select
                      value={colors.equippedUgcId ?? ''}
                      onChange={(e) => onChangeColors({ ...colors, equippedUgcId: e.target.value || undefined })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-1 text-zinc-100 font-semibold"
                    >
                      <option value="">None</option>
                      {UGC_ITEMS.map(u => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">Uploaded 3D Mesh</span>
                    <select
                      value={colors.customMeshId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const custom = customAssets.find(a => a.id === val);
                        if (custom && onEquipOrBuyCustomAsset) {
                          onEquipOrBuyCustomAsset(custom);
                        } else {
                          onChangeColors({ ...colors, customMeshId: val || undefined });
                        }
                      }}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-1 text-zinc-100 font-semibold"
                    >
                      <option value="">None</option>
                      {customAssets.filter(a => a.category === 'mesh').map(m => {
                        const r = m.priceRobux || 0;
                        const tx = m.priceTix || 0;
                        const tag = ownedCustomAssetIds.includes(m.id) || (r === 0 && tx === 0)
                          ? 'Free'
                          : [r > 0 ? `${r}R$` : '', tx > 0 ? `${tx}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <option key={m.id} value={m.id}>[Mesh · {tag}] {m.name} ({m.meshSlot || 'Head'})</option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Uploaded Gear</span>
                      {canUploadAssets && onOpenAssetUpload && (
                        <button
                          type="button"
                          onClick={() => onOpenAssetUpload('gear')}
                          className="text-[10px] font-bold text-sky-400 hover:underline"
                        >
                          + Upload
                        </button>
                      )}
                    </div>
                    <select
                      value={colors.customGearId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const custom = customAssets.find(a => a.id === val);
                        if (custom && onEquipOrBuyCustomAsset) {
                          onEquipOrBuyCustomAsset(custom);
                        } else {
                          onChangeColors({ ...colors, customGearId: val || undefined });
                        }
                      }}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded p-1 text-zinc-100 font-semibold"
                    >
                      <option value="">None</option>
                      {customAssets.filter(a => a.category === 'gear').map(g => {
                        const r = g.priceRobux || 0;
                        const tx = g.priceTix || 0;
                        const tag = ownedCustomAssetIds.includes(g.id) || (r === 0 && tx === 0)
                          ? 'Free'
                          : [r > 0 ? `${r}R$` : '', tx > 0 ? `${tx}Tix` : ''].filter(Boolean).join('/');
                        return (
                          <option key={g.id} value={g.id}>[Gear · {tag}] {g.name} ({g.gearStyle || 'sword'})</option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Saved Outfits Strip (2007+ only) */}
        {!isPreCatalogEra && savedAvatars.length > 0 && (
          <div className="mb-4 pt-3 border-t border-[#2d3440]">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">
              Your Saved Outfits ({savedAvatars.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {savedAvatars.map(saved => (
                <div
                  key={saved.id}
                  className="flex items-center gap-1 bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-xs"
                >
                  <button
                    onClick={() => {
                      playToolEquipSound();
                      onChangeColors({ ...saved.colors });
                    }}
                    className="flex items-center gap-1.5 font-bold text-zinc-100 hover:text-amber-300"
                  >
                    <span
                      className="w-3 h-3 rounded-xs border border-black/40"
                      style={{ backgroundColor: saved.colors.torso }}
                    />
                    <span>{saved.name}</span>
                  </button>
                  <button
                    onClick={() => handleDeleteSaved(saved.id)}
                    className="p-0.5 text-zinc-500 hover:text-red-400 ml-1"
                    title="Delete saved outfit"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-[#2d3440] pt-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow text-xs transition"
          >
            Done &amp; Return to Game
          </button>
        </div>
      </div>
    </div>
  );
};
