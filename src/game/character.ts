import * as THREE from 'three';
import { AvatarColors, EmoteType, HeadType, RigType, ToolType, TorsoType } from '../types/roblox';
import {
  getFaceTexture,
  getShirtTexture,
  getCustomShirtFaceTextures,
  BoxFaceTextures,
  getTShirtTexture,
  getPantsTexture,
  getDataUrlTexture,
  getStudsTexture,
  getCapEmblemTexture,
  getPinkCapEmblemTexture
} from './proceduralTextures';
import { getCustomAssetById } from '../utils/customAssetsStorage';
import {
  buildProceduralGear,
  buildProceduralHair,
  buildProceduralHat
} from './customModelBuilders';

export interface CharacterRig {
  group: THREE.Group;
  head: THREE.Mesh;
  torso: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  hatGroup: THREE.Group;
  toolGroup: THREE.Group;
  updateColors: (colors: AvatarColors) => void;
  updateHat: (hatId?: string) => void;
  updateTool: (tool: ToolType) => void;
  setYear: (year: number) => void;
  updateHealthBar: (health: number) => void;
  setNameTag: (name?: string) => void;
  setChatBubble: (text?: string) => void;
  setDeadPose: (dead: boolean) => void;
  playEmote: (emote: EmoteType) => void;
  animate: (delta: number, isMoving: boolean, isJumping: boolean, isSlashing?: boolean) => void;
}

/**
 * Creates the classic 2004-2015 blocky ROBLOX humanoid character (R6 standard)
 */
