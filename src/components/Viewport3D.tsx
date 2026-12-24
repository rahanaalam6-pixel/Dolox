import React, { useEffect, useRef, useState } from 'react';
import { 
  RobloxYear, 
  ToolType, 
  AvatarColors, 
  BrickSize, 
  SurfaceType, 
  BrickInstance,
  VehicleHudState
} from '../types/roblox';
import { RobloxEngine, StudioModeState } from '../game/RobloxEngine';
import { ProjectileKind } from '../types/multiplayer';
import type { GameSettings } from '../types/settings';
import { getClassicRobloxCursor, isClassicRobloxCursorEra } from '../utils/robloxCursors';

interface Viewport3DProps {
  year: RobloxYear;
  activeTool: ToolType;
  selectedSize: BrickSize;
  selectedColor: string;
  selectedSurface: SurfaceType;
  isAnchored: boolean;
  avatarColors: AvatarColors;
  currentMapId: string;
  studioModeState?: StudioModeState;
  onHealthChange: (hp: number) => void;
  onKnockoutsChange: (ko: number) => void;
  onWipesChange: (wipes: number) => void;
  onSelectedBrickChange: (brick: BrickInstance | null) => void;
  onTouchEvent?: (message: string) => void;
  onBricksChange?: (bricks: BrickInstance[]) => void;
  onStudioLog?: (message: string) => void;
  onLocalSlash?: (hitPos: { x: number; y: number; z: number }) => void;
  onLocalProjectile?: (kind: ProjectileKind, origin: [number, number, number], velocity: [number, number, number]) => void;
  onLocalExplosion?: (position: [number, number, number], radius: number) => void;
  onLocalBrickCreate?: (brick: BrickInstance) => void;
  onLocalBrickUpdate?: (brick: BrickInstance) => void;
  onLocalBrickDelete?: (brickId: string) => void;
  onLocalWipe?: () => void;
  onStageChange?: (stage: number, maxStages: number) => void;
  onVehicleChange?: (state: VehicleHudState) => void;
  onGearPickup?: (gear: ToolType, label: string) => void;
  engineRefOut?: React.MutableRefObject<RobloxEngine | null>;
  clientSettings?: GameSettings;
}

