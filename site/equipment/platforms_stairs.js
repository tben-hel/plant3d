import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';

/**
 * Helper to batch rectangular boxes into a single InstancedMesh for ultra-low draw calls!
 */
export class BoxBatcher {
  constructor(mat, castShadow = false, receiveShadow = true) {
    this.mat = mat;
    this.castShadow = castShadow;
    this.receiveShadow = receiveShadow;
    this.items = [];
  }
  add(x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    this.items.push({ x, y, z, sx, sy, sz, rx, ry, rz });
  }
  // Add a diagonal brace connecting two 3D points with cross-section thickness t
  addStrut(p1, p2, thickness) {
    const v1 = new THREE.Vector3(...p1);
    const v2 = new THREE.Vector3(...p2);
    const mid = v1.clone().add(v2).multiplyScalar(0.5);
    const dir = v2.clone().sub(v1);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    this.items.push({ x: mid.x, y: mid.y, z: mid.z, sx: thickness, sy: len, sz: thickness, rx: e.x, ry: e.y, rz: e.z });
  }
  build() {
    if (!this.items.length) return null;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const im = new THREE.InstancedMesh(geo, this.mat, this.items.length);
    im.castShadow = this.castShadow;
    im.receiveShadow = this.receiveShadow;
    const d = new THREE.Object3D();
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      d.position.set(it.x, it.y, it.z);
      d.rotation.set(it.rx, it.ry, it.rz);
      d.scale.set(it.sx, it.sy, it.sz);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    return im;
  }
}

function addHandrailRun(yellowBatch, x1, z1, x2, z2, yDeck) {
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.2) return;
  const yaw = Math.atan2(dx, dz);
  const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;

  // Top rail (+1.10 m), mid rail (+0.58 m), toe kickplate (+0.07 m)
  yellowBatch.add(mx, yDeck + 1.10, mz, 0.045, 0.045, len, 0, yaw, 0);
  yellowBatch.add(mx, yDeck + 0.58, mz, 0.04, 0.04, len, 0, yaw, 0);
  yellowBatch.add(mx, yDeck + 0.07, mz, 0.025, 0.14, len, 0, yaw, 0);

  // Stanchion posts every ~1.6 m
  const posts = Math.max(2, Math.round(len / 1.6) + 1);
  for (let i = 0; i < posts; i++) {
    const t = i / (posts - 1);
    yellowBatch.add(x1 + dx * t, yDeck + 0.55, z1 + dz * t, 0.048, 1.12, 0.048);
  }
}

function addStairFlight(steelBatch, yellowBatch, x, zStart, zEnd, yStart, yEnd, width = 1.05) {
  const dy = yEnd - yStart;
  const dz = zEnd - zStart;
  const steps = Math.max(6, Math.round(Math.abs(dy) / 0.22));
  const zSign = Math.sign(dz) || 1;
  // Twin UPE channel stringers + handrails
  for (const sx of [-width / 2, width / 2]) {
    steelBatch.addStrut([x + sx, yStart, zStart], [x + sx, yEnd, zEnd], 0.14);
    yellowBatch.addStrut([x + sx, yStart + 1.0, zStart], [x + sx, yEnd + 1.0, zEnd], 0.045);
    yellowBatch.addStrut([x + sx, yStart + 0.52, zStart], [x + sx, yEnd + 0.52, zEnd], 0.035);
    for (const f of [0.0, 0.33, 0.67, 1.0]) {
      yellowBatch.add(x + sx, yStart + dy * f + 0.5, zStart + dz * f, 0.045, 1.02, 0.045);
    }
  }
  for (let i = 1; i <= steps; i++) {
    const f = i / (steps + 1);
    const ty = yStart + dy * f;
    const tz = zStart + dz * f;
    steelBatch.add(x, ty, tz, width - 0.06, 0.036, 0.26);
    // 3 cm safety-yellow anti-slip abrasive tread nosing strip!
    yellowBatch.add(x, ty + 0.022, tz - zSign * 0.115, width - 0.08, 0.014, 0.032);
  }
}

function addConcreteBund(concreteBatch, cx, cz, sizeX, sizeZ, wallH = 1.15) {
  const t = 0.35;
  concreteBatch.add(cx, wallH / 2, cz - sizeZ / 2, sizeX + t, wallH, t);
  concreteBatch.add(cx, wallH / 2, cz + sizeZ / 2, sizeX + t, wallH, t);
  concreteBatch.add(cx - sizeX / 2, wallH / 2, cz, t, wallH, sizeZ);
  concreteBatch.add(cx + sizeX / 2, wallH / 2, cz, t, wallH, sizeZ);
}

function createSafetyShower(mats) {
  const g = new THREE.Group();
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 12), mats.safetyYellow);
  basePlate.position.y = 0.015;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.55, 10), mats.safetyGreen);
  pole.position.y = 1.275;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.55, 10), mats.safetyGreen);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.26, 2.38, 0);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 12), mats.safetyYellow);
  head.position.set(0.50, 2.28, 0);
  // 1-5 cm details: stainless pull-rod + triangular handle, eyewash dual nozzles & foot treadle!
  const pullRod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.68, 6), mats.stainlessBright);
  pullRod.position.set(0.26, 2.02, 0.12);
  const pullRing = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.010, 6, 3), mats.safetyYellow);
  pullRing.position.set(0.26, 1.64, 0.12);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.14, 14), mats.safetyYellow);
  bowl.position.set(0.28, 1.02, 0);
  for (const dz of [-0.06, 0.06]) {
    const ewNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.07, 8), mats.safetyGreen);
    ewNoz.position.set(0.28, 1.09, dz);
    g.add(ewNoz);
  }
  const footPedal = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.16), mats.safetyYellow);
  footPedal.position.set(0.22, 0.12, 0);
  footPedal.rotation.z = -0.18;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.safetyGreenBeacon);
  beacon.position.y = 2.66;
  g.add(basePlate, pole, arm, head, pullRod, pullRing, bowl, footPedal, beacon);
  return g;
}

