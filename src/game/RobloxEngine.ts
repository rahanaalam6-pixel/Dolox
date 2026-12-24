import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { 
  BrickInstance, 
  RobloxYear, 
  ToolType, 
  AvatarColors, 
  BrickSize, 
  SurfaceType,
  PublishedGame,
  DynamicLightingSettings,
  EmoteType,
  TouchActionType,
  VehicleHudState
} from '../types/roblox';
import type { GameSettings } from '../types/settings';
import { createClassicCharacter, CharacterRig } from './character';
import { generateMapBricks, generateStarterTemplateBricks } from './maps';
import {
  MAP_PRESETS,
  DEFAULT_DYNAMIC_LIGHTING,
  isDynamicLightingSupportedYear
} from '../data/robloxHistory';
import { VEHICLE_BLUEPRINTS, VehicleSpawnerKind, getToolboxSkyById } from '../data/studioToolbox';
import { getPublishedGameById, isPublishedGameId } from '../utils/publishedGamesStorage';
import { createBrickGeometry } from '../utils/objMeshParser';
import { 
  getStudsTexture, 
  getInletTexture, 
  getUniversalTexture, 
  getDynaGridTexture,
  getClassicSkybox2006Texture,
  getToolboxSkyboxTexture
} from './proceduralTextures';
import {
  playOofSound,
  playJumpSound,
  playWalkStepSound,
  playLandSound,
  playSwordSlashSound,
  playSwordHitSound,
  playRocketFireSound,
  playExplosionSound,
  playSuperballBounceSound,
  playBlockSnapSound,
  playBlockDeleteSound
} from '../audio/retroSounds';

import {
  MultiplayerPlayer,
  ProjectileKind,
  RemoteProjectileEvent
} from '../types/multiplayer';

// Pre-allocated math variables for zero-GC render loop
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _rotEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _brickQuat = new THREE.Quaternion();
const _invQuat = new THREE.Quaternion();
const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();

export interface Projectile {
  mesh: THREE.Mesh | THREE.Group;
  velocity: THREE.Vector3;
  type: 'rocket' | 'superball' | 'bomb';
  lifetime: number;
  bounces?: number;
  isRemote?: boolean;
}

export type StudioModeState = 'client' | 'edit' | 'run' | 'play';

export interface EngineCallbacks {
  onHealthChange: (health: number) => void;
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
}

interface ActiveVehicle {
  id: string;
  kind: VehicleSpawnerKind;
  label: string;
  spawnerKey?: string;
  x: number;
  y: number;
  z: number;
  baseY: number;
  yaw: number;
  pitch: number;
  speed: number;
  vertSpeed: number;
  boostTimer: number;
  brickIds: Set<string>;
  parts: Array<{
    id: string;
    localX: number;
    localY: number;
    localZ: number;
    baseRotX: number;
    baseRotY: number;
    baseRotZ: number;
  }>;
  seatLocal: { x: number; y: number; z: number };
  maxSpeed: number;
  accel: number;
  turnRate: number;
}

interface RemotePlayerEntity {
  rig: CharacterRig;
  username: string;
  targetPos: THREE.Vector3;
  targetYaw: number;
  isMoving: boolean;
  isJumping: boolean;
  activeTool: ToolType;
  health: number;
  lastSlashTrigger: boolean;
  avatarKey: string;
}

