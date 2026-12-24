import { RobloxYear, ToolType } from '../types/roblox';

const toSvgCursorUrl = (svg: string, hotX: number, hotY: number, fallback = 'default'): string => {
  const encoded = encodeURIComponent(svg.trim().replace(/\s+/g, ' '));
  return `url("data:image/svg+xml,${encoded}") ${hotX} ${hotY}, ${fallback}`;
};

export const isClassicRobloxCursorEra = (year: RobloxYear): boolean => {
  return year >= 2006 && year <= 2015;
};

export const isModern2013To2015CursorEra = (year: RobloxYear): boolean => {
  return year >= 2013 && year <= 2015;
};

/**
 * Classic 2006–2012 ROBLOX ArrowCursor / ArrowFarCursor.
 * Thick pure-black outline, angled white arrow matching the original 2006–2012 cursor.
 */
const getLegacyArrowCursor = (isPressed = false): string => {
  const fillMain = isPressed ? '#111111' : '#ffffff';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <polygon
        points="3,3 18.5,9.5 14.2,12.2 25.4,22.4 22.4,25.4 12.2,14.2 9.5,18.5"
        fill="${fillMain}"
        stroke="#000000"
        stroke-width="2.6"
        stroke-linejoin="miter"
        stroke-miterlimit="4"
      />
    </svg>
  `;

  return toSvgCursorUrl(svg, 3, 3, 'default');
};

/**
 * 2013–2015 ROBLOX stemless chevron cursor.
 * Default: crisp white with thin black outline.
 * Pressed/clicked: solid black arrow matching the attached reference.
 */
const getModern2013ArrowCursor = (isPressed = false): string => {
  const fillMain = isPressed ? '#111111' : '#ffffff';
  const strokeMain = isPressed ? '#111111' : '#111111';
  const strokeWidth = isPressed ? '1.2' : '1.9';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <polygon
        points="5,3 23,18 14.2,18.5 5.2,26"
        fill="${fillMain}"
        stroke="${strokeMain}"
        stroke-width="${strokeWidth}"
        stroke-linejoin="miter"
        stroke-miterlimit="4"
      />
    </svg>
  `;

  return toSvgCursorUrl(svg, 5, 3, 'default');
};

export const getClassicArrowCursor = (isPressed = false, year: RobloxYear = 2007): string => {
  return isModern2013To2015CursorEra(year)
    ? getModern2013ArrowCursor(isPressed)
    : getLegacyArrowCursor(isPressed);
};

/**
 * Classic 2006–2012 ROBLOX GunCursor / Target Reticle (BrickBattle ranged tools).
 * 4 crisp white ticks + open center ring + dot with heavy black outline.
 */
export const getClassicGunCursor = (isPressed = false): string => {
  const ringColor = isPressed ? '#ef4444' : '#ffffff';
  const dotColor = isPressed ? '#fde047' : '#ffffff';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="#000000" stroke-width="3.6" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="${ringColor}" stroke-width="1.8" />
      <rect x="14.5" y="2" width="3" height="7" fill="${ringColor}" stroke="#000000" stroke-width="1.2" />
      <rect x="14.5" y="23" width="3" height="7" fill="${ringColor}" stroke="#000000" stroke-width="1.2" />
      <rect x="2" y="14.5" width="7" height="3" fill="${ringColor}" stroke="#000000" stroke-width="1.2" />
      <rect x="23" y="14.5" width="7" height="3" fill="${ringColor}" stroke="#000000" stroke-width="1.2" />
      <circle cx="16" cy="16" r="2.2" fill="${dotColor}" stroke="#000000" stroke-width="1.1" />
    </svg>
  `;

  return toSvgCursorUrl(svg, 16, 16, 'crosshair');
};

/**
 * Sleek 2013–2015 ROBLOX MouseLocked / Ranged GunCursor reticle.
 * Thin glowing ring, sharp gap ticks, and crisp center dot.
 */
const getModern2013GunCursor = (isPressed = false): string => {
  const strokeColor = isPressed ? '#38bdf8' : '#ffffff';
  const dotColor = isPressed ? '#ef4444' : '#38bdf8';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="rgba(0,0,0,0.65)" stroke-width="2.6" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="${strokeColor}" stroke-width="1.3" />
      <line x1="16" y1="3" x2="16" y2="10.5" stroke="rgba(0,0,0,0.75)" stroke-width="3" stroke-linecap="round" />
      <line x1="16" y1="21.5" x2="16" y2="29" stroke="rgba(0,0,0,0.75)" stroke-width="3" stroke-linecap="round" />
      <line x1="3" y1="16" x2="10.5" y2="16" stroke="rgba(0,0,0,0.75)" stroke-width="3" stroke-linecap="round" />
      <line x1="21.5" y1="16" x2="29" y2="16" stroke="rgba(0,0,0,0.75)" stroke-width="3" stroke-linecap="round" />
      <line x1="16" y1="3" x2="16" y2="10.5" stroke="${strokeColor}" stroke-width="1.5" stroke-linecap="round" />
      <line x1="16" y1="21.5" x2="16" y2="29" stroke="${strokeColor}" stroke-width="1.5" stroke-linecap="round" />
      <line x1="3" y1="16" x2="10.5" y2="16" stroke="${strokeColor}" stroke-width="1.5" stroke-linecap="round" />
      <line x1="21.5" y1="16" x2="29" y2="16" stroke="${strokeColor}" stroke-width="1.5" stroke-linecap="round" />
      <circle cx="16" cy="16" r="1.9" fill="${dotColor}" stroke="rgba(0,0,0,0.7)" stroke-width="0.9" />
    </svg>
  `;

  return toSvgCursorUrl(svg, 16, 16, 'crosshair');
};

