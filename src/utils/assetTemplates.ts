import { CustomAssetCategory } from '../types/roblox';

export interface TemplateFileInfo {
  category: CustomAssetCategory;
  filename: string;
  secondaryFilename?: string;
  label: string;
  dimensionsLabel: string;
}

export const ASSET_TEMPLATE_INFO: Record<CustomAssetCategory, TemplateFileInfo> = {
  shirt: {
    category: 'shirt',
    filename: 'DOLOX_Shirt_Template_2008_2015.png',
    label: 'Shirt Template (585×559 PNG)',
    dimensionsLabel: '585 × 559 px R6 Shirt Layout'
  },
  tshirt: {
    category: 'tshirt',
    filename: 'DOLOX_TShirt_Template_2008_2015.png',
    label: 'T-Shirt Template (256×256 PNG)',
    dimensionsLabel: '256 × 256 px Transparent Decal'
  },
  pants: {
    category: 'pants',
    filename: 'DOLOX_Pants_Template_2008_2015.png',
    label: 'Pants Template (585×559 PNG)',
    dimensionsLabel: '585 × 559 px R6 Pants Layout'
  },
  mesh: {
    category: 'mesh',
    filename: 'DOLOX_Mesh_Template_2008_2015.obj',
    secondaryFilename: 'DOLOX_Mesh_Texture_Template_2008_2015.png',
    label: '3D Mesh Template (.OBJ + Texture PNG)',
    dimensionsLabel: 'Wavefront .OBJ + 256 × 256 UV PNG'
  },
  hat: {
    category: 'hat',
    filename: 'DOLOX_Hat_Texture_Template_2008_2015.png',
    label: 'Hat Texture Template (256×256 PNG)',
    dimensionsLabel: '256 × 256 px Hat UV Texture'
  },
  hair: {
    category: 'hair',
    filename: 'DOLOX_Hair_Texture_Template_2008_2015.png',
    label: 'Hair Texture Template (256×256 PNG)',
    dimensionsLabel: '256 × 256 px Hair Strand Texture'
  },
  gear: {
    category: 'gear',
    filename: 'DOLOX_Gear_Texture_Template_2008_2015.png',
    label: 'Gear Texture Template (256×256 PNG)',
    dimensionsLabel: '256 × 256 px Gear Skin Texture'
  },
  face: {
    category: 'face',
    filename: 'DOLOX_Face_Template_2008_2015.png',
    label: 'Face Decal Template (256×256 PNG)',
    dimensionsLabel: '256 × 256 px Transparent Face Decal'
  }
};

export const CLASSIC_MESH_OBJ_TEMPLATE = `# DOLOX 2008-2015 3D Mesh Template (Wavefront .OBJ)
# Edit vertices (v) and faces (f) or export from Blender, then upload this .obj file!
o DOLOX_Classic_Crown_Mesh
v -0.60 0.00 -0.60
v 0.60 0.00 -0.60
v 0.60 0.00 0.60
v -0.60 0.00 0.60
v -0.65 0.45 -0.65
v 0.65 0.45 -0.65
v 0.65 0.45 0.65
v -0.65 0.45 0.65
v 0.00 0.95 -0.65
v 0.65 0.95 0.00
v 0.00 0.95 0.65
v -0.65 0.95 0.00
vt 0.0 0.0
vt 1.0 0.0
vt 1.0 1.0
vt 0.0 1.0
f 1/1 2/2 6/3 5/4
f 2/1 3/2 7/3 6/4
f 3/1 4/2 8/3 7/4
f 4/1 1/2 5/3 8/4
f 5/1 6/2 9/3
f 6/1 7/2 10/3
f 7/1 8/2 11/3
f 8/1 5/2 12/3
f 1/1 4/2 3/3 2/4
`;

