import * as THREE from 'three';
import { BrickInstance } from '../types/roblox';

function createWedgeGeometry(sx: number, sy: number, sz: number): THREE.BufferGeometry {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;

  // Classic right-triangle wedge sloping up from front (-z) bottom to back (+z) top
  const positions = new Float32Array([
    // Bottom face (-y)
    -hx, -hy, -hz,   hx, -hy, -hz,   hx, -hy,  hz,
    -hx, -hy, -hz,   hx, -hy,  hz,  -hx, -hy,  hz,
    // Back face (+z)
    -hx, -hy,  hz,   hx, -hy,  hz,   hx,  hy,  hz,
    -hx, -hy,  hz,   hx,  hy,  hz,  -hx,  hy,  hz,
    // Slope face (from front bottom to back top)
    -hx, -hy, -hz,  -hx,  hy,  hz,   hx,  hy,  hz,
    -hx, -hy, -hz,   hx,  hy,  hz,   hx, -hy, -hz,
    // Left side (-x)
    -hx, -hy, -hz,  -hx, -hy,  hz,  -hx,  hy,  hz,
    // Right side (+x)
     hx, -hy, -hz,   hx,  hy,  hz,   hx, -hy,  hz
  ]);

  const uvs = new Float32Array([
    // Bottom
    0, 0,  1, 0,  1, 1,   0, 0,  1, 1,  0, 1,
    // Back
    0, 0,  1, 0,  1, 1,   0, 0,  1, 1,  0, 1,
    // Slope
    0, 0,  0, 1,  1, 1,   0, 0,  1, 1,  1, 0,
    // Left
    0, 0,  1, 0,  1, 1,
    // Right
    0, 0,  0, 1,  1, 0
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

export function parseObjToGeometry(
  objText: string,
  targetSize?: { x: number; y: number; z: number }
): THREE.BufferGeometry | null {
  const verts: [number, number, number][] = [];
  const texCoords: [number, number][] = [];
  const normals: [number, number, number][] = [];
  const positions: number[] = [];
  const uvs: number[] = [];
  const outNormals: number[] = [];
  let hasAllNormals = true;

  for (const rawLine of objText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const kind = parts[0];

    if (kind === 'v' && parts.length >= 4) {
      const vx = Number(parts[1]);
      const vy = Number(parts[2]);
      const vz = Number(parts[3]);
      if (Number.isFinite(vx) && Number.isFinite(vy) && Number.isFinite(vz)) {
        verts.push([vx, vy, vz]);
      }
    } else if (kind === 'vt' && parts.length >= 3) {
      const u = Number(parts[1]);
      const v = Number(parts[2]);
      if (Number.isFinite(u) && Number.isFinite(v)) {
        texCoords.push([u, v]);
      }
    } else if (kind === 'vn' && parts.length >= 4) {
      const nx = Number(parts[1]);
      const ny = Number(parts[2]);
      const nz = Number(parts[3]);
      if (Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz)) {
        normals.push([nx, ny, nz]);
      }
    } else if (kind === 'f' && parts.length >= 4) {
      const parsedTokens = parts
        .slice(1)
        .map(tok => {
          const segs = tok.split('/');
          const vi = parseInt(segs[0], 10);
          const ti = segs[1] ? parseInt(segs[1], 10) : NaN;
          const ni = segs[2] ? parseInt(segs[2], 10) : NaN;
          return {
            vIdx: vi < 0 ? verts.length + vi : vi - 1,
            tIdx: !Number.isNaN(ti) ? (ti < 0 ? texCoords.length + ti : ti - 1) : -1,
            nIdx: !Number.isNaN(ni) ? (ni < 0 ? normals.length + ni : ni - 1) : -1
          };
        })
        .filter(item => Number.isFinite(item.vIdx) && item.vIdx >= 0 && item.vIdx < verts.length);

      for (let i = 1; i < parsedTokens.length - 1; i++) {
        const tri = [parsedTokens[0], parsedTokens[i], parsedTokens[i + 1]];
        for (const item of tri) {
          const v = verts[item.vIdx];
          positions.push(v[0], v[1], v[2]);

          if (item.tIdx >= 0 && item.tIdx < texCoords.length) {
            const tc = texCoords[item.tIdx];
            uvs.push(tc[0], tc[1]);
          } else {
            uvs.push(0.5, 0.5);
          }

          if (item.nIdx >= 0 && item.nIdx < normals.length) {
            const n = normals[item.nIdx];
            outNormals.push(n[0], n[1], n[2]);
          } else {
            hasAllNormals = false;
          }
        }
      }
    }
  }

  if (positions.length < 9) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  if (hasAllNormals && outNormals.length === positions.length) {
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(outNormals, 3));
  } else {
    geo.computeVertexNormals();
  }

  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    geo.boundingBox.getCenter(center);
    geo.boundingBox.getSize(size);
    geo.translate(-center.x, -center.y, -center.z);

    if (targetSize) {
      const scaleX = size.x > 0.001 ? targetSize.x / size.x : 1;
      const scaleY = size.y > 0.001 ? targetSize.y / size.y : 1;
      const scaleZ = size.z > 0.001 ? targetSize.z / size.z : 1;
      geo.scale(scaleX, scaleY, scaleZ);
    }
  }

  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export function createBrickGeometry(brick: BrickInstance): THREE.BufferGeometry {
  const sx = Math.max(0.1, Number.isFinite(brick.sizeX) ? brick.sizeX : 1);
  const sy = Math.max(0.1, Number.isFinite(brick.sizeY) ? brick.sizeY : 1);
  const sz = Math.max(0.1, Number.isFinite(brick.sizeZ) ? brick.sizeZ : 1);

  switch (brick.meshType) {
    case 'sphere':
      return new THREE.SphereGeometry(0.5, 20, 14).scale(sx, sy, sz);
    case 'cylinder':
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 20).scale(sx, sy, sz);
    case 'cone':
      return new THREE.ConeGeometry(0.5, 1, 20).scale(sx, sy, sz);
    case 'wedge':
      return createWedgeGeometry(sx, sy, sz);
    case 'custom_obj': {
      if (brick.meshObjText) {
        const parsed = parseObjToGeometry(brick.meshObjText, { x: sx, y: sy, z: sz });
        if (parsed) return parsed;
      }
      return new THREE.BoxGeometry(sx, sy, sz);
    }
    case 'block':
    default:
      return new THREE.BoxGeometry(sx, sy, sz);
  }
}