/**
 * Classic 2006–2012 ROBLOX HopperBin / Studio building tool cursors.
 */
const getClassicToolCursor = (
  tool: 'trowel' | 'move' | 'resize' | 'rotate' | 'delete' | 'paint',
  isPressed = false
): string => {
  if (tool === 'delete') {
    const xColor = isPressed ? '#fca5a5' : '#ef4444';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M7,7 L25,25 M25,7 L7,25" stroke="#000000" stroke-width="6.2" stroke-linecap="square" />
        <path d="M7,7 L25,25 M25,7 L7,25" stroke="${xColor}" stroke-width="3.2" stroke-linecap="square" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'not-allowed');
  }

  if (tool === 'paint') {
    const paintColor = isPressed ? '#60a5fa' : '#3b82f6';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <polygon points="4,3 4,21 9,16.5 13,24 16,22.5 12,15 18.5,15" fill="#ffffff" stroke="#111111" stroke-width="2" />
        <rect x="17" y="16" width="11" height="9" rx="1.5" fill="${paintColor}" stroke="#111111" stroke-width="1.8" />
        <path d="M17,19 L28,19" stroke="#ffffff" stroke-width="1.5" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 4, 3, 'crosshair');
  }

  if (tool === 'move') {
    const fill = isPressed ? '#fde047' : '#ffffff';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <polygon
          points="16,2 21,8 17.8,8 17.8,14.2 24,14.2 24,11 30,16 24,21 24,17.8 17.8,17.8 17.8,24 21,24 16,30 11,24 14.2,24 14.2,17.8 8,17.8 8,21 2,16 8,11 8,14.2 14.2,14.2 14.2,8 11,8"
          fill="${fill}"
          stroke="#111111"
          stroke-width="1.8"
          stroke-linejoin="miter"
        />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'move');
  }

  if (tool === 'resize') {
    const fill = isPressed ? '#93c5fd' : '#ffffff';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <polygon
          points="5,5 15,5 11.5,8.5 23.5,20.5 27,17 27,27 17,27 20.5,23.5 8.5,11.5 5,15"
          fill="${fill}"
          stroke="#111111"
          stroke-width="1.8"
          stroke-linejoin="miter"
        />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'nwse-resize');
  }

  if (tool === 'rotate') {
    const strokeMain = isPressed ? '#fde047' : '#ffffff';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M16 5 A11 11 0 1 1 7.2 22.6" fill="none" stroke="#111111" stroke-width="5.2" stroke-linecap="round" />
        <path d="M16 5 A11 11 0 1 1 7.2 22.6" fill="none" stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round" />
        <polygon points="16,1 22,5.5 16,10" fill="${strokeMain}" stroke="#111111" stroke-width="1.6" stroke-linejoin="miter" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'grab');
  }

  // 'trowel' (Build / Stamp brick)
  const headFill = isPressed ? '#facc15' : '#e2e8f0';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <polygon points="4,3 4,21 9,16.5 13,24 16,22.5 12,15 18.5,15" fill="#ffffff" stroke="#111111" stroke-width="2" />
      <rect x="17" y="17" width="11" height="6" fill="${headFill}" stroke="#111111" stroke-width="1.8" />
      <rect x="19" y="15" width="3" height="2" fill="${headFill}" stroke="#111111" stroke-width="1.2" />
      <rect x="23.5" y="15" width="3" height="2" fill="${headFill}" stroke="#111111" stroke-width="1.2" />
    </svg>
  `;
  return toSvgCursorUrl(svg, 4, 3, 'crosshair');
};

/**
 * Sleek 2013–2015 ROBLOX Studio / HopperBin tool cursors.
 */
const getModern2013ToolCursor = (
  tool: 'trowel' | 'move' | 'resize' | 'rotate' | 'delete' | 'paint',
  isPressed = false
): string => {
  if (tool === 'delete') {
    const color = isPressed ? '#f87171' : '#ef4444';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M8,8 L24,24 M24,8 L8,24" stroke="rgba(0,0,0,0.7)" stroke-width="5" stroke-linecap="round" />
        <path d="M8,8 L24,24 M24,8 L8,24" stroke="${color}" stroke-width="2.4" stroke-linecap="round" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'not-allowed');
  }

  if (tool === 'move') {
    const color = isPressed ? '#38bdf8' : '#e2e8f0';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M16 3 L20 7.5 L17.4 7.5 L17.4 14.6 L24.5 14.6 L24.5 12 L29 16 L24.5 20 L24.5 17.4 L17.4 17.4 L17.4 24.5 L20 24.5 L16 29 L12 24.5 L14.6 24.5 L14.6 17.4 L7.5 17.4 L7.5 20 L3 16 L7.5 12 L7.5 14.6 L14.6 14.6 L14.6 7.5 L12 7.5 Z" fill="${color}" stroke="#1e293b" stroke-width="1.3" stroke-linejoin="round" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'move');
  }

  if (tool === 'resize') {
    const color = isPressed ? '#38bdf8' : '#e2e8f0';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M6 6 L14 6 L11.2 8.8 L23.2 20.8 L26 18 L26 26 L18 26 L20.8 23.2 L8.8 11.2 L6 14 Z" fill="${color}" stroke="#1e293b" stroke-width="1.3" stroke-linejoin="round" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'nwse-resize');
  }

  if (tool === 'rotate') {
    const color = isPressed ? '#38bdf8' : '#e2e8f0';
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M16 6 A10 10 0 1 1 8 22" fill="none" stroke="#1e293b" stroke-width="4.2" stroke-linecap="round" />
        <path d="M16 6 A10 10 0 1 1 8 22" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" />
        <polygon points="16,2.5 21.5,6.5 16,10.5" fill="${color}" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round" />
      </svg>
    `;
    return toSvgCursorUrl(svg, 16, 16, 'grab');
  }

  const badgeFill = tool === 'paint' ? (isPressed ? '#38bdf8' : '#0074bd') : (isPressed ? '#fbbf24' : '#cbd5e1');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <path d="M5 3 L5 21 L9.4 16.8 L12.8 24 L15.4 22.8 L12 15.6 L18 15.6 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="1.4" stroke-linejoin="round" />
      <rect x="17" y="17" width="11" height="8" rx="2" fill="${badgeFill}" stroke="#1e293b" stroke-width="1.3" />
      <circle cx="20.2" cy="21" r="1.1" fill="#ffffff" />
      <circle cx="24.8" cy="21" r="1.1" fill="#ffffff" />
    </svg>
  `;
  return toSvgCursorUrl(svg, 5, 3, 'crosshair');
};

/**
 * Returns the CSS `cursor` property string for the 3D viewport:
 * - 2006–2012: Classic thick-outlined ROBLOX ArrowCursor / GunCursor
 * - 2013–2015: Sleek bevelled modern ROBLOX ArrowFarCursor / precision GunCursor
 * - 2004–2005: undefined (browser default applies)
 */
export const getClassicRobloxCursor = (
  year: RobloxYear,
  activeTool: ToolType,
  isPressed = false
): string | undefined => {
  if (!isClassicRobloxCursorEra(year)) {
    return undefined;
  }

  const modern = isModern2013To2015CursorEra(year);

  switch (activeTool) {
    case 'rocket':
    case 'superball':
    case 'slingshot':
    case 'timebomb':
      return modern ? getModern2013GunCursor(isPressed) : getClassicGunCursor(isPressed);
    case 'trowel':
    case 'move':
    case 'resize':
    case 'rotate':
    case 'delete':
    case 'paint':
      return modern
        ? getModern2013ToolCursor(activeTool, isPressed)
        : getClassicToolCursor(activeTool, isPressed);
    case 'sword':
    case 'cursor':
    default:
      return modern ? getModern2013ArrowCursor(isPressed) : getLegacyArrowCursor(isPressed);
  }
};
