import {
  CustomAssetCategory,
  CustomAssetItem,
  CustomGearStyle,
  CustomHairStyle,
  CustomHatStyle,
  CustomMeshPreset,
  RobloxYear
} from '../types/roblox';

const STORAGE_KEY = 'dolox_custom_assets_v1';

export interface UploadCustomAssetInput {
  category: CustomAssetCategory;
  name: string;
  description?: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  primaryColor: string;
  accentColor: string;
  imageDataUrl?: string;
  meshPreset?: CustomMeshPreset;
  meshObjText?: string;
  meshSlot?: 'Head' | 'Back' | 'Shoulder';
  hatStyle?: CustomHatStyle;
  hairStyle?: CustomHairStyle;
  gearStyle?: CustomGearStyle;
  priceRobux?: number;
  priceTix?: number;
}

const OWNED_ASSETS_STORAGE_KEY = 'dolox_owned_custom_assets_v1';

export function clampAssetPrice(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(1000000, Math.floor(num));
}

// Fast runtime cache so Three.js renderers can read custom assets synchronously
let memoryAssetsCache: CustomAssetItem[] | null = null;

export function isCustomAssetId(id?: string): boolean {
  return typeof id === 'string' && /^cust_[a-zA-Z0-9_-]{3,48}$/.test(id);
}

export function loadLocalCustomAssets(): CustomAssetItem[] {
  if (typeof window === 'undefined') return memoryAssetsCache || [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryAssetsCache = [];
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      memoryAssetsCache = [];
      return [];
    }
    const valid = parsed.filter(
      (a): a is CustomAssetItem =>
        Boolean(a) &&
        typeof a === 'object' &&
        typeof a.id === 'string' &&
        typeof a.category === 'string' &&
        typeof a.name === 'string'
    );
    memoryAssetsCache = valid;
    return valid;
  } catch {
    return memoryAssetsCache || [];
  }
}

export function saveLocalCustomAssets(assets: CustomAssetItem[]): void {
  const sliced = assets.slice(0, 140);
  memoryAssetsCache = sliced;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sliced));
  } catch {
    // Ignore localStorage quota overflow
  }
}

export function getCustomAssetById(id?: string): CustomAssetItem | undefined {
  if (!id || !isCustomAssetId(id)) return undefined;
  const list = memoryAssetsCache ?? loadLocalCustomAssets();
  return list.find(a => a.id === id);
}

export function upsertLocalCustomAsset(asset: CustomAssetItem): CustomAssetItem[] {
  const existing = loadLocalCustomAssets();
  const next = [asset, ...existing.filter(a => a.id !== asset.id)];
  next.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  saveLocalCustomAssets(next);
  return next;
}

export function removeLocalCustomAsset(id: string): CustomAssetItem[] {
  const next = loadLocalCustomAssets().filter(a => a.id !== id);
  saveLocalCustomAssets(next);
  return next;
}

