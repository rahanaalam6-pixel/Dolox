import * as THREE from 'three';
import {
  BrickInstance,
  BrickMeshType,
  SurfaceType,
  ToolboxModelCategory
} from '../types/roblox';
import { normalizeToolboxModelParts } from './toolboxModelsStorage';

export interface ParsedPcToolboxModel {
  suggestedName: string;
  suggestedDesc: string;
  suggestedCategory: ToolboxModelCategory;
  previewColor: string;
  parts: Omit<BrickInstance, 'id'>[];
  fileFormat: 'obj' | 'rbxmx' | 'json';
  summary: string;
}

const VALID_SURFACES = new Set<SurfaceType>([
  'studs',
  'inlets',
  'smooth',
  'universal',
  'wood',
  'slate',
  'neon'
]);

const VALID_CATEGORIES = new Set<ToolboxModelCategory>([
  'models',
  'parts',
  'brickbattle',
  'obby',
  'buildings'
]);

const VALID_MESH_TYPES = new Set<BrickMeshType>([
  'block',
  'sphere',
  'cylinder',
  'cone',
  'wedge',
  'custom_obj'
]);

function stripExt(filename: string): string {
  return filename
    .replace(/\.(dolox-model\.json|rbxmx|rbxm|obj|json)$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
}

function clamp(n: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeColor(raw: unknown, fallback = '#0d69ac'): string {
  if (typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.trim())) {
    return raw.trim().toLowerCase();
  }
  return fallback;
}

function parseObjFileText(
  rawText: string,
  filename: string,
  options: { defaultColor: string; defaultSurface: SurfaceType; objScale: number }
): ParsedPcToolboxModel {
  const cleanLines: string[] = [];
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let vertCount = 0;
  let faceCount = 0;

  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const kind = parts[0];

    if (kind === 'v' && parts.length >= 4) {
      const x = Number(parts[1]);
      const y = Number(parts[2]);
      const z = Number(parts[3]);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        vertCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
        cleanLines.push(`v ${x} ${y} ${z}`);
      }
    } else if (kind === 'vt' && parts.length >= 3) {
      const u = Number(parts[1]);
      const v = Number(parts[2]);
      if (Number.isFinite(u) && Number.isFinite(v)) {
        cleanLines.push(`vt ${u} ${v}`);
      }
    } else if (kind === 'vn' && parts.length >= 4) {
      const x = Number(parts[1]);
      const y = Number(parts[2]);
      const z = Number(parts[3]);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        cleanLines.push(`vn ${x} ${y} ${z}`);
      }
    } else if (kind === 'f' && parts.length >= 4) {
      const validFace = parts.slice(1).every(tok => /^-?\d+(\/-?\d*){0,2}$/.test(tok));
      if (validFace) {
        faceCount++;
        cleanLines.push(line);
      }
    }
    if (cleanLines.length >= 1600) break;
  }

  if (vertCount < 3 || faceCount < 1) {
    throw new Error('This .OBJ file has no valid 3D vertices or faces.');
  }

  const objText = cleanLines.join('\n').slice(0, 48000);
  const spanX = Math.max(0.01, maxX - minX);
  const spanY = Math.max(0.01, maxY - minY);
  const spanZ = Math.max(0.01, maxZ - minZ);
  const maxSpan = Math.max(spanX, spanY, spanZ, 0.01);
  const targetScale = clamp(options.objScale, 1, 24, 5);

  const sizeX = Number(clamp((spanX / maxSpan) * targetScale, 0.8, 32, 4).toFixed(2));
  const sizeY = Number(clamp((spanY / maxSpan) * targetScale, 0.8, 32, 4).toFixed(2));
  const sizeZ = Number(clamp((spanZ / maxSpan) * targetScale, 0.8, 32, 4).toFixed(2));

  const name = stripExt(filename).slice(0, 48) || 'Custom 3D Model';
  const part: Omit<BrickInstance, 'id'> = {
    name,
    x: 0,
    y: Number((sizeY / 2).toFixed(2)),
    z: 0,
    sizeX,
    sizeY,
    sizeZ,
    color: options.defaultColor,
    surface: options.defaultSurface,
    anchored: true,
    meshType: 'custom_obj',
    meshObjText: objText
  };

  return {
    suggestedName: name,
    suggestedDesc: `3D .OBJ Toolbox model (${vertCount} vertices, ${faceCount} faces)`,
    suggestedCategory: 'models',
    previewColor: options.defaultColor,
    parts: [part],
    fileFormat: 'obj',
    summary: `Loaded .OBJ mesh (${vertCount} vertices, ${faceCount} faces)`
  };
}

