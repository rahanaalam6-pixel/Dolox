import * as THREE from 'three';
import {
  getGearStyleDef,
  getHairStyleDef,
  getHatStyleDef,
  type StyleVariant
} from '../data/customModelStyles';

function makeMats(
  basePrimary: THREE.MeshStandardMaterial,
  baseAccent: THREE.MeshStandardMaterial,
  v?: StyleVariant
) {
  const pMat = basePrimary.clone();
  const aMat = baseAccent.clone();
  if (typeof v?.metal === 'number') {
    pMat.metalness = Math.max(pMat.metalness, v.metal * 0.65);
    aMat.metalness = Math.max(aMat.metalness, v.metal);
  }
  if (typeof v?.rough === 'number') {
    pMat.roughness = v.rough;
  }
  if (v?.glow) {
    aMat.emissive = new THREE.Color(aMat.color.getHex());
    aMat.emissiveIntensity = 0.72;
  }
  return { pMat, aMat };
}

function addStar(group: THREE.Group, mat: THREE.Material, y: number, z: number, scale = 1) {
  const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18 * scale, 0), mat);
  s1.position.set(0, y, z);
  const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 * scale, 0), mat);
  s2.position.set(0, y, z);
  s2.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  group.add(s1, s2);
}

function addWingPair(group: THREE.Group, mat: THREE.Material, y: number, xOffset: number, z = 0, scale = 1) {
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.22 * scale, 0.08 * scale), mat);
    wing.position.set(side * (xOffset + 0.22 * scale), y, z);
    wing.rotation.z = side * 0.42;
    wing.rotation.y = -side * 0.28;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.4 * scale, 0.14 * scale, 0.07 * scale), mat);
    tip.position.set(side * (xOffset + 0.48 * scale), y + 0.16 * scale, z - 0.04);
    tip.rotation.z = side * 0.65;
    group.add(wing, tip);
  }
}

