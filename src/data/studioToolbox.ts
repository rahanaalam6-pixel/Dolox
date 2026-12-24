import { BrickInstance, PublishedToolboxModel, RobloxYear } from '../types/roblox';

export type ToolboxCategory = 'all' | 'published' | 'parts' | 'models' | 'gear' | 'sky' | 'scripts' | 'brickbattle' | 'obby' | 'buildings';
export type ToolboxEraFilter = 'all' | '2004' | '2005-2006' | '2007-2008' | '2009-2010' | '2011-2013' | '2014-2015';

export type ToolboxSkyStyle =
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

export interface ToolboxSkyPreset {
  id: string;
  style: ToolboxSkyStyle;
  skyColor: string;
  fogColor: string;
  previewGradient: string;
}

export interface ToolboxAssetItem {
  id: string;
  catalogNumber: number;
  name: string;
  creator: string;
  year: RobloxYear;
  minYear?: RobloxYear;
  maxYear?: RobloxYear;
  category: Exclude<ToolboxCategory, 'all' | 'published'>;
  previewColor: string;
  thumbnailDataUrl?: string;
  description: string;
  parts: Omit<BrickInstance, 'id'>[];
  isPublished?: boolean;
  skyPreset?: ToolboxSkyPreset;
  scriptCode?: string;
}

export type VehicleSpawnerKind = 'car' | 'truck' | 'bus' | 'rocket' | 'plane';

function scaleVehicleParts(
  parts: Omit<BrickInstance, 'id'>[],
  scale: number
): Omit<BrickInstance, 'id'>[] {
  const r = (n: number) => Math.round(n * scale * 100) / 100;
  return parts.map(p => ({
    ...p,
    x: r(p.x),
    y: r(p.y),
    z: r(p.z),
    sizeX: r(p.sizeX),
    sizeY: r(p.sizeY),
    sizeZ: r(p.sizeZ)
  }));
}

export const VEHICLE_BLUEPRINTS: Record<
  VehicleSpawnerKind,
  { label: string; parts: Omit<BrickInstance, 'id'>[] }
> = {
  car: {
    label: 'Classic Car',
    parts: scaleVehicleParts([
      { name: 'CarWheelFL', x: 2.2, y: 0.7, z: -2.0, sizeX: 1.4, sizeY: 0.8, sizeZ: 1.4, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'CarWheelFR', x: 2.2, y: 0.7, z: 2.0, sizeX: 1.4, sizeY: 0.8, sizeZ: 1.4, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'CarWheelRL', x: -2.2, y: 0.7, z: -2.0, sizeX: 1.4, sizeY: 0.8, sizeZ: 1.4, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'CarWheelRR', x: -2.2, y: 0.7, z: 2.0, sizeX: 1.4, sizeY: 0.8, sizeZ: 1.4, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'CarChassis', x: 0, y: 0.9, z: 0, sizeX: 7.4, sizeY: 0.6, sizeZ: 3.6, color: '#3b3d3e', surface: 'smooth', anchored: true },
      { name: 'CarBody', x: 0, y: 1.75, z: 0, sizeX: 7.2, sizeY: 1.2, sizeZ: 3.8, color: '#e53935', surface: 'studs', anchored: true },
      { name: 'CarCabin', x: -0.4, y: 2.85, z: 0, sizeX: 3.8, sizeY: 1.2, sizeZ: 3.4, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'CarRoof', x: -0.4, y: 3.55, z: 0, sizeX: 3.6, sizeY: 0.35, sizeZ: 3.5, color: '#e53935', surface: 'studs', anchored: true },
      { name: 'CarSpoiler', x: -3.2, y: 2.8, z: 0, sizeX: 0.8, sizeY: 0.25, sizeZ: 3.8, color: '#c4281c', surface: 'smooth', anchored: true },
      { name: 'CarHeadlightL', x: 3.65, y: 1.75, z: -1.2, sizeX: 0.2, sizeY: 0.5, sizeZ: 0.7, color: '#fff59d', surface: 'neon', anchored: true },
      { name: 'CarHeadlightR', x: 3.65, y: 1.75, z: 1.2, sizeX: 0.2, sizeY: 0.5, sizeZ: 0.7, color: '#fff59d', surface: 'neon', anchored: true },
      { name: 'CarTaillightL', x: -3.65, y: 1.75, z: -1.2, sizeX: 0.2, sizeY: 0.45, sizeZ: 0.7, color: '#ff1744', surface: 'neon', anchored: true },
      { name: 'CarTaillightR', x: -3.65, y: 1.75, z: 1.2, sizeX: 0.2, sizeY: 0.45, sizeZ: 0.7, color: '#ff1744', surface: 'neon', anchored: true }
    ], 1.85)
  },
  truck: {
    label: 'Classic Truck',
    parts: scaleVehicleParts([
      { name: 'TruckWheelFL', x: 3.8, y: 0.9, z: -2.4, sizeX: 1.8, sizeY: 0.95, sizeZ: 1.8, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'TruckWheelFR', x: 3.8, y: 0.9, z: 2.4, sizeX: 1.8, sizeY: 0.95, sizeZ: 1.8, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'TruckWheelML', x: -1.4, y: 0.9, z: -2.4, sizeX: 1.8, sizeY: 0.95, sizeZ: 1.8, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'TruckWheelMR', x: -1.4, y: 0.9, z: 2.4, sizeX: 1.8, sizeY: 0.95, sizeZ: 1.8, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'TruckWheelRL', x: -3.8, y: 0.9, z: -2.4, sizeX: 1.8, sizeY: 0.95, sizeZ: 1.8, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'TruckWheelRR', x: -3.8, y: 0.9, z: 2.4, sizeX: 1.8, sizeY: 0.95, sizeZ: 1.8, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'TruckChassis', x: 0, y: 1.1, z: 0, sizeX: 10.6, sizeY: 0.7, sizeZ: 4.4, color: '#3b3d3e', surface: 'smooth', anchored: true },
      { name: 'TruckBumper', x: 5.55, y: 1.15, z: 0, sizeX: 0.6, sizeY: 0.9, sizeZ: 4.8, color: '#a19f9d', surface: 'smooth', anchored: true },
      { name: 'TruckCab', x: 3.3, y: 2.9, z: 0, sizeX: 3.4, sizeY: 3.0, sizeZ: 4.4, color: '#fb8c00', surface: 'studs', anchored: true },
      { name: 'TruckWindshield', x: 5.02, y: 3.35, z: 0, sizeX: 0.2, sizeY: 1.35, sizeZ: 3.7, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'TruckCargoFloor', x: -2.0, y: 1.65, z: 0, sizeX: 6.4, sizeY: 0.5, sizeZ: 4.6, color: '#6b4226', surface: 'wood', anchored: true },
      { name: 'TruckCargoWallL', x: -2.0, y: 3.25, z: -2.1, sizeX: 6.4, sizeY: 2.8, sizeZ: 0.4, color: '#d7c599', surface: 'wood', anchored: true },
      { name: 'TruckCargoWallR', x: -2.0, y: 3.25, z: 2.1, sizeX: 6.4, sizeY: 2.8, sizeZ: 0.4, color: '#d7c599', surface: 'wood', anchored: true },
      { name: 'TruckCargoBack', x: -5.0, y: 3.25, z: 0, sizeX: 0.4, sizeY: 2.8, sizeZ: 4.6, color: '#b87d4b', surface: 'wood', anchored: true },
      { name: 'TruckHeadlightL', x: 5.05, y: 2.0, z: -1.5, sizeX: 0.2, sizeY: 0.55, sizeZ: 0.7, color: '#fff59d', surface: 'neon', anchored: true },
      { name: 'TruckHeadlightR', x: 5.05, y: 2.0, z: 1.5, sizeX: 0.2, sizeY: 0.55, sizeZ: 0.7, color: '#fff59d', surface: 'neon', anchored: true }
    ], 1.75)
  },
  bus: {
    label: 'Classic Bus',
    parts: scaleVehicleParts([
      { name: 'BusWheelFL', x: 4.8, y: 0.85, z: -2.3, sizeX: 1.7, sizeY: 0.85, sizeZ: 1.7, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'BusWheelFR', x: 4.8, y: 0.85, z: 2.3, sizeX: 1.7, sizeY: 0.85, sizeZ: 1.7, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'BusWheelML', x: -2.4, y: 0.85, z: -2.3, sizeX: 1.7, sizeY: 0.85, sizeZ: 1.7, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'BusWheelMR', x: -2.4, y: 0.85, z: 2.3, sizeX: 1.7, sizeY: 0.85, sizeZ: 1.7, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'BusWheelRL', x: -4.8, y: 0.85, z: -2.3, sizeX: 1.7, sizeY: 0.85, sizeZ: 1.7, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'BusWheelRR', x: -4.8, y: 0.85, z: 2.3, sizeX: 1.7, sizeY: 0.85, sizeZ: 1.7, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'BusChassis', x: 0, y: 1.05, z: 0, sizeX: 14.0, sizeY: 0.65, sizeZ: 4.2, color: '#3b3d3e', surface: 'smooth', anchored: true },
      { name: 'BusLowerBody', x: 0, y: 2.15, z: 0, sizeX: 13.8, sizeY: 1.7, sizeZ: 4.4, color: '#f5cd2f', surface: 'studs', anchored: true },
      { name: 'BusStripe', x: 0, y: 2.65, z: 0, sizeX: 13.9, sizeY: 0.3, sizeZ: 4.46, color: '#1b1d1e', surface: 'smooth', anchored: true },
      { name: 'BusWindows', x: 0, y: 3.7, z: 0, sizeX: 13.2, sizeY: 1.4, sizeZ: 4.25, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'BusRoof', x: 0, y: 4.65, z: 0, sizeX: 13.8, sizeY: 0.55, sizeZ: 4.4, color: '#f5cd2f', surface: 'studs', anchored: true },
      { name: 'BusBumper', x: 7.05, y: 1.15, z: 0, sizeX: 0.45, sizeY: 0.7, sizeZ: 4.5, color: '#3b3d3e', surface: 'smooth', anchored: true },
      { name: 'BusHeadlightL', x: 6.95, y: 2.0, z: -1.5, sizeX: 0.2, sizeY: 0.5, sizeZ: 0.7, color: '#fff59d', surface: 'neon', anchored: true },
      { name: 'BusHeadlightR', x: 6.95, y: 2.0, z: 1.5, sizeX: 0.2, sizeY: 0.5, sizeZ: 0.7, color: '#fff59d', surface: 'neon', anchored: true }
    ], 1.75)
  },
  rocket: {
    label: 'Classic Rocket',
    parts: scaleVehicleParts([
      { name: 'RocketPadBase', x: 0, y: 0.4, z: 0, sizeX: 6.6, sizeY: 0.8, sizeZ: 6.6, color: '#3b3d3e', surface: 'studs', anchored: true },
      { name: 'RocketThrusterGlow', x: 0, y: 1.15, z: 0, sizeX: 2.2, sizeY: 0.8, sizeZ: 2.2, color: '#ff8800', surface: 'neon', anchored: true, meshType: 'cylinder' },
      { name: 'RocketFinN', x: 0, y: 3.1, z: -2.0, sizeX: 0.5, sizeY: 3.4, sizeZ: 2.2, color: '#c4281c', surface: 'smooth', anchored: true },
      { name: 'RocketFinS', x: 0, y: 3.1, z: 2.0, sizeX: 0.5, sizeY: 3.4, sizeZ: 2.2, color: '#c4281c', surface: 'smooth', anchored: true },
      { name: 'RocketFinE', x: 2.0, y: 3.1, z: 0, sizeX: 2.2, sizeY: 3.4, sizeZ: 0.5, color: '#c4281c', surface: 'smooth', anchored: true },
      { name: 'RocketFinW', x: -2.0, y: 3.1, z: 0, sizeX: 2.2, sizeY: 3.4, sizeZ: 0.5, color: '#c4281c', surface: 'smooth', anchored: true },
      { name: 'RocketLowerBody', x: 0, y: 3.8, z: 0, sizeX: 3.1, sizeY: 4.5, sizeZ: 3.1, color: '#f2f3f2', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'RocketBand', x: 0, y: 6.45, z: 0, sizeX: 3.2, sizeY: 0.8, sizeZ: 3.2, color: '#0d69ac', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'RocketUpperBody', x: 0, y: 9.0, z: 0, sizeX: 3.0, sizeY: 4.3, sizeZ: 3.0, color: '#f2f3f2', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'RocketPorthole', x: 1.5, y: 8.9, z: 0, sizeX: 0.3, sizeY: 1.2, sizeZ: 1.2, color: '#00d4ff', surface: 'neon', anchored: true, meshType: 'sphere' },
      { name: 'RocketNoseCone', x: 0, y: 12.95, z: 0, sizeX: 3.1, sizeY: 3.6, sizeZ: 3.1, color: '#c4281c', surface: 'smooth', anchored: true, meshType: 'cone' }
    ], 2.0)
  },
  plane: {
    label: 'Classic Plane',
    parts: scaleVehicleParts([
      { name: 'PlaneWheelL', x: 1.8, y: 0.6, z: -1.7, sizeX: 1.15, sizeY: 0.6, sizeZ: 1.15, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'PlaneWheelR', x: 1.8, y: 0.6, z: 1.7, sizeX: 1.15, sizeY: 0.6, sizeZ: 1.15, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'PlaneWheelTail', x: -4.4, y: 0.55, z: 0, sizeX: 0.9, sizeY: 0.5, sizeZ: 0.9, rotX: 90, color: '#1b1d1e', surface: 'smooth', anchored: true, meshType: 'cylinder' },
      { name: 'PlaneStrutL', x: 1.8, y: 1.4, z: -1.35, sizeX: 0.3, sizeY: 1.5, sizeZ: 0.3, color: '#a19f9d', surface: 'smooth', anchored: true },
      { name: 'PlaneStrutR', x: 1.8, y: 1.4, z: 1.35, sizeX: 0.3, sizeY: 1.5, sizeZ: 0.3, color: '#a19f9d', surface: 'smooth', anchored: true },
      { name: 'PlaneFuselage', x: 0, y: 2.35, z: 0, sizeX: 10.6, sizeY: 2.0, sizeZ: 2.4, color: '#f2f3f2', surface: 'studs', anchored: true },
      { name: 'PlaneStripe', x: 0, y: 2.35, z: 0, sizeX: 10.7, sizeY: 0.45, sizeZ: 2.48, color: '#0d69ac', surface: 'smooth', anchored: true },
      { name: 'PlaneNose', x: 5.55, y: 2.35, z: 0, sizeX: 0.9, sizeY: 1.7, sizeZ: 1.7, color: '#e53935', surface: 'smooth', anchored: true },
      { name: 'PlanePropeller', x: 6.1, y: 2.35, z: 0, sizeX: 0.25, sizeY: 3.4, sizeZ: 0.5, color: '#1b1d1e', surface: 'smooth', anchored: true },
      { name: 'PlaneCockpit', x: 1.3, y: 3.7, z: 0, sizeX: 3.2, sizeY: 1.15, sizeZ: 2.0, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'PlaneWingMain', x: 1.1, y: 2.45, z: 0, sizeX: 3.2, sizeY: 0.4, sizeZ: 14.0, color: '#0d69ac', surface: 'studs', anchored: true },
      { name: 'PlaneWingTipL', x: 1.1, y: 2.55, z: -7.0, sizeX: 0.8, sizeY: 0.35, sizeZ: 0.5, color: '#ff1744', surface: 'neon', anchored: true },
      { name: 'PlaneWingTipR', x: 1.1, y: 2.55, z: 7.0, sizeX: 0.8, sizeY: 0.35, sizeZ: 0.5, color: '#00ff66', surface: 'neon', anchored: true },
      { name: 'PlaneTailH', x: -4.5, y: 2.85, z: 0, sizeX: 1.8, sizeY: 0.35, sizeZ: 5.2, color: '#0d69ac', surface: 'studs', anchored: true },
      { name: 'PlaneTailV', x: -4.5, y: 4.3, z: 0, sizeX: 2.0, sizeY: 2.7, sizeZ: 0.4, color: '#e53935', surface: 'studs', anchored: true }
    ], 1.85)
  }
};