function readXmlDirectText(propsEl: Element, tagName: string, nameAttr: string): string | null {
  for (const child of Array.from(propsEl.children)) {
    if (
      child.tagName.toLowerCase() === tagName.toLowerCase() &&
      child.getAttribute('name')?.toLowerCase() === nameAttr.toLowerCase()
    ) {
      return child.textContent?.trim() ?? null;
    }
  }
  return null;
}

function readXmlVector3(propsEl: Element, nameAttr: string): [number, number, number] | null {
  for (const child of Array.from(propsEl.children)) {
    if (
      child.tagName.toLowerCase() === 'vector3' &&
      child.getAttribute('name')?.toLowerCase() === nameAttr.toLowerCase()
    ) {
      const x = Number(child.querySelector('X, x')?.textContent ?? '0');
      const y = Number(child.querySelector('Y, y')?.textContent ?? '0');
      const z = Number(child.querySelector('Z, z')?.textContent ?? '0');
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        return [x, y, z];
      }
    }
  }
  return null;
}

function readXmlCFrame(propsEl: Element): {
  pos: [number, number, number];
  rot?: [number, number, number];
} | null {
  for (const child of Array.from(propsEl.children)) {
    if (
      child.tagName.toLowerCase() === 'coordinateframe' &&
      child.getAttribute('name')?.toLowerCase() === 'cframe'
    ) {
      const x = Number(child.querySelector('X, x')?.textContent ?? '0');
      const y = Number(child.querySelector('Y, y')?.textContent ?? '0');
      const z = Number(child.querySelector('Z, z')?.textContent ?? '0');
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        return null;
      }

      const r00Text = child.querySelector('R00, r00')?.textContent;
      if (r00Text !== null && r00Text !== undefined) {
        const num = (sel: string, fb: number) => {
          const v = Number(child.querySelector(sel)?.textContent ?? fb);
          return Number.isFinite(v) ? v : fb;
        };
        const m = new THREE.Matrix4().set(
          num('R00, r00', 1), num('R01, r01', 0), num('R02, r02', 0), 0,
          num('R10, r10', 0), num('R11, r11', 1), num('R12, r12', 0), 0,
          num('R20, r20', 0), num('R21, r21', 0), num('R22, r22', 1), 0,
          0, 0, 0, 1
        );
        const euler = new THREE.Euler(0, 0, 0, 'YXZ').setFromRotationMatrix(m);
        const toDeg = (r: number) => Math.round(THREE.MathUtils.radToDeg(r) * 10) / 10;
        const rot: [number, number, number] = [toDeg(euler.x), toDeg(euler.y), toDeg(euler.z)];
        if (rot[0] !== 0 || rot[1] !== 0 || rot[2] !== 0) {
          return { pos: [x, y, z], rot };
        }
      }

      return { pos: [x, y, z] };
    }
  }
  return null;
}

function readXmlColorHex(propsEl: Element, fallback: string): string {
  // Color3uint8 (decimal packed RGB e.g. 4291045404)
  const uint8Raw = readXmlDirectText(propsEl, 'Color3uint8', 'Color3uint8');
  if (uint8Raw && /^\d+$/.test(uint8Raw)) {
    const val = Number(uint8Raw) >>> 0;
    const r = (val >> 16) & 0xff;
    const g = (val >> 8) & 0xff;
    const b = val & 0xff;
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // Color3 floats (R, G, B in 0..1)
  for (const child of Array.from(propsEl.children)) {
    if (child.tagName.toLowerCase() === 'color3') {
      const r = Number(child.querySelector('R, r')?.textContent ?? '');
      const g = Number(child.querySelector('G, g')?.textContent ?? '');
      const b = Number(child.querySelector('B, b')?.textContent ?? '');
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        const toByte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
        return `#${toByte(r).toString(16).padStart(2, '0')}${toByte(g).toString(16).padStart(2, '0')}${toByte(b).toString(16).padStart(2, '0')}`;
      }
    }
  }
  return fallback;
}

