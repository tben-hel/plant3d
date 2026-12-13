import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ELEV, POS, EQUIPMENT_CATALOG, MODEL_TREE, CAMERA_PRESETS } from './core/layout.js';
import { createFactoryMaterials } from './core/materials.js';
import { buildCivilAndSteel } from './equipment/platforms_stairs.js';
import { buildPipingAndFlows } from './equipment/piping_racks.js';
import { buildInstrumentationAndSafety } from './equipment/ic_safety.js';
import { buildTK051RawGLTank } from './equipment/tk051_raw_gl_tank.js';
import { buildXF051XFilters } from './equipment/xf051_xfilters.js';
import { buildCF051DregsCentrifuges } from './equipment/cf051_dregs_centrifuges.js';
import { buildTK102WeakWashTank } from './equipment/tk102_weak_wash_tank.js';
import { buildTK101CleanGLTank } from './equipment/tk101_clean_gl_tank.js';
import { buildE101GLHeater } from './equipment/e101_gl_heater.js';
import { buildBN201DaySilo } from './equipment/bn201_day_silo.js';
import { buildSL201SlakerClassifier } from './equipment/sl201_slaker_classifier.js';
import { buildCausticizerTrain } from './equipment/r301_causticizers.js';
import { createLimeWhiteHUnit } from './equipment/fl401_limewhite_filters.js';
import { buildFilterAuxiliaries } from './equipment/v402_filter_auxiliaries.js';
import { buildTK501WhiteLiquorTank } from './equipment/tk501_white_liquor_tank.js';
import { buildTK601LimeMudTank } from './equipment/tk601_lime_mud_tank.js';
import { buildFL701LimeDryFilter } from './equipment/fl701_limedry_filter.js';
import { buildFD701FlashDryer } from './equipment/fd701_flash_dryer.js';
import { buildESP701EspAndStack } from './equipment/esp701_esp_stack.js';
import { buildKL801RotaryKiln } from './equipment/kl801_rotary_kiln.js';
import { buildFH801BurnerAndCrusher } from './equipment/fh801_burner_crusher.js';
import { buildBN901LimeBins } from './equipment/bn901_lime_bins.js';
import { createCADGeometryLibrary, PartBatcher } from './core/cadPrimitives.js';
import { createProcessEngine } from './sim/processEngine.js';

export { EQUIPMENT_CATALOG, MODEL_TREE, CAMERA_PRESETS };

