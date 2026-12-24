export type WindowsOsKind = 'xp' | 'win7' | 'win10';

const STORAGE_KEYS: Record<WindowsOsKind, string> = {
  xp: 'dolox_win_pfp_xp_v1',
  win7: 'dolox_win_pfp_win7_v1',
  win10: 'dolox_win_pfp_win10_v1'
};

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_RAW_BYTES = 12 * 1024 * 1024;
const MAX_AVATAR_DIM = 256;
export const WIN_PFP_EVENT = 'dolox:win-pfp-changed';

export function isSafeProfilePicUrl(val: unknown): val is string {
  return typeof val === 'string' && SAFE_IMAGE_DATA_URL_RE.test(val.trim());
}

export function loadWindowsProfilePic(os: WindowsOsKind): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[os]);
    return isSafeProfilePicUrl(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveWindowsProfilePic(os: WindowsOsKind, dataUrl: string | null): void {
  try {
    if (!dataUrl) {
      localStorage.removeItem(STORAGE_KEYS[os]);
    } else if (isSafeProfilePicUrl(dataUrl)) {
      localStorage.setItem(STORAGE_KEYS[os], dataUrl);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(WIN_PFP_EVENT, { detail: { os, dataUrl } }));
    }
  } catch {
    throw new Error('Profile picture is too large for browser storage. Please choose a smaller image.');
  }
}

export async function processWindowsProfilePicFile(file: File): Promise<string> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image is too large (max 12 MB). Please pick a smaller image.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read the selected image.'));
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unsupported image format.'));
      el.src = rawDataUrl;
    });

    // Center-crop square avatar for crisp Windows XP / 7 / 10 user tiles
    const side = Math.max(1, Math.min(img.width, img.height));
    const sx = Math.max(0, (img.width - side) / 2);
    const sy = Math.max(0, (img.height - side) / 2);
    const out = Math.min(MAX_AVATAR_DIM, side);

    const canvas = document.createElement('canvas');
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);

    const optimized = canvas.toDataURL('image/jpeg', 0.88);
    if (isSafeProfilePicUrl(optimized)) {
      return optimized;
    }
  } catch {
    // Fall back to validated raw image data URL
  }

  if (!isSafeProfilePicUrl(rawDataUrl)) {
    throw new Error('Unsupported image format. Please use PNG, JPG, WebP, or GIF.');
  }
  return rawDataUrl;
}