export async function fetchCustomAssets(): Promise<CustomAssetItem[]> {
  const local = loadLocalCustomAssets();
  try {
    const res = await fetch('/api/assets');
    if (!res.ok) return local;
    const data = (await res.json()) as { assets?: CustomAssetItem[] };
    const serverAssets = Array.isArray(data.assets) ? data.assets : [];

    const mergedMap = new Map<string, CustomAssetItem>();
    for (const a of local) mergedMap.set(a.id, a);
    for (const a of serverAssets) mergedMap.set(a.id, a);

    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    saveLocalCustomAssets(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function ensureCustomAssetsLoaded(ids: (string | undefined)[]): Promise<boolean> {
  const missing = ids.some(id => id && isCustomAssetId(id) && !getCustomAssetById(id));
  if (!missing) return false;
  await fetchCustomAssets();
  return true;
}

export async function uploadCustomAssetToServer(input: UploadCustomAssetInput): Promise<{
  asset: CustomAssetItem;
  assets: CustomAssetItem[];
}> {
  const nowIso = new Date().toISOString();
  const fallbackId = `cust_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  const optimistic: CustomAssetItem = {
    id: fallbackId,
    category: input.category,
    name: input.name.trim() || `Custom ${input.category}`,
    description: input.description?.trim() || `Uploaded for DOLOX ${input.year}`,
    creator: input.creator.trim() || 'Player1',
    creatorId: input.creatorId,
    year: input.year,
    primaryColor: input.primaryColor,
    accentColor: input.accentColor,
    imageDataUrl: input.imageDataUrl,
    meshPreset: input.meshPreset,
    meshObjText: input.meshObjText,
    meshSlot: input.meshSlot,
    hatStyle: input.hatStyle,
    hairStyle: input.hairStyle,
    gearStyle: input.gearStyle,
    priceRobux: clampAssetPrice(input.priceRobux),
    priceTix: clampAssetPrice(input.priceTix),
    createdAt: nowIso
  };

  let savedAsset = optimistic;
  try {
    const res = await fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(optimistic)
    });
    if (res.ok) {
      const data = (await res.json()) as { asset?: CustomAssetItem };
      if (data.asset && typeof data.asset.id === 'string') {
        savedAsset = data.asset;
      }
    }
  } catch {
    // Fallback to localStorage cache
  }

  const assets = upsertLocalCustomAsset(savedAsset);
  return { asset: savedAsset, assets };
}

export async function updateCustomAssetPriceOnServer(
  id: string,
  priceRobux: number,
  priceTix: number
): Promise<{ asset: CustomAssetItem | null; assets: CustomAssetItem[] }> {
  const cleanRobux = clampAssetPrice(priceRobux);
  const cleanTix = clampAssetPrice(priceTix);
  const localExisting = loadLocalCustomAssets().find(a => a.id === id);

  let updatedAsset: CustomAssetItem | null = localExisting
    ? { ...localExisting, priceRobux: cleanRobux, priceTix: cleanTix }
    : null;

  try {
    const res = await fetch(`/api/assets/${encodeURIComponent(id)}/price`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceRobux: cleanRobux, priceTix: cleanTix })
    });
    if (res.ok) {
      const data = (await res.json()) as { asset?: CustomAssetItem };
      if (data.asset && typeof data.asset.id === 'string') {
        updatedAsset = data.asset;
      }
    }
  } catch {
    // Fallback to localStorage cache
  }

  const assets = updatedAsset ? upsertLocalCustomAsset(updatedAsset) : loadLocalCustomAssets();
  return { asset: updatedAsset, assets };
}

export function loadOwnedCustomAssetIds(ownerKey: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OWNED_ASSETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const list = parsed?.[ownerKey];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markCustomAssetOwned(ownerKey: string, assetId: string): string[] {
  const existing = loadOwnedCustomAssetIds(ownerKey);
  if (existing.includes(assetId)) return existing;
  const next = [...existing, assetId];
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(OWNED_ASSETS_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      const record = parsed && typeof parsed === 'object' ? parsed : {};
      record[ownerKey] = next;
      window.localStorage.setItem(OWNED_ASSETS_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage overflow
    }
  }
  return next;
}

export async function deleteCustomAssetFromServer(id: string): Promise<CustomAssetItem[]> {
  try {
    await fetch(`/api/assets/${encodeURIComponent(id)}`, { method: 'DELETE' });
  } catch {
    // Ignore offline error
  }
  return removeLocalCustomAsset(id);
}

/**
 * Resizes and compresses an uploaded image File into a crisp dataURL
 * (PNG if alpha transparency should be preserved, JPEG otherwise).
 */
export function processUploadedImageFile(
  file: File,
  maxWidth: number,
  maxHeight: number,
  preserveAlpha = true
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image file.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        // Keep aspect ratio within maxWidth x maxHeight (or cover 16:9 if exact cover desired)
        const scale = Math.min(maxWidth / Math.max(1, img.width), maxHeight / Math.max(1, img.height), 1);
        const targetW = Math.max(16, Math.round(img.width * scale));
        const targetH = Math.max(16, Math.round(img.height * scale));
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const mime = preserveAlpha ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, preserveAlpha ? undefined : 0.84));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an uploaded .obj text file and extracts only valid vertex (v), UV (vt), normal (vn), and face (f) lines.
 */
export function processUploadedObjFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read OBJ mesh file.'));
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const lines = raw
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(l => /^(v|vt|vn|f)\s+/.test(l))
        .slice(0, 1600);
      if (lines.length < 4) {
        reject(new Error('OBJ file has no valid vertices/faces.'));
        return;
      }
      resolve(lines.join('\n').slice(0, 48000));
    };
    reader.readAsText(file);
  });
}