export function buildCivilAndSteel(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'CivilAndStructuralSteel';

  const steelBatch = new BoxBatcher(mats.structuralSteel, true, true);
  const concreteBatch = new BoxBatcher(mats.concreteDark, false, true);
  const yellowBatch = new BoxBatcher(mats.safetyYellow, false, false);
  const lampBatch = new BoxBatcher(mats.lampEmissive, false, false);

  // Helper: stamps true extruded H/I-beam profile + bolted baseplate & 4x M24 anchor bolts when cad is active!
  function addColumn(x, yBot, yTop, size, pierY = 0.64) {
    if (cad) {
      cad.addIBeam([x, yBot, 0 ? 0 : 0], [x, yTop, 0], size, size, mats.structuralSteel, 0, 1);
    }
  }
  function addHCol(x, z, yBot, yTop, size = 0.30, withBaseplate = true) {
    if (cad) {
      cad.addIBeam([x, yBot, z], [x, yTop, z], size, size, mats.structuralSteel, 0, 2);
      if (withBaseplate) cad.addColumnBaseplate(x, yBot, z, size * 1.85, mats);
    } else {
      steelBatch.add(x, (yBot + yTop) / 2, z, size, yTop - yBot, size);
    }
  }
  function addIBeamSpan(p1, p2, depth = 0.34, flangeW = 0.22) {
    if (cad) {
      cad.addIBeam(p1, p2, depth, flangeW, mats.structuralSteel, 0, 1);
    } else {
      const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const len = a.distanceTo(b);
      if (Math.abs(b.x - a.x) > Math.abs(b.z - a.z)) steelBatch.add(mid.x, mid.y, mid.z, len, depth, flangeW);
      else steelBatch.add(mid.x, mid.y, mid.z, flangeW, depth, len);
    }
  }

  // === 1. CONCRETE PLANT SLAB (116 m x 66 m, X = -56 to +60, Z = -24 to +42) + ROADWAY + DRAINAGE TRENCHES ===
  const slab = new THREE.Mesh(new THREE.BoxGeometry(116, 0.40, 66), mats.concrete);
  slab.position.set(2, -0.20, 9);
  slab.receiveShadow = true;
  root.add(slab);

  // Central access roadway strip beneath the steel pipe rack (Z in [-2.6, +2.6])
  const road = new THREE.Mesh(new THREE.PlaneGeometry(88, 5.2), mats.asphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(-10, 0.012, 0);
  road.receiveShadow = true;
  root.add(road);

  // Safety yellow roadway edge striping
  for (const rz of [-2.45, 2.45]) {
    yellowBatch.add(-10, 0.018, rz, 86, 0.01, 0.14);
  }

  // Recessed floor drainage trenches along both sides of roadway
  for (const tz of [-3.1, 3.1]) {
    const trench = new THREE.Mesh(new THREE.PlaneGeometry(84, 0.55), mats.grating);
    trench.rotation.x = -Math.PI / 2;
    trench.position.set(-10, 0.014, tz);
    root.add(trench);
  }

  // === 2. CONCRETE SECONDARY CONTAINMENT BUNDS FOR MAJOR STORAGE TANKS ===
  addConcreteBund(concreteBatch, POS.TK102.x, POS.TK102.z, 10.8, 10.8, 1.15); // TK-102 Weak Wash Bund
  addConcreteBund(concreteBatch, POS.TK051.x, POS.TK051.z, 11.4, 11.4, 1.20); // TK-051 Raw GL Bund
  addConcreteBund(concreteBatch, POS.TK101.x, POS.TK101.z, 12.2, 12.2, 1.20); // TK-101 Clean GL Bund
  addConcreteBund(concreteBatch, POS.TK501.x, POS.TK501.z, 14.0, 14.0, 1.30); // TK-501 White Liquor Bund
  addConcreteBund(concreteBatch, POS.TK601.x, POS.TK601.z, 12.0, 11.8, 1.20); // TK-601 Lime Mud Bund

  // Concrete containment curbs around Causticizer train (R-301..R-304) and Area 050 Dregs pad
  addConcreteBund(concreteBatch, 1.7, 10.8, 27.2, 7.6, 0.55);
  addConcreteBund(concreteBatch, -37.3, 9.7, 15.4, 11.2, 0.45);

  // Concrete pump plinths
  const pumpPads = [
    POS.P102A, POS.P102B, POS.P051A, POS.P051B, POS.P052A, POS.P052B,
    POS.P101A, POS.P101B, POS.P301A, POS.P301B,
    POS.P404A, POS.P404B, POS.P402, POS.P501A, POS.P501B, POS.P601A, POS.P601B,
  ];
  for (const p of pumpPads) {
    concreteBatch.add(p.x, 0.14, p.z, 2.1, 0.28, 1.20);
  }

  // === 3. CENTRAL 2-TIER STRUCTURAL STEEL PIPE RACK (HEB 280 COLUMNS + IPE 300 BEAMS + ANCHOR BOLTS) ===
  const rackXs = [-52, -46, -40, -34, -28, -22, -16, -10, -4, 2, 8, 14, 20, 26, 32];
  const rackZ1 = -2.15, rackZ2 = 2.15;
  for (let i = 0; i < rackXs.length; i++) {
    const rx = rackXs[i];
    for (const rz of [rackZ1, rackZ2]) {
      concreteBatch.add(rx, 0.35, rz, 0.62, 0.70, 0.62);
      addHCol(rx, rz, 0.70, ELEV.RACK_T2 + 0.45, 0.28, true);
    }
    addIBeamSpan([rx, ELEV.RACK_T1, rackZ1 - 0.18], [rx, ELEV.RACK_T1, rackZ2 + 0.18], 0.30, 0.22);
    addIBeamSpan([rx, ELEV.RACK_T2, rackZ1 - 0.18], [rx, ELEV.RACK_T2, rackZ2 + 0.18], 0.30, 0.22);
    if (i % 2 === 1) {
      lampBatch.add(rx, ELEV.RACK_T1 - 0.22, 0, 0.22, 0.08, 1.35);
    }
    if (i < rackXs.length - 1) {
      const nx = rackXs[i + 1];
      for (const rz of [rackZ1, rackZ2]) {
        addIBeamSpan([rx, ELEV.RACK_T1, rz], [nx, ELEV.RACK_T1, rz], 0.24, 0.20);
        addIBeamSpan([rx, ELEV.RACK_T2, rz], [nx, ELEV.RACK_T2, rz], 0.24, 0.20);
        if (i % 3 === 1) {
          steelBatch.addStrut([rx, ELEV.RACK_T1, rz], [nx, ELEV.RACK_T2, rz], 0.10);
          steelBatch.addStrut([rx, ELEV.RACK_T2, rz], [nx, ELEV.RACK_T1, rz], 0.10);
        }
      }
    }
  }

  // === 4. AREA 400 ELEVATED FILTER FLOOR BUILDING (+7.5 m DECK + +13.8 m BRIDGE CRANE CR-401) ===
  const fx1 = 1.4, fx2 = 15.4;
  const fz1 = -16.6, fz2 = -3.4;
  const fColXs = [fx1, 6.0, 10.7, fx2];
  const fColZs = [fz1, -10.0, fz2];

  for (const cx of fColXs) {
    for (const cz of fColZs) {
      concreteBatch.add(cx, 0.32, cz, 0.72, 0.64, 0.72);
      const topH = (cz === -10.0) ? ELEV.FILTER_FLOOR : ELEV.CRANE_RAIL + 1.8;
      addHCol(cx, cz, 0.64, topH + 0.3, 0.32, true);
    }
  }
  for (const cx of fColXs) {
    addIBeamSpan([cx, ELEV.FILTER_FLOOR - 0.22, fz1 - 0.15], [cx, ELEV.FILTER_FLOOR - 0.22, fz2 + 0.15], 0.44, 0.26);
  }
  for (const cz of fColZs) {
    addIBeamSpan([fx1 - 0.15, ELEV.FILTER_FLOOR - 0.22, cz], [fx2 + 0.15, ELEV.FILTER_FLOOR - 0.22, cz], 0.44, 0.26);
  }
  steelBatch.addStrut([fx1, 0.8, fz1], [6.0, ELEV.FILTER_FLOOR - 0.4, fz1], 0.12);
  steelBatch.addStrut([10.7, 0.8, fz1], [fx2, ELEV.FILTER_FLOOR - 0.4, fz1], 0.12);
  steelBatch.addStrut([fx2, 0.8, fz2], [fx2, ELEV.FILTER_FLOOR - 0.4, -10.0], 0.12);

  const filterDeck = new THREE.Mesh(new THREE.PlaneGeometry(fx2 - fx1, fz2 - fz1), mats.grating);
  filterDeck.rotation.x = -Math.PI / 2;
  filterDeck.position.set((fx1 + fx2) / 2, ELEV.FILTER_FLOOR + 0.01, (fz1 + fz2) / 2);
  filterDeck.receiveShadow = true;
  root.add(filterDeck);

  addHandrailRun(yellowBatch, fx1, fz2, fx2 - 1.5, fz2, ELEV.FILTER_FLOOR);
  addHandrailRun(yellowBatch, fx1, fz1, fx2, fz1, ELEV.FILTER_FLOOR);
  addHandrailRun(yellowBatch, fx1, fz1, fx1, fz2, ELEV.FILTER_FLOOR);
  addHandrailRun(yellowBatch, fx2, fz1, fx2, fz2 - 2.2, ELEV.FILTER_FLOOR);

  const stX = fx2 + 0.7;
  addStairFlight(steelBatch, yellowBatch, stX, -9.5, -5.0, 0.0, 3.75);
  steelBatch.add(stX, 3.70, -4.2, 1.5, 0.14, 1.6);
  addHandrailRun(yellowBatch, stX - 0.7, -3.4, stX + 0.7, -3.4, 3.75);
  addStairFlight(steelBatch, yellowBatch, stX + 1.2, -4.8, -9.2, 3.75, ELEV.FILTER_FLOOR);
  steelBatch.add(fx2 + 0.7, ELEV.FILTER_FLOOR - 0.08, -9.8, 2.2, 0.14, 1.6);

  for (const cz of [fz1, fz2]) {
    addIBeamSpan([fx1 - 0.3, ELEV.CRANE_RAIL, cz], [fx2 + 0.3, ELEV.CRANE_RAIL, cz], 0.52, 0.32);
    addIBeamSpan([fx1 - 0.3, ELEV.CRANE_RAIL + 1.8, cz], [fx2 + 0.3, ELEV.CRANE_RAIL + 1.8, cz], 0.32, 0.24);
  }
  for (const cx of fColXs) {
    addIBeamSpan([cx, ELEV.CRANE_RAIL + 1.8, fz1 - 0.2], [cx, ELEV.CRANE_RAIL + 1.8, fz2 + 0.2], 0.32, 0.24);
    lampBatch.add(cx, ELEV.CRANE_RAIL + 1.55, -10.0, 0.32, 0.10, 1.8);
  }

  // Double-Girder Safety-Yellow Overhead Maintenance Bridge Crane (CR-401) + 1-5cm Festoon, Hoist Drum & Sheave Hook!
  const craneGroup = new THREE.Group();
  craneGroup.name = 'CR-401';
  craneGroup.position.set(8.2, ELEV.CRANE_RAIL + 0.42, (fz1 + fz2) / 2);
  const craneSpan = fz2 - fz1 - 0.2;
  for (const dx of [-0.55, 0.55]) {
    const girder = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, craneSpan), mats.safetyYellow);
    girder.position.x = dx;
    girder.castShadow = true;
    craneGroup.add(girder);
  }
  // Looped Festoon Power Cable along crane girder (1-5 cm detail!)
  const festoonTrack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, craneSpan - 0.6), mats.stainlessDark);
  festoonTrack.position.set(0.82, 0.22, 0);
  craneGroup.add(festoonTrack);
  for (let fl = -5; fl <= 2; fl++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 12, Math.PI), mats.darkRubber);
    loop.rotation.y = Math.PI / 2;
    loop.rotation.x = Math.PI;
    loop.position.set(0.84, 0.16, fl * 0.72);
    craneGroup.add(loop);
  }
  for (const ez of [-craneSpan / 2, craneSpan / 2]) {
    const endTruck = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.36), mats.structuralSteel);
    endTruck.position.z = ez;
    craneGroup.add(endTruck);
    for (const wx of [-0.62, 0.62]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.10, 12), mats.kilnTire);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, -0.22, ez);
      craneGroup.add(wheel);
    }
  }
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.48, 1.05), mats.andritzBlue);
  trolley.position.set(0, 0.42, 1.8);
  const hoistDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 16), mats.stainlessDark);
  hoistDrum.rotation.z = Math.PI / 2;
  hoistDrum.position.set(0, 0.48, 1.8);
  craneGroup.add(trolley, hoistDrum);
  // Twin wire ropes + hazard-striped sheave block + forged safety hook!
  for (const rx of [-0.10, 0.10]) {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.25, 8), mats.stainlessDark);
    cable.position.set(rx, -1.02, 1.8);
    craneGroup.add(cable);
  }
  const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, 0.24), mats.hazardStripe);
  hookBlock.position.set(0, -2.15, 1.8);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 14, Math.PI * 1.45), mats.stainlessDark);
  hook.rotation.z = Math.PI * 0.75;
  hook.position.set(0, -2.48, 1.8);
  craneGroup.add(hookBlock, hook);
  root.add(craneGroup);

  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.45),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture('RECAUSTICIZING PLANT', 'AREA 400 · LIMEWHITE-H™ FILTRATION', '#144c87', '#ffffff'),
      roughness: 0.38,
    })
  );
  signMesh.position.set(8.4, ELEV.CRANE_RAIL + 1.8, fz2 + 0.22);
  root.add(signMesh);

  // === 5. RELOCATED SOUTH AREA 200 SLAKER & LIME DAY SILO TOWER (+8.6 m & +13.8 m, DIRECTLY UPSTREAM OF R-301!) ===
  const sx1 = -18.8, sx2 = -12.0;
  const sz1 = 7.4, sz2 = 18.6;
  const szMid = 13.0;
  for (const cx of [sx1, -15.4, sx2]) {
    for (const cz of [sz1, szMid, sz2]) {
      concreteBatch.add(cx, 0.32, cz, 0.65, 0.64, 0.65);
      const topY = (cz === szMid || cz === sz2) ? ELEV.LIME_DECK + 0.4 : ELEV.SLAKER_DECK + 0.2;
      addHCol(cx, cz, 0.64, topY + 0.3, 0.30, true);
    }
  }
  // Cross-bracing on West & South bays
  steelBatch.addStrut([sx1, 0.8, szMid], [sx1, ELEV.SLAKER_DECK - 0.4, sz2], 0.12);
  steelBatch.addStrut([sx1, ELEV.SLAKER_DECK - 0.4, szMid], [sx1, 0.8, sz2], 0.12);
  steelBatch.addStrut([sx2, 0.8, szMid], [sx2, ELEV.SLAKER_DECK - 0.4, sz2], 0.12);

  // +8.6 m Slaker-Classifier Operating Deck
  for (const cz of [sz1, szMid, sz2]) {
    addIBeamSpan([sx1 - 0.15, ELEV.SLAKER_DECK - 0.18, cz], [sx2 + 0.15, ELEV.SLAKER_DECK - 0.18, cz], 0.36, 0.24);
  }
  for (const cx of [sx1, -15.4, sx2]) {
    addIBeamSpan([cx, ELEV.SLAKER_DECK - 0.18, sz1 - 0.15], [cx, ELEV.SLAKER_DECK - 0.18, sz2 + 0.15], 0.36, 0.24);
  }
  const slakerDeck = new THREE.Mesh(new THREE.PlaneGeometry(sx2 - sx1, sz2 - sz1), mats.grating);
  slakerDeck.rotation.x = -Math.PI / 2;
  slakerDeck.position.set((sx1 + sx2) / 2, ELEV.SLAKER_DECK + 0.01, (sz1 + sz2) / 2);
  slakerDeck.receiveShadow = true;
  root.add(slakerDeck);
  addHandrailRun(yellowBatch, sx1, sz1, -16.4, sz1, ELEV.SLAKER_DECK);
  addHandrailRun(yellowBatch, -14.4, sz1, sx2, sz1, ELEV.SLAKER_DECK);
  addHandrailRun(yellowBatch, sx1, sz1, sx1, szMid - 0.8, ELEV.SLAKER_DECK);
  addHandrailRun(yellowBatch, sx1, szMid + 1.4, sx1, sz2, ELEV.SLAKER_DECK);
  addHandrailRun(yellowBatch, sx1, sz2, sx2, sz2, ELEV.SLAKER_DECK);
  addHandrailRun(yellowBatch, sx2, sz1, sx2, 9.6, ELEV.SLAKER_DECK);
  addHandrailRun(yellowBatch, sx2, 12.0, sx2, sz2, ELEV.SLAKER_DECK);

  // +13.8 m Upper Day Silo Deck directly behind SL-201 supporting BN-201
  for (const cz of [szMid, sz2]) {
    addIBeamSpan([sx1 - 0.15, ELEV.LIME_DECK - 0.18, cz], [sx2 + 0.15, ELEV.LIME_DECK - 0.18, cz], 0.36, 0.24);
  }
  for (const cx of [sx1, -15.4, sx2]) {
    addIBeamSpan([cx, ELEV.LIME_DECK - 0.18, szMid - 0.15], [cx, ELEV.LIME_DECK - 0.18, sz2 + 0.15], 0.36, 0.24);
  }
  const limeDeck = new THREE.Mesh(new THREE.PlaneGeometry(sx2 - sx1, sz2 - szMid), mats.grating);
  limeDeck.rotation.x = -Math.PI / 2;
  limeDeck.position.set((sx1 + sx2) / 2, ELEV.LIME_DECK + 0.01, (szMid + sz2) / 2);
  root.add(limeDeck);
  addHandrailRun(yellowBatch, sx1, szMid, sx2, szMid, ELEV.LIME_DECK);
  addHandrailRun(yellowBatch, sx1, sz2, sx2, sz2, ELEV.LIME_DECK);
  addHandrailRun(yellowBatch, sx2, szMid, sx2, sz2, ELEV.LIME_DECK);
  addHandrailRun(yellowBatch, sx1, szMid + 1.4, sx1, sz2, ELEV.LIME_DECK);
  lampBatch.add(-15.4, ELEV.LIME_DECK - 0.36, szMid, 1.4, 0.08, 0.24);

  // Access Stairs on West side of Area 200 Tower: Ground -> +4.3 m -> +8.6 m -> +13.8 m!
  addStairFlight(steelBatch, yellowBatch, sx1 - 0.65, 6.2, 11.4, 0.0, 4.3, 0.95);
  steelBatch.add(sx1 - 1.1, 4.25, 12.1, 2.0, 0.14, 1.5);
  addHandrailRun(yellowBatch, sx1 - 2.1, 12.85, sx1 - 0.1, 12.85, 4.3);
  addStairFlight(steelBatch, yellowBatch, sx1 - 1.65, 11.4, 7.6, 4.3, ELEV.SLAKER_DECK, 0.95);
  steelBatch.add(sx1 - 0.9, ELEV.SLAKER_DECK - 0.08, 7.2, 1.8, 0.14, 1.3);
  addStairFlight(steelBatch, yellowBatch, sx1 - 0.65, 9.6, 14.0, ELEV.SLAKER_DECK, ELEV.LIME_DECK, 0.95);

  const bridgeStep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 2.1), mats.checkerPlate);
  bridgeStep.position.set(-11.7, 9.1, 10.8);
  bridgeStep.rotation.z = 0.68;
  root.add(bridgeStep);

  const area200Sign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.05),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture('AREA 200 · SLAKER & DAY SILO', 'GRAVITY FLOW SL-201 → R-301 · GRITS TO SK-201', '#047857', '#ffffff'),
      roughness: 0.4,
      side: THREE.DoubleSide,
    })
  );
  area200Sign.position.set(-15.4, ELEV.SLAKER_DECK + 2.55, sz1 - 0.08);
  area200Sign.rotation.y = Math.PI;
  root.add(area200Sign);

  // === 6. AREA 300 CAUSTICIZER TOP MAINTENANCE BRIDGE (+9.6 m across Ø 5.7 m R-301..R-304) ===
  const cbX1 = -11.4, cbX2 = 14.8;
  const cbZ = 10.8;
  for (const cx of [cbX1, -4.9, 1.7, 8.3, cbX2]) {
    for (const dz of [-1.55, 1.55]) {
      addHCol(cx, cbZ + dz, 0.0, ELEV.CAUST_BRIDGE, 0.26, true);
    }
    addIBeamSpan([cx, ELEV.CAUST_BRIDGE - 0.18, cbZ - 1.65], [cx, ELEV.CAUST_BRIDGE - 0.18, cbZ + 1.65], 0.32, 0.22);
  }
  for (const dz of [-1.55, 1.55]) {
    addIBeamSpan([cbX1 - 0.15, ELEV.CAUST_BRIDGE - 0.18, cbZ + dz], [cbX2 + 0.15, ELEV.CAUST_BRIDGE - 0.18, cbZ + dz], 0.36, 0.22);
  }
  const caustDeck = new THREE.Mesh(new THREE.PlaneGeometry(cbX2 - cbX1, 3.1), mats.grating);
  caustDeck.rotation.x = -Math.PI / 2;
  caustDeck.position.set((cbX1 + cbX2) / 2, ELEV.CAUST_BRIDGE + 0.01, cbZ);
  root.add(caustDeck);
  addHandrailRun(yellowBatch, cbX1, cbZ - 1.55, cbX2, cbZ - 1.55, ELEV.CAUST_BRIDGE);
  addHandrailRun(yellowBatch, cbX1, cbZ + 1.55, cbX2, cbZ + 1.55, ELEV.CAUST_BRIDGE);
  addStairFlight(steelBatch, yellowBatch, cbX2 + 0.65, 5.0, 10.2, 0.0, ELEV.CAUST_BRIDGE, 1.0);

  // === 7. SAFETY SHOWERS & RELOCATED NORTH MCC / DCS OPERATOR CONTROL ROOM ===
  const ss1 = createSafetyShower(mats);
  ss1.position.set(-10.2, 0, -3.6);
  const ss2 = createSafetyShower(mats);
  ss2.position.set(-11.4, 0, 3.6);
  ss2.rotation.y = Math.PI;
  const ss3 = createSafetyShower(mats);
  ss3.position.set(2.4, ELEV.FILTER_FLOOR, -4.0);
  root.add(ss1, ss2, ss3);

  const kiosk = new THREE.Group();
  kiosk.position.set(-5.2, 0, -13.6);
  const kBody = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.6, 4.0), mats.cabinetGrey);
  kBody.position.y = 1.8;
  kBody.castShadow = true;
  kBody.receiveShadow = true;
  kiosk.add(kBody);
  const kRoof = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 4.4), mats.structuralSteel);
  kRoof.position.y = 3.7;
  kiosk.add(kRoof);
  const kSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.72),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('WLP MCC / DCS CONTROL', 'AREAS 050–900', '#1e293b', '#38bdf8') })
  );
  kSign.position.set(0, 3.05, 2.02);
  kiosk.add(kSign);
  const kWin = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.25),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, roughness: 0.15 })
  );
  kWin.position.set(-1.1, 1.75, 2.02);
  kiosk.add(kWin);
  root.add(kiosk);

  // === 7.5 AREA 050 X-FILTER PLATFORM (+4.6 m & +9.2 m) & 2-PHASE DREGS CENTRIFUGE DECK (+4.2 m) ===
  const xx1 = -29.6, xx2 = -24.8, xz1 = -15.4, xz2 = -4.8;
  for (const cx of [xx1, xx2]) {
    for (const cz of [xz1, -10.2, xz2]) {
      concreteBatch.add(cx, 0.30, cz, 0.58, 0.60, 0.58);
      steelBatch.add(cx, ELEV.XFILTER_DECK / 2 + 0.3, cz, 0.26, ELEV.XFILTER_DECK + 0.1, 0.26);
    }
  }
  for (const deckY of [4.6, ELEV.XFILTER_DECK]) {
    for (const cx of [xx1, xx2]) {
      steelBatch.add(cx, deckY - 0.16, (xz1 + xz2) / 2, 0.24, 0.32, xz2 - xz1 + 0.2);
    }
    for (const cz of [xz1, -10.2, xz2]) {
      steelBatch.add((xx1 + xx2) / 2, deckY - 0.16, cz, xx2 - xx1 + 0.2, 0.32, 0.24);
    }
    const xDeck = new THREE.Mesh(new THREE.PlaneGeometry(xx2 - xx1, xz2 - xz1), mats.grating);
    xDeck.rotation.x = -Math.PI / 2;
    xDeck.position.set((xx1 + xx2) / 2, deckY + 0.01, (xz1 + xz2) / 2);
    root.add(xDeck);
    addHandrailRun(yellowBatch, xx1, xz2, xx2, xz2, deckY);
    addHandrailRun(yellowBatch, xx1, xz1, xx2, xz1, deckY);
    addHandrailRun(yellowBatch, xx1, xz1 + 1.5, xx1, xz2, deckY);
    addHandrailRun(yellowBatch, xx2, xz1, xx2, xz2, deckY);
  }
  addStairFlight(steelBatch, yellowBatch, xx1 - 0.65, -10.8, -15.0, 0.0, 4.6, 0.90);
  addStairFlight(steelBatch, yellowBatch, xx1 - 0.65, -14.8, -10.8, 4.6, ELEV.XFILTER_DECK, 0.90);
  lampBatch.add(-27.2, ELEV.XFILTER_DECK - 0.32, -10.2, 0.24, 0.08, 1.5);

  const xfSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.05),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture('AREA 050 · X-FILTER', 'LIMEGREEN-FILTER™ CROSSFLOW', '#0f5132', '#ffffff'),
      roughness: 0.4,
    })
  );
  xfSign.position.set(-27.2, ELEV.XFILTER_DECK + 1.55, xz2 + 0.12);
  root.add(xfSign);

  const cx1 = -43.0, cx2 = -31.2, cz1 = 5.8, cz2 = 12.2;
  for (const cx of [cx1, -37.1, cx2]) {
    for (const cz of [cz1, cz2]) {
      concreteBatch.add(cx, 0.30, cz, 0.60, 0.60, 0.60);
      steelBatch.add(cx, ELEV.CENTRIFUGE_DECK / 2 + 0.3, cz, 0.28, ELEV.CENTRIFUGE_DECK + 0.1, 0.28);
    }
    steelBatch.add(cx, ELEV.CENTRIFUGE_DECK - 0.18, (cz1 + cz2) / 2, 0.26, 0.36, cz2 - cz1 + 0.2);
  }
  for (const cz of [cz1, 9.0, cz2]) {
    steelBatch.add((cx1 + cx2) / 2, ELEV.CENTRIFUGE_DECK - 0.18, cz, cx2 - cx1 + 0.2, 0.36, 0.26);
  }
  const centDeck = new THREE.Mesh(new THREE.PlaneGeometry(cx2 - cx1, cz2 - cz1), mats.grating);
  centDeck.rotation.x = -Math.PI / 2;
  centDeck.position.set((cx1 + cx2) / 2, ELEV.CENTRIFUGE_DECK + 0.01, (cz1 + cz2) / 2);
  centDeck.receiveShadow = true;
  root.add(centDeck);
  addHandrailRun(yellowBatch, cx1, cz1, cx2 - 1.5, cz1, ELEV.CENTRIFUGE_DECK);
  addHandrailRun(yellowBatch, cx1, cz2, cx2, cz2, ELEV.CENTRIFUGE_DECK);
  addHandrailRun(yellowBatch, cx1, cz1, cx1, cz2, ELEV.CENTRIFUGE_DECK);
  addHandrailRun(yellowBatch, cx2, cz1, cx2, cz2, ELEV.CENTRIFUGE_DECK);
  addStairFlight(steelBatch, yellowBatch, cx2 + 0.65, 2.8, cz1 + 1.0, 0.0, ELEV.CENTRIFUGE_DECK, 0.95);
  lampBatch.add(-37.3, ELEV.CENTRIFUGE_DECK - 0.34, 9.0, 1.6, 0.08, 0.24);

  const cfSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 1.05),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture('2-PHASE DREGS HANDLING', 'CF-051A (PHASE 1) → TK-053 → CF-051B (PHASE 2)', '#1e293b', '#38bdf8'),
      roughness: 0.4,
      side: THREE.DoubleSide,
    })
  );
  cfSign.position.set(-37.3, ELEV.CENTRIFUGE_DECK + 3.25, cz1 - 0.05);
  cfSign.rotation.y = Math.PI;
  root.add(cfSign);
  for (const px of [-39.5, -35.1]) {
    steelBatch.add(px, ELEV.CENTRIFUGE_DECK + 1.65, cz1, 0.08, 3.3, 0.08);
  }

  // === 7.8 AREAS 700-900: LIMEDRY-H / LIMEFLASH-H TOWER, OPEN-CRUSHER BURNER DECK & LIME BIN BRIDGE ===
  const lx1 = 27.0, lx2 = 39.4, lz1 = 21.0, lz2 = 34.8;
  for (const cx of [lx1, 33.2, lx2]) {
    for (const cz of [lz1, 27.8, lz2]) {
      concreteBatch.add(cx, 0.30, cz, 0.65, 0.60, 0.65);
      const colH = (cx >= 33.0 && cz >= 27.5) ? ELEV.FLASH_CYCLONE : ELEV.LIMEDRY_DECK;
      steelBatch.add(cx, colH / 2 + 0.15, cz, 0.30, colH - 0.3, 0.30);
    }
  }
  for (const cz of [lz1, 27.8, lz2]) {
    steelBatch.add((lx1 + lx2) / 2, ELEV.LIMEDRY_DECK - 0.18, cz, lx2 - lx1 + 0.3, 0.36, 0.26);
  }
  for (const cx of [lx1, 33.2, lx2]) {
    steelBatch.add(cx, ELEV.LIMEDRY_DECK - 0.18, (lz1 + lz2) / 2, 0.26, 0.36, lz2 - lz1 + 0.3);
  }
  const dryDeck = new THREE.Mesh(new THREE.PlaneGeometry(lx2 - lx1, lz2 - lz1), mats.grating);
  dryDeck.rotation.x = -Math.PI / 2;
  dryDeck.position.set((lx1 + lx2) / 2, ELEV.LIMEDRY_DECK + 0.01, (lz1 + lz2) / 2);
  dryDeck.receiveShadow = true;
  root.add(dryDeck);
  addHandrailRun(yellowBatch, lx1, lz1, lx2, lz1, ELEV.LIMEDRY_DECK);
  addHandrailRun(yellowBatch, lx1, lz2, lx2, lz2, ELEV.LIMEDRY_DECK);
  addHandrailRun(yellowBatch, lx1, lz1, lx1, lz2 - 1.6, ELEV.LIMEDRY_DECK);
  addHandrailRun(yellowBatch, lx2, lz1, lx2, lz2, ELEV.LIMEDRY_DECK);
  addStairFlight(steelBatch, yellowBatch, lx1 - 0.65, 27.8, 33.6, 0.0, ELEV.LIMEDRY_DECK, 1.0);

  // +15.2 m LimeFlash-H Twin-Cyclone Platform
  for (const cz of [27.8, lz2]) {
    steelBatch.add((33.2 + lx2) / 2, ELEV.FLASH_CYCLONE - 0.16, cz, lx2 - 33.2 + 0.3, 0.32, 0.24);
  }
  for (const cx of [33.2, lx2]) {
    steelBatch.add(cx, ELEV.FLASH_CYCLONE - 0.16, (27.8 + lz2) / 2, 0.24, 0.32, lz2 - 27.8 + 0.3);
  }
  const flashDeck = new THREE.Mesh(new THREE.PlaneGeometry(lx2 - 33.2, lz2 - 27.8), mats.grating);
  flashDeck.rotation.x = -Math.PI / 2;
  flashDeck.position.set((33.2 + lx2) / 2, ELEV.FLASH_CYCLONE + 0.01, (27.8 + lz2) / 2);
  root.add(flashDeck);
  addHandrailRun(yellowBatch, 33.2, 27.8, lx2, 27.8, ELEV.FLASH_CYCLONE);
  addHandrailRun(yellowBatch, 33.2, lz2, lx2, lz2, ELEV.FLASH_CYCLONE);
  addHandrailRun(yellowBatch, lx2, 27.8, lx2, lz2, ELEV.FLASH_CYCLONE);
  addStairFlight(steelBatch, yellowBatch, lx2 + 0.65, 28.0, 34.0, ELEV.LIMEDRY_DECK, ELEV.FLASH_CYCLONE, 0.95);
  lampBatch.add(36.2, ELEV.FLASH_CYCLONE - 0.34, 31.0, 1.8, 0.08, 0.26);

  const drySign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 1.1),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture('AREA 700 · LIMEDRY-H™ & FLASH', 'MUD DEWATERING → 2-CYCLONE FLASH DRYER', '#135ca8', '#ffffff'),
      roughness: 0.4,
      side: THREE.DoubleSide,
    })
  );
  drySign.position.set(33.2, ELEV.LIMEDRY_DECK + 2.35, lz1 - 0.32);
  drySign.rotation.y = Math.PI;
  root.add(drySign);
  for (const px of [30.8, 35.6]) {
    steelBatch.add(px, ELEV.LIMEDRY_DECK + 1.15, lz1 - 0.32, 0.08, 2.3, 0.08);
  }

  // B) Area 800 Burner Trolley Operating Platform (+3.2 m strictly West of FH-801 so CR-801 Crusher below hood is 100% visible!)
  const bx1 = -28.0, bx2 = -23.3, bz1 = 27.6, bz2 = 34.4;
  for (const cx of [bx1, bx2]) {
    for (const cz of [bz1, bz2]) {
      addHCol(cx, cz, 0.0, 3.2, 0.24, true);
    }
  }
  const burnerDeck = new THREE.Mesh(new THREE.PlaneGeometry(bx2 - bx1, bz2 - bz1), mats.grating);
  burnerDeck.rotation.x = -Math.PI / 2;
  burnerDeck.position.set((bx1 + bx2) / 2, 3.21, (bz1 + bz2) / 2);
  root.add(burnerDeck);
  addHandrailRun(yellowBatch, bx1, bz2, bx2, bz2, 3.2);
  addHandrailRun(yellowBatch, bx1, bz1, bx1, bz2, 3.2);
  addHandrailRun(yellowBatch, bx1, bz1, bx2, bz1, 3.2);
  addStairFlight(steelBatch, yellowBatch, bx1 - 0.65, 28.4, 33.0, 0.0, 3.2, 0.95);
  lampBatch.add(-24.8, 6.6, 31.0, 1.4, 0.08, 0.24);

  // C) Area 900 Lime Bins Top Bridge (+16.8 m spanning BN-901 & BN-902)
  const bnBridge = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 2.4), mats.grating);
  bnBridge.rotation.x = -Math.PI / 2;
  bnBridge.position.set(-21.3, 16.8, 21.5);
  root.add(bnBridge);
  addHandrailRun(yellowBatch, -27.2, 20.3, -15.4, 20.3, 16.8);
  addHandrailRun(yellowBatch, -27.2, 22.7, -15.4, 22.7, 16.8);
  for (const cx of [-27.0, -21.3, -15.6]) {
    addHCol(cx, 20.3, 0.0, 16.8, 0.24, true);
    addHCol(cx, 22.7, 0.0, 16.8, 0.24, true);
  }

  // === 8. REV 6 1-5 CM CIVIL & SAFETY ADDITIONS: CAGED LADDERS & TANK BUND SUMP PITS ===
  if (cad) {
    // EN ISO 14122 Caged Vertical Access Ladders (rungs every 30 cm + hoop cages every 1.45 m!)
    cad.addCagedLadder(POS.ST701.x, POS.ST701.z - 1.55, 0.0, 17.5, Math.PI, mats);   // ST-701 Stack -> CEMS sampling ring
    cad.addCagedLadder(POS.ESP701.x + 4.72, POS.ESP701.z - 2.6, 0.0, 10.3, Math.PI / 2, mats); // ESP-701 Roof TR sets
    cad.addCagedLadder(POS.BN201.x - 2.45, POS.BN201.z, ELEV.LIME_DECK, ELEV.LIME_DECK + 6.2, -Math.PI / 2, mats); // BN-201 Roof
    cad.addCagedLadder(-15.2, 21.5, 0.0, 16.8, Math.PI / 2, mats); // Area 900 Lime Bins Top Bridge
    cad.addCagedLadder(POS.FD701.x + 3.4, POS.FD701.z + 3.4, ELEV.FLASH_CYCLONE, ELEV.FLASH_CYCLONE + 4.8, 0, mats); // CY-701A/B Top

    // Concrete Containment Bund Sump Pits (600 x 600 mm checker-plate grating + submersible sump discharge standpipe!)
    const bundSumps = [
      [POS.TK102.x + 4.2, POS.TK102.z + 4.2],
      [POS.TK051.x + 4.4, POS.TK051.z + 4.4],
      [POS.TK101.x + 4.6, POS.TK101.z + 4.6],
      [POS.TK501.x - 5.4, POS.TK501.z + 5.4],
      [POS.TK601.x - 4.6, POS.TK601.z - 4.4],
    ];
    for (const [sx, sz] of bundSumps) {
      cad.addPRS('unitBox', mats.checkerPlate, [sx, 0.02, sz], [0, 0, 0], [0.65, 0.04, 0.65], 1);
      cad.addTube([sx, 0.04, sz], [sx, 1.35, sz], 0.032, mats.stainlessDark, 0);
      cad.addTube([sx, 1.35, sz], [sx + 0.45, 1.35, sz], 0.032, mats.stainlessDark, 0);
      cad.addPRS('pressureGauge', mats.stainlessBright, [sx + 0.25, 1.36, sz], [0, 0, 0], [0.8, 0.8, 0.8], 0);
    }
  }

  // Build batched InstancedMeshes (4 draw calls for remaining structural steel, concrete, handrails & lamps!)
  for (const b of [steelBatch, concreteBatch, yellowBatch, lampBatch]) {
    const im = b.build();
    if (im) root.add(im);
  }

  return {
    root,
    craneGroup,
  };
}