// ============================================================
// PROCEDURAL HAIR BUILDER (100 new styles)
// ============================================================
export function buildProceduralHair(
  styleId: string,
  basePrimary: THREE.MeshStandardMaterial,
  baseAccent: THREE.MeshStandardMaterial
): THREE.Group {
  const def = getHairStyleDef(styleId);
  const v = def.v || {};
  const { pMat, aMat } = makeMats(basePrimary, baseAccent, v);
  const h = v.h ?? 1;
  const w = v.w ?? 1;
  const d = v.d ?? 1;
  const n = v.n ?? 8;
  const tilt = v.tilt ?? 0;

  const grp = new THREE.Group();
  const scalp = new THREE.Mesh(
    new THREE.SphereGeometry(0.67 * Math.min(w, 1.12), 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    pMat
  );
  scalp.position.set(0, 0.24, -0.02);
  grp.add(scalp);

  const addBand = () => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 8, 22), aMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.36, 0);
    grp.add(band);
  };

  const addBow = (y = 0.62, z = -0.35, s = 1) => {
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.18 * s, 0.34 * s, 6), aMat);
    l.rotation.z = Math.PI / 2;
    l.position.set(-0.22 * s, y, z);
    const r = l.clone();
    r.rotation.z = -Math.PI / 2;
    r.position.x = 0.22 * s;
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 8, 8), aMat);
    c.position.set(0, y, z);
    grp.add(l, r, c);
  };

  const addClip = () => {
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.14), aMat);
    clip.position.set(0.5, 0.42, 0.44);
    clip.rotation.z = -0.35;
    grp.add(clip);
  };

  switch (def.archetype) {
    case 'spiky':
    case 'anime': {
      const isAnime = def.archetype === 'anime';
      const count = Math.max(5, n);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const radius = (isAnime ? 0.28 : 0.22) * w;
        const len = (isAnime ? 0.85 : 0.64) * h * (0.85 + (i % 3) * 0.12);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(radius, len, 5), i % 2 === 0 ? aMat : pMat);
        spike.position.set(Math.cos(angle) * 0.5, 0.5 + (i % 2) * 0.12, Math.sin(angle) * 0.5);
        spike.rotation.z = -Math.cos(angle) * (0.7 + tilt * 0.5);
        spike.rotation.x = Math.sin(angle) * 0.72 + tilt * 0.4;
        grp.add(spike);
      }
      const bangCount = v.extra === 'front' ? 4 : 2;
      for (let i = 0; i < bangCount; i++) {
        const bang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58 * h, 4), i % 2 === 0 ? aMat : pMat);
        bang.position.set(-0.34 + i * (0.68 / Math.max(1, bangCount - 1)), 0.34, 0.56);
        bang.rotation.x = 2.6;
        bang.rotation.z = (i - (bangCount - 1) / 2) * 0.15 + tilt * 0.3;
        grp.add(bang);
      }
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.26 * w, 0.92 * Math.min(h, 1.3), 0.34), pMat);
      back.position.set(0, -0.02, -0.5);
      grp.add(back);
      break;
    }

    case 'shaggy':
    case 'mullet': {
      const isMullet = def.archetype === 'mullet';
      for (let i = 0; i < 6; i++) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.32 * w, (isMullet ? 0.52 : 0.92) * h, 0.44), i % 2 === 0 ? pMat : aMat);
        side.position.set((i < 3 ? -0.58 : 0.58), 0.12 - (i % 3) * 0.15, -0.15 + (i % 3) * 0.25);
        side.rotation.z = (i < 3 ? 0.16 : -0.16);
        grp.add(side);
      }
      const fringe = new THREE.Mesh(new THREE.BoxGeometry(1.05 * w, 0.32, 0.28), aMat);
      fringe.position.set(tilt * 0.2, 0.42, 0.52);
      fringe.rotation.z = tilt * 0.5;
      grp.add(fringe);
      const backLen = (isMullet ? 1.55 : 1.05) * h;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.3 * w, backLen, 0.38), pMat);
      back.position.set(0, 0.28 - backLen * 0.5, -0.54);
      back.rotation.x = 0.08;
      grp.add(back);
      break;
    }

    case 'pal':
    case 'sidepart':
    case 'undercut':
    case 'pompadour':
    case 'pixie': {
      const count = Math.max(3, Math.min(8, n));
      if (def.archetype === 'pompadour') {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 * w, 12, 10), pMat);
        puff.scale.set(0.95, 0.72 * h, 1.32 * d);
        puff.position.set(0, 0.72, 0.28);
        grp.add(puff);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.75 * w, 0.35 * h, 0.9 * d), aMat);
        crest.position.set(0, 0.85, 0.35);
        crest.rotation.x = -0.25;
        grp.add(crest);
      } else if (def.archetype === 'sidepart' || def.archetype === 'undercut') {
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.16 * w, 0.34 * h, 1.12), pMat);
        top.position.set(tilt * 0.25, 0.62, 0.02);
        top.rotation.z = -tilt * 0.45;
        grp.add(top);
        const sweep = new THREE.Mesh(new THREE.BoxGeometry(0.78 * w, 0.24, 0.32), aMat);
        sweep.position.set(-0.18 + tilt * 0.25, 0.45, 0.5);
        sweep.rotation.z = 0.24 + tilt * 0.3;
        grp.add(sweep);
        if (def.archetype === 'sidepart') {
          const back = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 0.3), pMat);
          back.position.set(0, 0.08, -0.5);
          grp.add(back);
        }
      } else {
        for (let i = 0; i < count; i++) {
          const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.2 * w, 0.52 * h, 6), i % 2 === 0 ? aMat : pMat);
          const tx = -0.4 + (i / Math.max(1, count - 1)) * 0.8;
          tuft.position.set(tx, 0.56, 0.36 - Math.abs(tx) * 0.2);
          tuft.rotation.set(0.65, 0, -tx * 0.7 + tilt);
          grp.add(tuft);
        }
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.76 * h, 0.32), pMat);
        back.position.set(0, 0.06, -0.5);
        grp.add(back);
      }
      break;
    }

    case 'long':
    case 'wavy':
    case 'bob': {
      const baseLen = def.archetype === 'bob' ? 0.88 : def.archetype === 'wavy' ? 1.38 : 1.56;
      const len = baseLen * h;
      const waves = def.archetype === 'wavy' ? Math.max(2, Math.min(5, n)) : 1;
      for (const side of [-1, 1]) {
        for (let i = 0; i < waves; i++) {
          const seg = new THREE.Mesh(
            new THREE.BoxGeometry(0.32 * w, len / waves, 0.46),
            def.archetype === 'wavy' && i % 2 === 1 ? aMat : pMat
          );
          seg.position.set(
            side * (0.62 + (def.archetype === 'wavy' ? Math.sin(i * 1.4) * 0.08 : 0)),
            0.35 - ((i + 0.5) * len) / waves,
            0.08 + (def.archetype === 'wavy' ? Math.cos(i * 1.4) * 0.05 : 0)
          );
          seg.rotation.z = side * (-0.06 + tilt * 0.2);
          grp.add(seg);
        }
      }
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.36 * w, len, 0.42), pMat);
      back.position.set(0, 0.38 - len * 0.5, -0.54);
      back.rotation.x = 0.06;
      grp.add(back);
      const bang = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.22), aMat);
      bang.position.set(0, 0.42, 0.54);
      grp.add(bang);
      break;
    }

    case 'ponytail':
    case 'twintails': {
      const sides = def.archetype === 'twintails' ? [-1, 1] : [0];
      for (const side of sides) {
        const scrunchy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10), aMat);
        scrunchy.position.set(side * 0.7, 0.44 + (side === 0 ? 0.08 : 0), side === 0 ? -0.66 : -0.18);
        scrunchy.rotation.z = side * 0.75;
        scrunchy.rotation.x = side === 0 ? 1.25 : 0;
        grp.add(scrunchy);
        const tailLen = 1.25 * h;
        const tail = new THREE.Mesh(
          def.archetype === 'twintails' && n >= 4
            ? new THREE.ConeGeometry(0.32 * w, tailLen, 8)
            : new THREE.BoxGeometry(0.46 * w, tailLen, 0.36),
          pMat
        );
        tail.position.set(side * (0.85 + Math.abs(tilt) * 0.2), 0.38 - tailLen * 0.48, side === 0 ? -0.82 : -0.2);
        tail.rotation.z = side * 0.2 + (side === 0 ? tilt * 0.6 : 0);
        tail.rotation.x = side === 0 ? 0.15 : 0.08;
        grp.add(tail);
      }
      break;
    }

    case 'bun': {
      const count = n >= 2 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const x = count === 2 ? (i === 0 ? -0.58 : 0.58) : 0;
        const y = count === 2 ? 0.82 : 0.88 + (h - 1) * 0.22;
        const z = tilt < -0.2 ? -0.58 : -0.12;
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.34 * w, 12, 10), pMat);
        bun.position.set(x, y, z);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 * w, 0.055, 8, 16), aMat);
        ring.position.set(x, y - 0.12, z);
        ring.rotation.x = Math.PI / 2;
        grp.add(bun, ring);
      }
      break;
    }

    case 'braids':
    case 'dreads': {
      const isDreads = def.archetype === 'dreads';
      const count = Math.max(1, n);
      const len = 1.2 * h;
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0.5 : i / (count - 1);
        const angle = Math.PI * (0.18 + frac * 0.64) + Math.PI * 0.5;
        const x = count === 1 ? 0 : Math.cos(angle) * 0.64;
        const z = count === 1 ? -0.62 : Math.sin(angle) * 0.56 - 0.15;
        const segs = isDreads ? 3 : 4;
        for (let s = 0; s < segs; s++) {
          const bead = new THREE.Mesh(
            new THREE.CylinderGeometry((isDreads ? 0.11 : 0.13) * w, (isDreads ? 0.1 : 0.12) * w, len / segs, 7),
            (v.gem && s === segs - 1) || (!isDreads && s % 2 === 1) ? aMat : pMat
          );
          bead.position.set(x + (tilt * s * 0.08), 0.3 - (s + 0.5) * (len / segs), z);
          grp.add(bead);
        }
      }
      break;
    }

    case 'afro':
    case 'curly': {
      if (def.archetype === 'afro' && n === 2) {
        for (const side of [-1, 1]) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5 * w, 14, 12), pMat);
          puff.position.set(side * 0.72, 0.72, -0.05);
          grp.add(puff);
        }
      } else if (def.archetype === 'afro') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95 * w, 16, 14), pMat);
        dome.scale.set(1.02, 0.92 * h, 1.0);
        dome.position.set(0, 0.62, -0.04);
        grp.add(dome);
      } else {
        const count = Math.max(8, Math.min(20, n));
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const tier = i % 2;
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28 * w, 9, 8), i % 3 === 0 ? aMat : pMat);
          puff.position.set(
            Math.cos(a) * (tier === 0 ? 0.52 : 0.28),
            0.55 + tier * 0.24 * Math.min(h, 1.25),
            Math.sin(a) * (tier === 0 ? 0.52 : 0.28)
          );
          grp.add(puff);
        }
      }
      break;
    }

    case 'mohawk': {
      const count = Math.max(4, n);
      const rows = v.extra === 'dual' ? [-0.24, 0.24] : [0];
      for (const rx of rows) {
        for (let i = 0; i < count; i++) {
          const frac = i / Math.max(1, count - 1);
          const z = 0.52 - frac * 1.15;
          const sp = new THREE.Mesh(
            new THREE.ConeGeometry(0.18 * w, (0.58 + (1 - Math.abs(frac - 0.5)) * 0.3) * h, 5),
            i % 2 === 0 ? aMat : pMat
          );
          sp.position.set(rx, 0.85 + Math.cos((frac - 0.5) * 1.4) * 0.14, z);
          sp.rotation.x = tilt + (0.5 - frac) * 0.6;
          grp.add(sp);
        }
      }
      break;
    }
  }

  if (v.band) addBand();
  if (v.extra === 'bow') addBow();
  if (v.extra === 'clip') addClip();
  if (v.extra === 'ring') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 20), aMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.68, 0);
    grp.add(ring);
  }
  return grp;
}