export class RobloxEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private isSoftwareGl: boolean;
  private frameId: number = 0;
  private clock: THREE.Clock;

  // Game state
  private year: RobloxYear;
  private currentMapId: string;
  private bricks: BrickInstance[] = [];
  private brickMeshMap = new Map<string, THREE.Mesh>();
  private brickGroup: THREE.Group;
  private dynamicBricks: BrickInstance[] = [];
  private studioModeState: StudioModeState = 'client';
  private studioTarget = new THREE.Vector3(0, 4, 0);
  private selectionHelper: THREE.BoxHelper | null = null;
  private currentSkyColor = '#5c94cc';
  private currentFogColor = '#a8d2ff';
  private currentSkyPresetId: string | null = null;
  private currentBaseplateColor = '#3c7a2b';

  // Character
  private character: CharacterRig;
  private remoteGroup: THREE.Group;
  private remotePlayers = new Map<string, RemotePlayerEntity>();
  private playerPos = new THREE.Vector3(0, 2, 18);
  private playerVel = new THREE.Vector3(0, 0, 0);
  private playerYaw = 0;
  private isGrounded = false;
  private isLocalMoving = false;
  private isDead = false;
  private deathTimer: number | null = null;
  private health = 100;
  private lastReportedHealth = 100;
  private lastDamageTime = 0;
  private knockouts = 0;
  private wipes = 0;
  private isMultiplayerActive = false;
  private isRemoteSync = false;
  private checkpointPos: THREE.Vector3 | null = null;
  private activatedCheckpoints = new Set<string>();
  private currentStage = 0;
  private maxStages = 0;
  private speedBoostTimer = 0;
  private teleportCooldown = 0;
  private walkSoundTimer = 0.05;
  private walkStepIndex = 0;
  private brickTouchCooldowns = new Map<string, number>();
  private spawnedVehiclesByPad = new Map<string, string[]>();
  private vehicles: ActiveVehicle[] = [];
  private drivingVehicleId: string | null = null;
  private nearbyVehicleId: string | null = null;
  private touchVehicleUp = false;
  private touchVehicleDown = false;
  private lastVehicleHudEmit = 0;
  private lastVehicleHudKey = '';

  // Camera control
  private cameraDistance = 14;
  private cameraPitch = 0.35;
  private cameraYaw = 0;
  private isFirstPerson = false;
  private isRightMouseDown = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private cameraSensitivity = 1.0;
  private invertCameraY = false;
  private cameraMode: GameSettings['cameraMode'] = 'classic';
  private shiftLockEnabled = true;
  private shiftLockActive = false;
  private renderDistance = 245;
  private shadowsEnabled = true;
  private graphicsQuality: GameSettings['graphicsQuality'] = 'auto';
  private chatBubblesEnabled = true;
  private showNameplates = true;

  // Active Tool & Building settings
  private activeTool: ToolType = 'cursor';
  private selectedBrickSize: BrickSize = '2x4x1';
  private selectedColor: string = '#c4281c';
  private selectedSurface: SurfaceType = 'studs';
  private isAnchored: boolean = true;
  private selectedBrickId: string | null = null;

  // Interactive 3D Rotation Gizmo state (Studio Edit mode)
  private rotateGizmoGroup: THREE.Group | null = null;
  private activeRotateAxis: 'x' | 'y' | 'z' | null = null;
  private hoveredRotateAxis: 'x' | 'y' | 'z' | null = null;
  private activeRotateStartMouse = { x: 0, y: 0 };
  private activeRotateStartAngles = { rotX: 0, rotY: 0, rotZ: 0 };
  private activeRotateScreenSign = 1;
  private activeRotateLastSnap = 0;
  private activeRotateTouchId: number | null = null;

  // Projectiles & FX
  private projectiles: Projectile[] = [];
  private projectileGroup: THREE.Group;

  // Input states
  private keys: { [key: string]: boolean } = {};
  private callbacks: EngineCallbacks;

  // Mobile Touch Controls
  private touchMoveVector = { x: 0, z: 0 };
  private touchLookId: number | null = null;
  private touchLookStartX = 0;
  private touchLookStartY = 0;
  private touchLookLastX = 0;
  private touchLookLastY = 0;
  private touchMoved = false;
  private pinchDist = 0;

  // Baseplate & Environment
  private baseplateMesh: THREE.Mesh;
  private dirLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private sunDiscMesh: THREE.Mesh;
  private dynamicLighting: DynamicLightingSettings = { ...DEFAULT_DYNAMIC_LIGHTING };
  private dynamicTimeSkyOverride = false;
  private pointLightPool: Array<{
    light: THREE.PointLight;
    baseIntensity: number;
    phase: number;
    flicker: boolean;
  }> = [];
  private pointLightSyncTimer = 0;
  private lightingElapsed = 0;
  private readonly _shadowTargetVec = new THREE.Vector3();
  private readonly _sunDirVec = new THREE.Vector3();
  private readonly _tmpLightColor = new THREE.Color();
  private readonly _tmpSkyColor = new THREE.Color();
  private readonly _tmpFogColor = new THREE.Color();
  private readonly _noonSkyColor = new THREE.Color('#5c94cc');
  private readonly _noonFogColor = new THREE.Color('#a8d2ff');
  private readonly _sunsetSkyColor = new THREE.Color('#d97d4f');
  private readonly _sunsetFogColor = new THREE.Color('#ffb985');
  private readonly _nightSkyColor = new THREE.Color('#0c1428');
  private readonly _nightFogColor = new THREE.Color('#18243d');

  constructor(
    container: HTMLElement,
    year: RobloxYear,
    avatarColors: AvatarColors,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.year = year;
    this.callbacks = callbacks;
    this.clock = new THREE.Clock();

    // 1. Detect Software GL
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Setup Three.js WebGLRenderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = year >= 2013 ? 1.2 : 1.05;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && year >= 2008;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);

    // Mount canvas
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // 3. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / container.clientHeight,
      0.2,
      1000
    );

    // Studio Environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 4. Lighting Rig
    this.hemiLight = new THREE.HemisphereLight('#bfe0ff', '#3c7a2b', 0.65);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight('#fff5e0', 1.3);
    this.dirLight.position.set(40, 70, 40);
    this.dirLight.castShadow = !this.isSoftwareGl && year >= 2008;
    const initShadowRes = !this.isSoftwareGl && isDynamicLightingSupportedYear(year) ? 2048 : 1024;
    this.dirLight.shadow.mapSize.width = initShadowRes;
    this.dirLight.shadow.mapSize.height = initShadowRes;
    this.dirLight.shadow.camera.near = 8;
    this.dirLight.shadow.camera.far = 200;
    const d = 50;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.00035;
    this.dirLight.shadow.normalBias = 0.03;
    this.dirLight.shadow.radius = this.dynamicLighting.shadowSoftness;
    this.scene.add(this.dirLight.target);
    this.scene.add(this.dirLight);

    // Subtle cool rim/fill light for 2013+ Dynamic Lighting shadow contrast
    this.rimLight = new THREE.DirectionalLight('#93c5fd', 0);
    this.rimLight.position.set(-45, 32, -38);
    this.scene.add(this.rimLight);

    // Visible solar/lunar disc in sky for 2013+ Dynamic Lighting
    this.sunDiscMesh = new THREE.Mesh(
      new THREE.SphereGeometry(7.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: '#fff6d6', fog: false })
    );
    this.sunDiscMesh.visible = false;
    this.scene.add(this.sunDiscMesh);

    // Pooled local PointLights (up to 12 glowing neon / lava / torch / pad bricks)
    for (let i = 0; i < 12; i++) {
      const pl = new THREE.PointLight('#ffaa44', 0, 24, 1.8);
      pl.visible = false;
      this.scene.add(pl);
      this.pointLightPool.push({
        light: pl,
        baseIntensity: 0,
        phase: i * 1.37,
        flicker: false
      });
    }

    // 5. Groups
    this.brickGroup = new THREE.Group();
    this.scene.add(this.brickGroup);

    this.projectileGroup = new THREE.Group();
    this.scene.add(this.projectileGroup);

    this.remoteGroup = new THREE.Group();
    this.scene.add(this.remoteGroup);

    // 6. Baseplate
    const baseplateGeo = new THREE.BoxGeometry(512, 2, 512);
    const baseplateMat = this.createSurfaceMaterial('#3c7a2b', 'studs', 128, 128);
    this.baseplateMesh = new THREE.Mesh(baseplateGeo, baseplateMat);
    this.baseplateMesh.position.set(0, -1, 0);
    this.baseplateMesh.receiveShadow = true;
    this.scene.add(this.baseplateMesh);

    // 7. Character Rig
    if (year <= 2005) {
      this.activeTool = 'cursor';
    }
    this.character = createClassicCharacter(avatarColors, year);
    this.scene.add(this.character.group);

    // 8. Load Initial Map for the Era
    this.currentMapId = this.getDefaultMapForYear(year);
    this.loadMap(this.currentMapId);
    this.applyDynamicLightingState();
    this.syncDynamicPointLights();

    // 9. Attach Event Listeners
    this.bindEvents();

    // 10. Start Animation Loop
    this.startLoop();
  }

  private getDefaultMapForYear(year: RobloxYear): string {
    if (year === 2004) return 'dynablocks_grid';
    if (year === 2005) return 'classic_baseplate';
    if (year <= 2007) return 'happy_home';
    if (year <= 2008) return 'crossroads';
    if (year <= 2011) return 'doomspire';
    return 'chaos_canyon';
  }

  public setYear(newYear: RobloxYear) {
    this.year = newYear;
    if (
      newYear <= 2005 &&
      (this.activeTool === 'sword' ||
        this.activeTool === 'rocket' ||
        this.activeTool === 'superball' ||
        this.activeTool === 'timebomb')
    ) {
      this.activeTool = 'cursor';
    }
    this.character.setYear(newYear);
    for (const remote of this.remotePlayers.values()) {
      remote.rig.setYear(newYear);
    }
    this.dirLight.castShadow = !this.isSoftwareGl && newYear >= 2008 && this.shadowsEnabled && this.graphicsQuality !== 'low';
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && newYear >= 2008 && this.shadowsEnabled && this.graphicsQuality !== 'low';
    this.pointLightSyncTimer = 99;
    this.dynamicTimeSkyOverride = false;
    this.applyDynamicLightingState();

    const baseplateMat = this.baseplateMesh.material as THREE.MeshStandardMaterial;
    if (this.currentMapId !== 'dynablocks_grid') {
      baseplateMat.map = getStudsTexture(this.year);
      baseplateMat.map.repeat.set(128, 128);
      baseplateMat.needsUpdate = true;
    }

    this.applySkyAppearance();
  }

  public applyClientSettings(settings: GameSettings) {
    this.cameraSensitivity = Math.max(0.3, Math.min(2.0, settings.cameraSensitivity));
    this.invertCameraY = Boolean(settings.invertCameraY);
    this.cameraMode = settings.cameraMode === 'follow' ? 'follow' : 'classic';
    this.shiftLockEnabled = Boolean(settings.shiftLockEnabled);
    if (!this.shiftLockEnabled || this.year < 2011) {
      this.shiftLockActive = false;
    }
    this.shadowsEnabled = Boolean(settings.shadowsEnabled);
    this.graphicsQuality = settings.graphicsQuality;
    this.chatBubblesEnabled = Boolean(settings.showBubbles);
    this.showNameplates = Boolean(settings.showNameplates);

    this.renderDistance = Math.max(120, Math.min(500, settings.renderDistance || 245));
    const nextFar = Math.max(400, this.renderDistance + 180);
    if (Math.abs(this.camera.far - nextFar) > 1) {
      this.camera.far = nextFar;
      this.camera.updateProjectionMatrix();
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = Math.max(30, this.renderDistance * 0.28);
      this.scene.fog.far = this.renderDistance;
    }

    // Apply nameplate visibility live on remote multiplayer rigs
    for (const remote of this.remotePlayers.values()) {
      remote.rig.setNameTag(this.showNameplates ? remote.username : '');
    }

    const nextFov = Math.max(50, Math.min(100, settings.fieldOfView));
    if (Math.abs(this.camera.fov - nextFov) > 0.1) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const targetPr =
      settings.graphicsQuality === 'low'
        ? 1
        : settings.graphicsQuality === 'medium'
        ? Math.min(dpr, 1.5)
        : settings.graphicsQuality === 'high'
        ? Math.min(dpr, 2)
        : Math.min(dpr, this.isSoftwareGl ? 1 : 1.75);
    this.renderer.setPixelRatio(targetPr);

    const canCastShadows =
      !this.isSoftwareGl &&
      this.year >= 2008 &&
      this.shadowsEnabled &&
      this.graphicsQuality !== 'low';
    this.dirLight.castShadow = canCastShadows;
    this.renderer.shadowMap.enabled = canCastShadows;

    if (isDynamicLightingSupportedYear(this.year)) {
      this.dynamicLighting.enabled = Boolean(settings.dynamicLightingEnabled);
    }
    this.applyDynamicLightingState();
  }

  private isDynamicLightingActive(): boolean {
    return isDynamicLightingSupportedYear(this.year) && this.dynamicLighting.enabled;
  }

  private applyDynamicLightingState() {
    const active = this.isDynamicLightingActive();
    const targetShadowRes =
      this.graphicsQuality === 'low'
        ? 512
        : this.graphicsQuality === 'medium'
        ? 1024
        : !this.isSoftwareGl && (active || this.graphicsQuality === 'high')
        ? 2048
        : 1024;
    if (this.dirLight.shadow.mapSize.width !== targetShadowRes) {
      this.dirLight.shadow.mapSize.set(targetShadowRes, targetShadowRes);
      if (this.dirLight.shadow.map) {
        this.dirLight.shadow.map.dispose();
        this.dirLight.shadow.map = null;
      }
    }

    if (!active) {
      this.renderer.toneMappingExposure = this.year >= 2013 ? 1.15 : 1.05;
      this.hemiLight.color.set('#bfe0ff');
      this.hemiLight.groundColor.set('#3c7a2b');
      this.hemiLight.intensity = 0.65;
      this.dirLight.color.set('#fff5e0');
      this.dirLight.intensity = 1.3;
      this.dirLight.position.set(40, 70, 40);
      this.dirLight.target.position.set(0, 0, 0);
      this.dirLight.shadow.radius = 2;
      this.rimLight.intensity = 0;
      this.sunDiscMesh.visible = false;
      for (const slot of this.pointLightPool) {
        slot.light.visible = false;
      }
      return;
    }

    const t = ((this.dynamicLighting.timeOfDay % 24) + 24) % 24;
    // Solar elevation angle: 6h = horizon rise, 12h = peak zenith, 18h = horizon set
    const solarAngle = ((t - 6) / 12) * Math.PI;
    const sinEl = Math.sin(solarAngle);
    const cosEl = Math.cos(solarAngle);
    const isDay = sinEl > -0.05;

    // Direction vector for sun (day) or moonlight (night)
    const dirY = isDay ? Math.max(0.14, sinEl) : Math.max(0.32, -sinEl * 0.72);
    const dirX = isDay ? cosEl * 0.92 : -cosEl * 0.7;
    const dirZ = 0.42;
    this._sunDirVec.set(dirX, dirY, dirZ).normalize();

    const sunFocus =
      this.studioModeState === 'edit' || this.studioModeState === 'run'
        ? this.studioTarget
        : this.playerPos;
    this._shadowTargetVec.set(sunFocus.x, Math.max(0, sunFocus.y * 0.5), sunFocus.z);
    this.dirLight.target.position.copy(this._shadowTargetVec);
    this.dirLight.position.copy(this._shadowTargetVec).addScaledVector(this._sunDirVec, 95);
    this.dirLight.shadow.radius = this.dynamicLighting.shadowSoftness;

    // Warm golden horizon factor (peaks near sunrise 6h and sunset 18h)
    const goldenFactor = Math.max(0, 1 - Math.abs(sinEl) / 0.45);
    const nightFactor = THREE.MathUtils.clamp((-sinEl + 0.05) / 0.35, 0, 1);

    if (nightFactor > 0.5) {
      // Crisp moonlit night so local PointLights pop dramatically
      this.dirLight.color.set('#8ab4f8');
      this.dirLight.intensity = THREE.MathUtils.lerp(0.62, 0.55, nightFactor);
      this.hemiLight.color.set('#364d7a');
      this.hemiLight.groundColor.set('#18212f');
      this.hemiLight.intensity = 0.34;
      this.rimLight.color.set('#5b7cb5');
      this.rimLight.intensity = 0.28;
    } else if (goldenFactor > 0.05) {
      // Golden hour / sunrise / sunset sweeping shadows
      this._tmpLightColor.set('#fff6e0').lerp(new THREE.Color('#ff8f44'), goldenFactor);
      this.dirLight.color.copy(this._tmpLightColor);
      this.dirLight.intensity = THREE.MathUtils.lerp(1.55, 1.85, goldenFactor);
      this.hemiLight.color.set('#a8d4ff').lerp(new THREE.Color('#ffb58a'), goldenFactor * 0.75);
      this.hemiLight.groundColor.set('#3c7a2b').lerp(new THREE.Color('#5a392e'), goldenFactor * 0.65);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.58, 0.48, goldenFactor);
      this.rimLight.color.set('#7aa7e8').lerp(new THREE.Color('#9a77c9'), goldenFactor);
      this.rimLight.intensity = 0.42;
    } else {
      // Crisp 2013 afternoon voxel sunlight
      this.dirLight.color.set('#fff7e6');
      this.dirLight.intensity = 1.65;
      this.hemiLight.color.set('#c4e2ff');
      this.hemiLight.groundColor.set('#3c7a2b');
      this.hemiLight.intensity = 0.58;
      this.rimLight.color.set('#8ec5ff');
      this.rimLight.intensity = 0.36;
    }

    this.renderer.toneMappingExposure = this.dynamicLighting.exposure;

    // Update sun / moon sky disc
    this.sunDiscMesh.visible = true;
    this.sunDiscMesh.position.copy(this._shadowTargetVec).addScaledVector(this._sunDirVec, 210);
    const discMat = this.sunDiscMesh.material as THREE.MeshBasicMaterial;
    if (nightFactor > 0.5) {
      discMat.color.set('#dbeafe');
      this.sunDiscMesh.scale.setScalar(0.85);
    } else if (goldenFactor > 0.2) {
      discMat.color.copy(this._tmpLightColor);
      this.sunDiscMesh.scale.setScalar(1.3);
    } else {
      discMat.color.set('#fff6cf');
      this.sunDiscMesh.scale.setScalar(1.0);
    }

    if (this.dynamicTimeSkyOverride) {
      if (nightFactor > 0.01) {
        this._tmpSkyColor.copy(this._sunsetSkyColor).lerp(this._nightSkyColor, nightFactor);
        this._tmpFogColor.copy(this._sunsetFogColor).lerp(this._nightFogColor, nightFactor);
      } else {
        this._tmpSkyColor.copy(this._noonSkyColor).lerp(this._sunsetSkyColor, goldenFactor);
        this._tmpFogColor.copy(this._noonFogColor).lerp(this._sunsetFogColor, goldenFactor);
      }
      this.currentSkyColor = `#${this._tmpSkyColor.getHexString()}`;
      this.currentFogColor = `#${this._tmpFogColor.getHexString()}`;
      this.applySkyAppearance();
    }
  }

  private syncDynamicPointLights() {
    const active = this.isDynamicLightingActive() && this.dynamicLighting.pointLights;
    if (!active) {
      for (const slot of this.pointLightPool) {
        slot.light.visible = false;
      }
      return;
    }

    const focus =
      this.studioModeState === 'edit' || this.studioModeState === 'run'
        ? this.studioTarget
        : this.playerPos;

    const candidates: Array<{
      x: number;
      y: number;
      z: number;
      color: string;
      intensity: number;
      distance: number;
      flicker: boolean;
      distSq: number;
    }> = [];

    const nightBoost = (() => {
      const t = ((this.dynamicLighting.timeOfDay % 24) + 24) % 24;
      const sinEl = Math.sin(((t - 6) / 12) * Math.PI);
      return sinEl < 0.1 ? 1.55 : sinEl < 0.35 ? 1.25 : 1.0;
    })();

    for (let i = 0; i < this.bricks.length; i++) {
      const b = this.bricks[i];
      const isEmissive =
        b.surface === 'neon' ||
        b.isLava === true ||
        b.touchAction === 'kill' ||
        b.touchAction === 'jump' ||
        b.touchAction === 'speed' ||
        b.touchAction === 'heal' ||
        b.touchAction === 'checkpoint' ||
        b.touchAction === 'collect' ||
        b.touchAction === 'spawn_car' ||
        b.touchAction === 'spawn_truck' ||
        b.touchAction === 'spawn_bus' ||
        b.touchAction === 'spawn_rocket' ||
        b.touchAction === 'spawn_plane' ||
        b.touchAction === 'give_sword' ||
        b.touchAction === 'give_rocket' ||
        b.touchAction === 'give_superball' ||
        b.touchAction === 'give_timebomb';
      if (!isEmissive) continue;

      const dx = b.x - focus.x;
      const dy = b.y - focus.y;
      const dz = b.z - focus.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq > 110 * 110) continue;

      let color = b.color;
      let intensity = 8 * nightBoost;
      let distance = 22;
      let flicker = false;

      if (b.isLava || b.touchAction === 'kill') {
        color = '#ff4411';
        intensity = 12 * nightBoost;
        distance = 24;
        flicker = true;
      } else if (b.name && /torch|flame|fire|ember/i.test(b.name)) {
        color = '#ff9933';
        intensity = 16 * nightBoost;
        distance = 28;
        flicker = true;
      } else if (b.touchAction === 'jump' || b.touchAction === 'spawn_rocket') {
        color = '#00d4ff';
        intensity = 10 * nightBoost;
      } else if (b.touchAction === 'heal' || b.touchAction === 'spawn_plane') {
        color = '#00ff66';
        intensity = 10 * nightBoost;
      } else if (b.touchAction === 'checkpoint' || b.touchAction === 'collect' || b.touchAction === 'spawn_bus') {
        color = '#ffd54f';
        intensity = 9 * nightBoost;
      } else if (b.touchAction === 'spawn_car') {
        color = '#ff3b30';
        intensity = 9 * nightBoost;
      } else if (b.touchAction === 'spawn_truck' || b.touchAction === 'give_rocket') {
        color = '#ff9100';
        intensity = 9 * nightBoost;
      } else if (b.touchAction === 'give_sword') {
        color = '#fbbf24';
        intensity = 9 * nightBoost;
      } else if (b.touchAction === 'give_superball') {
        color = '#ef4444';
        intensity = 9 * nightBoost;
      } else if (b.touchAction === 'give_timebomb') {
        color = '#facc15';
        intensity = 9 * nightBoost;
      }

      candidates.push({
        x: b.x,
        y: b.y + Math.max(0.6, b.sizeY * 0.55),
        z: b.z,
        color,
        intensity,
        distance,
        flicker,
        distSq
      });
    }

    candidates.sort((a, b) => a.distSq - b.distSq);

    for (let i = 0; i < this.pointLightPool.length; i++) {
      const slot = this.pointLightPool[i];
      const cand = candidates[i];
      if (!cand) {
        slot.light.visible = false;
        continue;
      }
      slot.light.visible = true;
      slot.light.position.set(cand.x, cand.y, cand.z);
      slot.light.color.set(cand.color);
      slot.light.distance = cand.distance;
      slot.baseIntensity = cand.intensity;
      slot.light.intensity = cand.intensity;
      slot.flicker = cand.flicker;
    }
  }

  private updateDynamicLightingFrame(delta: number) {
    if (!this.isDynamicLightingActive()) return;
    this.lightingElapsed += delta;

    // Keep shadow frustum anchored near active player or studio camera target
    const focus =
      this.studioModeState === 'edit' || this.studioModeState === 'run'
        ? this.studioTarget
        : this.playerPos;
    this._shadowTargetVec.set(focus.x, Math.max(0, focus.y * 0.4), focus.z);
    this.dirLight.target.position.copy(this._shadowTargetVec);
    this.dirLight.position.copy(this._shadowTargetVec).addScaledVector(this._sunDirVec, 95);
    this.sunDiscMesh.position.copy(this._shadowTargetVec).addScaledVector(this._sunDirVec, 210);

    // Refresh nearest PointLights periodically
    this.pointLightSyncTimer += delta;
    if (this.pointLightSyncTimer >= 0.25) {
      this.pointLightSyncTimer = 0;
      this.syncDynamicPointLights();
    }

    // Subtle organic torch/lava flicker
    for (let i = 0; i < this.pointLightPool.length; i++) {
      const slot = this.pointLightPool[i];
      if (!slot.light.visible) continue;
      if (slot.flicker) {
        const wave =
          Math.sin(this.lightingElapsed * 7.5 + slot.phase) * 0.14 +
          Math.sin(this.lightingElapsed * 13.2 + slot.phase * 1.7) * 0.08;
        slot.light.intensity = slot.baseIntensity * (1 + wave);
      }
    }
  }

  private applySkyAppearance() {
    const toolboxSky = getToolboxSkyById(this.currentSkyPresetId);
    if (toolboxSky) {
      this.scene.background = getToolboxSkyboxTexture(
        toolboxSky.style,
        this.currentSkyColor,
        this.currentFogColor
      );
      this.scene.fog = new THREE.Fog(this.currentFogColor, 70, 260);
      return;
    }
    if (this.year >= 2006 && this.year <= 2008) {
      this.scene.background = getClassicSkybox2006Texture(
        this.currentSkyColor,
        this.currentFogColor
      );
      this.scene.fog = new THREE.Fog(this.currentFogColor, 65, 245);
    } else {
      this.scene.background = new THREE.Color(this.currentSkyColor);
      this.scene.fog = new THREE.Fog(this.currentFogColor, 60, 220);
    }
  }

  public setStudioMode(mode: StudioModeState) {
    const prev = this.studioModeState;
    this.studioModeState = mode;

    if (mode === 'edit' && prev === 'client') {
      this.studioTarget.set(this.playerPos.x, Math.max(4, this.playerPos.y + 3), this.playerPos.z);
      this.cameraDistance = Math.max(18, this.cameraDistance);
    }

    if (mode === 'play' || mode === 'client') {
      this.selectBrickById(null);
    }
    this.updateRotationGizmo();
  }

  private findSpawnPoint(bricks: BrickInstance[], fallback: [number, number, number]): [number, number, number] {
    const spawnBrick = bricks.find(b => (b.name || '').toLowerCase().includes('spawn'));
    if (spawnBrick) {
      return [spawnBrick.x, spawnBrick.y + spawnBrick.sizeY / 2 + 1.5, spawnBrick.z];
    }
    return [fallback[0], fallback[1] + 2, fallback[2]];
  }

  public loadPublishedGame(game: PublishedGame) {
    this.currentMapId = game.id;
    this.currentSkyColor = game.skyColor;
    this.currentFogColor = game.fogColor;
    this.currentSkyPresetId = game.skyPresetId || null;
    this.currentBaseplateColor = game.baseplateColor;
    this.applySkyAppearance();

    const baseplateMat = this.baseplateMesh.material as THREE.MeshStandardMaterial;
    baseplateMat.color.set(game.baseplateColor);
    baseplateMat.map = getStudsTexture(this.year);
    baseplateMat.map.repeat.set(128, 128);
    baseplateMat.needsUpdate = true;

    this.checkpointPos = null;
    this.activatedCheckpoints.clear();
    this.speedBoostTimer = 0;
    this.teleportCooldown = 0;
    this.brickTouchCooldowns.clear();
    this.spawnedVehiclesByPad.clear();
    this.resetVehiclesState();

    const spawn = this.findSpawnPoint(game.bricks, [0, 1, 18]);
    this.playerPos.set(spawn[0], spawn[1], spawn[2]);
    this.playerVel.set(0, 0, 0);
    this.studioTarget.set(spawn[0], spawn[1] + 4, spawn[2] - 8);
    this.selectBrickById(null);

    while (this.brickGroup.children.length > 0) {
      const mesh = this.brickGroup.children[0] as THREE.Mesh;
      this.brickGroup.remove(mesh);
      mesh.geometry.dispose();
    }
    this.brickMeshMap.clear();

    this.bricks = JSON.parse(JSON.stringify(game.bricks)) as BrickInstance[];
    this.dynamicBricks = [];
    this.bricks.forEach(b => {
      this.spawnBrickMesh(b);
      if (!b.anchored) {
        this.dynamicBricks.push(b);
      }
    });

    this.maxStages = this.bricks.reduce((max, b) => Math.max(max, b.stageNumber || 0), 0);
    if (this.maxStages > 0) {
      this.currentStage = 1;
      const stage1 = this.bricks.find(b => b.touchAction === 'checkpoint' && b.stageNumber === 1);
      if (stage1) {
        this.activatedCheckpoints.add(stage1.id);
        this.checkpointPos = new THREE.Vector3(stage1.x, stage1.y + stage1.sizeY / 2, stage1.z);
      }
    } else {
      this.currentStage = 0;
    }
    this.callbacks.onStageChange?.(this.currentStage, this.maxStages);
    this.setHealth(100);
    this.callbacks.onBricksChange?.([...this.bricks]);
    this.callbacks.onStudioLog?.(`Loaded published game "${game.title}" by ${game.creator} (${this.bricks.length} Parts).`);
  }

  public loadMap(mapId: string) {
    if (isPublishedGameId(mapId)) {
      const published = getPublishedGameById(mapId);
      if (published) {
        this.loadPublishedGame(published);
        return;
      }
    }

    this.currentMapId = mapId;
    const preset = MAP_PRESETS.find(m => m.id === mapId) || MAP_PRESETS[0];

    // Sky & Fog
    this.currentSkyColor = preset.skyColor;
    this.currentFogColor = preset.fogColor;
    this.currentSkyPresetId = null;
    this.currentBaseplateColor = preset.baseplateColor;
    this.applySkyAppearance();

    // Update baseplate material
    const baseplateMat = (this.baseplateMesh.material as THREE.MeshStandardMaterial);
    baseplateMat.color.set(preset.baseplateColor);
    if (mapId === 'dynablocks_grid') {
      baseplateMat.map = getDynaGridTexture();
      baseplateMat.map.repeat.set(128, 128);
    } else {
      baseplateMat.map = getStudsTexture(this.year);
      baseplateMat.map.repeat.set(128, 128);
    }
    baseplateMat.needsUpdate = true;

    // Reset Character Spawn & Touch States
    this.checkpointPos = null;
    this.activatedCheckpoints.clear();
    this.speedBoostTimer = 0;
    this.teleportCooldown = 0;
    this.brickTouchCooldowns.clear();
    this.spawnedVehiclesByPad.clear();
    this.resetVehiclesState();
    this.playerPos.set(preset.spawnPoint[0], preset.spawnPoint[1] + 2, preset.spawnPoint[2]);
    this.playerVel.set(0, 0, 0);
    this.studioTarget.set(preset.spawnPoint[0], preset.spawnPoint[1] + 4, preset.spawnPoint[2] - 8);
    this.selectBrickById(null);

    // Clear old bricks
    while (this.brickGroup.children.length > 0) {
      const mesh = this.brickGroup.children[0] as THREE.Mesh;
      this.brickGroup.remove(mesh);
      mesh.geometry.dispose();
    }
    this.brickMeshMap.clear();

    // Generate new map bricks
    this.bricks = generateMapBricks(mapId);
    this.dynamicBricks = [];

    this.bricks.forEach(b => {
      this.spawnBrickMesh(b);
      if (!b.anchored) {
        this.dynamicBricks.push(b);
      }
    });

    this.maxStages = this.bricks.reduce((max, b) => Math.max(max, b.stageNumber || 0), 0);
    if (this.maxStages > 0) {
      this.currentStage = 1;
      const stage1 = this.bricks.find(b => b.touchAction === 'checkpoint' && b.stageNumber === 1);
      if (stage1) {
        this.activatedCheckpoints.add(stage1.id);
        this.checkpointPos = new THREE.Vector3(stage1.x, stage1.y + stage1.sizeY / 2, stage1.z);
      }
    } else {
      this.currentStage = 0;
    }
    this.callbacks.onStageChange?.(this.currentStage, this.maxStages);

    this.setHealth(100);
    this.callbacks.onBricksChange?.([...this.bricks]);
    this.callbacks.onStudioLog?.(`Loaded place "${preset.name}" (${this.bricks.length} Parts).`);
  }

  private createSurfaceMaterial(
    colorHex: string,
    surface: SurfaceType,
    repeatX: number,
    repeatZ: number,
    transparency: number = 0
  ): THREE.MeshStandardMaterial {
    let map: THREE.CanvasTexture | null = null;
    let roughness = 0.35;
    let metalness = 0.05;

    if (surface === 'studs') {
      map = this.year === 2004 ? getDynaGridTexture() : getStudsTexture(this.year);
    } else if (surface === 'inlets') {
      map = getInletTexture();
    } else if (surface === 'universal') {
      map = getUniversalTexture();
    } else if (surface === 'wood') {
      roughness = 0.78;
      metalness = 0.0;
    } else if (surface === 'slate') {
      roughness = 0.9;
      metalness = 0.02;
    } else if (surface === 'neon') {
      roughness = 0.1;
      return new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.8,
        roughness: 0.1,
        transparent: transparency > 0,
        opacity: Math.max(0.05, 1 - transparency)
      });
    }

    if (map) {
      map = map.clone();
      map.repeat.set(repeatX, repeatZ);
      map.needsUpdate = true;
    }

    return new THREE.MeshStandardMaterial({
      color: colorHex,
      map: map,
      roughness,
      metalness,
      transparent: transparency > 0,
      opacity: Math.max(0.05, 1 - transparency)
    });
  }

  private normalizeDegrees(deg: number): number {
    if (!Number.isFinite(deg)) return 0;
    const wrapped = ((((deg + 180) % 360) + 360) % 360) - 180;
    const clean = Math.round(wrapped * 10) / 10;
    return Object.is(clean, -0) || clean === -180 ? (clean === -180 ? 180 : 0) : clean;
  }

  private applyBrickTransform(mesh: THREE.Mesh, brick: BrickInstance) {
    mesh.position.set(brick.x, brick.y, brick.z);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(
      THREE.MathUtils.degToRad(brick.rotX || 0),
      THREE.MathUtils.degToRad(brick.rotY || 0),
      THREE.MathUtils.degToRad(brick.rotZ || 0)
    );
  }

  private clearRotationGizmo() {
    if (!this.rotateGizmoGroup) return;
    this.scene.remove(this.rotateGizmoGroup);
    this.rotateGizmoGroup.traverse(obj => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach(mat => mat.dispose());
        else m.material?.dispose();
      }
    });
    this.rotateGizmoGroup = null;
  }

  private updateRotationGizmo() {
    const brick =
      this.studioModeState === 'edit' && this.activeTool === 'rotate' && this.selectedBrickId
        ? this.bricks.find(b => b.id === this.selectedBrickId) || null
        : null;

    if (!brick) {
      this.clearRotationGizmo();
      return;
    }

    this.clearRotationGizmo();

    const radius = Math.max(2.6, Math.max(brick.sizeX, brick.sizeY, brick.sizeZ) * 0.72);
    const group = new THREE.Group();
    group.position.set(brick.x, brick.y, brick.z);

    const axes: Array<{ axis: 'x' | 'y' | 'z'; color: string; rot: [number, number, number] }> = [
      { axis: 'x', color: '#ef4444', rot: [0, Math.PI / 2, 0] }, // YZ plane (X axis)
      { axis: 'y', color: '#22c55e', rot: [Math.PI / 2, 0, 0] }, // XZ plane (Y axis)
      { axis: 'z', color: '#3b82f6', rot: [0, 0, 0] }            // XY plane (Z axis)
    ];

    for (const cfg of axes) {
      const isHighlighted =
        this.activeRotateAxis === cfg.axis || this.hoveredRotateAxis === cfg.axis;
      const ringGeo = new THREE.TorusGeometry(radius, isHighlighted ? 0.085 : 0.055, 10, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isHighlighted ? '#fde047' : cfg.color,
        transparent: true,
        opacity: isHighlighted ? 1.0 : 0.9,
        depthTest: false,
        depthWrite: false
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      ringMesh.renderOrder = 999;
      ringMesh.userData = { rotateAxis: cfg.axis, isVisualRing: true, baseColor: cfg.color };
      group.add(ringMesh);

      // Invisible thicker hit-torus for effortless mouse/touch grabbing
      const hitGeo = new THREE.TorusGeometry(radius, 0.28, 8, 36);
      const hitMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.001,
        depthTest: false,
        depthWrite: false
      });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      hitMesh.renderOrder = 998;
      hitMesh.userData = { rotateAxis: cfg.axis };
      group.add(hitMesh);
    }

    this.rotateGizmoGroup = group;
    this.scene.add(group);
  }

  private spawnBrickMesh(brick: BrickInstance): THREE.Mesh {
    const geo = createBrickGeometry(brick);
    const mat = this.createSurfaceMaterial(
      brick.color,
      brick.surface,
      Math.max(1, brick.sizeX),
      Math.max(1, brick.sizeZ),
      brick.transparency || 0
    );

    const mesh = new THREE.Mesh(geo, mat);
    this.applyBrickTransform(mesh, brick);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { brickId: brick.id };

    this.brickGroup.add(mesh);
    this.brickMeshMap.set(brick.id, mesh);
    return mesh;
  }

  public setTool(tool: ToolType) {
    const resolvedTool: ToolType =
      this.year <= 2005 &&
      (tool === 'sword' || tool === 'rocket' || tool === 'superball' || tool === 'timebomb')
        ? 'cursor'
        : tool;
    this.activeTool = resolvedTool;
    this.character.updateTool(resolvedTool);
    this.updateRotationGizmo();
  }

  public setBuildingOptions(size: BrickSize, color: string, surface: SurfaceType, anchored: boolean) {
    this.selectedBrickSize = size;
    this.selectedColor = color;
    this.selectedSurface = surface;
    this.isAnchored = anchored;
  }

  public setAvatar(colors: AvatarColors) {
    this.character.updateColors(colors);
  }

  public equipHat(hatId?: string) {
    this.character.updateHat(hatId);
  }

  public resetPlayer(notifyMultiplayer = true) {
    this.triggerDeath(notifyMultiplayer);
  }

  public triggerDeath(notifyMultiplayer = true) {
    if (this.isDead) return;
    if (this.drivingVehicleId) {
      this.drivingVehicleId = null;
      this.touchVehicleUp = false;
      this.touchVehicleDown = false;
      this.emitVehicleHud(true);
    }
    this.isDead = true;
    this.isLocalMoving = false;
    playOofSound(1.0);
    this.setHealth(0);
    this.character.setDeadPose(true);
    this.playerVel.set(0, 0, 0);

    if (!this.isMultiplayerActive) {
      this.wipes++;
      this.callbacks.onWipesChange(this.wipes);
    } else if (notifyMultiplayer) {
      this.callbacks.onLocalWipe?.();
    }

    if (this.deathTimer) {
      window.clearTimeout(this.deathTimer);
    }
    this.deathTimer = window.setTimeout(() => {
      this.deathTimer = null;
      this.respawnPlayer();
    }, 1350);
  }

  private respawnPlayer() {
    this.isDead = false;
    this.character.setDeadPose(false);
    if (this.checkpointPos) {
      this.playerPos.set(this.checkpointPos.x, this.checkpointPos.y + 1.5, this.checkpointPos.z);
    } else {
      const preset = MAP_PRESETS.find(m => m.id === this.currentMapId);
      const fallback: [number, number, number] = preset ? preset.spawnPoint : [0, 1, 18];
      const spawn = this.findSpawnPoint(this.bricks, fallback);
      this.playerPos.set(spawn[0], spawn[1] + 1, spawn[2]);
    }
    this.playerVel.set(0, 0, 0);
    this.setHealth(100);
  }

  public jumpToStage(targetStage: number) {
    if (this.maxStages <= 0) return;
    const clamped = Math.max(1, Math.min(this.maxStages, Math.round(targetStage)));
    const cpBrick = this.bricks.find(
      b => b.touchAction === 'checkpoint' && b.stageNumber === clamped
    );
    if (!cpBrick) return;

    this.isDead = false;
    this.character.setDeadPose(false);
    this.activatedCheckpoints.add(cpBrick.id);
    const topY = cpBrick.y + cpBrick.sizeY / 2;
    this.checkpointPos = new THREE.Vector3(cpBrick.x, topY, cpBrick.z);
    this.currentStage = clamped;
    this.playerPos.set(cpBrick.x, topY + 1.5, cpBrick.z);
    this.playerVel.set(0, 0, 0);
    this.setHealth(100);

    cpBrick.color = '#00ff66';
    const mesh = this.brickMeshMap.get(cpBrick.id);
    if (mesh) {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.color.set('#00ff66');
      mat.emissive?.set('#00ff66');
    }

    playBlockSnapSound();
    this.callbacks.onStageChange?.(this.currentStage, this.maxStages);
    this.callbacks.onTouchEvent?.(`Stage ${clamped} / ${this.maxStages}`);
  }

  public setMultiplayerActive(active: boolean) {
    this.isMultiplayerActive = active;
    if (!active) {
      this.clearRemotePlayers();
    }
  }

  public getLocalPlayerSnapshot() {
    return {
      x: Number(this.playerPos.x.toFixed(3)),
      y: Number(this.playerPos.y.toFixed(3)),
      z: Number(this.playerPos.z.toFixed(3)),
      yaw: Number(this.playerYaw.toFixed(3)),
      isMoving: this.isLocalMoving,
      isJumping: !this.isGrounded,
      activeTool: this.activeTool,
      health: Math.round(this.health)
    };
  }

  public upsertRemotePlayer(player: MultiplayerPlayer) {
    const avatarKey = JSON.stringify(player.avatarColors);
    let entity = this.remotePlayers.get(player.id);
    if (!entity) {
      const rig = createClassicCharacter(player.avatarColors, this.year);
      rig.group.position.set(player.x, player.y, player.z);
      rig.group.rotation.y = player.yaw;
      rig.updateTool(player.activeTool);
      rig.setNameTag(this.showNameplates ? player.username : '');
      rig.updateHealthBar(player.health);
      this.remoteGroup.add(rig.group);
      entity = {
        rig,
        username: player.username,
        targetPos: new THREE.Vector3(player.x, player.y, player.z),
        targetYaw: player.yaw,
        isMoving: player.isMoving,
        isJumping: player.isJumping,
        activeTool: player.activeTool,
        health: player.health,
        lastSlashTrigger: false,
        avatarKey
      };
      this.remotePlayers.set(player.id, entity);
      return;
    }

    entity.username = player.username;
    entity.targetPos.set(player.x, player.y, player.z);
    entity.targetYaw = player.yaw;
    entity.isMoving = player.isMoving;
    entity.isJumping = player.isJumping;
    if (entity.activeTool !== player.activeTool) {
      entity.activeTool = player.activeTool;
      entity.rig.updateTool(player.activeTool);
    }
    if (entity.health !== player.health) {
      const prevHealth = entity.health;
      entity.health = player.health;
      entity.rig.updateHealthBar(player.health);
      if (prevHealth > 0 && player.health <= 0) {
        playOofSound(0.7);
        entity.rig.setDeadPose(true);
      } else if (prevHealth <= 0 && player.health > 0) {
        entity.rig.setDeadPose(false);
      }
    }
    entity.rig.setNameTag(this.showNameplates ? player.username : '');
    if (entity.avatarKey !== avatarKey) {
      entity.avatarKey = avatarKey;
      entity.rig.updateColors(player.avatarColors);
    }
  }

  public showChatBubble(message: string, senderUsername?: string, senderId?: string) {
    if (this.year < 2010 || !this.chatBubblesEnabled) return;
    if (senderId) {
      const remote = this.remotePlayers.get(senderId);
      if (remote) {
        remote.rig.setChatBubble(message);
        return;
      }
    }
    if (senderUsername) {
      for (const remote of this.remotePlayers.values()) {
        if (remote.username === senderUsername) {
          remote.rig.setChatBubble(message);
          return;
        }
      }
    }
    this.character.setChatBubble(message);
  }

  public syncRemotePlayers(players: MultiplayerPlayer[], selfId: string) {
    const seen = new Set<string>();
    for (const p of players) {
      if (p.id === selfId) continue;
      seen.add(p.id);
      this.upsertRemotePlayer(p);
    }
    for (const id of Array.from(this.remotePlayers.keys())) {
      if (!seen.has(id)) {
        this.removeRemotePlayer(id);
      }
    }
  }

  public removeRemotePlayer(playerId: string) {
    const entity = this.remotePlayers.get(playerId);
    if (!entity) return;
    this.remoteGroup.remove(entity.rig.group);
    this.remotePlayers.delete(playerId);
  }

  public clearRemotePlayers() {
    while (this.remoteGroup.children.length > 0) {
      this.remoteGroup.remove(this.remoteGroup.children[0]);
    }
    this.remotePlayers.clear();
  }

  public triggerRemoteSlash(playerId: string) {
    const entity = this.remotePlayers.get(playerId);
    if (!entity) return;
    entity.lastSlashTrigger = true;
    playSwordSlashSound();
  }

  public playEmote(emote: EmoteType) {
    const minYear =
      emote === 'dance1' || emote === 'dance2' || emote === 'dance3' ? 2014 : 2013;
    if (this.year < minYear) return;
    this.character.playEmote(emote);
  }

  public triggerRemoteEmote(playerId: string, emote: EmoteType) {
    const minYear =
      emote === 'dance1' || emote === 'dance2' || emote === 'dance3' ? 2014 : 2013;
    if (this.year < minYear) return;
    const entity = this.remotePlayers.get(playerId);
    if (!entity) return;
    entity.rig.playEmote(emote);
  }

  public applyAuthoritativeHealth(nextHealth: number, knockback?: [number, number, number]) {
    this.lastDamageTime = performance.now();
    this.setHealth(nextHealth);
    if (knockback) {
      this.playerVel.add(new THREE.Vector3(knockback[0], knockback[1], knockback[2]));
    }
  }

  public applyAuthoritativeKO() {
    this.triggerDeath(false);
  }

  public applyRemotePlayerKO(playerId: string) {
    const entity = this.remotePlayers.get(playerId);
    if (!entity) return;
    if (entity.health > 0) {
      playOofSound(0.7);
    }
    entity.health = 0;
    entity.rig.updateHealthBar(0);
    entity.rig.setDeadPose(true);
  }

  public applyRemotePlayerRespawn(playerId: string) {
    const entity = this.remotePlayers.get(playerId);
    if (!entity) return;
    entity.health = 100;
    entity.rig.updateHealthBar(100);
    entity.rig.setDeadPose(false);
  }

  public applyRemoteBrickCreate(brick: BrickInstance) {
    if (this.brickMeshMap.has(brick.id)) return; // idempotent guard
    this.isRemoteSync = true;
    this.bricks.push(brick);
    this.spawnBrickMesh(brick);
    if (!brick.anchored) {
      this.dynamicBricks.push(brick);
    }
    this.callbacks.onBricksChange?.([...this.bricks]);
    this.isRemoteSync = false;
  }

  public applyRemoteBrickUpdate(brick: BrickInstance) {
    this.isRemoteSync = true;
    if (this.brickMeshMap.has(brick.id)) {
      this.updateBrick(brick.id, brick);
    } else {
      this.applyRemoteBrickCreate(brick);
    }
    this.isRemoteSync = false;
  }

  public applyRemoteBrickDelete(brickId: string) {
    if (!this.brickMeshMap.has(brickId)) return;
    this.isRemoteSync = true;
    this.removeBrick(brickId);
    this.isRemoteSync = false;
  }

  public spawnRemoteProjectile(evt: RemoteProjectileEvent) {
    const origin = new THREE.Vector3(evt.origin[0], evt.origin[1], evt.origin[2]);
    const velocity = new THREE.Vector3(evt.velocity[0], evt.velocity[1], evt.velocity[2]);
    if (evt.kind === 'rocket') {
      playRocketFireSound();
      const rocket = new THREE.Group();
      const bodyGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.4, 8);
      bodyGeo.rotateX(Math.PI / 2);
      const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: '#f5cd2f', roughness: 0.3 }));
      rocket.add(body);
      const tipGeo = new THREE.ConeGeometry(0.25, 0.5, 8);
      tipGeo.rotateX(Math.PI / 2);
      const tip = new THREE.Mesh(tipGeo, new THREE.MeshStandardMaterial({ color: '#c4281c', roughness: 0.3 }));
      tip.position.set(0, 0, 0.95);
      rocket.add(tip);
      rocket.position.copy(origin);
      if (velocity.lengthSq() > 0.01) {
        rocket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), velocity.clone().normalize());
      }
      this.projectileGroup.add(rocket);
      this.projectiles.push({ mesh: rocket, velocity, type: 'rocket', lifetime: 5.0, isRemote: true });
    } else if (evt.kind === 'superball') {
      playSuperballBounceSound();
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 16, 16),
        new THREE.MeshStandardMaterial({ color: '#ff2222', roughness: 0.1 })
      );
      ball.position.copy(origin);
      this.projectileGroup.add(ball);
      this.projectiles.push({ mesh: ball, velocity, type: 'superball', lifetime: 8.0, bounces: 0, isRemote: true });
    } else if (evt.kind === 'bomb') {
      playBlockSnapSound();
      const bomb = new THREE.Group();
      bomb.add(new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 16, 16),
        new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.2 })
      ));
      const fuse = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.4, 6),
        new THREE.MeshStandardMaterial({ color: '#f5cd2f', roughness: 0.5 })
      );
      fuse.position.set(0, 0.75, 0);
      bomb.add(fuse);
      bomb.position.copy(origin);
      this.projectileGroup.add(bomb);
      this.projectiles.push({ mesh: bomb, velocity: new THREE.Vector3(), type: 'bomb', lifetime: 2.8, isRemote: true });
    }
  }

  public spawnRemoteExplosion(posTuple: [number, number, number], radius: number) {
    this.triggerExplosion(new THREE.Vector3(posTuple[0], posTuple[1], posTuple[2]), radius, true);
  }

  private setHealth(nextHealth: number) {
    this.health = Math.max(0, Math.min(100, nextHealth));
    this.character.updateHealthBar(this.health);
    const rounded = Math.round(this.health);
    if (rounded !== this.lastReportedHealth) {
      this.lastReportedHealth = rounded;
      this.callbacks.onHealthChange(rounded);
    }
  }

  public triggerLunge() {
    if (this.isDead) return;
    if (
      this.year <= 2005 &&
      (this.activeTool === 'sword' ||
        this.activeTool === 'rocket' ||
        this.activeTool === 'superball' ||
        this.activeTool === 'timebomb')
    ) {
      return;
    }
    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.playerYaw);

    if (this.activeTool === 'sword') {
      playSwordSlashSound();
      this.character.animate(0.016, false, false, true);
      // Boost player forward slightly
      this.playerVel.addScaledVector(forward, 14);

      // Hit check in front of player
      const swordPos = this.playerPos.clone().addScaledVector(forward, 2.5);
      this.checkSwordHit(swordPos);
      this.callbacks.onLocalSlash?.({ x: swordPos.x, y: swordPos.y + 1.5, z: swordPos.z });
    } else if (this.activeTool === 'rocket') {
      this.fireRocket();
    } else if (this.activeTool === 'superball') {
      this.fireSuperball();
    } else if (this.activeTool === 'timebomb') {
      this.placeBomb();
    } else if (this.activeTool === 'trowel') {
      // Mobile / quick-build: place a grid-snapped brick directly in front of the player
      playBlockSnapSound();
      const { sx, sy, sz } = this.parseSize(this.selectedBrickSize);
      const reach = Math.max(3.5, Math.max(sx, sz) / 2 + 2.2);
      const target = this.playerPos.clone().addScaledVector(forward, reach);

      const placeX = Math.round(target.x);
      const placeY = Math.max(sy / 2, Math.round((this.playerPos.y + sy / 2) * 2) / 2);
      const placeZ = Math.round(target.z);

      const newBrick: BrickInstance = {
        id: `brick_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: 'Part',
        x: placeX,
        y: placeY,
        z: placeZ,
        sizeX: sx,
        sizeY: sy,
        sizeZ: sz,
        color: this.selectedColor,
        surface: this.selectedSurface,
        anchored: this.isAnchored
      };

      this.bricks.push(newBrick);
      this.spawnBrickMesh(newBrick);
      if (!newBrick.anchored) {
        this.dynamicBricks.push(newBrick);
      }
      this.selectBrickById(newBrick.id);
      this.callbacks.onBricksChange?.([...this.bricks]);
      if (!this.isRemoteSync) this.callbacks.onLocalBrickCreate?.(newBrick);
      this.callbacks.onStudioLog?.(`Inserted Part (${sx}x${sy}x${sz}) at (${placeX}, ${placeY}, ${placeZ}).`);
    } else if (this.activeTool === 'paint' || this.activeTool === 'delete' || this.activeTool === 'cursor') {
      // Cast forward ray from chest/eye height so mobile Action button interacts with parts ahead
      const origin = this.playerPos.clone().add(new THREE.Vector3(0, 2.2, 0));
      _raycaster.set(origin, forward.clone().normalize());
      _raycaster.far = 14;
      const hits = _raycaster.intersectObjects(this.brickGroup.children, false);
      _raycaster.far = Infinity;

      const hitBrick = hits.find(h => Boolean((h.object as THREE.Mesh).userData?.brickId));
      const brickId = hitBrick ? ((hitBrick.object as THREE.Mesh).userData.brickId as string) : null;

      if (brickId) {
        if (this.activeTool === 'delete') {
          playBlockDeleteSound();
          this.removeBrick(brickId);
          this.callbacks.onStudioLog?.(`Deleted Part (${brickId}).`);
        } else if (this.activeTool === 'paint') {
          playBlockSnapSound();
          this.updateBrick(brickId, {
            color: this.selectedColor,
            surface: this.selectedSurface
          });
          this.callbacks.onStudioLog?.(`Painted Part ${this.selectedColor} (${this.selectedSurface}).`);
        } else {
          this.selectBrickById(brickId);
        }
      } else if (this.activeTool === 'cursor') {
        this.selectBrickById(null);
      }
    }
  }

  private checkSwordHit(pos: THREE.Vector3) {
    // Check if near any unanchored brick to knock it flying!
    this.bricks.forEach(b => {
      const dist = pos.distanceTo(new THREE.Vector3(b.x, b.y, b.z));
      if (dist < 3.5) {
        playSwordHitSound();
        if (b.anchored) {
          b.anchored = false;
          this.dynamicBricks.push(b);
        }
        b.velocity = {
          x: (Math.random() - 0.5) * 12,
          y: Math.random() * 10 + 6,
          z: (Math.random() - 0.5) * 12
        };
      }
    });
  }

  private fireRocket() {
    playRocketFireSound();
    const rocket = new THREE.Group();
    const bodyGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.4, 8);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#f5cd2f', roughness: 0.3 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    rocket.add(body);

    const tipGeo = new THREE.ConeGeometry(0.25, 0.5, 8);
    tipGeo.rotateX(Math.PI / 2);
    const tipMat = new THREE.MeshStandardMaterial({ color: '#c4281c', roughness: 0.3 });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.set(0, 0, 0.95);
    rocket.add(tip);

    // Compute shoot vector from camera/player
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    rocket.position.copy(this.playerPos).add(new THREE.Vector3(0, 2.2, 0)).addScaledVector(dir, 1.8);
    rocket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);

    const velocity = dir.clone().multiplyScalar(42);
    this.projectileGroup.add(rocket);
    this.projectiles.push({
      mesh: rocket,
      velocity,
      type: 'rocket',
      lifetime: 5.0
    });
    this.callbacks.onLocalProjectile?.(
      'rocket',
      [rocket.position.x, rocket.position.y, rocket.position.z],
      [velocity.x, velocity.y, velocity.z]
    );
  }

  private fireSuperball() {
    playSuperballBounceSound();
    const ballGeo = new THREE.SphereGeometry(0.45, 16, 16);
    const ballMat = new THREE.MeshStandardMaterial({ color: '#ff2222', roughness: 0.1 });
    const ball = new THREE.Mesh(ballGeo, ballMat);

    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    ball.position.copy(this.playerPos).add(new THREE.Vector3(0, 2, 0)).addScaledVector(dir, 1.5);

    const velocity = dir.clone().multiplyScalar(32).add(new THREE.Vector3(0, 4, 0));
    this.projectileGroup.add(ball);
    this.projectiles.push({
      mesh: ball,
      velocity,
      type: 'superball',
      lifetime: 8.0,
      bounces: 0
    });
    this.callbacks.onLocalProjectile?.(
      'superball',
      [ball.position.x, ball.position.y, ball.position.z],
      [velocity.x, velocity.y, velocity.z]
    );
  }

  private placeBomb() {
    playBlockSnapSound();
    const bomb = new THREE.Group();
    const sphereGeo = new THREE.SphereGeometry(0.65, 16, 16);
    const sphereMat = new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.2 });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    bomb.add(sphere);

    // Fuse
    const fuseGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.4, 6);
    const fuseMat = new THREE.MeshStandardMaterial({ color: '#f5cd2f', roughness: 0.5 });
    const fuse = new THREE.Mesh(fuseGeo, fuseMat);
    fuse.position.set(0, 0.75, 0);
    bomb.add(fuse);

    bomb.position.copy(this.playerPos).add(new THREE.Vector3(0, 0.7, 0));
    this.projectileGroup.add(bomb);

    this.projectiles.push({
      mesh: bomb,
      velocity: new THREE.Vector3(0, 0, 0),
      type: 'bomb',
      lifetime: 2.8
    });
    this.callbacks.onLocalProjectile?.(
      'bomb',
      [bomb.position.x, bomb.position.y, bomb.position.z],
      [0, 0, 0]
    );
  }

  private triggerExplosion(pos: THREE.Vector3, radius: number = 8.5, isRemote = false) {
    playExplosionSound();

    if (!isRemote) {
      this.callbacks.onLocalExplosion?.([pos.x, pos.y, pos.z], radius);
    }

    // Visual expanding blast wave
    const waveGeo = new THREE.SphereGeometry(radius * 0.9, 16, 16);
    const waveMat = new THREE.MeshBasicMaterial({
      color: '#ffaa00',
      transparent: true,
      opacity: 0.75,
      wireframe: true
    });
    const wave = new THREE.Mesh(waveGeo, waveMat);
    wave.position.copy(pos);
    this.scene.add(wave);

    // Fade and expand wave
    let scale = 0.2;
    const expandInterval = setInterval(() => {
      scale += 0.25;
      wave.scale.set(scale, scale, scale);
      waveMat.opacity -= 0.15;
      if (waveMat.opacity <= 0) {
        clearInterval(expandInterval);
        this.scene.remove(wave);
        waveGeo.dispose();
        waveMat.dispose();
      }
    }, 30);

    // Unanchor & blast all bricks within radius!
    this.bricks.forEach(b => {
      const brickPos = new THREE.Vector3(b.x, b.y, b.z);
      const dist = pos.distanceTo(brickPos);
      if (dist < radius) {
        if (b.anchored) {
          b.anchored = false;
          this.dynamicBricks.push(b);
        }
        const force = (1 - dist / radius) * 28;
        const pushDir = brickPos.clone().sub(pos).normalize();
        b.velocity = {
          x: pushDir.x * force + (Math.random() - 0.5) * 8,
          y: Math.max(8, pushDir.y * force) + Math.random() * 10,
          z: pushDir.z * force + (Math.random() - 0.5) * 8
        };
      }
    });

    // Player knockback & damage if close (in solo mode; multiplayer damage is authoritative from server)
    if (!this.isMultiplayerActive && !isRemote) {
      const playerDist = pos.distanceTo(this.playerPos);
      if (playerDist < radius + 1) {
        const dmg = Math.round((1 - playerDist / (radius + 1)) * 60);
        if (dmg > 0) {
          this.lastDamageTime = performance.now();
          this.setHealth(this.health - dmg);
        }
        const push = this.playerPos.clone().sub(pos).normalize().multiplyScalar(15);
        this.playerVel.add(push);
        if (this.health <= 0) {
          this.resetPlayer();
        }
      }

      this.knockouts++;
      this.callbacks.onKnockoutsChange(this.knockouts);
    }
  }

  private tryBeginGizmoRotate(clientX: number, clientY: number): boolean {
    if (
      this.studioModeState !== 'edit' ||
      this.activeTool !== 'rotate' ||
      !this.selectedBrickId ||
      !this.rotateGizmoGroup
    ) {
      return false;
    }

    const brick = this.bricks.find(b => b.id === this.selectedBrickId);
    if (!brick) return false;

    const rect = this.container.getBoundingClientRect();
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    _raycaster.setFromCamera(_mouse, this.camera);
    const hits = _raycaster.intersectObjects(this.rotateGizmoGroup.children, false);
    const hit = hits.find(h => {
      const axis = h.object.userData?.rotateAxis;
      return axis === 'x' || axis === 'y' || axis === 'z';
    });
    if (!hit) return false;

    const axis = hit.object.userData.rotateAxis as 'x' | 'y' | 'z';
    const worldAxis =
      axis === 'x'
        ? _vec3A.set(1, 0, 0)
        : axis === 'y'
        ? _vec3A.set(0, 1, 0)
        : _vec3A.set(0, 0, 1);
    const camToBrick = _vec3B.copy(this.camera.position).sub(_vec3C.set(brick.x, brick.y, brick.z));
    this.activeRotateScreenSign = worldAxis.dot(camToBrick) >= 0 ? -1 : 1;

    this.activeRotateAxis = axis;
    this.activeRotateStartMouse = { x: clientX, y: clientY };
    this.activeRotateStartAngles = {
      rotX: brick.rotX || 0,
      rotY: brick.rotY || 0,
      rotZ: brick.rotZ || 0
    };
    this.activeRotateLastSnap = 0;
    this.updateRotationGizmo();
    return true;
  }

  private updateGizmoRotate(clientX: number, clientY: number, fineMode = false) {
    if (!this.activeRotateAxis || !this.selectedBrickId) return;
    const brick = this.bricks.find(b => b.id === this.selectedBrickId);
    if (!brick) return;

    const rect = this.container.getBoundingClientRect();
    _vec3A.set(brick.x, brick.y, brick.z).project(this.camera);
    const cx = ((_vec3A.x + 1) * 0.5) * rect.width + rect.left;
    const cy = ((-_vec3A.y + 1) * 0.5) * rect.height + rect.top;

    const sx = this.activeRotateStartMouse.x - cx;
    const sy = this.activeRotateStartMouse.y - cy;
    const mx = clientX - cx;
    const my = clientY - cy;

    let rawDeg: number;
    if (Math.hypot(sx, sy) > 10 && Math.hypot(mx, my) > 10) {
      const a0 = Math.atan2(sy, sx);
      const a1 = Math.atan2(my, mx);
      const diff = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
      rawDeg = THREE.MathUtils.radToDeg(diff) * this.activeRotateScreenSign;
    } else {
      rawDeg = (clientX - this.activeRotateStartMouse.x) * 0.8 * this.activeRotateScreenSign;
    }

    const snapStep = fineMode ? 1 : 15;
    const snappedDelta = Math.round(rawDeg / snapStep) * snapStep;
    if (snappedDelta !== this.activeRotateLastSnap) {
      this.activeRotateLastSnap = snappedDelta;
      if (!fineMode) playBlockSnapSound();
    }

    if (this.activeRotateAxis === 'x') {
      this.updateBrick(brick.id, {
        rotX: this.normalizeDegrees(this.activeRotateStartAngles.rotX + snappedDelta)
      });
    } else if (this.activeRotateAxis === 'y') {
      this.updateBrick(brick.id, {
        rotY: this.normalizeDegrees(this.activeRotateStartAngles.rotY + snappedDelta)
      });
    } else {
      this.updateBrick(brick.id, {
        rotZ: this.normalizeDegrees(this.activeRotateStartAngles.rotZ + snappedDelta)
      });
    }
  }

  private endGizmoRotate() {
    if (!this.activeRotateAxis) return;
    const b = this.selectedBrickId
      ? this.bricks.find(brick => brick.id === this.selectedBrickId)
      : null;
    if (b) {
      this.callbacks.onStudioLog?.(
        `Rotated "${b.name || 'Part'}" -> (${Math.round(b.rotX || 0)}°, ${Math.round(b.rotY || 0)}°, ${Math.round(b.rotZ || 0)}°).`
      );
    }
    this.activeRotateAxis = null;
    this.activeRotateTouchId = null;
    this.updateRotationGizmo();
  }

  // Handle click in world (Building, Deleting, Painting, or Brickbattle Tools)
  private handlePointerDown(e: MouseEvent) {
    if (e.button === 2) {
      this.isRightMouseDown = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      return;
    }

    if (e.button !== 0) return;
    if (this.tryBeginGizmoRotate(e.clientX, e.clientY)) {
      return;
    }
    this.interactAtScreenPoint(e.clientX, e.clientY);
  }

  public interactAtScreenPoint(clientX: number, clientY: number) {
    const rect = this.container.getBoundingClientRect();
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    _raycaster.setFromCamera(_mouse, this.camera);
    const intersects = _raycaster.intersectObjects([this.baseplateMesh, ...this.brickGroup.children]);

    if (this.studioModeState !== 'edit' && (this.activeTool === 'sword' || this.activeTool === 'rocket' || this.activeTool === 'superball' || this.activeTool === 'timebomb')) {
      this.triggerLunge();
      return;
    }

    if (intersects.length > 0) {
      const hit = intersects[0];
      const clickedMesh = hit.object as THREE.Mesh;
      const brickId = clickedMesh.userData.brickId;

      if (this.activeTool === 'delete') {
        if (brickId) {
          playBlockDeleteSound();
          this.removeBrick(brickId);
          this.callbacks.onStudioLog?.(`Deleted Part (${brickId}).`);
        }
      } else if (this.activeTool === 'paint') {
        if (brickId) {
          playBlockSnapSound();
          this.updateBrick(brickId, {
            color: this.selectedColor,
            surface: this.selectedSurface
          });
          this.callbacks.onStudioLog?.(`Painted Part ${this.selectedColor} (${this.selectedSurface}).`);
        }
      } else if (this.activeTool === 'trowel') {
        // Place new brick snapped on the hit normal!
        playBlockSnapSound();
        const normal = hit.face ? hit.face.normal : new THREE.Vector3(0, 1, 0);
        const { sx, sy, sz } = this.parseSize(this.selectedBrickSize);

        // Snap coordinates to 1-stud grid
        const placeX = Math.round(hit.point.x + normal.x * (sx / 2));
        const placeY = Math.max(sy / 2, Math.round((hit.point.y + normal.y * (sy / 2)) * 2) / 2);
        const placeZ = Math.round(hit.point.z + normal.z * (sz / 2));

        const newBrick: BrickInstance = {
          id: `brick_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: 'Part',
          x: placeX,
          y: placeY,
          z: placeZ,
          sizeX: sx,
          sizeY: sy,
          sizeZ: sz,
          color: this.selectedColor,
          surface: this.selectedSurface,
          anchored: this.isAnchored
        };

        this.bricks.push(newBrick);
        this.spawnBrickMesh(newBrick);
        if (!newBrick.anchored) {
          this.dynamicBricks.push(newBrick);
        }
        this.selectBrickById(newBrick.id);
        this.callbacks.onBricksChange?.([...this.bricks]);
        if (!this.isRemoteSync) this.callbacks.onLocalBrickCreate?.(newBrick);
        this.callbacks.onStudioLog?.(`Inserted Part (${sx}x${sy}x${sz}) at (${placeX}, ${placeY}, ${placeZ}).`);
      } else {
        if (brickId) {
          const clickedBrick = this.bricks.find(b => b.id === brickId);
          const vehicleKind = clickedBrick ? this.getVehicleKindFromAction(clickedBrick.touchAction) : null;
          const gearPickup = clickedBrick ? this.getGearToolFromAction(clickedBrick.touchAction) : null;
          if (clickedBrick && vehicleKind && this.studioModeState !== 'edit') {
            this.spawnVehicleFromPad(clickedBrick, vehicleKind);
          } else if (clickedBrick && gearPickup && this.studioModeState !== 'edit') {
            this.triggerGearGiver(clickedBrick, gearPickup.tool, gearPickup.label);
          } else {
            const clickedVehicle =
              this.studioModeState !== 'edit' ? this.findVehicleByBrickId(brickId) : null;
            if (clickedVehicle) {
              this.toggleDriveVehicle(clickedVehicle.id);
            } else {
              this.selectBrickById(brickId);
            }
          }
        } else {
          this.selectBrickById(null);
        }
      }
    } else {
      this.selectBrickById(null);
    }
  }

  private parseSize(size: BrickSize): { sx: number; sy: number; sz: number } {
    switch (size) {
      case '1x1x1': return { sx: 1, sy: 1, sz: 1 };
      case '2x2x1': return { sx: 2, sy: 1, sz: 2 };
      case '2x4x1': return { sx: 2, sy: 1, sz: 4 };
      case '4x4x1': return { sx: 4, sy: 1, sz: 4 };
      case '4x2x2': return { sx: 4, sy: 2, sz: 2 };
      case '8x8x1': return { sx: 8, sy: 1, sz: 8 };
      default: return { sx: 2, sy: 1, sz: 4 };
    }
  }

  private removeBrick(brickId: string) {
    const idx = this.bricks.findIndex(b => b.id === brickId);
    if (idx !== -1) {
      this.bricks.splice(idx, 1);
    }
    const mesh = this.brickMeshMap.get(brickId);
    if (mesh) {
      this.brickGroup.remove(mesh);
      mesh.geometry.dispose();
      this.brickMeshMap.delete(brickId);
    }
    const dynIdx = this.dynamicBricks.findIndex(b => b.id === brickId);
    if (dynIdx !== -1) {
      this.dynamicBricks.splice(dynIdx, 1);
    }
    if (this.selectedBrickId === brickId) {
      this.selectBrickById(null);
    }
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (v.brickIds.delete(brickId)) {
        v.parts = v.parts.filter(p => p.id !== brickId);
        if (v.parts.length === 0) {
          if (this.drivingVehicleId === v.id) this.drivingVehicleId = null;
          if (this.nearbyVehicleId === v.id) this.nearbyVehicleId = null;
          this.vehicles.splice(i, 1);
        }
      }
    }
    this.callbacks.onBricksChange?.([...this.bricks]);
    if (!this.isRemoteSync) this.callbacks.onLocalBrickDelete?.(brickId);
  }

  public selectBrickById(brickId: string | null) {
    if (this.selectionHelper) {
      this.scene.remove(this.selectionHelper);
      this.selectionHelper.dispose();
      this.selectionHelper = null;
    }

    this.selectedBrickId = brickId;
    if (!brickId) {
      this.clearRotationGizmo();
      this.callbacks.onSelectedBrickChange(null);
      return;
    }

    const brick = this.bricks.find(b => b.id === brickId) || null;
    const mesh = this.brickMeshMap.get(brickId);
    if (brick && mesh) {
      this.selectionHelper = new THREE.BoxHelper(mesh, this.year === 2004 ? '#00ff88' : '#00a2ff');
      this.scene.add(this.selectionHelper);
    }
    this.updateRotationGizmo();
    this.callbacks.onSelectedBrickChange(brick ? { ...brick } : null);
  }

  public focusOnBrick(brickId: string) {
    const brick = this.bricks.find(b => b.id === brickId);
    if (!brick) return;
    this.studioTarget.set(brick.x, brick.y, brick.z);
    this.cameraDistance = Math.max(10, Math.min(24, Math.max(brick.sizeX, brick.sizeY, brick.sizeZ) * 2.5 + 8));
    this.selectBrickById(brickId);
  }

  public insertBrick(partial: Partial<BrickInstance>): BrickInstance {
    playBlockSnapSound();
    const sx = partial.sizeX ?? 2;
    const sy = partial.sizeY ?? 1;
    const sz = partial.sizeZ ?? 4;
    const brick: BrickInstance = {
      id: `brick_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: partial.name || 'Part',
      x: partial.x ?? Math.round(this.studioTarget.x),
      y: partial.y ?? Math.max(sy / 2, Math.round(this.studioTarget.y)),
      z: partial.z ?? Math.round(this.studioTarget.z),
      ...(typeof partial.rotX === 'number' && partial.rotX !== 0 ? { rotX: this.normalizeDegrees(partial.rotX) } : {}),
      ...(typeof partial.rotY === 'number' && partial.rotY !== 0 ? { rotY: this.normalizeDegrees(partial.rotY) } : {}),
      ...(typeof partial.rotZ === 'number' && partial.rotZ !== 0 ? { rotZ: this.normalizeDegrees(partial.rotZ) } : {}),
      sizeX: sx,
      sizeY: sy,
      sizeZ: sz,
      color: partial.color ?? this.selectedColor,
      surface: partial.surface ?? this.selectedSurface,
      anchored: partial.anchored ?? true,
      ...(partial.meshType ? { meshType: partial.meshType } : {}),
      ...(partial.meshObjText ? { meshObjText: partial.meshObjText } : {}),
      transparency: partial.transparency ?? 0,
      isLava: partial.isLava,
      touchAction: partial.touchAction,
      teleportTarget: partial.teleportTarget
    };

    this.bricks.push(brick);
    this.spawnBrickMesh(brick);
    if (!brick.anchored) {
      this.dynamicBricks.push(brick);
    }
    this.selectBrickById(brick.id);
    this.callbacks.onBricksChange?.([...this.bricks]);
    if (!this.isRemoteSync) this.callbacks.onLocalBrickCreate?.(brick);
    this.callbacks.onStudioLog?.(`Instance.new("Part") -> ${brick.name} (${sx}x${sy}x${sz})`);
    return brick;
  }

  public insertToolboxParts(assetName: string, parts: Omit<BrickInstance, 'id'>[]) {
    if (!parts.length) return;
    playBlockSnapSound();
    const baseX = Math.round(this.studioTarget.x);
    const baseZ = Math.round(this.studioTarget.z);
    let lastBrickId: string | null = null;
    const insertedBricks: BrickInstance[] = [];

    parts.forEach((p, idx) => {
      const brick: BrickInstance = {
        ...p,
        id: `tb_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        x: baseX + p.x,
        y: Math.max(p.sizeY / 2, p.y),
        z: baseZ + p.z
      };
      this.bricks.push(brick);
      this.spawnBrickMesh(brick);
      if (!brick.anchored) {
        this.dynamicBricks.push(brick);
      }
      if (!this.isRemoteSync) this.callbacks.onLocalBrickCreate?.(brick);
      insertedBricks.push(brick);
      lastBrickId = brick.id;
    });

    const detectedKind = this.detectVehicleKindFromBricks(assetName, parts);
    if (detectedKind && insertedBricks.length >= 5) {
      this.registerVehicle(
        detectedKind,
        VEHICLE_BLUEPRINTS[detectedKind].label,
        baseX,
        0,
        baseZ,
        insertedBricks.map((b, i) => ({
          id: b.id,
          localX: parts[i].x,
          localY: Math.max(parts[i].sizeY / 2, parts[i].y),
          localZ: parts[i].z,
          baseRotX: parts[i].rotX || 0,
          baseRotY: parts[i].rotY || 0,
          baseRotZ: parts[i].rotZ || 0
        }))
      );
      this.callbacks.onTouchEvent?.(`Inserted drivable ${VEHICLE_BLUEPRINTS[detectedKind].label}! Press E or tap Drive.`);
    }

    if (lastBrickId) {
      this.selectBrickById(lastBrickId);
    }
    this.callbacks.onBricksChange?.([...this.bricks]);
    this.callbacks.onStudioLog?.(`Toolbox.Insert("${assetName}") -> ${parts.length} Part(s) at (${baseX}, ${baseZ}).`);
  }

  private getVehicleKindFromAction(
    action?: TouchActionType
  ): VehicleSpawnerKind | null {
    switch (action) {
      case 'spawn_car': return 'car';
      case 'spawn_truck': return 'truck';
      case 'spawn_bus': return 'bus';
      case 'spawn_rocket': return 'rocket';
      case 'spawn_plane': return 'plane';
      default: return null;
    }
  }

  private getGearToolFromAction(
    action?: TouchActionType
  ): { tool: ToolType; label: string } | null {
    switch (action) {
      case 'give_sword': return { tool: 'sword', label: 'Linked Sword' };
      case 'give_rocket': return { tool: 'rocket', label: 'Rocket Launcher' };
      case 'give_superball': return { tool: 'superball', label: 'Superball' };
      case 'give_timebomb': return { tool: 'timebomb', label: 'Timebomb' };
      default: return null;
    }
  }

  private triggerGearGiver(pad: BrickInstance, tool: ToolType, label: string) {
    if (this.year < 2006) {
      this.callbacks.onTouchEvent?.('Combat gear unlocks in 2006+!');
      return;
    }
    const key = `gear_${pad.touchAction}_${Math.round(pad.x / 5)}_${Math.round(pad.z / 5)}`;
    const now = performance.now();
    const last = this.brickTouchCooldowns.get(key) || 0;
    if (now - last < 900) return;
    this.brickTouchCooldowns.set(key, now);
    playBlockSnapSound();
    this.callbacks.onGearPickup?.(tool, label);
    this.callbacks.onTouchEvent?.(`Equipped ${label} from Gear Toolbox!`);
  }

  private spawnVehicleFromPad(
    pad: BrickInstance,
    kind: VehicleSpawnerKind
  ) {
    if (this.year < 2007 || this.year > 2015) {
      this.callbacks.onTouchEvent?.('Vehicle Spawners work in 2007-2015!');
      return;
    }

    const spawnerKey = `${kind}_${Math.round(pad.x / 6)}_${Math.round(pad.z / 6)}`;
    const now = performance.now();
    const lastSpawn = this.brickTouchCooldowns.get(spawnerKey) || 0;
    if (now - lastSpawn < 1200) return;
    this.brickTouchCooldowns.set(spawnerKey, now);

    // Replace previous vehicle spawned by this same spawner pad
    const prevIds = this.spawnedVehiclesByPad.get(spawnerKey);
    if (prevIds && prevIds.length > 0) {
      prevIds.forEach(id => this.removeBrick(id));
      this.spawnedVehiclesByPad.delete(spawnerKey);
    }

    const spawnerParts = this.bricks.filter(
      b => b.touchAction === pad.touchAction && Math.hypot(b.x - pad.x, b.z - pad.z) <= 5.5
    );
    const anchorBrick = spawnerParts.reduce(
      (lowest, cur) => (cur.y - cur.sizeY / 2 < lowest.y - lowest.sizeY / 2 ? cur : lowest),
      pad
    );
    const { label, parts } = VEHICLE_BLUEPRINTS[kind];
    const offsetX =
      kind === 'bus' ? 21 : kind === 'plane' ? 20 : kind === 'truck' ? 18 : kind === 'rocket' ? 15 : 14;
    const baseX = Math.round(anchorBrick.x + offsetX);
    const baseY = Math.max(0, Math.round((anchorBrick.y - anchorBrick.sizeY / 2) * 2) / 2);
    const baseZ = Math.round(anchorBrick.z);
    const stamp = Date.now();
    const createdIds: string[] = [];
    const vehicleParts: ActiveVehicle['parts'] = [];

    parts.forEach((p, idx) => {
      const localY = Math.max(p.sizeY / 2, p.y);
      const brick: BrickInstance = {
        ...p,
        id: `veh_${kind}_${stamp}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        x: baseX + p.x,
        y: Math.max(p.sizeY / 2, baseY + localY),
        z: baseZ + p.z
      };
      this.bricks.push(brick);
      this.spawnBrickMesh(brick);
      createdIds.push(brick.id);
      vehicleParts.push({
        id: brick.id,
        localX: p.x,
        localY,
        localZ: p.z,
        baseRotX: p.rotX || 0,
        baseRotY: p.rotY || 0,
        baseRotZ: p.rotZ || 0
      });
      if (!this.isRemoteSync) this.callbacks.onLocalBrickCreate?.(brick);
    });

    this.spawnedVehiclesByPad.set(spawnerKey, createdIds);
    this.registerVehicle(kind, label, baseX, baseY, baseZ, vehicleParts, spawnerKey);
    this.callbacks.onBricksChange?.([...this.bricks]);
    playSuperballBounceSound();
    this.callbacks.onTouchEvent?.(`Spawned ${label}! Press E or tap Drive!`);
    this.callbacks.onStudioLog?.(`VehicleSpawner -> ${label} (${parts.length} parts) at (${baseX}, ${baseY}, ${baseZ}).`);
  }

  private resetVehiclesState() {
    this.vehicles = [];
    this.drivingVehicleId = null;
    this.nearbyVehicleId = null;
    this.touchVehicleUp = false;
    this.touchVehicleDown = false;
    this.emitVehicleHud(true);
  }

  private detectVehicleKindFromBricks(
    assetName: string,
    parts: Omit<BrickInstance, 'id'>[]
  ): VehicleSpawnerKind | null {
    if (parts.some(p => p.touchAction && p.touchAction.startsWith('spawn_'))) return null;
    const names = parts.map(p => (p.name || '').toLowerCase());
    if (names.includes('carchassis') || /car model/i.test(assetName)) return 'car';
    if (names.includes('truckchassis') || /truck model/i.test(assetName)) return 'truck';
    if (names.includes('buschassis') || /bus model/i.test(assetName)) return 'bus';
    if (names.includes('rocketpadbase') || /rocket model/i.test(assetName)) return 'rocket';
    if (names.includes('planefuselage') || /plane model/i.test(assetName)) return 'plane';
    return null;
  }

  private getVehicleStats(kind: VehicleSpawnerKind) {
    switch (kind) {
      case 'car':
        return { seatLocal: { x: -0.75, y: 2.5, z: 0 }, maxSpeed: 48, accel: 36, turnRate: 2.25 };
      case 'truck':
        return { seatLocal: { x: 5.8, y: 3.15, z: 0 }, maxSpeed: 34, accel: 22, turnRate: 1.65 };
      case 'bus':
        return { seatLocal: { x: 7.9, y: 3.05, z: 0 }, maxSpeed: 31, accel: 20, turnRate: 1.4 };
      case 'rocket':
        return { seatLocal: { x: 0, y: 13.8, z: 0 }, maxSpeed: 54, accel: 34, turnRate: 1.9 };
      case 'plane':
        return { seatLocal: { x: 2.4, y: 4.1, z: 0 }, maxSpeed: 60, accel: 32, turnRate: 1.85 };
    }
  }

  private registerVehicle(
    kind: VehicleSpawnerKind,
    label: string,
    x: number,
    baseY: number,
    z: number,
    parts: ActiveVehicle['parts'],
    spawnerKey?: string
  ) {
    if (spawnerKey) {
      const existingIdx = this.vehicles.findIndex(v => v.spawnerKey === spawnerKey);
      if (existingIdx !== -1) {
        if (this.drivingVehicleId === this.vehicles[existingIdx].id) {
          this.exitVehicle();
        }
        this.vehicles.splice(existingIdx, 1);
      }
    }
    const stats = this.getVehicleStats(kind);
    const vehicle: ActiveVehicle = {
      id: `v_${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      kind,
      label,
      spawnerKey,
      x,
      y: baseY,
      z,
      baseY,
      yaw: 0,
      pitch: 0,
      speed: 0,
      vertSpeed: 0,
      boostTimer: 0,
      brickIds: new Set(parts.map(p => p.id)),
      parts,
      seatLocal: stats.seatLocal,
      maxSpeed: stats.maxSpeed,
      accel: stats.accel,
      turnRate: stats.turnRate
    };
    this.vehicles.push(vehicle);
    this.emitVehicleHud(true);
  }

  private findVehicleByBrickId(brickId: string): ActiveVehicle | null {
    return this.vehicles.find(v => v.brickIds.has(brickId)) || null;
  }

  public toggleDriveVehicle(preferredId?: string) {
    if (this.studioModeState !== 'client' && this.studioModeState !== 'play') return;
    if (this.isDead) return;

    if (this.drivingVehicleId) {
      this.exitVehicle();
      return;
    }

    const targetId = preferredId || this.nearbyVehicleId;
    if (!targetId) return;
    const v = this.vehicles.find(item => item.id === targetId);
    if (!v) return;

    this.drivingVehicleId = v.id;
    this.touchVehicleUp = false;
    this.touchVehicleDown = false;
    this.playerVel.set(0, 0, 0);
    this.isGrounded = true;
    playBlockSnapSound();
    this.callbacks.onTouchEvent?.(
      v.kind === 'plane'
        ? `Flying ${v.label}! WASD/Joystick + Space/Up!`
        : v.kind === 'rocket'
        ? `Inside ${v.label}! Hold Space or Launch!`
        : `Driving ${v.label}! WASD/Joystick to steer!`
    );
    this.emitVehicleHud(true);
  }

  public exitVehicle() {
    if (!this.drivingVehicleId) return;
    const v = this.vehicles.find(item => item.id === this.drivingVehicleId);
    this.drivingVehicleId = null;
    this.touchVehicleUp = false;
    this.touchVehicleDown = false;
    if (v) {
      const sideDist = v.kind === 'plane' ? 11 : v.kind === 'rocket' ? 9 : v.kind === 'bus' || v.kind === 'truck' ? 7.5 : 6.2;
      this.playerPos.set(
        v.x + Math.sin(v.yaw) * sideDist,
        Math.max(0.2, v.y + 0.8),
        v.z + Math.cos(v.yaw) * sideDist
      );
      this.playerVel.set(0, 4, 0);
      this.isGrounded = false;
      v.speed = 0;
      v.vertSpeed = 0;
      playBlockSnapSound();
      this.callbacks.onTouchEvent?.(`Exited ${v.label}.`);
      this.callbacks.onBricksChange?.([...this.bricks]);
    }
    this.emitVehicleHud(true);
  }

  public setVehicleVerticalInput(up: boolean, down: boolean) {
    this.touchVehicleUp = up;
    this.touchVehicleDown = down;
  }

  public triggerVehicleHornOrBoost() {
    if (!this.drivingVehicleId) return;
    const v = this.vehicles.find(item => item.id === this.drivingVehicleId);
    if (!v) return;
    v.boostTimer = 1.6;
    if (v.kind === 'rocket' || v.kind === 'plane') {
      playRocketFireSound();
    } else {
      playSuperballBounceSound();
    }
    this.callbacks.onTouchEvent?.(`${v.label} Turbo Boost!`);
  }

  private applyVehicleTransform(v: ActiveVehicle) {
    const cosY = Math.cos(v.yaw);
    const sinY = Math.sin(v.yaw);
    const cosP = Math.cos(v.pitch);
    const sinP = Math.sin(v.pitch);

    for (let i = 0; i < v.parts.length; i++) {
      const p = v.parts[i];
      const brick = this.bricks.find(b => b.id === p.id);
      const mesh = this.brickMeshMap.get(p.id);
      if (!brick || !mesh) continue;

      const pitchedX = p.localX * cosP - p.localY * sinP;
      const pitchedY = p.localX * sinP + p.localY * cosP;
      const worldX = v.x + pitchedX * cosY + p.localZ * sinY;
      const worldY = Math.max(brick.sizeY / 2, v.y + pitchedY);
      const worldZ = v.z - pitchedX * sinY + p.localZ * cosY;

      brick.x = worldX;
      brick.y = worldY;
      brick.z = worldZ;
      brick.rotY = this.normalizeDegrees(p.baseRotY + THREE.MathUtils.radToDeg(v.yaw));

      mesh.position.set(worldX, worldY, worldZ);
      _rotEuler.set(
        THREE.MathUtils.degToRad(p.baseRotX),
        v.yaw + THREE.MathUtils.degToRad(p.baseRotY),
        THREE.MathUtils.degToRad(p.baseRotZ) + v.pitch,
        'YXZ'
      );
      mesh.quaternion.setFromEuler(_rotEuler);
    }
  }

  private emitVehicleHud(force = false) {
    if (!this.callbacks.onVehicleChange) return;
    const now = performance.now();
    if (!force && now - this.lastVehicleHudEmit < 80) return;

    const driving = this.drivingVehicleId
      ? this.vehicles.find(v => v.id === this.drivingVehicleId) || null
      : null;
    const nearby = !driving && this.nearbyVehicleId
      ? this.vehicles.find(v => v.id === this.nearbyVehicleId) || null
      : null;

    const speedMph = driving
      ? Math.round(Math.hypot(driving.speed, driving.vertSpeed) * 1.45)
      : 0;
    const altitude = driving ? Math.max(0, Math.round(driving.y - driving.baseY)) : 0;
    const key = `${driving?.id || ''}|${nearby?.id || ''}|${speedMph}|${altitude}`;
    if (!force && key === this.lastVehicleHudKey) return;

    this.lastVehicleHudEmit = now;
    this.lastVehicleHudKey = key;
    this.callbacks.onVehicleChange({
      nearbyVehicleId: nearby?.id || null,
      nearbyLabel: nearby?.label || null,
      nearbyKind: nearby?.kind || null,
      drivingVehicleId: driving?.id || null,
      drivingLabel: driving?.label || null,
      drivingKind: driving?.kind || null,
      speedMph,
      altitude
    });
  }

  public updateBrick(brickId: string, patch: Partial<BrickInstance>) {
    const target = this.bricks.find(b => b.id === brickId);
    const mesh = this.brickMeshMap.get(brickId);
    if (!target || !mesh) return;

    const prevAnchored = target.anchored;
    const sizeChanged =
      (patch.sizeX !== undefined && patch.sizeX !== target.sizeX) ||
      (patch.sizeY !== undefined && patch.sizeY !== target.sizeY) ||
      (patch.sizeZ !== undefined && patch.sizeZ !== target.sizeZ);

    Object.assign(target, patch);
    if (patch.rotX !== undefined) target.rotX = this.normalizeDegrees(patch.rotX);
    if (patch.rotY !== undefined) target.rotY = this.normalizeDegrees(patch.rotY);
    if (patch.rotZ !== undefined) target.rotZ = this.normalizeDegrees(patch.rotZ);
    if (patch.touchAction === 'kill') target.isLava = true;
    else if (patch.touchAction !== undefined) target.isLava = false;

    this.applyBrickTransform(mesh, target);

    if (sizeChanged || patch.meshType !== undefined || patch.meshObjText !== undefined) {
      mesh.geometry.dispose();
      mesh.geometry = createBrickGeometry(target);
    }

    const oldMat = mesh.material as THREE.MeshStandardMaterial;
    oldMat.dispose();
    mesh.material = this.createSurfaceMaterial(
      target.color,
      target.surface,
      Math.max(1, target.sizeX),
      Math.max(1, target.sizeZ),
      target.transparency || 0
    );

    if (prevAnchored !== target.anchored) {
      if (!target.anchored) {
        if (!this.dynamicBricks.some(d => d.id === target.id)) {
          this.dynamicBricks.push(target);
        }
      } else {
        this.dynamicBricks = this.dynamicBricks.filter(d => d.id !== target.id);
        target.velocity = { x: 0, y: 0, z: 0 };
      }
    }

    if (this.selectedBrickId === brickId) {
      if (this.selectionHelper) {
        this.selectionHelper.update();
      }
      if (this.rotateGizmoGroup) {
        this.rotateGizmoGroup.position.set(target.x, target.y, target.z);
        if (sizeChanged) this.updateRotationGizmo();
      }
    }

    this.callbacks.onBricksChange?.([...this.bricks]);
    if (!this.isRemoteSync) this.callbacks.onLocalBrickUpdate?.({ ...target });
    if (this.selectedBrickId === brickId) {
      this.callbacks.onSelectedBrickChange({ ...target });
    }
  }

  public duplicateBrick(brickId: string): BrickInstance | null {
    const source = this.bricks.find(b => b.id === brickId);
    if (!source) return null;
    return this.insertBrick({
      ...source,
      name: `${source.name || 'Part'} (Copy)`,
      x: source.x + 2,
      y: source.y,
      z: source.z
    });
  }

  public deleteBrickById(brickId: string) {
    playBlockDeleteSound();
    this.removeBrick(brickId);
    this.callbacks.onStudioLog?.(`Removed Part (${brickId}).`);
  }

  public nudgeSelectedBrick(dx: number, dy: number, dz: number) {
    if (!this.selectedBrickId) return;
    const b = this.bricks.find(brick => brick.id === this.selectedBrickId);
    if (!b) return;
    this.updateBrick(b.id, {
      x: b.x + dx,
      y: Math.max(b.sizeY / 2, b.y + dy),
      z: b.z + dz
    });
  }

  public rotateSelectedBrick(dxDeg: number, dyDeg: number, dzDeg: number) {
    if (!this.selectedBrickId) return;
    const b = this.bricks.find(brick => brick.id === this.selectedBrickId);
    if (!b) return;
    playBlockSnapSound();
    const nextX = this.normalizeDegrees((b.rotX || 0) + dxDeg);
    const nextY = this.normalizeDegrees((b.rotY || 0) + dyDeg);
    const nextZ = this.normalizeDegrees((b.rotZ || 0) + dzDeg);
    this.updateBrick(b.id, {
      rotX: nextX,
      rotY: nextY,
      rotZ: nextZ
    });
    this.callbacks.onStudioLog?.(
      `Rotated "${b.name || 'Part'}" -> (${nextX}°, ${nextY}°, ${nextZ}°).`
    );
  }

  public updateLighting(skyColor: string, fogColor: string) {
    this.currentSkyColor = skyColor;
    this.currentFogColor = fogColor;
    this.currentSkyPresetId = null;
    this.dynamicTimeSkyOverride = false;
    this.applySkyAppearance();
    if (this.isDynamicLightingActive()) {
      const lowerSky = skyColor.toLowerCase();
      if (lowerSky === '#0f172a') this.dynamicLighting.timeOfDay = 23.0;
      else if (lowerSky === '#e0a96d') this.dynamicLighting.timeOfDay = 18.2;
      else if (lowerSky === '#5c94cc') this.dynamicLighting.timeOfDay = 14.25;
      this.applyDynamicLightingState();
      this.pointLightSyncTimer = 99;
    }
    this.callbacks.onStudioLog?.(`Lighting updated (Sky: ${skyColor}, Fog: ${fogColor}).`);
  }

  public applyToolboxSky(skyPresetId: string, skyColor: string, fogColor: string, label?: string) {
    this.currentSkyPresetId = skyPresetId;
    this.currentSkyColor = skyColor;
    this.currentFogColor = fogColor;
    this.dynamicTimeSkyOverride = false;
    this.applySkyAppearance();
    this.callbacks.onStudioLog?.(`Applied Toolbox Sky: ${label || skyPresetId}.`);
  }

  public getLighting(): { skyColor: string; fogColor: string; skyPresetId?: string } {
    return {
      skyColor: this.currentSkyColor,
      fogColor: this.currentFogColor,
      skyPresetId: this.currentSkyPresetId || undefined
    };
  }

  public updateDynamicLighting(patch: Partial<DynamicLightingSettings>) {
    this.dynamicLighting = { ...this.dynamicLighting, ...patch };
    if (patch.timeOfDay !== undefined && isDynamicLightingSupportedYear(this.year)) {
      this.dynamicTimeSkyOverride = true;
    }
    this.applyDynamicLightingState();
    this.pointLightSyncTimer = 99;
    this.syncDynamicPointLights();
    if (patch.enabled !== undefined) {
      this.callbacks.onStudioLog?.(
        `2013 Dynamic Lighting ${patch.enabled ? 'ENABLED' : 'disabled'}.`
      );
    }
  }

  public getDynamicLighting(): DynamicLightingSettings {
    return { ...this.dynamicLighting };
  }

  public getBaseplateColor(): string {
    return this.currentBaseplateColor;
  }

  public updateBaseplateColor(hex: string) {
    this.currentBaseplateColor = hex;
    const baseplateMat = this.baseplateMesh.material as THREE.MeshStandardMaterial;
    baseplateMat.color.set(hex);
    baseplateMat.needsUpdate = true;
    this.callbacks.onStudioLog?.(`Baseplate Color updated to ${hex}.`);
  }

  public captureThumbnailDataUrl(width = 480, height = 270): string | undefined {
    try {
      this.renderer.render(this.scene, this.camera);
      const src = this.renderer.domElement;
      const out = document.createElement('canvas');
      out.width = width;
      out.height = height;
      const ctx = out.getContext('2d');
      if (!ctx) return undefined;
      ctx.drawImage(src, 0, 0, width, height);
      return out.toDataURL('image/jpeg', 0.84);
    } catch {
      return undefined;
    }
  }

  public resetToBlankPlace(template: 'blank' | 'obby' | 'arena' = 'blank') {
    const starterBricks = generateStarterTemplateBricks(template);
    const bpColor = template === 'arena' ? '#635f61' : '#3c7a2b';
    this.updateLighting('#5c94cc', '#a8d2ff');
    this.updateBaseplateColor(bpColor);
    this.checkpointPos = null;
    this.activatedCheckpoints.clear();
    this.loadSavedBricks(starterBricks);
    this.playerPos.set(0, 3, 18);
    this.playerVel.set(0, 0, 0);
    this.studioTarget.set(0, 4, 4);
    this.callbacks.onStudioLog?.(`Created new ${template} place (${starterBricks.length} Parts).`);
  }

  public getBricks(): BrickInstance[] {
    return [...this.bricks];
  }

  public getSavedBricks(): BrickInstance[] {
    return JSON.parse(JSON.stringify(this.bricks));
  }

  public loadSavedBricks(bricks: BrickInstance[]) {
    this.selectBrickById(null);
    // Clear current
    while (this.brickGroup.children.length > 0) {
      const mesh = this.brickGroup.children[0] as THREE.Mesh;
      this.brickGroup.remove(mesh);
      mesh.geometry.dispose();
    }
    this.brickMeshMap.clear();
    this.bricks = bricks;
    this.dynamicBricks = [];

    this.bricks.forEach(b => {
      this.spawnBrickMesh(b);
      if (!b.anchored) {
        this.dynamicBricks.push(b);
      }
    });
    this.maxStages = this.bricks.reduce((max, b) => Math.max(max, b.stageNumber || 0), 0);
    if (this.maxStages > 0 && this.currentStage === 0) {
      this.currentStage = 1;
    } else if (this.maxStages === 0) {
      this.currentStage = 0;
    }
    this.callbacks.onStageChange?.(this.currentStage, this.maxStages);
    this.callbacks.onBricksChange?.([...this.bricks]);
  }

  // Event bindings
  private onKeyDown = (e: KeyboardEvent) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    ) {
      return;
    }
    if (typeof e.key !== 'string') return;
    const lowerKey = e.key.toLowerCase();
    this.keys[lowerKey] = true;

    // 2011+ Classic Shift-Lock Switch toggle
    if (
      (e.code === 'ShiftLeft' || e.code === 'ShiftRight') &&
      !e.repeat &&
      this.studioModeState === 'client' &&
      this.year >= 2011 &&
      this.shiftLockEnabled
    ) {
      this.shiftLockActive = !this.shiftLockActive;
    }

    // Classic Roblox Studio R (Yaw) & T (Tilt Pitch) & Y (Roll) quick rotation hotkeys
    if (this.studioModeState === 'edit' && this.selectedBrickId) {
      const step = e.shiftKey ? -45 : 45;
      if (lowerKey === 'r') {
        e.preventDefault();
        this.rotateSelectedBrick(0, step, 0);
        return;
      }
      if (lowerKey === 't') {
        e.preventDefault();
        this.rotateSelectedBrick(step, 0, 0);
        return;
      }
    }

    if (
      lowerKey === 'e' &&
      !e.repeat &&
      (this.studioModeState === 'client' || this.studioModeState === 'play') &&
      !this.isDead
    ) {
      if (this.drivingVehicleId || this.nearbyVehicleId) {
        this.toggleDriveVehicle();
        return;
      }
    }

    if (lowerKey === 'h' && !e.repeat && this.drivingVehicleId) {
      this.triggerVehicleHornOrBoost();
      return;
    }

    if (e.code === 'Space' && !this.isDead) {
      if (this.drivingVehicleId) {
        const v = this.vehicles.find(item => item.id === this.drivingVehicleId);
        if (v && v.kind !== 'plane' && v.kind !== 'rocket') {
          this.exitVehicle();
          this.playerVel.y = 14;
        }
        return;
      }
      if (this.isGrounded) {
        playJumpSound(this.year);
        this.playerVel.y = 15;
        this.isGrounded = false;
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (typeof e.key !== 'string') return;
    this.keys[e.key.toLowerCase()] = false;
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.activeRotateAxis) {
      this.updateGizmoRotate(e.clientX, e.clientY, e.shiftKey);
      return;
    }

    if (this.isRightMouseDown) {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      const ySign = this.invertCameraY ? -1 : 1;
      const sens = 0.005 * this.cameraSensitivity;
      this.cameraYaw -= dx * sens;
      this.cameraPitch = Math.max(0.05, Math.min(Math.PI * 0.48, this.cameraPitch + dy * sens * ySign));
      return;
    }

    if (this.studioModeState === 'edit' && this.activeTool === 'rotate' && this.rotateGizmoGroup) {
      const rect = this.container.getBoundingClientRect();
      _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_mouse, this.camera);
      const hits = _raycaster.intersectObjects(this.rotateGizmoGroup.children, false);
      const hitAxis = (hits.find(h => h.object.userData?.rotateAxis)?.object.userData.rotateAxis || null) as 'x' | 'y' | 'z' | null;
      if (hitAxis !== this.hoveredRotateAxis) {
        this.hoveredRotateAxis = hitAxis;
        this.updateRotationGizmo();
      }
    } else if (this.hoveredRotateAxis !== null) {
      this.hoveredRotateAxis = null;
      this.updateRotationGizmo();
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0 && this.activeRotateAxis) {
      this.endGizmoRotate();
    }
    if (e.button === 2) {
      this.isRightMouseDown = false;
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.cameraDistance = Math.max(1, Math.min(75, this.cameraDistance + e.deltaY * 0.02));
    this.isFirstPerson = this.cameraDistance < 2.0;
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault(); // Prevent right-click browser menu
  };

  private onResize = () => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public setTouchMoveVector(x: number, z: number) {
    this.touchMoveVector.x = Math.max(-1, Math.min(1, x));
    this.touchMoveVector.z = Math.max(-1, Math.min(1, z));
  }

  public triggerJump() {
    if (this.isDead) return;
    if (this.drivingVehicleId) {
      const v = this.vehicles.find(item => item.id === this.drivingVehicleId);
      if (v && (v.kind === 'plane' || v.kind === 'rocket')) {
        this.triggerVehicleHornOrBoost();
      } else {
        this.exitVehicle();
        this.playerVel.y = 14;
      }
      return;
    }
    if (this.isGrounded) {
      playJumpSound(this.year);
      this.playerVel.y = 15;
      this.isGrounded = false;
    }
  }

  public triggerAction() {
    this.triggerLunge();
  }

  private onTouchStart = (e: TouchEvent) => {
    if (e.targetTouches.length === 1 && this.touchLookId === null && this.activeRotateTouchId === null) {
      const touch = e.targetTouches[0];
      if (this.tryBeginGizmoRotate(touch.clientX, touch.clientY)) {
        this.activeRotateTouchId = touch.identifier;
        return;
      }
      this.touchLookId = touch.identifier;
      this.touchLookStartX = touch.clientX;
      this.touchLookStartY = touch.clientY;
      this.touchLookLastX = touch.clientX;
      this.touchLookLastY = touch.clientY;
      this.touchMoved = false;
    } else if (e.targetTouches.length === 2) {
      this.pinchDist = Math.hypot(
        e.targetTouches[0].clientX - e.targetTouches[1].clientX,
        e.targetTouches[0].clientY - e.targetTouches[1].clientY
      );
      this.touchMoved = true;
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    if (this.activeRotateTouchId !== null) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === this.activeRotateTouchId) {
          this.updateGizmoRotate(touch.clientX, touch.clientY, false);
          return;
        }
      }
    }

    if (e.targetTouches.length === 2) {
      const currentDist = Math.hypot(
        e.targetTouches[0].clientX - e.targetTouches[1].clientX,
        e.targetTouches[0].clientY - e.targetTouches[1].clientY
      );
      const diff = this.pinchDist - currentDist;
      this.cameraDistance = Math.max(1, Math.min(75, this.cameraDistance + diff * 0.05));
      this.isFirstPerson = this.cameraDistance < 2.0;
      this.pinchDist = currentDist;
      this.touchMoved = true;
      return;
    }

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === this.touchLookId) {
        const dx = touch.clientX - this.touchLookLastX;
        const dy = touch.clientY - this.touchLookLastY;
        const distFromStart = Math.hypot(
          touch.clientX - this.touchLookStartX,
          touch.clientY - this.touchLookStartY
        );
        if (distFromStart > 8) {
          this.touchMoved = true;
        }

        const ySign = this.invertCameraY ? -1 : 1;
        const sens = 0.006 * this.cameraSensitivity;
        this.cameraYaw -= dx * sens;
        this.cameraPitch = Math.max(0.05, Math.min(Math.PI * 0.48, this.cameraPitch + dy * sens * ySign));
        this.touchLookLastX = touch.clientX;
        this.touchLookLastY = touch.clientY;
        break;
      }
    }
  };

  private onTouchEnd = (e: TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === this.activeRotateTouchId) {
        this.endGizmoRotate();
        break;
      }
      if (touch.identifier === this.touchLookId) {
        if (!this.touchMoved) {
          this.interactAtScreenPoint(touch.clientX, touch.clientY);
        }
        this.touchLookId = null;
        this.touchMoved = false;
        break;
      }
    }
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.container.addEventListener('mousedown', (e) => this.handlePointerDown(e));
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    this.container.addEventListener('wheel', this.onWheel, { passive: false });
    this.container.addEventListener('contextmenu', this.onContextMenu);
    this.container.addEventListener('touchstart', this.onTouchStart, { passive: true });
    this.container.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.container.addEventListener('touchend', this.onTouchEnd);
    window.addEventListener('resize', this.onResize);
  }

  private unbindEvents() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.container.removeEventListener('touchstart', this.onTouchStart);
    this.container.removeEventListener('touchmove', this.onTouchMove);
    this.container.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('resize', this.onResize);
  }

  // Animation Loop adhering to Three.js skill
  private startLoop() {
    const afterDraw = (cb: () => void) => {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      const delta = Math.min(this.clock.getDelta(), 0.1);
      this.updatePhysics(delta);
      this.updateCamera();
      this.updateProjectiles(delta);
      this.updateDynamicLightingFrame(delta);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private updatePhysics(delta: number) {
    // Decay timers
    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - delta);
    if (this.teleportCooldown > 0) this.teleportCooldown = Math.max(0, this.teleportCooldown - delta);

    // In Studio Edit or Run mode, WASD/Arrows pan the Studio camera target!
    if (this.studioModeState === 'edit' || this.studioModeState === 'run') {
      let panX = this.touchMoveVector.x;
      let panZ = this.touchMoveVector.z;
      let panY = 0;

      if (this.keys['w'] || this.keys['arrowup']) panZ -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) panZ += 1;
      if (this.keys['a'] || this.keys['arrowleft']) panX -= 1;
      if (this.keys['d'] || this.keys['arrowright']) panX += 1;
      if (this.keys['e']) panY += 1;
      if (this.keys['q']) panY -= 1;

      if (Math.abs(panX) > 0.05 || Math.abs(panZ) > 0.05 || Math.abs(panY) > 0.05) {
        const panVec = new THREE.Vector3(panX, 0, panZ);
        if (panVec.lengthSq() > 0) {
          panVec.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraYaw);
        }
        this.studioTarget.addScaledVector(panVec, 24 * delta);
        this.studioTarget.y = Math.max(0.5, this.studioTarget.y + panY * 16 * delta);
      }

      if (this.studioModeState === 'edit') {
        if (this.selectionHelper) this.selectionHelper.update();
        return; // Physics paused in Studio Edit mode!
      }
    }

    if (this.isDead && (this.studioModeState === 'client' || this.studioModeState === 'play')) {
      this.isLocalMoving = false;
      this.character.group.position.copy(this.playerPos);
      this.character.group.rotation.y = this.playerYaw;
      for (const remote of this.remotePlayers.values()) {
        remote.rig.group.position.lerp(remote.targetPos, Math.min(1, delta * 14));
        remote.rig.group.rotation.y = THREE.MathUtils.damp(remote.rig.group.rotation.y, remote.targetYaw, 14, delta);
        if (remote.health > 0) {
          remote.rig.animate(delta, remote.isMoving, remote.isJumping, remote.lastSlashTrigger);
        }
        remote.lastSlashTrigger = false;
      }
      return;
    }

    // 1. Player Movement Input (Keyboard + Mobile Touch Joystick)
    let moveX = this.touchMoveVector.x;
    let moveZ = this.touchMoveVector.z;

    if (this.studioModeState === 'client' || this.studioModeState === 'play') {
      if (this.keys['w'] || this.keys['arrowup']) moveZ -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) moveZ += 1;
      if (this.keys['a'] || this.keys['arrowleft']) moveX -= 1;
      if (this.keys['d'] || this.keys['arrowright']) moveX += 1;
    }

    // Clamp total magnitude
    const len = Math.hypot(moveX, moveZ);
    if (len > 1) {
      moveX /= len;
      moveZ /= len;
    }

    // 1b. Update nearby vehicle & active driving physics (PC + Mobile)
    if (this.studioModeState === 'client' || this.studioModeState === 'play') {
      const activeVehicle = this.drivingVehicleId
        ? this.vehicles.find(v => v.id === this.drivingVehicleId) || null
        : null;

      if (activeVehicle) {
        if (activeVehicle.boostTimer > 0) {
          activeVehicle.boostTimer = Math.max(0, activeVehicle.boostTimer - delta);
        }
        const throttle = -moveZ; // W / Joystick Up => +1 forward
        const steer = -moveX;    // A / Joystick Left => +1 left turn
        const boostMult = activeVehicle.boostTimer > 0 ? 1.55 : 1.0;
        const maxSpd = activeVehicle.maxSpeed * boostMult;

        if (activeVehicle.kind === 'rocket') {
          const climbInput =
            this.keys[' '] || this.keys['space'] || this.touchVehicleUp || throttle > 0.2;
          const descInput = this.keys['c'] || this.keys['q'] || this.touchVehicleDown;
          if (climbInput) {
            activeVehicle.vertSpeed = THREE.MathUtils.damp(activeVehicle.vertSpeed, 34 * boostMult, 3.5, delta);
          } else if (descInput) {
            activeVehicle.vertSpeed = THREE.MathUtils.damp(activeVehicle.vertSpeed, -24, 4, delta);
          } else {
            activeVehicle.vertSpeed = THREE.MathUtils.damp(activeVehicle.vertSpeed, activeVehicle.y > activeVehicle.baseY + 0.5 ? -5 : 0, 2.5, delta);
          }
          activeVehicle.y = Math.max(activeVehicle.baseY, Math.min(220, activeVehicle.y + activeVehicle.vertSpeed * delta));
          if (activeVehicle.y <= activeVehicle.baseY) activeVehicle.vertSpeed = 0;
          activeVehicle.speed = THREE.MathUtils.damp(activeVehicle.speed, throttle * 16 * boostMult, 4, delta);
          activeVehicle.yaw += steer * activeVehicle.turnRate * 0.7 * delta;
          activeVehicle.pitch = THREE.MathUtils.damp(activeVehicle.pitch, -throttle * 0.14, 5, delta);
          activeVehicle.x += Math.cos(activeVehicle.yaw) * activeVehicle.speed * delta;
          activeVehicle.z -= Math.sin(activeVehicle.yaw) * activeVehicle.speed * delta;
        } else if (activeVehicle.kind === 'plane') {
          const climbInput = this.keys[' '] || this.keys['space'] || this.touchVehicleUp;
          const descInput = this.keys['c'] || this.keys['q'] || this.touchVehicleDown;
          const targetSpeed =
            Math.abs(throttle) > 0.05
              ? throttle * maxSpd
              : activeVehicle.y > activeVehicle.baseY + 1.5
              ? 22 * boostMult
              : 0;
          activeVehicle.speed = THREE.MathUtils.damp(activeVehicle.speed, targetSpeed, 2.6, delta);
          const targetVert = climbInput ? 22 : descInput ? -20 : 0;
          activeVehicle.vertSpeed = THREE.MathUtils.damp(activeVehicle.vertSpeed, targetVert, 4.0, delta);
          activeVehicle.y = Math.max(activeVehicle.baseY, Math.min(180, activeVehicle.y + activeVehicle.vertSpeed * delta));
          if (activeVehicle.y <= activeVehicle.baseY) activeVehicle.vertSpeed = 0;
          activeVehicle.yaw += steer * activeVehicle.turnRate * delta;
          activeVehicle.pitch = THREE.MathUtils.damp(
            activeVehicle.pitch,
            THREE.MathUtils.clamp(activeVehicle.vertSpeed * 0.015, -0.32, 0.32),
            6,
            delta
          );
          activeVehicle.x += Math.cos(activeVehicle.yaw) * activeVehicle.speed * delta;
          activeVehicle.z -= Math.sin(activeVehicle.yaw) * activeVehicle.speed * delta;
        } else {
          // Ground vehicles: Car, Truck, Bus
          if (Math.abs(throttle) > 0.05) {
            const targetSpd = throttle > 0 ? throttle * maxSpd : throttle * (maxSpd * 0.55);
            activeVehicle.speed = THREE.MathUtils.damp(activeVehicle.speed, targetSpd, activeVehicle.accel * 0.14, delta);
          } else {
            activeVehicle.speed = THREE.MathUtils.damp(activeVehicle.speed, 0, 5.5, delta);
          }
          const dirSign = activeVehicle.speed >= -0.5 ? 1 : -1;
          const steerScale = Math.min(1, Math.abs(activeVehicle.speed) / 8 + 0.25);
          activeVehicle.yaw += steer * activeVehicle.turnRate * steerScale * dirSign * delta;
          activeVehicle.pitch = 0;
          activeVehicle.x += Math.cos(activeVehicle.yaw) * activeVehicle.speed * delta;
          activeVehicle.z -= Math.sin(activeVehicle.yaw) * activeVehicle.speed * delta;
        }

        activeVehicle.x = Math.max(-245, Math.min(245, activeVehicle.x));
        activeVehicle.z = Math.max(-245, Math.min(245, activeVehicle.z));
        this.applyVehicleTransform(activeVehicle);

        // Seat character inside vehicle
        const cosY = Math.cos(activeVehicle.yaw);
        const sinY = Math.sin(activeVehicle.yaw);
        const seatX = activeVehicle.x + activeVehicle.seatLocal.x * cosY + activeVehicle.seatLocal.z * sinY;
        const seatZ = activeVehicle.z - activeVehicle.seatLocal.x * sinY + activeVehicle.seatLocal.z * cosY;
        this.playerPos.set(seatX, activeVehicle.y + activeVehicle.seatLocal.y, seatZ);
        this.playerYaw = activeVehicle.yaw + Math.PI / 2;
        this.isLocalMoving = Math.abs(activeVehicle.speed) > 1;
        this.character.group.position.copy(this.playerPos);
        this.character.group.rotation.y = this.playerYaw;
        this.character.animate(delta, false, false);

        // Smooth chase camera when not manually orbiting
        if (!this.isRightMouseDown && this.touchLookId === null && !this.shiftLockActive) {
          const desiredYaw = activeVehicle.yaw - Math.PI / 2;
          let diff = desiredYaw - this.cameraYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.cameraYaw += diff * Math.min(1, delta * 3.5);
        }

        this.emitVehicleHud(false);
        for (const remote of this.remotePlayers.values()) {
          remote.rig.group.position.lerp(remote.targetPos, Math.min(1, delta * 14));
          remote.rig.group.rotation.y = THREE.MathUtils.damp(remote.rig.group.rotation.y, remote.targetYaw, 14, delta);
          if (remote.health > 0) {
            remote.rig.animate(delta, remote.isMoving, remote.isJumping, remote.lastSlashTrigger);
          }
          remote.lastSlashTrigger = false;
        }
        return;
      } else {
        let closestId: string | null = null;
        let closestDist = 20;
        for (let i = 0; i < this.vehicles.length; i++) {
          const v = this.vehicles[i];
          const d = Math.hypot(v.x - this.playerPos.x, v.z - this.playerPos.z);
          if (d < closestDist && Math.abs(v.y - this.playerPos.y) < 18) {
            closestDist = d;
            closestId = v.id;
          }
        }
        this.nearbyVehicleId = closestId;
        this.emitVehicleHud(false);
      }
    }

    const isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05;
    this.isLocalMoving = isMoving;

    if (isMoving) {
      // Move relative to camera yaw
      const moveVec = new THREE.Vector3(moveX, 0, moveZ).normalize();
      moveVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraYaw);

      const speed = this.speedBoostTimer > 0 ? 23.5 : 13.5;
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, moveVec.x * speed, 12, delta);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, moveVec.z * speed, 12, delta);

      // Rotate player towards movement direction
      const targetAngle = Math.atan2(moveVec.x, moveVec.z);
      this.playerYaw = THREE.MathUtils.damp(this.playerYaw, targetAngle, 14, delta);
    } else {
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, 0, 10, delta);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, 0, 10, delta);
    }

    // 2. Gravity
    const gravity = -32;
    this.playerVel.y += gravity * delta;

    // Apply movement
    this.playerPos.x += this.playerVel.x * delta;
    this.playerPos.y += this.playerVel.y * delta;
    this.playerPos.z += this.playerVel.z * delta;

    // 3. Collision with Ground (Y = 0), Solid Walls, & Part.Touched Interactive Bricks
    let groundHeight = 0;
    const playerRadius = 0.9;
    const playerHeight = 3.8;
    const now = performance.now();
    const toCollect: string[] = [];

    for (let i = 0; i < this.bricks.length; i++) {
      const b = this.bricks[i];
      const rxDeg = b.rotX || 0;
      const ryDeg = b.rotY || 0;
      const rzDeg = b.rotZ || 0;
      const hx = b.sizeX / 2;
      const hy = b.sizeY / 2;
      const hz = b.sizeZ / 2;

      let insideHorizontal = false;
      let topY = b.y + hy;
      let bottomY = b.y - hy;
      let isTilted = rxDeg !== 0 || rzDeg !== 0;

      if (!rxDeg && !ryDeg && !rzDeg) {
        const minX = b.x - hx - playerRadius;
        const maxX = b.x + hx + playerRadius;
        const minZ = b.z - hz - playerRadius;
        const maxZ = b.z + hz + playerRadius;

        if (
          this.playerPos.x >= minX &&
          this.playerPos.x <= maxX &&
          this.playerPos.z >= minZ &&
          this.playerPos.z <= maxZ
        ) {
          insideHorizontal = true;
          if (
            this.playerPos.y < topY - 0.7 &&
            this.playerPos.y + playerHeight > bottomY + 0.15 &&
            b.touchAction !== 'collect'
          ) {
            if (!b.anchored) {
              if (!b.velocity) b.velocity = { x: 0, y: 0, z: 0 };
              const pushX = this.playerPos.x - b.x;
              const pushZ = this.playerPos.z - b.z;
              const pushLen = Math.hypot(pushX, pushZ) || 1;
              b.velocity.x = -(pushX / pushLen) * 9;
              b.velocity.z = -(pushZ / pushLen) * 9;
            } else {
              const dxLeft = Math.abs(this.playerPos.x - minX);
              const dxRight = Math.abs(maxX - this.playerPos.x);
              const dzBack = Math.abs(this.playerPos.z - minZ);
              const dzFront = Math.abs(maxZ - this.playerPos.z);
              const minPen = Math.min(dxLeft, dxRight, dzBack, dzFront);

              if (minPen === dxLeft) this.playerPos.x = minX;
              else if (minPen === dxRight) this.playerPos.x = maxX;
              else if (minPen === dzBack) this.playerPos.z = minZ;
              else this.playerPos.z = maxZ;
            }
          }
        }
      } else if (!isTilted) {
        // Yaw-only OBB collision
        const radY = THREE.MathUtils.degToRad(ryDeg);
        const cosY = Math.cos(radY);
        const sinY = Math.sin(radY);
        const relX = this.playerPos.x - b.x;
        const relZ = this.playerPos.z - b.z;
        const lx = relX * cosY - relZ * sinY;
        const lz = relX * sinY + relZ * cosY;
        const limX = hx + playerRadius;
        const limZ = hz + playerRadius;

        if (Math.abs(lx) <= limX && Math.abs(lz) <= limZ) {
          insideHorizontal = true;
          if (
            this.playerPos.y < topY - 0.7 &&
            this.playerPos.y + playerHeight > bottomY + 0.15 &&
            b.touchAction !== 'collect'
          ) {
            if (!b.anchored) {
              if (!b.velocity) b.velocity = { x: 0, y: 0, z: 0 };
              const pushLen = Math.hypot(relX, relZ) || 1;
              b.velocity.x = -(relX / pushLen) * 9;
              b.velocity.z = -(relZ / pushLen) * 9;
            } else {
              const penLeft = Math.abs(lx + limX);
              const penRight = Math.abs(limX - lx);
              const penBack = Math.abs(lz + limZ);
              const penFront = Math.abs(limZ - lz);
              const minPen = Math.min(penLeft, penRight, penBack, penFront);

              let nextLx = lx;
              let nextLz = lz;
              if (minPen === penLeft) nextLx = -limX;
              else if (minPen === penRight) nextLx = limX;
              else if (minPen === penBack) nextLz = -limZ;
              else nextLz = limZ;

              this.playerPos.x = b.x + nextLx * cosY + nextLz * sinY;
              this.playerPos.z = b.z - nextLx * sinY + nextLz * cosY;
            }
          }
        }
      } else {
        // Full 3D tilted OBB support (ramps, pitched/rolled bricks)
        _rotEuler.set(
          THREE.MathUtils.degToRad(rxDeg),
          THREE.MathUtils.degToRad(ryDeg),
          THREE.MathUtils.degToRad(rzDeg),
          'YXZ'
        );
        _brickQuat.setFromEuler(_rotEuler);
        _invQuat.copy(_brickQuat).invert();

        _vec3A
          .set(this.playerPos.x - b.x, this.playerPos.y - b.y, this.playerPos.z - b.z)
          .applyQuaternion(_invQuat);

        if (
          Math.abs(_vec3A.x) <= hx + playerRadius &&
          Math.abs(_vec3A.z) <= hz + playerRadius &&
          _vec3A.y >= -hy - 0.8 &&
          _vec3A.y <= hy + 2.5
        ) {
          insideHorizontal = true;
          const clampedX = Math.max(-hx, Math.min(hx, _vec3A.x));
          const clampedZ = Math.max(-hz, Math.min(hz, _vec3A.z));
          _vec3B.set(clampedX, hy, clampedZ).applyQuaternion(_brickQuat);
          topY = b.y + _vec3B.y;
          _vec3C.set(clampedX, -hy, clampedZ).applyQuaternion(_brickQuat);
          bottomY = b.y + _vec3C.y;
        }
      }

      if (insideHorizontal) {
        const isTouchingVertically =
          this.playerPos.y <= topY + 0.45 && this.playerPos.y + playerHeight >= bottomY;

        // Top Landing / Stepping
        if (this.playerPos.y >= topY - 0.7 && this.playerPos.y <= topY + 2.5 && b.touchAction !== 'collect') {
          if (topY > groundHeight) {
            groundHeight = topY;
          }
        }

        // Part.Touched Interactive Triggers
        if (isTouchingVertically) {
          const action = b.touchAction || (b.isLava ? 'kill' : undefined);
          if (action) {
            const lastTrigger = this.brickTouchCooldowns.get(b.id) || 0;

            if (action === 'kill') {
              this.lastDamageTime = now;
              if (this.currentMapId === 'obby_100') {
                this.resetPlayer();
                break;
              }
              this.setHealth(this.health - 55 * delta);
              if (this.health <= 0) {
                this.resetPlayer();
                break;
              }
            } else if (action === 'jump' && now - lastTrigger > 350) {
              this.brickTouchCooldowns.set(b.id, now);
              playJumpSound(this.year);
              this.playerVel.y = 26;
              this.isGrounded = false;
              this.callbacks.onTouchEvent?.('Bounce Pad Activated!');
            } else if (action === 'speed' && now - lastTrigger > 1200) {
              this.brickTouchCooldowns.set(b.id, now);
              this.speedBoostTimer = 4.5;
              playSuperballBounceSound();
              this.callbacks.onTouchEvent?.('Speed Boost Activated (4.5s)!');
            } else if (action === 'heal' && now - lastTrigger > 1200) {
              this.brickTouchCooldowns.set(b.id, now);
              if (this.health < 100) {
                this.setHealth(100);
                playBlockSnapSound();
                this.callbacks.onTouchEvent?.('Health Restored to 100%!');
              }
            } else if (action === 'checkpoint' && !this.activatedCheckpoints.has(b.id)) {
              this.activatedCheckpoints.add(b.id);
              this.checkpointPos = new THREE.Vector3(b.x, topY, b.z);
              b.color = '#00ff66';
              const mesh = this.brickMeshMap.get(b.id);
              if (mesh) {
                const mat = mesh.material as THREE.MeshStandardMaterial;
                mat.color.set('#00ff66');
                mat.emissive?.set('#00ff66');
              }
              if (b.stageNumber) {
                this.currentStage = Math.max(this.currentStage, b.stageNumber);
                this.callbacks.onStageChange?.(this.currentStage, this.maxStages);
                if (b.stageNumber === this.maxStages && this.maxStages >= 10) {
                  playSuperballBounceSound();
                  this.callbacks.onTouchEvent?.(`VICTORY! Completed ${this.maxStages}-Stage Obby!`);
                } else {
                  playBlockSnapSound();
                  this.callbacks.onTouchEvent?.(`Stage ${b.stageNumber} / ${this.maxStages} Saved!`);
                }
              } else {
                playBlockSnapSound();
                this.callbacks.onTouchEvent?.('Checkpoint Saved!');
              }
            } else if (action === 'teleport' && b.teleportTarget && this.teleportCooldown <= 0) {
              this.teleportCooldown = 1.2;
              this.playerPos.set(b.teleportTarget[0], b.teleportTarget[1], b.teleportTarget[2]);
              this.playerVel.set(0, 0, 0);
              playJumpSound(this.year);
              this.callbacks.onTouchEvent?.('Teleported!');
              break;
            } else if (action === 'collect') {
              toCollect.push(b.id);
            } else {
              const vehicleKind = this.getVehicleKindFromAction(action);
              if (vehicleKind) {
                this.spawnVehicleFromPad(b, vehicleKind);
              } else {
                const gearPickup = this.getGearToolFromAction(action);
                if (gearPickup) {
                  this.triggerGearGiver(b, gearPickup.tool, gearPickup.label);
                }
              }
            }
          }
        }
      }
    }

    if (toCollect.length > 0) {
      toCollect.forEach(cid => {
        this.removeBrick(cid);
        this.knockouts++;
      });
      this.callbacks.onKnockoutsChange(this.knockouts);
      playSuperballBounceSound();
      this.callbacks.onTouchEvent?.('Collected Classic Tix (+1)!');
    }

    const wasGrounded = this.isGrounded;
    const preLandVelY = this.playerVel.y;

    if (this.playerPos.y <= groundHeight) {
      this.playerPos.y = groundHeight;
      this.playerVel.y = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    if (!wasGrounded && this.isGrounded && preLandVelY < -6) {
      playLandSound(this.year);
    }

    // Classic 2006-2015 rhythmic plastic footstep walk sound
    if (this.year >= 2006 && this.year <= 2015 && isMoving && this.isGrounded) {
      this.walkSoundTimer -= delta;
      if (this.walkSoundTimer <= 0) {
        playWalkStepSound(this.year, this.walkStepIndex++);
        this.walkSoundTimer = this.speedBoostTimer > 0 ? 0.22 : 0.31;
      }
    } else {
      this.walkSoundTimer = 0.05;
    }

    // Void fall reset (Classic Roblox falling into void)
    if (this.playerPos.y < -30) {
      this.resetPlayer();
    }

    // Classic 2006-2015 passive Health regeneration after 2s without damage
    if (
      this.year >= 2006 &&
      this.health > 0 &&
      this.health < 100 &&
      now - this.lastDamageTime > 2000
    ) {
      this.setHealth(this.health + 3 * delta);
    }

    // Update character rig position and rotation
    this.character.group.position.copy(this.playerPos);
    this.character.group.rotation.y = this.playerYaw;
    this.character.animate(delta, isMoving, !this.isGrounded);

    // 4. Update Dynamic Bricks (Physical falling blocks!)
    this.dynamicBricks.forEach(b => {
      if (!b.velocity) b.velocity = { x: 0, y: 0, z: 0 };
      b.velocity.y += gravity * delta;

      b.x += b.velocity.x * delta;
      b.y += b.velocity.y * delta;
      b.z += b.velocity.z * delta;

      // Friction
      b.velocity.x *= 0.98;
      b.velocity.z *= 0.98;

      // Ground bounce
      const halfY = b.sizeY / 2;
      if (b.y <= halfY) {
        b.y = halfY;
        b.velocity.y = -b.velocity.y * 0.35; // Bounce dampening
        if (Math.abs(b.velocity.y) < 0.5) b.velocity.y = 0;
      }

      // Update mesh position
      const mesh = this.brickMeshMap.get(b.id);
      if (mesh) {
        mesh.position.set(b.x, b.y, b.z);
      }
    });

    // 5. Smoothly interpolate and animate Remote Multiplayer Friends
    for (const remote of this.remotePlayers.values()) {
      remote.rig.group.position.lerp(remote.targetPos, Math.min(1, delta * 14));
      remote.rig.group.rotation.y = THREE.MathUtils.damp(
        remote.rig.group.rotation.y,
        remote.targetYaw,
        14,
        delta
      );
      if (remote.health > 0) {
        remote.rig.animate(delta, remote.isMoving, remote.isJumping, remote.lastSlashTrigger);
      }
      remote.lastSlashTrigger = false;
    }
  }

  private updateCamera() {
    if (this.studioModeState === 'edit' || this.studioModeState === 'run') {
      this.character.group.visible = false;
      const cx = this.studioTarget.x + Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch) * this.cameraDistance;
      const cy = this.studioTarget.y + Math.sin(this.cameraPitch) * this.cameraDistance;
      const cz = this.studioTarget.z + Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch) * this.cameraDistance;
      this.camera.position.set(cx, Math.max(1.5, cy), cz);
      this.camera.lookAt(this.studioTarget);
      return;
    }

    if (this.isFirstPerson) {
      // First person view (at avatar head level)
      this.character.group.visible = false;
      this.camera.position.set(this.playerPos.x, this.playerPos.y + 3.65, this.playerPos.z);
      const lookTarget = new THREE.Vector3(
        this.playerPos.x - Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch),
        this.playerPos.y + 3.65 - Math.sin(this.cameraPitch),
        this.playerPos.z - Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch)
      );
      this.camera.lookAt(lookTarget);
    } else {
      this.character.group.visible = true;
      // Optional 2014-2015 Follow Camera Mode gently aligns behind avatar facing
      if (this.cameraMode === 'follow' && !this.isRightMouseDown && !this.shiftLockActive) {
        const moveActive =
          this.keys['w'] || this.keys['a'] || this.keys['s'] || this.keys['d'] ||
          this.keys['arrowup'] || this.keys['arrowdown'] || this.keys['arrowleft'] || this.keys['arrowright'];
        if (moveActive) {
          const desiredYaw = this.playerYaw + Math.PI;
          let diff = desiredYaw - this.cameraYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.cameraYaw += diff * 0.04;
        }
      }
      // Classic 2011+ Shift-Lock over-the-shoulder offset
      const rightOffset = this.shiftLockActive ? 1.8 : 0;
      if (this.shiftLockActive) {
        this.playerYaw = this.cameraYaw + Math.PI;
      }
      const drivingVehicle = this.drivingVehicleId
        ? this.vehicles.find(v => v.id === this.drivingVehicleId) || null
        : null;
      const minDriveDist = drivingVehicle
        ? drivingVehicle.kind === 'rocket'
          ? 34
          : drivingVehicle.kind === 'bus'
          ? 28
          : drivingVehicle.kind === 'plane'
          ? 28
          : drivingVehicle.kind === 'truck'
          ? 24
          : 18
        : 0;
      const effectiveDist = Math.max(this.cameraDistance, minDriveDist);
      const targetHeight = drivingVehicle
        ? drivingVehicle.kind === 'rocket'
          ? 5.5
          : drivingVehicle.kind === 'bus' || drivingVehicle.kind === 'truck'
          ? 3.8
          : 2.8
        : 2.5;
      const targetPos = this.playerPos.clone().add(new THREE.Vector3(
        Math.cos(this.cameraYaw) * rightOffset,
        targetHeight,
        -Math.sin(this.cameraYaw) * rightOffset
      ));
      const cx = targetPos.x + Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch) * effectiveDist;
      const cy = targetPos.y + Math.sin(this.cameraPitch) * effectiveDist;
      const cz = targetPos.z + Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch) * effectiveDist;

      this.camera.position.set(cx, Math.max(1, cy), cz);
      this.camera.lookAt(targetPos);
    }
  }

  private updateProjectiles(delta: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.lifetime -= delta;

      if (p.type === 'rocket') {
        p.mesh.position.addScaledVector(p.velocity, delta);

        // Check collision with ground or bricks
        let hit = false;
        if (p.mesh.position.y <= 0) {
          hit = true;
        } else {
          for (let b of this.bricks) {
            const bPos = new THREE.Vector3(b.x, b.y, b.z);
            if (p.mesh.position.distanceTo(bPos) < Math.max(b.sizeX, b.sizeZ) / 2 + 0.5) {
              hit = true;
              break;
            }
          }
        }

        if (hit || p.lifetime <= 0) {
          this.triggerExplosion(p.mesh.position.clone(), 9.0, Boolean(p.isRemote));
          this.projectileGroup.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
      } else if (p.type === 'superball') {
        // Gravity on superball
        p.velocity.y -= 25 * delta;
        p.mesh.position.addScaledVector(p.velocity, delta);

        // Floor bounce
        if (p.mesh.position.y <= 0.45) {
          p.mesh.position.y = 0.45;
          p.velocity.y = -p.velocity.y * 0.85;
          playSuperballBounceSound();
          p.bounces = (p.bounces || 0) + 1;
        }

        // Hit bricks
        this.bricks.forEach(b => {
          const bPos = new THREE.Vector3(b.x, b.y, b.z);
          if (p.mesh.position.distanceTo(bPos) < 2.0) {
            playSuperballBounceSound();
            if (b.anchored) {
              b.anchored = false;
              this.dynamicBricks.push(b);
            }
            b.velocity = {
              x: (Math.random() - 0.5) * 10,
              y: 8,
              z: (Math.random() - 0.5) * 10
            };
          }
        });

        if ((p.bounces || 0) > 7 || p.lifetime <= 0) {
          this.projectileGroup.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
      } else if (p.type === 'bomb') {
        // Bomb ticks and flashes
        const flashRate = Math.sin((2.8 - p.lifetime) * 15);
        const sphereMesh = (p.mesh as THREE.Group).children[0] as THREE.Mesh;
        if (sphereMesh) {
          (sphereMesh.material as THREE.MeshStandardMaterial).color.set(flashRate > 0 ? '#ff2222' : '#151515');
        }

        if (p.lifetime <= 0) {
          this.triggerExplosion(p.mesh.position.clone(), 12.0, Boolean(p.isRemote));
          this.projectileGroup.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  public resize() {
    this.onResize();
  }

  public dispose() {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
    }
    if (this.deathTimer) {
      window.clearTimeout(this.deathTimer);
      this.deathTimer = null;
    }
    this.clearRotationGizmo();
    if (this.selectionHelper) {
      this.scene.remove(this.selectionHelper);
      this.selectionHelper.dispose();
      this.selectionHelper = null;
    }
    this.unbindEvents();
    this.renderer.dispose();
  }
}