// Follow-the-Molecule Guided Cinema Waypoints — Rev 5 True EPC Closed Kraft Lime Cycle!
const CINEMA_STOPS = [
  {
    tag: 'TK-051', pos: [-45.0, 13.0, -0.5], target: [-37.2, 6.2, -11.8], dur: 4.8,
    caption: 'Step 1/13 · TK-051 Raw GL Tank (1,120 m³) — Unclarified green liquor (312.5 m³/h, ~1,800 mg/L dregs) with twin side-entry agitators & 1+1 P-051A/B manifold.',
  },
  {
    tag: 'XF-051A/B', pos: [-20.0, 11.2, -0.5], target: [-27.2, 5.4, -10.2], dur: 5.5,
    caption: 'Step 2/13 · XF-051A/B LimeGreen-Filter™ Crossflow X-Filters — Tube-sheet + 37 tubular socks, piped V-052 6-bar pulse air & TK-056 Acid CIP.',
  },
  {
    tag: 'CF-051A', pos: [-28.0, 8.8, 2.0], target: [-37.3, 4.6, 9.0], dur: 5.8,
    caption: 'Step 3/13 · CF-051A/B 2-Phase Dregs Centrifuges — Exact cake chutes into TK-053 wash repulper (weak wash from TK-102) & dry skip SK-051.',
  },
  {
    tag: 'TK-101', pos: [-24.5, 13.5, -1.0], target: [-15.2, 6.5, -12.0], dur: 4.8,
    caption: 'Step 4/13 · TK-101 Clean GL Tank (1,380 m³) & Cutaway E-101 Heater — 1+1 P-101A/B feeds E-101 on the North rack edge, crossing straight into South SL-201.',
  },
  {
    tag: 'SL-201', pos: [-24.5, 15.2, 0.5], target: [-13.0, 10.5, 11.0], dur: 5.5,
    caption: 'Step 5/13 · Relocated South Area 200 SL-201 Slaker & BN-201 Day Silo — Direct short gravity launder into R-301! North-facing grit classifier drops to roadway skip SK-201.',
  },
  {
    tag: 'R-301', pos: [-14.0, 13.2, 1.2], target: [1.5, 5.4, 10.8], dur: 5.5,
    caption: 'Step 6/13 · R-301 → R-304 Stepped Causticizers (4×209 m³) — Receiving gravity overflow from SL-201 and pumping via 1+1 P-301A/B directly across to FL-401A/B.',
  },
  {
    tag: 'FL-401A', pos: [14.8, 11.6, -0.4], target: [8.2, 9.6, -6.8], dur: 6.0,
    caption: 'Step 7/13 · FL-401A/B ANDRITZ LimeWhite-H™ Filters (+7.5 m) — Directly opposite P-301A/B with horizontal V-402A/B headers & piped TK-403 Acid CIP below.',
  },
  {
    tag: 'TK-501', pos: [37.0, 14.5, -1.2], target: [25.5, 7.2, -12.2], dur: 4.5,
    caption: 'Step 8/13 · TK-501 White Liquor Tank (1,900 m³) — 7,240 m³/d crystal-clear cooking liquor pumped via 1+1 P-501A/B manifold (DN300) to Digester.',
  },
  {
    tag: 'TK-601', pos: [35.5, 13.0, 2.2], target: [24.5, 6.2, 11.2], dur: 4.5,
    caption: 'Step 9/13 · TK-601 Lime Mud Tank (1,170 m³) — Fed by 1+1 P-404A/B; AG-601 rake/picket agitator feeds 1+1 P-601A/B → FL-701.',
  },
  {
    tag: 'FL-701', pos: [20.5, 13.5, 15.0], target: [31.2, 8.6, 24.4], dur: 5.5,
    caption: 'Step 10/13 · FL-701 ANDRITZ LimeDry-H™ (+6.8 m) — Twin VP-701A/B vacuum manifold, exact SC-701 cake screw into MF-701, filtrate back to TK-102.',
  },
  {
    tag: 'FD-701', pos: [25.5, 19.0, 16.5], target: [36.2, 12.0, 31.0], dur: 5.8,
    caption: 'Step 11/13 · FD-701 LimeFlash-H™ & Cutaway ESP-701 — Continuous gas ducts CY-701A/B → ESP-701 West plenum, exact kiln feed chute & SC-703 dust return into KH-801.',
  },
  {
    tag: 'KL-801', pos: [4.0, 18.0, 56.0], target: [6.0, 6.2, 31.0], dur: 6.5,
    caption: 'Step 12/13 · KL-801 52 m 4-Pier Rotary Kiln & FH-801 Burner — Piped Nat. Gas/NCG/Pitch + FN-802 air duct into burner, LimeCool™ coolers & cutaway toothed crusher CR-801.',
  },
  {
    tag: 'BN-901', pos: [-35.5, 17.5, 33.5], target: [-19.5, 11.0, 20.0], dur: 6.0,
    caption: 'Step 13/13 · Area 900 Cutaway BE-901, Lime Bins & Short Straight CV-901 — 535 t/d reburned CaO feeds straight across ~6 m into adjacent Slaker Day Silo BN-201!',
  },
];

// 3D world anchor points for floating ISO tag badges
const TAG_PINS = [
  { tag: 'TK-102',    pos: new THREE.Vector3(POS.TK102.x, 14.5, POS.TK102.z) },
  { tag: 'TK-051',    pos: new THREE.Vector3(POS.TK051.x, 15.0, POS.TK051.z) },
  { tag: 'XF-051A/B', pos: new THREE.Vector3(POS.XF051A.x, 11.4, -10.2) },
  { tag: 'CF-051A',   pos: new THREE.Vector3(POS.CF051A.x, ELEV.CENTRIFUGE_DECK + 2.6, POS.CF051A.z) },
  { tag: 'CF-051B',   pos: new THREE.Vector3(POS.CF051B.x, ELEV.CENTRIFUGE_DECK + 2.6, POS.CF051B.z) },
  { tag: 'TK-101',    pos: new THREE.Vector3(POS.TK101.x, 16.0, POS.TK101.z) },
  { tag: 'E-101',     pos: new THREE.Vector3(POS.E101.x, 3.6, POS.E101.z) },
  { tag: 'BN-201',    pos: new THREE.Vector3(POS.BN201.x, 22.8, POS.BN201.z) },
  { tag: 'SL-201',    pos: new THREE.Vector3(POS.SL201.x, 13.6, POS.SL201.z - 1.5) },
  { tag: 'R-301',     pos: new THREE.Vector3(1.7, 11.8, POS.R301.z) },
  { tag: 'FL-401A',   pos: new THREE.Vector3(POS.FL401A.x, ELEV.FILTER_FLOOR + 5.2, POS.FL401A.z) },
  { tag: 'FL-401B',   pos: new THREE.Vector3(POS.FL401B.x, ELEV.FILTER_FLOOR + 5.2, POS.FL401B.z) },
  { tag: 'V-402A/B',  pos: new THREE.Vector3(POS.V402A.x, 4.6, POS.V402A.z) },
  { tag: 'TK-501',    pos: new THREE.Vector3(POS.TK501.x, 17.0, POS.TK501.z) },
  { tag: 'TK-601',    pos: new THREE.Vector3(POS.TK601.x, 15.6, POS.TK601.z) },
  { tag: 'FL-701',    pos: new THREE.Vector3(POS.FL701.x, ELEV.LIMEDRY_DECK + 3.8, POS.FL701.z) },
  { tag: 'FD-701',    pos: new THREE.Vector3(POS.FD701.x, ELEV.FLASH_CYCLONE + 6.5, POS.FD701.z) },
  { tag: 'ESP-701',   pos: new THREE.Vector3(POS.ESP701.x, 12.6, POS.ESP701.z) },
  { tag: 'KL-801',    pos: new THREE.Vector3(6.0, 10.6, POS.KL801.z) },
  { tag: 'FH-801',    pos: new THREE.Vector3(POS.FH801.x - 1.5, 9.4, POS.FH801.z) },
  { tag: 'BN-901',    pos: new THREE.Vector3(-21.3, 19.6, POS.BN901.z) },
];

