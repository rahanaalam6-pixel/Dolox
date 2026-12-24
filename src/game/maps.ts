import { BrickInstance } from '../types/roblox';

let idCounter = 1;
function nextId(): string {
  return `brick_${Date.now()}_${idCounter++}`;
}

/**
 * Generates map bricks for a specified map preset
 */
export function generateMapBricks(mapId: string): BrickInstance[] {
  const bricks: BrickInstance[] = [];

  if (mapId === 'happy_home') {
    // === 1. HAPPY HOME IN ROBLOXIA (2006/2007) ===
    // Spawn pad (grey 4x4 plate)
    bricks.push({
      id: nextId(),
      x: 0, y: 0.5, z: 16,
      sizeX: 4, sizeY: 1, sizeZ: 4,
      color: '#a19f9d', surface: 'studs', anchored: true
    });

    // Floor base of house (Medium stone grey, 16x20)
    bricks.push({
      id: nextId(),
      x: 0, y: 0.5, z: 0,
      sizeX: 16, sizeY: 1, sizeZ: 14,
      color: '#635f61', surface: 'studs', anchored: true
    });

    // House Walls (Classic Bright Yellow #f5cd2f)
    // Back wall
    bricks.push({
      id: nextId(),
      x: 0, y: 4, z: -6.5,
      sizeX: 16, sizeY: 6, sizeZ: 1,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });
    // Left wall
    bricks.push({
      id: nextId(),
      x: -7.5, y: 4, z: 0,
      sizeX: 1, sizeY: 6, sizeZ: 14,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });
    // Right wall
    bricks.push({
      id: nextId(),
      x: 7.5, y: 4, z: 0,
      sizeX: 1, sizeY: 6, sizeZ: 14,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });
    // Front wall left
    bricks.push({
      id: nextId(),
      x: -5, y: 4, z: 6.5,
      sizeX: 6, sizeY: 6, sizeZ: 1,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });
    // Front wall right
    bricks.push({
      id: nextId(),
      x: 5, y: 4, z: 6.5,
      sizeX: 6, sizeY: 6, sizeZ: 1,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });
    // Door lintel
    bricks.push({
      id: nextId(),
      x: 0, y: 6, z: 6.5,
      sizeX: 4, sizeY: 2, sizeZ: 1,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });

    // Red Gabled Roof (Bright Red #c4281c)
    bricks.push({
      id: nextId(),
      x: 0, y: 7.5, z: 0,
      sizeX: 18, sizeY: 1, sizeZ: 16,
      color: '#c4281c', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 8.5, z: 0,
      sizeX: 14, sizeY: 1, sizeZ: 14,
      color: '#c4281c', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 9.5, z: 0,
      sizeX: 10, sizeY: 1, sizeZ: 12,
      color: '#c4281c', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 10.5, z: 0,
      sizeX: 6, sizeY: 1, sizeZ: 10,
      color: '#c4281c', surface: 'studs', anchored: true
    });

    // Chimney (Red/Brown)
    bricks.push({
      id: nextId(),
      x: 5, y: 10, z: -3,
      sizeX: 2, sizeY: 5, sizeZ: 2,
      color: '#957977', surface: 'studs', anchored: true
    });

    // Furniture inside
    // Table
    bricks.push({
      id: nextId(),
      x: -2, y: 2, z: -1,
      sizeX: 4, sizeY: 2, sizeZ: 3,
      color: '#da8540', surface: 'smooth', anchored: true
    });
    // Chairs
    bricks.push({
      id: nextId(),
      x: -2, y: 1.5, z: -3.5,
      sizeX: 2, sizeY: 1.5, sizeZ: 1.5,
      color: '#0d69ac', surface: 'smooth', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: -2, y: 1.5, z: 1.5,
      sizeX: 2, sizeY: 1.5, sizeZ: 1.5,
      color: '#0d69ac', surface: 'smooth', anchored: true
    });

    // Tree in yard (Trunk + Foliage cubes)
    // Trunk
    bricks.push({
      id: nextId(),
      x: -14, y: 4, z: 8,
      sizeX: 2, sizeY: 8, sizeZ: 2,
      color: '#7a5230', surface: 'wood', anchored: true
    });
    // Leaves layer 1
    bricks.push({
      id: nextId(),
      x: -14, y: 9, z: 8,
      sizeX: 8, sizeY: 3, sizeZ: 8,
      color: '#4b974b', surface: 'studs', anchored: true
    });
    // Leaves layer 2
    bricks.push({
      id: nextId(),
      x: -14, y: 12, z: 8,
      sizeX: 6, sizeY: 3, sizeZ: 6,
      color: '#4b974b', surface: 'studs', anchored: true
    });
    // Leaves layer 3
    bricks.push({
      id: nextId(),
      x: -14, y: 14.5, z: 8,
      sizeX: 4, sizeY: 2, sizeZ: 4,
      color: '#4b974b', surface: 'studs', anchored: true
    });

    // White picket fencing
    for (let x = -18; x <= 18; x += 4) {
      if (Math.abs(x) < 4) continue; // Opening for walkway
      bricks.push({
        id: nextId(),
        x: x, y: 1, z: 14,
        sizeX: 3.5, sizeY: 2, sizeZ: 0.8,
        color: '#f2f3f2', surface: 'smooth', anchored: true
      });
    }

  } else if (mapId === 'crossroads') {
    // === 2. CROSSROADS BRICKBATTLE (2007) ===
    // Central Fortress Tower
    // Base platform
    bricks.push({
      id: nextId(),
      x: 0, y: 1, z: 0,
      sizeX: 24, sizeY: 2, sizeZ: 24,
      color: '#635f61', surface: 'studs', anchored: true
    });
    // Mid tier
    bricks.push({
      id: nextId(),
      x: 0, y: 5, z: 0,
      sizeX: 16, sizeY: 6, sizeZ: 16,
      color: '#a19f9d', surface: 'studs', anchored: true
    });
    // Upper battlements
    bricks.push({
      id: nextId(),
      x: 0, y: 10, z: 0,
      sizeX: 18, sizeY: 2, sizeZ: 18,
      color: '#635f61', surface: 'studs', anchored: true
    });
    // Watchtower pinnacle
    bricks.push({
      id: nextId(),
      x: 0, y: 14, z: 0,
      sizeX: 8, sizeY: 6, sizeZ: 8,
      color: '#c4281c', surface: 'studs', anchored: true
    });

    // Floating Bridges & Stepping blocks
    const bridgeDirections = [
      { dx: 18, dz: 0 },
      { dx: -18, dz: 0 },
      { dx: 0, dz: 18 },
      { dx: 0, dz: -18 }
    ];
    bridgeDirections.forEach((dir, i) => {
      // Outpost pillar
      const colors = ['#0d69ac', '#c4281c', '#4b974b', '#f5cd2f'];
      bricks.push({
        id: nextId(),
        x: dir.dx, y: 4, z: dir.dz,
        sizeX: 8, sizeY: 8, sizeZ: 8,
        color: colors[i], surface: 'studs', anchored: true
      });
      // Walkway
      bricks.push({
        id: nextId(),
        x: dir.dx * 0.5, y: 8, z: dir.dz * 0.5,
        sizeX: Math.abs(dir.dx) > 0 ? 8 : 4,
        sizeY: 1,
        sizeZ: Math.abs(dir.dz) > 0 ? 8 : 4,
        color: '#a19f9d', surface: 'studs', anchored: true
      });
    });

    // Lava moat / Hazard area
    bricks.push({
      id: nextId(),
      x: 0, y: 0.1, z: 0,
      sizeX: 36, sizeY: 0.2, sizeZ: 36,
      color: '#ff3300', surface: 'neon', anchored: true, isLava: true
    });

  } else if (mapId === 'chaos_canyon') {
    // === 3. CHAOS CANYON (2008) ===
    // Sandstone Canyon Cliffs
    // Left mountain range
    bricks.push({
      id: nextId(),
      x: -16, y: 6, z: 0,
      sizeX: 12, sizeY: 12, sizeZ: 36,
      color: '#b87d4b', surface: 'slate', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: -14, y: 14, z: 0,
      sizeX: 8, sizeY: 8, sizeZ: 28,
      color: '#d7c599', surface: 'studs', anchored: true
    });
    // Right mountain range
    bricks.push({
      id: nextId(),
      x: 16, y: 6, z: 0,
      sizeX: 12, sizeY: 12, sizeZ: 36,
      color: '#b87d4b', surface: 'slate', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 14, y: 14, z: 0,
      sizeX: 8, sizeY: 8, sizeZ: 28,
      color: '#d7c599', surface: 'studs', anchored: true
    });

    // Ancient Canyon Stone Arch / Bridge connecting mountains
    bricks.push({
      id: nextId(),
      x: 0, y: 12, z: 0,
      sizeX: 20, sizeY: 2, sizeZ: 6,
      color: '#635f61', surface: 'studs', anchored: true
    });

    // Guard Towers
    bricks.push({
      id: nextId(),
      x: -8, y: 7, z: -12,
      sizeX: 4, sizeY: 14, sizeZ: 4,
      color: '#a19f9d', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 8, y: 7, z: 12,
      sizeX: 4, sizeY: 14, sizeZ: 4,
      color: '#a19f9d', surface: 'studs', anchored: true
    });

  } else if (mapId === 'dynablocks_grid') {
    // === 4. DYNABLOCKS 2004 LAB ===
    // Tech grid floor with inclined physics ramp and destructible test tower
    // Ramp
    for (let step = 0; step < 8; step++) {
      bricks.push({
        id: nextId(),
        x: -12 + step * 2, y: step * 0.75 + 0.5, z: -10,
        sizeX: 2, sizeY: step * 0.75 + 1, sizeZ: 6,
        color: '#687487', surface: 'studs', anchored: true
      });
    }

    // High platform
    bricks.push({
      id: nextId(),
      x: 5, y: 6.5, z: -10,
      sizeX: 6, sizeY: 1, sizeZ: 6,
      color: '#00cc88', surface: 'studs', anchored: true
    });

    // Stack of unanchored physical blocks ready to be blasted or knocked down!
    for (let ty = 0; ty < 5; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        bricks.push({
          id: nextId(),
          x: -2 + tx * 3, y: 1 + ty * 2, z: 0,
          sizeX: 2.5, sizeY: 1.8, sizeZ: 2.5,
          color: ty % 2 === 0 ? '#c4281c' : '#f5cd2f',
          surface: 'studs',
          anchored: false // PHYSICS ACTIVE!
        });
      }
    }

  } else if (mapId === 'doomspire') {
    // === 5. DOOMSPIRE BRICKBATTLE (2009-2015) ===
    // Four distinct colored towers: Red, Blue, Green, Yellow
    const towers = [
      { x: -16, z: -16, color: '#c4281c', name: 'Red Tower' },
      { x: 16, z: -16, color: '#0d69ac', name: 'Blue Tower' },
      { x: 16, z: 16, color: '#4b974b', name: 'Green Tower' },
      { x: -16, z: 16, color: '#f5cd2f', name: 'Yellow Tower' }
    ];

    towers.forEach(t => {
      // 4-level spire
      for (let lvl = 0; lvl < 5; lvl++) {
        const sz = 12 - lvl * 1.5;
        bricks.push({
          id: nextId(),
          x: t.x, y: 2 + lvl * 5, z: t.z,
          sizeX: sz, sizeY: 4, sizeZ: sz,
          color: t.color, surface: 'studs',
          anchored: lvl < 2 // Upper levels are destructible physics!
        });
      }
    });

    // Central connector bridge cross
    bricks.push({
      id: nextId(),
      x: 0, y: 6, z: 0,
      sizeX: 8, sizeY: 1, sizeZ: 8,
      color: '#635f61', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 6, z: 0,
      sizeX: 32, sizeY: 1, sizeZ: 3,
      color: '#a19f9d', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 6, z: 0,
      sizeX: 3, sizeY: 1, sizeZ: 32,
      color: '#a19f9d', surface: 'studs', anchored: true
    });

  } else if (mapId === 'sfoth') {
    // === 6. SWORD FIGHTS ON THE HEIGHTS (2008) ===
    // Floating sky islands high above the baseplate!
    // Central Ring of Fire Arena (Y = 10)
    bricks.push({
      id: nextId(),
      x: 0, y: 9.5, z: 0,
      sizeX: 18, sizeY: 1.5, sizeZ: 18,
      color: '#635f61', surface: 'slate', anchored: true
    });
    // Outer Lava Ring Trim
    bricks.push({
      id: nextId(),
      x: 0, y: 10.35, z: 0,
      sizeX: 6, sizeY: 0.25, sizeZ: 6,
      color: '#ff3300', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
    });
    // Collectible Tix above Ring of Fire center
    bricks.push({
      id: nextId(),
      x: 0, y: 12, z: 0,
      sizeX: 1.5, sizeY: 1.5, sizeZ: 0.6,
      color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'collect'
    });

    // South Spawn Island (Y = 10, Z = 22)
    bricks.push({
      id: nextId(),
      x: 0, y: 9.5, z: 22,
      sizeX: 12, sizeY: 1.5, sizeZ: 10,
      color: '#4b974b', surface: 'studs', anchored: true
    });
    // Bridge to Center
    bricks.push({
      id: nextId(),
      x: 0, y: 9.5, z: 13,
      sizeX: 3.5, sizeY: 1, sizeZ: 8,
      color: '#a19f9d', surface: 'wood', anchored: true
    });

    // North Shrine Island with Heal Pad & Speed Pad (Z = -22)
    bricks.push({
      id: nextId(),
      x: 0, y: 9.5, z: -22,
      sizeX: 12, sizeY: 1.5, sizeZ: 10,
      color: '#d7c599', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 9.5, z: -13,
      sizeX: 3.5, sizeY: 1, sizeZ: 8,
      color: '#a19f9d', surface: 'wood', anchored: true
    });
    // Heal Pad on North Shrine
    bricks.push({
      id: nextId(),
      x: 0, y: 10.4, z: -23,
      sizeX: 4, sizeY: 0.4, sizeZ: 4,
      color: '#00e676', surface: 'neon', anchored: true, touchAction: 'heal'
    });

    // West Floating Ice Island & Bounce Pad (X = -20)
    bricks.push({
      id: nextId(),
      x: -20, y: 9.5, z: 0,
      sizeX: 10, sizeY: 1.5, sizeZ: 10,
      color: '#80bbdb', surface: 'smooth', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: -11.5, y: 9.5, z: 0,
      sizeX: 7, sizeY: 1, sizeZ: 3,
      color: '#a19f9d', surface: 'studs', anchored: true
    });
    // Bounce Pad on Ice Island to launch onto Sky Tower!
    bricks.push({
      id: nextId(),
      x: -20, y: 10.4, z: 0,
      sizeX: 4, sizeY: 0.4, sizeZ: 4,
      color: '#00d8ff', surface: 'neon', anchored: true, touchAction: 'jump'
    });

    // East High Sky Tower & Teleporter (X = 20, Y = 16)
    bricks.push({
      id: nextId(),
      x: 20, y: 15, z: 0,
      sizeX: 10, sizeY: 1.5, sizeZ: 10,
      color: '#6b327b', surface: 'studs', anchored: true
    });
    // Teleporter from South Spawn to High Sky Tower
    bricks.push({
      id: nextId(),
      x: 4, y: 10.4, z: 22,
      sizeX: 3, sizeY: 0.4, sizeZ: 3,
      color: '#b34dff', surface: 'neon', anchored: true,
      touchAction: 'teleport', teleportTarget: [20, 17.5, 0]
    });
    // Return Teleporter on High Sky Tower
    bricks.push({
      id: nextId(),
      x: 20, y: 15.9, z: 3,
      sizeX: 3, sizeY: 0.4, sizeZ: 3,
      color: '#b34dff', surface: 'neon', anchored: true,
      touchAction: 'teleport', teleportTarget: [0, 12, 22]
    });
    // Speed Pad on Sky Tower
    bricks.push({
      id: nextId(),
      x: 20, y: 15.9, z: -3,
      sizeX: 3, sizeY: 0.4, sizeZ: 3,
      color: '#ffaa00', surface: 'neon', anchored: true, touchAction: 'speed'
    });

    // Ground Floor Bounce Pads to return up if you drop to baseplate!
    bricks.push({
      id: nextId(),
      x: 0, y: 0.3, z: 16,
      sizeX: 6, sizeY: 0.5, sizeZ: 6,
      color: '#00d8ff', surface: 'neon', anchored: true, touchAction: 'jump'
    });

  } else if (mapId === 'mega_obby') {
    // === 7. CLASSIC MEGA OBBY & TOUCH PARK (2010) ===
    // Start Pad
    bricks.push({
      id: nextId(),
      x: 0, y: 0.5, z: 18,
      sizeX: 10, sizeY: 1, sizeZ: 10,
      color: '#a19f9d', surface: 'studs', anchored: true
    });

    // Speed Pad at start
    bricks.push({
      id: nextId(),
      x: -3, y: 1.15, z: 15,
      sizeX: 3, sizeY: 0.3, sizeZ: 3,
      color: '#ffaa00', surface: 'neon', anchored: true, touchAction: 'speed'
    });

    // Jump Pad next to start
    bricks.push({
      id: nextId(),
      x: 3, y: 1.15, z: 15,
      sizeX: 3, sizeY: 0.3, sizeZ: 3,
      color: '#00d8ff', surface: 'neon', anchored: true, touchAction: 'jump'
    });

    // Stage 1: Lava Jump Walkway
    bricks.push({
      id: nextId(),
      x: 0, y: 0.5, z: 6,
      sizeX: 8, sizeY: 1, sizeZ: 10,
      color: '#f5cd2f', surface: 'studs', anchored: true
    });
    // Lava hurdles across Stage 1
    bricks.push({
      id: nextId(),
      x: 0, y: 1.3, z: 8,
      sizeX: 8, sizeY: 0.6, sizeZ: 1.2,
      color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 1.3, z: 4,
      sizeX: 8, sizeY: 0.6, sizeZ: 1.2,
      color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
    });

    // Checkpoint 1
    bricks.push({
      id: nextId(),
      x: 0, y: 0.5, z: -3,
      sizeX: 8, sizeY: 1, sizeZ: 6,
      color: '#635f61', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 1.2, z: -3,
      sizeX: 4, sizeY: 0.4, sizeZ: 4,
      color: '#f2f3f2', surface: 'neon', anchored: true, touchAction: 'checkpoint', stageNumber: 1
    });

    // Stage 2: Rising Rainbow Platforms + Coins
    const colors = ['#c4281c', '#da8540', '#f5cd2f', '#4b974b', '#0d69ac', '#6b327b'];
    for (let i = 0; i < 6; i++) {
      const px = i % 2 === 0 ? -3 : 3;
      const py = 2 + i * 1.6;
      const pz = -10 - i * 5.5;
      bricks.push({
        id: nextId(),
        x: px, y: py, z: pz,
        sizeX: 4.5, sizeY: 1, sizeZ: 4.5,
        color: colors[i % colors.length], surface: 'studs', anchored: true
      });
      // Collectible Tix on every other jump
      if (i % 2 === 1) {
        bricks.push({
          id: nextId(),
          x: px, y: py + 1.5, z: pz,
          sizeX: 1.4, sizeY: 1.4, sizeZ: 0.5,
          color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'collect'
        });
      }
    }

    // Victory Platform with Checkpoint 2, Heal Pad, and Teleporter back to Start!
    bricks.push({
      id: nextId(),
      x: 0, y: 11.5, z: -45,
      sizeX: 14, sizeY: 1.5, sizeZ: 14,
      color: '#4b974b', surface: 'studs', anchored: true
    });
    bricks.push({
      id: nextId(),
      x: 0, y: 12.45, z: -42,
      sizeX: 4, sizeY: 0.4, sizeZ: 4,
      color: '#f2f3f2', surface: 'neon', anchored: true, touchAction: 'checkpoint', stageNumber: 2
    });
    bricks.push({
      id: nextId(),
      x: -4, y: 12.45, z: -47,
      sizeX: 3.5, sizeY: 0.4, sizeZ: 3.5,
      color: '#00e676', surface: 'neon', anchored: true, touchAction: 'heal'
    });
    bricks.push({
      id: nextId(),
      x: 4, y: 12.45, z: -47,
      sizeX: 3.5, sizeY: 0.4, sizeZ: 3.5,
      color: '#b34dff', surface: 'neon', anchored: true,
      touchAction: 'teleport', teleportTarget: [0, 3, 18]
    });

    // Unanchored Pushable Toy Blocks near start for physical touch pushing!
    for (let i = 0; i < 3; i++) {
      bricks.push({
        id: nextId(),
        x: -10, y: 1.5 + i * 2, z: 12,
        sizeX: 2.2, sizeY: 2.2, sizeZ: 2.2,
        color: colors[i], surface: 'studs', anchored: false
      });
    }

  } else if (mapId === 'obby_100') {
    // === 8. 100-STAGE MEGA OBBY (2004-2015) ===
    // 10x10 serpentine grid elevated above a lava hazard arena floor!
    const STEP = 32;
    const palette = ['#c4281c', '#da8540', '#f5cd2f', '#4b974b', '#0d69ac', '#6b327b', '#00a896', '#ff66cc'];

    const getStagePos = (stage: number) => {
      const idx = stage - 1;
      const row = Math.floor(idx / 10);
      const colInRow = idx % 10;
      const col = row % 2 === 0 ? colInRow : 9 - colInRow;
      return {
        x: (col - 4.5) * STEP,
        y: 6 + row * 1.0,
        z: (4.5 - row) * STEP
      };
    };

    // 4 Lava Hazard Floor Sheets under the entire 100-stage arena
    const floorQuadrants: [number, number][] = [
      [-86, -86],
      [86, -86],
      [-86, 86],
      [86, 86]
    ];
    floorQuadrants.forEach(([fx, fz], qIdx) => {
      bricks.push({
        id: nextId(),
        name: `ObbyLavaFloor_${qIdx + 1}`,
        x: fx, y: 0.25, z: fz,
        sizeX: 172, sizeY: 0.4, sizeZ: 172,
        color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
      });
    });

    // Checkpoint pads for Stages 1..100
    for (let s = 1; s <= 100; s++) {
      const pos = getStagePos(s);
      const isStart = s === 1;
      const isFinish = s === 100;
      const padSize = isFinish ? 12 : isStart ? 8 : 6;
      const padHeight = isFinish ? 1.5 : 1;

      bricks.push({
        id: nextId(),
        name: isFinish ? 'Stage_100_Victory' : `Stage_${s}_Checkpoint`,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        sizeX: padSize,
        sizeY: padHeight,
        sizeZ: padSize,
        color: isFinish ? '#eab308' : isStart ? '#00ff66' : palette[(s - 1) % palette.length],
        surface: isFinish || isStart ? 'neon' : 'studs',
        anchored: true,
        touchAction: 'checkpoint',
        stageNumber: s
      });
    }

    // Build themed obstacle segments between Stage s and Stage s + 1
    for (let s = 1; s < 100; s++) {
      const p1 = getStagePos(s);
      const p2 = getStagePos(s + 1);
      const dx = p2.x - p1.x;
      const dz = p2.z - p1.z;
      const dy = p2.y - p1.y;
      const ux = dx / STEP;
      const uz = dz / STEP;
      const px = -uz;
      const pz = ux;

      const oriented = (along: number, across: number) => ({
        sizeX: Math.abs(ux) > 0.5 ? along : across,
        sizeZ: Math.abs(uz) > 0.5 ? along : across
      });

      const at = (d: number, perp = 0, yOff = 0) => ({
        x: p1.x + ux * d + px * perp,
        y: p1.y + dy * (d / STEP) + yOff,
        z: p1.z + uz * d + pz * perp
      });

      const zone = Math.floor((s - 1) / 10); // 0..9
      const colorA = palette[s % palette.length];
      const colorB = palette[(s + 3) % palette.length];

      if (zone === 0) {
        // Zone 1 (Stages 1-10): Starter Bridge & Lava Hurdles
        const bridgePos = at(16);
        const bridgeSize = oriented(s === 1 ? 22 : 23, 5);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_Bridge`,
          x: bridgePos.x, y: bridgePos.y, z: bridgePos.z,
          sizeX: bridgeSize.sizeX, sizeY: 1, sizeZ: bridgeSize.sizeZ,
          color: colorA, surface: 'studs', anchored: true
        });
        [11.5, 20.5].forEach((hd) => {
          const hp = at(hd, 0, 0.85);
          const hs = oriented(1.0, 5.0);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_Hurdle`,
            x: hp.x, y: hp.y, z: hp.z,
            sizeX: hs.sizeX, sizeY: 0.7, sizeZ: hs.sizeZ,
            color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
          });
        });
      } else if (zone === 1) {
        // Zone 2 (Stages 11-20): Rainbow Stepping Stones
        [7.5, 13.2, 18.8, 24.5].forEach((d, idx) => {
          const sp = at(d, idx % 2 === 0 ? -1.8 : 1.8);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_Stone_${idx + 1}`,
            x: sp.x, y: sp.y, z: sp.z,
            sizeX: 4, sizeY: 1, sizeZ: 4,
            color: palette[(s + idx) % palette.length], surface: 'studs', anchored: true
          });
        });
      } else if (zone === 2) {
        // Zone 3 (Stages 21-30): Tightrope Balance Beams
        const b1 = at(9.8, -1.1);
        const s1 = oriented(10.5, 2.0);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_Beam1`,
          x: b1.x, y: b1.y, z: b1.z,
          sizeX: s1.sizeX, sizeY: 1, sizeZ: s1.sizeZ,
          color: colorA, surface: 'smooth', anchored: true
        });
        const b2 = at(22.2, 1.1);
        const s2 = oriented(10.5, 2.0);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_Beam2`,
          x: b2.x, y: b2.y, z: b2.z,
          sizeX: s2.sizeX, sizeY: 1, sizeZ: s2.sizeZ,
          color: colorB, surface: 'smooth', anchored: true
        });
        if (s % 2 === 0) {
          const hp = at(22.2, 1.1, 0.8);
          const hs = oriented(1.0, 2.2);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_BeamLava`,
            x: hp.x, y: hp.y, z: hp.z,
            sizeX: hs.sizeX, sizeY: 0.6, sizeZ: hs.sizeZ,
            color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
          });
        }
      } else if (zone === 3) {
        // Zone 4 (Stages 31-40): Speed-Coil Long Jumps
        const deckPos = at(7.0);
        const deckSize = oriented(5.5, 4.5);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_SpeedDeck`,
          x: deckPos.x, y: deckPos.y, z: deckPos.z,
          sizeX: deckSize.sizeX, sizeY: 1, sizeZ: deckSize.sizeZ,
          color: '#635f61', surface: 'studs', anchored: true
        });
        const padPos = at(7.5, 0, 0.68);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_SpeedPad`,
          x: padPos.x, y: padPos.y, z: padPos.z,
          sizeX: 3, sizeY: 0.35, sizeZ: 3,
          color: '#ffaa00', surface: 'neon', anchored: true, touchAction: 'speed'
        });
        const landPos = at(20.0);
        const landSize = oriented(13.5, 4.5);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_SpeedBridge`,
          x: landPos.x, y: landPos.y, z: landPos.z,
          sizeX: landSize.sizeX, sizeY: 1, sizeZ: landSize.sizeZ,
          color: colorA, surface: 'studs', anchored: true
        });
      } else if (zone === 4) {
        // Zone 5 (Stages 41-50): Sky Bounce Towers
        const lowPos = at(7.2);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_BounceBase`,
          x: lowPos.x, y: lowPos.y, z: lowPos.z,
          sizeX: 5, sizeY: 1, sizeZ: 5,
          color: '#635f61', surface: 'studs', anchored: true
        });
        const bPad = at(7.2, 0, 0.68);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_BouncePad`,
          x: bPad.x, y: bPad.y, z: bPad.z,
          sizeX: 3.2, sizeY: 0.35, sizeZ: 3.2,
          color: '#00d8ff', surface: 'neon', anchored: true, touchAction: 'jump'
        });
        const skyPos = at(16.5, 0, 3.4);
        const skySize = oriented(7, 5);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_SkyDeck`,
          x: skyPos.x, y: skyPos.y, z: skyPos.z,
          sizeX: skySize.sizeX, sizeY: 1, sizeZ: skySize.sizeZ,
          color: colorA, surface: 'studs', anchored: true
        });
        const dropPos = at(24.5, 0, 1.5);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_DropStep`,
          x: dropPos.x, y: dropPos.y, z: dropPos.z,
          sizeX: 4.5, sizeY: 1, sizeZ: 4.5,
          color: colorB, surface: 'studs', anchored: true
        });
      } else if (zone === 5) {
        // Zone 6 (Stages 51-60): Checkerboard Safe/Lava Maze
        [8.5, 16.0, 23.5].forEach((d, idx) => {
          const safeSide = (s + idx) % 2 === 0 ? -2.3 : 2.3;
          const lavaSide = -safeSide;
          const sp = at(d, safeSide);
          const lp = at(d, lavaSide);
          const ts = oriented(4.0, 3.8);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_SafeTile_${idx + 1}`,
            x: sp.x, y: sp.y, z: sp.z,
            sizeX: ts.sizeX, sizeY: 1, sizeZ: ts.sizeZ,
            color: colorA, surface: 'studs', anchored: true
          });
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_TrapTile_${idx + 1}`,
            x: lp.x, y: lp.y, z: lp.z,
            sizeX: ts.sizeX, sizeY: 1, sizeZ: ts.sizeZ,
            color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
          });
        });
      } else if (zone === 6) {
        // Zone 7 (Stages 61-70): Canyon Pillar Hops
        [7.5, 13.2, 18.8, 24.5].forEach((d, idx) => {
          const pp = at(d, idx % 2 === 0 ? 1.8 : -1.8, -3.5);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_Pillar_${idx + 1}`,
            x: pp.x, y: pp.y, z: pp.z,
            sizeX: 3.6, sizeY: 8, sizeZ: 3.6,
            color: palette[(s + idx) % palette.length], surface: 'slate', anchored: true
          });
          if (idx === 1 && s % 2 === 0) {
            const tp = at(d, idx % 2 === 0 ? 1.8 : -1.8, 1.8);
            bricks.push({
              id: nextId(),
              name: `Stage_${s}_Tix`,
              x: tp.x, y: tp.y, z: tp.z,
              sizeX: 1.4, sizeY: 1.4, sizeZ: 0.5,
              color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'collect'
            });
          }
        });
      } else if (zone === 7) {
        // Zone 8 (Stages 71-80): Twin Laser Rails & Warp
        [-2.3, 2.3].forEach((side, rIdx) => {
          const rp = at(16, side);
          const rs = oriented(22.5, 2.2);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_Rail_${rIdx + 1}`,
            x: rp.x, y: rp.y, z: rp.z,
            sizeX: rs.sizeX, sizeY: 1, sizeZ: rs.sizeZ,
            color: '#a19f9d', surface: 'studs', anchored: true
          });
          const ld = rIdx === 0 ? 11.5 : 20.5;
          const lp = at(ld, side, 0.8);
          const ls = oriented(1.0, 2.4);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_Laser_${rIdx + 1}`,
            x: lp.x, y: lp.y, z: lp.z,
            sizeX: ls.sizeX, sizeY: 0.65, sizeZ: ls.sizeZ,
            color: '#ff2200', surface: 'neon', anchored: true, isLava: true, touchAction: 'kill'
          });
        });
      } else if (zone === 8) {
        // Zone 9 (Stages 81-90): Obsidian & Neon Gauntlet
        const d1 = at(7.8);
        const s1 = oriented(6.2, 4.2);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_NeonDeck`,
          x: d1.x, y: d1.y, z: d1.z,
          sizeX: s1.sizeX, sizeY: 1, sizeZ: s1.sizeZ,
          color: '#1b2a34', surface: 'slate', anchored: true
        });
        const sp = at(7.8, 0, 0.68);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_NeonSpeed`,
          x: sp.x, y: sp.y, z: sp.z,
          sizeX: 2.8, sizeY: 0.35, sizeZ: 2.8,
          color: '#ffaa00', surface: 'neon', anchored: true, touchAction: 'speed'
        });
        const mid = at(16.5);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_NeonIsland`,
          x: mid.x, y: mid.y, z: mid.z,
          sizeX: 4.4, sizeY: 1, sizeZ: 4.4,
          color: s % 2 === 0 ? '#06b6d4' : '#ff66cc', surface: 'neon', anchored: true
        });
        const endBeam = at(24.5);
        const endSize = oriented(6.2, 2.6);
        bricks.push({
          id: nextId(),
          name: `Stage_${s}_NeonEnd`,
          x: endBeam.x, y: endBeam.y, z: endBeam.z,
          sizeX: endSize.sizeX, sizeY: 1, sizeZ: endSize.sizeZ,
          color: '#1b2a34', surface: 'slate', anchored: true
        });
      } else {
        // Zone 10 (Stages 91-100): Golden Summit Climb
        const steps = s === 99 ? [8.5, 14.5, 20.5] : [7.5, 13.2, 18.8, 24.5];
        steps.forEach((d, idx) => {
          const sp = at(d, idx % 2 === 0 ? -1.4 : 1.4, idx * 0.25);
          bricks.push({
            id: nextId(),
            name: `Stage_${s}_Summit_${idx + 1}`,
            x: sp.x, y: sp.y, z: sp.z,
            sizeX: 4.5, sizeY: 1, sizeZ: 4.5,
            color: idx % 2 === 0 ? '#eab308' : '#6b327b',
            surface: idx % 2 === 0 ? 'neon' : 'studs',
            anchored: true
          });
        });
      }
    }

    // Stage 100 Golden Winner's Shrine Details (at -144, 15, -144)
    const winPos = getStagePos(100);
    // Heal Pad
    bricks.push({
      id: nextId(),
      name: 'Victory_HealPad',
      x: winPos.x - 4, y: winPos.y + 0.95, z: winPos.z + 4,
      sizeX: 3.2, sizeY: 0.4, sizeZ: 3.2,
      color: '#00e676', surface: 'neon', anchored: true, touchAction: 'heal'
    });
    // Teleporter back to Stage 1
    bricks.push({
      id: nextId(),
      name: 'Victory_ReturnTeleport',
      x: winPos.x + 4, y: winPos.y + 0.95, z: winPos.z + 4,
      sizeX: 3.2, sizeY: 0.4, sizeZ: 3.2,
      color: '#b34dff', surface: 'neon', anchored: true,
      touchAction: 'teleport', teleportTarget: [-144, 8, 144]
    });
    // Trophy Pillars & Arch
    bricks.push({
      id: nextId(),
      name: 'Victory_ArchLeft',
      x: winPos.x - 4.5, y: winPos.y + 4.5, z: winPos.z - 4,
      sizeX: 1.5, sizeY: 7.5, sizeZ: 1.5,
      color: '#f5cd2f', surface: 'neon', anchored: true
    });
    bricks.push({
      id: nextId(),
      name: 'Victory_ArchRight',
      x: winPos.x + 4.5, y: winPos.y + 4.5, z: winPos.z - 4,
      sizeX: 1.5, sizeY: 7.5, sizeZ: 1.5,
      color: '#f5cd2f', surface: 'neon', anchored: true
    });
    bricks.push({
      id: nextId(),
      name: 'Victory_ArchTop',
      x: winPos.x, y: winPos.y + 8.5, z: winPos.z - 4,
      sizeX: 10.5, sizeY: 1.5, sizeZ: 2,
      color: '#6b327b', surface: 'studs', anchored: true
    });
    // Trophy Tix reward
    bricks.push({
      id: nextId(),
      name: 'Victory_TrophyTix',
      x: winPos.x, y: winPos.y + 2.4, z: winPos.z - 2,
      sizeX: 2.2, sizeY: 2.2, sizeZ: 0.7,
      color: '#f5cd2f', surface: 'neon', anchored: true, touchAction: 'collect'
    });

  } else {
    // === 9. CLASSIC BASEPLATE (2005) ===
    // Minimal pristine building canvas with starter building blocks
    const starterPalette = ['#c4281c', '#0d69ac', '#f5cd2f', '#4b974b'];
    starterPalette.forEach((c, idx) => {
      bricks.push({
        id: nextId(),
        x: -6 + idx * 4, y: 1, z: -6,
        sizeX: 3, sizeY: 2, sizeZ: 3,
        color: c, surface: 'studs', anchored: true
      });
    });
  }

  return bricks;
}

export function generateStarterTemplateBricks(template: 'blank' | 'obby' | 'arena'): BrickInstance[] {
  const bricks: BrickInstance[] = [
    {
      id: nextId(),
      name: 'SpawnLocation',
      x: 0,
      y: 0.5,
      z: 18,
      sizeX: 6,
      sizeY: 1,
      sizeZ: 6,
      color: '#a19f9d',
      surface: 'universal',
      anchored: true
    }
  ];

  if (template === 'obby') {
    bricks.push(
      {
        id: nextId(),
        name: 'StartPlatform',
        x: 0,
        y: 0.5,
        z: 10,
        sizeX: 8,
        sizeY: 1,
        sizeZ: 6,
        color: '#f5cd2f',
        surface: 'studs',
        anchored: true
      },
      {
        id: nextId(),
        name: 'LavaHurdle_1',
        x: 0,
        y: 1.35,
        z: 10,
        sizeX: 8,
        sizeY: 0.7,
        sizeZ: 1.2,
        color: '#ff2200',
        surface: 'neon',
        anchored: true,
        isLava: true,
        touchAction: 'kill'
      },
      {
        id: nextId(),
        name: 'BouncePad_1',
        x: 0,
        y: 0.7,
        z: 2,
        sizeX: 4,
        sizeY: 0.4,
        sizeZ: 4,
        color: '#00d8ff',
        surface: 'neon',
        anchored: true,
        touchAction: 'jump'
      },
      {
        id: nextId(),
        name: 'SkyPlatform',
        x: 0,
        y: 5.5,
        z: -6,
        sizeX: 8,
        sizeY: 1,
        sizeZ: 8,
        color: '#4b974b',
        surface: 'studs',
        anchored: true
      },
      {
        id: nextId(),
        name: 'Stage_1_Checkpoint',
        x: 0,
        y: 6.2,
        z: -6,
        sizeX: 4,
        sizeY: 0.4,
        sizeZ: 4,
        color: '#f2f3f2',
        surface: 'neon',
        anchored: true,
        touchAction: 'checkpoint',
        stageNumber: 1
      },
      {
        id: nextId(),
        name: 'VictoryTix',
        x: 0,
        y: 7.8,
        z: -8,
        sizeX: 1.6,
        sizeY: 1.6,
        sizeZ: 0.6,
        color: '#f5cd2f',
        surface: 'neon',
        anchored: true,
        touchAction: 'collect'
      }
    );
  } else if (template === 'arena') {
    bricks.push(
      {
        id: nextId(),
        name: 'CenterFortress',
        x: 0,
        y: 2,
        z: 0,
        sizeX: 12,
        sizeY: 4,
        sizeZ: 12,
        color: '#635f61',
        surface: 'studs',
        anchored: true
      },
      {
        id: nextId(),
        name: 'RedTower',
        x: -14,
        y: 3,
        z: -10,
        sizeX: 6,
        sizeY: 6,
        sizeZ: 6,
        color: '#c4281c',
        surface: 'studs',
        anchored: false
      },
      {
        id: nextId(),
        name: 'BlueTower',
        x: 14,
        y: 3,
        z: -10,
        sizeX: 6,
        sizeY: 6,
        sizeZ: 6,
        color: '#0d69ac',
        surface: 'studs',
        anchored: false
      },
      {
        id: nextId(),
        name: 'HealShrine',
        x: 0,
        y: 4.25,
        z: 0,
        sizeX: 3.5,
        sizeY: 0.4,
        sizeZ: 3.5,
        color: '#00e676',
        surface: 'neon',
        anchored: true,
        touchAction: 'heal'
      }
    );
  }

  return bricks;
}