function drawR6TemplateGrid(
  ctx: CanvasRenderingContext2D,
  kind: 'shirt' | 'pants'
): void {
  const w = 585;
  const h = 559;
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(0, 0, w, h);

  // Subtle classic Roblox template header
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.fillText(
    kind === 'shirt'
      ? 'DOLOX 2008-2015 R6 SHIRT TEMPLATE (585x559)'
      : 'DOLOX 2008-2015 R6 PANTS TEMPLATE (585x559)',
    14,
    24
  );

  const torsoFill = kind === 'shirt' ? '#2563eb' : '#334155';
  const limbFill = kind === 'shirt' ? '#3b82f6' : '#1d4ed8';

  const drawBox = (
    x: number,
    y: number,
    bw: number,
    bh: number,
    fill: string,
    border: string,
    label: string
  ) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, bw - 2, bh - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + bw / 2, y + bh / 2);
  };

  // Torso template net (Top half)
  drawBox(231, 8, 128, 64, torsoFill, '#f59e0b', 'UP');
  drawBox(165, 74, 64, 128, torsoFill, '#3b82f6', 'L');
  drawBox(231, 74, 128, 128, torsoFill, '#ef4444', 'FRONT');
  drawBox(361, 74, 64, 128, torsoFill, '#10b981', 'R');
  drawBox(427, 74, 128, 128, torsoFill, '#eab308', 'BACK');
  drawBox(231, 204, 128, 64, torsoFill, '#a855f7', 'DOWN');

  // Right Arm / Right Leg Net (Bottom Left)
  const rLabel = kind === 'shirt' ? 'R ARM' : 'R LEG';
  drawBox(217, 289, 64, 64, limbFill, '#f59e0b', 'UP');
  drawBox(19, 355, 64, 128, limbFill, '#eab308', `${rLabel} BACK`);
  drawBox(85, 355, 64, 128, limbFill, '#3b82f6', 'LEFT');
  drawBox(151, 355, 64, 128, limbFill, '#10b981', 'RIGHT');
  drawBox(217, 355, 64, 128, limbFill, '#ef4444', `${rLabel} FRONT`);
  drawBox(217, 485, 64, 64, limbFill, '#a855f7', 'DOWN');

  // Left Arm / Left Leg Net (Bottom Right)
  const lLabel = kind === 'shirt' ? 'L ARM' : 'L LEG';
  drawBox(308, 289, 64, 64, limbFill, '#f59e0b', 'UP');
  drawBox(308, 355, 64, 128, limbFill, '#ef4444', `${lLabel} FRONT`);
  drawBox(374, 355, 64, 128, limbFill, '#10b981', 'RIGHT');
  drawBox(440, 355, 64, 128, limbFill, '#3b82f6', 'LEFT');
  drawBox(506, 355, 64, 128, limbFill, '#eab308', `${lLabel} BACK`);
  drawBox(308, 485, 64, 64, limbFill, '#a855f7', 'DOWN');

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

export function renderTemplatePngDataUrl(category: CustomAssetCategory): string {
  const canvas = document.createElement('canvas');

  if (category === 'shirt' || category === 'pants') {
    canvas.width = 585;
    canvas.height = 559;
    const ctx = canvas.getContext('2d')!;
    drawR6TemplateGrid(ctx, category);
    return canvas.toDataURL('image/png');
  }

  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (category === 'tshirt') {
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(0,95,184,0.85)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(20, 20, 216, 216);
    ctx.setLineDash([]);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(58, 58, 140, 140);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(58, 58, 140, 140);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DOLOX', 128, 114);
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('T-SHIRT', 128, 154);
    return canvas.toDataURL('image/png');
  }

  if (category === 'hat') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 256, 90);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 90, 256, 36);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 126, 256, 130);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAT TOP / CROWN', 128, 50);
    ctx.fillStyle = '#111827';
    ctx.fillText('HAT BAND TRIM', 128, 114);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('HAT BRIM / SIDES', 128, 195);
    return canvas.toDataURL('image/png');
  }

  if (category === 'hair') {
    ctx.fillStyle = '#5a3825';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? '#784c33' : '#3d2417';
      ctx.fillRect(x, 0, 8, 256);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, 72, 256, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAIR TEXTURE TEMPLATE', 128, 224);
    return canvas.toDataURL('image/png');
  }

  if (category === 'gear') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#0d69ac';
    ctx.fillRect(0, 0, 256, 120);
    ctx.fillStyle = '#f5cd2f';
    ctx.fillRect(0, 120, 256, 36);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 156, 256, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GEAR BLADE / BODY', 128, 66);
    ctx.fillStyle = '#111827';
    ctx.fillText('TRIM / GUARD', 128, 144);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('HANDLE / GRIP', 128, 212);
    return canvas.toDataURL('image/png');
  }

  if (category === 'face') {
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.3)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(18, 18, 220, 220);
    ctx.setLineDash([]);
    // Classic transparent face guide
    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.arc(82, 92, 13, 0, Math.PI * 2);
    ctx.arc(82, 110, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(69, 92, 26, 18);
    ctx.beginPath();
    ctx.arc(174, 92, 13, 0, Math.PI * 2);
    ctx.arc(174, 110, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(161, 92, 26, 18);
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 118, 52, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    return canvas.toDataURL('image/png');
  }

  // Mesh UV Texture template
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 32; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 10);
    ctx.lineTo(i, 246);
    ctx.moveTo(10, i);
    ctx.lineTo(246, i);
    ctx.stroke();
  }
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('3D MESH UV TEXTURE', 128, 118);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText('Paint & upload with your .OBJ mesh', 128, 146);
  return canvas.toDataURL('image/png');
}

function triggerBrowserDownload(href: string, filename: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadAssetTemplateToPc(
  category: CustomAssetCategory,
  meshPart: 'obj' | 'texture' = 'obj'
): string {
  const meta = ASSET_TEMPLATE_INFO[category];
  if (category === 'mesh' && meshPart === 'obj') {
    const blob = new Blob([CLASSIC_MESH_OBJ_TEMPLATE], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerBrowserDownload(url, meta.filename);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return meta.filename;
  }

  const dataUrl = renderTemplatePngDataUrl(category);
  const outName =
    category === 'mesh' && meta.secondaryFilename ? meta.secondaryFilename : meta.filename;
  triggerBrowserDownload(dataUrl, outName);
  return outName;
}