export function createClassicCharacter(initialColors: AvatarColors, year: number): CharacterRig {
  let currentYear = year;
  const root = new THREE.Group();
  root.name = 'RobloxHumanoid';

  // Stud material for avatar joints (authentic classic bevels)
  const studTexture = getStudsTexture(year);

  // Materials for each limb
  const headMat = new THREE.MeshStandardMaterial({
    color: initialColors.head,
    roughness: 0.35,
    metalness: 0.05
  });

  const torsoMat = new THREE.MeshStandardMaterial({
    color: initialColors.torso,
    roughness: 0.35,
    metalness: 0.05
  });

  const leftArmMat = new THREE.MeshStandardMaterial({
    color: initialColors.leftArm,
    roughness: 0.35,
    metalness: 0.05
  });

  const rightArmMat = new THREE.MeshStandardMaterial({
    color: initialColors.rightArm,
    roughness: 0.35,
    metalness: 0.05
  });

  const leftLegMat = new THREE.MeshStandardMaterial({
    color: initialColors.leftLeg,
    roughness: 0.35,
    metalness: 0.05
  });

  const rightLegMat = new THREE.MeshStandardMaterial({
    color: initialColors.rightLeg,
    roughness: 0.35,
    metalness: 0.05
  });

  // 1. Torso: 2 studs wide, 2 studs tall, 1 stud deep (Classic Blocky or Tapered Girl Torso)
  // Origin centered around waist (Y = 2)
  const classicTorsoGeo = new THREE.BoxGeometry(2, 2, 1);
  const girlTorsoGeo = new THREE.BoxGeometry(2, 2, 1, 6, 10, 4);
  {
    const pos = girlTorsoGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Smooth hourglass/taper silhouette: flared hips -> pinched waist -> tapered shoulders
      const waistPinch = Math.exp(-Math.pow((y + 0.22) / 0.48, 2));
      const shoulderTaper = Math.max(0, (y - 0.35) / 0.65);
      const xScale = 0.96 - 0.28 * waistPinch - 0.14 * shoulderTaper * shoulderTaper;
      const zScale = 0.98 - 0.16 * waistPinch - 0.08 * shoulderTaper * shoulderTaper;
      pos.setXYZ(i, x * xScale, y, z * zScale);
    }
    pos.needsUpdate = true;
    girlTorsoGeo.computeVertexNormals();
  }

  let currentTorsoType: TorsoType = initialColors.torsoType || 'classic';
  const torso = new THREE.Mesh(
    currentTorsoType === 'girl' ? girlTorsoGeo : classicTorsoGeo,
    torsoMat
  );
  torso.position.set(0, 2, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Front T-Shirt Chest Decal Mesh
  const tshirtMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    alphaTest: 0.05,
    depthWrite: false,
    roughness: 0.4,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  const tshirtDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), tshirtMat);
  tshirtDecal.position.set(0, 0.05, 0.51);
  tshirtDecal.visible = false;
  torso.add(tshirtDecal);

  // 2. Classic Head Meshes: 2004–2005 Ball Head (Sphere) vs 2006–2015 Peabrain Head (Beveled Cylinder)
  const headProfile = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.46, -0.58),
    new THREE.Vector2(0.60, -0.44),
    new THREE.Vector2(0.62, -0.25),
    new THREE.Vector2(0.62, 0.25),
    new THREE.Vector2(0.60, 0.44),
    new THREE.Vector2(0.46, 0.58),
    new THREE.Vector2(0.0, 0.58)
  ];
  const peabrainHeadGeo = new THREE.LatheGeometry(headProfile, 24);
  const ballHeadGeo = new THREE.SphereGeometry(0.80, 24, 20);

  const initialResolvedHead: HeadType = currentYear <= 2005 ? 'ball' : 'peabrain';
  const head = new THREE.Mesh(
    initialResolvedHead === 'ball' ? ballHeadGeo : peabrainHeadGeo,
    headMat
  );
  head.position.set(0, initialResolvedHead === 'ball' ? 3.74 : 3.60, 0);
  head.scale.set(1, 1, 1);
  head.castShadow = true;
  root.add(head);

  // Curved front face decal aligned to +Z front of the active head shape
  const faceTexture = getFaceTexture(initialColors.faceType);
  const headFaceMat = new THREE.MeshStandardMaterial({
    map: faceTexture,
    color: '#ffffff',
    transparent: true,
    alphaTest: 0.05,
    depthWrite: false,
    roughness: 0.35,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  const peabrainFaceDecalGeo = new THREE.CylinderGeometry(
    0.628,
    0.628,
    0.86,
    18,
    1,
    true,
    -Math.PI * 0.32,
    Math.PI * 0.64
  );
  const ballFaceDecalGeo = new THREE.SphereGeometry(
    0.806,
    18,
    14,
    Math.PI * 0.18,
    Math.PI * 0.64,
    Math.PI * 0.28,
    Math.PI * 0.44
  );
  const faceDecal = new THREE.Mesh(
    initialResolvedHead === 'ball' ? ballFaceDecalGeo : peabrainFaceDecalGeo,
    headFaceMat
  );
  faceDecal.visible = initialResolvedHead !== 'ball';
  head.add(faceDecal);

  function applyFace(faceType: AvatarColors['faceType'], customFaceId?: string) {
    if (currentYear >= 2007 && customFaceId) {
      const customFace = getCustomAssetById(customFaceId);
      if (customFace && customFace.category === 'face' && customFace.imageDataUrl) {
        headFaceMat.map = getDataUrlTexture(
          `cust_face_${customFace.id}`,
          customFace.imageDataUrl,
          256,
          true
        );
        headFaceMat.needsUpdate = true;
        return;
      }
    }
    headFaceMat.map = getFaceTexture(faceType);
    headFaceMat.needsUpdate = true;
  }

  function applyHeadShape(_headType?: HeadType) {
    // 2004–2005 supports normal full-sized Ball Head only with no face; 2006–2015 uses Peabrain Head
    const resolvedHead: HeadType = currentYear <= 2005 ? 'ball' : 'peabrain';
    head.geometry = resolvedHead === 'ball' ? ballHeadGeo : peabrainHeadGeo;
    faceDecal.geometry = resolvedHead === 'ball' ? ballFaceDecalGeo : peabrainFaceDecalGeo;
    faceDecal.visible = resolvedHead !== 'ball';
    head.scale.set(1, 1, 1);
    head.position.set(0, currentRigType === 'r15' ? 2.10 : resolvedHead === 'ball' ? 3.74 : 3.60, 0);
  }

  // 3. Left Arm: 1 x 2 x 1, anchored at shoulder (Y = 2.9)
  const armGeo = new THREE.BoxGeometry(1, 2, 1);
  // Shift arm geometry so pivot is at shoulder
  armGeo.translate(0, -0.9, 0);
  const leftArm = new THREE.Mesh(armGeo, leftArmMat);
  leftArm.position.set(currentTorsoType === 'girl' ? -1.38 : -1.5, 2.9, 0);
  leftArm.castShadow = true;
  root.add(leftArm);

  // 4. Right Arm: 1 x 2 x 1
  const rightArm = new THREE.Mesh(armGeo.clone(), rightArmMat);
  rightArm.position.set(currentTorsoType === 'girl' ? 1.38 : 1.5, 2.9, 0);
  rightArm.castShadow = true;
  root.add(rightArm);

  function applyTorsoShape(torsoType?: TorsoType) {
    currentTorsoType = torsoType || 'classic';
    syncTorsoAndDecalLayout();
  }

  // 5. Left Leg: 1 x 2 x 1, anchored at hip (Y = 1.0, X = -0.5)
  const legGeo = new THREE.BoxGeometry(1, 2, 1);
  legGeo.translate(0, -0.9, 0);
  const leftLeg = new THREE.Mesh(legGeo, leftLegMat);
  leftLeg.position.set(-0.5, 1.0, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  // 6. Right Leg: 1 x 2 x 1
  const rightLeg = new THREE.Mesh(legGeo.clone(), rightLegMat);
  rightLeg.position.set(0.5, 1.0, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  // Hat Group (attached to Head position)
  const hatGroup = new THREE.Group();
  head.add(hatGroup);

  // UGC Accessory Groups (Head, Back/Torso, Left Shoulder)
  const ugcHeadGroup = new THREE.Group();
  head.add(ugcHeadGroup);
  const ugcBackGroup = new THREE.Group();
  torso.add(ugcBackGroup);
  const ugcShoulderGroup = new THREE.Group();
  leftArm.add(ugcShoulderGroup);

  // Held Tool Group (attached to Right Arm hand in R6, RightHand in R15)
  const toolGroup = new THREE.Group();
  toolGroup.position.set(0, -1.8, 0.4);
  rightArm.add(toolGroup);

  // =========================================================================
  // 2015 R15 ARTICULATED 15-JOINT RIG
  // Matches R6 vertical coordinate space: feet Y = -0.90, hips Y = 1.02,
  // waist Y = 1.50, torso top Y = 3.02, head center Y = 3.60, head top Y = 4.18
  // =========================================================================
  function sliceVerticalBoxUVs(geo: THREE.BufferGeometry, vMin: number, vMax: number) {
    const uv = geo.attributes.uv;
    const normal = geo.attributes.normal;
    if (!uv || !normal) return;
    for (let i = 0; i < uv.count; i++) {
      const ny = normal.getY(i);
      const u = uv.getX(i);
      const v = uv.getY(i);
      if (Math.abs(ny) < 0.5) {
        uv.setXY(i, u, vMin + v * (vMax - vMin));
      } else {
        uv.setXY(i, u, ny > 0 ? vMax : vMin);
      }
    }
    uv.needsUpdate = true;
  }

  const jointMat = new THREE.MeshStandardMaterial({
    color: '#1f2633',
    roughness: 0.72,
    metalness: 0.08
  });
  const jointBallSmallGeo = new THREE.SphereGeometry(0.28, 10, 8);
  const jointBallLegGeo = new THREE.SphereGeometry(0.32, 10, 8);

  const r15Group = new THREE.Group();
  r15Group.name = 'RobloxR15Rig';
  r15Group.visible = false;
  root.add(r15Group);

  // 1. LowerTorso (pelvis): spans Y = 1.02 to 1.50
  const r15LowerTorsoGeo = new THREE.BoxGeometry(1.96, 0.48, 0.96);
  r15LowerTorsoGeo.translate(0, 0.24, 0);
  sliceVerticalBoxUVs(r15LowerTorsoGeo, 0.0, 0.24);
  const r15LowerTorso = new THREE.Mesh(r15LowerTorsoGeo, torsoMat);
  r15LowerTorso.position.set(0, 1.02, 0);
  r15LowerTorso.castShadow = true;
  r15LowerTorso.receiveShadow = true;
  r15Group.add(r15LowerTorso);

  const r15WaistJoint = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.14, 12),
    jointMat
  );
  r15WaistJoint.position.set(0, 0.48, 0);
  r15LowerTorso.add(r15WaistJoint);

  // 2. UpperTorso (chest): child of LowerTorso at waist Y = 0.48 (world 1.50..3.02)
  const r15UpperTorsoClassicGeo = new THREE.BoxGeometry(2.0, 1.52, 1.0);
  r15UpperTorsoClassicGeo.translate(0, 0.76, 0);
  sliceVerticalBoxUVs(r15UpperTorsoClassicGeo, 0.24, 1.0);

  const r15UpperTorsoGirlGeo = new THREE.BoxGeometry(2.0, 1.52, 1.0, 6, 8, 4);
  {
    const pos = r15UpperTorsoGirlGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = (y + 0.76) / 1.52; // 0 at waist, 1 at shoulders
      const waistPinch = Math.exp(-Math.pow(ny / 0.34, 2));
      const shoulderTaper = Math.max(0, (ny - 0.65) / 0.35);
      const xScale = 0.96 - 0.24 * waistPinch - 0.14 * shoulderTaper * shoulderTaper;
      const zScale = 0.98 - 0.14 * waistPinch - 0.08 * shoulderTaper * shoulderTaper;
      pos.setXYZ(i, x * xScale, y, z * zScale);
    }
    pos.needsUpdate = true;
    r15UpperTorsoGirlGeo.computeVertexNormals();
  }
  r15UpperTorsoGirlGeo.translate(0, 0.76, 0);
  sliceVerticalBoxUVs(r15UpperTorsoGirlGeo, 0.24, 1.0);

  const r15UpperTorso = new THREE.Mesh(
    currentTorsoType === 'girl' ? r15UpperTorsoGirlGeo : r15UpperTorsoClassicGeo,
    torsoMat
  );
  r15UpperTorso.position.set(0, 0.48, 0);
  r15UpperTorso.castShadow = true;
  r15UpperTorso.receiveShadow = true;
  r15LowerTorso.add(r15UpperTorso);

  // Subtle neck collar seam
  const r15NeckJoint = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.12, 12),
    jointMat
  );
  r15NeckJoint.position.set(0, 1.54, 0);
  r15UpperTorso.add(r15NeckJoint);

  // 3–5. Left Arm: UpperArm -> LowerArm -> Hand (world Y = 2.88 down to 0.90)
  const r15UpperArmGeo = new THREE.BoxGeometry(0.96, 0.86, 0.96);
  r15UpperArmGeo.translate(0, -0.43, 0);
  sliceVerticalBoxUVs(r15UpperArmGeo, 0.57, 1.0);
  const r15LowerArmGeo = new THREE.BoxGeometry(0.92, 0.78, 0.92);
  r15LowerArmGeo.translate(0, -0.39, 0);
  sliceVerticalBoxUVs(r15LowerArmGeo, 0.18, 0.57);
  const r15HandGeo = new THREE.BoxGeometry(0.88, 0.34, 0.90);
  r15HandGeo.translate(0, -0.17, 0);
  sliceVerticalBoxUVs(r15HandGeo, 0.0, 0.18);

  const r15LeftUpperArm = new THREE.Mesh(r15UpperArmGeo, leftArmMat);
  r15LeftUpperArm.position.set(currentTorsoType === 'girl' ? -1.36 : -1.48, 1.38, 0);
  r15LeftUpperArm.castShadow = true;
  r15UpperTorso.add(r15LeftUpperArm);

  const r15LeftShoulderJoint = new THREE.Mesh(jointBallSmallGeo, jointMat);
  r15LeftShoulderJoint.position.set(0.32, -0.05, 0);
  r15LeftUpperArm.add(r15LeftShoulderJoint);

  const r15LeftLowerArm = new THREE.Mesh(r15LowerArmGeo, leftArmMat);
  r15LeftLowerArm.position.set(0, -0.86, 0);
  r15LeftLowerArm.castShadow = true;
  r15LeftUpperArm.add(r15LeftLowerArm);

  const r15LeftElbowJoint = new THREE.Mesh(jointBallSmallGeo, jointMat);
  r15LeftElbowJoint.scale.set(0.95, 0.75, 0.95);
  r15LeftLowerArm.add(r15LeftElbowJoint);

  const r15LeftHand = new THREE.Mesh(r15HandGeo, leftArmMat);
  r15LeftHand.position.set(0, -0.78, 0);
  r15LeftHand.castShadow = true;
  r15LeftLowerArm.add(r15LeftHand);

  // 6–8. Right Arm: UpperArm -> LowerArm -> Hand (holds toolGroup)
  const r15RightUpperArm = new THREE.Mesh(r15UpperArmGeo.clone(), rightArmMat);
  r15RightUpperArm.position.set(currentTorsoType === 'girl' ? 1.36 : 1.48, 1.38, 0);
  r15RightUpperArm.castShadow = true;
  r15UpperTorso.add(r15RightUpperArm);

  const r15RightShoulderJoint = new THREE.Mesh(jointBallSmallGeo, jointMat);
  r15RightShoulderJoint.position.set(-0.32, -0.05, 0);
  r15RightUpperArm.add(r15RightShoulderJoint);

  const r15RightLowerArm = new THREE.Mesh(r15LowerArmGeo.clone(), rightArmMat);
  r15RightLowerArm.position.set(0, -0.86, 0);
  r15RightLowerArm.castShadow = true;
  r15RightUpperArm.add(r15RightLowerArm);

  const r15RightElbowJoint = new THREE.Mesh(jointBallSmallGeo, jointMat);
  r15RightElbowJoint.scale.set(0.95, 0.75, 0.95);
  r15RightLowerArm.add(r15RightElbowJoint);

  const r15RightHand = new THREE.Mesh(r15HandGeo.clone(), rightArmMat);
  r15RightHand.position.set(0, -0.78, 0);
  r15RightHand.castShadow = true;
  r15RightLowerArm.add(r15RightHand);

  // 9–14. Legs: UpperLeg -> LowerLeg -> Foot (world Y = 1.02 down to -0.90)
  const r15UpperLegGeo = new THREE.BoxGeometry(0.96, 0.86, 0.96);
  r15UpperLegGeo.translate(0, -0.43, 0);
  sliceVerticalBoxUVs(r15UpperLegGeo, 0.55, 1.0);

  const r15LowerLegGeo = new THREE.BoxGeometry(0.92, 0.78, 0.92);
  r15LowerLegGeo.translate(0, -0.39, 0);
  sliceVerticalBoxUVs(r15LowerLegGeo, 0.15, 0.55);

  const r15FootGeo = new THREE.BoxGeometry(0.94, 0.28, 1.08);
  r15FootGeo.translate(0, -0.14, 0.04);
  sliceVerticalBoxUVs(r15FootGeo, 0.0, 0.15);

  const r15LeftUpperLeg = new THREE.Mesh(r15UpperLegGeo, leftLegMat);
  r15LeftUpperLeg.position.set(-0.5, 1.02, 0);
  r15LeftUpperLeg.castShadow = true;
  r15Group.add(r15LeftUpperLeg);

  const r15LeftLowerLeg = new THREE.Mesh(r15LowerLegGeo, leftLegMat);
  r15LeftLowerLeg.position.set(0, -0.86, 0);
  r15LeftLowerLeg.castShadow = true;
  r15LeftUpperLeg.add(r15LeftLowerLeg);

  const r15LeftKneeJoint = new THREE.Mesh(jointBallLegGeo, jointMat);
  r15LeftKneeJoint.scale.set(0.95, 0.72, 0.95);
  r15LeftLowerLeg.add(r15LeftKneeJoint);

  const r15LeftFoot = new THREE.Mesh(r15FootGeo, leftLegMat);
  r15LeftFoot.position.set(0, -0.78, 0);
  r15LeftFoot.castShadow = true;
  r15LeftLowerLeg.add(r15LeftFoot);

  const r15RightUpperLeg = new THREE.Mesh(r15UpperLegGeo.clone(), rightLegMat);
  r15RightUpperLeg.position.set(0.5, 1.02, 0);
  r15RightUpperLeg.castShadow = true;
  r15Group.add(r15RightUpperLeg);

  const r15RightLowerLeg = new THREE.Mesh(r15LowerLegGeo.clone(), rightLegMat);
  r15RightLowerLeg.position.set(0, -0.86, 0);
  r15RightLowerLeg.castShadow = true;
  r15RightUpperLeg.add(r15RightLowerLeg);

  const r15RightKneeJoint = new THREE.Mesh(jointBallLegGeo, jointMat);
  r15RightKneeJoint.scale.set(0.95, 0.72, 0.95);
  r15RightLowerLeg.add(r15RightKneeJoint);

  const r15RightFoot = new THREE.Mesh(r15FootGeo.clone(), rightLegMat);
  r15RightFoot.position.set(0, -0.78, 0);
  r15RightFoot.castShadow = true;
  r15RightLowerLeg.add(r15RightFoot);

  let currentRigType: RigType = currentYear >= 2015 && initialColors.rigType === 'r15' ? 'r15' : 'r6';

  function resetR15Pose() {
    r15LowerTorso.position.set(0, 1.02, 0);
    r15LowerTorso.rotation.set(0, 0, 0);
    r15UpperTorso.position.set(0, 0.48, 0);
    r15UpperTorso.rotation.set(0, 0, 0);
    const r15ArmOffsetX = currentTorsoType === 'girl' ? 1.36 : 1.48;
    r15LeftUpperArm.position.set(-r15ArmOffsetX, 1.38, 0);
    r15LeftUpperArm.rotation.set(0, 0, 0);
    r15LeftLowerArm.position.set(0, -0.86, 0);
    r15LeftLowerArm.rotation.set(0, 0, 0);
    r15LeftHand.position.set(0, -0.78, 0);
    r15LeftHand.rotation.set(0, 0, 0);
    r15RightUpperArm.position.set(r15ArmOffsetX, 1.38, 0);
    r15RightUpperArm.rotation.set(0, 0, 0);
    r15RightLowerArm.position.set(0, -0.86, 0);
    r15RightLowerArm.rotation.set(0, 0, 0);
    r15RightHand.position.set(0, -0.78, 0);
    r15RightHand.rotation.set(0, 0, 0);
    r15LeftUpperLeg.position.set(-0.5, 1.02, 0);
    r15LeftUpperLeg.rotation.set(0, 0, 0);
    r15LeftLowerLeg.position.set(0, -0.86, 0);
    r15LeftLowerLeg.rotation.set(0, 0, 0);
    r15LeftFoot.position.set(0, -0.78, 0);
    r15LeftFoot.rotation.set(0, 0, 0);
    r15RightUpperLeg.position.set(0.5, 1.02, 0);
    r15RightUpperLeg.rotation.set(0, 0, 0);
    r15RightLowerLeg.position.set(0, -0.86, 0);
    r15RightLowerLeg.rotation.set(0, 0, 0);
    r15RightFoot.position.set(0, -0.78, 0);
    r15RightFoot.rotation.set(0, 0, 0);
    if (currentRigType === 'r15') {
      head.position.set(0, 2.10, 0);
      head.rotation.set(0, 0, 0);
    }
  }

  function syncTorsoAndDecalLayout() {
    const isGirl = currentTorsoType === 'girl';
    torso.geometry = isGirl ? girlTorsoGeo : classicTorsoGeo;
    r15UpperTorso.geometry = isGirl ? r15UpperTorsoGirlGeo : r15UpperTorsoClassicGeo;
    const armOffsetX = isGirl ? 1.38 : 1.5;
    leftArm.position.x = -armOffsetX;
    rightArm.position.x = armOffsetX;
    const r15ArmOffsetX = isGirl ? 1.36 : 1.48;
    r15LeftUpperArm.position.x = -r15ArmOffsetX;
    r15RightUpperArm.position.x = r15ArmOffsetX;

    if (currentRigType === 'r15') {
      if (isGirl) {
        tshirtDecal.scale.set(0.76, 0.76, 1);
        tshirtDecal.position.set(0, 0.80, 0.515);
      } else {
        tshirtDecal.scale.set(0.94, 0.86, 1);
        tshirtDecal.position.set(0, 0.76, 0.515);
      }
      ugcBackGroup.position.set(0, 0.76, 0);
    } else {
      if (isGirl) {
        tshirtDecal.scale.set(0.82, 0.86, 1);
        tshirtDecal.position.set(0, 0.12, 0.515);
      } else {
        tshirtDecal.scale.set(1, 1, 1);
        tshirtDecal.position.set(0, 0.05, 0.51);
      }
      ugcBackGroup.position.set(0, 0, 0);
    }
  }

  function applyRigType(requestedRig?: RigType) {
    // 2015 R15 is available in 2015 only; 2004–2014 enforce classic R6
    const resolved: RigType = currentYear >= 2015 && requestedRig === 'r15' ? 'r15' : 'r6';
    currentRigType = resolved;
    const isR15 = resolved === 'r15';

    // Show active rig meshes
    torso.visible = !isR15;
    leftArm.visible = !isR15;
    rightArm.visible = !isR15;
    leftLeg.visible = !isR15;
    rightLeg.visible = !isR15;
    r15Group.visible = isR15;

    // Re-parent shared head, clothing decal, UGC accessories & held tool
    if (isR15) {
      r15UpperTorso.add(head);
      head.position.set(0, 2.10, 0);
      head.rotation.set(0, 0, 0);
      r15UpperTorso.add(tshirtDecal);
      r15UpperTorso.add(ugcBackGroup);
      r15LeftUpperArm.add(ugcShoulderGroup);
      ugcShoulderGroup.position.set(0, -0.05, 0);
      r15RightHand.add(toolGroup);
      toolGroup.position.set(0, -0.22, 0.36);
      resetR15Pose();
    } else {
      root.add(head);
      head.position.set(0, currentYear <= 2005 ? 3.74 : 3.60, 0);
      head.rotation.set(0, 0, 0);
      torso.add(tshirtDecal);
      torso.add(ugcBackGroup);
      leftArm.add(ugcShoulderGroup);
      ugcShoulderGroup.position.set(0, 0, 0);
      rightArm.add(toolGroup);
      toolGroup.position.set(0, -1.8, 0.4);
    }
    syncTorsoAndDecalLayout();
  }

  // Function to build procedural hats
  function buildHat(hatId?: string) {
    // Clear existing
    while (hatGroup.children.length > 0) {
      const child = hatGroup.children[0];
      hatGroup.remove(child);
    }
    if (!hatId) return;

    if (hatId === 'bc_hardhat' || hatId === 'tbc_hardhat' || hatId === 'obc_hardhat') {
      const isTbc = hatId === 'tbc_hardhat';
      const isObc = hatId === 'obc_hardhat';
      const hardhat = new THREE.Group();

      const shellColor = isObc ? '#111419' : isTbc ? '#1c1f24' : '#e6c800';
      const accentColor = isObc ? '#dc2626' : isTbc ? '#ff6a00' : '#e6c800';
      const trimColor = isObc ? '#eab308' : isTbc ? '#ff8c24' : '#e6c800';

      const shellMat = new THREE.MeshStandardMaterial({
        color: shellColor,
        roughness: isObc || isTbc ? 0.25 : 0.3,
        metalness: isObc ? 0.25 : 0.1
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.25,
        metalness: isObc ? 0.2 : 0.1
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: trimColor,
        roughness: 0.2,
        metalness: isObc ? 0.65 : 0.15
      });

      // Dome
      const domeGeo = new THREE.SphereGeometry(0.72, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const dome = new THREE.Mesh(domeGeo, shellMat);
      dome.position.set(0, 0.55, 0);
      hardhat.add(dome);

      // Brim
      const brimGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.1, 16);
      const brim = new THREE.Mesh(brimGeo, isTbc || isObc ? accentMat : shellMat);
      brim.position.set(0, 0.56, 0.1);
      hardhat.add(brim);

      // Central Ridge
      const ridgeGeo = new THREE.BoxGeometry(0.2, 0.25, 1.3);
      const ridge = new THREE.Mesh(ridgeGeo, accentMat);
      ridge.position.set(0, 0.9, 0);
      hardhat.add(ridge);

      if (isTbc || isObc) {
        // Side speed stripes / trim band
        const stripeGeo = new THREE.CylinderGeometry(0.735, 0.735, 0.08, 16);
        const stripe = new THREE.Mesh(stripeGeo, trimMat);
        stripe.position.set(0, 0.63, 0);
        hardhat.add(stripe);

        // Front crest plate
        const crestGeo = new THREE.BoxGeometry(0.32, 0.22, 0.08);
        const crest = new THREE.Mesh(crestGeo, trimMat);
        crest.position.set(0, 0.84, 0.68);
        hardhat.add(crest);
      }

      hatGroup.add(hardhat);
    } else if (hatId === 'fedora' || hatId === 'sparkle_fedora') {
      // Classic Fedora
      const isSparkle = hatId === 'sparkle_fedora';
      const fedora = new THREE.Group();
      const fedoraColor = isSparkle ? '#1a75ff' : '#222222';
      const bandColor = isSparkle ? '#ffffff' : '#dddddd';

      const fedoraMat = new THREE.MeshStandardMaterial({
        color: fedoraColor,
        roughness: isSparkle ? 0.2 : 0.6,
        metalness: isSparkle ? 0.4 : 0.05
      });
      const bandMat = new THREE.MeshStandardMaterial({ color: bandColor, roughness: 0.5 });

      // Crown
      const crownGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.55, 16);
      const crown = new THREE.Mesh(crownGeo, fedoraMat);
      crown.position.set(0, 0.85, -0.05);
      fedora.add(crown);

      // Brim
      const brimGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.06, 20);
      const brim = new THREE.Mesh(brimGeo, fedoraMat);
      brim.position.set(0, 0.6, 0);
      brim.rotation.x = 0.05;
      fedora.add(brim);

      // Band
      const bandGeo = new THREE.CylinderGeometry(0.66, 0.66, 0.12, 16);
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.position.set(0, 0.68, -0.05);
      fedora.add(band);

      hatGroup.add(fedora);
    } else if (hatId === 'domino_crown') {
      // Domino Crown
      const crown = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.2, metalness: 0.3 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: '#00dd88', roughness: 0.3 });

      // Base band
      const baseGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.35, 16);
      const base = new THREE.Mesh(baseGeo, goldMat);
      base.position.set(0, 0.75, 0);
      crown.add(base);

      // Spikes/points
      for (let i = 0; i < 4; i++) {
        const spikeGeo = new THREE.ConeGeometry(0.2, 0.6, 4);
        const spike = new THREE.Mesh(spikeGeo, whiteMat);
        const angle = (i * Math.PI) / 2;
        spike.position.set(Math.cos(angle) * 0.65, 1.15, Math.sin(angle) * 0.65);
        crown.add(spike);
      }

      hatGroup.add(crown);
    } else if (hatId === 'valkyrie_helm') {
      // Valkyrie Helm with glorious wings!
      const valk = new THREE.Group();
      const helmMat = new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.3, metalness: 0.7 });
      const wingMat = new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.4 });

      // Helmet cap
      const capGeo = new THREE.SphereGeometry(0.72, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6);
      const cap = new THREE.Mesh(capGeo, helmMat);
      cap.position.set(0, 0.65, 0);
      valk.add(cap);

      // Left Wing
      const wingGeo = new THREE.BoxGeometry(0.08, 1.2, 0.6);
      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.position.set(-0.75, 1.2, 0);
      leftWing.rotation.z = -0.3;
      leftWing.rotation.y = 0.2;
      valk.add(leftWing);

      // Right Wing
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightWing.position.set(0.75, 1.2, 0);
      rightWing.rotation.z = 0.3;
      rightWing.rotation.y = -0.2;
      valk.add(rightWing);

      hatGroup.add(valk);
    } else if (hatId === 'classic_tophat') {
      // Top Hat
      const topHat = new THREE.Group();
      const hatMat = new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.5 });
      const redBandMat = new THREE.MeshStandardMaterial({ color: '#c4281c', roughness: 0.5 });

      // Tall cylinder
      const cylGeo = new THREE.CylinderGeometry(0.55, 0.58, 1.2, 16);
      const cyl = new THREE.Mesh(cylGeo, hatMat);
      cyl.position.set(0, 1.2, 0);
      topHat.add(cyl);

      // Brim
      const brimGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16);
      const brim = new THREE.Mesh(brimGeo, hatMat);
      brim.position.set(0, 0.62, 0);
      topHat.add(brim);

      // Red band
      const bandGeo = new THREE.CylinderGeometry(0.59, 0.59, 0.15, 16);
      const band = new THREE.Mesh(bandGeo, redBandMat);
      band.position.set(0, 0.72, 0);
      topHat.add(band);

      hatGroup.add(topHat);
    } else if (hatId === 'teapot_hat') {
      // Whistling Teapot
      const teapot = new THREE.Group();
      const potMat = new THREE.MeshStandardMaterial({ color: '#ff6600', roughness: 0.2, metalness: 0.2 });

      // Body
      const bodyGeo = new THREE.CylinderGeometry(0.5, 0.6, 0.7, 12);
      const body = new THREE.Mesh(bodyGeo, potMat);
      body.position.set(0, 0.95, 0);
      teapot.add(body);

      // Spout
      const spoutGeo = new THREE.CylinderGeometry(0.12, 0.18, 0.5, 8);
      const spout = new THREE.Mesh(spoutGeo, potMat);
      spout.position.set(0.55, 1.1, 0);
      spout.rotation.z = -0.8;
      teapot.add(spout);

      // Handle
      const handleGeo = new THREE.TorusGeometry(0.28, 0.08, 6, 12, Math.PI);
      const handle = new THREE.Mesh(handleGeo, potMat);
      handle.position.set(-0.55, 0.95, 0);
      handle.rotation.z = Math.PI / 2;
      teapot.add(handle);

      hatGroup.add(teapot);
    } else if (hatId === 'clockwork_shades') {
      // Clockwork Shades on eyes
      const shades = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({ color: '#ffaa00', roughness: 0.3, metalness: 0.7 });
      const lensMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.1 });

      const lensGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12);
      lensGeo.rotateX(Math.PI / 2);

      const leftLens = new THREE.Mesh(lensGeo, lensMat);
      leftLens.position.set(-0.35, 0.08, 0.65);
      shades.add(leftLens);

      const rightLens = new THREE.Mesh(lensGeo, lensMat);
      rightLens.position.set(0.35, 0.08, 0.65);
      shades.add(rightLens);

      const bridgeGeo = new THREE.BoxGeometry(0.35, 0.06, 0.06);
      const bridge = new THREE.Mesh(bridgeGeo, goldMat);
      bridge.position.set(0, 0.08, 0.65);
      shades.add(bridge);

      hatGroup.add(shades);
    } else if (hatId === 'red_baseball_cap') {
      // Classic ROBLOX 'R' Red Baseball Cap
      const cap = new THREE.Group();
      const redMat = new THREE.MeshStandardMaterial({ color: '#c4281c', roughness: 0.45 });
      const emblemMat = new THREE.MeshStandardMaterial({
        map: getCapEmblemTexture(),
        roughness: 0.35
      });

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
        redMat
      );
      dome.position.set(0, 0.48, 0);
      cap.add(dome);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.72), redMat);
      visor.position.set(0, 0.5, 0.65);
      visor.rotation.x = 0.08;
      cap.add(visor);

      const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.08), emblemMat);
      emblem.position.set(0, 0.74, 0.58);
      cap.add(emblem);

      hatGroup.add(cap);
    } else if (hatId === 'guest_cap' || hatId === 'guest_wife_cap' || hatId === 'girl_guest_cap' || hatId === 'girl_guest_hair') {
      const buildGirlGuestHair = (withBowAndCrown: boolean): THREE.Group => {
        const hairGrp = new THREE.Group();
        const hairMat = new THREE.MeshStandardMaterial({ color: '#2d1b12', roughness: 0.52 });
        const highlightMat = new THREE.MeshStandardMaterial({ color: '#3c2518', roughness: 0.48 });
        const pinkBowMat = new THREE.MeshStandardMaterial({ color: '#ff66cc', roughness: 0.35 });

        if (withBowAndCrown) {
          // Full top scalp cap when worn without baseball cap
          const scalp = new THREE.Mesh(
            new THREE.SphereGeometry(0.67, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
            hairMat
          );
          scalp.position.set(0, 0.24, -0.02);
          hairGrp.add(scalp);

          // Pink ribbon bow on top
          const bowCenter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.16), pinkBowMat);
          bowCenter.position.set(0.32, 0.72, 0.22);
          hairGrp.add(bowCenter);

          const bowLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), pinkBowMat);
          bowLeft.position.set(0.14, 0.76, 0.22);
          bowLeft.rotation.z = 0.25;
          hairGrp.add(bowLeft);

          const bowRight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), pinkBowMat);
          bowRight.position.set(0.5, 0.76, 0.22);
          bowRight.rotation.z = -0.25;
          hairGrp.add(bowRight);
        }

        // Front side-swept bangs framing face cleanly above eyes
        const bangLeft = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.22), highlightMat);
        bangLeft.position.set(-0.26, 0.44, 0.52);
        bangLeft.rotation.z = 0.18;
        hairGrp.add(bangLeft);

        const bangRight = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.22), highlightMat);
        bangRight.position.set(0.3, 0.44, 0.52);
        bangRight.rotation.z = -0.18;
        hairGrp.add(bangRight);

        // Left & right long shoulder-framing locks
        const sideLockGeo = new THREE.BoxGeometry(0.28, 1.55, 0.48);
        const leftLock = new THREE.Mesh(sideLockGeo, hairMat);
        leftLock.position.set(-0.62, -0.24, 0.12);
        leftLock.rotation.z = 0.06;
        hairGrp.add(leftLock);

        const rightLock = new THREE.Mesh(sideLockGeo, hairMat);
        rightLock.position.set(0.62, -0.24, 0.12);
        rightLock.rotation.z = -0.06;
        hairGrp.add(rightLock);

        // Back cascading layered Girl Guest hair
        const backUpper = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.35, 0.42), hairMat);
        backUpper.position.set(0, -0.12, -0.52);
        hairGrp.add(backUpper);

        const backLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.15, 0.36), highlightMat);
        backLower.position.set(0, -1.05, -0.58);
        backLower.rotation.x = 0.08;
        hairGrp.add(backLower);

        return hairGrp;
      };

      if (hatId === 'girl_guest_hair') {
        hatGroup.add(buildGirlGuestHair(true));
      } else {
        // Classic Guest Caps (Boy Red, Guest Wife Pink Bow, or Girl Guest Cap + Long Hair)
        const isGirl = hatId === 'girl_guest_cap';
        const isWife = hatId === 'guest_wife_cap';
        const isPink = isGirl || isWife;
        const accentHex = isPink ? '#ff66cc' : '#c4281c';
        const cap = new THREE.Group();
        const crownMat = new THREE.MeshStandardMaterial({
          color: isGirl ? '#1e1b24' : '#15181e',
          roughness: 0.42
        });
        const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 });
        const emblemMat = new THREE.MeshStandardMaterial({
          map: isPink ? getPinkCapEmblemTexture() : getCapEmblemTexture(),
          roughness: 0.35
        });

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.68, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
          crownMat
        );
        dome.position.set(0, 0.48, 0);
        cap.add(dome);

        if (isGirl) {
          const band = new THREE.Mesh(
            new THREE.CylinderGeometry(0.685, 0.685, 0.08, 18),
            accentMat
          );
          band.position.set(0, 0.53, 0);
          cap.add(band);
        }

        if (isPink) {
          // Classic Girl Guest flowing hair tucked neatly under the cap
          cap.add(buildGirlGuestHair(false));
        }

        const topButton = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 10), accentMat);
        topButton.position.set(0, 1.16, 0);
        cap.add(topButton);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.72), accentMat);
        visor.position.set(0, 0.5, 0.65);
        visor.rotation.x = 0.08;
        cap.add(visor);

        const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.08), emblemMat);
        emblem.position.set(0, 0.74, 0.58);
        cap.add(emblem);

        if (isPink) {
          const bowCenter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), accentMat);
          bowCenter.position.set(0.66, 0.72, 0.1);
          cap.add(bowCenter);

          const bowWing1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.28), accentMat);
          bowWing1.position.set(0.68, 0.78, 0.26);
          bowWing1.rotation.x = 0.35;
          cap.add(bowWing1);

          const bowWing2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.28), accentMat);
          bowWing2.position.set(0.68, 0.78, -0.06);
          bowWing2.rotation.x = -0.35;
          cap.add(bowWing2);
        }

        hatGroup.add(cap);
      }
    } else if (hatId === 'guest_wife_hair') {
      // Classic 2011–2015 Guest Wife Hair: voluminous chestnut waves, hot-pink headband, side bow & high ponytail
      const wifeHair = new THREE.Group();
      const baseMat = new THREE.MeshStandardMaterial({ color: '#351c17', roughness: 0.46 });
      const waveMat = new THREE.MeshStandardMaterial({ color: '#4c2921', roughness: 0.44 });
      const headbandMat = new THREE.MeshStandardMaterial({ color: '#ff4db8', roughness: 0.32 });
      const trimMat = new THREE.MeshStandardMaterial({ color: '#ffe6f5', roughness: 0.3 });

      // Full sculpted crown scalp
      const scalp = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
        baseMat
      );
      scalp.position.set(0, 0.25, -0.02);
      wifeHair.add(scalp);

      // Hot-pink headband & subtle pearl trim arcing across top of head
      const headband = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.075, 10, 24, Math.PI * 1.08),
        headbandMat
      );
      headband.position.set(0, 0.3, 0.14);
      headband.rotation.z = -0.04;
      wifeHair.add(headband);

      const bandAccent = new THREE.Mesh(
        new THREE.TorusGeometry(0.69, 0.025, 8, 24, Math.PI * 0.98),
        trimMat
      );
      bandAccent.position.set(0, 0.31, 0.15);
      wifeHair.add(bandAccent);

      // Side ribbon bow perched on right side of headband
      const bowKnot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.15), trimMat);
      bowKnot.position.set(0.58, 0.62, 0.2);
      wifeHair.add(bowKnot);

      const bowUpper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.12), headbandMat);
      bowUpper.position.set(0.56, 0.78, 0.22);
      bowUpper.rotation.z = -0.45;
      wifeHair.add(bowUpper);

      const bowLower = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.12), headbandMat);
      bowLower.position.set(0.72, 0.52, 0.18);
      bowLower.rotation.z = 0.35;
      wifeHair.add(bowLower);

      // Asymmetric swept bangs framing forehead cleanly above face
      const sweepLeft = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.25, 0.24), waveMat);
      sweepLeft.position.set(-0.22, 0.44, 0.53);
      sweepLeft.rotation.z = 0.22;
      wifeHair.add(sweepLeft);

      const sweepRight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.22), baseMat);
      sweepRight.position.set(0.36, 0.45, 0.52);
      sweepRight.rotation.z = -0.22;
      wifeHair.add(sweepRight);

      // Shoulder-framing front locks
      const sideLockGeo = new THREE.BoxGeometry(0.26, 1.48, 0.44);
      const leftLock = new THREE.Mesh(sideLockGeo, baseMat);
      leftLock.position.set(-0.63, -0.22, 0.14);
      leftLock.rotation.z = 0.07;
      wifeHair.add(leftLock);

      const rightLock = new THREE.Mesh(sideLockGeo, waveMat);
      rightLock.position.set(0.63, -0.22, 0.14);
      rightLock.rotation.z = -0.07;
      wifeHair.add(rightLock);

      // Back hair drape
      const backDrape = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.25, 0.38), baseMat);
      backDrape.position.set(0, -0.1, -0.5);
      wifeHair.add(backDrape);

      // High ponytail scrunchy + cascading wavy tail
      const scrunchy = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), headbandMat);
      scrunchy.position.set(0, 0.42, -0.68);
      scrunchy.rotation.x = Math.PI * 0.42;
      wifeHair.add(scrunchy);

      const tailUpper = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.92, 0.42), waveMat);
      tailUpper.position.set(0, 0.02, -0.84);
      tailUpper.rotation.x = 0.18;
      wifeHair.add(tailUpper);

      const tailLower = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.36), baseMat);
      tailLower.position.set(0, -0.86, -0.94);
      tailLower.rotation.x = 0.1;
      wifeHair.add(tailLower);

      hatGroup.add(wifeHair);
    } else if (hatId === 'pal_hair') {
      // Classic 2014 Pal Hair: sandy blonde swept spikes
      const palGrp = new THREE.Group();
      const blondeMat = new THREE.MeshStandardMaterial({ color: '#c99846', roughness: 0.5 });
      const highlightMat = new THREE.MeshStandardMaterial({ color: '#dfb15c', roughness: 0.45 });

      const scalp = new THREE.Mesh(
        new THREE.SphereGeometry(0.66, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
        blondeMat
      );
      scalp.position.set(0, 0.28, -0.02);
      palGrp.add(scalp);

      // Swept front tufts
      const tuftPositions: [number, number, number, number, number][] = [
        [-0.36, 0.56, 0.42, 0.35, 0.25],
        [-0.08, 0.62, 0.46, 0.12, 0.32],
        [0.24, 0.6, 0.44, -0.18, 0.28],
        [0.44, 0.52, 0.34, -0.4, 0.2]
      ];
      tuftPositions.forEach(([x, y, z, rz, rx], i) => {
        const tuft = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.55, 6),
          i % 2 === 0 ? highlightMat : blondeMat
        );
        tuft.position.set(x, y, z);
        tuft.rotation.set(rx + 0.55, 0, rz);
        palGrp.add(tuft);
      });

      // Top & back messy spikes
      const backSpikes: [number, number, number, number][] = [
        [-0.45, 0.52, -0.32, 0.5],
        [0, 0.72, -0.25, 0],
        [0.45, 0.52, -0.32, -0.5],
        [-0.32, 0.16, -0.56, 0.35],
        [0.32, 0.16, -0.56, -0.35]
      ];
      backSpikes.forEach(([x, y, z, rz]) => {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 6), blondeMat);
        spike.position.set(x, y, z);
        spike.rotation.set(-0.65, 0, rz);
        palGrp.add(spike);
      });

      const backCover = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.3), blondeMat);
      backCover.position.set(0, 0.12, -0.52);
      palGrp.add(backCover);

      hatGroup.add(palGrp);
    } else if (hatId === 'beautiful_hair' || hatId === 'red_shaggy') {
      // Classic 2009–2010 Spiky Swoop Hair (Beautiful Hair or Red Shaggy)
      const isShaggy = hatId === 'red_shaggy';
      const spikyGrp = new THREE.Group();
      const baseMat = new THREE.MeshStandardMaterial({
        color: isShaggy ? '#8f2518' : '#231712',
        roughness: 0.48
      });
      const tipMat = new THREE.MeshStandardMaterial({
        color: isShaggy ? '#b33824' : '#38251d',
        roughness: 0.44
      });

      const scalp = new THREE.Mesh(
        new THREE.SphereGeometry(0.67, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        baseMat
      );
      scalp.position.set(0, 0.27, -0.02);
      spikyGrp.add(scalp);

      // Iconic asymmetrical front swoop bangs
      const swoopMain = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.26, 0.24), tipMat);
      swoopMain.position.set(-0.14, 0.45, 0.53);
      swoopMain.rotation.z = 0.22;
      spikyGrp.add(swoopMain);

      const swoopTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 5), tipMat);
      swoopTip.position.set(0.35, 0.36, 0.56);
      swoopTip.rotation.z = -1.15;
      spikyGrp.add(swoopTip);

      // Radial crown & back spikes
      const spikeCount = isShaggy ? 11 : 9;
      for (let i = 0; i < spikeCount; i++) {
        const angle = (i / spikeCount) * Math.PI * 2;
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, isShaggy ? 0.72 : 0.62, 6),
          i % 2 === 0 ? tipMat : baseMat
        );
        spike.position.set(Math.cos(angle) * 0.56, 0.48 + (i % 3) * 0.12, Math.sin(angle) * 0.56);
        spike.rotation.z = -Math.cos(angle) * 0.85;
        spike.rotation.x = Math.sin(angle) * 0.85;
        spikyGrp.add(spike);
      }

      // Sideburns & shaggy neck locks
      const sideGeo = new THREE.BoxGeometry(0.22, 0.85, 0.34);
      const leftSide = new THREE.Mesh(sideGeo, baseMat);
      leftSide.position.set(-0.62, -0.02, 0.08);
      spikyGrp.add(leftSide);

      const rightSide = new THREE.Mesh(sideGeo, baseMat);
      rightSide.position.set(0.62, -0.02, 0.08);
      spikyGrp.add(rightSide);

      const backShag = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.95, 0.36), baseMat);
      backShag.position.set(0, -0.04, -0.52);
      spikyGrp.add(backShag);

      hatGroup.add(spikyGrp);
    } else if (hatId === 'golden_princess_hair') {
      // Classic 2011 Long Golden Blonde Hair
      const blondeHair = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({ color: '#eab84e', roughness: 0.45 });
      const lightGoldMat = new THREE.MeshStandardMaterial({ color: '#f7d176', roughness: 0.42 });

      const scalp = new THREE.Mesh(
        new THREE.SphereGeometry(0.67, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        goldMat
      );
      scalp.position.set(0, 0.25, -0.02);
      blondeHair.add(scalp);

      const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.22), lightGoldMat);
      bangL.position.set(-0.28, 0.44, 0.52);
      bangL.rotation.z = 0.2;
      blondeHair.add(bangL);

      const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.22), lightGoldMat);
      bangR.position.set(0.28, 0.44, 0.52);
      bangR.rotation.z = -0.2;
      blondeHair.add(bangR);

      const lockGeo = new THREE.BoxGeometry(0.28, 1.56, 0.46);
      const leftLock = new THREE.Mesh(lockGeo, goldMat);
      leftLock.position.set(-0.62, -0.24, 0.12);
      leftLock.rotation.z = 0.06;
      blondeHair.add(leftLock);

      const rightLock = new THREE.Mesh(lockGeo, goldMat);
      rightLock.position.set(0.62, -0.24, 0.12);
      rightLock.rotation.z = -0.06;
      blondeHair.add(rightLock);

      const backUpper = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.32, 0.4), goldMat);
      backUpper.position.set(0, -0.1, -0.52);
      blondeHair.add(backUpper);

      const backLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.12, 0.36), lightGoldMat);
      backLower.position.set(0, -1.04, -0.58);
      backLower.rotation.x = 0.08;
      blondeHair.add(backLower);

      hatGroup.add(blondeHair);
    } else if (hatId === 'traffic_cone') {
      // Iconic Orange Traffic Cone
      const coneGrp = new THREE.Group();
      const orangeMat = new THREE.MeshStandardMaterial({ color: '#ff6600', roughness: 0.35 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 1.35), orangeMat);
      base.position.set(0, 0.62, 0);
      coneGrp.add(base);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.45, 16), orangeMat);
      cone.position.set(0, 1.35, 0);
      coneGrp.add(cone);

      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 16), stripeMat);
      stripe.position.set(0, 1.25, 0);
      coneGrp.add(stripe);

      hatGroup.add(coneGrp);
    } else if (hatId === 'wizard_hat') {
      // Mystic Wizard Hat
      const wiz = new THREE.Group();
      const blueMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.4 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.25, metalness: 0.4 });

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.08, 20), blueMat);
      brim.position.set(0, 0.58, 0);
      wiz.add(brim);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.68, 0.16, 18), goldMat);
      band.position.set(0, 0.68, 0);
      wiz.add(band);

      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.6, 16), blueMat);
      spire.position.set(0, 1.42, -0.05);
      spire.rotation.x = -0.14;
      wiz.add(spire);

      hatGroup.add(wiz);
    } else if (hatId === 'viking_helm') {
      // Forged Steel Viking Horned Helmet
      const viking = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.3, metalness: 0.7 });
      const hornMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.4 });

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        steelMat
      );
      dome.position.set(0, 0.54, 0);
      viking.add(dome);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.16, 16), steelMat);
      rim.position.set(0, 0.56, 0);
      viking.add(rim);

      const hornGeo = new THREE.ConeGeometry(0.16, 0.85, 10);
      const leftHorn = new THREE.Mesh(hornGeo, hornMat);
      leftHorn.position.set(-0.78, 0.92, 0);
      leftHorn.rotation.z = 0.75;
      viking.add(leftHorn);

      const rightHorn = new THREE.Mesh(hornGeo, hornMat);
      rightHorn.position.set(0.78, 0.92, 0);
      rightHorn.rotation.z = -0.75;
      viking.add(rightHorn);

      hatGroup.add(viking);
    } else {
      // Custom uploaded Hat or Hair (2008-2015)
      const customHat = getCustomAssetById(hatId);
      if (customHat) {
        const texMap = customHat.imageDataUrl
          ? getDataUrlTexture(`cust_${customHat.category}_${customHat.id}`, customHat.imageDataUrl, 256, false)
          : null;
        const primaryMat = new THREE.MeshStandardMaterial({
          map: texMap,
          color: texMap ? '#ffffff' : customHat.primaryColor,
          roughness: 0.42
        });
        const accentMat = new THREE.MeshStandardMaterial({
          color: customHat.accentColor,
          roughness: 0.35
        });

        if (customHat.category === 'hair') {
          const style = customHat.hairStyle || 'spiky';
          if (style !== 'spiky' && style !== 'long' && style !== 'pal' && style !== 'ponytail') {
            hatGroup.add(buildProceduralHair(style, primaryMat, accentMat));
          } else {
            const hairGrp = new THREE.Group();
            const scalp = new THREE.Mesh(
              new THREE.SphereGeometry(0.67, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
              primaryMat
            );
            scalp.position.set(0, 0.25, -0.02);
            hairGrp.add(scalp);

          if (style === 'long') {
            const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.22), accentMat);
            bangL.position.set(-0.28, 0.44, 0.52);
            bangL.rotation.z = 0.2;
            hairGrp.add(bangL);
            const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.22), accentMat);
            bangR.position.set(0.28, 0.44, 0.52);
            bangR.rotation.z = -0.2;
            hairGrp.add(bangR);

            const lockGeo = new THREE.BoxGeometry(0.28, 1.56, 0.46);
            const lLock = new THREE.Mesh(lockGeo, primaryMat);
            lLock.position.set(-0.62, -0.24, 0.12);
            lLock.rotation.z = 0.06;
            hairGrp.add(lLock);
            const rLock = new THREE.Mesh(lockGeo, primaryMat);
            rLock.position.set(0.62, -0.24, 0.12);
            rLock.rotation.z = -0.06;
            hairGrp.add(rLock);

            const backUpper = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.32, 0.4), primaryMat);
            backUpper.position.set(0, -0.1, -0.52);
            hairGrp.add(backUpper);
            const backLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.12, 0.36), primaryMat);
            backLower.position.set(0, -1.04, -0.58);
            backLower.rotation.x = 0.08;
            hairGrp.add(backLower);
          } else if (style === 'ponytail') {
            const band = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.065, 8, 22, Math.PI * 1.05), accentMat);
            band.position.set(0, 0.3, 0.14);
            hairGrp.add(band);
            const scrunchy = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), accentMat);
            scrunchy.position.set(0, 0.42, -0.68);
            scrunchy.rotation.x = Math.PI * 0.42;
            hairGrp.add(scrunchy);
            const tail = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.4, 0.4), primaryMat);
            tail.position.set(0, -0.25, -0.84);
            tail.rotation.x = 0.14;
            hairGrp.add(tail);
          } else if (style === 'pal') {
            for (let i = 0; i < 4; i++) {
              const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 6), i % 2 === 0 ? accentMat : primaryMat);
              tuft.position.set(-0.34 + i * 0.24, 0.58, 0.42);
              tuft.rotation.set(0.75, 0, (1.5 - i) * 0.2);
              hairGrp.add(tuft);
            }
            const backCover = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.32), primaryMat);
            backCover.position.set(0, 0.1, -0.52);
            hairGrp.add(backCover);
          } else {
            // Spiky hair default
            const swoop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.24), accentMat);
            swoop.position.set(-0.12, 0.45, 0.53);
            swoop.rotation.z = 0.2;
            hairGrp.add(swoop);
            for (let i = 0; i < 9; i++) {
              const angle = (i / 9) * Math.PI * 2;
              const spike = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.66, 6), i % 2 === 0 ? accentMat : primaryMat);
              spike.position.set(Math.cos(angle) * 0.55, 0.52 + (i % 2) * 0.1, Math.sin(angle) * 0.55);
              spike.rotation.z = -Math.cos(angle) * 0.85;
              spike.rotation.x = Math.sin(angle) * 0.85;
              hairGrp.add(spike);
            }
            const backShag = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.92, 0.34), primaryMat);
            backShag.position.set(0, -0.02, -0.52);
            hairGrp.add(backShag);
          }
          hatGroup.add(hairGrp);
          }
        } else if (customHat.category === 'hat') {
          const style = customHat.hatStyle || 'cap';
          if (
            style !== 'cap' &&
            style !== 'tophat' &&
            style !== 'fedora' &&
            style !== 'hardhat' &&
            style !== 'crown' &&
            style !== 'cone'
          ) {
            hatGroup.add(buildProceduralHat(style, primaryMat, accentMat));
          } else {
          const hatGrp = new THREE.Group();
          if (style === 'tophat') {
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 1.2, 16), primaryMat);
            cyl.position.set(0, 1.2, 0);
            hatGrp.add(cyl);
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16), primaryMat);
            brim.position.set(0, 0.62, 0);
            hatGrp.add(brim);
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.59, 0.15, 16), accentMat);
            band.position.set(0, 0.72, 0);
            hatGrp.add(band);
          } else if (style === 'fedora') {
            const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.55, 16), primaryMat);
            crown.position.set(0, 0.85, -0.05);
            hatGrp.add(crown);
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.06, 20), primaryMat);
            brim.position.set(0, 0.6, 0);
            hatGrp.add(brim);
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.12, 16), accentMat);
            band.position.set(0, 0.68, -0.05);
            hatGrp.add(band);
          } else if (style === 'hardhat') {
            const dome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), primaryMat);
            dome.position.set(0, 0.55, 0);
            hatGrp.add(dome);
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.1, 16), accentMat);
            brim.position.set(0, 0.56, 0.1);
            hatGrp.add(brim);
            const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 1.3), accentMat);
            ridge.position.set(0, 0.9, 0);
            hatGrp.add(ridge);
          } else if (style === 'crown') {
            const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.35, 16), primaryMat);
            base.position.set(0, 0.75, 0);
            hatGrp.add(base);
            for (let i = 0; i < 5; i++) {
              const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 4), accentMat);
              const a = (i / 5) * Math.PI * 2;
              spike.position.set(Math.cos(a) * 0.62, 1.12, Math.sin(a) * 0.62);
              hatGrp.add(spike);
            }
          } else if (style === 'cone') {
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 1.32), primaryMat);
            base.position.set(0, 0.62, 0);
            hatGrp.add(base);
            const cone = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.45, 16), primaryMat);
            cone.position.set(0, 1.35, 0);
            hatGrp.add(cone);
            const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 16), accentMat);
            stripe.position.set(0, 1.25, 0);
            hatGrp.add(stripe);
          } else {
            // Classic Cap
            const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), primaryMat);
            dome.position.set(0, 0.48, 0);
            hatGrp.add(dome);
            const visor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.72), accentMat);
            visor.position.set(0, 0.5, 0.65);
            visor.rotation.x = 0.08;
            hatGrp.add(visor);
            const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 10), accentMat);
            btn.position.set(0, 1.16, 0);
            hatGrp.add(btn);
          }
          hatGroup.add(hatGrp);
          }
        }
      }
    }
  }

  function makeFaceMaterials(faces: BoxFaceTextures): THREE.MeshStandardMaterial[] {
    const mk = (map: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map,
        color: '#ffffff',
        roughness: 0.35,
        metalness: 0.05
      });
    return [
      mk(faces.px),
      mk(faces.nx),
      mk(faces.py),
      mk(faces.ny),
      mk(faces.pz),
      mk(faces.nz)
    ];
  }

  let activeCustomShirtMatKey = '';

  function disposeFaceMatArray(mat: THREE.Material | THREE.Material[]) {
    if (Array.isArray(mat)) {
      mat.forEach(m => m.dispose());
    }
  }

  function setUpperBodySingleMaterials() {
    if (torso.material !== torsoMat) {
      disposeFaceMatArray(torso.material);
      torso.material = torsoMat;
      r15UpperTorso.material = torsoMat;
      r15LowerTorso.material = torsoMat;
    }
    if (leftArm.material !== leftArmMat) {
      disposeFaceMatArray(leftArm.material);
      leftArm.material = leftArmMat;
      r15LeftUpperArm.material = leftArmMat;
      r15LeftLowerArm.material = leftArmMat;
      r15LeftHand.material = leftArmMat;
    }
    if (rightArm.material !== rightArmMat) {
      disposeFaceMatArray(rightArm.material);
      rightArm.material = rightArmMat;
      r15RightUpperArm.material = rightArmMat;
      r15RightLowerArm.material = rightArmMat;
      r15RightHand.material = rightArmMat;
    }
    activeCustomShirtMatKey = '';
  }

  function applyClothing(
    shirtId?: string,
    tshirtId?: string,
    pantsId?: string,
    torsoColor?: string,
    leftLegColor?: string,
    rightLegColor?: string,
    leftArmColor?: string,
    rightArmColor?: string
  ) {
    const resolvedTorsoCol = torsoColor || initialColors.torso;
    const resolvedLeftArmCol = leftArmColor || initialColors.leftArm;
    const resolvedRightArmCol = rightArmColor || initialColors.rightArm;
    const customShirt = shirtId ? getCustomAssetById(shirtId) : undefined;

    if (shirtId && customShirt && customShirt.category === 'shirt' && customShirt.imageDataUrl) {
      // Full upper-body mapping (Torso + Left Arm + Right Arm) — never touches Left/Right Leg
      const key = `${customShirt.id}_${customShirt.imageDataUrl.length}_${customShirt.imageDataUrl.slice(-16)}_${resolvedTorsoCol}_${resolvedLeftArmCol}_${resolvedRightArmCol}`;
      if (activeCustomShirtMatKey !== key) {
        setUpperBodySingleMaterials();
        const faceTex = getCustomShirtFaceTextures(
          customShirt.id,
          customShirt.imageDataUrl,
          resolvedTorsoCol,
          resolvedLeftArmCol,
          resolvedRightArmCol
        );
        const torsoMats = makeFaceMaterials(faceTex.torso);
        const leftArmMats = makeFaceMaterials(faceTex.leftArm);
        const rightArmMats = makeFaceMaterials(faceTex.rightArm);
        (torso as THREE.Mesh).material = torsoMats;
        (r15UpperTorso as THREE.Mesh).material = torsoMats;
        (r15LowerTorso as THREE.Mesh).material = torsoMats;
        (leftArm as THREE.Mesh).material = leftArmMats;
        (r15LeftUpperArm as THREE.Mesh).material = leftArmMats;
        (r15LeftLowerArm as THREE.Mesh).material = leftArmMats;
        (r15LeftHand as THREE.Mesh).material = leftArmMats;
        (rightArm as THREE.Mesh).material = rightArmMats;
        (r15RightUpperArm as THREE.Mesh).material = rightArmMats;
        (r15RightLowerArm as THREE.Mesh).material = rightArmMats;
        (r15RightHand as THREE.Mesh).material = rightArmMats;
        activeCustomShirtMatKey = key;
      }
      torsoMat.map = null;
      torsoMat.color.set(resolvedTorsoCol);
      leftArmMat.color.set(resolvedLeftArmCol);
      rightArmMat.color.set(resolvedRightArmCol);
    } else if (shirtId) {
      setUpperBodySingleMaterials();
      torsoMat.map = getShirtTexture(shirtId);
      torsoMat.color.set('#ffffff');
      if (customShirt && customShirt.category === 'shirt') {
        leftArmMat.color.set(customShirt.primaryColor);
        rightArmMat.color.set(customShirt.primaryColor);
      } else {
        leftArmMat.color.set(resolvedLeftArmCol);
        rightArmMat.color.set(resolvedRightArmCol);
      }
    } else {
      setUpperBodySingleMaterials();
      torsoMat.map = null;
      torsoMat.color.set(resolvedTorsoCol);
      leftArmMat.color.set(resolvedLeftArmCol);
      rightArmMat.color.set(resolvedRightArmCol);
    }
    torsoMat.needsUpdate = true;
    leftArmMat.needsUpdate = true;
    rightArmMat.needsUpdate = true;

    if (tshirtId) {
      tshirtMat.map = getTShirtTexture(tshirtId);
      tshirtMat.needsUpdate = true;
      tshirtDecal.visible = true;
    } else {
      tshirtDecal.visible = false;
    }

    if (pantsId) {
      const pantsTex = getPantsTexture(pantsId);
      leftLegMat.map = pantsTex;
      leftLegMat.color.set('#ffffff');
      rightLegMat.map = pantsTex;
      rightLegMat.color.set('#ffffff');
    } else {
      leftLegMat.map = null;
      leftLegMat.color.set(leftLegColor || initialColors.leftLeg);
      rightLegMat.map = null;
      rightLegMat.color.set(rightLegColor || initialColors.rightLeg);
    }
    leftLegMat.needsUpdate = true;
    rightLegMat.needsUpdate = true;
  }

  function parseSimpleObjGeometry(objText: string): THREE.BufferGeometry | null {
    const verts: [number, number, number][] = [];
    const positions: number[] = [];
    const uvs: number[] = [];
    const texCoords: [number, number][] = [];

    for (const rawLine of objText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('v ')) {
        const p = line.split(/\s+/);
        if (p.length >= 4) {
          const vx = Number(p[1]);
          const vy = Number(p[2]);
          const vz = Number(p[3]);
          if (Number.isFinite(vx) && Number.isFinite(vy) && Number.isFinite(vz)) {
            verts.push([vx, vy, vz]);
          }
        }
      } else if (line.startsWith('vt ')) {
        const p = line.split(/\s+/);
        if (p.length >= 3) {
          const u = Number(p[1]);
          const v = Number(p[2]);
          if (Number.isFinite(u) && Number.isFinite(v)) {
            texCoords.push([u, v]);
          }
        }
      } else if (line.startsWith('f ')) {
        const tokens = line.split(/\s+/).slice(1);
        if (tokens.length < 3) continue;
        const parsedTokens = tokens
          .map(tok => {
            const parts = tok.split('/');
            const vi = parseInt(parts[0], 10);
            const ti = parts[1] ? parseInt(parts[1], 10) : NaN;
            return {
              vIdx: vi < 0 ? verts.length + vi : vi - 1,
              tIdx: !Number.isNaN(ti) ? (ti < 0 ? texCoords.length + ti : ti - 1) : -1
            };
          })
          .filter(idx => idx.vIdx >= 0 && idx.vIdx < verts.length);

        for (let i = 1; i < parsedTokens.length - 1; i++) {
          const tri = [parsedTokens[0], parsedTokens[i], parsedTokens[i + 1]];
          for (const item of tri) {
            const v = verts[item.vIdx];
            positions.push(v[0], v[1], v[2]);
            const tc = item.tIdx >= 0 && item.tIdx < texCoords.length ? texCoords[item.tIdx] : [0.5, 0.5];
            uvs.push(tc[0], tc[1]);
          }
        }
      }
    }

    if (positions.length < 9) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeBoundingBox();
    if (geo.boundingBox) {
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      geo.boundingBox.getCenter(center);
      geo.boundingBox.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scale = 1.45 / maxDim;
      geo.translate(-center.x, -center.y, -center.z);
      geo.scale(scale, scale, scale);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function buildUgc(ugcId?: string, customMeshId?: string) {
    [ugcHeadGroup, ugcBackGroup, ugcShoulderGroup].forEach(g => {
      while (g.children.length > 0) {
        g.remove(g.children[0]);
      }
    });
    if (!ugcId && !customMeshId) return;

    if (ugcId === 'ugc_angel_wings') {
      const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.25, metalness: 0.5 });

      const wingGeo = new THREE.BoxGeometry(1.4, 1.8, 0.12);
      const leftWing = new THREE.Mesh(wingGeo, whiteMat);
      leftWing.position.set(-1.1, 0.25, -0.62);
      leftWing.rotation.set(0.1, 0.35, 0.28);
      ugcBackGroup.add(leftWing);

      const rightWing = new THREE.Mesh(wingGeo, whiteMat);
      rightWing.position.set(1.1, 0.25, -0.62);
      rightWing.rotation.set(0.1, -0.35, -0.28);
      ugcBackGroup.add(rightWing);

      const trimGeo = new THREE.BoxGeometry(0.18, 1.85, 0.16);
      const leftTrim = new THREE.Mesh(trimGeo, goldMat);
      leftTrim.position.set(-0.48, 0.25, -0.58);
      leftTrim.rotation.z = 0.22;
      ugcBackGroup.add(leftTrim);

      const rightTrim = new THREE.Mesh(trimGeo, goldMat);
      rightTrim.position.set(0.48, 0.25, -0.58);
      rightTrim.rotation.z = -0.22;
      ugcBackGroup.add(rightTrim);
    } else if (ugcId === 'ugc_cyber_halo') {
      const cyanMat = new THREE.MeshStandardMaterial({
        color: '#06b6d4',
        emissive: '#0891b2',
        emissiveIntensity: 0.7,
        roughness: 0.2
      });
      const purpleMat = new THREE.MeshStandardMaterial({
        color: '#a855f7',
        emissive: '#7e22ce',
        emissiveIntensity: 0.6,
        roughness: 0.2
      });
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.06, 10, 28), cyanMat);
      outerRing.rotation.x = Math.PI / 2;
      outerRing.position.set(0, 1.15, 0);
      ugcHeadGroup.add(outerRing);

      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.04, 10, 24), purpleMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.set(0, 1.28, 0);
      ugcHeadGroup.add(innerRing);
    } else if (ugcId === 'ugc_boombox') {
      const bodyMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.25, metalness: 0.6 });

      const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 0.55), bodyMat);
      box.position.set(0, 0.1, -0.78);
      box.rotation.z = 0.18;
      ugcBackGroup.add(box);

      const spkGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14);
      spkGeo.rotateX(Math.PI / 2);
      const spkL = new THREE.Mesh(spkGeo, goldMat);
      spkL.position.set(-0.62, 0.0, -1.06);
      ugcBackGroup.add(spkL);

      const spkR = new THREE.Mesh(spkGeo, goldMat);
      spkR.position.set(0.62, 0.22, -1.06);
      ugcBackGroup.add(spkR);
    } else if (ugcId === 'ugc_demon_horns') {
      const crimsonMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.3 });
      const hornGeo = new THREE.ConeGeometry(0.16, 0.85, 10);
      const lHorn = new THREE.Mesh(hornGeo, crimsonMat);
      lHorn.position.set(-0.5, 0.85, 0.1);
      lHorn.rotation.set(0.25, 0, 0.35);
      ugcHeadGroup.add(lHorn);

      const rHorn = new THREE.Mesh(hornGeo, crimsonMat);
      rHorn.position.set(0.5, 0.85, 0.1);
      rHorn.rotation.set(0.25, 0, -0.35);
      ugcHeadGroup.add(rHorn);
    } else if (ugcId === 'ugc_cat_ears') {
      const pinkMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.45 });
      const innerMat = new THREE.MeshStandardMaterial({ color: '#fdf2f8', roughness: 0.5 });

      const earGeo = new THREE.ConeGeometry(0.24, 0.52, 4);
      const lEar = new THREE.Mesh(earGeo, pinkMat);
      lEar.position.set(-0.42, 0.78, 0.05);
      lEar.rotation.set(0, Math.PI / 4, 0.24);
      ugcHeadGroup.add(lEar);

      const rEar = new THREE.Mesh(earGeo, pinkMat);
      rEar.position.set(0.42, 0.78, 0.05);
      rEar.rotation.set(0, Math.PI / 4, -0.24);
      ugcHeadGroup.add(rEar);

      const dotGeo = new THREE.BoxGeometry(0.14, 0.22, 0.12);
      const lInner = new THREE.Mesh(dotGeo, innerMat);
      lInner.position.set(-0.41, 0.75, 0.14);
      ugcHeadGroup.add(lInner);
      const rInner = new THREE.Mesh(dotGeo, innerMat);
      rInner.position.set(0.41, 0.75, 0.14);
      ugcHeadGroup.add(rInner);
    } else if (ugcId === 'ugc_shoulder_pet') {
      const botMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.3 });
      const headPetMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.3 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#111827' });

      const petBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), botMat);
      petBody.position.set(-0.08, 0.38, 0);
      ugcShoulderGroup.add(petBody);

      const petHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), headPetMat);
      petHead.position.set(-0.08, 0.82, 0);
      ugcShoulderGroup.add(petHead);

      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.06), eyeMat);
      eye.position.set(-0.08, 0.84, 0.22);
      ugcShoulderGroup.add(eye);
    }

    // Custom uploaded 2008-2015 3D Mesh / OBJ attachment
    if (customMeshId) {
      const customMesh = getCustomAssetById(customMeshId);
      if (customMesh && customMesh.category === 'mesh') {
        const texMap = customMesh.imageDataUrl
          ? getDataUrlTexture(`cust_mesh_${customMesh.id}`, customMesh.imageDataUrl, 256, false)
          : null;
        const primaryMat = new THREE.MeshStandardMaterial({
          map: texMap,
          color: texMap ? '#ffffff' : customMesh.primaryColor,
          roughness: 0.35,
          metalness: 0.15,
          side: THREE.DoubleSide
        });
        const accentMat = new THREE.MeshStandardMaterial({
          color: customMesh.accentColor,
          roughness: 0.3
        });

        const slot = customMesh.meshSlot || 'Head';
        const targetGrp =
          slot === 'Back'
            ? ugcBackGroup
            : slot === 'Shoulder'
            ? ugcShoulderGroup
            : ugcHeadGroup;

        const meshNode = new THREE.Group();
        const preset = customMesh.meshPreset || (customMesh.meshObjText ? 'custom_obj' : 'octahedron');

        if (preset === 'custom_obj' && customMesh.meshObjText) {
          const objGeo = parseSimpleObjGeometry(customMesh.meshObjText);
          if (objGeo) {
            meshNode.add(new THREE.Mesh(objGeo, primaryMat));
          } else {
            meshNode.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), primaryMat));
          }
        } else if (preset === 'wings') {
          const wGeo = new THREE.BoxGeometry(1.3, 1.7, 0.12);
          const lW = new THREE.Mesh(wGeo, primaryMat);
          lW.position.set(-0.95, 0, 0);
          lW.rotation.set(0.1, 0.3, 0.28);
          const rW = new THREE.Mesh(wGeo, primaryMat);
          rW.position.set(0.95, 0, 0);
          rW.rotation.set(0.1, -0.3, -0.28);
          meshNode.add(lW, rW);
        } else if (preset === 'sphere') {
          meshNode.add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), primaryMat));
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 8, 22), accentMat);
          ring.rotation.x = Math.PI / 2.4;
          meshNode.add(ring);
        } else if (preset === 'cylinder') {
          meshNode.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 16), primaryMat));
        } else if (preset === 'cone') {
          meshNode.add(new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.35, 16), primaryMat));
        } else if (preset === 'torus') {
          meshNode.add(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.18, 10, 24), primaryMat));
          meshNode.rotation.x = Math.PI / 2;
        } else if (preset === 'box') {
          meshNode.add(new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), primaryMat));
        } else {
          meshNode.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), primaryMat));
        }

        if (slot === 'Head') {
          meshNode.position.set(0, 1.15, 0);
        } else if (slot === 'Back') {
          meshNode.position.set(0, 0.15, -0.82);
        } else {
          meshNode.position.set(-0.08, 0.55, 0);
          meshNode.scale.setScalar(0.55);
        }

        targetGrp.add(meshNode);
      }
    }
  }

  let currentTool: ToolType = currentYear <= 2005 ? 'cursor' : 'sword';
  let currentCustomGearId: string | undefined = initialColors.customGearId;

  function buildCustomGear(gearId: string): THREE.Group | null {
    const customGear = getCustomAssetById(gearId);
    if (!customGear || customGear.category !== 'gear') return null;

    const texMap = customGear.imageDataUrl
      ? getDataUrlTexture(`cust_gear_${customGear.id}`, customGear.imageDataUrl, 256, false)
      : null;
    const primaryMat = new THREE.MeshStandardMaterial({
      map: texMap,
      color: texMap ? '#ffffff' : customGear.primaryColor,
      roughness: 0.3,
      metalness: 0.25
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: customGear.accentColor,
      roughness: 0.3,
      metalness: 0.35
    });
    const gripMat = new THREE.MeshStandardMaterial({ color: '#3b2b1d', roughness: 0.65 });
    const g = new THREE.Group();
    const style = customGear.gearStyle || 'sword';
    if (
      style !== 'sword' &&
      style !== 'blaster' &&
      style !== 'wand' &&
      style !== 'shield' &&
      style !== 'potion' &&
      style !== 'boombox'
    ) {
      return buildProceduralGear(style, primaryMat, accentMat);
    }

    if (style === 'blaster') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 1.55), primaryMat);
      body.position.set(0, 0.35, 0.55);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.65, 10), accentMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.38, 1.45);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.28), gripMat);
      grip.position.set(0, 0.0, 0.1);
      g.add(body, barrel, grip);
    } else if (style === 'wand') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), primaryMat);
      shaft.position.set(0, 0.9, 0);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), accentMat);
      orb.position.set(0, 2.1, 0);
      g.add(shaft, orb);
      g.rotation.x = Math.PI / 4;
    } else if (style === 'shield') {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.65, 0.16), primaryMat);
      plate.position.set(0, 0.25, 0.5);
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.24, 12), accentMat);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(0, 0.28, 0.6);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 0.2), accentMat);
      trim.position.set(0, 1.05, 0.5);
      g.add(plate, boss, trim);
    } else if (style === 'potion') {
      const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.68, 12), primaryMat);
      flask.position.set(0, 0.15, 0.2);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.28, 10), accentMat);
      neck.position.set(0, 0.58, 0.2);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 8), gripMat);
      cork.position.set(0, 0.76, 0.2);
      g.add(flask, neck, cork);
    } else if (style === 'boombox') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.78, 0.5), primaryMat);
      box.position.set(0, 0.32, 0.3);
      const spkGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12);
      spkGeo.rotateX(Math.PI / 2);
      const spkL = new THREE.Mesh(spkGeo, accentMat);
      spkL.position.set(-0.42, 0.28, 0.56);
      const spkR = new THREE.Mesh(spkGeo, accentMat);
      spkR.position.set(0.42, 0.28, 0.56);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.12), gripMat);
      handle.position.set(0, 0.82, 0.3);
      g.add(box, spkL, spkR, handle);
    } else {
      // Classic custom sword
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.4, 0.08), primaryMat);
      blade.position.set(0, 1.4, 0);
      const tipGeo = new THREE.ConeGeometry(0.23, 0.42, 4);
      tipGeo.rotateY(Math.PI / 4);
      const tip = new THREE.Mesh(tipGeo, primaryMat);
      tip.position.set(0, 2.72, 0);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 0.26), accentMat);
      guard.position.set(0, 0.2, 0);
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8), gripMat);
      hilt.position.set(0, -0.15, 0);
      g.add(blade, tip, guard, hilt);
      g.rotation.x = Math.PI / 4;
    }

    return g;
  }

  // Function to build held tool
  function buildTool(tool: ToolType) {
    currentTool = tool;
    while (toolGroup.children.length > 0) {
      const child = toolGroup.children[0];
      toolGroup.remove(child);
    }

    // No combat gear in 2004–2005
    if (
      currentYear <= 2005 &&
      (tool === 'sword' || tool === 'rocket' || tool === 'superball' || tool === 'timebomb')
    ) {
      return;
    }

    // Custom uploaded 2008-2015 Gear takes over default held tool slot
    if (
      currentYear >= 2007 &&
      currentCustomGearId &&
      (tool === 'sword' || tool === 'cursor')
    ) {
      const customGearNode = buildCustomGear(currentCustomGearId);
      if (customGearNode) {
        toolGroup.add(customGearNode);
        return;
      }
    }

    if (tool === 'sword') {
      // Classic Sword
      const sword = new THREE.Group();
      // Blade
      const bladeGeo = new THREE.BoxGeometry(0.3, 2.4, 0.06);
      const bladeMat = new THREE.MeshStandardMaterial({ color: '#d0d8e0', roughness: 0.2, metalness: 0.8 });
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(0, 1.4, 0);
      sword.add(blade);

      // Tip (pointed pyramid)
      const tipGeo = new THREE.ConeGeometry(0.21, 0.4, 4);
      tipGeo.rotateY(Math.PI / 4);
      const tip = new THREE.Mesh(tipGeo, bladeMat);
      tip.position.set(0, 2.7, 0);
      sword.add(tip);

      // Crossguard
      const guardGeo = new THREE.BoxGeometry(1.0, 0.15, 0.25);
      const guardMat = new THREE.MeshStandardMaterial({ color: '#e6c800', roughness: 0.3, metalness: 0.6 });
      const guard = new THREE.Mesh(guardGeo, guardMat);
      guard.position.set(0, 0.2, 0);
      sword.add(guard);

      // Handle
      const hiltGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8);
      const hiltMat = new THREE.MeshStandardMaterial({ color: '#593a20', roughness: 0.6 });
      const hilt = new THREE.Mesh(hiltGeo, hiltMat);
      hilt.position.set(0, -0.15, 0);
      sword.add(hilt);

      sword.rotation.x = Math.PI / 4;
      toolGroup.add(sword);
    } else if (tool === 'rocket') {
      // Rocket Launcher
      const bazooka = new THREE.Group();
      // Tube
      const tubeGeo = new THREE.CylinderGeometry(0.25, 0.25, 2.6, 12);
      const greenMat = new THREE.MeshStandardMaterial({ color: '#4a5b44', roughness: 0.4 });
      const tube = new THREE.Mesh(tubeGeo, greenMat);
      tube.rotation.x = Math.PI / 2;
      bazooka.add(tube);

      // Rocket tip sticking out
      const warheadGeo = new THREE.ConeGeometry(0.28, 0.6, 8);
      const redMat = new THREE.MeshStandardMaterial({ color: '#c4281c', roughness: 0.3 });
      const warhead = new THREE.Mesh(warheadGeo, redMat);
      warhead.position.set(0, 0, 1.4);
      warhead.rotation.x = Math.PI / 2;
      bazooka.add(warhead);

      bazooka.position.set(0, 0.5, 0.2);
      toolGroup.add(bazooka);
    } else if (tool === 'trowel') {
      // Classic Trowel
      const trowel = new THREE.Group();
      // Blade
      const bladeGeo = new THREE.ConeGeometry(0.35, 0.8, 3);
      bladeGeo.rotateZ(Math.PI);
      const metalMat = new THREE.MeshStandardMaterial({ color: '#c0c0c0', roughness: 0.2, metalness: 0.6 });
      const blade = new THREE.Mesh(bladeGeo, metalMat);
      blade.position.set(0, 0.6, 0);
      trowel.add(blade);

      // Handle
      const handleGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8);
      const woodMat = new THREE.MeshStandardMaterial({ color: '#885522', roughness: 0.7 });
      const handle = new THREE.Mesh(handleGeo, woodMat);
      handle.position.set(0, 0.1, 0);
      trowel.add(handle);

      toolGroup.add(trowel);
    } else if (tool === 'superball') {
      // Superball
      const ballGeo = new THREE.SphereGeometry(0.38, 16, 16);
      const ballMat = new THREE.MeshStandardMaterial({ color: '#ff2222', roughness: 0.1, metalness: 0.1 });
      const ball = new THREE.Mesh(ballGeo, ballMat);
      ball.position.set(0, 0, 0.2);
      toolGroup.add(ball);
    } else if (tool === 'timebomb') {
      // Timebomb
      const bomb = new THREE.Group();
      const bombGeo = new THREE.SphereGeometry(0.4, 16, 16);
      const bombMat = new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.2 });
      const sphere = new THREE.Mesh(bombGeo, bombMat);
      bomb.add(sphere);

      // Fuse
      const fuseGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6);
      const fuseMat = new THREE.MeshStandardMaterial({ color: '#f5cd2f', roughness: 0.5 });
      const fuse = new THREE.Mesh(fuseGeo, fuseMat);
      fuse.position.set(0, 0.45, 0);
      bomb.add(fuse);

      toolGroup.add(bomb);
    } else if (tool === 'paint') {
      // Paintbrush
      const brush = new THREE.Group();
      const stickGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8);
      const woodMat = new THREE.MeshStandardMaterial({ color: '#996633', roughness: 0.6 });
      const stick = new THREE.Mesh(stickGeo, woodMat);
      stick.position.set(0, 0.4, 0);
      brush.add(stick);

      // Bristles
      const bristleGeo = new THREE.ConeGeometry(0.16, 0.4, 8);
      const paintMat = new THREE.MeshStandardMaterial({ color: '#0d69ac', roughness: 0.3 });
      const bristles = new THREE.Mesh(bristleGeo, paintMat);
      bristles.position.set(0, 1.2, 0);
      brush.add(bristles);

      toolGroup.add(brush);
    }
  }

  // Animation cycle state
  let walkCycle = 0;
  let slashTimer = 0;
  let activeEmote: EmoteType | null = null;
  let emoteTime = 0;
  let emoteDuration = 0;

  function isDanceEmote(emote: EmoteType | null): boolean {
    return (
      emote === 'dance' ||
      emote === 'dance1' ||
      emote === 'dance2' ||
      emote === 'dance3'
    );
  }

  function is2014DanceEmote(emote: EmoteType | null): boolean {
    return emote === 'dance1' || emote === 'dance2' || emote === 'dance3';
  }

  function playEmote(emote: EmoteType) {
    if (currentYear < 2013) return;
    if (is2014DanceEmote(emote) && currentYear < 2014) return;
    activeEmote = emote;
    emoteTime = 0;
    // dances loop until the player moves/jumps/slashes; cheer & wave play ~2.6s
    emoteDuration = isDanceEmote(emote) ? Infinity : 2.6;
  }

  function resetR6Pose() {
    const armOffsetX = currentTorsoType === 'girl' ? 1.38 : 1.5;
    torso.position.set(0, 2, 0);
    torso.rotation.set(0, 0, 0);
    head.position.set(0, currentYear <= 2005 ? 3.74 : 3.60, 0);
    head.rotation.set(0, 0, 0);
    leftArm.position.set(-armOffsetX, 2.9, 0);
    leftArm.rotation.set(0, 0, 0);
    rightArm.position.set(armOffsetX, 2.9, 0);
    rightArm.rotation.set(0, 0, 0);
    leftLeg.position.set(-0.5, 1.0, 0);
    leftLeg.rotation.set(0, 0, 0);
    rightLeg.position.set(0.5, 1.0, 0);
    rightLeg.rotation.set(0, 0, 0);
  }

  function animate(delta: number, isMoving: boolean, isJumping: boolean, isSlashing?: boolean) {
    if (isSlashing) {
      slashTimer = 0.35;
      activeEmote = null;
    }

    if (
      isMoving ||
      isJumping ||
      currentYear < 2013 ||
      (is2014DanceEmote(activeEmote) && currentYear < 2014)
    ) {
      activeEmote = null;
    }

    const useModernR6Anim = currentRigType === 'r6' && currentYear >= 2013;

    if (slashTimer > 0) {
      slashTimer -= delta;
      if (currentRigType === 'r15') {
        const progress = Math.max(0, Math.min(1, (0.35 - slashTimer) / 0.35));
        r15UpperTorso.rotation.y = Math.sin(progress * Math.PI) * -0.45;
        r15UpperTorso.rotation.x = 0.12;
        r15RightUpperArm.rotation.x = -1.9 + Math.sin(progress * Math.PI * 1.4) * 1.5;
        r15RightUpperArm.rotation.z = -0.25 + Math.sin(progress * Math.PI) * 0.45;
        r15RightLowerArm.rotation.x = -0.25 - (1 - progress) * 0.55;
        r15RightHand.rotation.x = -0.2;
        r15LeftUpperArm.rotation.x = 0.25;
        r15LeftLowerArm.rotation.x = -0.35;
      } else if (currentYear <= 2006) {
        // Pre-2007 rigid pose: no limb animation
        resetR6Pose();
      } else if (useModernR6Anim) {
        // 2013–2014 dynamic overhead lunge slash with torso twist & arm flare
        const progress = Math.max(0, Math.min(1, (0.35 - slashTimer) / 0.35));
        const armOffsetX = currentTorsoType === 'girl' ? 1.38 : 1.5;
        const twist = Math.sin(progress * Math.PI);
        torso.position.set(0, 2.0 + twist * 0.05, 0);
        torso.rotation.set(0.12 * twist, -0.42 * twist, 0);
        head.position.set(0, 3.60 + twist * 0.05, 0);
        head.rotation.set(-0.06 * twist, 0.22 * twist, 0);
        rightArm.position.set(armOffsetX, 2.9 + twist * 0.05, 0.1 * twist);
        rightArm.rotation.set(-2.15 + Math.sin(progress * Math.PI * 1.35) * 1.65, 0, 0.22 + twist * 0.18);
        leftArm.position.set(-armOffsetX, 2.9 + twist * 0.05, -0.05 * twist);
        leftArm.rotation.set(0.32 * twist, 0, -0.18);
        leftLeg.position.set(-0.5, 1.0, 0);
        leftLeg.rotation.set(-0.18 * twist, 0, -0.03);
        rightLeg.position.set(0.5, 1.0, 0);
        rightLeg.rotation.set(0.16 * twist, 0, 0.03);
      } else {
        // Classic 2007–2012 sword slash animation (arm swings forward rapidly)
        resetR6Pose();
        rightArm.rotation.x = -Math.PI * 0.7 + Math.sin((0.35 - slashTimer) * 15) * 1.2;
      }
      return;
    }

    // 2004–2006 Classic Era: No walk, jump, or idle limb animations (rigid gliding avatar)
    if (currentYear <= 2006) {
      resetR6Pose();
      return;
    }

    // 2013+ Chat Emotes (/e dance, /e cheer, /e wave) and 2014+ (/e dance1, /e dance2, /e dance3)
    if (activeEmote && currentYear >= 2013 && !isMoving && !isJumping) {
      emoteTime += delta;
      if (emoteTime >= emoteDuration) {
        activeEmote = null;
      } else {
        const t = emoteTime;
        if (currentRigType === 'r15') {
          if (activeEmote === 'dance' || activeEmote === 'dance1') {
            // Classic Dance 1: bouncy two-step sway & alternating arm groove
            const beat = t * 6.5;
            const s = Math.sin(beat);
            const c = Math.cos(beat);
            const bounce = Math.abs(Math.sin(beat)) * 0.16;
            r15LowerTorso.position.set(s * 0.14, 1.02 + bounce, 0);
            r15LowerTorso.rotation.set(0.05, s * 0.25, c * 0.12);
            r15UpperTorso.rotation.set(0.06, -s * 0.32, -c * 0.14);
            head.rotation.set(Math.sin(beat * 2) * 0.08, s * 0.18, c * 0.12);
            r15LeftUpperArm.rotation.set(-0.8 + s * 0.65, 0, -0.45 - c * 0.38);
            r15LeftLowerArm.rotation.set(-0.9 - Math.max(0, s) * 0.5, 0, 0);
            r15RightUpperArm.rotation.set(-0.8 - s * 0.65, 0, 0.45 + c * 0.38);
            r15RightLowerArm.rotation.set(-0.9 - Math.max(0, -s) * 0.5, 0, 0);
            r15LeftUpperLeg.rotation.set(-0.18 - Math.max(0, s) * 0.32, 0, -0.10);
            r15LeftLowerLeg.rotation.set(0.32 + Math.max(0, s) * 0.45, 0, 0);
            r15LeftFoot.rotation.set(-0.14, 0, 0);
            r15RightUpperLeg.rotation.set(-0.18 - Math.max(0, -s) * 0.32, 0, 0.10);
            r15RightLowerLeg.rotation.set(0.32 + Math.max(0, -s) * 0.45, 0, 0);
            r15RightFoot.rotation.set(-0.14, 0, 0);
          } else if (activeEmote === 'dance2') {
            // Classic Dance 2: smooth side-to-side slide, hip lean & overhead arc wave
            const beat = t * 4.8;
            const s = Math.sin(beat);
            const c = Math.cos(beat);
            const dip = Math.abs(c) * 0.12;
            r15LowerTorso.position.set(s * 0.28, 1.02 - dip * 0.6, 0);
            r15LowerTorso.rotation.set(0.02, -s * 0.18, -s * 0.18);
            r15UpperTorso.rotation.set(0.04, s * 0.30, s * 0.22);
            head.rotation.set(-0.04 + Math.sin(beat * 2) * 0.08, -s * 0.22, -s * 0.16);
            r15LeftUpperArm.rotation.set(-1.35 + c * 0.55, 0, -0.85 - s * 0.55);
            r15LeftLowerArm.rotation.set(-0.65 - Math.max(0, -s) * 0.75, 0, -0.15 * s);
            r15RightUpperArm.rotation.set(-1.35 - c * 0.55, 0, 0.85 - s * 0.55);
            r15RightLowerArm.rotation.set(-0.65 - Math.max(0, s) * 0.75, 0, -0.15 * s);
            r15LeftUpperLeg.rotation.set(-0.08, 0, -0.22 + s * 0.18);
            r15LeftLowerLeg.rotation.set(0.18 + Math.max(0, s) * 0.32, 0, 0);
            r15LeftFoot.rotation.set(-0.10, 0, 0);
            r15RightUpperLeg.rotation.set(-0.08, 0, 0.22 + s * 0.18);
            r15RightLowerLeg.rotation.set(0.18 + Math.max(0, -s) * 0.32, 0, 0);
            r15RightFoot.rotation.set(-0.10, 0, 0);
          } else if (activeEmote === 'dance3') {
            // Classic Dance 3: upbeat shuffle-hop, rhythmic torso spin & robotic arm pumps
            const beat = t * 7.8;
            const s = Math.sin(beat);
            const c = Math.cos(beat);
            const spinPhase = (t % 3.2) / 3.2;
            const spinY =
              spinPhase > 0.72
                ? ((spinPhase - 0.72) / 0.28) * Math.PI * 2
                : Math.sin(beat * 0.5) * 0.42;
            const hop = Math.abs(Math.sin(beat)) * 0.20;
            r15LowerTorso.position.set(s * 0.08, 1.02 + hop, c * 0.06);
            r15LowerTorso.rotation.set(0.08, spinY, s * 0.10);
            r15UpperTorso.rotation.set(0.10 * Math.abs(c), Math.sin(beat * 0.5) * 0.24, -s * 0.16);
            head.rotation.set(Math.sin(beat * 2) * 0.14, -Math.sin(beat * 0.5) * 0.20, c * 0.15);
            r15LeftUpperArm.rotation.set(-1.55 + Math.sin(beat * 2) * 0.75, 0, -0.35 - Math.abs(s) * 0.85);
            r15LeftLowerArm.rotation.set(-1.05 + c * 0.55, 0, 0);
            r15RightUpperArm.rotation.set(-1.55 - Math.sin(beat * 2) * 0.75, 0, 0.35 + Math.abs(c) * 0.85);
            r15RightLowerArm.rotation.set(-1.05 - c * 0.55, 0, 0);
            r15LeftUpperLeg.rotation.set(-0.22 - Math.max(0, c) * 0.42, 0, -0.14 - Math.abs(s) * 0.12);
            r15LeftLowerLeg.rotation.set(0.42 + Math.max(0, c) * 0.55, 0, 0);
            r15LeftFoot.rotation.set(-0.18, 0, 0);
            r15RightUpperLeg.rotation.set(-0.22 - Math.max(0, -c) * 0.42, 0, 0.14 + Math.abs(s) * 0.12);
            r15RightLowerLeg.rotation.set(0.42 + Math.max(0, -c) * 0.55, 0, 0);
            r15RightFoot.rotation.set(-0.18, 0, 0);
          } else if (activeEmote === 'cheer') {
            const hop = Math.abs(Math.sin(t * 9.0)) * 0.22;
            const pump = Math.sin(t * 14.0) * 0.22;
            r15LowerTorso.position.set(0, 1.02 + hop, 0);
            r15LowerTorso.rotation.set(-0.04, 0, 0);
            r15UpperTorso.rotation.set(-0.10, 0, Math.sin(t * 7) * 0.08);
            head.rotation.set(-0.22, Math.sin(t * 6) * 0.12, 0);
            r15LeftUpperArm.rotation.set(-Math.PI * 0.88 + pump, 0, -0.38 - Math.abs(pump) * 0.35);
            r15LeftLowerArm.rotation.set(-0.28 + pump * 0.4, 0, 0);
            r15RightUpperArm.rotation.set(-Math.PI * 0.88 - pump, 0, 0.38 + Math.abs(pump) * 0.35);
            r15RightLowerArm.rotation.set(-0.28 - pump * 0.4, 0, 0);
            r15LeftUpperLeg.rotation.set(-0.12, 0, -0.08);
            r15LeftLowerLeg.rotation.set(0.24, 0, 0);
            r15RightUpperLeg.rotation.set(-0.12, 0, 0.08);
            r15RightLowerLeg.rotation.set(0.24, 0, 0);
          } else {
            // /e wave (R15)
            const sway = Math.sin(t * 10.5);
            r15LowerTorso.position.set(0, 1.02 + Math.sin(t * 3) * 0.03, 0);
            r15LowerTorso.rotation.set(0, 0.08, 0);
            r15UpperTorso.rotation.set(0, 0.12, -0.08);
            head.rotation.set(-0.04, 0.15, -0.10);
            r15LeftUpperArm.rotation.set(0.05, 0, -0.10);
            r15LeftLowerArm.rotation.set(-0.18, 0, 0);
            r15RightUpperArm.rotation.set(-2.55, 0, 0.35 + sway * 0.36);
            r15RightLowerArm.rotation.set(-0.22 - Math.abs(sway) * 0.25, 0, sway * 0.28);
            r15LeftUpperLeg.rotation.set(0, 0, -0.04);
            r15LeftLowerLeg.rotation.set(0.04, 0, 0);
            r15RightUpperLeg.rotation.set(0, 0, 0.04);
            r15RightLowerLeg.rotation.set(0.04, 0, 0);
          }
        } else {
          // R6 2013+ / 2014–2015 Emotes
          const armOffsetX = currentTorsoType === 'girl' ? 1.38 : 1.5;
          if (activeEmote === 'dance' || activeEmote === 'dance1') {
            // Classic Dance 1 (R6)
            const beat = t * 6.5;
            const s = Math.sin(beat);
            const c = Math.cos(beat);
            const bounce = Math.abs(s) * 0.18;
            torso.position.set(s * 0.12, 2.0 + bounce, 0);
            torso.rotation.set(0.06, s * 0.28, -c * 0.12);
            head.position.set(s * 0.14, 3.60 + bounce, 0);
            head.rotation.set(Math.sin(beat * 2) * 0.09, -s * 0.18, c * 0.14);
            leftArm.position.set(-armOffsetX + s * 0.1, 2.9 + bounce, 0);
            leftArm.rotation.set(-0.75 + s * 0.85, 0, -0.45 - Math.abs(c) * 0.32);
            rightArm.position.set(armOffsetX + s * 0.1, 2.9 + bounce, 0);
            rightArm.rotation.set(-0.75 - s * 0.85, 0, 0.45 + Math.abs(c) * 0.32);
            leftLeg.position.set(-0.5, 1.0 + bounce * 0.5, 0);
            leftLeg.rotation.set(-s * 0.42, 0, -0.08 - Math.max(0, s) * 0.1);
            rightLeg.position.set(0.5, 1.0 + bounce * 0.5, 0);
            rightLeg.rotation.set(s * 0.42, 0, 0.08 + Math.max(0, -s) * 0.1);
          } else if (activeEmote === 'dance2') {
            // Classic Dance 2 (R6): side-to-side lean slide with swinging overhead arms
            const beat = t * 4.8;
            const s = Math.sin(beat);
            const c = Math.cos(beat);
            const dip = Math.abs(c) * 0.12;
            torso.position.set(s * 0.28, 2.0 - dip * 0.5, 0);
            torso.rotation.set(0.05, s * 0.20, s * 0.20);
            head.position.set(s * 0.32, 3.60 - dip * 0.5, 0);
            head.rotation.set(-0.04 + Math.sin(beat * 2) * 0.08, -s * 0.22, -s * 0.16);
            leftArm.position.set(-armOffsetX + s * 0.24, 2.9 - dip * 0.4, 0);
            leftArm.rotation.set(-1.35 + c * 0.65, 0, -0.78 - s * 0.52);
            rightArm.position.set(armOffsetX + s * 0.24, 2.9 - dip * 0.4, 0);
            rightArm.rotation.set(-1.35 - c * 0.65, 0, 0.78 - s * 0.52);
            leftLeg.position.set(-0.5 + s * 0.12, 1.0, 0);
            leftLeg.rotation.set(-0.08, 0, -0.22 + s * 0.20);
            rightLeg.position.set(0.5 + s * 0.12, 1.0, 0);
            rightLeg.rotation.set(0.08, 0, 0.22 + s * 0.20);
          } else if (activeEmote === 'dance3') {
            // Classic Dance 3 (R6): upbeat shuffle-hop, rhythmic spin & pumping arms
            const beat = t * 7.8;
            const s = Math.sin(beat);
            const c = Math.cos(beat);
            const spinPhase = (t % 3.2) / 3.2;
            const spinY =
              spinPhase > 0.72
                ? ((spinPhase - 0.72) / 0.28) * Math.PI * 2
                : Math.sin(beat * 0.5) * 0.42;
            const hop = Math.abs(s) * 0.24;
            torso.position.set(s * 0.08, 2.0 + hop, c * 0.06);
            torso.rotation.set(0.08, spinY, -s * 0.14);
            head.position.set(s * 0.08, 3.60 + hop, c * 0.06);
            head.rotation.set(Math.sin(beat * 2) * 0.12, spinY * 0.25, c * 0.16);
            leftArm.position.set(-armOffsetX * Math.cos(spinY) + s * 0.08, 2.9 + hop, armOffsetX * Math.sin(spinY));
            leftArm.rotation.set(-1.6 + Math.sin(beat * 2) * 0.85, spinY, -0.42 - Math.abs(s) * 0.75);
            rightArm.position.set(armOffsetX * Math.cos(spinY) + s * 0.08, 2.9 + hop, -armOffsetX * Math.sin(spinY));
            rightArm.rotation.set(-1.6 - Math.sin(beat * 2) * 0.85, spinY, 0.42 + Math.abs(c) * 0.75);
            leftLeg.position.set(-0.5 * Math.cos(spinY), 1.0 + hop * 0.55, 0.5 * Math.sin(spinY));
            leftLeg.rotation.set(-c * 0.58, spinY, -0.14 - Math.abs(s) * 0.10);
            rightLeg.position.set(0.5 * Math.cos(spinY), 1.0 + hop * 0.55, -0.5 * Math.sin(spinY));
            rightLeg.rotation.set(c * 0.58, spinY, 0.14 + Math.abs(s) * 0.10);
          } else if (activeEmote === 'cheer') {
            const hop = Math.abs(Math.sin(t * 9.0)) * 0.24;
            const pump = Math.sin(t * 14.0) * 0.24;
            torso.position.set(0, 2.0 + hop, 0);
            torso.rotation.set(-0.08, 0, Math.sin(t * 7) * 0.07);
            head.position.set(0, 3.60 + hop, 0);
            head.rotation.set(-0.18, Math.sin(t * 6) * 0.14, 0);
            leftArm.position.set(-armOffsetX, 2.9 + hop, 0);
            leftArm.rotation.set(-Math.PI * 0.86 + pump, 0, -0.35 - Math.abs(pump) * 0.3);
            rightArm.position.set(armOffsetX, 2.9 + hop, 0);
            rightArm.rotation.set(-Math.PI * 0.86 - pump, 0, 0.35 + Math.abs(pump) * 0.3);
            leftLeg.position.set(-0.5, 1.0 + hop * 0.7, 0);
            leftLeg.rotation.set(-0.14, 0, -0.08);
            rightLeg.position.set(0.5, 1.0 + hop * 0.7, 0);
            rightLeg.rotation.set(0.14, 0, 0.08);
          } else {
            // /e wave (R6)
            const sway = Math.sin(t * 10.5);
            torso.position.set(0, 2.0 + Math.sin(t * 3) * 0.03, 0);
            torso.rotation.set(0, 0.12, -0.06);
            head.position.set(0, 3.60 + Math.sin(t * 3) * 0.03, 0);
            head.rotation.set(-0.05, 0.18, -0.08);
            leftArm.position.set(-armOffsetX, 2.9, 0);
            leftArm.rotation.set(0.05, 0, -0.10);
            rightArm.position.set(armOffsetX, 2.95, 0);
            rightArm.rotation.set(-Math.PI * 0.86, 0, 0.28 + sway * 0.42);
            leftLeg.position.set(-0.5, 1.0, 0);
            leftLeg.rotation.set(0, 0, -0.04);
            rightLeg.position.set(0.5, 1.0, 0);
            rightLeg.rotation.set(0, 0, 0.04);
          }
        }
        return;
      }
    }

    if (currentRigType === 'r15') {
      if (isJumping) {
        // Expressive 2015 R15 jump tuck with bent knees & elbows
        r15LowerTorso.position.y = 1.08;
        r15LowerTorso.rotation.set(-0.08, 0, 0);
        r15UpperTorso.rotation.set(-0.14, 0, 0);
        head.rotation.set(0.12, 0, 0);

        r15LeftUpperArm.rotation.set(-2.25, 0, -0.32);
        r15LeftLowerArm.rotation.set(-0.48, 0, 0);
        r15LeftHand.rotation.set(0, 0, 0);
        r15RightUpperArm.rotation.set(-2.15, 0, 0.34);
        r15RightLowerArm.rotation.set(-0.42, 0, 0);
        r15RightHand.rotation.set(0, 0, 0);

        r15LeftUpperLeg.rotation.set(-0.55, 0, -0.06);
        r15LeftLowerLeg.rotation.set(0.95, 0, 0);
        r15LeftFoot.rotation.set(0.25, 0, 0);

        r15RightUpperLeg.rotation.set(0.28, 0, 0.06);
        r15RightLowerLeg.rotation.set(0.62, 0, 0);
        r15RightFoot.rotation.set(0.32, 0, 0);
      } else if (isMoving) {
        walkCycle += delta * 11.5;
        const s = Math.sin(walkCycle);
        const c = Math.cos(walkCycle);

        // Pelvis bob & twist + counter-twisting chest
        r15LowerTorso.position.y = 1.02 + Math.abs(s) * 0.13;
        r15LowerTorso.rotation.set(0.04, s * 0.09, -c * 0.03);
        r15UpperTorso.rotation.set(0.08, -s * 0.14, c * 0.03);
        head.rotation.set(-0.08, s * 0.05, 0);

        // Articulated arms: swing with dynamic elbow bend
        r15LeftUpperArm.rotation.set(s * 0.68, 0, -0.06);
        r15LeftLowerArm.rotation.set(-0.24 - Math.max(0, -s) * 0.62, 0, 0);
        r15LeftHand.rotation.set(-0.08, 0, 0);

        r15RightUpperArm.rotation.set(-s * 0.68, 0, 0.06);
        r15RightLowerArm.rotation.set(-0.24 - Math.max(0, s) * 0.62, 0, 0);
        r15RightHand.rotation.set(-0.08, 0, 0);

        // Articulated legs: thigh swing, knee bend on lift, ankle pitch
        const lKnee = Math.max(0, s + 0.15) * 0.88;
        const rKnee = Math.max(0, -s + 0.15) * 0.88;
        r15LeftUpperLeg.rotation.set(-s * 0.72, 0, 0);
        r15LeftLowerLeg.rotation.set(lKnee, 0, 0);
        r15LeftFoot.rotation.set(-lKnee * 0.35 + s * 0.18, 0, 0);

        r15RightUpperLeg.rotation.set(s * 0.72, 0, 0);
        r15RightLowerLeg.rotation.set(rKnee, 0, 0);
        r15RightFoot.rotation.set(-rKnee * 0.35 - s * 0.18, 0, 0);
      } else {
        // Subtle 2015 R15 idle breathing stance
        walkCycle += delta * 1.9;
        const breath = Math.sin(walkCycle);
        const sway = Math.sin(walkCycle * 0.6);

        r15LowerTorso.position.y = 1.02 + breath * 0.025;
        r15LowerTorso.rotation.set(0, sway * 0.03, 0);
        r15UpperTorso.rotation.set(breath * 0.028, -sway * 0.04, 0);
        head.rotation.set(-breath * 0.02, sway * 0.05, 0);

        r15LeftUpperArm.rotation.set(0.04 + breath * 0.04, 0, -0.09);
        r15LeftLowerArm.rotation.set(-0.22 - breath * 0.04, 0, 0);
        r15LeftHand.rotation.set(0, 0, 0);

        r15RightUpperArm.rotation.set(0.04 - breath * 0.04, 0, 0.09);
        r15RightLowerArm.rotation.set(-0.22 + breath * 0.04, 0, 0);
        r15RightHand.rotation.set(0, 0, 0);

        r15LeftUpperLeg.rotation.set(-0.02, 0, -0.02);
        r15LeftLowerLeg.rotation.set(0.05, 0, 0);
        r15LeftFoot.rotation.set(-0.03, 0, 0);

        r15RightUpperLeg.rotation.set(0.02, 0, 0.02);
        r15RightLowerLeg.rotation.set(0.05, 0, 0);
        r15RightFoot.rotation.set(-0.07, 0, 0);
      }
    } else if (useModernR6Anim) {
      // 2013–2014 Updated Roblox R6 Animation Pack
      const armOffsetX = currentTorsoType === 'girl' ? 1.38 : 1.5;
      if (isJumping) {
        // Energetic V-pose jump with flared arms, asymmetric legs & slight tilt
        torso.position.set(0, 2.08, 0);
        torso.rotation.set(-0.11, 0, 0);
        head.position.set(0, 3.68, -0.05);
        head.rotation.set(0.08, 0, 0);
        leftArm.position.set(-armOffsetX - 0.04, 2.98, 0);
        leftArm.rotation.set(-Math.PI * 0.72, 0, -0.34);
        rightArm.position.set(armOffsetX + 0.04, 2.98, 0);
        rightArm.rotation.set(-Math.PI * 0.72, 0, 0.34);
        leftLeg.position.set(-0.5, 1.08, 0);
        leftLeg.rotation.set(-0.34, 0, -0.07);
        rightLeg.position.set(0.5, 1.08, 0);
        rightLeg.rotation.set(0.30, 0, 0.07);
      } else if (isMoving) {
        // Bouncy 2013–2014 R6 run cycle with torso bounce, lean, twist & arm flare
        walkCycle += delta * 13.5;
        const s = Math.sin(walkCycle);
        const c = Math.cos(walkCycle);
        const bob = Math.abs(s) * 0.16;

        torso.position.set(0, 2.0 + bob, 0);
        torso.rotation.set(0.13, -s * 0.14, c * 0.045);
        head.position.set(0, 3.60 + bob, 0.10);
        head.rotation.set(-0.08, s * 0.06, -c * 0.02);

        leftArm.position.set(-armOffsetX, 2.9 + bob, -s * 0.08);
        leftArm.rotation.set(s * 0.94, 0, -0.11 - Math.max(0, -s) * 0.09);
        rightArm.position.set(armOffsetX, 2.9 + bob, s * 0.08);
        rightArm.rotation.set(-s * 0.94, 0, 0.11 + Math.max(0, s) * 0.09);

        leftLeg.position.set(-0.5, 1.0 + bob * 0.45, 0);
        leftLeg.rotation.set(-s * 0.86, 0, -0.02);
        rightLeg.position.set(0.5, 1.0 + bob * 0.45, 0);
        rightLeg.rotation.set(s * 0.86, 0, 0.02);
      } else {
        // Relaxed 2013–2014 idle breathing, shoulder flare & subtle head look-around
        walkCycle += delta * 1.85;
        const breath = Math.sin(walkCycle);
        const look = Math.sin(walkCycle * 0.55);

        torso.position.set(0, 2.0 + breath * 0.032, 0);
        torso.rotation.set(breath * 0.02, look * 0.03, 0);
        head.position.set(0, 3.60 + breath * 0.038, 0);
        head.rotation.set(-breath * 0.025, look * 0.18, 0);

        leftArm.position.set(-armOffsetX, 2.9 + breath * 0.03, 0);
        leftArm.rotation.set(0.05 + breath * 0.04, 0, -0.09 - breath * 0.02);
        rightArm.position.set(armOffsetX, 2.9 + breath * 0.03, 0);
        rightArm.rotation.set(0.05 - breath * 0.04, 0, 0.09 + breath * 0.02);

        leftLeg.position.set(-0.5, 1.0, 0);
        leftLeg.rotation.set(-0.02, 0, -0.025);
        rightLeg.position.set(0.5, 1.0, 0);
        rightLeg.rotation.set(0.02, 0, 0.025);
      }
    } else if (isJumping) {
      // Classic 2007–2012 jump pose: both arms raised, legs slightly split
      resetR6Pose();
      leftArm.rotation.x = -Math.PI * 0.8;
      rightArm.rotation.x = -Math.PI * 0.8;
      leftLeg.rotation.x = 0.2;
      rightLeg.rotation.x = -0.2;
    } else if (isMoving) {
      resetR6Pose();
      walkCycle += delta * 12;
      const swing = Math.sin(walkCycle) * 0.75;
      // Arms and legs swing in antiphase
      leftArm.rotation.x = swing;
      rightArm.rotation.x = -swing;
      leftLeg.rotation.x = -swing;
      rightLeg.rotation.x = swing;
    } else {
      // Classic 2007–2012 idle breathing / slight sway
      resetR6Pose();
      walkCycle += delta * 1.5;
      const idle = Math.sin(walkCycle) * 0.05;
      leftArm.rotation.x = idle;
      rightArm.rotation.x = -idle;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
    }

    if (chatSprite.visible) {
      if (currentYear < 2010 || performance.now() > chatExpireTime) {
        chatSprite.visible = false;
      } else {
        chatSprite.position.y = nameSprite.visible ? 6.6 : healthSprite.visible ? 6.0 : 5.55;
      }
    }
  }

  // Classic 2006-2015 floating overhead Health Bar sprite (shown when damaged)
  const healthCanvas = document.createElement('canvas');
  healthCanvas.width = 256;
  healthCanvas.height = 48;
  const healthCtx = healthCanvas.getContext('2d')!;
  const healthTex = new THREE.CanvasTexture(healthCanvas);
  healthTex.colorSpace = THREE.SRGBColorSpace;
  const healthSpriteMat = new THREE.SpriteMaterial({ map: healthTex, transparent: true, depthTest: false });
  const healthSprite = new THREE.Sprite(healthSpriteMat);
  healthSprite.position.set(0, 4.95, 0);
  healthSprite.scale.set(2.4, 0.45, 1);
  healthSprite.visible = false;
  root.add(healthSprite);

  let currentHealthValue = 100;
  function updateHealthBar(health: number) {
    currentHealthValue = Math.max(0, Math.min(100, health));
    if (currentYear < 2006 || currentHealthValue >= 100) {
      healthSprite.visible = false;
      return;
    }

    healthSprite.visible = true;
    const w = healthCanvas.width;
    const h = healthCanvas.height;
    healthCtx.clearRect(0, 0, w, h);

    // Classic dark frame
    healthCtx.fillStyle = 'rgba(18, 20, 26, 0.85)';
    healthCtx.fillRect(8, 8, w - 16, h - 16);
    healthCtx.strokeStyle = '#ffffff';
    healthCtx.lineWidth = 3;
    healthCtx.strokeRect(8, 8, w - 16, h - 16);

    // Red depleted underlay
    healthCtx.fillStyle = '#991b1b';
    healthCtx.fillRect(14, 14, w - 28, h - 28);

    // Green/amber/red fill
    const ratio = currentHealthValue / 100;
    const fillColor =
      currentHealthValue > 50 ? '#22c55e' : currentHealthValue > 25 ? '#f59e0b' : '#ef4444';
    healthCtx.fillStyle = fillColor;
    healthCtx.fillRect(14, 14, Math.max(0, (w - 28) * ratio), h - 28);

    healthTex.needsUpdate = true;
  }

  // Classic 2004-2015 floating overhead Username Tag sprite (shown for remote friends)
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 320;
  nameCanvas.height = 64;
  const nameCtx = nameCanvas.getContext('2d')!;
  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  const nameSpriteMat = new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthTest: false });
  const nameSprite = new THREE.Sprite(nameSpriteMat);
  nameSprite.position.set(0, 5.55, 0);
  nameSprite.scale.set(3.4, 0.68, 1);
  nameSprite.visible = false;
  root.add(nameSprite);

  let currentNameLabel = '';
  function setNameTag(name?: string) {
    const cleaned = (name || '').trim();
    if (!cleaned) {
      currentNameLabel = '';
      nameSprite.visible = false;
      return;
    }
    if (cleaned === currentNameLabel && nameSprite.visible) return;
    currentNameLabel = cleaned;
    nameSprite.visible = true;

    const w = nameCanvas.width;
    const h = nameCanvas.height;
    nameCtx.clearRect(0, 0, w, h);

    nameCtx.font = currentYear === 2004
      ? 'bold 26px monospace'
      : 'bold 26px Verdana, Arial, sans-serif';
    nameCtx.textAlign = 'center';
    nameCtx.textBaseline = 'middle';

    // Subtle classic drop-shadow / dark pill outline for readability against sky
    const metrics = nameCtx.measureText(cleaned);
    const pillW = Math.min(w - 16, Math.max(88, metrics.width + 28));
    const pillX = (w - pillW) / 2;
    nameCtx.fillStyle = currentYear === 2004 ? 'rgba(15, 23, 20, 0.8)' : 'rgba(18, 22, 30, 0.72)';
    nameCtx.fillRect(pillX, 12, pillW, 40);
    nameCtx.strokeStyle = currentYear === 2004 ? '#10b981' : 'rgba(255, 255, 255, 0.55)';
    nameCtx.lineWidth = 2;
    nameCtx.strokeRect(pillX, 12, pillW, 40);

    nameCtx.lineWidth = 4;
    nameCtx.strokeStyle = '#000000';
    nameCtx.strokeText(cleaned, w / 2, h / 2 + 1);
    nameCtx.fillStyle = currentYear === 2004 ? '#6ee7b7' : '#ffffff';
    nameCtx.fillText(cleaned, w / 2, h / 2 + 1);

    nameTex.needsUpdate = true;
  }

  // Classic 2010-2015 overhead Bubble Chat sprite
  const chatCanvas = document.createElement('canvas');
  chatCanvas.width = 440;
  chatCanvas.height = 156;
  const chatCtx = chatCanvas.getContext('2d')!;
  const chatTex = new THREE.CanvasTexture(chatCanvas);
  chatTex.colorSpace = THREE.SRGBColorSpace;
  const chatSpriteMat = new THREE.SpriteMaterial({ map: chatTex, transparent: true, depthTest: false });
  const chatSprite = new THREE.Sprite(chatSpriteMat);
  chatSprite.position.set(0, 5.55, 0);
  chatSprite.scale.set(4.5, 1.6, 1);
  chatSprite.visible = false;
  root.add(chatSprite);

  let chatExpireTime = 0;
  function setChatBubble(text?: string) {
    const cleaned = (text || '').trim();
    if (!cleaned || currentYear < 2010) {
      chatSprite.visible = false;
      return;
    }

    const clipped = cleaned.length > 78 ? `${cleaned.slice(0, 75)}...` : cleaned;
    const w = chatCanvas.width;
    const h = chatCanvas.height;
    chatCtx.clearRect(0, 0, w, h);

    chatCtx.font = 'bold 24px Verdana, Arial, sans-serif';
    const maxLineW = w - 64;
    const words = clipped.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (chatCtx.measureText(candidate).width <= maxLineW) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word.length > 22 ? `${word.slice(0, 20)}...` : word;
      }
      if (lines.length >= 2) break;
    }
    if (currentLine && lines.length < 3) {
      lines.push(currentLine);
    }

    const widest = lines.reduce((acc, line) => Math.max(acc, chatCtx.measureText(line).width), 0);
    const bubbleW = Math.min(w - 20, Math.max(120, widest + 42));
    const lineHeight = 29;
    const bubbleH = Math.max(54, lines.length * lineHeight + 24);
    const tailH = 16;
    const bx = (w - bubbleW) / 2;
    const by = Math.max(6, h - bubbleH - tailH - 6);
    const radius = 14;

    // Classic 2010-2015 white rounded speech bubble with subtle border & pointer tail
    chatCtx.fillStyle = 'rgba(255, 255, 255, 0.97)';
    chatCtx.strokeStyle = '#64748b';
    chatCtx.lineWidth = 3;

    chatCtx.beginPath();
    chatCtx.moveTo(bx + radius, by);
    chatCtx.lineTo(bx + bubbleW - radius, by);
    chatCtx.quadraticCurveTo(bx + bubbleW, by, bx + bubbleW, by + radius);
    chatCtx.lineTo(bx + bubbleW, by + bubbleH - radius);
    chatCtx.quadraticCurveTo(bx + bubbleW, by + bubbleH, bx + bubbleW - radius, by + bubbleH);
    chatCtx.lineTo(w / 2 + 12, by + bubbleH);
    chatCtx.lineTo(w / 2, by + bubbleH + tailH);
    chatCtx.lineTo(w / 2 - 12, by + bubbleH);
    chatCtx.lineTo(bx + radius, by + bubbleH);
    chatCtx.quadraticCurveTo(bx, by + bubbleH, bx, by + bubbleH - radius);
    chatCtx.lineTo(bx, by + radius);
    chatCtx.quadraticCurveTo(bx, by, bx + radius, by);
    chatCtx.closePath();
    chatCtx.fill();
    chatCtx.stroke();

    chatCtx.fillStyle = '#111827';
    chatCtx.textAlign = 'center';
    chatCtx.textBaseline = 'middle';
    const startY = by + bubbleH / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      chatCtx.fillText(line, w / 2, startY + idx * lineHeight);
    });

    chatTex.needsUpdate = true;
    chatSprite.position.y = nameSprite.visible ? 6.6 : healthSprite.visible ? 6.0 : 5.55;
    chatSprite.visible = true;
    chatExpireTime = performance.now() + 6000;
  }

  let lastColors: AvatarColors = { ...initialColors };

  // Initial head/torso shape, rig type, clothing, hat, UGC & tool setup (2004-2006: no hat/shirt/t-shirt/pants/UGC)
  applyRigType(initialColors.rigType);
  applyHeadShape(initialColors.headType);
  applyTorsoShape(initialColors.torsoType);
  if (currentYear <= 2006) {
    applyClothing(
      undefined,
      undefined,
      undefined,
      initialColors.torso,
      initialColors.leftLeg,
      initialColors.rightLeg,
      initialColors.leftArm,
      initialColors.rightArm
    );
    buildHat(undefined);
    buildUgc(undefined, undefined);
  } else {
    applyClothing(
      initialColors.shirtId,
      initialColors.tshirtId,
      initialColors.pantsId,
      initialColors.torso,
      initialColors.leftLeg,
      initialColors.rightLeg,
      initialColors.leftArm,
      initialColors.rightArm
    );
    buildHat(initialColors.equippedHatId);
    buildUgc(initialColors.equippedUgcId, initialColors.customMeshId);
    applyFace(initialColors.faceType, initialColors.customFaceId);
  }
  buildTool(currentYear <= 2005 ? 'cursor' : 'sword');

  return {
    group: root,
    head,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hatGroup,
    toolGroup,
    updateColors: (colors: AvatarColors) => {
      const gearChanged = currentCustomGearId !== colors.customGearId;
      lastColors = { ...colors };
      currentCustomGearId = colors.customGearId;
      headMat.color.set(colors.head);
      leftArmMat.color.set(colors.leftArm);
      rightArmMat.color.set(colors.rightArm);
      applyFace(colors.faceType, colors.customFaceId);
      applyRigType(colors.rigType);
      applyHeadShape(colors.headType);
      applyTorsoShape(colors.torsoType);
      if (currentYear <= 2006) {
        applyClothing(
          undefined,
          undefined,
          undefined,
          colors.torso,
          colors.leftLeg,
          colors.rightLeg,
          colors.leftArm,
          colors.rightArm
        );
        buildHat(undefined);
        buildUgc(undefined, undefined);
      } else {
        applyClothing(
          colors.shirtId,
          colors.tshirtId,
          colors.pantsId,
          colors.torso,
          colors.leftLeg,
          colors.rightLeg,
          colors.leftArm,
          colors.rightArm
        );
        buildHat(colors.equippedHatId);
        buildUgc(colors.equippedUgcId, colors.customMeshId);
      }
      if (gearChanged) {
        buildTool(currentTool);
      }
    },
    updateHat: (hatId?: string) => {
      lastColors = { ...lastColors, equippedHatId: hatId };
      buildHat(currentYear <= 2006 ? undefined : hatId);
    },
    updateTool: (tool: ToolType) => buildTool(tool),
    setYear: (nextYear: number) => {
      currentYear = nextYear;
      applyRigType(lastColors.rigType);
      applyHeadShape(lastColors.headType);
      applyFace(lastColors.faceType, lastColors.customFaceId);
      buildTool(currentTool);
      if (currentYear <= 2006) {
        resetR6Pose();
        applyClothing(
          undefined,
          undefined,
          undefined,
          lastColors.torso,
          lastColors.leftLeg,
          lastColors.rightLeg,
          lastColors.leftArm,
          lastColors.rightArm
        );
        buildHat(undefined);
        buildUgc(undefined, undefined);
      } else {
        applyClothing(
          lastColors.shirtId,
          lastColors.tshirtId,
          lastColors.pantsId,
          lastColors.torso,
          lastColors.leftLeg,
          lastColors.rightLeg,
          lastColors.leftArm,
          lastColors.rightArm
        );
        buildHat(lastColors.equippedHatId);
        buildUgc(lastColors.equippedUgcId, lastColors.customMeshId);
      }
      updateHealthBar(currentHealthValue);
      if (currentNameLabel) {
        const cached = currentNameLabel;
        currentNameLabel = '';
        setNameTag(cached);
      }
      if (currentYear < 2013) {
        activeEmote = null;
      }
      if (currentYear < 2010) {
        chatSprite.visible = false;
      }
    },
    updateHealthBar,
    setNameTag,
    setChatBubble,
    playEmote,
    setDeadPose: (dead: boolean) => {
      if (dead) activeEmote = null;
      if (currentRigType === 'r15') {
        if (dead) {
          r15LowerTorso.position.set(0, 0.35, 0);
          r15LowerTorso.rotation.set(Math.PI / 2, 0.15, 0.2);
          r15UpperTorso.rotation.set(-0.25, 0.35, -0.15);
          head.rotation.set(0.3, 0.5, -0.45);
          r15LeftUpperArm.rotation.set(Math.PI / 2.6, 0.2, -0.85);
          r15LeftLowerArm.rotation.set(-0.65, 0, 0);
          r15RightUpperArm.rotation.set(-Math.PI / 2.4, -0.3, 0.75);
          r15RightLowerArm.rotation.set(-0.55, 0, 0);
          r15LeftUpperLeg.position.set(-0.65, 0.38, -0.42);
          r15LeftUpperLeg.rotation.set(Math.PI / 2, 0, 0.35);
          r15LeftLowerLeg.rotation.set(0.45, 0, 0);
          r15RightUpperLeg.position.set(0.65, 0.38, -0.32);
          r15RightUpperLeg.rotation.set(Math.PI / 2, 0, -0.42);
          r15RightLowerLeg.rotation.set(0.35, 0, 0);
        } else {
          resetR15Pose();
        }
        return;
      }
      if (dead) {
        torso.position.set(0, 0.55, 0);
        torso.rotation.set(Math.PI / 2, 0, 0.2);
        head.position.set(0.55, 0.65, 1.45);
        head.rotation.set(0.3, 0.4, -0.5);
        leftArm.position.set(-1.6, 0.6, -0.35);
        leftArm.rotation.set(Math.PI / 2.2, 0.3, 0.55);
        rightArm.position.set(1.6, 0.6, 0.25);
        rightArm.rotation.set(-Math.PI / 2.4, -0.2, -0.45);
        leftLeg.position.set(-0.7, 0.5, -1.35);
        leftLeg.rotation.set(Math.PI / 2, 0, 0.25);
        rightLeg.position.set(0.7, 0.5, -1.2);
        rightLeg.rotation.set(Math.PI / 2, 0, -0.35);
      } else {
        resetR6Pose();
      }
    },
    animate
  };
}
