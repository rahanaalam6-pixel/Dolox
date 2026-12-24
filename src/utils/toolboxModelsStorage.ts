import {
  BrickInstance,
  PublishedToolboxModel,
  RobloxYear,
  ToolboxModelCategory
} from '../types/roblox';

const STORAGE_KEY = 'dolox_toolbox_models_v1';

export interface PublishToolboxModelInput {
  name: string;
  description?: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  category: ToolboxModelCategory;
  previewColor?: string;
  thumbnailDataUrl?: string;
  parts: Omit<BrickInstance, 'id'>[];
}

export function isPublishedToolboxModelId(id?: string): boolean {
  return typeof id === 'string' && /^tb_pub_[a-zA-Z0-9_-]{3,48}$/.test(id);
}

/**
 * Strips runtime IDs and re-centers horizontal offsets (X/Z) around (0, 0)
 * while grounding the lowest part bottom >= 0 so inserted models place cleanly.
 */
export function normalizeToolboxModelParts(
  sourceBricks: BrickInstance[]
): Omit<BrickInstance, 'id'>[] {
  const valid = sourceBricks.filter(Boolean).slice(0, 180);
  if (valid.length === 0) return [];

  let sumX = 0;
  let sumZ = 0;
  let minBottom = Infinity;
  for (const b of valid) {
    sumX += b.x;
    sumZ += b.z;
    const bottom = b.y - b.sizeY / 2;
    if (bottom < minBottom) minBottom = bottom;
  }

  const centerX = sumX / valid.length;
  const centerZ = sumZ / valid.length;
  const yShift = minBottom < 0 ? -minBottom : -minBottom;

  return valid.map(b => {
    const clean: Omit<BrickInstance, 'id'> = {
      name: b.name || 'Part',
      x: Number((b.x - centerX).toFixed(2)),
      y: Number((b.y + yShift).toFixed(2)),
      z: Number((b.z - centerZ).toFixed(2)),
      sizeX: b.sizeX,
      sizeY: b.sizeY,
      sizeZ: b.sizeZ,
      color: b.color,
      surface: b.surface,
      anchored: b.anchored
    };
    if (typeof b.rotX === 'number' && Number.isFinite(b.rotX) && b.rotX !== 0) clean.rotX = b.rotX;
    if (typeof b.rotY === 'number' && Number.isFinite(b.rotY) && b.rotY !== 0) clean.rotY = b.rotY;
    if (typeof b.rotZ === 'number' && Number.isFinite(b.rotZ) && b.rotZ !== 0) clean.rotZ = b.rotZ;
    if (b.meshType) clean.meshType = b.meshType;
    if (b.meshObjText) clean.meshObjText = b.meshObjText;
    if (typeof b.transparency === 'number') clean.transparency = b.transparency;
    if (typeof b.isLava === 'boolean') clean.isLava = b.isLava;
    if (b.touchAction) clean.touchAction = b.touchAction;
    if (typeof b.stageNumber === 'number') clean.stageNumber = b.stageNumber;
    if (b.teleportTarget) clean.teleportTarget = b.teleportTarget;
    return clean;
  });
}

export function loadLocalPublishedToolboxModels(): PublishedToolboxModel[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is PublishedToolboxModel =>
        Boolean(m) &&
        typeof m === 'object' &&
        typeof m.id === 'string' &&
        typeof m.name === 'string' &&
        Array.isArray(m.parts)
    );
  } catch {
    return [];
  }
}

export function saveLocalPublishedToolboxModels(models: PublishedToolboxModel[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(models.slice(0, 120)));
  } catch {
    // Ignore localStorage quota overflow
  }
}

export function upsertLocalPublishedToolboxModel(
  model: PublishedToolboxModel
): PublishedToolboxModel[] {
  const existing = loadLocalPublishedToolboxModels();
  const next = [model, ...existing.filter(m => m.id !== model.id)];
  next.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  saveLocalPublishedToolboxModels(next);
  return next;
}

export function removeLocalPublishedToolboxModel(id: string): PublishedToolboxModel[] {
  const next = loadLocalPublishedToolboxModels().filter(m => m.id !== id);
  saveLocalPublishedToolboxModels(next);
  return next;
}

export async function fetchPublishedToolboxModels(): Promise<PublishedToolboxModel[]> {
  const local = loadLocalPublishedToolboxModels();
  try {
    const res = await fetch('/api/toolbox-models');
    if (!res.ok) return local;
    const data = (await res.json()) as { models?: PublishedToolboxModel[] };
    const serverModels = Array.isArray(data.models) ? data.models : [];

    const mergedMap = new Map<string, PublishedToolboxModel>();
    for (const m of local) mergedMap.set(m.id, m);
    for (const m of serverModels) mergedMap.set(m.id, m);

    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    saveLocalPublishedToolboxModels(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function publishToolboxModelToServer(
  input: PublishToolboxModelInput
): Promise<{ model: PublishedToolboxModel; models: PublishedToolboxModel[] }> {
  const nowIso = new Date().toISOString();
  const fallbackId = `tb_pub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const previewColor =
    input.previewColor || input.parts[0]?.color || '#0d69ac';

  const optimistic: PublishedToolboxModel = {
    id: fallbackId,
    name: input.name.trim() || 'Player Model',
    description:
      input.description?.trim() ||
      `Published Toolbox model by ${input.creator} (${input.parts.length} parts)`,
    creator: input.creator.trim() || 'Player1',
    creatorId: input.creatorId,
    year: input.year,
    category: input.category,
    previewColor,
    thumbnailDataUrl: input.thumbnailDataUrl,
    parts: input.parts,
    createdAt: nowIso
  };

  let savedModel = optimistic;
  try {
    const res = await fetch('/api/toolbox-models', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(optimistic)
    });
    if (res.ok) {
      const data = (await res.json()) as { model?: PublishedToolboxModel };
      if (data.model && typeof data.model.id === 'string') {
        savedModel = data.model;
      }
    }
  } catch {
    // Offline fallback to localStorage
  }

  const models = upsertLocalPublishedToolboxModelsFixed(savedModel);
  return { model: savedModel, models };
}

function upsertLocalPublishedToolboxModelsFixed(model: PublishedToolboxModel): PublishedToolboxModel[] {
  return upsertLocalPublishedToolboxModel(model);
}

export async function deletePublishedToolboxModelFromServer(
  id: string
): Promise<PublishedToolboxModel[]> {
  try {
    await fetch(`/api/toolbox-models/${encodeURIComponent(id)}`, { method: 'DELETE' });
  } catch {
    // Ignore offline errors
  }
  return removeLocalPublishedToolboxModel(id);
}