// ============================================================
// PROCEDURAL HAT BUILDER (100 new styles)
// ============================================================
export function buildProceduralHat(
  styleId: string,
  basePrimary: THREE.MeshStandardMaterial,
  baseAccent: THREE.MeshStandardMaterial
): THREE.Group {
  const def = getHatStyleDef(styleId);
  const v = def.v || {};
  const { pMat, aMat } = makeMats(basePrimary, baseAccent, v);
  const h = v.h ?? 1;
  const w = v.w ?? 1;
  const d = v.d ?? 1;
  const n = v.n ?? 5;
  const tilt = v.tilt ?? 0;

  const grp = new THREE.Group();

  switch (def.archetype) {
    case 'cap': {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.68 * w, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
        pMat
      );
      dome.scale.set(1, h, 1);
      dome.position.set(0, 0.48, 0);
      grp.add(dome);
      const visorDir = v.extra === 'back' ? -1 : 1;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.12 * w, 0.08, 0.72 * d), aMat);
      visor.position.set(0, 0.5, visorDir * 0.62 * d);
      visor.rotation.x = visorDir * 0.08;
      grp.add(visor);
      if (v.plume) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.14), aMat);
        blade.position.set(0, 0.48 + 0.78 * h, 0);
        grp.add(blade);
      }
      break;
    }

    case 'visor': {
      const openBandMat = pMat.clone();
      openBandMat.side = THREE.DoubleSide;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68 * w, 0.7 * w, 0.28, 22, 1, true),
        openBandMat
      );
      band.position.set(0, 0.54, 0);
      grp.add(band);

      // Thick top & bottom rim for solid open-top silhouette
      const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.68 * w, 0.042, 8, 24), v.band ? aMat : pMat);
      topRim.rotation.x = Math.PI / 2;
      topRim.position.set(0, 0.67, 0);
      grp.add(topRim);

      const botRim = new THREE.Mesh(new THREE.TorusGeometry(0.7 * w, 0.036, 8, 24), pMat);
      botRim.rotation.x = Math.PI / 2;
      botRim.position.set(0, 0.41, 0);
      grp.add(botRim);

      // Curved classic Roblox visor bill (3-panel arc angled slightly downward)
      const billDepth = 0.72 * d;
      const centerBill = new THREE.Mesh(new THREE.BoxGeometry(0.72 * w, 0.075, billDepth), pMat);
      centerBill.position.set(0, 0.43, 0.58 + billDepth * 0.36);
      centerBill.rotation.x = 0.14;
      grp.add(centerBill);

      const billTrim = new THREE.Mesh(new THREE.BoxGeometry(0.74 * w, 0.082, 0.09), aMat);
      billTrim.position.set(0, 0.39, 0.58 + billDepth * 0.85);
      billTrim.rotation.x = 0.14;
      grp.add(billTrim);

      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42 * w, 0.07, billDepth * 0.86), pMat);
        wing.position.set(side * 0.48 * w, 0.41, 0.5 + billDepth * 0.32);
        wing.rotation.set(0.14, side * -0.34, side * -0.14);
        grp.add(wing);

        const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(0.43 * w, 0.078, 0.085), aMat);
        wingTrim.position.set(side * 0.56 * w, 0.36, 0.5 + billDepth * 0.72);
        wingTrim.rotation.set(0.14, side * -0.34, side * -0.14);
        grp.add(wingTrim);
      }

      // Forehead crest strip & rear strap clasp
      const frontCrest = new THREE.Mesh(new THREE.BoxGeometry(0.56 * w, 0.12, 0.08), aMat);
      frontCrest.position.set(0, 0.55, 0.69 * w);
      grp.add(frontCrest);

      const rearClasp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.08), aMat);
      rearClasp.position.set(0, 0.53, -0.7 * w);
      grp.add(rearClasp);
      break;
    }

    case 'tophat':
    case 'fedora':
    case 'cowboy':
    case 'sombrero':
    case 'bucket': {
      const brimR =
        def.archetype === 'sombrero' ? 1.55 * w :
        def.archetype === 'cowboy' ? 1.25 * w :
        def.archetype === 'bucket' ? 0.96 * w :
        1.0 * w;
      const cylH =
        def.archetype === 'tophat' ? 1.15 * h :
        def.archetype === 'sombrero' ? 0.72 * h :
        0.58 * h;
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(brimR, brimR * (def.archetype === 'bucket' ? 1.08 : 1), 0.08, 20),
        pMat
      );
      brim.position.set(0, 0.6, 0);
      grp.add(brim);
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55 * (def.archetype === 'sombrero' ? 0.85 : 1), 0.64, cylH, 16),
        pMat
      );
      crown.position.set(0, 0.62 + cylH * 0.5, 0);
      grp.add(crown);
      if (v.band !== false) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.14, 16), aMat);
        band.position.set(0, 0.7, 0);
        grp.add(band);
      }
      if (def.archetype === 'sombrero') {
        const count = Math.max(6, n);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), aMat);
          pom.position.set(Math.cos(a) * brimR * 0.94, 0.56, Math.sin(a) * brimR * 0.94);
          grp.add(pom);
        }
      }
      if (v.extra === 'gear') {
        const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 10), aMat);
        g1.position.set(0.32, 0.95, 0.58);
        grp.add(g1);
      }
      break;
    }

    case 'beanie':
    case 'beret':
    case 'ushanka':
    case 'bandana':
    case 'turban': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7 * w, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), pMat);
      dome.scale.set(1, (def.archetype === 'beret' ? 0.55 : 0.98) * h, 1);
      dome.position.set(0, def.archetype === 'beret' ? 0.72 : 0.48, 0);
      grp.add(dome);
      if (v.band) {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.72 * w, 0.72 * w, 0.22, 16), aMat);
        cuff.position.set(0, 0.5, 0);
        grp.add(cuff);
      }
      if (def.archetype === 'ushanka') {
        for (const side of [-1, 1]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.78, 0.58), aMat);
          flap.position.set(side * 0.72 * w, 0.28, -0.05);
          grp.add(flap);
        }
      }
      if (def.archetype === 'turban') {
        const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.68 * w, 0.16, 8, 18), pMat);
        wrap.rotation.x = Math.PI / 2;
        wrap.position.set(0, 0.62, 0);
        grp.add(wrap);
      }
      if (v.extra === 'pom') {
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), aMat);
        pom.position.set(tilt * 0.8, 0.58 + 0.72 * h, 0);
        grp.add(pom);
      }
      break;
    }

    case 'hardhat':
    case 'helmet':
    case 'viking':
    case 'samurai': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.74 * w, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), pMat);
      dome.scale.set(1, h, d);
      dome.position.set(0, 0.5, 0);
      grp.add(dome);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.86 * w, 0.86 * w, 0.1, 16), aMat);
      brim.position.set(0, 0.52, 0.08);
      grp.add(brim);
      if (def.archetype === 'hardhat') {
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 1.32 * d), aMat);
        ridge.position.set(0, 0.88 * h, 0);
        grp.add(ridge);
      }
      if (def.archetype === 'viking') {
        for (const side of [-1, 1]) {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.92, 8), aMat);
          horn.position.set(side * 0.85 * w, 0.85, 0);
          horn.rotation.z = -side * 0.82;
          grp.add(horn);
        }
      }
      if (def.archetype === 'samurai') {
        for (const side of [-1, 1]) {
          const crest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.18), aMat);
          crest.position.set(side * 0.34, 1.15, 0.65);
          crest.rotation.z = -side * 0.55;
          grp.add(crest);
        }
      }
      if (v.extra === 'visor') {
        const vis = new THREE.Mesh(new THREE.BoxGeometry(1.12 * w, 0.34, 0.22), aMat);
        vis.position.set(0, 0.34, 0.66);
        grp.add(vis);
      }
      if (v.plume) {
        const plume = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 1.15), aMat);
        plume.position.set(0, 1.25 * h, -0.08);
        grp.add(plume);
      }
      break;
    }

    case 'crown':
    case 'domino': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72 * w, 0.72 * w, 0.34, 16), pMat);
      base.position.set(0, 0.74, 0);
      grp.add(base);
      const count = Math.max(3, n);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const piece =
          def.archetype === 'domino'
            ? new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75 * h, 0.14), i % 2 === 0 ? aMat : pMat)
            : new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56 * h, 4), aMat);
        piece.position.set(Math.cos(a) * 0.62 * w, 0.92 + 0.25 * h, Math.sin(a) * 0.62 * w);
        piece.rotation.y = -a + Math.PI / 2;
        grp.add(piece);
      }
      break;
    }

    case 'cone':
    case 'wizard': {
      const brim = new THREE.Mesh(
        def.archetype === 'wizard'
          ? new THREE.CylinderGeometry(1.22 * w, 1.22 * w, 0.08, 20)
          : new THREE.BoxGeometry(1.32 * w, 0.12, 1.32 * w),
        pMat
      );
      brim.position.set(0, 0.6, 0);
      grp.add(brim);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.56 * w, 1.45 * h, 16), pMat);
      cone.position.set(0, 0.6 + 0.72 * h, 0);
      grp.add(cone);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * w, 0.44 * w, 0.22, 16), aMat);
      stripe.position.set(0, 0.92, 0);
      grp.add(stripe);
      if (v.extra === 'pom') {
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), aMat);
        pom.position.set(0, 0.6 + 1.45 * h, 0);
        grp.add(pom);
      }
      break;
    }

    case 'halo': {
      const count = n >= 2 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68 * w + i * 0.2, 0.075, 10, 24), aMat);
        halo.rotation.x = Math.PI / 2 + i * 0.28;
        halo.position.set(0, 1.18 + i * 0.18, 0);
        grp.add(halo);
      }
      break;
    }

    case 'horns':
    case 'ears': {
      for (const side of [-1, 1]) {
        const mesh =
          def.archetype === 'ears'
            ? new THREE.Mesh(new THREE.ConeGeometry(0.24 * w, 0.72 * h, 5), pMat)
            : new THREE.Mesh(new THREE.ConeGeometry(0.18 * w, 0.85 * h, 8), aMat);
        mesh.position.set(side * 0.48, 0.82 + 0.22 * h, 0.05);
        mesh.rotation.z = -side * (def.archetype === 'ears' ? 0.18 + tilt : 0.42 + tilt);
        grp.add(mesh);
      }
      if (v.band) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.07, 8, 20, Math.PI), pMat);
        band.position.set(0, 0.35, 0);
        grp.add(band);
      }
      break;
    }

    case 'headphones': {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.72 * w, 0.09, 8, 20, Math.PI), pMat);
      arch.position.set(0, 0.3, 0);
      grp.add(arch);
      for (const side of [-1, 1]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14), aMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(side * 0.72 * w, 0.15, 0);
        grp.add(cup);
      }
      break;
    }

    case 'antenna': {
      const count = Math.max(1, n);
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 0 : -0.45 + (i / (count - 1)) * 0.9;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.95 * h, 8), pMat);
        stalk.position.set(x, 0.75 + 0.35 * h, 0);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), aMat);
        orb.position.set(x, 0.75 + 0.85 * h, 0);
        grp.add(stalk, orb);
      }
      break;
    }

    case 'food': {
      if (v.extra === 'ring') {
        const donut = new THREE.Mesh(new THREE.TorusGeometry(0.68 * w, 0.28, 12, 22), pMat);
        donut.rotation.x = Math.PI / 2;
        donut.position.set(0, 0.82, 0);
        grp.add(donut);
      } else {
        const layers = Math.max(2, n);
        for (let i = 0; i < layers; i++) {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.68 * w, 0.72 * w, 0.24 * h, 16), i % 2 === 0 ? pMat : aMat);
          disc.position.set(0, 0.68 + i * 0.24 * h, 0);
          grp.add(disc);
        }
      }
      break;
    }
  }

  if (v.horns && def.archetype !== 'horns' && def.archetype !== 'viking') {
    for (const side of [-1, 1]) {
      const hMesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 6), aMat);
      hMesh.position.set(side * 0.46, 1.05, 0);
      hMesh.rotation.z = -side * 0.35;
      grp.add(hMesh);
    }
  }
  if (v.extra === 'wing') addWingPair(grp, aMat, 0.88, 0.52, -0.05, 0.85);
  if (v.extra === 'star') addStar(grp, aMat, 0.92, 0.66, 0.85);
  if (v.gem) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), aMat);
    gem.position.set(0, 0.82, 0.66);
    grp.add(gem);
  }
  if (tilt && def.archetype !== 'horns' && def.archetype !== 'ears') {
    grp.rotation.z = tilt * 0.55;
  }

  return grp;
}