export function initFactoryViewer(container, callbacks = {}) {
  const uiState = {
    playing: true,
    atmosphere: 'daylight',
    cutawayAll: false,
    showFlows: true,
    showTags: false,
    craneMotion: true,
    walkMode: false,
    cinemaActive: false,
    selectedTag: null,
    cutawayMap: {
      'TK-102': false,
      'TK-051': false,
      'XF-051A/B': true,
      'CF-051A': true,
      'CF-051B': true,
      'TK-101': false,
      'E-101': true,
      'BN-201': false,
      'SL-201': true,
      'R-301': true,
      'FL-401A': true,
      'FL-401B': false,
      'V-402A/B': true,
      'TK-501': false,
      'TK-601': false,
      'FL-701': true,
      'FD-701': true,
      'ESP-701': true,
      'KL-801': true,
      'FH-801': true,
      'BN-901': true,
    },
  };

  const isMobile =
    /iphone|ipad|ipod|android|mobile/i.test(navigator.userAgent || '') ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1 && Math.min(window.innerWidth || 9999, window.innerHeight || 9999) < 1024);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: isMobile ? 'low-power' : 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });
  } catch (_) {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'default' });
  }
  const gl = renderer.getContext();
  let gpuStr = '';
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    gpuStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
  } catch (_) {}
  let slowMode = /swiftshader|llvmpipe|software/i.test(gpuStr);

  const initW = Math.max(container.clientWidth || 0, window.innerWidth || 360);
  const initH = Math.max(container.clientHeight || 0, Math.round((window.innerHeight || 640) * 0.65));

  renderer.setPixelRatio((slowMode || isMobile) ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(initW, initH);
  renderer.shadowMap.enabled = !slowMode && !isMobile;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isMobile ? 1.16 : 1.06;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (callbacks.onContextLost) callbacks.onContextLost();
  });
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  if (!slowMode && !isMobile) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch (_) {}
  }

  const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.15, 360);
  camera.position.set(...CAMERA_PRESETS.aerial.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.0;
  controls.maxDistance = 165;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.target.set(...CAMERA_PRESETS.aerial.target);
  controls.update();

  const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x4b5563, isMobile ? 1.15 : 0.90);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffffff, isMobile ? 2.15 : 1.95);
  sunLight.position.set(-40, 52, 42);
  sunLight.castShadow = !slowMode && !isMobile;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 180;
  sunLight.shadow.camera.left = -68;
  sunLight.shadow.camera.right = 68;
  sunLight.shadow.camera.top = 54;
  sunLight.shadow.camera.bottom = -54;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x9ec5fe, 0.65);
  fillLight.position.set(40, 26, -34);
  scene.add(fillLight);

  // 6 Wide-Range High-Mast Night Floodlights (hidden in Daylight for max GPU speed!)
  const nightLights = [];
  const nightPositions = [
    [-40, 14.0, -2],
    [-12, 14.5, -8],
    [6, 15.5, 2],
    [25, 15.5, 2],
    [38, 16.5, 29],
    [-16, 14.5, 26],
  ];
  for (const [lx, ly, lz] of nightPositions) {
    const pl = new THREE.PointLight(0xffdf9e, 0, 54, 1.35);
    pl.position.set(lx, ly, lz);
    pl.visible = false;
    scene.add(pl);
    nightLights.push(pl);
  }

  // --- Build All 19 Dedicated Per-Equipment Modules + Shared Infrastructure + 1-5 cm Instanced CAD ---
  const mats = createFactoryMaterials();
  const geoLib = createCADGeometryLibrary();
  const cad = new PartBatcher(geoLib);

  const civil = buildCivilAndSteel(mats, cad);
  const tk051Mod = buildTK051RawGLTank(mats, cad);
  const xf051Mod = buildXF051XFilters(mats, cad);
  const cf051Mod = buildCF051DregsCentrifuges(mats, cad);
  const tk102Mod = buildTK102WeakWashTank(mats, cad);
  const tk101Mod = buildTK101CleanGLTank(mats, cad);
  const e101Mod = buildE101GLHeater(mats, cad);
  const bn201Mod = buildBN201DaySilo(mats, cad);
  const sl201Mod = buildSL201SlakerClassifier(mats, cad);
  const caustPkg = buildCausticizerTrain(mats, cad);
  const fl401A = createLimeWhiteHUnit('FL-401A', POS.FL401A, mats, cad);
  const fl401B = createLimeWhiteHUnit('FL-401B', POS.FL401B, mats, cad);
  const auxPkg = buildFilterAuxiliaries(mats, cad);
  const tk501Mod = buildTK501WhiteLiquorTank(mats, cad);
  const tk601Mod = buildTK601LimeMudTank(mats, cad);
  const fl701Mod = buildFL701LimeDryFilter(mats, cad);
  const fd701Mod = buildFD701FlashDryer(mats, cad);
  const esp701Mod = buildESP701EspAndStack(mats, cad);
  const kl801Mod = buildKL801RotaryKiln(mats, cad);
  const fh801Mod = buildFH801BurnerAndCrusher(mats, cad);
  const bn901Mod = buildBN901LimeBins(mats, cad);
  const pipingPkg = buildPipingAndFlows(mats, cad);
  buildInstrumentationAndSafety(mats, cad);

  const plantRoot = new THREE.Group();
  plantRoot.name = 'PlantMasterRoot';
  plantRoot.add(
    civil.root,
    tk051Mod.root,
    xf051Mod.root,
    cf051Mod.root,
    tk102Mod.root,
    tk101Mod.root,
    e101Mod.root,
    bn201Mod.root,
    sl201Mod.root,
    caustPkg.root,
    fl401A.group,
    fl401B.group,
    auxPkg.root,
    tk501Mod.root,
    tk601Mod.root,
    fl701Mod.root,
    fd701Mod.root,
    esp701Mod.root,
    kl801Mod.root,
    fh801Mod.root,
    bn901Mod.root,
    pipingPkg.root
  );
  const cadBuilt = cad.build(plantRoot);
  scene.add(plantRoot);

  const engine = createProcessEngine();

  // --- Rev 6 Live X/Y/Z Global Clipping Plane Slicer ---
  const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 60);
  uiState.lodMode = isMobile ? 'mobile' : 'balanced'; // 'ultra' | 'balanced' | 'mobile'
  uiState.clipAxis = 'off';
  uiState.clipValue = 0;
  uiState.measureMode = false;
  uiState.cadStats = cadBuilt.stats;
  controls.minDistance = 0.65;

  function applyLOD() {
    const dist = camera.position.distanceTo(controls.target);
    if (uiState.lodMode === 'ultra') {
      cadBuilt.lod0Group.visible = true;
      cadBuilt.lod1Group.visible = true;
    } else if (uiState.lodMode === 'mobile') {
      cadBuilt.lod0Group.visible = dist < 12;
      cadBuilt.lod1Group.visible = dist < 52;
    } else {
      // Balanced: auto-activate 1-5 cm LOD0 details within 28 m!
      cadBuilt.lod0Group.visible = dist < 28;
      cadBuilt.lod1Group.visible = true;
    }
  }

  function applyClipPlane() {
    if (uiState.clipAxis === 'off') {
      renderer.clippingPlanes = [];
    } else if (uiState.clipAxis === 'x') {
      clipPlane.set(new THREE.Vector3(-1, 0, 0), uiState.clipValue);
      renderer.clippingPlanes = [clipPlane];
    } else if (uiState.clipAxis === 'y') {
      clipPlane.set(new THREE.Vector3(0, -1, 0), uiState.clipValue);
      renderer.clippingPlanes = [clipPlane];
    } else if (uiState.clipAxis === 'z') {
      clipPlane.set(new THREE.Vector3(0, 0, -1), uiState.clipValue);
      renderer.clippingPlanes = [clipPlane];
    }
  }

  // --- Rev 6 2-Click 3D Millimeter / Centimeter Tape Measure Tool ---
  const measureGroup = new THREE.Group();
  const pinMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
  const pinA = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), pinMat);
  const pinB = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), pinMat);
  pinA.visible = false;
  pinB.visible = false;
  const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const measureLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xfacc15 }));
  measureLine.visible = false;
  measureGroup.add(pinA, pinB, measureLine);
  scene.add(measureGroup);

  const raycaster = new THREE.Raycaster();
  const pointerDownPos = { x: 0, y: 0 };
  let mPtA = null, mPtB = null;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos.x = e.clientX;
    pointerDownPos.y = e.clientY;
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!uiState.measureMode) return;
    if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObject(plantRoot, true);
    if (!hits.length) return;
    const pt = hits[0].point.clone();
    if (!mPtA || (mPtA && mPtB)) {
      mPtA = pt;
      mPtB = null;
      pinA.position.copy(pt);
      pinA.visible = true;
      pinB.visible = false;
      measureLine.visible = false;
      if (callbacks.onMeasureUpdate) callbacks.onMeasureUpdate({ p1: mPtA, p2: null });
    } else {
      mPtB = pt;
      pinB.position.copy(pt);
      pinB.visible = true;
      lineGeo.setFromPoints([mPtA, mPtB]);
      measureLine.visible = true;
      const distM = mPtA.distanceTo(mPtB);
      if (callbacks.onMeasureUpdate) {
        callbacks.onMeasureUpdate({
          p1: mPtA,
          p2: mPtB,
          distM,
          dx: Math.abs(mPtB.x - mPtA.x),
          dy: Math.abs(mPtB.y - mPtA.y),
          dz: Math.abs(mPtB.z - mPtA.z),
        });
      }
    }
    markDirty();
  });

  const yardMat = new THREE.MeshStandardMaterial({ color: 0x6b747e, roughness: 0.96, metalness: 0.02 });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(540, 540), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = -0.38;
  scene.add(yard);

  // --- Apply All Cutaways (All 19 Per-Equipment Modules!) ---
  function syncCutaways() {
    const m = uiState.cutawayMap;
    tk102Mod.setCutaway(m['TK-102']);
    tk051Mod.setCutaway(m['TK-051']);
    xf051Mod.setCutaway(m['XF-051A/B']);
    cf051Mod.setCutawayA(m['CF-051A']);
    cf051Mod.setCutawayB(m['CF-051B']);
    tk101Mod.setCutaway(m['TK-101']);
    e101Mod.setCutaway(m['E-101']);
    tk501Mod.setCutaway(m['TK-501']);
    tk601Mod.setCutaway(m['TK-601']);
    bn201Mod.setCutaway(m['BN-201']);
    sl201Mod.setCutaway(m['SL-201']);
    caustPkg.setCutaway(m['R-301']);
    fl401A.setCutaway(m['FL-401A']);
    fl401B.setCutaway(m['FL-401B']);
    auxPkg.setCutaway(m['V-402A/B']);
    fl701Mod.setCutaway(m['FL-701']);
    fd701Mod.setCutaway(m['FD-701']);
    esp701Mod.setCutaway(m['ESP-701']);
    kl801Mod.setCutaway(m['KL-801'] || m['FH-801']);
    fh801Mod.setCutaway(m['KL-801'] || m['FH-801']);
    bn901Mod.setCutaway(m['BN-901']);
  }
  syncCutaways();

  // --- Dirty-Render & Frame Scheduler (hoisted before applyAtmosphere / flyTo!) ---
  let lastTickMs = performance.now();
  function nextDeltaSec() {
    const now = performance.now();
    const dt = (now - lastTickMs) / 1000;
    lastTickMs = now;
    return Math.max(0, Math.min(dt, 0.08));
  }
  applyLOD();
  let elapsed = 0;
  let needsRender = true;
  let scheduled = false;

  function scheduleNext(delayMs) {
    if (scheduled) return;
    scheduled = true;
    if (delayMs > 18) {
      setTimeout(() => { scheduled = false; requestAnimationFrame(animate); }, delayMs);
    } else {
      requestAnimationFrame(() => { scheduled = false; animate(); });
    }
  }

  function markDirty() {
    needsRender = true;
    scheduleNext(0);
  }

  // --- Atmosphere Preset Switcher (Daylight / Golden Hour / Nordic Night Shift) ---
  function applyAtmosphere(mode) {
    uiState.atmosphere = mode;
    if (mode === 'daylight') {
      const sky = 0xdbe6f2;
      scene.background = new THREE.Color(sky);
      scene.fog = new THREE.Fog(sky, 95, 245);
      hemiLight.color.setHex(0xf0f7ff);
      hemiLight.groundColor.setHex(0x525c68);
      hemiLight.intensity = 0.92;
      sunLight.color.setHex(0xfffaf0);
      sunLight.position.set(-34, 46, 36);
      sunLight.intensity = 1.95;
      fillLight.color.setHex(0x9ec5fe);
      fillLight.intensity = 0.65;
      renderer.toneMappingExposure = 1.06;
      mats.lampEmissive.emissiveIntensity = 0.25;
      yardMat.color.setHex(0x7a838d);
      nightLights.forEach(l => { l.intensity = 0; l.visible = false; });
    } else if (mode === 'golden') {
      const sky = 0xe8bfa0;
      scene.background = new THREE.Color(sky);
      scene.fog = new THREE.Fog(sky, 82, 225);
      hemiLight.color.setHex(0xffd7b0);
      hemiLight.groundColor.setHex(0x3f3430);
      hemiLight.intensity = 0.72;
      sunLight.color.setHex(0xffb56b);
      sunLight.position.set(-54, 18, 28);
      sunLight.intensity = 2.45;
      fillLight.color.setHex(0x7ea8e8);
      fillLight.intensity = 0.55;
      renderer.toneMappingExposure = 1.02;
      mats.lampEmissive.emissiveIntensity = 0.75;
      yardMat.color.setHex(0x696462);
      nightLights.forEach(l => { l.visible = true; l.intensity = 10.0; });
    } else {
      // Nordic Night Shift!
      const sky = 0x0b1220;
      scene.background = new THREE.Color(sky);
      scene.fog = new THREE.Fog(sky, 68, 205);
      hemiLight.color.setHex(0x284066);
      hemiLight.groundColor.setHex(0x0d131f);
      hemiLight.intensity = 0.55;
      sunLight.color.setHex(0x7aa2d8); // moonlight rim
      sunLight.position.set(28, 36, -28);
      sunLight.intensity = 0.58;
      fillLight.color.setHex(0x3b6399);
      fillLight.intensity = 0.35;
      renderer.toneMappingExposure = 1.15;
      mats.lampEmissive.emissiveIntensity = 2.6;
      yardMat.color.setHex(0x1f2733);
      nightLights.forEach(l => { l.visible = true; l.intensity = 55.0; });
    }
    markDirty();
  }
  applyAtmosphere('daylight');

  // --- Smooth Camera Flight & Cinema Tour ---
  let flight = null;
  let cinemaIdx = 0;
  let cinemaTimer = 0;

  function flyTo(posArr, targetArr, dur = 1.0) {
    flight = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      t: 0,
      dur,
    };
    markDirty();
  }

  controls.addEventListener('start', () => {
    flight = null;
    if (uiState.cinemaActive) {
      uiState.cinemaActive = false;
      if (callbacks.onCinemaUpdate) callbacks.onCinemaUpdate(null);
    }
  });

  // --- WASD Operator Walkthrough Keyboard Support ---
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e'].includes(k)) {
      keys.add(k);
      markDirty();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  const fwdVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  function stepWalkKeyboard(dt) {
    if (!keys.size) return false;
    camera.getWorldDirection(fwdVec);
    if (uiState.walkMode) fwdVec.y = 0;
    fwdVec.normalize();
    rightVec.crossVectors(fwdVec, camera.up).normalize();
    const speed = uiState.walkMode ? 6.5 : 14.0;
    const move = new THREE.Vector3();
    if (keys.has('w') || keys.has('arrowup')) move.addScaledVector(fwdVec, speed * dt);
    if (keys.has('s') || keys.has('arrowdown')) move.addScaledVector(fwdVec, -speed * dt);
    if (keys.has('d') || keys.has('arrowright')) move.addScaledVector(rightVec, speed * dt);
    if (keys.has('a') || keys.has('arrowleft')) move.addScaledVector(rightVec, -speed * dt);
    if (!uiState.walkMode && keys.has('e')) move.y += speed * 0.7 * dt;
    if (!uiState.walkMode && keys.has('q')) move.y -= speed * 0.7 * dt;
    if (move.lengthSq() > 0) {
      camera.position.add(move);
      controls.target.add(move);
      if (uiState.walkMode && camera.position.y < 1.65) camera.position.y = 1.65;
      return true;
    }
    return false;
  }

  // --- Floating 3D ISO Tag Pin Projection ---
  const pinEls = {};
  if (callbacks.onCreatePins) callbacks.onCreatePins(TAG_PINS, pinEls);
  const projV = new THREE.Vector3();

  function updatePins() {
    const w = container.clientWidth, h = container.clientHeight;
    for (const tp of TAG_PINS) {
      const el = pinEls[tp.tag];
      if (!el) continue;
      if (!uiState.showTags) { el.style.display = 'none'; continue; }
      projV.copy(tp.pos).project(camera);
      if (projV.z > 1) { el.style.display = 'none'; continue; }
      const x = (projV.x * 0.5 + 0.5) * w;
      const y = (-projV.y * 0.5 + 0.5) * h;
      if (x < 16 || x > w - 16 || y < 16 || y > h - 16) {
        el.style.display = 'none';
      } else {
        el.style.display = 'flex';
        el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    }
  }

  // --- Adaptive Animation Loop + On-Demand Idle Rendering ---
  controls.addEventListener('change', () => { needsRender = true; scheduleNext(0); });

  function animate() {
    const rawDt = nextDeltaSec();
    const dt = uiState.playing ? rawDt : 0;
    elapsed += dt;

    const walked = stepWalkKeyboard(rawDt);
    if (walked) needsRender = true;

    // Follow-the-Molecule Cinema Tour sequencer
    if (uiState.cinemaActive) {
      cinemaTimer -= rawDt;
      if (cinemaTimer <= 0) {
        const stop = CINEMA_STOPS[cinemaIdx];
        // Auto-open cutaway on the featured equipment!
        if (stop.tag in uiState.cutawayMap) {
          uiState.cutawayMap[stop.tag] = true;
          syncCutaways();
        }
        flyTo(stop.pos, stop.target, 1.8);
        if (callbacks.onCinemaUpdate) callbacks.onCinemaUpdate(stop);
        cinemaTimer = stop.dur;
        cinemaIdx = (cinemaIdx + 1) % CINEMA_STOPS.length;
      }
    }

    if (flight) {
      flight.t += rawDt / flight.dur;
      const u = Math.min(1, flight.t);
      const ease = 1 - Math.pow(1 - u, 3);
      camera.position.lerpVectors(flight.startPos, flight.endPos, ease);
      controls.target.lerpVectors(flight.startTarget, flight.endTarget, ease);
      if (u >= 1) flight = null;
      needsRender = true;
    }

    if (dt > 0) {
      engine.step(dt, elapsed);
      const st = engine.state;
      const flowScale = st.glFlow / 7500;

      tk051Mod.update(dt, elapsed, st);
      xf051Mod.update(dt, elapsed, st);
      cf051Mod.update(dt, elapsed, st);
      tk102Mod.update(dt, elapsed, st);
      tk101Mod.update(dt, elapsed, st);
      e101Mod.update(dt, elapsed, st);
      bn201Mod.update(dt, elapsed, st);
      sl201Mod.update(dt, elapsed, st);
      caustPkg.update(dt, flowScale);
      fl401A.update(dt, elapsed, st.flA.mode, st.flA.rpm);
      fl401B.update(dt, elapsed, st.flB.mode, st.flB.rpm);
      auxPkg.update(dt);
      tk501Mod.update(dt, elapsed, st);
      tk601Mod.update(dt, elapsed, st);
      fl701Mod.update(dt, elapsed);
      fd701Mod.update(dt, elapsed);
      esp701Mod.update(dt, elapsed);
      kl801Mod.update(dt, elapsed, st);
      fh801Mod.update(dt, elapsed, st);
      bn901Mod.update(dt, elapsed, st);
      pipingPkg.update(dt, flowScale);

      // Gentle overhead maintenance crane glide over Filter Floor
      if (uiState.craneMotion) {
        civil.craneGroup.position.x = 8.2 + Math.sin(elapsed * 0.16) * 4.4;
      }
      needsRender = true;
    }

    const damped = controls.update();
    if (damped) needsRender = true;

    let renderMs = 0;
    if (needsRender) {
      applyLOD();
      const t0 = performance.now();
      renderer.render(scene, camera);
      renderMs = performance.now() - t0;
      if (renderMs > 55 && !slowMode) {
        slowMode = true;
        renderer.shadowMap.enabled = false;
        sunLight.castShadow = false;
        renderer.setPixelRatio(1);
      }
      updatePins();
      needsRender = false;
    }

    if (callbacks.onTick) {
      callbacks.onTick(engine.state, uiState);
    }

    if (uiState.playing || !!flight || damped || uiState.cinemaActive || keys.size > 0) {
      const delay = slowMode ? Math.max(450, Math.min(950, renderMs * 3.5)) : 0;
      scheduleNext(delay);
    }
  }

  scheduleNext(0);

  function syncSize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w > 10 && h > 10) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      markDirty();
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);
  }
  window.addEventListener('resize', syncSize);
  window.addEventListener('orientationchange', () => setTimeout(syncSize, 150));
  setTimeout(syncSize, 80);
  setTimeout(syncSize, 350);

  return {
    uiState,
    sim: engine.state,
    cadStats: cadBuilt.stats,
    setPlaying(p) { uiState.playing = p; if (p) lastTickMs = performance.now(); markDirty(); },
    setAtmosphere(m) { applyAtmosphere(m); },
    setLodMode(mode) { uiState.lodMode = mode; applyLOD(); markDirty(); },
    setClipSlicer(axis, val) {
      uiState.clipAxis = axis;
      if (typeof val === 'number') uiState.clipValue = val;
      applyClipPlane();
      markDirty();
    },
    setMeasureMode(active) {
      uiState.measureMode = active;
      renderer.domElement.style.cursor = active ? 'crosshair' : 'grab';
      if (!active) {
        mPtA = null; mPtB = null;
        pinA.visible = false; pinB.visible = false; measureLine.visible = false;
        if (callbacks.onMeasureUpdate) callbacks.onMeasureUpdate(null);
      }
      markDirty();
      return active;
    },
    clearMeasure() {
      mPtA = null; mPtB = null;
      pinA.visible = false; pinB.visible = false; measureLine.visible = false;
      if (callbacks.onMeasureUpdate) callbacks.onMeasureUpdate(null);
      markDirty();
    },
    setCutawayAll(open) {
      uiState.cutawayAll = open;
      Object.keys(uiState.cutawayMap).forEach(k => { uiState.cutawayMap[k] = open; });
      syncCutaways();
      markDirty();
    },
    toggleUnitCutaway(tag) {
      if (tag === 'KL-801' || tag === 'FH-801') {
        const next = !(uiState.cutawayMap['KL-801'] || uiState.cutawayMap['FH-801']);
        uiState.cutawayMap['KL-801'] = next;
        uiState.cutawayMap['FH-801'] = next;
        syncCutaways();
        markDirty();
        return next;
      }
      if (tag in uiState.cutawayMap) {
        uiState.cutawayMap[tag] = !uiState.cutawayMap[tag];
        syncCutaways();
        markDirty();
        return uiState.cutawayMap[tag];
      }
      return false;
    },
    setShowFlows(v) { uiState.showFlows = v; pipingPkg.setFlowsVisible(v); markDirty(); },
    setShowTags(v) { uiState.showTags = v; updatePins(); markDirty(); },
    setCraneMotion(v) { uiState.craneMotion = v; markDirty(); },
    toggleWalkMode() {
      uiState.walkMode = !uiState.walkMode;
      if (uiState.walkMode) {
        uiState.cinemaActive = false;
        if (callbacks.onCinemaUpdate) callbacks.onCinemaUpdate(null);
        flyTo([12.8, ELEV.FILTER_FLOOR + 1.68, -3.7], [6.2, ELEV.FILTER_FLOOR + 1.65, -7.2], 0.9);
      } else {
        flyTo(CAMERA_PRESETS.aerial.pos, CAMERA_PRESETS.aerial.target, 0.9);
      }
      return uiState.walkMode;
    },
    toggleCinema() {
      uiState.cinemaActive = !uiState.cinemaActive;
      if (uiState.cinemaActive) {
        uiState.walkMode = false;
        uiState.playing = true;
        cinemaIdx = 0;
        cinemaTimer = 0.01;
      } else if (callbacks.onCinemaUpdate) {
        callbacks.onCinemaUpdate(null);
      }
      markDirty();
      return uiState.cinemaActive;
    },
    focusTag(tag) {
      const item = EQUIPMENT_CATALOG.find(e => e.tag === tag);
      if (!item) return null;
      uiState.selectedTag = tag;
      uiState.cinemaActive = false;
      if (callbacks.onCinemaUpdate) callbacks.onCinemaUpdate(null);
      flyTo(item.camPos, item.camTarget, 1.0);
      return item;
    },
    focusPreset(key) {
      const p = CAMERA_PRESETS[key];
      if (!p) return;
      uiState.cinemaActive = false;
      if (callbacks.onCinemaUpdate) callbacks.onCinemaUpdate(null);
      flyTo(p.pos, p.target, 0.95);
    },
    setCamera(posArr, targetArr) {
      flight = null;
      uiState.cinemaActive = false;
      camera.position.set(posArr[0], posArr[1], posArr[2]);
      controls.target.set(targetArr[0], targetArr[1], targetArr[2]);
      controls.update();
      applyLOD();
      renderer.render(scene, camera);
      updatePins();
    },
    forceRender() {
      applyLOD();
      renderer.render(scene, camera);
      updatePins();
    },
    triggerWashdown(which) {
      engine.triggerWashdown(which);
      markDirty();
    },
    setProcessParam(key, val) {
      engine.state[key] = val;
      markDirty();
    },
  };
}