function parseRbxmxXml(
  rawText: string,
  filename: string,
  options: { defaultColor: string; defaultSurface: SurfaceType }
): ParsedPcToolboxModel {
  if (typeof DOMParser === 'undefined') {
    throw new Error('XML parser is unavailable in this browser.');
  }
  const doc = new DOMParser().parseFromString(rawText, 'application/xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('Invalid Roblox XML (.rbxmx). Please select a text .rbxmx, .dolox-model.json, or .obj file.');
  }

  const items = Array.from(doc.querySelectorAll('Item'));
  const rawBricks: BrickInstance[] = [];
  let modelTitle = '';

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const cls = (item.getAttribute('class') || '').toLowerCase();
    const propsEl = Array.from(item.children).find(c => c.tagName === 'Properties');
    if (!propsEl) continue;

    if (cls === 'model' && !modelTitle) {
      modelTitle = readXmlDirectText(propsEl, 'string', 'Name') || '';
      continue;
    }

    if (
      cls !== 'part' &&
      cls !== 'wedgepart' &&
      cls !== 'spawnlocation' &&
      cls !== 'trusspart' &&
      cls !== 'seat'
    ) {
      continue;
    }

    const name = readXmlDirectText(propsEl, 'string', 'Name') || `Part_${rawBricks.length + 1}`;
    const size = readXmlVector3(propsEl, 'size') || readXmlVector3(propsEl, 'Size') || [4, 1, 2];
    const cf = readXmlCFrame(propsEl);
    const pos = cf?.pos || [0, size[1] / 2, 0];
    const rot = cf?.rot;
    const color = readXmlColorHex(propsEl, options.defaultColor);
    const anchoredRaw = readXmlDirectText(propsEl, 'bool', 'Anchored');
    const anchored = anchoredRaw ? anchoredRaw.toLowerCase() === 'true' : true;
    const transpRaw = readXmlDirectText(propsEl, 'float', 'Transparency');
    const transp = transpRaw ? clamp(Number(transpRaw), 0, 0.9, 0) : 0;
    const shapeRaw = readXmlDirectText(propsEl, 'token', 'shape');

    let meshType: BrickMeshType | undefined;
    if (cls === 'wedgepart') meshType = 'wedge';
    else if (shapeRaw === '0') meshType = 'sphere';
    else if (shapeRaw === '2') meshType = 'cylinder';

    rawBricks.push({
      id: `rbx_import_${i}`,
      name: name.slice(0, 40),
      x: pos[0],
      y: pos[1],
      z: pos[2],
      ...(rot && rot[0] !== 0 ? { rotX: rot[0] } : {}),
      ...(rot && rot[1] !== 0 ? { rotY: rot[1] } : {}),
      ...(rot && rot[2] !== 0 ? { rotZ: rot[2] } : {}),
      sizeX: clamp(size[0], 0.5, 64, 4),
      sizeY: clamp(size[1], 0.5, 64, 1),
      sizeZ: clamp(size[2], 0.5, 64, 2),
      color,
      surface: options.defaultSurface,
      anchored,
      ...(meshType ? { meshType } : {}),
      ...(transp > 0 ? { transparency: transp } : {})
    });
  }

  const normalized = normalizeToolboxModelParts(rawBricks);
  if (normalized.length === 0) {
    throw new Error('No <Item class="Part"> elements were found inside this .RBXMX file.');
  }

  const cleanName = (modelTitle || stripExt(filename) || 'Imported RBXMX Model').slice(0, 48);
  return {
    suggestedName: cleanName,
    suggestedDesc: `Imported Roblox XML model (${normalized.length} parts)`,
    suggestedCategory: 'models',
    previewColor: normalized[0]?.color || options.defaultColor,
    parts: normalized,
    fileFormat: 'rbxmx',
    summary: `Loaded .RBXMX model (${normalized.length} part${normalized.length === 1 ? '' : 's'})`
  };
}