export const Viewport3D: React.FC<Viewport3DProps> = ({
  year,
  activeTool,
  selectedSize,
  selectedColor,
  selectedSurface,
  isAnchored,
  avatarColors,
  currentMapId,
  studioModeState = 'client',
  onHealthChange,
  onKnockoutsChange,
  onWipesChange,
  onSelectedBrickChange,
  onTouchEvent,
  onBricksChange,
  onStudioLog,
  onLocalSlash,
  onLocalProjectile,
  onLocalExplosion,
  onLocalBrickCreate,
  onLocalBrickUpdate,
  onLocalBrickDelete,
  onLocalWipe,
  onStageChange,
  onVehicleChange,
  onGearPickup,
  engineRefOut,
  clientSettings
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<RobloxEngine | null>(null);
  const [isPointerPressed, setIsPointerPressed] = useState(false);

  const onHealthChangeRef = useRef(onHealthChange);
  onHealthChangeRef.current = onHealthChange;
  const onKnockoutsChangeRef = useRef(onKnockoutsChange);
  onKnockoutsChangeRef.current = onKnockoutsChange;
  const onWipesChangeRef = useRef(onWipesChange);
  onWipesChangeRef.current = onWipesChange;
  const onSelectedBrickChangeRef = useRef(onSelectedBrickChange);
  onSelectedBrickChangeRef.current = onSelectedBrickChange;
  const onTouchEventRef = useRef(onTouchEvent);
  onTouchEventRef.current = onTouchEvent;
  const onBricksChangeRef = useRef(onBricksChange);
  onBricksChangeRef.current = onBricksChange;
  const onStudioLogRef = useRef(onStudioLog);
  onStudioLogRef.current = onStudioLog;
  const onLocalSlashRef = useRef(onLocalSlash);
  onLocalSlashRef.current = onLocalSlash;
  const onLocalProjectileRef = useRef(onLocalProjectile);
  onLocalProjectileRef.current = onLocalProjectile;
  const onLocalExplosionRef = useRef(onLocalExplosion);
  onLocalExplosionRef.current = onLocalExplosion;
  const onLocalBrickCreateRef = useRef(onLocalBrickCreate);
  onLocalBrickCreateRef.current = onLocalBrickCreate;
  const onLocalBrickUpdateRef = useRef(onLocalBrickUpdate);
  onLocalBrickUpdateRef.current = onLocalBrickUpdate;
  const onLocalBrickDeleteRef = useRef(onLocalBrickDelete);
  onLocalBrickDeleteRef.current = onLocalBrickDelete;
  const onLocalWipeRef = useRef(onLocalWipe);
  onLocalWipeRef.current = onLocalWipe;
  const onStageChangeRef = useRef(onStageChange);
  onStageChangeRef.current = onStageChange;
  const onVehicleChangeRef = useRef(onVehicleChange);
  onVehicleChangeRef.current = onVehicleChange;
  const onGearPickupRef = useRef(onGearPickup);
  onGearPickupRef.current = onGearPickup;

  // Initialize engine once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new RobloxEngine(
      container,
      year,
      avatarColors,
      {
        onHealthChange: (hp) => onHealthChangeRef.current(hp),
        onKnockoutsChange: (ko) => onKnockoutsChangeRef.current(ko),
        onWipesChange: (w) => onWipesChangeRef.current(w),
        onSelectedBrickChange: (b) => onSelectedBrickChangeRef.current(b),
        onTouchEvent: (msg) => onTouchEventRef.current?.(msg),
        onBricksChange: (bricks) => onBricksChangeRef.current?.(bricks),
        onStudioLog: (msg) => onStudioLogRef.current?.(msg),
        onLocalSlash: (hitPos) => onLocalSlashRef.current?.(hitPos),
        onLocalProjectile: (kind, origin, vel) => onLocalProjectileRef.current?.(kind, origin, vel),
        onLocalExplosion: (pos, radius) => onLocalExplosionRef.current?.(pos, radius),
        onLocalBrickCreate: (brick) => onLocalBrickCreateRef.current?.(brick),
        onLocalBrickUpdate: (brick) => onLocalBrickUpdateRef.current?.(brick),
        onLocalBrickDelete: (brickId) => onLocalBrickDeleteRef.current?.(brickId),
        onLocalWipe: () => onLocalWipeRef.current?.(),
        onStageChange: (stage, maxStages) => onStageChangeRef.current?.(stage, maxStages),
        onVehicleChange: (state) => onVehicleChangeRef.current?.(state),
        onGearPickup: (gear, label) => onGearPickupRef.current?.(gear, label)
      }
    );
    engineRef.current = engine;
    if (clientSettings) {
      engine.applyClientSettings(clientSettings);
    }
    if (engineRefOut) {
      engineRefOut.current = engine;
    }

    const resizeObserver = new ResizeObserver(() => {
      if (container.clientWidth > 0 && container.clientHeight > 0) {
        engine.resize();
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      engine.dispose();
      engineRef.current = null;
      if (engineRefOut) {
        engineRefOut.current = null;
      }
    };
  }, []); // Run once on mount

  // Sync Year
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setYear(year);
    }
  }, [year]);

  // Sync Active Tool
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setTool(activeTool);
    }
  }, [activeTool]);

  // Sync Building options
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setBuildingOptions(selectedSize, selectedColor, selectedSurface, isAnchored);
    }
  }, [selectedSize, selectedColor, selectedSurface, isAnchored]);

  // Sync Avatar Colors
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setAvatar(avatarColors);
    }
  }, [avatarColors]);

  // Sync Map
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.loadMap(currentMapId);
    }
  }, [currentMapId]);

  // Sync Studio Mode
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setStudioMode(studioModeState);
    }
  }, [studioModeState]);

  // Sync Client Settings
  useEffect(() => {
    if (engineRef.current && clientSettings) {
      engineRef.current.applyClientSettings(clientSettings);
    }
  }, [clientSettings]);

  useEffect(() => {
    const handleRelease = () => setIsPointerPressed(false);
    window.addEventListener('pointerup', handleRelease);
    window.addEventListener('mouseup', handleRelease);
    window.addEventListener('pointercancel', handleRelease);
    window.addEventListener('blur', handleRelease);
    return () => {
      window.removeEventListener('pointerup', handleRelease);
      window.removeEventListener('mouseup', handleRelease);
      window.removeEventListener('pointercancel', handleRelease);
      window.removeEventListener('blur', handleRelease);
    };
  }, []);

  const classicCursor = getClassicRobloxCursor(year, activeTool, isPointerPressed);
  const useClassicCursor = isClassicRobloxCursorEra(year) && Boolean(classicCursor);

  return (
    <div 
      ref={mountRef}
      onPointerDown={() => setIsPointerPressed(true)}
      onMouseDown={() => setIsPointerPressed(true)}
      style={useClassicCursor ? { cursor: classicCursor } : undefined}
      className={`w-full h-full absolute inset-0 overflow-hidden select-none touch-none ${useClassicCursor ? '' : 'cursor-crosshair'}`}
    />
  );
};