const CURATED_TOOLBOX_ASSETS: ToolboxAssetItem[] = [
  // Featured 2007-2015 Vehicle Spawner Models (pinned first in Toolbox Models & All)
  {
    id: 'tb_2007_car_spawner',
    catalogNumber: 2070,
    name: 'Car Spawner (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#e53935',
    description: 'Step on or click to spawn a classic brick car (2007-2015)',
    parts: [
      { name: 'CarSpawnerBase', x: 0, y: 0.35, z: 0, sizeX: 5.5, sizeY: 0.7, sizeZ: 5.5, color: '#3b3d3e', surface: 'studs', anchored: true, touchAction: 'spawn_car' },
      { name: 'CarSpawnerPad', x: 0, y: 0.8, z: 0, sizeX: 4, sizeY: 0.3, sizeZ: 4, color: '#e53935', surface: 'neon', anchored: true, touchAction: 'spawn_car' },
      { name: 'CarSpawnerPost', x: -2.2, y: 2.0, z: -2.2, sizeX: 0.6, sizeY: 3.0, sizeZ: 0.6, color: '#a19f9d', surface: 'smooth', anchored: true, touchAction: 'spawn_car' },
      { name: 'CarSpawnerIconBody', x: -2.2, y: 3.7, z: -2.2, sizeX: 1.8, sizeY: 0.6, sizeZ: 1.0, color: '#e53935', surface: 'smooth', anchored: true, touchAction: 'spawn_car' },
      { name: 'CarSpawnerIconTop', x: -2.2, y: 4.15, z: -2.2, sizeX: 1.0, sizeY: 0.4, sizeZ: 0.9, color: '#80bbdb', surface: 'smooth', anchored: true, touchAction: 'spawn_car' }
    ]
  },
  {
    id: 'tb_2007_truck_spawner',
    catalogNumber: 2071,
    name: 'Truck Spawner (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#fb8c00',
    description: 'Step on or click to spawn a classic cargo truck (2007-2015)',
    parts: [
      { name: 'TruckSpawnerBase', x: 0, y: 0.35, z: 0, sizeX: 5.5, sizeY: 0.7, sizeZ: 5.5, color: '#3b3d3e', surface: 'studs', anchored: true, touchAction: 'spawn_truck' },
      { name: 'TruckSpawnerPad', x: 0, y: 0.8, z: 0, sizeX: 4, sizeY: 0.3, sizeZ: 4, color: '#fb8c00', surface: 'neon', anchored: true, touchAction: 'spawn_truck' },
      { name: 'TruckSpawnerPost', x: -2.2, y: 2.0, z: -2.2, sizeX: 0.6, sizeY: 3.0, sizeZ: 0.6, color: '#a19f9d', surface: 'smooth', anchored: true, touchAction: 'spawn_truck' },
      { name: 'TruckSpawnerIconCab', x: -1.7, y: 3.85, z: -2.2, sizeX: 0.9, sizeY: 0.9, sizeZ: 1.0, color: '#fb8c00', surface: 'smooth', anchored: true, touchAction: 'spawn_truck' },
      { name: 'TruckSpawnerIconBed', x: -2.65, y: 3.7, z: -2.2, sizeX: 1.2, sizeY: 0.65, sizeZ: 1.05, color: '#d7c599', surface: 'wood', anchored: true, touchAction: 'spawn_truck' }
    ]
  },
  {
    id: 'tb_2007_bus_spawner',
    catalogNumber: 2072,
    name: 'Bus Spawner (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#f5cd2f',
    description: 'Step on or click to spawn a classic yellow bus (2007-2015)',
    parts: [
      { name: 'BusSpawnerBase', x: 0, y: 0.35, z: 0, sizeX: 5.5, sizeY: 0.7, sizeZ: 5.5, color: '#3b3d3e', surface: 'studs', anchored: true, touchAction: 'spawn_bus' },
      { name: 'BusSpawnerPad', x: 0, y: 0.8, z: 0, sizeX: 4, sizeY: 0.3, sizeZ: 4, color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'spawn_bus' },
      { name: 'BusSpawnerPost', x: -2.2, y: 2.0, z: -2.2, sizeX: 0.6, sizeY: 3.0, sizeZ: 0.6, color: '#a19f9d', surface: 'smooth', anchored: true, touchAction: 'spawn_bus' },
      { name: 'BusSpawnerIconBody', x: -2.2, y: 3.85, z: -2.2, sizeX: 2.4, sizeY: 0.9, sizeZ: 0.95, color: '#f5cd2f', surface: 'smooth', anchored: true, touchAction: 'spawn_bus' },
      { name: 'BusSpawnerIconWin', x: -2.2, y: 4.05, z: -2.2, sizeX: 2.1, sizeY: 0.32, sizeZ: 1.0, color: '#80bbdb', surface: 'smooth', anchored: true, touchAction: 'spawn_bus' }
    ]
  },
  {
    id: 'tb_2007_rocket_spawner',
    catalogNumber: 2073,
    name: 'Rocket Spawner (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#00bcd4',
    description: 'Step on or click to spawn a classic launch rocket (2007-2015)',
    parts: [
      { name: 'RocketSpawnerBase', x: 0, y: 0.35, z: 0, sizeX: 5.5, sizeY: 0.7, sizeZ: 5.5, color: '#1b2a34', surface: 'studs', anchored: true, touchAction: 'spawn_rocket' },
      { name: 'RocketSpawnerPad', x: 0, y: 0.8, z: 0, sizeX: 4, sizeY: 0.3, sizeZ: 4, color: '#00bcd4', surface: 'neon', anchored: true, touchAction: 'spawn_rocket' },
      { name: 'RocketSpawnerPost', x: -2.2, y: 2.0, z: -2.2, sizeX: 0.6, sizeY: 3.0, sizeZ: 0.6, color: '#a19f9d', surface: 'smooth', anchored: true, touchAction: 'spawn_rocket' },
      { name: 'RocketSpawnerIconBody', x: -2.2, y: 4.1, z: -2.2, sizeX: 0.85, sizeY: 1.6, sizeZ: 0.85, color: '#f2f3f2', surface: 'smooth', anchored: true, meshType: 'cylinder', touchAction: 'spawn_rocket' },
      { name: 'RocketSpawnerIconCone', x: -2.2, y: 5.2, z: -2.2, sizeX: 0.9, sizeY: 0.8, sizeZ: 0.9, color: '#c4281c', surface: 'smooth', anchored: true, meshType: 'cone', touchAction: 'spawn_rocket' }
    ]
  },
  {
    id: 'tb_2007_plane_spawner',
    catalogNumber: 2074,
    name: 'Plane Spawner (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#22c55e',
    description: 'Step on or click to spawn a classic prop plane (2007-2015)',
    parts: [
      { name: 'PlaneSpawnerBase', x: 0, y: 0.35, z: 0, sizeX: 5.5, sizeY: 0.7, sizeZ: 5.5, color: '#3b3d3e', surface: 'studs', anchored: true, touchAction: 'spawn_plane' },
      { name: 'PlaneSpawnerPad', x: 0, y: 0.8, z: 0, sizeX: 4, sizeY: 0.3, sizeZ: 4, color: '#22c55e', surface: 'neon', anchored: true, touchAction: 'spawn_plane' },
      { name: 'PlaneSpawnerPost', x: -2.2, y: 2.0, z: -2.2, sizeX: 0.6, sizeY: 3.0, sizeZ: 0.6, color: '#a19f9d', surface: 'smooth', anchored: true, touchAction: 'spawn_plane' },
      { name: 'PlaneSpawnerIconBody', x: -2.2, y: 3.9, z: -2.2, sizeX: 2.0, sizeY: 0.5, sizeZ: 0.55, color: '#f2f3f2', surface: 'smooth', anchored: true, touchAction: 'spawn_plane' },
      { name: 'PlaneSpawnerIconWing', x: -2.1, y: 3.95, z: -2.2, sizeX: 0.65, sizeY: 0.18, sizeZ: 2.4, color: '#0d69ac', surface: 'smooth', anchored: true, touchAction: 'spawn_plane' }
    ]
  },
  // Standalone 2007-2015 Vehicle Models (direct insert into Studio)
  {
    id: 'tb_2007_car_model',
    catalogNumber: 2075,
    name: 'Classic Car Model (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#c4281c',
    description: 'Ready-to-place red classic brick car vehicle model (2007-2015)',
    parts: VEHICLE_BLUEPRINTS.car.parts
  },
  {
    id: 'tb_2007_truck_model',
    catalogNumber: 2076,
    name: 'Classic Truck Model (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#fb8c00',
    description: 'Ready-to-place orange heavy cargo truck model (2007-2015)',
    parts: VEHICLE_BLUEPRINTS.truck.parts
  },
  {
    id: 'tb_2007_bus_model',
    catalogNumber: 2077,
    name: 'Classic Bus Model (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#f5cd2f',
    description: 'Ready-to-place yellow city/school bus vehicle model (2007-2015)',
    parts: VEHICLE_BLUEPRINTS.bus.parts
  },
  {
    id: 'tb_2007_rocket_model',
    catalogNumber: 2078,
    name: 'Classic Rocket Model (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#00bcd4',
    description: 'Ready-to-place white & red launch rocket model (2007-2015)',
    parts: VEHICLE_BLUEPRINTS.rocket.parts
  },
  {
    id: 'tb_2007_plane_model',
    catalogNumber: 2079,
    name: 'Classic Plane Model (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'models',
    previewColor: '#0d69ac',
    description: 'Ready-to-place blue & white prop plane model (2007-2015)',
    parts: VEHICLE_BLUEPRINTS.plane.parts
  },
  {
    id: 'tb_happy_home',
    catalogNumber: 2080,
    name: 'Happy Home (2006-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2006,
    maxYear: 2015,
    category: 'models',
    previewColor: '#c4281c',
    description: 'Classic Happy Home in Robloxia house with red roof, walk-in doorway, windows, chimney, and lawn',
    parts: [
      // Lawn & walkway
      { name: 'HappyHomeLawn', x: 0, y: 0.25, z: 0, sizeX: 24, sizeY: 0.5, sizeZ: 22, color: '#3c7a2b', surface: 'studs', anchored: true },
      { name: 'HappyHomeFloor', x: 0, y: 0.55, z: -1, sizeX: 16, sizeY: 0.4, sizeZ: 14, color: '#a3a2a5', surface: 'smooth', anchored: true },
      { name: 'HappyHomeRug', x: 0, y: 0.78, z: -1, sizeX: 7, sizeY: 0.12, sizeZ: 5, color: '#c4281c', surface: 'smooth', anchored: true },
      { name: 'HappyHomeWalkway', x: 0, y: 0.54, z: 8.5, sizeX: 4, sizeY: 0.16, sizeZ: 5, color: '#d5d5d5', surface: 'studs', anchored: true },
      // Walls (open walk-in doorway at front z = 5.5)
      { name: 'HappyHomeBackWall', x: 0, y: 4.5, z: -7.5, sizeX: 16, sizeY: 8, sizeZ: 1, color: '#f3d8a8', surface: 'studs', anchored: true },
      { name: 'HappyHomeLeftWall', x: -7.5, y: 4.5, z: -1, sizeX: 1, sizeY: 8, sizeZ: 14, color: '#f3d8a8', surface: 'studs', anchored: true },
      { name: 'HappyHomeRightWall', x: 7.5, y: 4.5, z: -1, sizeX: 1, sizeY: 8, sizeZ: 14, color: '#f3d8a8', surface: 'studs', anchored: true },
      { name: 'HappyHomeFrontLeft', x: -5, y: 4.5, z: 5.5, sizeX: 6, sizeY: 8, sizeZ: 1, color: '#f3d8a8', surface: 'studs', anchored: true },
      { name: 'HappyHomeFrontRight', x: 5, y: 4.5, z: 5.5, sizeX: 6, sizeY: 8, sizeZ: 1, color: '#f3d8a8', surface: 'studs', anchored: true },
      { name: 'HappyHomeDoorHeader', x: 0, y: 7.25, z: 5.5, sizeX: 4, sizeY: 2.5, sizeZ: 1, color: '#f3d8a8', surface: 'studs', anchored: true },
      // Door frame
      { name: 'HappyHomeDoorFrameL', x: -2.0, y: 3.25, z: 5.7, sizeX: 0.4, sizeY: 5.5, sizeZ: 0.6, color: '#6b4226', surface: 'wood', anchored: true },
      { name: 'HappyHomeDoorFrameR', x: 2.0, y: 3.25, z: 5.7, sizeX: 0.4, sizeY: 5.5, sizeZ: 0.6, color: '#6b4226', surface: 'wood', anchored: true },
      { name: 'HappyHomeDoorFrameTop', x: 0, y: 5.95, z: 5.7, sizeX: 4.4, sizeY: 0.4, sizeZ: 0.6, color: '#6b4226', surface: 'wood', anchored: true },
      // Windows
      { name: 'HappyHomeWindowFrontL', x: -5, y: 4.6, z: 6.08, sizeX: 3.2, sizeY: 2.6, sizeZ: 0.25, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'HappyHomeWindowFrontR', x: 5, y: 4.6, z: 6.08, sizeX: 3.2, sizeY: 2.6, sizeZ: 0.25, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'HappyHomeWindowSideL', x: -8.08, y: 4.6, z: -1, sizeX: 0.25, sizeY: 2.6, sizeZ: 4, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      { name: 'HappyHomeWindowSideR', x: 8.08, y: 4.6, z: -1, sizeX: 0.25, sizeY: 2.6, sizeZ: 4, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.35 },
      // Classic bright red gabled roof + chimney
      { name: 'HappyHomeRoofBase', x: 0, y: 9.0, z: -1, sizeX: 18.2, sizeY: 1.0, sizeZ: 16.2, color: '#c4281c', surface: 'studs', anchored: true },
      { name: 'HappyHomeRoofTier1', x: 0, y: 10.1, z: -1, sizeX: 18.2, sizeY: 1.2, sizeZ: 12.6, color: '#c4281c', surface: 'studs', anchored: true },
      { name: 'HappyHomeRoofTier2', x: 0, y: 11.3, z: -1, sizeX: 18.2, sizeY: 1.2, sizeZ: 8.8, color: '#c4281c', surface: 'studs', anchored: true },
      { name: 'HappyHomeRoofPeak', x: 0, y: 12.4, z: -1, sizeX: 18.2, sizeY: 1.0, sizeZ: 4.8, color: '#a81e15', surface: 'studs', anchored: true },
      { name: 'HappyHomeChimney', x: 5.5, y: 12.6, z: -4.2, sizeX: 2.2, sizeY: 3.6, sizeZ: 2.2, color: '#78716c', surface: 'slate', anchored: true },
      // Front yard details (tree bush + mailbox)
      { name: 'HappyHomeBushL', x: -8.5, y: 1.5, z: 7.5, sizeX: 3, sizeY: 2.2, sizeZ: 3, color: '#22c55e', surface: 'studs', anchored: true },
      { name: 'HappyHomeBushR', x: 8.5, y: 1.5, z: 7.5, sizeX: 3, sizeY: 2.2, sizeZ: 3, color: '#22c55e', surface: 'studs', anchored: true },
      { name: 'HappyHomeMailPost', x: 4.2, y: 1.8, z: 9.8, sizeX: 0.5, sizeY: 2.8, sizeZ: 0.5, color: '#6b4226', surface: 'wood', anchored: true },
      { name: 'HappyHomeMailBox', x: 4.2, y: 3.3, z: 9.8, sizeX: 1.4, sizeY: 1.0, sizeZ: 1.8, color: '#0d69ac', surface: 'smooth', anchored: true },
      // Interior cozy table & chairs
      { name: 'HappyHomeTable', x: 0, y: 2.0, z: -4.0, sizeX: 4.5, sizeY: 0.5, sizeZ: 2.6, color: '#8b5a2b', surface: 'wood', anchored: true },
      { name: 'HappyHomeTableLegL', x: -1.8, y: 1.25, z: -4.0, sizeX: 0.5, sizeY: 1.2, sizeZ: 2.0, color: '#6b4226', surface: 'wood', anchored: true },
      { name: 'HappyHomeTableLegR', x: 1.8, y: 1.25, z: -4.0, sizeX: 0.5, sizeY: 1.2, sizeZ: 2.0, color: '#6b4226', surface: 'wood', anchored: true }
    ]
  },

  // 2007-2015 Gear Toolbox Items (step on or click in-game to equip gear)
  {
    id: 'tb_gear_sword',
    catalogNumber: 2090,
    name: 'Linked Sword Gear (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'gear',
    previewColor: '#cbd5e1',
    description: 'Classic melee sword giver — step on or click to equip Linked Sword',
    parts: [
      { name: 'SwordGiverBase', x: 0, y: 0.35, z: 0, sizeX: 4, sizeY: 0.7, sizeZ: 4, color: '#334155', surface: 'studs', anchored: true, touchAction: 'give_sword' },
      { name: 'SwordGiverPad', x: 0, y: 0.8, z: 0, sizeX: 2.8, sizeY: 0.25, sizeZ: 2.8, color: '#f59e0b', surface: 'neon', anchored: true, touchAction: 'give_sword' },
      { name: 'SwordGiverHandle', x: 0, y: 1.5, z: 0, sizeX: 0.35, sizeY: 1.0, sizeZ: 0.35, color: '#451a03', surface: 'smooth', anchored: true, touchAction: 'give_sword' },
      { name: 'SwordGiverGuard', x: 0, y: 2.05, z: 0, sizeX: 1.5, sizeY: 0.25, sizeZ: 0.45, color: '#64748b', surface: 'smooth', anchored: true, touchAction: 'give_sword' },
      { name: 'SwordGiverBlade', x: 0, y: 3.45, z: 0, sizeX: 0.5, sizeY: 2.6, sizeZ: 0.2, color: '#e2e8f0', surface: 'smooth', anchored: true, touchAction: 'give_sword' }
    ]
  },
  {
    id: 'tb_gear_rocket',
    catalogNumber: 2091,
    name: 'Rocket Launcher Gear (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'gear',
    previewColor: '#ea580c',
    description: 'Classic explosive rocket launcher giver — step on or click to equip',
    parts: [
      { name: 'RocketGiverBase', x: 0, y: 0.35, z: 0, sizeX: 4, sizeY: 0.7, sizeZ: 4, color: '#334155', surface: 'studs', anchored: true, touchAction: 'give_rocket' },
      { name: 'RocketGiverPad', x: 0, y: 0.8, z: 0, sizeX: 2.8, sizeY: 0.25, sizeZ: 2.8, color: '#f97316', surface: 'neon', anchored: true, touchAction: 'give_rocket' },
      { name: 'RocketGiverPost', x: 0, y: 1.55, z: 0, sizeX: 0.5, sizeY: 1.4, sizeZ: 0.5, color: '#475569', surface: 'smooth', anchored: true, touchAction: 'give_rocket' },
      { name: 'RocketGiverTube', x: 0, y: 2.45, z: 0, sizeX: 3.0, sizeY: 0.85, sizeZ: 0.85, color: '#4b5563', surface: 'smooth', anchored: true, touchAction: 'give_rocket' },
      { name: 'RocketGiverTip', x: 1.65, y: 2.45, z: 0, sizeX: 0.5, sizeY: 0.9, sizeZ: 0.9, color: '#ea580c', surface: 'neon', anchored: true, touchAction: 'give_rocket' }
    ]
  },
  {
    id: 'tb_gear_superball',
    catalogNumber: 2092,
    name: 'Superball Gear (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'gear',
    previewColor: '#ef4444',
    description: 'Classic bouncing red superball giver — step on or click to equip',
    parts: [
      { name: 'BallGiverBase', x: 0, y: 0.35, z: 0, sizeX: 4, sizeY: 0.7, sizeZ: 4, color: '#334155', surface: 'studs', anchored: true, touchAction: 'give_superball' },
      { name: 'BallGiverPad', x: 0, y: 0.8, z: 0, sizeX: 2.8, sizeY: 0.25, sizeZ: 2.8, color: '#ef4444', surface: 'neon', anchored: true, touchAction: 'give_superball' },
      { name: 'BallGiverOrb', x: 0, y: 2.15, z: 0, sizeX: 1.7, sizeY: 1.7, sizeZ: 1.7, color: '#ef4444', surface: 'smooth', anchored: true, meshType: 'sphere', touchAction: 'give_superball' }
    ]
  },
  {
    id: 'tb_gear_timebomb',
    catalogNumber: 2093,
    name: 'Timebomb Gear (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'gear',
    previewColor: '#1f2937',
    description: 'Classic 3-second fuse bomb giver — step on or click to equip Timebomb',
    parts: [
      { name: 'BombGiverBase', x: 0, y: 0.35, z: 0, sizeX: 4, sizeY: 0.7, sizeZ: 4, color: '#334155', surface: 'studs', anchored: true, touchAction: 'give_timebomb' },
      { name: 'BombGiverPad', x: 0, y: 0.8, z: 0, sizeX: 2.8, sizeY: 0.25, sizeZ: 2.8, color: '#eab308', surface: 'neon', anchored: true, touchAction: 'give_timebomb' },
      { name: 'BombGiverBody', x: 0, y: 2.05, z: 0, sizeX: 1.6, sizeY: 1.6, sizeZ: 1.6, color: '#111827', surface: 'smooth', anchored: true, meshType: 'sphere', touchAction: 'give_timebomb' },
      { name: 'BombGiverSpark', x: 0.2, y: 3.05, z: 0, sizeX: 0.45, sizeY: 0.45, sizeZ: 0.45, color: '#facc15', surface: 'neon', anchored: true, meshType: 'sphere', touchAction: 'give_timebomb' }
    ]
  },

  // 2007-2015 Toolbox Skyboxes (click to apply immediately to the live 3D world)
  {
    id: 'tb_sky_classic_clouds',
    catalogNumber: 2100,
    name: 'Classic Clouds Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#5c94cc',
    description: 'Iconic classic cerulean skybox with fluffy painted cumulus clouds',
    parts: [],
    skyPreset: {
      id: 'sky_classic_clouds',
      style: 'classic_clouds',
      skyColor: '#5c94cc',
      fogColor: '#cfe6fb',
      previewGradient: 'linear-gradient(180deg, #3e84d6 0%, #8bc2f5 62%, #d8eafe 100%)'
    }
  },
  {
    id: 'tb_sky_sunset',
    catalogNumber: 2101,
    name: 'Sunset Horizon Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#fa9452',
    description: 'Golden-orange sunset fading into deep twilight violet with warm clouds',
    parts: [],
    skyPreset: {
      id: 'sky_sunset',
      style: 'sunset',
      skyColor: '#362e70',
      fogColor: '#fa9452',
      previewGradient: 'linear-gradient(180deg, #362e70 0%, #a45676 52%, #fa9452 100%)'
    }
  },
  {
    id: 'tb_sky_starry_night',
    catalogNumber: 2102,
    name: 'Starry Night Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#0f1b3d',
    description: 'Midnight blue sky filled with twinkling stars and a glowing silver moon',
    parts: [],
    skyPreset: {
      id: 'sky_starry_night',
      style: 'starry_night',
      skyColor: '#080e22',
      fogColor: '#1c2e58',
      previewGradient: 'linear-gradient(180deg, #080e22 0%, #142248 65%, #1c2e58 100%)'
    }
  },
  {
    id: 'tb_sky_outer_space',
    catalogNumber: 2103,
    name: 'Outer Space Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#1e1040',
    description: 'Deep space void with glowing purple-blue nebula clouds and dense stars',
    parts: [],
    skyPreset: {
      id: 'sky_outer_space',
      style: 'outer_space',
      skyColor: '#02030a',
      fogColor: '#101428',
      previewGradient: 'linear-gradient(180deg, #02030a 0%, #2a1858 55%, #0e2040 100%)'
    }
  },
  {
    id: 'tb_sky_stormy',
    catalogNumber: 2104,
    name: 'Stormy Overcast Sky (2007-2015)',
    creator: 'Builderman',
    year: 2008,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#5a6672',
    description: 'Moody slate-grey storm clouds and thick atmospheric mist',
    parts: [],
    skyPreset: {
      id: 'sky_stormy',
      style: 'stormy',
      skyColor: '#2e3844',
      fogColor: '#707c88',
      previewGradient: 'linear-gradient(180deg, #2e3844 0%, #52606e 55%, #707c88 100%)'
    }
  },
  {
    id: 'tb_sky_desert_haze',
    catalogNumber: 2105,
    name: 'Desert Sun Sky (2007-2015)',
    creator: 'Builderman',
    year: 2008,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#e6c280',
    description: 'Warm sunlit desert horizon blending into bright turquoise sky',
    parts: [],
    skyPreset: {
      id: 'sky_desert_haze',
      style: 'desert_haze',
      skyColor: '#3a98ca',
      fogColor: '#f2d498',
      previewGradient: 'linear-gradient(180deg, #3a98ca 0%, #98b8be 55%, #f2d498 100%)'
    }
  },
  {
    id: 'tb_sky_cotton_candy',
    catalogNumber: 2106,
    name: 'Cotton Candy Sky (2007-2015)',
    creator: 'Builderman',
    year: 2009,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#f2a6d4',
    description: 'Dreamy pastel blue, lavender, and pink clouds skybox',
    parts: [],
    skyPreset: {
      id: 'sky_cotton_candy',
      style: 'cotton_candy',
      skyColor: '#6aa6f2',
      fogColor: '#ffc0e0',
      previewGradient: 'linear-gradient(180deg, #6aa6f2 0%, #c8b2f0 55%, #ffc0e0 100%)'
    }
  },
  {
    id: 'tb_sky_aurora',
    catalogNumber: 2107,
    name: 'Aurora Night Sky (2007-2015)',
    creator: 'Builderman',
    year: 2010,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#18b88a',
    description: 'Arctic night sky lit by glowing green and cyan aurora ribbons',
    parts: [],
    skyPreset: {
      id: 'sky_aurora',
      style: 'aurora',
      skyColor: '#060e1e',
      fogColor: '#143a48',
      previewGradient: 'linear-gradient(180deg, #060e1e 0%, #14a87e 52%, #143a48 100%)'
    }
  },
  {
    id: 'tb_sky_crimson_dusk',
    catalogNumber: 2108,
    name: 'Crimson Dusk Sky (2007-2015)',
    creator: 'Builderman',
    year: 2011,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#c4281c',
    description: 'Dramatic blood-red horizon with dark clouds and eerie sun glow',
    parts: [],
    skyPreset: {
      id: 'sky_crimson_dusk',
      style: 'crimson_dusk',
      skyColor: '#240c18',
      fogColor: '#d6362e',
      previewGradient: 'linear-gradient(180deg, #240c18 0%, #861e26 52%, #d6362e 100%)'
    }
  },
  {
    id: 'tb_sky_tropical_day',
    catalogNumber: 2109,
    name: 'Tropical Island Sky (2007-2015)',
    creator: 'Builderman',
    year: 2012,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#1896e2',
    description: 'Crystal-clear azure sky with sunlit island clouds',
    parts: [],
    skyPreset: {
      id: 'sky_tropical_day',
      style: 'tropical_day',
      skyColor: '#1288e2',
      fogColor: '#9cecff',
      previewGradient: 'linear-gradient(180deg, #1288e2 0%, #4ec2f5 55%, #9cecff 100%)'
    }
  },
  {
    id: 'tb_sky_golden_morning',
    catalogNumber: 2110,
    name: 'Golden Morning Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#ffd4a6',
    description: 'Warm peach-gold sunrise over a soft blue morning sky',
    parts: [],
    skyPreset: {
      id: 'sky_golden_morning',
      style: 'golden_morning',
      skyColor: '#4484cc',
      fogColor: '#ffd4a6',
      previewGradient: 'linear-gradient(180deg, #4484cc 0%, #c8a8bc 58%, #ffd4a6 100%)'
    }
  },
  {
    id: 'tb_sky_neon_synthwave',
    catalogNumber: 2111,
    name: 'Neon Synthwave Sky (2007-2015)',
    creator: 'Builderman',
    year: 2009,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#ff42a8',
    description: 'Retro purple night sky with glowing hot-pink horizon and stars',
    parts: [],
    skyPreset: {
      id: 'sky_neon_synthwave',
      style: 'neon_synthwave',
      skyColor: '#120a34',
      fogColor: '#ff42a8',
      previewGradient: 'linear-gradient(180deg, #120a34 0%, #6a1e72 55%, #ff42a8 100%)'
    }
  },
  {
    id: 'tb_sky_emerald_forest',
    catalogNumber: 2112,
    name: 'Emerald Forest Sky (2007-2015)',
    creator: 'Builderman',
    year: 2008,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#76c8a8',
    description: 'Bright sunlit teal-blue sky with soft mint woodland mist',
    parts: [],
    skyPreset: {
      id: 'sky_emerald_forest',
      style: 'emerald_forest',
      skyColor: '#2e84a6',
      fogColor: '#a8e4c4',
      previewGradient: 'linear-gradient(180deg, #2e84a6 0%, #68c4b4 55%, #a8e4c4 100%)'
    }
  },
  {
    id: 'tb_sky_volcanic_ash',
    catalogNumber: 2113,
    name: 'Volcanic Ash Sky (2007-2015)',
    creator: 'Builderman',
    year: 2008,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#c64416',
    description: 'Dark smoky ash clouds lit from below by a fiery lava glow',
    parts: [],
    skyPreset: {
      id: 'sky_volcanic_ash',
      style: 'volcanic_ash',
      skyColor: '#1a161a',
      fogColor: '#c64416',
      previewGradient: 'linear-gradient(180deg, #1a161a 0%, #6c2818 55%, #c64416 100%)'
    }
  },
  {
    id: 'tb_sky_winter_frost',
    catalogNumber: 2114,
    name: 'Winter Frost Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#cfe4f8',
    description: 'Crisp pale-blue winter sky with frosty white snow clouds',
    parts: [],
    skyPreset: {
      id: 'sky_winter_frost',
      style: 'winter_frost',
      skyColor: '#7aa4d4',
      fogColor: '#e0eefa',
      previewGradient: 'linear-gradient(180deg, #7aa4d4 0%, #b8d2ee 55%, #e0eefa 100%)'
    }
  },
  {
    id: 'tb_sky_ocean_breeze',
    catalogNumber: 2115,
    name: 'Ocean Breeze Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#48a4d2',
    description: 'Calm marine blue sky fading into cool misty sea horizon',
    parts: [],
    skyPreset: {
      id: 'sky_ocean_breeze',
      style: 'ocean_breeze',
      skyColor: '#1c62ac',
      fogColor: '#b0e2ee',
      previewGradient: 'linear-gradient(180deg, #1c62ac 0%, #58b4d8 55%, #b0e2ee 100%)'
    }
  },
  {
    id: 'tb_sky_lavender_dream',
    catalogNumber: 2116,
    name: 'Lavender Dream Sky (2007-2015)',
    creator: 'Builderman',
    year: 2009,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#b89cf2',
    description: 'Soft periwinkle twilight sky with glowing moon and stars',
    parts: [],
    skyPreset: {
      id: 'sky_lavender_dream',
      style: 'lavender_dream',
      skyColor: '#5c4ea8',
      fogColor: '#e2c6f8',
      previewGradient: 'linear-gradient(180deg, #5c4ea8 0%, #a28cd8 55%, #e2c6f8 100%)'
    }
  },
  {
    id: 'tb_sky_golden_hour',
    catalogNumber: 2117,
    name: 'Golden Hour Sky (2007-2015)',
    creator: 'Builderman',
    year: 2010,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#ffba68',
    description: 'Warm amber afternoon sun glowing through apricot cumulus clouds',
    parts: [],
    skyPreset: {
      id: 'sky_golden_hour',
      style: 'golden_hour',
      skyColor: '#36629e',
      fogColor: '#ffba68',
      previewGradient: 'linear-gradient(180deg, #36629e 0%, #b88c78 55%, #ffba68 100%)'
    }
  },
  {
    id: 'tb_sky_midnight_city',
    catalogNumber: 2118,
    name: 'Midnight City Sky (2007-2015)',
    creator: 'Builderman',
    year: 2011,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#3e345c',
    description: 'Deep indigo urban night with moon glow, stars, and city haze',
    parts: [],
    skyPreset: {
      id: 'sky_midnight_city',
      style: 'midnight_city',
      skyColor: '#0a0c1e',
      fogColor: '#3e345c',
      previewGradient: 'linear-gradient(180deg, #0a0c1e 0%, #242246 55%, #3e345c 100%)'
    }
  },
  {
    id: 'tb_sky_alien_planet',
    catalogNumber: 2119,
    name: 'Alien Planet Sky (2007-2015)',
    creator: 'Builderman',
    year: 2012,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#54e4b2',
    description: 'Sci-fi teal-mint sky with cosmic nebula swirls and bright stars',
    parts: [],
    skyPreset: {
      id: 'sky_alien_planet',
      style: 'alien_planet',
      skyColor: '#082a38',
      fogColor: '#54e4b2',
      previewGradient: 'linear-gradient(180deg, #082a38 0%, #1e8878 55%, #54e4b2 100%)'
    }
  },
  {
    id: 'tb_sky_sunny_meadow',
    catalogNumber: 2120,
    name: 'Sunny Meadow Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#2e98f8',
    description: 'Bright cheerful daytime sky with big fluffy white clouds',
    parts: [],
    skyPreset: {
      id: 'sky_sunny_meadow',
      style: 'sunny_meadow',
      skyColor: '#2e98f8',
      fogColor: '#cceeff',
      previewGradient: 'linear-gradient(180deg, #2e98f8 0%, #7ec6ff 55%, #cceeff 100%)'
    }
  },
  {
    id: 'tb_sky_retro_cyan',
    catalogNumber: 2121,
    name: 'Retro Cyan Sky (2007-2015)',
    creator: 'Builderman',
    year: 2007,
    minYear: 2007,
    maxYear: 2015,
    category: 'sky',
    previewColor: '#00bcd4',
    description: 'Classic electric cyan skybox inspired by retro obby & sci-fi maps',
    parts: [],
    skyPreset: {
      id: 'sky_retro_cyan',
      style: 'retro_cyan',
      skyColor: '#0084bc',
      fogColor: '#8af6ff',
      previewGradient: 'linear-gradient(180deg, #0084bc 0%, #34c8e2 55%, #8af6ff 100%)'
    }
  },

  // 2004 DynaBlocks Era
  {
    id: 'tb_2004_physics_cube',
    catalogNumber: 1,
    name: 'DynaBlocks Physics Cube',
    creator: 'David & Erik',
    year: 2004,
    category: 'parts',
    previewColor: '#da8540',
    description: 'Unanchored 2004 rigid-body cube',
    parts: [{ name: 'DynaCube', x: 0, y: 2, z: 0, sizeX: 2, sizeY: 2, sizeZ: 2, color: '#da8540', surface: 'universal', anchored: false }]
  },
  {
    id: 'tb_2004_domino_row',
    catalogNumber: 2,
    name: 'DynaBlocks Domino Row (4x)',
    creator: 'David.Baszucki',
    year: 2004,
    category: 'models',
    previewColor: '#a19f9d',
    description: '4 unanchored tall dominoes',
    parts: [
      { name: 'Domino1', x: -3, y: 2.5, z: 0, sizeX: 0.6, sizeY: 5, sizeZ: 2.2, color: '#a19f9d', surface: 'smooth', anchored: false },
      { name: 'Domino2', x: -1, y: 2.5, z: 0, sizeX: 0.6, sizeY: 5, sizeZ: 2.2, color: '#635f61', surface: 'smooth', anchored: false },
      { name: 'Domino3', x: 1, y: 2.5, z: 0, sizeX: 0.6, sizeY: 5, sizeZ: 2.2, color: '#a19f9d', surface: 'smooth', anchored: false },
      { name: 'Domino4', x: 3, y: 2.5, z: 0, sizeX: 0.6, sizeY: 5, sizeZ: 2.2, color: '#c4281c', surface: 'smooth', anchored: false }
    ]
  },
  {
    id: 'tb_2004_grid_tile',
    catalogNumber: 3,
    name: '2004 Alpha Grid Platform',
    creator: 'Erik.Cassel',
    year: 2004,
    category: 'parts',
    previewColor: '#635f61',
    description: 'Early grey simulation tile',
    parts: [{ name: 'GridPlate', x: 0, y: 0.5, z: 0, sizeX: 8, sizeY: 1, sizeZ: 8, color: '#635f61', surface: 'smooth', anchored: true }]
  },

  // 2005-2006 Launch Era
  {
    id: 'tb_2005_stud_plate',
    catalogNumber: 104,
    name: '2005 Green Baseplate Tile',
    creator: 'DOLOX',
    year: 2005,
    category: 'parts',
    previewColor: '#2d8028',
    description: 'Classic circular-stud lawn plate',
    parts: [{ name: 'GreenPlate', x: 0, y: 0.5, z: 0, sizeX: 8, sizeY: 1, sizeZ: 8, color: '#2d8028', surface: 'studs', anchored: true }]
  },
  {
    id: 'tb_2006_happy_home_hut',
    catalogNumber: 206,
    name: 'Happy Home Mini Cottage',
    creator: 'Builderman',
    year: 2006,
    category: 'buildings',
    previewColor: '#f5cd2f',
    description: 'Yellow walls & red shingled roof',
    parts: [
      { name: 'HomeWallL', x: -3, y: 2.5, z: 0, sizeX: 1, sizeY: 5, sizeZ: 6, color: '#f5cd2f', surface: 'studs', anchored: true },
      { name: 'HomeWallR', x: 3, y: 2.5, z: 0, sizeX: 1, sizeY: 5, sizeZ: 6, color: '#f5cd2f', surface: 'studs', anchored: true },
      { name: 'HomeWallBack', x: 0, y: 2.5, z: -2.5, sizeX: 5, sizeY: 5, sizeZ: 1, color: '#f5cd2f', surface: 'studs', anchored: true },
      { name: 'HomeRoof', x: 0, y: 5.5, z: 0, sizeX: 8, sizeY: 1, sizeZ: 7, color: '#c4281c', surface: 'studs', anchored: true }
    ]
  },
  {
    id: 'tb_2006_picket_fence',
    catalogNumber: 208,
    name: '2006 White Picket Fence',
    creator: 'Builderman',
    year: 2006,
    category: 'models',
    previewColor: '#f2f3f2',
    description: 'Starter yard fence section',
    parts: [
      { name: 'FenceRail', x: 0, y: 1.5, z: 0, sizeX: 8, sizeY: 0.5, sizeZ: 0.5, color: '#f2f3f2', surface: 'studs', anchored: true },
      { name: 'Post1', x: -3, y: 1.5, z: 0, sizeX: 0.7, sizeY: 3, sizeZ: 0.7, color: '#f2f3f2', surface: 'studs', anchored: true },
      { name: 'Post2', x: 0, y: 1.5, z: 0, sizeX: 0.7, sizeY: 3, sizeZ: 0.7, color: '#f2f3f2', surface: 'studs', anchored: true },
      { name: 'Post3', x: 3, y: 1.5, z: 0, sizeX: 0.7, sizeY: 3, sizeZ: 0.7, color: '#f2f3f2', surface: 'studs', anchored: true }
    ]
  },
  {
    id: 'tb_2006_brick_2x4',
    catalogNumber: 210,
    name: 'Classic Brick 2x4',
    creator: 'DOLOX',
    year: 2006,
    category: 'parts',
    previewColor: '#c4281c',
    description: 'Standard anchored 2x1x4 brick',
    parts: [{ name: 'Part', x: 0, y: 0.5, z: 0, sizeX: 2, sizeY: 1, sizeZ: 4, color: '#c4281c', surface: 'studs', anchored: true }]
  },
  {
    id: 'tb_2006_pine_tree',
    catalogNumber: 215,
    name: 'Classic Dolox Pine Tree',
    creator: 'Builderman',
    year: 2006,
    category: 'models',
    previewColor: '#4b974b',
    description: 'Iconic 3-brick green pine tree',
    parts: [
      { name: 'TreeTrunk', x: 0, y: 3, z: 0, sizeX: 1.5, sizeY: 6, sizeZ: 1.5, color: '#6b4226', surface: 'wood', anchored: true },
      { name: 'TreeLeavesBottom', x: 0, y: 6.5, z: 0, sizeX: 5, sizeY: 2.5, sizeZ: 5, color: '#2d8028', surface: 'studs', anchored: true },
      { name: 'TreeLeavesTop', x: 0, y: 8.5, z: 0, sizeX: 3, sizeY: 2, sizeZ: 3, color: '#4b974b', surface: 'studs', anchored: true }
    ]
  },

  // 2007-2008 Brickbattle Era
  {
    id: 'tb_2007_crossroads_tower',
    catalogNumber: 1207,
    name: 'Crossroads Guard Tower',
    creator: 'Telamon',
    year: 2007,
    category: 'brickbattle',
    previewColor: '#635f61',
    description: 'Grey stone brickbattle lookout',
    parts: [
      { name: 'TowerBase', x: 0, y: 4, z: 0, sizeX: 5, sizeY: 8, sizeZ: 5, color: '#635f61', surface: 'studs', anchored: true },
      { name: 'TowerDeck', x: 0, y: 8.5, z: 0, sizeX: 7, sizeY: 1, sizeZ: 7, color: '#a19f9d', surface: 'studs', anchored: true },
      { name: 'BattlementN', x: 0, y: 9.8, z: -3, sizeX: 7, sizeY: 1.5, sizeZ: 1, color: '#635f61', surface: 'studs', anchored: true },
      { name: 'BattlementS', x: 0, y: 9.8, z: 3, sizeX: 7, sizeY: 1.5, sizeZ: 1, color: '#635f61', surface: 'studs', anchored: true }
    ]
  },
  {
    id: 'tb_2007_stone_arch',
    catalogNumber: 1215,
    name: 'Stone Archway Gate',
    creator: 'Telamon',
    year: 2007,
    category: 'buildings',
    previewColor: '#a19f9d',
    description: 'Classic 3-brick castle arch',
    parts: [
      { name: 'ArchLeft', x: -4, y: 4, z: 0, sizeX: 2, sizeY: 8, sizeZ: 2, color: '#a19f9d', surface: 'studs', anchored: true },
      { name: 'ArchRight', x: 4, y: 4, z: 0, sizeX: 2, sizeY: 8, sizeZ: 2, color: '#a19f9d', surface: 'studs', anchored: true },
      { name: 'ArchTop', x: 0, y: 8.5, z: 0, sizeX: 10, sizeY: 1.5, sizeZ: 2.5, color: '#635f61', surface: 'studs', anchored: true }
    ]
  },
  {
    id: 'tb_2008_bunker_wall',
    catalogNumber: 2008,
    name: 'Chaos Canyon Bunker Wall',
    creator: 'Clockwork',
    year: 2008,
    category: 'brickbattle',
    previewColor: '#b87d4b',
    description: 'Breakable unanchored sandstone wall',
    parts: [
      { name: 'CanyonBlock1', x: -2, y: 1.5, z: 0, sizeX: 4, sizeY: 3, sizeZ: 2, color: '#d7c599', surface: 'studs', anchored: false },
      { name: 'CanyonBlock2', x: 2, y: 1.5, z: 0, sizeX: 4, sizeY: 3, sizeZ: 2, color: '#da8540', surface: 'studs', anchored: false },
      { name: 'CanyonCap', x: 0, y: 4, z: 0, sizeX: 6, sizeY: 2, sizeZ: 2, color: '#b87d4b', surface: 'studs', anchored: false }
    ]
  },
  {
    id: 'tb_2008_lava_kill',
    catalogNumber: 2040,
    name: 'Lava KillBrick (Touched)',
    creator: 'Shedletsky',
    year: 2008,
    category: 'obby',
    previewColor: '#ff2200',
    description: 'Instant OOF kill part on touch',
    parts: [{ name: 'KillBrick', x: 0, y: 0.4, z: 0, sizeX: 4, sizeY: 0.8, sizeZ: 4, color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill' }]
  },
  {
    id: 'tb_2008_bounce_pad',
    catalogNumber: 2045,
    name: 'Super Bounce Pad',
    creator: 'Telamon',
    year: 2008,
    category: 'obby',
    previewColor: '#00d4ff',
    description: 'Launches players upward on touch',
    parts: [{ name: 'BouncePad', x: 0, y: 0.4, z: 0, sizeX: 4, sizeY: 0.8, sizeZ: 4, color: '#00d4ff', surface: 'neon', anchored: true, touchAction: 'jump' }]
  },
  {
    id: 'tb_2008_speed_pad',
    catalogNumber: 2050,
    name: 'Speed Coil Pad',
    creator: 'Clockwork',
    year: 2008,
    category: 'obby',
    previewColor: '#ffaa00',
    description: 'Boosts walkspeed when touched',
    parts: [{ name: 'SpeedPad', x: 0, y: 0.3, z: 0, sizeX: 4, sizeY: 0.6, sizeZ: 4, color: '#ffaa00', surface: 'neon', anchored: true, touchAction: 'speed' }]
  },

  // 2009-2010 Obby & Voxel Era
  {
    id: 'tb_2009_doomspire_pillar',
    catalogNumber: 3409,
    name: 'Doomspire Red Tower Slice',
    creator: 'GFink',
    year: 2009,
    category: 'brickbattle',
    previewColor: '#c4281c',
    description: 'Blastable tower floor section',
    parts: [
      { name: 'SpireFloor', x: 0, y: 0.5, z: 0, sizeX: 8, sizeY: 1, sizeZ: 8, color: '#c4281c', surface: 'studs', anchored: true },
      { name: 'SpirePillar1', x: -3, y: 3.5, z: -3, sizeX: 1.5, sizeY: 5, sizeZ: 1.5, color: '#a19f9d', surface: 'studs', anchored: false },
      { name: 'SpirePillar2', x: 3, y: 3.5, z: -3, sizeX: 1.5, sizeY: 5, sizeZ: 1.5, color: '#a19f9d', surface: 'studs', anchored: false },
      { name: 'SpirePillar3', x: -3, y: 3.5, z: 3, sizeX: 1.5, sizeY: 5, sizeZ: 1.5, color: '#a19f9d', surface: 'studs', anchored: false },
      { name: 'SpirePillar4', x: 3, y: 3.5, z: 3, sizeX: 1.5, sizeY: 5, sizeZ: 1.5, color: '#a19f9d', surface: 'studs', anchored: false }
    ]
  },
  {
    id: 'tb_2009_obby_steps',
    catalogNumber: 3420,
    name: 'Rainbow Obby Stairs (4x)',
    creator: 'ReeseMcBlox',
    year: 2009,
    category: 'obby',
    previewColor: '#f5cd2f',
    description: '4 ascending obby jump platforms',
    parts: [
      { name: 'ObbyStep_1', x: -6, y: 1.5, z: 0, sizeX: 3.5, sizeY: 1, sizeZ: 3.5, color: '#c4281c', surface: 'studs', anchored: true },
      { name: 'ObbyStep_2', x: -2, y: 3, z: 0, sizeX: 3.5, sizeY: 1, sizeZ: 3.5, color: '#da8540', surface: 'studs', anchored: true },
      { name: 'ObbyStep_3', x: 2, y: 4.5, z: 0, sizeX: 3.5, sizeY: 1, sizeZ: 3.5, color: '#f5cd2f', surface: 'studs', anchored: true },
      { name: 'ObbyStep_4', x: 6, y: 6, z: 0, sizeX: 3.5, sizeY: 1, sizeZ: 3.5, color: '#4b974b', surface: 'studs', anchored: true }
    ]
  },
  {
    id: 'tb_2010_checkpoint',
    catalogNumber: 4100,
    name: 'Obby Checkpoint Pad',
    creator: 'Stravant',
    year: 2010,
    category: 'obby',
    previewColor: '#f5cd2f',
    description: 'Sets player respawn point',
    parts: [{ name: 'CheckpointPad', x: 0, y: 0.3, z: 0, sizeX: 5, sizeY: 0.6, sizeZ: 5, color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'checkpoint' }]
  },
  {
    id: 'tb_2010_voxel_hill',
    catalogNumber: 4110,
    name: '2010 Voxel Grass Hill',
    creator: 'Stravant',
    year: 2010,
    category: 'models',
    previewColor: '#4b974b',
    description: 'Tiered terrain hill blocks',
    parts: [
      { name: 'VoxelDirt', x: 0, y: 1, z: 0, sizeX: 8, sizeY: 2, sizeZ: 8, color: '#6b4226', surface: 'slate', anchored: true },
      { name: 'VoxelGrass', x: 0, y: 2.5, z: 0, sizeX: 8, sizeY: 1, sizeZ: 8, color: '#4b974b', surface: 'smooth', anchored: true },
      { name: 'VoxelPeak', x: 0, y: 3.8, z: 0, sizeX: 4, sizeY: 1.5, sizeZ: 4, color: '#4b974b', surface: 'smooth', anchored: true }
    ]
  },

  // 2011-2013 Gear, Mobile & Dynamic Lighting Era
  {
    id: 'tb_2011_heal_shrine',
    catalogNumber: 5511,
    name: '2011 Heal Shrine Pad',
    creator: 'Sorcus',
    year: 2011,
    category: 'obby',
    previewColor: '#00ff66',
    description: 'Restores full 100 Health on touch',
    parts: [{ name: 'HealPad', x: 0, y: 0.3, z: 0, sizeX: 4, sizeY: 0.6, sizeZ: 4, color: '#00ff66', surface: 'neon', anchored: true, touchAction: 'heal' }]
  },
  {
    id: 'tb_2011_tix_token',
    catalogNumber: 5525,
    name: 'Collectible Golden Tix',
    creator: 'Sorcus',
    year: 2011,
    category: 'obby',
    previewColor: '#eab308',
    description: 'Collectible Tix reward token',
    parts: [{ name: 'TixToken', x: 0, y: 1.2, z: 0, sizeX: 1.4, sizeY: 1.8, sizeZ: 0.6, color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'collect' }]
  },
  {
    id: 'tb_2012_smooth_ramp',
    catalogNumber: 6212,
    name: '2012 Smooth Plastic Ramp Steps',
    creator: 'Litozinnamon',
    year: 2012,
    category: 'models',
    previewColor: '#80bbdb',
    description: 'Clean smooth plastic showcase steps',
    parts: [
      { name: 'SmoothStep1', x: 0, y: 0.5, z: 3, sizeX: 6, sizeY: 1, sizeZ: 3, color: '#80bbdb', surface: 'smooth', anchored: true },
      { name: 'SmoothStep2', x: 0, y: 1.5, z: 0, sizeX: 6, sizeY: 1, sizeZ: 3, color: '#0d69ac', surface: 'smooth', anchored: true },
      { name: 'SmoothStep3', x: 0, y: 2.5, z: -3, sizeX: 6, sizeY: 1, sizeZ: 3, color: '#80bbdb', surface: 'smooth', anchored: true }
    ]
  },
  {
    id: 'tb_2013_torch_pillar',
    catalogNumber: 7313,
    name: '2013 Dynamic Light Torch Pillar',
    creator: 'Builderman',
    year: 2013,
    category: 'buildings',
    previewColor: '#ffaa00',
    description: 'Slate pillar topped with glowing ember',
    parts: [
      { name: 'SlateColumn', x: 0, y: 3, z: 0, sizeX: 1.8, sizeY: 6, sizeZ: 1.8, color: '#635f61', surface: 'slate', anchored: true },
      { name: 'TorchFlame', x: 0, y: 6.6, z: 0, sizeX: 1.2, sizeY: 1.2, sizeZ: 1.2, color: '#ffaa00', surface: 'neon', anchored: true }
    ]
  },

  // 2014-2015 Modern Material & Neon Era
  {
    id: 'tb_2014_glass_wall',
    catalogNumber: 8414,
    name: '2014 Translucent Glass Wall',
    creator: 'Badcc',
    year: 2014,
    category: 'parts',
    previewColor: '#80bbdb',
    description: 'Tinted translucent glass panel',
    parts: [{ name: 'GlassWall', x: 0, y: 2, z: 0, sizeX: 6, sizeY: 4, sizeZ: 0.6, color: '#80bbdb', surface: 'smooth', anchored: true, transparency: 0.55 }]
  },
  {
    id: 'tb_2014_wood_crates',
    catalogNumber: 8420,
    name: '2014 Wood Plank Crate Stack',
    creator: 'Badcc',
    year: 2014,
    category: 'models',
    previewColor: '#da8540',
    description: 'Unanchored wooden cargo crates',
    parts: [
      { name: 'WoodCrate1', x: -1.5, y: 1.5, z: 0, sizeX: 2.5, sizeY: 2.5, sizeZ: 2.5, color: '#da8540', surface: 'wood', anchored: false },
      { name: 'WoodCrate2', x: 1.5, y: 1.5, z: 0, sizeX: 2.5, sizeY: 2.5, sizeZ: 2.5, color: '#b87d4b', surface: 'wood', anchored: false },
      { name: 'WoodCrate3', x: 0, y: 4, z: 0, sizeX: 2.5, sizeY: 2.5, sizeZ: 2.5, color: '#da8540', surface: 'wood', anchored: false }
    ]
  },
  {
    id: 'tb_2015_cyber_portal',
    catalogNumber: 9515,
    name: '2015 Cyber Neon Portal',
    creator: 'Asimo3089',
    year: 2015,
    category: 'buildings',
    previewColor: '#06b6d4',
    description: 'Futuristic cyan neon gate',
    parts: [
      { name: 'PortalL', x: -3.5, y: 4, z: 0, sizeX: 1.4, sizeY: 8, sizeZ: 1.4, color: '#1b2a34', surface: 'slate', anchored: true },
      { name: 'PortalR', x: 3.5, y: 4, z: 0, sizeX: 1.4, sizeY: 8, sizeZ: 1.4, color: '#1b2a34', surface: 'slate', anchored: true },
      { name: 'PortalTop', x: 0, y: 8.5, z: 0, sizeX: 8.4, sizeY: 1.2, sizeZ: 1.4, color: '#06b6d4', surface: 'neon', anchored: true },
      { name: 'PortalCore', x: 0, y: 4, z: 0, sizeX: 5.5, sizeY: 7, sizeZ: 0.4, color: '#06b6d4', surface: 'neon', anchored: true, transparency: 0.45 }
    ]
  },
  {
    id: 'tb_2015_neon_brick',
    catalogNumber: 9530,
    name: '2015 Glowing Neon Pad',
    creator: 'Asimo3089',
    year: 2015,
    category: 'parts',
    previewColor: '#00ff66',
    description: 'Bright 4x4 emissive neon brick',
    parts: [{ name: 'NeonBrick', x: 0, y: 0.5, z: 0, sizeX: 4, sizeY: 1, sizeZ: 4, color: '#00ff66', surface: 'neon', anchored: true }]
  }
];

function getYearsForEraFilter(era: ToolboxEraFilter): RobloxYear[] {
  switch (era) {
    case '2004': return [2004];
    case '2005-2006': return [2005, 2006];
    case '2007-2008': return [2007, 2008];
    case '2009-2010': return [2009, 2010];
    case '2011-2013': return [2011, 2012, 2013];
    case '2014-2015': return [2014, 2015];
    default: return [2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015];
  }
}

export const TOTAL_2007_2015_SCRIPTS = 20000;

const SCRIPT_YEARS_2007_2015: RobloxYear[] = [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015];

const SCRIPT_CREATORS = [
  'builderman',
  'Telamon',
  'Shedletsky',
  'Clockwork',
  'Sorcus',
  'ReeseMcBlox',
  'ScriptMaster09',
  'LuaWizard',
  'BrickCoder',
  'ObbyCreator12',
  'ClassicDev2010',
  'NitroLua',
  'BloxEngineer',
  'TixScripter',
  'GuestCoder'
];

interface ScriptTemplate {
  baseName: string;
  tag: string;
  color: string;
  desc: string;
  makeCode: (variant: number, year: RobloxYear, name: string) => string;
}

const SCRIPT_TEMPLATES: ScriptTemplate[] = [
  {
    baseName: 'Kill Brick Script',
    tag: 'obby',
    color: '#c4281c',
    desc: 'Kills any player who touches this part',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal part = script.Parent\nlocal damage = ${100 + (v % 3) * 50}\n\npart.Touched:connect(function(hit)\n\tlocal hum = hit.Parent:FindFirstChild("Humanoid")\n\tif hum then\n\t\thum.Health = hum.Health - damage\n\tend\nend)`
  },
  {
    baseName: 'Jump Pad Script',
    tag: 'obby',
    color: '#00cc66',
    desc: 'Launches players high into the air',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal pad = script.Parent\nlocal power = ${65 + (v % 10) * 10}\n\npad.Touched:connect(function(hit)\n\tlocal torso = hit.Parent:FindFirstChild("Torso")\n\tif torso then\n\t\ttorso.Velocity = Vector3.new(0, power, 0)\n\tend\nend)`
  },
  {
    baseName: 'Speed Boost Pad',
    tag: 'obby',
    color: '#0d69ab',
    desc: 'Temporarily boosts player WalkSpeed',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal speed = ${24 + (v % 8) * 6}\nlocal duration = ${3 + (v % 5)}\n\nscript.Parent.Touched:connect(function(hit)\n\tlocal hum = hit.Parent:FindFirstChild("Humanoid")\n\tif hum and hum.WalkSpeed == 16 then\n\t\thum.WalkSpeed = speed\n\t\twait(duration)\n\t\thum.WalkSpeed = 16\n\tend\nend)`
  },
  {
    baseName: 'Auto Door Script',
    tag: 'build',
    color: '#a3a2a5',
    desc: 'Opens and fades door when clicked or touched',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal door = script.Parent\nlocal open = false\nlocal delay = ${2 + (v % 4)}\n\ndoor.Touched:connect(function(hit)\n\tif open or not hit.Parent:FindFirstChild("Humanoid") then return end\n\topen = true\n\tdoor.Transparency = 0.75\n\tdoor.CanCollide = false\n\twait(delay)\n\tdoor.Transparency = 0\n\tdoor.CanCollide = true\n\topen = false\nend)`
  },
  {
    baseName: 'Teleporter Pad Script',
    tag: 'obby',
    color: '#9b59b6',
    desc: 'Teleports players to target coordinates',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal tx, ty, tz = ${(v * 7) % 120 - 60}, ${5 + (v % 40)}, ${(v * 11) % 120 - 60}\n\nscript.Parent.Touched:connect(function(hit)\n\tlocal torso = hit.Parent:FindFirstChild("Torso")\n\tif torso then\n\t\ttorso.CFrame = CFrame.new(tx, ty, tz)\n\tend\nend)`
  },
  {
    baseName: 'Leaderboard Stats',
    tag: 'game',
    color: '#f5cd2f',
    desc: 'Adds classic KOs, Wipes & Tix leaderstats',
    makeCode: (v, y, name) => `-- ${name} (${y})\ngame.Players.PlayerAdded:connect(function(player)\n\tlocal stats = Instance.new("IntValue", player)\n\tstats.Name = "leaderstats"\n\n\tlocal cash = Instance.new("IntValue", stats)\n\tcash.Name = "${v % 2 === 0 ? 'Tix' : 'Cash'}"\n\tcash.Value = ${(v % 10) * 100}\n\n\tlocal wins = Instance.new("IntValue", stats)\n\twins.Name = "Wins"\n\twins.Value = 0\nend)`
  },
  {
    baseName: 'Rainbow Disco Brick',
    tag: 'fx',
    color: '#ff66cc',
    desc: 'Cycles brick colors smoothly in a loop',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal part = script.Parent\nlocal speed = ${(0.1 + (v % 6) * 0.08).toFixed(2)}\n\nwhile true do\n\tpart.BrickColor = BrickColor.Random()\n\twait(speed)\nend`
  },
  {
    baseName: 'Day/Night Cycle',
    tag: 'lighting',
    color: '#3498db',
    desc: 'Animates Lighting ClockTime smoothly',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal lighting = game:GetService("Lighting")\nlocal step = ${2 + (v % 5)}\n\nwhile true do\n\tlighting:SetMinutesAfterMidnight(lighting:GetMinutesAfterMidnight() + step)\n\twait(0.2)\nend`
  },
  {
    baseName: 'Spinning Part Script',
    tag: 'motion',
    color: '#e67e22',
    desc: 'Continuously rotates this part',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal part = script.Parent\nlocal rate = ${(0.04 + (v % 9) * 0.02).toFixed(2)}\n\nwhile true do\n\tpart.CFrame = part.CFrame * CFrame.Angles(0, rate, 0)\n\twait(0.03)\nend`
  },
  {
    baseName: 'Coin Collector Script',
    tag: 'game',
    color: '#f1c40f',
    desc: 'Awards coins on touch and respawns',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal coin = script.Parent\nlocal value = ${5 + (v % 10) * 5}\nlocal active = true\n\ncoin.Touched:connect(function(hit)\n\tif not active then return end\n\tlocal plr = game.Players:GetPlayerFromCharacter(hit.Parent)\n\tif plr and plr:FindFirstChild("leaderstats") then\n\t\tactive = false\n\t\tcoin.Transparency = 1\n\t\twait(8)\n\t\tcoin.Transparency = 0\n\t\tactive = true\n\tend\nend)`
  },
  {
    baseName: 'Heal Pad Script',
    tag: 'game',
    color: '#2ecc71',
    desc: 'Restores player health when stepped on',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal healAmt = ${10 + (v % 5) * 20}\n\nscript.Parent.Touched:connect(function(hit)\n\tlocal hum = hit.Parent:FindFirstChild("Humanoid")\n\tif hum and hum.Health < hum.MaxHealth then\n\t\thum.Health = math.min(hum.MaxHealth, hum.Health + healAmt)\n\tend\nend)`
  },
  {
    baseName: 'Classic Admin Commands',
    tag: 'admin',
    color: '#8e44ad',
    desc: 'Chat commands (:kill, :ff, :speed, :btools)',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal admins = { "builderman", "abdulaziz" }\nlocal prefix = "${v % 2 === 0 ? ':' : ';/'}"\n\ngame.Players.PlayerAdded:connect(function(p)\n\tp.Chatted:connect(function(msg)\n\t\tif msg:lower() == prefix .. "ff" then\n\t\t\tInstance.new("ForceField", p.Character)\n\t\telseif msg:lower() == prefix .. "heal" then\n\t\t\tp.Character.Humanoid.Health = p.Character.Humanoid.MaxHealth\n\t\tend\n\tend)\nend)`
  },
  {
    baseName: 'Obby Checkpoint Script',
    tag: 'obby',
    color: '#1abc9c',
    desc: 'Saves player stage progress on touch',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal stageNum = ${(v % 50) + 1}\n\nscript.Parent.Touched:connect(function(hit)\n\tlocal plr = game.Players:GetPlayerFromCharacter(hit.Parent)\n\tif plr and plr:FindFirstChild("leaderstats") then\n\t\tlocal s = plr.leaderstats:FindFirstChild("Stage")\n\t\tif s and s.Value == stageNum - 1 then\n\t\t\ts.Value = stageNum\n\t\tend\n\tend\nend)`
  },
  {
    baseName: 'Bomb Explosion Script',
    tag: 'combat',
    color: '#e74c3c',
    desc: 'Triggers a classic blast on touch',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal radius = ${8 + (v % 12)}\nlocal fuse = ${1 + (v % 3)}\n\nscript.Parent.Touched:connect(function()\n\twait(fuse)\n\tlocal exp = Instance.new("Explosion", workspace)\n\texp.Position = script.Parent.Position\n\texp.BlastRadius = radius\nend)`
  },
  {
    baseName: 'Click Color Changer',
    tag: 'fx',
    color: '#34495e',
    desc: 'Changes brick color when clicked',
    makeCode: (_v, y, name) => `-- ${name} (${y})\nlocal cd = Instance.new("ClickDetector", script.Parent)\n\ncd.MouseClick:connect(function()\n\tscript.Parent.BrickColor = BrickColor.Random()\nend)`
  },
  {
    baseName: 'Fire & Smoke FX',
    tag: 'fx',
    color: '#d35400',
    desc: 'Adds classic Fire and Smoke emitters',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal fire = Instance.new("Fire", script.Parent)\nfire.Size = ${5 + (v % 12)}\nfire.Heat = ${6 + (v % 10)}\n\nlocal smoke = Instance.new("Smoke", script.Parent)\nsmoke.Opacity = 0.4`
  },
  {
    baseName: 'Team Changer Pad',
    tag: 'game',
    color: '#2980b9',
    desc: 'Switches player team color on touch',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal teamName = "${['Red', 'Blue', 'Green', 'Gold'][v % 4]}"\n\nscript.Parent.Touched:connect(function(hit)\n\tlocal plr = game.Players:GetPlayerFromCharacter(hit.Parent)\n\tif plr and game.Teams:FindFirstChild(teamName) then\n\t\tplr.TeamColor = game.Teams[teamName].TeamColor\n\tend\nend)`
  },
  {
    baseName: 'Elevator Lift Script',
    tag: 'motion',
    color: '#7f8c8d',
    desc: 'Moves a platform smoothly up and down',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal part = script.Parent\nlocal height = ${8 + (v % 20)}\n\nwhile true do\n\tfor i = 1, height do\n\t\tpart.CFrame = part.CFrame + Vector3.new(0, 0.5, 0)\n\t\twait(0.05)\n\tend\n\twait(1.5)\n\tfor i = 1, height do\n\t\tpart.CFrame = part.CFrame - Vector3.new(0, 0.5, 0)\n\t\twait(0.05)\n\tend\n\twait(1.5)\nend`
  },
  {
    baseName: 'ForceField Shield Pad',
    tag: 'combat',
    color: '#00bcd4',
    desc: 'Gives players a temporary ForceField',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal secs = ${5 + (v % 8) * 2}\n\nscript.Parent.Touched:connect(function(hit)\n\tif hit.Parent:FindFirstChild("Humanoid") and not hit.Parent:FindFirstChild("ForceField") then\n\t\tlocal ff = Instance.new("ForceField", hit.Parent)\n\t\twait(secs)\n\t\tff:Destroy()\n\tend\nend)`
  },
  {
    baseName: 'Anti-Lag Cleaner',
    tag: 'util',
    color: '#607d8b',
    desc: 'Removes leftover debris & stray explosions',
    makeCode: (v, y, name) => `-- ${name} (${y})\nlocal interval = ${30 + (v % 4) * 15}\n\nwhile true do\n\twait(interval)\n\tfor _, obj in pairs(workspace:GetChildren()) do\n\t\tif obj:IsA("Explosion") or obj:IsA("Sparkles") then\n\t\t\tobj:Destroy()\n\t\tend\n\tend\nend`
  }
];

const SCRIPT_VARIANT_PREFIXES = [
  'Classic',
  'Pro',
  'Ultra',
  'Simple',
  'Easy',
  'Advanced',
  'Fast',
  'Smooth',
  'Working',
  'Fixed',
  'Custom',
  'Super',
  'Mega',
  'Retro',
  'No-Lag',
  'Auto',
  'VIP',
  'Epic',
  'Clean',
  'Mini'
];

function getScriptMeta(index: number) {
  const tplIdx = index % SCRIPT_TEMPLATES.length;
  const tpl = SCRIPT_TEMPLATES[tplIdx];
  const year = SCRIPT_YEARS_2007_2015[Math.floor(index / SCRIPT_TEMPLATES.length) % SCRIPT_YEARS_2007_2015.length];
  const prefix = SCRIPT_VARIANT_PREFIXES[(index * 7 + tplIdx) % SCRIPT_VARIANT_PREFIXES.length];
  const creator = SCRIPT_CREATORS[(index * 13 + tplIdx * 3) % SCRIPT_CREATORS.length];
  const version = (index % 9) + 1;
  const serial = index + 1;
  const name = `${prefix} ${tpl.baseName} v${version} #${serial}`;
  return { tpl, year, creator, name, serial };
}

function buildScriptAssetByIndex(index: number): ToolboxAssetItem {
  const { tpl, year, creator, name, serial } = getScriptMeta(index);
  return {
    id: `script_20k_${serial}`,
    catalogNumber: 500000 + serial,
    name,
    creator,
    year,
    category: 'scripts',
    previewColor: tpl.color,
    description: `${tpl.desc} (${year} Lua Script #${serial})`,
    parts: [
      {
        name: `${tpl.baseName.replace(/\s+/g, '')}Part`,
        x: 0,
        y: 1,
        z: 0,
        sizeX: 2,
        sizeY: 2,
        sizeZ: 2,
        color: tpl.color,
        surface: 'smooth',
        anchored: true
      }
    ],
    scriptCode: tpl.makeCode(index, year, name)
  };
}

function getMatchingScriptIndices(
  allowedYears: Set<RobloxYear>,
  q: string
): { count: number; slice: (start: number, end: number) => ToolboxAssetItem[] } {
  // Fast path when no search text is entered
  if (!q) {
    const allowedYearIndices: number[] = [];
    SCRIPT_YEARS_2007_2015.forEach((y, yi) => {
      if (allowedYears.has(y)) allowedYearIndices.push(yi);
    });
    if (allowedYearIndices.length === 0) {
      return { count: 0, slice: () => [] };
    }
    if (allowedYearIndices.length === SCRIPT_YEARS_2007_2015.length) {
      return {
        count: TOTAL_2007_2015_SCRIPTS,
        slice: (start, end) => {
          const out: ToolboxAssetItem[] = [];
          const hi = Math.min(TOTAL_2007_2015_SCRIPTS, end);
          for (let i = Math.max(0, start); i < hi; i++) out.push(buildScriptAssetByIndex(i));
          return out;
        }
      };
    }
    const indices: number[] = [];
    const tplCount = SCRIPT_TEMPLATES.length;
    const yrCount = SCRIPT_YEARS_2007_2015.length;
    for (let i = 0; i < TOTAL_2007_2015_SCRIPTS; i++) {
      const yi = Math.floor(i / tplCount) % yrCount;
      if (allowedYears.has(SCRIPT_YEARS_2007_2015[yi])) {
        indices.push(i);
      }
    }
    return {
      count: indices.length,
      slice: (start, end) => indices.slice(start, end).map(buildScriptAssetByIndex)
    };
  }

  // Search path: scan compact metadata only (20k checks takes < 3ms)
  const matches: number[] = [];
  for (let i = 0; i < TOTAL_2007_2015_SCRIPTS; i++) {
    const { tpl, year, creator, name } = getScriptMeta(i);
    if (!allowedYears.has(year)) continue;
    if (
      name.toLowerCase().includes(q) ||
      creator.toLowerCase().includes(q) ||
      tpl.desc.toLowerCase().includes(q) ||
      tpl.tag.includes(q) ||
      'lua script'.includes(q) ||
      String(year).includes(q)
    ) {
      matches.push(i);
    }
  }
  return {
    count: matches.length,
    slice: (start, end) => matches.slice(start, end).map(buildScriptAssetByIndex)
  };
}

export function queryToolboxAssets(
  eraFilter: ToolboxEraFilter,
  categoryFilter: ToolboxCategory,
  searchQuery: string,
  page: number,
  pageSize: number = 12,
  publishedModels: PublishedToolboxModel[] = []
): { items: ToolboxAssetItem[]; totalCount: number; totalPages: number } {
  const allowedYears = new Set(getYearsForEraFilter(eraFilter));
  const q = searchQuery.trim().toLowerCase();

  const matchingPublished: ToolboxAssetItem[] = publishedModels
    .filter(m => {
      if (!allowedYears.has(m.year)) return false;
      if (categoryFilter !== 'all' && categoryFilter !== 'published' && m.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.creator.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        String(m.year).includes(q)
      );
    })
    .map((m, idx) => ({
      id: m.id,
      catalogNumber: 9_000_000 + idx,
      name: m.name,
      creator: m.creator,
      year: m.year,
      category: m.category,
      previewColor: m.previewColor,
      thumbnailDataUrl: m.thumbnailDataUrl,
      description: m.description,
      parts: m.parts,
      isPublished: true
    }));

  if (categoryFilter === 'published') {
    const totalCount = matchingPublished.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const safePage = Math.min(page, totalPages - 1);
    const start = safePage * pageSize;
    return {
      items: matchingPublished.slice(start, start + pageSize),
      totalCount,
      totalPages
    };
  }

  if (categoryFilter === 'scripts') {
    const scriptResults = getMatchingScriptIndices(allowedYears, q);
    const totalCount = scriptResults.count;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const safePage = Math.max(0, Math.min(page, totalPages - 1));
    const start = safePage * pageSize;
    return {
      items: scriptResults.slice(start, start + pageSize),
      totalCount,
      totalPages
    };
  }

  const matchingCurated = CURATED_TOOLBOX_ASSETS.filter(item => {
    if (item.minYear !== undefined && item.maxYear !== undefined) {
      let inRange = false;
      for (const y of allowedYears) {
        if (y >= item.minYear && y <= item.maxYear) {
          inRange = true;
          break;
        }
      }
      if (!inRange) return false;
    } else if (!allowedYears.has(item.year)) {
      return false;
    }
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (!q) return true;
    const yearMatches =
      item.minYear !== undefined && item.maxYear !== undefined
        ? /^\d{4}$/.test(q) && Number(q) >= item.minYear && Number(q) <= item.maxYear
        : String(item.year).includes(q);
    return (
      item.name.toLowerCase().includes(q) ||
      item.creator.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      yearMatches
    );
  });

  const includeScripts = categoryFilter === 'all';
  const scriptResults = includeScripts ? getMatchingScriptIndices(allowedYears, q) : { count: 0, slice: () => [] };
  const pinnedItems = [...matchingPublished, ...matchingCurated];
  const totalCount = pinnedItems.length + scriptResults.count;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const start = safePage * pageSize;
  const end = start + pageSize;

  const items: ToolboxAssetItem[] = [];
  if (start < pinnedItems.length) {
    items.push(...pinnedItems.slice(start, Math.min(pinnedItems.length, end)));
  }
  const remaining = pageSize - items.length;
  if (remaining > 0 && includeScripts) {
    const scriptStart = Math.max(0, start - pinnedItems.length);
    items.push(...scriptResults.slice(scriptStart, scriptStart + remaining));
  }

  return {
    items,
    totalCount,
    totalPages
  };
}

export function getCuratedToolboxModelsForYear(year: RobloxYear): ToolboxAssetItem[] {
  return CURATED_TOOLBOX_ASSETS.filter(item => {
    if (item.category !== 'models') return false;
    if (item.minYear !== undefined && item.maxYear !== undefined) {
      return year >= item.minYear && year <= item.maxYear;
    }
    return item.year <= year;
  });
}

export function getToolboxSkyById(skyPresetId: string | null | undefined): ToolboxSkyPreset | undefined {
  if (!skyPresetId) return undefined;
  return CURATED_TOOLBOX_ASSETS.find(item => item.skyPreset?.id === skyPresetId)?.skyPreset;
}
