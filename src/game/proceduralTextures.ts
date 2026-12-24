import * as THREE from 'three';
import { FaceType } from '../types/roblox';
import { CLASSIC_PANTS } from '../data/robloxHistory';
import { getCustomAssetById } from '../utils/customAssetsStorage';

// Cache generated textures so we don't recreate them every frame
const textureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Wraps an uploaded image DataURL in a cached THREE.CanvasTexture that updates when loaded.
 */
export function getDataUrlTexture(
  cacheKey: string,
  dataUrl: string,
  size = 256,
  transparentBg = false,
  r6TemplateKind?: 'shirt' | 'pants'
): THREE.CanvasTexture {
  const fullKey = `${cacheKey}_${r6TemplateKind || 'raw'}_${dataUrl.length}_${dataUrl.slice(-16)}`;
  if (textureCache.has(fullKey)) {
    return textureCache.get(fullKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  if (!transparentBg) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(fullKey, texture);

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      if (transparentBg) {
        ctx.clearRect(0, 0, size, size);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
      }

      const isR6Template =
        Boolean(r6TemplateKind) &&
        img.width >= 360 &&
        img.height > 0 &&
        Math.abs(img.width / img.height - 585 / 559) < 0.05;

      if (isR6Template && r6TemplateKind === 'shirt') {
        const sx = Math.round(img.width * (231 / 585));
        const sy = Math.round(img.height * (74 / 559));
        const sw = Math.round(img.width * (128 / 585));
        const sh = Math.round(img.height * (128 / 559));
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
      } else if (isR6Template && r6TemplateKind === 'pants') {
        const sx = Math.round(img.width * (217 / 585));
        const sy = Math.round(img.height * (355 / 559));
        const sw = Math.round(img.width * (64 / 585));
        const sh = Math.round(img.height * (128 / 559));
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
      } else {
        ctx.drawImage(img, 0, 0, size, size);
      }
      texture.needsUpdate = true;
    };
    img.src = dataUrl;
  }

  return texture;
}

export interface BoxFaceTextures {
  px: THREE.CanvasTexture; // +X (Right side)
  nx: THREE.CanvasTexture; // -X (Left side)
  py: THREE.CanvasTexture; // +Y (Up / Top)
  ny: THREE.CanvasTexture; // -Y (Down / Bottom)
  pz: THREE.CanvasTexture; // +Z (Front)
  nz: THREE.CanvasTexture; // -Z (Back)
}

export interface CustomShirtFaceTextures {
  torso: BoxFaceTextures;
  leftArm: BoxFaceTextures;
  rightArm: BoxFaceTextures;
}

const customShirtFacesCache = new Map<string, CustomShirtFaceTextures>();

/**
 * Slices a 585x559 R6 Shirt template (or stretches a plain shirt image) onto
 * all 6 faces of Torso, Left Arm, and Right Arm — never touching Left/Right Leg.
 * Transparent areas (e.g. open neck or short sleeves) reveal the base body colors.
 */
export function getCustomShirtFaceTextures(
  shirtId: string,
  dataUrl: string,
  torsoBg = '#0d69ac',
  leftArmBg = '#f5cd2f',
  rightArmBg = '#f5cd2f'
): CustomShirtFaceTextures {
  const sig = `${dataUrl.length}_${dataUrl.slice(-16)}`;
  const cacheKey = `cust_shirt_faces_${shirtId}_${sig}_${torsoBg}_${leftArmBg}_${rightArmBg}`;
  const cached = customShirtFacesCache.get(cacheKey);
  if (cached) return cached;

  const makeFace = (w: number, h: number, bg: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas, ctx, tex };
  };

  const makePart = (fw: number, fh: number, sw: number, bg: string) => ({
    px: makeFace(sw, fh, bg),
    nx: makeFace(sw, fh, bg),
    py: makeFace(fw, sw, bg),
    ny: makeFace(fw, sw, bg),
    pz: makeFace(fw, fh, bg),
    nz: makeFace(fw, fh, bg)
  });

  const torso = makePart(128, 128, 64, torsoBg);
  const leftArm = makePart(64, 128, 64, leftArmBg);
  const rightArm = makePart(64, 128, 64, rightArmBg);

  const result: CustomShirtFaceTextures = {
    torso: {
      px: torso.px.tex,
      nx: torso.nx.tex,
      py: torso.py.tex,
      ny: torso.ny.tex,
      pz: torso.pz.tex,
      nz: torso.nz.tex
    },
    leftArm: {
      px: leftArm.px.tex,
      nx: leftArm.nx.tex,
      py: leftArm.py.tex,
      ny: leftArm.ny.tex,
      pz: leftArm.pz.tex,
      nz: leftArm.nz.tex
    },
    rightArm: {
      px: rightArm.px.tex,
      nx: rightArm.nx.tex,
      py: rightArm.py.tex,
      ny: rightArm.ny.tex,
      pz: rightArm.pz.tex,
      nz: rightArm.nz.tex
    }
  };

  customShirtFacesCache.set(cacheKey, result);

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      const iw = img.width;
      const ih = img.height;
      const isR6Template =
        iw >= 360 && ih > 0 && Math.abs(iw / ih - 585 / 559) < 0.05;

      const drawCrop = (
        target: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture },
        bg: string,
        rx: number,
        ry: number,
        rw: number,
        rh: number
      ) => {
        target.ctx.fillStyle = bg;
        target.ctx.fillRect(0, 0, target.canvas.width, target.canvas.height);
        const sx = Math.round(iw * (rx / 585));
        const sy = Math.round(ih * (ry / 559));
        const sw = Math.max(1, Math.round(iw * (rw / 585)));
        const sh = Math.max(1, Math.round(ih * (rh / 559)));
        target.ctx.drawImage(img, sx, sy, sw, sh, 0, 0, target.canvas.width, target.canvas.height);
        target.tex.needsUpdate = true;
      };

      const drawFull = (
        target: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture },
        bg: string
      ) => {
        target.ctx.fillStyle = bg;
        target.ctx.fillRect(0, 0, target.canvas.width, target.canvas.height);
        target.ctx.drawImage(img, 0, 0, target.canvas.width, target.canvas.height);
        target.tex.needsUpdate = true;
      };

      if (isR6Template) {
        // Torso net
        drawCrop(torso.py, torsoBg, 231, 8, 128, 64);
        drawCrop(torso.nx, torsoBg, 165, 74, 64, 128);
        drawCrop(torso.pz, torsoBg, 231, 74, 128, 128);
        drawCrop(torso.px, torsoBg, 361, 74, 64, 128);
        drawCrop(torso.nz, torsoBg, 427, 74, 128, 128);
        drawCrop(torso.ny, torsoBg, 231, 204, 128, 64);

        // Right Arm net (character's arm at +X)
        drawCrop(rightArm.py, rightArmBg, 217, 289, 64, 64);
        drawCrop(rightArm.nz, rightArmBg, 19, 355, 64, 128);
        drawCrop(rightArm.nx, rightArmBg, 85, 355, 64, 128);
        drawCrop(rightArm.px, rightArmBg, 151, 355, 64, 128);
        drawCrop(rightArm.pz, rightArmBg, 217, 355, 64, 128);
        drawCrop(rightArm.ny, rightArmBg, 217, 485, 64, 64);

        // Left Arm net (character's arm at -X)
        drawCrop(leftArm.py, leftArmBg, 308, 289, 64, 64);
        drawCrop(leftArm.pz, leftArmBg, 308, 355, 64, 128);
        drawCrop(leftArm.px, leftArmBg, 374, 355, 64, 128);
        drawCrop(leftArm.nx, leftArmBg, 440, 355, 64, 128);
        drawCrop(leftArm.nz, leftArmBg, 506, 355, 64, 128);
        drawCrop(leftArm.ny, leftArmBg, 308, 485, 64, 64);
      } else {
        // Non-template shirt image: wrap across full upper body (torso + both arms, NOT legs)
        ([torso, leftArm, rightArm] as const).forEach((part, idx) => {
          const bg = idx === 0 ? torsoBg : idx === 1 ? leftArmBg : rightArmBg;
          drawFull(part.px, bg);
          drawFull(part.nx, bg);
          drawFull(part.py, bg);
          drawFull(part.ny, bg);
          drawFull(part.pz, bg);
          drawFull(part.nz, bg);
        });
      }
    };
    img.src = dataUrl;
  }

  return result;
}

