const GUEST_BANNER_KEY = 'dolox_profile_banner_2015_v1';
const SAFE_IMAGE_DATA_URL_REGEX = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024;
const MAX_BANNER_WIDTH = 1280;
const MAX_BANNER_HEIGHT = 480;

export function isSafeBannerDataUrl(value: unknown): value is string {
  return typeof value === 'string' && SAFE_IMAGE_DATA_URL_REGEX.test(value.trim());
}

export function loadGuestProfileBanner(): string | null {
  try {
    const raw = localStorage.getItem(GUEST_BANNER_KEY);
    return isSafeBannerDataUrl(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveGuestProfileBanner(dataUrl: string | null): void {
  try {
    if (!dataUrl) {
      localStorage.removeItem(GUEST_BANNER_KEY);
      return;
    }
    if (isSafeBannerDataUrl(dataUrl)) {
      localStorage.setItem(GUEST_BANNER_KEY, dataUrl);
    }
  } catch {
    throw new Error('Banner image is too large for browser storage. Please pick a smaller image.');
  }
}

export async function processBannerImageFile(file: File): Promise<string> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image is too large (max 12 MB). Please pick a smaller file.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Resize/compress on canvas so PC & mobile high-res photos fit cleanly in storage
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unsupported image format.'));
      el.src = rawDataUrl;
    });

    const scale = Math.min(1, MAX_BANNER_WIDTH / Math.max(1, img.width), MAX_BANNER_HEIGHT / Math.max(1, img.height));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const optimized = canvas.toDataURL('image/jpeg', 0.84);
    if (isSafeBannerDataUrl(optimized)) {
      return optimized;
    }
  } catch {
    // Fallback below if image cannot be drawn onto canvas
  }

  if (!isSafeBannerDataUrl(rawDataUrl)) {
    throw new Error('Unsupported image format. Please use PNG, JPG, WebP, or GIF.');
  }
  return rawDataUrl;
}