function parseJsonModelFile(
  rawText: string,
  filename: string,
  options: { defaultColor: string; defaultSurface: SurfaceType }
): ParsedPcToolboxModel {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Invalid JSON model file.');
  }

  const obj =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;

  const rawArray = Array.isArray(parsed)
    ? parsed
    : obj && Array.isArray(obj.parts)
    ? obj.parts
    : obj && Array.isArray(obj.bricks)
    ? obj.bricks
    : null;

  if (!rawArray || rawArray.length === 0) {
    throw new Error('JSON model file must contain a "parts" or "bricks" array.');
  }

  const hydrated: BrickInstance[] = [];
  for (let i = 0; i < rawArray.length && hydrated.length < 180; i++) {
    const item = rawArray[i];
    if (!item || typeof item !== 'object') continue;
    const src = item as Record<string, unknown>;
    const surface =
      typeof src.surface === 'string' && VALID_SURFACES.has(src.surface as SurfaceType)
        ? (src.surface as SurfaceType)
        : options.defaultSurface;
    const meshType =
      typeof src.meshType === 'string' && VALID_MESH_TYPES.has(src.meshType as BrickMeshType)
        ? (src.meshType as BrickMeshType)
        : undefined;

    hydrated.push({
      id: `json_import_${i}`,
      name: typeof src.name === 'string' ? src.name.slice(0, 40) : `Part_${i + 1}`,
      x: clamp(Number(src.x), -512, 512, 0),
      y: clamp(Number(src.y), -40, 256, 1),
      z: clamp(Number(src.z), -512, 512, 0),
      ...(typeof src.rotX === 'number' && src.rotX !== 0 ? { rotX: clamp(src.rotX, -360, 360, 0) } : {}),
      ...(typeof src.rotY === 'number' && src.rotY !== 0 ? { rotY: clamp(src.rotY, -360, 360, 0) } : {}),
      ...(typeof src.rotZ === 'number' && src.rotZ !== 0 ? { rotZ: clamp(src.rotZ, -360, 360, 0) } : {}),
      sizeX: clamp(Number(src.sizeX), 0.5, 64, 2),
      sizeY: clamp(Number(src.sizeY), 0.5, 64, 1),
      sizeZ: clamp(Number(src.sizeZ), 0.5, 64, 4),
      color: sanitizeColor(src.color, options.defaultColor),
      surface,
      anchored: typeof src.anchored === 'boolean' ? src.anchored : true,
      ...(meshType ? { meshType } : {}),
      ...(typeof src.meshObjText === 'string' ? { meshObjText: src.meshObjText } : {}),
      ...(typeof src.transparency === 'number'
        ? { transparency: clamp(src.transparency, 0, 0.9, 0) }
        : {}),
      ...(typeof src.isLava === 'boolean' ? { isLava: src.isLava } : {}),
      ...(typeof src.touchAction === 'string'
        ? { touchAction: src.touchAction as BrickInstance['touchAction'] }
        : {})
    });
  }

  const normalized = normalizeToolboxModelParts(hydrated);
  if (normalized.length === 0) {
    throw new Error('No valid parts found inside this JSON model file.');
  }

  const suggestedName =
    (obj && typeof obj.name === 'string' && obj.name.trim()) ||
    stripExt(filename) ||
    'Imported PC Model';
  const suggestedDesc =
    (obj && typeof obj.description === 'string' && obj.description.trim()) ||
    `Imported PC model file (${normalized.length} parts)`;
  const suggestedCategory =
    obj && typeof obj.category === 'string' && VALID_CATEGORIES.has(obj.category as ToolboxModelCategory)
      ? (obj.category as ToolboxModelCategory)
      : 'models';
  const previewColor =
    obj && typeof obj.previewColor === 'string'
      ? sanitizeColor(obj.previewColor, normalized[0]?.color || options.defaultColor)
      : normalized[0]?.color || options.defaultColor;

  return {
    suggestedName: suggestedName.slice(0, 48),
    suggestedDesc: suggestedDesc.slice(0, 180),
    suggestedCategory,
    previewColor,
    parts: normalized,
    fileFormat: 'json',
    summary: `Loaded .JSON model (${normalized.length} part${normalized.length === 1 ? '' : 's'})`
  };
}

export async function parsePcToolboxModelFile(
  file: File,
  options?: { defaultColor?: string; defaultSurface?: SurfaceType; objScale?: number }
): Promise<ParsedPcToolboxModel> {
  const defaultColor = options?.defaultColor || '#0d69ac';
  const defaultSurface = options?.defaultSurface || 'studs';
  const objScale = options?.objScale ?? 5;
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.rbxm')) {
    const buf = await file.arrayBuffer();
    const head = new TextDecoder().decode(buf.slice(0, 16));
    if (head.includes('<roblox!')) {
      throw new Error('Binary .RBXM files are not supported in-browser. Export as XML (.RBXMX), .OBJ, or .JSON.');
    }
    const xmlText = new TextDecoder().decode(buf);
    return parseRbxmxXml(xmlText, file.name, { defaultColor, defaultSurface });
  }

  const text = await file.text();
  if (lowerName.endsWith('.obj')) {
    return parseObjFileText(text, file.name, { defaultColor, defaultSurface, objScale });
  }
  if (lowerName.endsWith('.rbxmx') || lowerName.endsWith('.xml') || text.trimStart().startsWith('<roblox')) {
    return parseRbxmxXml(text, file.name, { defaultColor, defaultSurface });
  }
  return parseJsonModelFile(text, file.name, { defaultColor, defaultSurface });
}