/**
 * Creates classic ROBLOX stud texture (the legendary circle studs on top of bricks)
 */
export function getStudsTexture(year: number = 2007): THREE.CanvasTexture {
  const cacheKey = `studs_${year}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Neutral grey surface for tinting
  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(0, 0, size, size);

  // Subtle border groove
  ctx.strokeStyle = '#909090';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  // Center stud
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.32;

  // Outer shadow for 3D raised illusion
  ctx.beginPath();
  ctx.arc(cx, cy + 3, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#656565';
  ctx.fill();

  // Top highlight
  ctx.beginPath();
  ctx.arc(cx, cy - 2, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#e8e8e8';
  ctx.fill();

  // Stud body
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  grad.addColorStop(0, '#dadada');
  grad.addColorStop(1, '#a8a8a8');
  ctx.fillStyle = grad;
  ctx.fill();

  // Stud bevel rim
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#8a8a8a';
  ctx.stroke();

  // Classic 2006-2015 DOLOX "D" emblem debossed on stud (small & subtle)
  if (year >= 2006) {
    ctx.font = year <= 2012 ? '900 16px Arial, sans-serif' : '900 14px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = year <= 2012 ? '#737373' : '#8a8a8a';
    ctx.fillText('D', cx, cy + 1);
    ctx.fillStyle = year <= 2012 ? '#efefef' : '#e0e0e0';
    ctx.fillText('D', cx, cy);
  } else {
    // 2004-2005 DynaBlocks primitive stud
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#666';
    ctx.fillText('DYNA', cx, cy);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Creates classic inlet texture (the indented hole on the bottom of bricks)
 */
export function getInletTexture(): THREE.CanvasTexture {
  const cacheKey = 'inlet_texture';
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a5a5a5';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.32;

  // Inset top shadow
  ctx.beginPath();
  ctx.arc(cx, cy - 2, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#555555';
  ctx.fill();

  // Inset bottom highlight
  ctx.beginPath();
  ctx.arc(cx, cy + 2, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#dddddd';
  ctx.fill();

  // Hole interior
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#777777';
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Creates classic Universal surface texture (cross/quad connector)
 */
export function getUniversalTexture(): THREE.CanvasTexture {
  const cacheKey = 'universal_texture';
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#aaaaaa';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#808080';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  // Cross lines
  ctx.strokeStyle = '#606060';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(size / 2, 8);
  ctx.lineTo(size / 2, size - 8);
  ctx.moveTo(8, size / 2);
  ctx.lineTo(size - 8, size / 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Creates 2004 DynaBlocks alpha grid texture
 */
export function getDynaGridTexture(): THREE.CanvasTexture {
  const cacheKey = 'dyna_grid_texture';
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4a505b';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#687487';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, size, size);

  // Sub-grid
  ctx.strokeStyle = '#576274';
  ctx.lineWidth = 1;
  for (let i = 16; i < size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * The legendary classic ROBLOX face decal texture!
 */
export function getFaceTexture(faceType: FaceType = 'defaultSmile'): THREE.CanvasTexture {
  const cacheKey = `face_${faceType}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Transparent background
  ctx.clearRect(0, 0, size, size);

  if (faceType === 'defaultSmile') {
    ctx.fillStyle = '#0a0a0a';

    // Left eye (pill)
    ctx.beginPath();
    ctx.arc(75, 85, 14, 0, Math.PI * 2);
    ctx.arc(75, 105, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(61, 85, 28, 20);

    // Right eye (pill)
    ctx.beginPath();
    ctx.arc(181, 85, 14, 0, Math.PI * 2);
    ctx.arc(181, 105, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(167, 85, 28, 20);

    // Big wide friendly smile curve
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.arc(128, 120, 68, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (faceType === 'classicOof') {
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';

    // X eyes
    ctx.beginPath();
    ctx.moveTo(60, 80);
    ctx.lineTo(90, 110);
    ctx.moveTo(90, 80);
    ctx.lineTo(60, 110);

    ctx.moveTo(165, 80);
    ctx.lineTo(195, 110);
    ctx.moveTo(195, 80);
    ctx.lineTo(165, 110);
    ctx.stroke();

    // Surprised O mouth
    ctx.beginPath();
    ctx.ellipse(128, 160, 24, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0a0a';
    ctx.fill();
  } else if (faceType === 'cool') {
    ctx.fillStyle = '#111111';
    ctx.fillRect(45, 80, 70, 36);
    ctx.fillRect(141, 80, 70, 36);
    ctx.fillRect(110, 88, 36, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(50, 85);
    ctx.lineTo(70, 85);
    ctx.lineTo(55, 110);
    ctx.lineTo(45, 110);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(146, 85);
    ctx.lineTo(166, 85);
    ctx.lineTo(151, 110);
    ctx.lineTo(141, 110);
    ctx.fill();

    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#111111';
    ctx.beginPath();
    ctx.arc(130, 130, 50, 0.1 * Math.PI, 0.6 * Math.PI);
    ctx.stroke();
  } else if (faceType === 'epicFace') {
    // Classic 2009 Epic / Awesome face grin
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 8;

    // Wide open D-mouth
    ctx.beginPath();
    ctx.moveTo(56, 134);
    ctx.lineTo(200, 134);
    ctx.arc(128, 134, 72, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tongue accent
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(128, 182, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Happy side-looking eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(78, 86, 22, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(178, 86, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.arc(86, 86, 10, 0, Math.PI * 2);
    ctx.arc(186, 86, 10, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.beginPath();
    ctx.ellipse(46, 122, 16, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(210, 122, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (faceType === 'chill') {
    // Laid-back Chill face
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.fillStyle = '#0a0a0a';

    // Relaxed curved half-open eyes
    ctx.beginPath();
    ctx.arc(78, 92, 16, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(178, 92, 16, 0, Math.PI);
    ctx.stroke();

    // Chill brows
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(56, 70);
    ctx.lineTo(100, 74);
    ctx.moveTo(156, 74);
    ctx.lineTo(200, 70);
    ctx.stroke();

    // Smirk
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(135, 134, 52, 0.12 * Math.PI, 0.65 * Math.PI);
    ctx.stroke();
  } else if (faceType === 'sillyTongue') {
    // Playful winking :P face
    ctx.fillStyle = '#0a0a0a';
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';

    // Open left eye
    ctx.beginPath();
    ctx.arc(76, 92, 15, 0, Math.PI * 2);
    ctx.fill();

    // Winking right eye (>)
    ctx.beginPath();
    ctx.moveTo(158, 78);
    ctx.lineTo(192, 92);
    ctx.lineTo(158, 106);
    ctx.stroke();

    // Smile + pink tongue
    ctx.beginPath();
    ctx.arc(128, 124, 58, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(152, 180, 18, 22, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else if (faceType === 'stare') {
    // Check It / Stare face
    ctx.fillStyle = '#0a0a0a';
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';

    // Raised & lowered brows
    ctx.beginPath();
    ctx.moveTo(52, 68);
    ctx.quadraticCurveTo(78, 54, 104, 68);
    ctx.moveTo(154, 78);
    ctx.lineTo(204, 72);
    ctx.stroke();

    // Eyes
    ctx.beginPath();
    ctx.ellipse(78, 96, 13, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(178, 96, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Confident flat smirk
    ctx.beginPath();
    ctx.moveTo(88, 162);
    ctx.quadraticCurveTo(136, 174, 178, 146);
    ctx.stroke();
  } else {
    // 2004 DynaBlocks minimal robot face
    ctx.fillStyle = '#00ffcc';
    ctx.fillRect(60, 85, 40, 25);
    ctx.fillRect(156, 85, 40, 25);
    ctx.fillRect(80, 150, 96, 20);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates procedural shirt textures for the torso & sleeves
 */
export function getShirtTexture(shirtId: string): THREE.CanvasTexture {
  const customShirt = getCustomAssetById(shirtId);
  if (customShirt && customShirt.category === 'shirt') {
    if (customShirt.imageDataUrl) {
      return getDataUrlTexture(`cust_shirt_${shirtId}`, customShirt.imageDataUrl, 256, false, 'shirt');
    }
    const custKey = `cust_shirt_proc_${shirtId}_${customShirt.primaryColor}_${customShirt.accentColor}`;
    if (textureCache.has(custKey)) return textureCache.get(custKey)!;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const cx = c.getContext('2d')!;
    cx.fillStyle = customShirt.primaryColor;
    cx.fillRect(0, 0, 256, 256);
    cx.fillStyle = customShirt.accentColor;
    cx.fillRect(0, 0, 26, 256);
    cx.fillRect(230, 0, 26, 256);
    cx.fillRect(122, 0, 12, 256);
    cx.fillRect(0, 228, 256, 28);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    textureCache.set(custKey, tex);
    return tex;
  }

  const cacheKey = `shirt_${shirtId}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (shirtId === 'bc_jacket') {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, size, size);
    // Golden Builders Club zipper & pocket trim
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(size / 2 - 6, 0, 12, size);
    ctx.fillRect(0, size - 26, size, 26);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(size / 2 + 24, 48, 42, 42);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BC', size / 2 + 45, 69);
  } else if (shirtId === 'red_flannel') {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(17,24,39,0.55)';
    for (let i = 0; i < size; i += 48) {
      ctx.fillRect(i, 0, 20, size);
      ctx.fillRect(0, i, size, 20);
    }
    ctx.fillStyle = '#111827';
    ctx.fillRect(size / 2 - 5, 0, 10, size);
  } else if (shirtId === 'roblox_varsity') {
    ctx.fillStyle = '#0d69ac';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, 24, size);
    ctx.fillRect(size - 24, 0, 24, size);
    ctx.fillRect(0, size - 24, size, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(size / 2 - 4, 0, 8, size);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('D', size / 2 - 48, 86);
  } else if (shirtId === 'tuxedo') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, size, size);
    // White V-shirt front
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(size / 2 - 54, 0);
    ctx.lineTo(size / 2 + 54, 0);
    ctx.lineTo(size / 2, 165);
    ctx.closePath();
    ctx.fill();
    // Classic bow tie
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(size / 2 - 34, 18);
    ctx.lineTo(size / 2 + 34, 42);
    ctx.lineTo(size / 2 + 34, 18);
    ctx.lineTo(size / 2 - 34, 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(size / 2 - 6, 86, 12, 12);
    ctx.fillRect(size / 2 - 6, 122, 12, 12);
  } else if (shirtId === 'knight_armor') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(18, 18, size - 36, size - 68);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, size - 36, size - 68);
    // Armor belt & gold buckle
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, size - 48, size, 32);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(size / 2 - 22, size - 52, 44, 40);
  } else if (shirtId === 'girl_guest_shirt') {
    // Classic Girl Guest Jacket & Pink Trim Shirt
    ctx.fillStyle = '#181c24';
    ctx.fillRect(0, 0, size, size);
    // Hot-pink shoulder & cuff accents + waist hem
    ctx.fillStyle = '#ff66cc';
    ctx.fillRect(0, 0, 26, size);
    ctx.fillRect(size - 26, 0, 26, size);
    ctx.fillRect(0, size - 24, size, 24);
    // Pink collar V-trim & center stripe
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(size / 2 - 5, 0, 10, size - 24);
    ctx.fillStyle = '#fdf2f8';
    ctx.beginPath();
    ctx.moveTo(size / 2 - 44, 0);
    ctx.lineTo(size / 2 + 44, 0);
    ctx.lineTo(size / 2, 54);
    ctx.closePath();
    ctx.fill();
    // Heart & Girl Guest badge on chest
    ctx.fillStyle = '#ff66cc';
    ctx.fillRect(38, 66, size - 76, 98);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(38, 66, size - 76, 98);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GIRL ♥', size / 2, 106);
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('GUEST', size / 2, 142);
  } else {
    // 2015 Cyber Neon Suit
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, size - 28, size - 28);
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.stroke();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates procedural transparent front-chest T-Shirt graphics
 */
export function getTShirtTexture(tshirtId: string): THREE.CanvasTexture {
  const customTee = getCustomAssetById(tshirtId);
  if (customTee && customTee.category === 'tshirt') {
    if (customTee.imageDataUrl) {
      return getDataUrlTexture(`cust_tshirt_${tshirtId}`, customTee.imageDataUrl, 256, true);
    }
    const custKey = `cust_tshirt_proc_${tshirtId}_${customTee.primaryColor}_${customTee.accentColor}`;
    if (textureCache.has(custKey)) return textureCache.get(custKey)!;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const cx = c.getContext('2d')!;
    cx.fillStyle = customTee.primaryColor;
    cx.fillRect(24, 24, 208, 208);
    cx.strokeStyle = customTee.accentColor;
    cx.lineWidth = 10;
    cx.strokeRect(24, 24, 208, 208);
    cx.fillStyle = customTee.accentColor;
    cx.font = 'bold 28px Arial, sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText(customTee.name.slice(0, 10).toUpperCase(), 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    textureCache.set(custKey, tex);
    return tex;
  }

  const cacheKey = `tshirt_${tshirtId}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  if (tshirtId === 'roblox_r_tee') {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-74, -74, 148, 148);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(-74, -74, 148, 148);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 112px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('D', 0, 6);
    ctx.restore();
  } else if (tshirtId === 'bloxxer') {
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BLOXXER', 128, 140);
  } else if (tshirtId === 'epic_face_tee') {
    ctx.fillStyle = '#f5cd2f';
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(96, 102, 12, 0, Math.PI * 2);
    ctx.arc(160, 102, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(128, 134, 52, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (tshirtId === 'guest_tee') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(20, 60, 216, 136);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 60, 216, 136);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 38px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOLOX', 128, 125);
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = '#f87171';
    ctx.fillText('GUEST', 128, 165);
  } else if (tshirtId === 'girl_guest_tee') {
    ctx.fillStyle = '#181c24';
    ctx.fillRect(18, 54, 220, 148);
    ctx.strokeStyle = '#ff66cc';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 54, 220, 148);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOLOX ♥', 128, 114);
    ctx.font = '900 26px Arial, sans-serif';
    ctx.fillStyle = '#ff66cc';
    ctx.fillText('GIRL GUEST', 128, 158);
  } else if (tshirtId === 'builders_tee') {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(128, 128, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.font = '900 68px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BC', 128, 132);
  } else {
    // I Heart Brickbattle
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, 34, 208, 188);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 34, 208, 188);
    ctx.fillStyle = '#111827';
    ctx.font = '900 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('I', 68, 96);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 48px Arial, sans-serif';
    ctx.fillText('♥', 128, 102);
    ctx.fillStyle = '#111827';
    ctx.font = '900 28px Arial, sans-serif';
    ctx.fillText('BRICK', 128, 152);
    ctx.fillText('BATTLE', 128, 186);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates procedural or uploaded pants textures for avatar legs
 */
export function getPantsTexture(pantsId: string): THREE.CanvasTexture {
  const customPants = getCustomAssetById(pantsId);
  if (customPants && customPants.category === 'pants') {
    if (customPants.imageDataUrl) {
      return getDataUrlTexture(`cust_pants_${pantsId}`, customPants.imageDataUrl, 256, false, 'pants');
    }
    const custKey = `cust_pants_proc_${pantsId}_${customPants.primaryColor}_${customPants.accentColor}`;
    if (textureCache.has(custKey)) return textureCache.get(custKey)!;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const cx = c.getContext('2d')!;
    cx.fillStyle = customPants.primaryColor;
    cx.fillRect(0, 0, 256, 256);
    // Belt & cuff accents
    cx.fillStyle = '#111827';
    cx.fillRect(0, 0, 256, 24);
    cx.fillStyle = customPants.accentColor;
    cx.fillRect(108, 2, 40, 20);
    cx.fillRect(0, 212, 256, 44);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    textureCache.set(custKey, tex);
    return tex;
  }

  const cacheKey = `pants_${pantsId}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const preset = CLASSIC_PANTS.find(p => p.id === pantsId);
  const baseCol = preset?.primaryColor || '#1d4ed8';
  const accentCol = preset?.accentColor || '#fbbf24';

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseCol;
  ctx.fillRect(0, 0, size, size);

  // Subtle fabric texture / pockets / seams
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(0, 0, size, 24);
  ctx.fillRect(size / 2 - 4, 24, 8, size - 68);

  if (pantsId === 'cargo_camo') {
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(28, 72, 74, 62);
    ctx.fillRect(152, 86, 74, 62);
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 72, 74, 62);
    ctx.strokeRect(152, 86, 74, 62);
  } else if (pantsId === 'knight_greaves') {
    ctx.fillStyle = accentCol;
    ctx.fillRect(24, 28, size - 48, 84);
    ctx.fillRect(24, 126, size - 48, 82);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 28, size - 48, 84);
    ctx.strokeRect(24, 126, size - 48, 82);
  } else if (pantsId === 'cyber_leggings') {
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 20, size - 32, size - 64);
    ctx.beginPath();
    ctx.moveTo(size / 2, 20);
    ctx.lineTo(size / 2, size - 44);
    ctx.stroke();
  } else {
    // Classic waistband + accent stitch + sneaker cuff
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, size, 24);
    ctx.fillStyle = accentCol;
    ctx.fillRect(size / 2 - 22, 4, 44, 16);
    ctx.fillRect(18, 36, 56, 38);
    ctx.fillRect(size - 74, 36, 56, 38);
  }

  // Footwear / cuff at bottom of legs
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, size - 44, size, 44);
  ctx.fillStyle = accentCol;
  ctx.fillRect(0, size - 48, size, 8);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Creates classic Happy Home roof shingles pattern
 */
export function getRoofTileTexture(): THREE.CanvasTexture {
  const cacheKey = 'roof_tiles';
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a62b2b';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#731e1e';
  ctx.lineWidth = 4;
  for (let y = 0; y < size; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();

    const offset = (y % 64 === 0) ? 0 : 32;
    for (let x = offset; x < size; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates crisp "D" emblem texture for the classic DOLOX Red Cap
 */
export function getCapEmblemTexture(): THREE.CanvasTexture {
  const cacheKey = 'cap_d_emblem';
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#c4281c';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  ctx.fillStyle = '#c4281c';
  ctx.font = '900 84px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('D', size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates crisp hot-pink "D ♥" emblem texture for Girl Guest Cap
 */
export function getPinkCapEmblemTexture(): THREE.CanvasTexture {
  const cacheKey = 'cap_pink_emblem';
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fff0f7';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#ff66cc';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  ctx.fillStyle = '#db2777';
  ctx.font = '900 76px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('D', size / 2 - 8, size / 2 + 4);

  ctx.fillStyle = '#ff66cc';
  ctx.font = '900 32px Arial, sans-serif';
  ctx.fillText('♥', size / 2 + 30, size / 2 - 16);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(cacheKey, texture);
  return texture;
}

const cubeSkyboxCache = new Map<string, THREE.CubeTexture>();

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    val += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

function parseHexRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return fallback;
  const num = parseInt(m[1], 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Generates seamless 2006-2008 classic Roblox daytime skybox with cerulean-to-mist gradient,
 * fluffy painterly clouds, and bright classic sun halo.
 */
export function getClassicSkybox2006Texture(
  skyHex: string = '#5c94cc',
  fogHex: string = '#cfe6fb'
): THREE.CubeTexture {
  const cacheKey = `sky_2006_2008_${skyHex}_${fogHex}`;
  if (cubeSkyboxCache.has(cacheKey)) {
    return cubeSkyboxCache.get(cacheKey)!;
  }

  const size = 192;
  const [skyR, skyG, skyB] = parseHexRgb(skyHex, [92, 148, 204]);
  const [fogR, fogG, fogB] = parseHexRgb(fogHex, [207, 230, 251]);

  // Iconic 2006-2008 cerulean zenith blended gently with map sky color
  const zenithR = Math.round(62 * 0.55 + skyR * 0.45);
  const zenithG = Math.round(132 * 0.55 + skyG * 0.45);
  const zenithB = Math.round(214 * 0.55 + skyB * 0.45);

  const horizonR = Math.round(216 * 0.55 + fogR * 0.45);
  const horizonG = Math.round(234 * 0.55 + fogG * 0.45);
  const horizonB = Math.round(252 * 0.55 + fogB * 0.45);

  // Sun direction aligned with engine dirLight (40, 70, 40)
  const sunLen = Math.hypot(40, 70, 40);
  const sx = 40 / sunLen;
  const sy = 70 / sunLen;
  const sz = 40 / sunLen;

  // Tangent basis around sun for subtle classic square-halo Roblox sun disc
  const rightLen = Math.hypot(sz, 0, -sx) || 1;
  const rx = sz / rightLen;
  const rz = -sx / rightLen;
  const ux = sy * rz;
  const uy = sz * rx - sx * rz;
  const uz = -sy * rx;

  const faces: HTMLCanvasElement[] = [];

  for (let face = 0; face < 6; face++) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(size, size);
    const data = img.data;

    for (let py = 0; py < size; py++) {
      const v = ((py + 0.5) / size) * 2 - 1;
      for (let px = 0; px < size; px++) {
        const u = ((px + 0.5) / size) * 2 - 1;

        let dx = 0;
        let dy = 0;
        let dz = 0;
        if (face === 0) {
          dx = 1; dy = -v; dz = -u;
        } else if (face === 1) {
          dx = -1; dy = -v; dz = u;
        } else if (face === 2) {
          dx = u; dy = 1; dz = v;
        } else if (face === 3) {
          dx = u; dy = -1; dz = -v;
        } else if (face === 4) {
          dx = u; dy = -v; dz = 1;
        } else {
          dx = -u; dy = -v; dz = -1;
        }

        const invLen = 1 / Math.hypot(dx, dy, dz);
        const nx = dx * invLen;
        const ny = dy * invLen;
        const nz = dz * invLen;

        // 1. Sky vertical gradient
        let r: number;
        let g: number;
        let b: number;
        if (ny >= 0) {
          const t = Math.pow(ny, 0.52);
          r = horizonR + (zenithR - horizonR) * t;
          g = horizonG + (zenithG - horizonG) * t;
          b = horizonB + (zenithB - horizonB) * t;
        } else {
          const t = Math.pow(Math.min(1, -ny), 0.7);
          r = horizonR + (116 - horizonR) * t;
          g = horizonG + (148 - horizonG) * t;
          b = horizonB + (184 - horizonB) * t;
        }

        // 2. Classic 2006-2008 painted cumulus clouds
        if (ny > 0.01) {
          const n = fbm3(nx * 2.8 + 4.2, ny * 4.6 + 1.5, nz * 2.8 - 2.1);
          const horizonFade = Math.min(1, (ny - 0.01) / 0.16);
          const zenithFade = 1 - Math.max(0, (ny - 0.72) / 0.28) * 0.45;
          const rawCloud = (n - 0.48) / 0.26;
          const cloud = Math.max(0, Math.min(1, rawCloud)) * horizonFade * zenithFade;
          if (cloud > 0.005) {
            const shade = Math.max(0, Math.min(1, (n - 0.48) * 2.6 + ny * 0.35));
            const cloudR = 205 + 50 * shade;
            const cloudG = 219 + 36 * shade;
            const cloudB = 236 + 19 * shade;
            const alpha = cloud * 0.88;
            r = r + (cloudR - r) * alpha;
            g = g + (cloudG - g) * alpha;
            b = b + (cloudB - b) * alpha;
          }
        }

        // 3. Classic glowing 2006-2008 Sun & corona
        const sunDot = nx * sx + ny * sy + nz * sz;
        if (sunDot > 0) {
          const halo = Math.pow(sunDot, 16) * 0.38 + Math.pow(sunDot, 140) * 0.75;
          r = Math.min(255, r + halo * 255);
          g = Math.min(255, g + halo * 246);
          b = Math.min(255, b + halo * 212);

          if (sunDot > 0.985) {
            const tx = Math.abs(nx * rx + nz * rz);
            const ty = Math.abs(nx * ux + ny * uy + nz * uz);
            if (tx < 0.065 && ty < 0.065) {
              const disc = Math.max(0, 1 - Math.max(tx, ty) / 0.065);
              const core = Math.min(1, disc * 2.4);
              r = r + (255 - r) * core;
              g = g + (252 - g) * core;
              b = b + (226 - b) * core;
            }
          }
        }

        const idx = (py * size + px) * 4;
        data[idx] = Math.max(0, Math.min(255, Math.round(r)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    faces.push(canvas);
  }

  const cubeTex = new THREE.CubeTexture(faces);
  cubeTex.colorSpace = THREE.SRGBColorSpace;
  cubeTex.minFilter = THREE.LinearFilter;
  cubeTex.magFilter = THREE.LinearFilter;
  cubeTex.generateMipmaps = false;
  cubeTex.needsUpdate = true;
  cubeSkyboxCache.set(cacheKey, cubeTex);
  return cubeTex;
}

export type ProceduralSkyStyle =
  | 'classic_clouds'
  | 'sunset'
  | 'starry_night'
  | 'outer_space'
  | 'stormy'
  | 'desert_haze'
  | 'cotton_candy'
  | 'aurora'
  | 'crimson_dusk'
  | 'tropical_day'
  | 'golden_morning'
  | 'neon_synthwave'
  | 'emerald_forest'
  | 'volcanic_ash'
  | 'winter_frost'
  | 'ocean_breeze'
  | 'lavender_dream'
  | 'golden_hour'
  | 'midnight_city'
  | 'alien_planet'
  | 'sunny_meadow'
  | 'retro_cyan';

function starHash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Generates seamless 6-face CubeTexture skyboxes for the 2007-2015 Studio Toolbox Sky collection.
 */
export function getToolboxSkyboxTexture(
  style: ProceduralSkyStyle | string,
  skyHex: string = '#5c94cc',
  fogHex: string = '#cfe6fb'
): THREE.CubeTexture {
  if (style === 'classic_clouds') {
    return getClassicSkybox2006Texture(skyHex, fogHex);
  }

  const cacheKey = `tb_sky_${style}_${skyHex}_${fogHex}`;
  if (cubeSkyboxCache.has(cacheKey)) {
    return cubeSkyboxCache.get(cacheKey)!;
  }

  const size = 192;
  const [skyR, skyG, skyB] = parseHexRgb(skyHex, [92, 148, 204]);
  const [fogR, fogG, fogB] = parseHexRgb(fogHex, [207, 230, 251]);

  let zenithR = skyR;
  let zenithG = skyG;
  let zenithB = skyB;
  let horizonR = fogR;
  let horizonG = fogG;
  let horizonB = fogB;
  let groundR = Math.round(fogR * 0.45);
  let groundG = Math.round(fogG * 0.45);
  let groundB = Math.round(fogB * 0.45);

  let sunDir: [number, number, number] = [0.46, 0.72, 0.52];
  let sunColor: [number, number, number] = [255, 248, 215];
  let showSun = true;
  let showMoon = false;
  let showStars = false;
  let starDensity = 0.008;
  let showNebula = false;
  let showAurora = false;
  let cloudOpacity = 0.8;
  let cloudBase: [number, number, number] = [215, 224, 238];
  let cloudLit: [number, number, number] = [255, 255, 255];

  if (style === 'sunset') {
    zenithR = 54; zenithG = 46; zenithB = 112;
    horizonR = 250; horizonG = 148; horizonB = 82;
    groundR = 92; groundG = 58; groundB = 64;
    sunDir = [0.68, 0.16, 0.71];
    sunColor = [255, 212, 128];
    cloudBase = [148, 86, 118];
    cloudLit = [255, 196, 132];
    cloudOpacity = 0.85;
  } else if (style === 'starry_night') {
    zenithR = 8; zenithG = 14; zenithB = 34;
    horizonR = 28; horizonG = 46; horizonB = 88;
    groundR = 10; groundG = 14; groundB = 26;
    sunDir = [-0.52, 0.62, 0.59];
    showSun = false;
    showMoon = true;
    showStars = true;
    starDensity = 0.012;
    cloudBase = [24, 34, 62];
    cloudLit = [64, 82, 124];
    cloudOpacity = 0.35;
  } else if (style === 'outer_space') {
    zenithR = 2; zenithG = 3; zenithB = 10;
    horizonR = 12; horizonG = 14; horizonB = 34;
    groundR = 3; groundG = 4; groundB = 12;
    sunDir = [0.55, 0.42, 0.72];
    sunColor = [205, 232, 255];
    showStars = true;
    starDensity = 0.024;
    showNebula = true;
    cloudOpacity = 0;
  } else if (style === 'stormy') {
    zenithR = 46; zenithG = 56; zenithB = 68;
    horizonR = 112; horizonG = 124; horizonB = 136;
    groundR = 42; groundG = 48; groundB = 56;
    showSun = false;
    cloudBase = [42, 48, 58];
    cloudLit = [132, 146, 160];
    cloudOpacity = 0.94;
  } else if (style === 'desert_haze') {
    zenithR = 58; zenithG = 152; zenithB = 202;
    horizonR = 242; horizonG = 212; horizonB = 152;
    groundR = 186; groundG = 146; groundB = 96;
    sunDir = [0.42, 0.56, 0.71];
    sunColor = [255, 240, 178];
    cloudBase = [228, 206, 176];
    cloudLit = [255, 246, 224];
    cloudOpacity = 0.45;
  } else if (style === 'cotton_candy') {
    zenithR = 106; zenithG = 166; zenithB = 242;
    horizonR = 255; horizonG = 192; horizonB = 224;
    groundR = 178; groundG = 150; groundB = 208;
    sunDir = [0.52, 0.34, 0.78];
    sunColor = [255, 238, 246];
    cloudBase = [234, 172, 222];
    cloudLit = [255, 238, 248];
    cloudOpacity = 0.85;
  } else if (style === 'aurora') {
    zenithR = 6; zenithG = 14; zenithB = 30;
    horizonR = 20; horizonG = 58; horizonB = 72;
    groundR = 8; groundG = 18; groundB = 28;
    showSun = false;
    showMoon = true;
    sunDir = [0.58, 0.5, 0.64];
    showStars = true;
    starDensity = 0.015;
    showAurora = true;
    cloudOpacity = 0.18;
    cloudBase = [20, 40, 56];
    cloudLit = [58, 128, 118];
  } else if (style === 'crimson_dusk') {
    zenithR = 36; zenithG = 12; zenithB = 24;
    horizonR = 214; horizonG = 54; horizonB = 46;
    groundR = 62; groundG = 20; groundB = 22;
    sunDir = [0.64, 0.2, 0.74];
    sunColor = [255, 118, 86];
    cloudBase = [58, 20, 26];
    cloudLit = [212, 74, 58];
    cloudOpacity = 0.86;
  } else if (style === 'tropical_day') {
    zenithR = 18; zenithG = 136; zenithB = 226;
    horizonR = 156; horizonG = 236; horizonB = 255;
    groundR = 46; groundG = 164; groundB = 198;
    sunDir = [0.36, 0.82, 0.44];
    sunColor = [255, 252, 224];
    cloudBase = [196, 232, 248];
    cloudLit = [255, 255, 255];
    cloudOpacity = 0.72;
  } else if (style === 'golden_morning') {
    zenithR = 68; zenithG = 132; zenithB = 204;
    horizonR = 255; horizonG = 212; horizonB = 166;
    groundR = 148; groundG = 122; groundB = 104;
    sunDir = [-0.62, 0.24, 0.74];
    sunColor = [255, 234, 182];
    cloudBase = [232, 186, 168];
    cloudLit = [255, 244, 220];
    cloudOpacity = 0.65;
  } else if (style === 'neon_synthwave') {
    zenithR = 18; zenithG = 10; zenithB = 52;
    horizonR = 255; horizonG = 66; horizonB = 168;
    groundR = 24; groundG = 12; groundB = 46;
    sunDir = [0.0, 0.14, -0.99];
    sunColor = [255, 198, 92];
    showStars = true;
    starDensity = 0.011;
    showNebula = true;
    cloudOpacity = 0.25;
    cloudBase = [64, 22, 92];
    cloudLit = [255, 108, 196];
  } else if (style === 'emerald_forest') {
    zenithR = 46; zenithG = 132; zenithB = 166;
    horizonR = 168; horizonG = 228; horizonB = 196;
    groundR = 38; groundG = 84; groundB = 56;
    sunDir = [0.44, 0.68, 0.58];
    sunColor = [242, 255, 212];
    cloudBase = [176, 216, 206];
    cloudLit = [246, 255, 248];
    cloudOpacity = 0.7;
  } else if (style === 'volcanic_ash') {
    zenithR = 26; zenithG = 22; zenithB = 26;
    horizonR = 198; horizonG = 68; horizonB = 22;
    groundR = 38; groundG = 18; groundB = 14;
    showSun = false;
    cloudBase = [34, 26, 26];
    cloudLit = [152, 58, 28];
    cloudOpacity = 0.92;
  } else if (style === 'winter_frost') {
    zenithR = 122; zenithG = 164; zenithB = 212;
    horizonR = 224; horizonG = 238; horizonB = 250;
    groundR = 192; groundG = 212; groundB = 234;
    sunDir = [0.38, 0.52, 0.76];
    sunColor = [238, 248, 255];
    cloudBase = [194, 212, 232];
    cloudLit = [252, 254, 255];
    cloudOpacity = 0.8;
  } else if (style === 'ocean_breeze') {
    zenithR = 28; zenithG = 98; zenithB = 172;
    horizonR = 176; horizonG = 226; horizonB = 238;
    groundR = 22; groundG = 92; groundB = 132;
    sunDir = [0.56, 0.58, 0.59];
    sunColor = [255, 250, 224];
    cloudBase = [188, 220, 236];
    cloudLit = [250, 254, 255];
    cloudOpacity = 0.68;
  } else if (style === 'lavender_dream') {
    zenithR = 92; zenithG = 78; zenithB = 168;
    horizonR = 226; horizonG = 198; horizonB = 248;
    groundR = 112; groundG = 94; groundB = 152;
    showSun = false;
    showMoon = true;
    sunDir = [-0.48, 0.44, 0.76];
    showStars = true;
    starDensity = 0.009;
    cloudBase = [152, 134, 206];
    cloudLit = [244, 228, 255];
    cloudOpacity = 0.74;
  } else if (style === 'golden_hour') {
    zenithR = 54; zenithG = 98; zenithB = 158;
    horizonR = 255; horizonG = 186; horizonB = 104;
    groundR = 118; groundG = 86; groundB = 62;
    sunDir = [0.74, 0.28, 0.61];
    sunColor = [255, 222, 138];
    cloudBase = [186, 134, 118];
    cloudLit = [255, 228, 168];
    cloudOpacity = 0.78;
  } else if (style === 'midnight_city') {
    zenithR = 10; zenithG = 12; zenithB = 30;
    horizonR = 62; horizonG = 52; horizonB = 92;
    groundR = 16; groundG = 16; groundB = 32;
    showSun = false;
    showMoon = true;
    sunDir = [0.46, 0.54, -0.7];
    showStars = true;
    starDensity = 0.011;
    cloudBase = [28, 28, 48];
    cloudLit = [82, 72, 112];
    cloudOpacity = 0.42;
  } else if (style === 'alien_planet') {
    zenithR = 8; zenithG = 42; zenithB = 56;
    horizonR = 84; horizonG = 228; horizonB = 178;
    groundR = 18; groundG = 58; groundB = 48;
    sunDir = [-0.52, 0.48, 0.7];
    sunColor = [164, 255, 222];
    showStars = true;
    starDensity = 0.014;
    showNebula = true;
    cloudBase = [38, 108, 104];
    cloudLit = [164, 252, 224];
    cloudOpacity = 0.48;
  } else if (style === 'sunny_meadow') {
    zenithR = 46; zenithG = 152; zenithB = 248;
    horizonR = 204; horizonG = 238; horizonB = 255;
    groundR = 96; groundG = 168; groundB = 98;
    sunDir = [0.32, 0.84, 0.44];
    sunColor = [255, 254, 226];
    cloudBase = [224, 236, 248];
    cloudLit = [255, 255, 255];
    cloudOpacity = 0.82;
  } else if (style === 'retro_cyan') {
    zenithR = 0; zenithG = 132; zenithB = 188;
    horizonR = 138; horizonG = 246; horizonB = 255;
    groundR = 26; groundG = 86; groundB = 114;
    sunDir = [0.48, 0.64, 0.6];
    sunColor = [212, 255, 255];
    cloudBase = [112, 208, 224];
    cloudLit = [232, 255, 255];
    cloudOpacity = 0.52;
  }

  const sLen = Math.hypot(sunDir[0], sunDir[1], sunDir[2]) || 1;
  const sx = sunDir[0] / sLen;
  const sy = sunDir[1] / sLen;
  const sz = sunDir[2] / sLen;

  const faces: HTMLCanvasElement[] = [];

  for (let face = 0; face < 6; face++) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(size, size);
    const data = img.data;

    for (let py = 0; py < size; py++) {
      const v = ((py + 0.5) / size) * 2 - 1;
      for (let px = 0; px < size; px++) {
        const u = ((px + 0.5) / size) * 2 - 1;

        let dx = 0;
        let dy = 0;
        let dz = 0;
        if (face === 0) {
          dx = 1; dy = -v; dz = -u;
        } else if (face === 1) {
          dx = -1; dy = -v; dz = u;
        } else if (face === 2) {
          dx = u; dy = 1; dz = v;
        } else if (face === 3) {
          dx = u; dy = -1; dz = -v;
        } else if (face === 4) {
          dx = u; dy = -v; dz = 1;
        } else {
          dx = -u; dy = -v; dz = -1;
        }

        const invLen = 1 / Math.hypot(dx, dy, dz);
        const nx = dx * invLen;
        const ny = dy * invLen;
        const nz = dz * invLen;

        // 1. Vertical gradient
        let r: number;
        let g: number;
        let b: number;
        if (ny >= 0) {
          const t = Math.pow(ny, 0.55);
          r = horizonR + (zenithR - horizonR) * t;
          g = horizonG + (zenithG - horizonG) * t;
          b = horizonB + (zenithB - horizonB) * t;
        } else {
          const t = Math.pow(Math.min(1, -ny), 0.72);
          r = horizonR + (groundR - horizonR) * t;
          g = horizonG + (groundG - horizonG) * t;
          b = horizonB + (groundB - horizonB) * t;
        }

        // 2. Cosmic nebula (Outer Space)
        if (showNebula) {
          const band = fbm3(nx * 2.4 + 1.3, ny * 2.4 - 0.7, nz * 2.4 + 2.9);
          const band2 = fbm3(nx * 3.1 - 2.2, ny * 3.1 + 1.4, nz * 3.1 - 0.5);
          const n1 = Math.max(0, band - 0.42) * 1.4;
          const n2 = Math.max(0, band2 - 0.48) * 1.6;
          r += n1 * 90 + n2 * 135;
          g += n1 * 48 + n2 * 36;
          b += n1 * 165 + n2 * 155;
        }

        // 3. Stars (Night / Outer Space / Aurora)
        if (showStars && (showNebula || ny > -0.05)) {
          const cell = 64;
          const gx = Math.floor((nx + 1) * cell);
          const gy = Math.floor((ny + 1) * cell);
          const gz = Math.floor((nz + 1) * cell);
          const h = starHash3(gx, gy, gz);
          if (h > 1 - starDensity) {
            const bright = 0.55 + ((h - (1 - starDensity)) / starDensity) * 0.45;
            const vis = showNebula ? 1 : Math.max(0, Math.min(1, (ny + 0.05) * 4));
            const tint = starHash3(gz, gx, gy);
            const sr = tint > 0.7 ? 255 : tint < 0.25 ? 185 : 238;
            const sg = tint > 0.7 ? 215 : tint < 0.25 ? 222 : 244;
            const sb = tint > 0.7 ? 175 : 255;
            const a = bright * vis;
            r = r + (sr - r) * a;
            g = g + (sg - g) * a;
            b = b + (sb - b) * a;
          }
        }

        // 4. Aurora ribbons
        if (showAurora && ny > 0.04) {
          const wave = Math.sin(nx * 5.2 + nz * 3.1 + fbm3(nx * 2, ny * 1.5, nz * 2) * 3.5);
          const curtain = Math.max(0, 1 - Math.abs(wave) * 3.8) * Math.max(0, 1 - Math.abs(ny - 0.34) * 3.2);
          if (curtain > 0.01) {
            const shift = Math.max(0, Math.min(1, (ny - 0.12) * 2.4));
            const ar = 38 + 115 * shift;
            const ag = 248 - 110 * shift;
            const ab = 165 + 78 * shift;
            r += ar * curtain * 0.75;
            g += ag * curtain * 0.75;
            b += ab * curtain * 0.75;
          }
        }

        // 5. Clouds
        if (cloudOpacity > 0.01 && ny > 0.0) {
          const n = fbm3(nx * 2.9 + 3.7, ny * 4.8 + 1.1, nz * 2.9 - 1.9);
          const horizonFade = Math.min(1, ny / 0.15);
          const rawCloud = (n - 0.44) / 0.28;
          const cloud = Math.max(0, Math.min(1, rawCloud)) * horizonFade;
          if (cloud > 0.005) {
            const shade = Math.max(0, Math.min(1, (n - 0.44) * 2.5 + ny * 0.32));
            const cr = cloudBase[0] + (cloudLit[0] - cloudBase[0]) * shade;
            const cg = cloudBase[1] + (cloudLit[1] - cloudBase[1]) * shade;
            const cb = cloudBase[2] + (cloudLit[2] - cloudBase[2]) * shade;
            const a = cloud * cloudOpacity;
            r = r + (cr - r) * a;
            g = g + (cg - g) * a;
            b = b + (cb - b) * a;
          }
        }

        // 6. Sun or Moon
        const dot = nx * sx + ny * sy + nz * sz;
        if (showSun && dot > 0) {
          const halo = Math.pow(dot, 14) * 0.4 + Math.pow(dot, 180) * 0.95;
          r += halo * sunColor[0];
          g += halo * sunColor[1];
          b += halo * sunColor[2];
          if (dot > 0.994) {
            r = 255;
            g = 252;
            b = 240;
          }
        } else if (showMoon && dot > 0) {
          const glow = Math.pow(dot, 24) * 0.25;
          r += glow * 195;
          g += glow * 215;
          b += glow * 255;
          if (dot > 0.993) {
            const crater = fbm3(nx * 24, ny * 24, nz * 24);
            const mVal = 205 + crater * 48;
            r = mVal;
            g = mVal + 4;
            b = Math.min(255, mVal + 14);
          }
        }

        const idx = (py * size + px) * 4;
        data[idx] = Math.max(0, Math.min(255, Math.round(r)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    faces.push(canvas);
  }

  const cubeTex = new THREE.CubeTexture(faces);
  cubeTex.colorSpace = THREE.SRGBColorSpace;
  cubeTex.minFilter = THREE.LinearFilter;
  cubeTex.magFilter = THREE.LinearFilter;
  cubeTex.generateMipmaps = false;
  cubeTex.needsUpdate = true;
  cubeSkyboxCache.set(cacheKey, cubeTex);
  return cubeTex;
}


