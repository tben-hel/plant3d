import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';

// Rev 5 Nozzle-to-Nozzle EPC Process & Utility Piping
// Every 1+1 Duty/Standby pump pair has BOTH pumps manifolded on suction & discharge!
// Balance-Sized Pipe Outer Radii (with Al insulation cladding):
// DN300 (GL / WL / Lime Milk ~312 m3/h @ 1.8 m/s) -> r = 0.18 m
// DN250 (Weak Wash ~290 m3/h)                     -> r = 0.15 m
// DN200 (Kiln Natural Gas 33.4 MW)                -> r = 0.12 m
// DN150 (Lime Mud 41% DS ~66 m3/h)                -> r = 0.11 m
// DN100 (Dregs Underflow ~9.4 m3/h)               -> r = 0.085 m

export function buildPipingAndFlows(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'PipingAndFlowStreams';

  const flangeInstances = [];
  const valveInstances = [];
  const flowPaths = [];
  const pipeCylBuckets = new Map();
  const pipeElbowBuckets = new Map();
  const up = new THREE.Vector3(0, 1, 0);

  function pushBucket(map, mat, item) {
    let arr = map.get(mat);
    if (!arr) { arr = []; map.set(mat, arr); }
    arr.push(item);
  }

  function addPipeRun(rawPts, radius, mat, flowKind = null, flowColorHex = 0xffffff, addValveAtSeg = -1) {
    const pts = rawPts.map(p => new THREE.Vector3(...p));
    const n = pts.length;
    const dirs = [];
    const lens = [];
    for (let i = 0; i < n - 1; i++) {
      const d = pts[i + 1].clone().sub(pts[i]);
      const l = d.length();
      lens.push(l);
      dirs.push(l > 0.001 ? d.divideScalar(l) : new THREE.Vector3(0, 1, 0));
    }

    // Detect 90-degree corners eligible for true swept R=1.5D long-radius elbows!
    const trimAt = new Array(n).fill(0);
    const bendR = radius * 1.5;
    for (let i = 1; i < n - 1; i++) {
      const dot = dirs[i - 1].dot(dirs[i]);
      if (cad && Math.abs(dot) < 0.12 && lens[i - 1] > bendR * 2.15 && lens[i] > bendR * 2.15) {
        if (cad.addSweptElbow(pts[i], dirs[i - 1], dirs[i], radius, mat, 2)) {
          trimAt[i] = bendR;
          // Stamp weld-neck flanges right at major DN200+ elbow welds (LOD1)
          if (radius >= 0.14) {
            const pBefore = pts[i].clone().addScaledVector(dirs[i - 1], -bendR);
            cad.addBoltedFlange(pBefore, dirs[i - 1], radius, mats, 8);
          }
          continue;
        }
      }
      pushBucket(pipeElbowBuckets, mat, { pos: pts[i].clone(), r: radius * 1.15 });
    }

    for (let i = 0; i < n - 1; i++) {
      const a = pts[i].clone().addScaledVector(dirs[i], trimAt[i]);
      const b = pts[i + 1].clone().addScaledVector(dirs[i], -trimAt[i + 1]);
      const dir = b.clone().sub(a);
      const len = dir.length();
      if (len < 0.04) continue;
      const dirNorm = dir.clone().divideScalar(len);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(up, dirNorm);

      pushBucket(pipeCylBuckets, mat, { pos: mid, q, r: radius, len });

      // Bolted EN 1092-1 PN16 flanges + M20/M24 hex bolts every ~6 m on straight spools!
      if (len > 2.4) {
        const count = Math.min(4, Math.floor(len / 6.0) + 1);
        for (let f = 1; f <= count; f++) {
          const fp = a.clone().lerp(b, f / (count + 1));
          if (cad) {
            cad.addBoltedFlange(fp, dirNorm, radius, mats, radius >= 0.13 ? 8 : 6);
          } else {
            flangeInstances.push({ pos: fp, q, r: radius * 1.52 });
          }
        }
      }

      // 2 cm stainless insulation cladding tension bands every ~1.8 m on insulated DN150+ lines (LOD0)!
      if (cad && radius >= 0.11 && len > 2.5) {
        const straps = Math.min(10, Math.floor(len / 2.2));
        for (let s = 1; s <= straps; s++) {
          const sp = a.clone().lerp(b, s / (straps + 1));
          cad.addQuat('unitCyl', mats.stainlessBright, sp, q, new THREE.Vector3(radius * 1.045, 0.022, radius * 1.045), 0);
        }
      }

      // True Industrial Valve Station (Knife-Gate for slurries, Pneumatic Diaphragm Control Valve for liquors/utilities!)
      if (i === addValveAtSeg) {
        if (cad) {
          const isSlurry = flowKind === 'lm' || flowKind === 'mud' || flowKind === 'dregs';
          const vScale = Math.max(0.62, Math.min(1.18, radius / 0.16));
          // Align valve flow axis (local +X) horizontally along pipe direction
          const yaw = Math.atan2(-dirNorm.z, dirNorm.x);
          const vMat = isSlurry ? mats.stainlessDark : mats.safetyGreen;
          cad.addPRS(isSlurry ? 'knifeGate' : 'controlValve', vMat, [mid.x, mid.y, mid.z], [0, yaw, 0], [vScale, vScale, vScale], 1);
          // Bolted flanges clamping both sides of valve body!
          const halfV = 0.20 * vScale;
          cad.addBoltedFlange(mid.clone().addScaledVector(dirNorm, -halfV), dirNorm, radius, mats, 8);
          cad.addBoltedFlange(mid.clone().addScaledVector(dirNorm, halfV), dirNorm, radius, mats, 8);
          // Air filter-regulator pressure gauge on valve actuator (LOD0)
          cad.addPRS('pressureGauge', mats.stainlessBright, [mid.x, mid.y + 0.55 * vScale, mid.z], [0, yaw, 0], [0.75, 0.75, 0.75], 0);
        } else {
          valveInstances.push({ pos: mid.clone(), q, r: radius });
        }
      }
    }

    if (flowKind) {
      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const l = pts[i].distanceTo(pts[i + 1]);
        segLens.push(l);
        totalLen += l;
      }
      flowPaths.push({ pts, segLens, totalLen, colorHex: flowColorHex, kind: flowKind, r: radius });
    }
  }

  /**
   * Connects BOTH Duty (pA) & Standby (pB) pumps with a true industrial suction tee header,
   * manual isolation handwheels, individual discharge risers with swing check valves,
   * bolted PN16 flanges, and a Ø 100 mm discharge pressure gauge (PI)!
   */
  function addPumpPairManifold(pA, pB, radius, mat, suctY = 0.88, hdrY = 1.95) {
    addPipeRun([[pA.x, suctY, pA.z], [pB.x, suctY, pB.z]], radius * 0.92, mat);
    addPipeRun([[pA.x, suctY, pA.z], [pA.x, hdrY, pA.z]], radius * 0.85, mat);
    addPipeRun([[pB.x, suctY, pB.z], [pB.x, hdrY, pB.z]], radius * 0.85, mat);
    addPipeRun([[pA.x, hdrY, pA.z], [pB.x, hdrY, pB.z]], radius, mat);

    const midX = (pA.x + pB.x) / 2;
    const midZ = (pA.z + pB.z) / 2;

    if (cad) {
      for (const p of [pA, pB]) {
        // Bolted flange + Swing Check Valve + Manual Isolation Handwheel on BOTH Duty & Standby risers!
        cad.addBoltedFlange(new THREE.Vector3(p.x, suctY + 0.35, p.z), up, radius * 0.88, mats, 6);
        cad.addPRS('checkValve', mats.stainlessDark, [p.x, suctY + 0.52, p.z], [0, 0, Math.PI / 2], [0.75, 0.75, 0.75], 1);
        cad.addPRS('handwheel', mats.pumpRed, [p.x + 0.22, suctY + 0.78, p.z], [0, 0, Math.PI / 2], [0.85, 0.85, 0.85], 0);
        // Individual discharge PI gauge (LOD0)
        cad.addPRS('pressureGauge', mats.stainlessBright, [p.x, hdrY + radius, p.z], [0, 0, 0], [0.85, 0.85, 0.85], 0);
      }
    }
    return { midX, midZ, suctY, hdrY };
  }

  const T1 = ELEV.RACK_T1 + 0.34; // +4.84 m (Process Liquor Tier)
  const T2 = ELEV.RACK_T2 + 0.34; // +6.74 m (Utilities & Fuel Tier)

  // === 0. AREA 050: RECOVERY BOILER (DN300) -> TK-051 -> 1+1 P-051A/B -> XF-051A/B -> V-051 -> TK-101 ===
  addPipeRun([
    [-55.0, T1, -1.5],
    [POS.TK051.x, T1, -1.5],
    [POS.TK051.x, T1, -6.0],
    [POS.TK051.x, 13.5, -6.0],
    [POS.TK051.x, 13.5, -8.5],
  ], 0.18, mats.pipeRawGreenLiquor, 'rawgl', 0x15803d, 0);

  // TK-051 -> 1+1 P-051A/B Manifold -> BOTH XF-051A & XF-051B bottom crossflow inlets (DN300)
  const m051 = addPumpPairManifold(POS.P051A, POS.P051B, 0.16, mats.pipeRawGreenLiquor, 0.90, 1.95);
  addPipeRun([
    [POS.TK051.x + POS.TK051.r - 0.1, 0.90, m051.midZ],
    [m051.midX, 0.90, m051.midZ],
  ], 0.17, mats.pipeRawGreenLiquor, 'rawgl', 0x16a34a);
  addPipeRun([
    [m051.midX, 1.95, m051.midZ],
    [POS.XF051A.x - 1.5, 1.95, POS.XF051A.z],
    [POS.XF051A.x, 1.95, POS.XF051A.z],
  ], 0.16, mats.pipeRawGreenLiquor, 'rawgl', 0x16a34a, 0);
  addPipeRun([
    [m051.midX, 1.95, POS.P051B.z],
    [m051.midX, 1.95, POS.XF051B.z],
    [POS.XF051B.x, 1.95, POS.XF051B.z],
  ], 0.16, mats.pipeRawGreenLiquor, 'rawgl', 0x16a34a, 1);

  // V-052 6-bar Backpulse Air Accumulator -> Piped directly to BOTH XF-051A & XF-051B dome pulse valves!
  addPipeRun([
    [POS.V052.x, 2.9, POS.V052.z],
    [POS.V052.x, 9.35, POS.V052.z],
    [POS.XF051B.x + 0.45, 9.35, POS.XF051B.z],
    [POS.XF051A.x + 0.45, 9.35, POS.XF051A.z],
  ], 0.075, mats.pipeAir, 'air', 0x38bdf8, 1);

  // TK-056 X-Filter Acid CIP Skid -> Piped directly into XF-051A/B bottom feed header!
  addPipeRun([
    [POS.TK056.x, 1.0, POS.TK056.z],
    [POS.TK056.x, 1.0, POS.XF051B.z],
    [POS.XF051B.x + 1.2, 1.95, POS.XF051B.z],
    [POS.XF051A.x + 1.2, 1.95, POS.XF051A.z],
  ], 0.07, mats.safetyYellow, null, 0, 1);

  // XF-051A/B Top Clean Filtrate Domes -> V-051 -> TK-101 Clean Green Liquor Tank (DN300)
  addPipeRun([
    [POS.XF051B.x, 9.2, POS.XF051B.z],
    [POS.V051.x, 9.2, POS.XF051B.z],
    [POS.V051.x, 9.2, POS.XF051A.z],
    [POS.XF051A.x, 9.2, POS.XF051A.z],
  ], 0.15, mats.pipeGreenLiquor, 'gl', 0x22c55e, 1);
  addPipeRun([
    [POS.V051.x, 9.2, POS.V051.z],
    [POS.V051.x, 4.0, POS.V051.z],
  ], 0.17, mats.pipeGreenLiquor, 'gl', 0x22c55e);
  addPipeRun([
    [POS.V051.x + 0.8, 1.1, POS.V051.z],
    [POS.TK101.x - POS.TK101.r - 0.5, 1.1, POS.V051.z],
    [POS.TK101.x - POS.TK101.r - 0.5, 14.3, POS.V051.z],
    [POS.TK101.x - 2.2, 14.3, POS.V051.z],
  ], 0.18, mats.pipeGreenLiquor, 'gl', 0x22c55e, 1);

  // XF-051A/B Conical Dregs Underflow (DN100) -> Pipe Rack -> TK-052 Dregs Buffer Tank
  addPipeRun([
    [POS.XF051B.x, 0.9, POS.XF051B.z],
    [POS.XF051A.x, 0.9, POS.XF051A.z],
    [POS.XF051A.x, T1, -2.4],
    [POS.XF051A.x, T1, 4.2],
    [POS.TK052.x, T1, 4.2],
    [POS.TK052.x, T1, POS.TK052.z],
    [POS.TK052.x, 3.4, POS.TK052.z],
  ], 0.095, mats.pipeDregs, 'dregs', 0x64748b, 2);

  // 2-Phase Centrifuge Loop: TK-052 -> P-052A -> CF-051A & TK-053 -> P-052B -> CF-051B
  addPipeRun([
    [POS.TK052.x, 0.9, POS.TK052.z - 1.1],
    [POS.P052A.x, 0.9, POS.P052A.z],
    [POS.P052A.x, ELEV.CENTRIFUGE_DECK + 1.32, POS.P052A.z],
    [POS.CF051A.x + 1.1, ELEV.CENTRIFUGE_DECK + 1.32, POS.CF051A.z],
  ], 0.085, mats.pipeDregs, 'dregs', 0x94a3b8, 1);

  addPipeRun([
    [POS.TK055.x, 2.3, POS.TK055.z],
    [POS.TK055.x, ELEV.CENTRIFUGE_DECK + 1.0, POS.TK055.z],
    [POS.P052A.x, ELEV.CENTRIFUGE_DECK + 1.0, POS.P052A.z],
  ], 0.055, mats.polymerPurple);

  addPipeRun([
    [POS.TK053.x, 0.9, POS.TK053.z - 1.1],
    [POS.P052B.x, 0.9, POS.P052B.z],
    [POS.P052B.x, ELEV.CENTRIFUGE_DECK + 1.32, POS.P052B.z],
    [POS.CF051B.x + 1.1, ELEV.CENTRIFUGE_DECK + 1.32, POS.CF051B.z],
  ], 0.085, mats.pipeDregs, 'dregs', 0x94a3b8, 1);

  // Phase 1 & 2 Centrate -> TK-054 -> TK-102 WEAK WASH STORAGE TANK (DN250)
  addPipeRun([
    [POS.CF051A.x + 0.9, ELEV.CENTRIFUGE_DECK + 0.3, POS.CF051A.z + 0.8],
    [POS.TK054.x + 0.6, ELEV.CENTRIFUGE_DECK + 0.3, POS.TK054.z],
    [POS.TK054.x + 0.6, 3.1, POS.TK054.z],
  ], 0.09, mats.pipeWashWater, 'wash', 0x38bdf8);
  addPipeRun([
    [POS.CF051B.x + 0.9, ELEV.CENTRIFUGE_DECK + 0.3, POS.CF051B.z + 0.8],
    [POS.TK054.x - 0.5, ELEV.CENTRIFUGE_DECK + 0.3, POS.TK054.z],
    [POS.TK054.x - 0.5, 3.1, POS.TK054.z],
  ], 0.09, mats.pipeWashWater, 'wash', 0x38bdf8);
  addPipeRun([
    [POS.TK054.x, 1.0, POS.TK054.z],
    [-46.2, 1.0, POS.TK054.z],
    [-46.2, T1, POS.TK054.z],
    [-46.2, T1, -7.0],
    [POS.TK102.x - 2.6, T1, -7.0],
    [POS.TK102.x - 2.6, 12.8, -7.0],
    [POS.TK102.x - 1.6, 12.8, -9.8],
  ], 0.14, mats.pipeWashWater, 'wash', 0x38bdf8, 3);

  // TK-102 -> 1+1 P-102A/B Manifold -> Dissolving Tank (West) + Weak Wash Branches to TK-053 Dregs Wash & SL-201 Scrubber!
  const m102 = addPumpPairManifold(POS.P102A, POS.P102B, 0.15, mats.pipeWashWater, 0.90, 1.95);
  addPipeRun([
    [m102.midX, 0.90, POS.TK102.z + POS.TK102.r - 0.1],
    [m102.midX, 0.90, m102.midZ],
  ], 0.16, mats.pipeWashWater);
  addPipeRun([
    [m102.midX, 1.95, m102.midZ],
    [m102.midX, T1, m102.midZ],
    [m102.midX, T1, 1.2],
    [-55.0, T1, 1.2],
  ], 0.15, mats.pipeWashWater, 'wash', 0x38bdf8, 2);
  // Weak Wash distribution branch from P-102A/B header East along T2 to TK-053 Dregs Wash & SL-201/VS-201!
  addPipeRun([
    [m102.midX, T1, 1.2],
    [m102.midX, T2, 0.1],
    [-37.3, T2, 0.1],
    [-37.3, T2, POS.TK053.z - 1.8],
    [-37.3, 3.1, POS.TK053.z - 1.8],
    [POS.TK053.x, 3.1, POS.TK053.z],
  ], 0.085, mats.pipeWashWater, 'wash', 0x38bdf8, 2);
  addPipeRun([
    [-37.3, T2, 0.1],
    [-16.8, T2, 0.1],
    [-16.8, T2, 8.2],
    [-16.8, ELEV.SLAKER_DECK + 4.8, 8.2],
    [POS.VS201.x - 1.15, ELEV.SLAKER_DECK + 4.8, POS.VS201.z],
  ], 0.085, mats.pipeWashWater, 'wash', 0x38bdf8, 2);

  // === 2. CLARIFIED GREEN LIQUOR (DN300): TK-101 -> 1+1 P-101A/B -> E-101 HEATER -> RELOCATED SOUTH SL-201 ===
  const m101 = addPumpPairManifold(POS.P101A, POS.P101B, 0.17, mats.pipeGreenLiquor, 0.90, 1.95);
  addPipeRun([
    [POS.TK101.x + POS.TK101.r - 0.1, 0.90, m101.midZ],
    [m101.midX, 0.90, m101.midZ],
  ], 0.18, mats.pipeGreenLiquor, 'gl', 0x22c55e);
  addPipeRun([
    [m101.midX, 1.95, m101.midZ],
    [POS.E101.x - 2.45, 1.95, POS.E101.z],
    [POS.E101.x - 2.45, 1.45, POS.E101.z],
  ], 0.17, mats.pipeGreenLiquor, 'gl', 0x22c55e, 0);

  // Heated 98 °C GL exiting E-101 East bonnet -> across central pipe rack straight into relocated South SL-201!
  addPipeRun([
    [POS.E101.x + 2.45, 1.45, POS.E101.z],
    [-1.2, 1.45, POS.E101.z],
    [-1.2, T1, POS.E101.z],
    [-1.2, T1, -0.8],
    [-17.5, T1, -0.8],
    [-17.5, T1, POS.SL201.z],
    [-17.5, ELEV.SLAKER_DECK + 3.05, POS.SL201.z],
    [POS.SL201.x - 1.5, ELEV.SLAKER_DECK + 3.05, POS.SL201.z],
  ], 0.17, mats.pipeGreenLiquor, 'gl', 0x22c55e, 3);

  // === 3. SLAKED LIME MILK DIRECT GRAVITY OVERFLOW FLOW TRACER: SL-201 -> R-301 -> R-304 ===
  addPipeRun([
    [POS.SL201.x + 1.80, POS.SL201.y + 2.15, POS.SL201.z],
    [POS.R301.x - POS.R301.r + 0.15, POS.R301.y + 0.45 + POS.R301.h * 0.90, POS.R301.z],
  ], 0.06, mats.pipeLimeMilk, 'lm', 0xe2efe8);

  // === 4. CAUSTICIZED LIME MILK (DN300): R-304 -> 1+1 P-301A/B -> DIRECTLY ACROSS RACK -> FL-401A & FL-401B ===
  const m301 = addPumpPairManifold(POS.P301A, POS.P301B, 0.18, mats.pipeLimeMilk, 0.95, 2.15);
  addPipeRun([
    [POS.R304.x, 0.95, POS.R304.z - POS.R304.r + 0.1],
    [m301.midX, 0.95, m301.midZ],
  ], 0.18, mats.pipeLimeMilk, 'lm', 0xf0f4f8);
  addPipeRun([
    [m301.midX, 2.15, m301.midZ],
    [m301.midX, T1, m301.midZ],
    [m301.midX, T1, -0.2],
    [4.8, T1, -0.2],
    [4.8, ELEV.FILTER_FLOOR + 1.1, -0.2],
    [4.8, ELEV.FILTER_FLOOR + 1.1, POS.FL401A.z - 1.8],
    [POS.FL401A.x - 2.95, ELEV.FILTER_FLOOR + 1.1, POS.FL401A.z - 1.8],
  ], 0.18, mats.pipeLimeMilk, 'lm', 0xf0f4f8, 3);
  addPipeRun([
    [4.8, ELEV.FILTER_FLOOR + 1.1, POS.FL401A.z - 1.8],
    [4.8, ELEV.FILTER_FLOOR + 1.1, POS.FL401B.z - 1.8],
    [POS.FL401B.x - 2.95, ELEV.FILTER_FLOOR + 1.1, POS.FL401B.z - 1.8],
  ], 0.16, mats.pipeLimeMilk, 'lm', 0xf0f4f8, 0);

  // TK-403 Area 400 Acid CIP Tank -> Piped directly up into FL-401A/B feed manifold!
  addPipeRun([
    [POS.TK403.x + 0.8, 1.0, POS.TK403.z],
    [4.8, 1.0, POS.TK403.z],
    [4.8, ELEV.FILTER_FLOOR + 1.1, POS.TK403.z],
  ], 0.075, mats.safetyYellow, null, 0, 1);

  // === 5. CRYSTAL-CLEAR WHITE LIQUOR (DN300): V-402A/B -> PIPE RACK -> TK-501 ===
  addPipeRun([
    [POS.V402B.x, 1.05, POS.V402B.z + 1.0],
    [POS.V402A.x, 1.05, POS.V402A.z + 1.0],
    [POS.V402A.x, T1, -1.2],
    [POS.TK501.x - POS.TK501.r - 0.5, T1, -1.2],
    [POS.TK501.x - POS.TK501.r - 0.5, T1, -5.2],
    [POS.TK501.x - POS.TK501.r - 0.5, 15.0, -5.2],
    [POS.TK501.x - 3.2, 15.0, -7.8],
  ], 0.18, mats.pipeWhiteLiquor, 'wl', 0xfbbf24, 2);

  // === 6. BATTERY LIMIT OUT: TK-501 -> 1+1 P-501A/B -> PIPE RACK EAST (TO DIGESTER, DN300) ===
  const m501 = addPumpPairManifold(POS.P501A, POS.P501B, 0.18, mats.pipeWhiteLiquor, 0.95, 2.05);
  addPipeRun([
    [m501.midX, 0.95, POS.TK501.z + POS.TK501.r - 0.1],
    [m501.midX, 0.95, m501.midZ],
  ], 0.18, mats.pipeWhiteLiquor, 'wl', 0xfbbf24);
  addPipeRun([
    [m501.midX, 2.05, m501.midZ],
    [m501.midX, T1, m501.midZ],
    [m501.midX, T1, -1.2],
    [35.0, T1, -1.2],
  ], 0.18, mats.pipeWhiteLiquor, 'wl', 0xfbbf24, 2);

  // === 7. LIME MUD SLURRY (DN150): TK-404A/B -> 1+1 P-404A/B -> TK-601 -> 1+1 P-601A/B -> FL-701 ===
  const m404 = addPumpPairManifold(POS.P404A, POS.P404B, 0.12, mats.pipeLimeMud, 0.95, 2.00);
  addPipeRun([[POS.TK404A.x + 1.1, 0.95, POS.TK404A.z], [POS.P404A.x, 0.95, POS.P404A.z]], 0.12, mats.pipeLimeMud);
  addPipeRun([[POS.TK404B.x + 1.1, 0.95, POS.TK404B.z], [POS.P404B.x, 0.95, POS.P404B.z]], 0.12, mats.pipeLimeMud);
  addPipeRun([
    [POS.P404A.x, 2.00, POS.P404A.z],
    [POS.P404A.x, T1, POS.P404A.z],
    [POS.P404A.x, T1, 1.0],
    [POS.TK601.x - POS.TK601.r - 0.5, T1, 1.0],
    [POS.TK601.x - POS.TK601.r - 0.5, T1, 5.4],
    [POS.TK601.x - POS.TK601.r - 0.5, 13.0, 5.4],
    [POS.TK601.x - 2.6, 13.0, 7.8],
  ], 0.12, mats.pipeLimeMud, 'mud', 0xe2c17e, 3);

  // TK-601 -> 1+1 P-601A/B Manifold -> FL-701 LimeDry-H™ (+6.8 m Deck)
  const m601 = addPumpPairManifold(POS.P601A, POS.P601B, 0.12, mats.pipeLimeMud, 0.95, 2.05);
  addPipeRun([
    [m601.midX, 0.95, POS.TK601.z + POS.TK601.r - 0.1],
    [m601.midX, 0.95, m601.midZ],
  ], 0.13, mats.pipeLimeMud, 'mud', 0xe2c17e);
  addPipeRun([
    [m601.midX, 2.05, m601.midZ],
    [POS.FL701.x - 2.3, 2.05, m601.midZ],
    [POS.FL701.x - 2.3, ELEV.LIMEDRY_DECK + 1.2, m601.midZ],
    [POS.FL701.x - 2.3, ELEV.LIMEDRY_DECK + 1.2, POS.FL701.z],
  ], 0.12, mats.pipeLimeMud, 'mud', 0xe2c17e, 1);

  // VP-701 / V-701 Vacuum Filtrate Return -> Continuous Weak Wash Header straight back into TK-102!
  addPipeRun([
    [POS.VP701.x + 1.5, 1.1, POS.VP701.z],
    [16.8, 1.1, POS.VP701.z],
    [16.8, T1, POS.VP701.z],
    [16.8, T1, 1.6],
    [-46.2, T1, 1.6],
  ], 0.13, mats.pipeWashWater, 'wash', 0x38bdf8, 3);

  // === 8. AREA 800 MULTI-FUEL KILN HEADERS: YELLOW NAT. GAS (DN200) + ORANGE NCG + BROWN TALL OIL PITCH ===
  addPipeRun([
    [-55.0, T2, 0.7],
    [-30.5, T2, 0.7],
    [-30.5, T2, POS.FH801.z + 1.8],
    [POS.FH801.x - 3.6, T2, POS.FH801.z + 1.8],
    [POS.FH801.x - 3.6, 4.05, POS.FH801.z + 1.8],
  ], 0.12, mats.fuelGasYellow, 'fuel', 0xfacc15, 2);
  addPipeRun([
    [-55.0, T2, 1.3],
    [-31.6, T2, 1.3],
    [-31.6, T2, POS.FH801.z - 1.6],
    [POS.FH801.x - 3.4, T2, POS.FH801.z - 1.6],
    [POS.FH801.x - 3.4, ELEV.KILN_AXIS_HOT, POS.FH801.z - 1.6],
  ], 0.10, mats.pipeAir, 'ncg', 0xf97316, 2);
  addPipeRun([
    [-55.0, T2, 1.8],
    [-32.5, T2, 1.8],
    [-32.5, T2, POS.FH801.z + 0.8],
    [POS.FH801.x - 4.2, T2, POS.FH801.z + 0.8],
    [POS.FH801.x - 4.2, 3.95, POS.FH801.z + 0.8],
  ], 0.08, mats.pitchBrown);

  // Short Closed-Loop Reburned CaO Solids Flow Tracer: CR-801 -> BE-901 -> BN-901 -> SC-901 -> CV-901 -> BN-201 -> SL-201!
  addPipeRun([
    [POS.CR801.x, 0.85, POS.CR801.z],
    [POS.BE901.x, 0.85, POS.BE901.z],
    [POS.BE901.x, 22.8, POS.BE901.z],
    [POS.BN901.x, 17.5, POS.BN901.z],
  ], 0.045, mats.stainlessDark, 'cao', 0xfef3c7);
  addPipeRun([
    [POS.BN901.x, 2.9, POS.BN901.z],
    [POS.BN902.x, 2.9, POS.BN902.z],
    [-18.0, 2.9, 20.0],
    [-18.0, ELEV.RETURN_CONV + 0.15, 20.0],
    [POS.BN201.x, ELEV.RETURN_CONV + 0.15, POS.BN201.z],
  ], 0.045, mats.andritzBlue, 'cao', 0xf8fafc);

  // === 9. UTILITIES TIER 2 (+6.74 m): LP STEAM -> E-101 TCV-101, CONDENSATE, PRESSURIZING AIR, WASH WATER ===
  addPipeRun([[-55.0, T2, -1.4], [35.0, T2, -1.4]], 0.12, mats.pipeSteam);
  addPipeRun([
    [POS.E101.x - 0.9, T2, -1.4],
    [POS.E101.x - 0.9, T2, POS.E101.z],
    [POS.E101.x - 0.9, 2.75, POS.E101.z],
  ], 0.095, mats.pipeSteam);
  // Condensate return from V-101 flash pot back up to Tier 2
  addPipeRun([
    [POS.E101.x + 1.2, 0.72, POS.E101.z + 0.58],
    [POS.E101.x + 1.2, T2 - 0.25, POS.E101.z + 0.58],
    [POS.E101.x + 1.2, T2 - 0.25, -1.85],
    [-55.0, T2 - 0.25, -1.85],
  ], 0.065, mats.stainless);

  // V-401 Pressurizing Air Receiver -> BOTH FL-401A & FL-401B domes
  addPipeRun([
    [POS.V401.x, 3.8, POS.V401.z],
    [POS.V401.x, ELEV.FILTER_FLOOR + 0.5, POS.V401.z],
    [POS.FL401A.x + 3.2, ELEV.FILTER_FLOOR + 0.5, POS.FL401A.z],
  ], 0.095, mats.pipeAir, 'air', 0x38bdf8);
  addPipeRun([
    [POS.V401.x, ELEV.FILTER_FLOOR + 0.5, POS.V401.z],
    [POS.V401.x, ELEV.FILTER_FLOOR + 0.5, POS.FL401B.z],
    [POS.FL401B.x + 3.2, ELEV.FILTER_FLOOR + 0.5, POS.FL401B.z],
  ], 0.095, mats.pipeAir);

  // TK-402 -> P-402 -> BOTH FL-401A & FL-401B Crown HP Washdown Headers
  addPipeRun([
    [POS.TK402.x, 0.95, POS.TK402.z - 1.1],
    [POS.P402.x, 0.95, POS.P402.z],
    [POS.P402.x, ELEV.FILTER_FLOOR + 3.9, POS.P402.z],
    [POS.FL401B.x + 3.2, ELEV.FILTER_FLOOR + 3.9, POS.FL401B.z],
    [POS.FL401A.x + 3.2, ELEV.FILTER_FLOOR + 3.9, POS.FL401A.z],
  ], 0.095, mats.pipeWashWater, 'wash', 0x38bdf8);

  // Perforated Cable Ladder Tray (side rails + rungs every 0.45 m + armored power & instrument cable bundles!)
  if (cad) {
    for (const dz of [-0.26, 0.26]) {
      cad.addPRS('unitBox', mats.steelLight, [-10, ELEV.RACK_T2 + 0.24, 1.92 + dz], [0, 0, 0], [86, 0.12, 0.03], 1);
    }
    for (let rx = -52; rx <= 32; rx += 0.55) {
      cad.addPRS('unitBox', mats.steelLight, [rx, ELEV.RACK_T2 + 0.20, 1.92], [0, 0, 0], [0.035, 0.025, 0.52], 0);
    }
    // Bundled black armored power cables & blue instrument cables sitting on ladder rungs
    cad.addTube([-52, ELEV.RACK_T2 + 0.24, 1.78], [32, ELEV.RACK_T2 + 0.24, 1.78], 0.042, mats.darkRubber, 1);
    cad.addTube([-52, ELEV.RACK_T2 + 0.24, 1.92], [32, ELEV.RACK_T2 + 0.24, 1.92], 0.035, mats.darkRubber, 1);
    cad.addTube([-52, ELEV.RACK_T2 + 0.24, 2.06], [32, ELEV.RACK_T2 + 0.24, 2.06], 0.030, mats.pipeAir, 1);

    // Inverted-T Insulated Pipe Shoe Saddles resting on every rack bent crossbeam + Spring Hangers on hot LP Steam!
    const rackXs = [-52, -46, -40, -34, -28, -22, -16, -10, -4, 2, 8, 14, 20, 26, 32];
    for (const rx of rackXs) {
      for (const tz of [-1.2, -0.2, 1.0, 1.6]) {
        cad.addPRS('pipeShoe', mats.structuralSteel, [rx, ELEV.RACK_T1 + 0.15, tz], [0, 0, 0], [1, 1, 1], 1);
      }
      for (const tz of [-1.4, 0.7, 1.3]) {
        cad.addPRS('pipeShoe', mats.structuralSteel, [rx, ELEV.RACK_T2 + 0.15, tz], [0, 0, 0], [0.85, 0.9, 0.85], 1);
      }
      if (rx % 12 === 0) {
        cad.addPRS('springHanger', mats.safetyYellow, [rx, T2 + 0.12, -1.4], [0, 0, 0], [0.9, 0.9, 0.9], 0);
      }
    }

    // 15 mm Copper Steam-Tracing Line running alongside Brown Tall Oil Pitch pipe to FH-801!
    cad.addTube([-55.0, T2 - 0.11, 1.8], [-32.5, T2 - 0.11, 1.8], 0.018, mats.copperTrace, 0);
    cad.addTube([-32.5, T2 - 0.11, 1.8], [-32.5, T2 - 0.11, POS.FH801.z + 0.8], 0.018, mats.copperTrace, 0);
  } else {
    const cableTray = new THREE.Mesh(new THREE.BoxGeometry(88, 0.14, 0.55), mats.steelLight);
    cableTray.position.set(-10, ELEV.RACK_T2 + 0.24, 1.92);
    root.add(cableTray);
  }

  // === 10. BATCHED PIPING SEGMENTS, ELBOWS, BOLTED FLANGES & PNEUMATIC CONTROL VALVES ===
  const dummy = new THREE.Object3D();
  const unitPipeCylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
  const unitElbowGeo = new THREE.SphereGeometry(1, 8, 8);
  for (const [mat, items] of pipeCylBuckets.entries()) {
    const im = new THREE.InstancedMesh(unitPipeCylGeo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.copy(it.pos);
      dummy.quaternion.copy(it.q);
      dummy.scale.set(it.r, it.len, it.r);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    root.add(im);
  }
  for (const [mat, items] of pipeElbowBuckets.entries()) {
    const im = new THREE.InstancedMesh(unitElbowGeo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.copy(it.pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(it.r, it.r, it.r);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    root.add(im);
  }
  if (flangeInstances.length) {
    const fGeo = new THREE.CylinderGeometry(1, 1, 0.08, 12);
    const fIM = new THREE.InstancedMesh(fGeo, mats.stainlessDark, flangeInstances.length);
    flangeInstances.forEach((f, i) => {
      dummy.position.copy(f.pos);
      dummy.quaternion.copy(f.q);
      dummy.scale.set(f.r, 1, f.r);
      dummy.updateMatrix();
      fIM.setMatrixAt(i, dummy.matrix);
    });
    fIM.instanceMatrix.needsUpdate = true;
    root.add(fIM);
  }
  if (valveInstances.length) {
    const vActGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12);
    const vStemGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.52, 8);
    const vActIM = new THREE.InstancedMesh(vActGeo, mats.safetyGreen, valveInstances.length);
    const vStemIM = new THREE.InstancedMesh(vStemGeo, mats.stainlessBright, valveInstances.length);
    valveInstances.forEach((v, i) => {
      dummy.position.set(v.pos.x, v.pos.y + 0.52, v.pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      vActIM.setMatrixAt(i, dummy.matrix);
      dummy.position.set(v.pos.x, v.pos.y + 0.26, v.pos.z);
      dummy.updateMatrix();
      vStemIM.setMatrixAt(i, dummy.matrix);
    });
    vActIM.instanceMatrix.needsUpdate = true;
    vStemIM.instanceMatrix.needsUpdate = true;
    root.add(vActIM, vStemIM);
  }

  // === 11. BATTERY-LIMIT TIE-IN SIGNBOARDS ===
  function addTieInSign(x, y, z, title, sub, color) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.88),
      new THREE.MeshStandardMaterial({ map: makeSignTexture(title, sub, color, '#ffffff'), side: THREE.DoubleSide })
    );
    s.position.set(x, y, z);
    root.add(s);
    const postH = y - 0.44 - ELEV.RACK_T2;
    for (const dx of [-1.3, 1.3]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, postH, 8), mats.structuralSteel);
      post.position.set(x + dx, ELEV.RACK_T2 + postH / 2, z);
      root.add(post);
    }
  }
  addTieInSign(-52.0, ELEV.RACK_T2 + 1.55, -1.2, '← FROM RECOVERY BOILER', 'DN300 RAW GREEN LIQUOR IN', '#0f5132');
  addTieInSign(-52.0, ELEV.RACK_T2 + 1.55, 1.4, '← WEAK WASH & KILN FUEL', 'DN250 DISSOLVING / DN200 GAS', '#0369a1');
  addTieInSign(32.0, ELEV.RACK_T2 + 1.55, -1.2, 'TO DIGESTER FIBERLINE →', 'DN300 CLEAR WHITE LIQUOR OUT', '#b45309');

  // === 12. ANIMATED DIRECTIONAL FLOW BEADS ===
  const beads = [];
  for (const fp of flowPaths) {
    const count = Math.max(4, Math.min(18, Math.round(fp.totalLen / 3.4)));
    for (let i = 0; i < count; i++) {
      beads.push({ fp, t: i / count, speed: 3.8 / Math.max(4, fp.totalLen) });
    }
  }
  const beadGeo = new THREE.SphereGeometry(0.24, 8, 6);
  const beadMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
  const beadIM = new THREE.InstancedMesh(beadGeo, beadMat, beads.length);
  const tmpCol = new THREE.Color();
  beads.forEach((b, i) => {
    tmpCol.setHex(b.fp.colorHex);
    beadIM.setColorAt(i, tmpCol);
  });
  if (beadIM.instanceColor) beadIM.instanceColor.needsUpdate = true;
  root.add(beadIM);

  function samplePolyline(fp, frac) {
    let dist = frac * fp.totalLen;
    for (let i = 0; i < fp.segLens.length; i++) {
      if (dist <= fp.segLens[i] || i === fp.segLens.length - 1) {
        const u = fp.segLens[i] > 0.001 ? dist / fp.segLens[i] : 0;
        return fp.pts[i].clone().lerp(fp.pts[i + 1], Math.max(0, Math.min(1, u)));
      }
      dist -= fp.segLens[i];
    }
    return fp.pts[0];
  }

  return {
    root,
    setFlowsVisible(v) { beadIM.visible = v; },
    update(dt, flowScale = 1.0) {
      if (!beadIM.visible) return;
      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        b.t = (b.t + dt * b.speed * flowScale) % 1.0;
        const p = samplePolyline(b.fp, b.t);
        dummy.position.copy(p);
        dummy.rotation.set(0, 0, 0);
        const s = b.fp.r * 5.0;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        beadIM.setMatrixAt(i, dummy.matrix);
      }
      beadIM.instanceMatrix.needsUpdate = true;
    },
  };
}