function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToolboxModelToPcFile(
  name: string,
  parts: Omit<BrickInstance, 'id'>[],
  meta?: { description?: string; category?: ToolboxModelCategory; previewColor?: string }
): void {
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'dolox_model';

  const payload = {
    name,
    description: meta?.description || `DOLOX Toolbox Model (${parts.length} parts)`,
    category: meta?.category || 'models',
    previewColor: meta?.previewColor || parts[0]?.color || '#0d69ac',
    parts
  };
  triggerFileDownload(`${slug}.dolox-model.json`, JSON.stringify(payload, null, 2), 'application/json');
}

export function downloadSamplePcModelTemplate(format: 'obj' | 'rbxmx' | 'json'): void {
  if (format === 'obj') {
    const obj = `# DOLOX Studio PC 3D Model Template (.OBJ)
# Edit in Blender or any text editor, then upload to Toolbox!
v -1.0 -1.0 1.0
v 1.0 -1.0 1.0
v 1.0 -1.0 -1.0
v -1.0 -1.0 -1.0
v 0.0 1.6 0.0
f 1 2 3
f 1 3 4
f 1 2 5
f 2 3 5
f 3 4 5
f 4 1 5
`;
    triggerFileDownload('Dolox_Pyramid_Model_Template.obj', obj, 'text/plain');
    return;
  }

  if (format === 'rbxmx') {
    const rbxmx = `<roblox version="4">
  <Item class="Model" referent="RBX0">
    <Properties>
      <string name="Name">Classic Watchtower</string>
    </Properties>
    <Item class="Part" referent="RBX1">
      <Properties>
        <string name="Name">TowerBase</string>
        <Vector3 name="size"><X>6</X><Y>2</Y><Z>6</Z></Vector3>
        <CoordinateFrame name="CFrame"><X>0</X><Y>1</Y><Z>0</Z></CoordinateFrame>
        <Color3 name="Color"><R>0.39</R><G>0.37</G><B>0.38</B></Color3>
        <bool name="Anchored">true</bool>
      </Properties>
    </Item>
    <Item class="Part" referent="RBX2">
      <Properties>
        <string name="Name">TowerPillar</string>
        <Vector3 name="size"><X>3</X><Y>8</Y><Z>3</Z></Vector3>
        <CoordinateFrame name="CFrame"><X>0</X><Y>6</Y><Z>0</Z></CoordinateFrame>
        <Color3 name="Color"><R>0.77</R><G>0.16</G><B>0.11</B></Color3>
        <bool name="Anchored">true</bool>
      </Properties>
    </Item>
    <Item class="Part" referent="RBX3">
      <Properties>
        <string name="Name">LookoutDeck</string>
        <Vector3 name="size"><X>7</X><Y>1</Y><Z>7</Z></Vector3>
        <CoordinateFrame name="CFrame"><X>0</X><Y>10.5</Y><Z>0</Z></CoordinateFrame>
        <Color3 name="Color"><R>0.96</R><G>0.80</G><B>0.18</B></Color3>
        <bool name="Anchored">true</bool>
      </Properties>
    </Item>
  </Item>
</roblox>`;
    triggerFileDownload('Dolox_Watchtower_Template.rbxmx', rbxmx, 'application/xml');
    return;
  }

  const jsonTemplate = {
    name: 'Classic Obby Arch',
    description: 'Editable DOLOX PC model template (JSON)',
    category: 'buildings',
    previewColor: '#0d69ac',
    parts: [
      { name: 'LeftPillar', x: -3, y: 3, z: 0, sizeX: 2, sizeY: 6, sizeZ: 2, color: '#a19f9d', surface: 'studs', anchored: true },
      { name: 'RightPillar', x: 3, y: 3, z: 0, sizeX: 2, sizeY: 6, sizeZ: 2, color: '#a19f9d', surface: 'studs', anchored: true },
      { name: 'TopBeam', x: 0, y: 6.5, z: 0, sizeX: 8, sizeY: 1, sizeZ: 2.5, color: '#0d69ac', surface: 'studs', anchored: true }
    ]
  };
  triggerFileDownload('Dolox_Arch_Template.dolox-model.json', JSON.stringify(jsonTemplate, null, 2), 'application/json');
}