// ============================================================
// PROCEDURAL GEAR BUILDER (100 new styles)
// ============================================================
export function buildProceduralGear(
  styleId: string,
  basePrimary: THREE.MeshStandardMaterial,
  baseAccent: THREE.MeshStandardMaterial
): THREE.Group {
  const def = getGearStyleDef(styleId);
  const v = def.v || {};
  const { pMat, aMat } = makeMats(basePrimary, baseAccent, v);
  const gripMat = new THREE.MeshStandardMaterial({ color: '#3b2b1d', roughness: 0.65 });
  const h = v.h ?? 1;
  const w = v.w ?? 1;
  const d = v.d ?? 1;
  const n = v.n ?? 4;

  const g = new THREE.Group();

  switch (def.archetype) {
    case 'sword':
    case 'katana':
    case 'greatsword':
    case 'dagger': {
      const bw =
        def.archetype === 'greatsword' ? 0.5 * w :
        def.archetype === 'katana' ? 0.16 * w :
        def.archetype === 'dagger' ? 0.22 * w :
        0.32 * w;
      const bh =
        def.archetype === 'greatsword' ? 3.1 * h :
        def.archetype === 'katana' ? 2.9 * h :
        def.archetype === 'dagger' ? 1.25 * h :
        2.4 * h;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.08), pMat);
      blade.position.set(0, 0.2 + bh * 0.5, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.72, 0.42, 4), pMat);
      tip.rotation.y = Math.PI / 4;
      tip.position.set(0, 0.4 + bh, 0);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.7, bw * 2.8), 0.16, 0.28), aMat);
      guard.position.set(0, 0.2, 0);
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 8), gripMat);
      hilt.position.set(0, -0.15, 0);
      g.add(blade, tip, guard, hilt);
      g.rotation.x = Math.PI / 4;
      break;
    }

    case 'axe':
    case 'hammer':
    case 'spear':
    case 'scythe': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 2.75 * h, 8), gripMat);
      shaft.position.set(0, 1.05 * h, 0);
      g.add(shaft);
      if (def.archetype === 'axe') {
        const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.85 * w, 0.62, 0.14), pMat);
        bladeL.position.set(0.42 * w, 2.05 * h, 0);
        g.add(bladeL);
        if (v.extra === 'dual') {
          const bladeR = bladeL.clone();
          bladeR.position.x = -0.42 * w;
          g.add(bladeR);
        }
      } else if (def.archetype === 'hammer') {
        const head = new THREE.Mesh(new THREE.BoxGeometry(1.18 * w, 0.62, 0.62), pMat);
        head.position.set(0, 2.15 * h, 0);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.26 * w, 0.18, 0.68), aMat);
        cap.position.set(0, 2.15 * h, 0);
        g.add(head, cap);
      } else if (def.archetype === 'spear') {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 6), aMat);
        tip.position.set(0, 2.68 * h, 0);
        g.add(tip);
        if (v.extra === 'dual') {
          for (const side of [-1, 1]) {
            const prong = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.56, 5), aMat);
            prong.position.set(side * 0.34, 2.4 * h, 0);
            g.add(prong);
          }
        }
      } else {
        const curve = new THREE.Mesh(new THREE.BoxGeometry(1.55 * w, 0.28, 0.1), aMat);
        curve.position.set(0.68 * w, 2.28 * h, 0);
        curve.rotation.z = -0.22;
        g.add(curve);
      }
      g.rotation.x = Math.PI / 4;
      break;
    }

    case 'wand':
    case 'staff':
    case 'orb':
    case 'lantern': {
      if (def.archetype === 'orb') {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.5 * w, 16, 14), aMat);
        orb.position.set(0, 0.48, 0.35);
        g.add(orb);
      } else if (def.archetype === 'lantern') {
        const cage = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82 * h, 0.58), pMat);
        cage.position.set(0, 0.3, 0.35);
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), aMat);
        core.position.set(0, 0.3, 0.35);
        g.add(cage, core);
      } else {
        const shaftH = def.archetype === 'staff' ? 3.0 * h : 2.1 * h;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, shaftH, 8), pMat);
        shaft.position.set(0, shaftH * 0.45, 0);
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), aMat);
        orb.position.set(0, shaftH * 0.92, 0);
        g.add(shaft, orb);
        g.rotation.x = Math.PI / 4;
      }
      break;
    }

    case 'blaster':
    case 'rifle':
    case 'megaphone': {
      const len = def.archetype === 'rifle' ? 2.15 * d : 1.45 * d;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.34 * w, 0.44, len), pMat);
      body.position.set(0, 0.36, len * 0.35);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.65 * d, 10), aMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.38, len * 0.95);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.28), gripMat);
      grip.position.set(0, 0, 0.1);
      g.add(body, barrel, grip);
      if (v.extra === 'dual') {
        const b2 = barrel.clone();
        b2.position.y = 0.22;
        g.add(b2);
      }
      break;
    }

    case 'bow': {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.95 * h, 0.08, 8, 20, Math.PI), pMat);
      arch.rotation.z = -Math.PI / 2;
      arch.position.set(0, 0.35, 0.3);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9 * h, 6), aMat);
      str.position.set(0, 0.35, 0.3);
      g.add(arch, str);
      break;
    }

    case 'shield': {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.35 * w, 1.65 * h, 0.18), pMat);
      plate.position.set(0, 0.25, 0.5);
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.26, 12), aMat);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(0, 0.25, 0.6);
      g.add(plate, boss);
      break;
    }

    case 'potion': {
      const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * w, 0.38 * w, 0.7 * h, 12), pMat);
      flask.position.set(0, 0.15, 0.2);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.28, 10), aMat);
      neck.position.set(0, 0.15 + 0.45 * h, 0.2);
      g.add(flask, neck);
      break;
    }

    case 'boombox':
    case 'camera':
    case 'book': {
      const bw = def.archetype === 'boombox' ? 1.45 * w : def.archetype === 'camera' ? 0.85 * w : 0.9 * w;
      const bh = def.archetype === 'boombox' ? 0.78 * h : def.archetype === 'camera' ? 0.58 : 1.1;
      const box = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.45), pMat);
      box.position.set(0, 0.32, 0.32);
      const detail = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), aMat);
      detail.rotation.x = Math.PI / 2;
      detail.position.set(0, 0.32, 0.58);
      g.add(box, detail);
      break;
    }

    case 'guitar':
    case 'umbrella':
    case 'flag':
    case 'trophy':
    case 'wrench':
    case 'skateboard':
    case 'balloon':
    case 'coil':
    case 'jetpack': {
      if (def.archetype === 'guitar') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.9 * w, 1.15, 0.22), pMat);
        body.position.set(0, 0.55, 0.2);
        const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85 * h, 0.14), aMat);
        neck.position.set(0, 1.85, 0.2);
        g.add(body, neck);
      } else if (def.archetype === 'umbrella') {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2 * h, 8), gripMat);
        pole.position.set(0, 1.0 * h, 0.2);
        const dome = new THREE.Mesh(new THREE.ConeGeometry(1.15 * w, 0.55, 16), pMat);
        dome.position.set(0, 2.1 * h, 0.2);
        g.add(pole, dome);
      } else if (def.archetype === 'flag') {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.75 * h, 8), gripMat);
        pole.position.set(0, 1.2 * h, 0.2);
        const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.25 * w, 0.85, 0.08), aMat);
        cloth.position.set(0.62 * w, 2.1 * h, 0.2);
        g.add(pole, cloth);
      } else if (def.archetype === 'trophy') {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.72 * h, 12), aMat);
        cup.position.set(0, 0.58, 0.25);
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.62), pMat);
        base.position.set(0, 0.12, 0.25);
        g.add(cup, base);
      } else if (def.archetype === 'wrench') {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24 * w, 1.9 * h, 0.14), pMat);
        bar.position.set(0, 0.85 * h, 0.15);
        const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.32 * w, 0.1, 8, 12, Math.PI * 1.4), aMat);
        jaw.position.set(0, 1.85 * h, 0.15);
        g.add(bar, jaw);
      } else if (def.archetype === 'skateboard') {
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 2.15 * d), pMat);
        deck.position.set(0, 0.25, 0.35);
        g.add(deck);
      } else if (def.archetype === 'balloon') {
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 6), gripMat);
        str.position.set(0, 0.9, 0.2);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.58 * w, 14, 12), aMat);
        ball.scale.set(1, 1.18, 1);
        ball.position.set(0, 2.25 * h, 0.2);
        g.add(str, ball);
      } else if (def.archetype === 'coil') {
        const count = Math.max(3, n);
        for (let i = 0; i < count; i++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.075, 8, 16), aMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(0, -0.05 + i * 0.22, 0.18);
          g.add(ring);
        }
      } else {
        for (const side of [-1, 1]) {
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.15 * h, 10), pMat);
          pod.position.set(side * 0.32, 0.45, 0.25);
          const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 8), aMat);
          nozzle.rotation.x = Math.PI;
          nozzle.position.set(side * 0.32, -0.25, 0.25);
          g.add(pod, nozzle);
        }
      }
      break;
    }
  }

  if (v.extra === 'ring') {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 18), aMat);
    r.position.set(0, 0.48, 0.35);
    g.add(r);
  }
  if (v.extra === 'wing') addWingPair(g, aMat, 0.72, 0.36, 0.2, 0.75);
  if (v.extra === 'star') addStar(g, aMat, 1.05, 0.42, 0.9);
  if (v.gem) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), aMat);
    gem.position.set(0, 0.62, 0.45);
    g.add(gem);
  }

  return g;
}
