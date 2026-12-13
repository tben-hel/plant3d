import * as THREE from 'three';
import { makeSignTexture } from '../core/materials.js';
import { addEquipmentNameplate } from './_shared.js';

const S = {
  R_IN: 1.76,
  R_OUT: 1.80,
  L_CYL: 7.92,
  HEAD_DEPTH: 0.68,
  Y_FLOOR: -2.55,
  NUM_DISCS: 15,
  SECTORS: 20,
  PITCH: 0.49,
  R_DISC: 1.54,
  R_SHAFT_OUT: 0.50,
  R_SHAFT_IN: 0.445,
  TROUGH_Y: -1.30,
  TROUGH_Z: 1.24,
  TROUGH_R: 0.34,
};

function createArcShell(rIn, rOut, xStart, xEnd, aStart, aEnd, segs = 32) {
  const shape = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const a = aStart + (aEnd - aStart) * (i / segs);
    const sx = Math.sin(a) * rOut, sy = Math.cos(a) * rOut;
    if (i === 0) shape.moveTo(sx, sy); else shape.lineTo(sx, sy);
  }
  for (let i = segs; i >= 0; i--) {
    const a = aStart + (aEnd - aStart) * (i / segs);
    shape.lineTo(Math.sin(a) * rIn, Math.cos(a) * rIn);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: xEnd - xStart, bevelEnabled: false, curveSegments: 1 });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i), sy = pos.getY(i), ez = pos.getZ(i);
    pos.setXYZ(i, xStart + ez, sy, sx);
  }
  const idx = geo.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1), c = idx.getX(i + 2);
      idx.setX(i + 1, c); idx.setX(i + 2, b);
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
      const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);
      pos.setXYZ(i + 1, cx, cy, cz); pos.setXYZ(i + 2, bx, by, bz);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createDishedHeadGeo(rOut, depth, side) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * (Math.PI / 2);
    const r = Math.cos(a) * rOut;
    if (r >= 0.02) pts.push(new THREE.Vector2(r, Math.sin(a) * depth));
  }
  pts.push(new THREE.Vector2(0.001, depth));
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateZ(side > 0 ? -Math.PI / 2 : Math.PI / 2);
  return geo;
}

function createSectorGeo(rIn, rOut, angSpan, thick) {
  const half = angSpan / 2;
  const shape = new THREE.Shape();
  for (let i = 0; i <= 4; i++) {
    const a = -half + angSpan * (i / 4);
    const sx = Math.sin(a) * rOut, sy = Math.cos(a) * rOut;
    if (i === 0) shape.moveTo(sx, sy); else shape.lineTo(sx, sy);
  }
  for (let i = 4; i >= 0; i--) {
    const a = -half + angSpan * (i / 4);
    shape.lineTo(Math.sin(a) * rIn, Math.cos(a) * rIn);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 1 });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i), sy = pos.getY(i), ez = pos.getZ(i) - thick / 2;
    pos.setXYZ(i, ez, sy, sx);
  }
  const idx = geo.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1), c = idx.getX(i + 2);
      idx.setX(i + 1, c); idx.setX(i + 2, b);
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
      const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);
      pos.setXYZ(i + 1, cx, cy, cz); pos.setXYZ(i + 2, bx, by, bz);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createHelixGeo(len, r0, r1, turns) {
  const segs = turns * 18;
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = t * turns * Math.PI * 2;
    const x = -len / 2 + t * len;
    pos.push(x, Math.cos(a) * r0, Math.sin(a) * r0);
    pos.push(x, Math.cos(a) * r1, Math.sin(a) * r1);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Shared reusable geometries across both FL-401A & FL-401B
let sharedGeos = null;
function getSharedGeos() {
  if (sharedGeos) return sharedGeos;
  const halfL = S.L_CYL / 2;
  const angStep = (Math.PI * 2) / S.SECTORS;
  const chuteShape = new THREE.Shape();
  chuteShape.moveTo(0.56, 0.11);
  chuteShape.lineTo(1.64, 0.11);
  chuteShape.lineTo(1.52, -1.06);
  chuteShape.lineTo(0.95, -1.06);
  chuteShape.closePath();
  const chuteGeo = new THREE.ExtrudeGeometry(chuteShape, { depth: 0.24, bevelEnabled: false });
  const cp = chuteGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    cp.setXYZ(i, cp.getZ(i) - 0.12, cp.getY(i), cp.getX(i));
  }
  const ci = chuteGeo.index;
  if (ci) {
    for (let i = 0; i < ci.count; i += 3) {
      const b = ci.getX(i + 1), c = ci.getX(i + 2);
      ci.setX(i + 1, c); ci.setX(i + 2, b);
    }
  }
  chuteGeo.computeVertexNormals();

  sharedGeos = {
    rearShell: createArcShell(S.R_IN, S.R_OUT, -halfL, halfL, Math.PI * 0.68, Math.PI * 2.04, 34),
    frontShell: createArcShell(S.R_IN, S.R_OUT, -halfL, halfL, Math.PI * 0.04, Math.PI * 0.68, 22),
    ringRear: createArcShell(S.R_OUT - 0.005, S.R_OUT + 0.10, -0.06, 0.06, Math.PI * 0.68, Math.PI * 2.04, 32),
    ringFront: createArcShell(S.R_OUT - 0.005, S.R_OUT + 0.10, -0.06, 0.06, Math.PI * 0.04, Math.PI * 0.68, 20),
    headL: createDishedHeadGeo(S.R_OUT, S.HEAD_DEPTH, -1),
    headR: createDishedHeadGeo(S.R_OUT, S.HEAD_DEPTH, 1),
    shaftRear: createArcShell(S.R_SHAFT_IN, S.R_SHAFT_OUT, -halfL - S.HEAD_DEPTH - 0.35, halfL - 0.15, Math.PI * 0.65, Math.PI * 2.02, 24),
    shaftFront: createArcShell(S.R_SHAFT_IN, S.R_SHAFT_OUT, -halfL - S.HEAD_DEPTH - 0.35, halfL - 0.15, Math.PI * 0.02, Math.PI * 0.65, 16),
    sectorCore: createSectorGeo(S.R_SHAFT_OUT + 0.14, S.R_DISC, angStep * 0.90, 0.046),
    cakeWedge: createSectorGeo(S.R_SHAFT_OUT + 0.16, S.R_DISC - 0.02, angStep * 0.85, 0.028),
    tieRod: new THREE.CylinderGeometry(0.011, 0.011, S.R_DISC - S.R_SHAFT_OUT + 0.03, 5),
    chute: chuteGeo,
    helix: createHelixGeo(S.L_CYL / 2 + 0.15, 0.08, S.TROUGH_R - 0.055, 9),
    dilFan: (() => { const g = new THREE.ConeGeometry(0.11, 0.24, 6, 1, true); g.scale(1.5, 1, 0.45); g.translate(0, -0.12, 0); return g; })(),
    hpFan: (() => { const g = new THREE.ConeGeometry(0.16, 0.34, 6, 1, true); g.scale(0.55, 1, 1.4); g.translate(0, -0.17, 0); return g; })(),
  };
  return sharedGeos;
}

export function createLimeWhiteHUnit(tag, posConfig, mats, cad = null) {
  const geos = getSharedGeos();
  const root = new THREE.Group();
  root.name = tag;
  // Mount saddles flush on Filter Floor Y = posConfig.y!
  const sc = posConfig.scale || 0.82;
  root.scale.setScalar(sc);
  root.position.set(posConfig.x, posConfig.y - S.Y_FLOOR * sc, posConfig.z);

  const halfL = S.L_CYL / 2;
  const xHeadL = -halfL - S.HEAD_DEPTH;
  const xHeadR = halfL + S.HEAD_DEPTH;
  const dummy = new THREE.Object3D();

  // Per-unit cake material so FL-401A & FL-401B strip/renew cake independently during alternating washdowns!
  const unitCakeMat = mats.limeCake.clone();

  // --- 1. PRESSURE VESSEL SHELL (Split Permanent Rear + Cutaway Front Upper) ---
  const rearShell = new THREE.Mesh(geos.rearShell, mats.stainless);
  rearShell.castShadow = true;
  rearShell.receiveShadow = true;
  root.add(rearShell);

  const frontCutGroup = new THREE.Group();
  const frontShell = new THREE.Mesh(geos.frontShell, mats.stainless);
  frontShell.castShadow = true;
  frontCutGroup.add(frontShell);

  // 2 Circumferential Stiffening Rings
  for (const rx of [-1.32, 1.32]) {
    const rr = new THREE.Mesh(geos.ringRear, mats.stainlessDark);
    rr.position.x = rx;
    root.add(rr);
    const rf = new THREE.Mesh(geos.ringFront, mats.stainlessDark);
    rf.position.x = rx;
    frontCutGroup.add(rf);
  }

  // 7 Hinged Clamped Circular Inspection Hatches + 3 Sight Ports on front-upper shoulder
  const hatchXs = [-3.28, -2.04, -0.82, 0.0, 0.82, 2.04, 3.28];
  const hatchAng = Math.PI * 0.23;
  const hatchCyl = new THREE.CylinderGeometry(0.41, 0.41, 0.18, 16);
  const hatchIM = new THREE.InstancedMesh(hatchCyl, mats.stainlessDark, hatchXs.length);
  hatchXs.forEach((hx, i) => {
    dummy.position.set(hx, Math.cos(hatchAng) * (S.R_OUT + 0.04), Math.sin(hatchAng) * (S.R_OUT + 0.04));
    dummy.rotation.set(hatchAng, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    hatchIM.setMatrixAt(i, dummy.matrix);
  });
  hatchIM.instanceMatrix.needsUpdate = true;
  frontCutGroup.add(hatchIM);

  const portAng = Math.PI * 0.42;
  for (const px of [-2.64, 0.0, 2.64]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.14, 14), mats.stainlessDark);
    p.position.set(px, Math.cos(portAng) * (S.R_OUT + 0.03), Math.sin(portAng) * (S.R_OUT + 0.03));
    p.rotation.x = portAng;
    frontCutGroup.add(p);
  }
  root.add(frontCutGroup);

  // Left & Right Torispherical Dished Heads
  const headL = new THREE.Mesh(geos.headL, mats.stainless);
  headL.position.x = -halfL;
  headL.castShadow = true;
  const headR = new THREE.Mesh(geos.headR, mats.stainless);
  headR.position.x = halfL;
  headR.castShadow = true;
  root.add(headL, headR);

  // Top Crown Wash Headers + ANDRITZ Nameplate Sign
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, S.L_CYL + 0.3, 12), mats.stainlessBright);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0, S.R_OUT + 0.30, 0);
  root.add(crown);

  const unitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.56),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, 'ANDRITZ LimeWhite-H™', '#135ca8', '#ffffff'), roughness: 0.35 })
  );
  unitSign.position.set(0, S.R_OUT + 0.68, 0.10);
  root.add(unitSign);

  // 2 Dark Slate-Blue Support Saddles (cleared neatly around front screw trough!)
  for (const sx of [-3.30, 3.30]) {
    const sad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.35, 2.15), mats.saddleBlue);
    sad.position.set(sx, S.Y_FLOOR + 0.68, -0.35);
    sad.castShadow = true;
    root.add(sad);
  }

  // --- 2. ROTATING & AXIALLY OSCILLATING HOLLOW SHAFT + 15 DISCS × 20 SECTORS ---
  const rotorGroup = new THREE.Group();
  const shaftRear = new THREE.Mesh(geos.shaftRear, mats.stainless);
  const shaftFront = new THREE.Mesh(geos.shaftFront, mats.stainless);
  const filtrateCore = new THREE.Mesh(
    new THREE.CylinderGeometry(S.R_SHAFT_IN - 0.03, S.R_SHAFT_IN - 0.03, S.L_CYL + 0.3, 18, 1, false, 0, Math.PI),
    mats.fluidWhiteLiquor
  );
  filtrateCore.rotation.z = Math.PI / 2;
  filtrateCore.rotation.x = Math.PI / 2;
  rotorGroup.add(shaftRear, shaftFront, filtrateCore);

  const totalSec = S.NUM_DISCS * S.SECTORS; // 300
  const angStep = (Math.PI * 2) / S.SECTORS;
  const xFirst = -((S.NUM_DISCS - 1) / 2) * S.PITCH;

  const sectorIM = new THREE.InstancedMesh(geos.sectorCore, mats.stainlessDark, totalSec);
  const cakeIM = new THREE.InstancedMesh(geos.cakeWedge, unitCakeMat, totalSec * 2);
  const rodIM = new THREE.InstancedMesh(geos.tieRod, mats.stainlessBright, totalSec);

  let idx = 0, cIdx = 0;
  for (let d = 0; d < S.NUM_DISCS; d++) {
    const dx = xFirst + d * S.PITCH;
    for (let s = 0; s < S.SECTORS; s++) {
      const a = s * angStep;
      dummy.position.set(dx, 0, 0);
      dummy.rotation.set(a, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sectorIM.setMatrixAt(idx, dummy.matrix);

      for (const side of [-1, 1]) {
        dummy.position.set(dx + side * 0.038, 0, 0);
        dummy.rotation.set(a, 0, 0);
        dummy.updateMatrix();
        cakeIM.setMatrixAt(cIdx++, dummy.matrix);
      }

      const seamA = a + angStep / 2;
      const rMid = (S.R_SHAFT_OUT + S.R_DISC) / 2;
      dummy.position.set(dx, Math.cos(seamA) * rMid, Math.sin(seamA) * rMid);
      dummy.rotation.set(seamA, 0, 0);
      dummy.updateMatrix();
      rodIM.setMatrixAt(idx, dummy.matrix);
      idx++;
    }
  }
  sectorIM.instanceMatrix.needsUpdate = true;
  cakeIM.instanceMatrix.needsUpdate = true;
  rodIM.instanceMatrix.needsUpdate = true;
  rotorGroup.add(sectorIM, cakeIM, rodIM);
  root.add(rotorGroup);

  // --- 3. 16 INTER-DISC CHUTES, FIXED SCRAPERS, DUAL SPRAY BARS & INSTANCED JETS ---
  const chuteIM = new THREE.InstancedMesh(geos.chute, mats.stainlessDark, S.NUM_DISCS + 1);
  const dilIM = new THREE.InstancedMesh(geos.dilFan, mats.sprayCyan, (S.NUM_DISCS + 1) * 4);
  const hpIM = new THREE.InstancedMesh(geos.hpFan, mats.hpSprayCyan, (S.NUM_DISCS + 1) * 8);
  let di = 0, hi = 0;
  for (let i = 0; i <= S.NUM_DISCS; i++) {
    const cx = xFirst - S.PITCH / 2 + i * S.PITCH;
    dummy.position.set(cx, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    chuteIM.setMatrixAt(i, dummy.matrix);

    for (let n = 0; n < 4; n++) {
      const nz = 0.68 + (0.82 / 3) * n;
      dummy.position.set(cx, 0.28, nz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      dilIM.setMatrixAt(di++, dummy.matrix);

      for (const sd of [-1, 1]) {
        dummy.position.set(cx, 0.48, nz);
        dummy.rotation.set(0, 0, sd * 1.15);
        dummy.updateMatrix();
        hpIM.setMatrixAt(hi++, dummy.matrix);
      }
    }
  }
  chuteIM.instanceMatrix.needsUpdate = true;
  dilIM.instanceMatrix.needsUpdate = true;
  hpIM.instanceMatrix.needsUpdate = true;
  hpIM.visible = false;
  root.add(chuteIM, dilIM, hpIM);

  // Higher Vat Level Slurry Volume (raised to shaft midline Y = 0!)
  const vatSlurry = new THREE.Mesh(
    new THREE.CylinderGeometry(S.R_IN - 0.04, S.R_IN - 0.04, S.L_CYL - 0.1, 24, 1, false, Math.PI * 0.5, Math.PI),
    mats.fluidLimeMilk
  );
  vatSlurry.rotation.z = Math.PI / 2;
  root.add(vatSlurry);

  // Lower-Front Integrated Discharge Screw Conveyor Trough + Rotating Auger
  const troughLen = S.L_CYL + 0.5;
  const troughShell = new THREE.Mesh(
    new THREE.CylinderGeometry(S.TROUGH_R, S.TROUGH_R, troughLen, 16, 1, true, Math.PI * 0.6, Math.PI * 1.5),
    mats.stainless
  );
  troughShell.rotation.z = Math.PI / 2;
  troughShell.position.set(0, S.TROUGH_Y, S.TROUGH_Z);
  root.add(troughShell);

  const augerGroup = new THREE.Group();
  augerGroup.position.set(0, S.TROUGH_Y, S.TROUGH_Z);
  const aShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, troughLen, 10), mats.stainlessBright);
  aShaft.rotation.z = Math.PI / 2;
  const fL = new THREE.Mesh(geos.helix, mats.stainless);
  fL.position.x = -troughLen / 4;
  const fR = new THREE.Mesh(geos.helix, mats.stainless);
  fR.position.x = troughLen / 4;
  fR.scale.z = -1;
  augerGroup.add(aShaft, fL, fR);
  root.add(augerGroup);

  // Bottom-center Mud Discharge Nozzle dropping through Filter Floor into TK-404 repulper!
  const mudDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.4, 14), mats.stainless);
  mudDrop.position.set(0, S.TROUGH_Y - 0.85, S.TROUGH_Z);
  root.add(mudDrop);

  // --- 4. LEFT END (-X): FILTRATE OUTLET CHAMBER + AXIAL OSCILLATION SCREW-JACK ---
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.70, 0.90, 22), mats.stainless);
  chamber.rotation.z = Math.PI / 2;
  chamber.position.x = xHeadL - 0.38;
  root.add(chamber);

  const wlDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.8, 14), mats.pipeWhiteLiquor);
  wlDrop.position.set(xHeadL - 0.45, -1.45, 0);
  root.add(wlDrop);

  // Axial Jack + Blue Drive Motor
  const thrustGroup = new THREE.Group();
  const tRod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.15, 12), mats.stainlessBright);
  tRod.rotation.z = Math.PI / 2;
  tRod.position.x = xHeadL - 1.25;
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 12), mats.couplingWhite);
  sleeve.rotation.z = Math.PI / 2;
  sleeve.position.x = xHeadL - 1.65;
  thrustGroup.add(tRod, sleeve);
  root.add(thrustGroup);

  const jackBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), mats.andritzBlue);
  jackBox.position.x = xHeadL - 1.92;
  const jackMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.38, 12), mats.andritzBlueDark);
  jackMotor.position.set(xHeadL - 1.92, 0.34, 0.18);
  jackMotor.rotation.x = 0.45;
  root.add(jackBox, jackMotor);

  // --- 5. RIGHT END (+X): MAIN HELICAL-BEVEL GEARBOX + FINNED MOTOR + SAFETY-YELLOW BELT GUARD + SCREW DRIVE ---
  const gearbox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.96, 0.80), mats.andritzBlue);
  gearbox.position.set(xHeadR + 0.85, 0.04, 0);
  gearbox.castShadow = true;
  if (!cad) {
    const mainMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.90, 16), mats.andritzBlueDark);
    mainMotor.rotation.z = Math.PI / 2;
    mainMotor.position.set(xHeadR + 0.80, 1.02, 0);
    root.add(mainMotor);
  }
  const beltGuard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.56), mats.safetyYellow);
  beltGuard.position.set(xHeadR + 1.38, 0.52, 0);
  const screwDrive = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.82, 14), mats.andritzBlue);
  screwDrive.rotation.z = Math.PI / 2;
  screwDrive.position.set(halfL + 0.72, S.TROUGH_Y, S.TROUGH_Z);
  for (const hx of [xHeadL - 0.12, xHeadR + 0.12]) {
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 12, Math.PI), mats.safetyYellow);
    lug.position.set(hx, S.R_OUT + 0.06, 0);
    root.add(lug);
  }
  root.add(gearbox, beltGuard, screwDrive);

  // --- 6. REAR LIGHT-BLUE LIME MILK FEED MANIFOLD, BRAIDED FLEX HOSES & 7 HINGED INSPECTION MANWAYS (ANDRITZ LimeWhite-H™) ---
  const feedManifold = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, S.L_CYL - 0.2, 14), mats.feedSkyBlue);
  feedManifold.rotation.z = Math.PI / 2;
  feedManifold.position.set(0, -1.25, -S.R_OUT - 0.34);
  root.add(feedManifold);
  for (const bz of [-0.26, 0.26]) {
    const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, S.L_CYL + 0.2, 10), mats.stainless);
    bh.rotation.z = Math.PI / 2;
    bh.position.set(0, -S.R_OUT - 0.26, bz);
    root.add(bh);
  }

  // Row of 7 signature ANDRITZ LimeWhite-H circular bolted hinged inspection manways along upper-rear sloped shell + 7 curved braided flex hoses!
  const manwayCount = 7;
  const manwayPitch = (S.L_CYL - 1.2) / (manwayCount - 1);
  const mwAng = -Math.PI * 0.28; // upper-rear sloped face (always visible in Hero & Cutaway!)
  for (let m = 0; m < manwayCount; m++) {
    const mx = -((manwayCount - 1) / 2) * manwayPitch + m * manwayPitch;
    const mwGrp = new THREE.Group();
    mwGrp.position.set(mx, Math.cos(mwAng) * S.R_OUT, Math.sin(mwAng) * S.R_OUT);
    mwGrp.rotation.x = mwAng;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.10, 16), mats.stainlessDark);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.045, 16), mats.stainlessBright);
    flange.position.y = 0.05;
    const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.05, 16), mats.stainless);
    cover.position.y = 0.08;
    // Heavy twin-pin side hinge bar & U-grab handle
    const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), mats.stainlessDark);
    hingePin.rotation.x = Math.PI / 2;
    hingePin.position.set(0.40, 0.08, 0);
    const grabBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.22), mats.stainlessBright);
    grabBar.position.set(-0.22, 0.12, 0);
    mwGrp.add(collar, flange, cover, hingePin, grabBar);
    root.add(mwGrp);

    // Curved braided stainless flexible filtrate/wash hose arching into lower manifold
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(mx, -0.58, -S.R_OUT - 0.02),
      new THREE.Vector3(mx, -0.68, -S.R_OUT - 0.34),
      new THREE.Vector3(mx, -1.25, -S.R_OUT - 0.34),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 10, 0.042, 8, false), mats.stainlessBright));
    const portFl = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 10), mats.stainlessDark);
    portFl.rotation.x = Math.PI / 2;
    portFl.position.set(mx, -0.58, -S.R_OUT - 0.06);
    root.add(portFl);
  }

  // Physical Riveted 3D ANDRITZ Stainless Nameplate on Front Saddle Pedestal
  addEquipmentNameplate(root, {
    tag,
    model: 'ANDRITZ LimeWhite-H™ Disc Filter',
    spec: '15 Discs · 3.8 bar · Hollow Shaft CPR',
    pos: [-2.4, S.Y_FLOOR + 0.72, 1.48],
    rotY: 0,
    width: 1.30,
    height: 0.56,
  }, mats);

  // --- 7. REV 6 1-5 CM LIMEWHITE-H™ PRECISION DETAILS ---
  if (cad) {
    const wy0 = posConfig.y - S.Y_FLOOR * sc;
    const toW = (lx, ly, lz) => [posConfig.x + lx * sc, wy0 + ly * sc, posConfig.z + lz * sc];

    // 30x 3 cm Brass HP Crown Washdown Flat-Fan Spray Nozzles along both top oscillating headers!
    for (let d = 0; d < S.NUM_DISCS; d++) {
      const dx = -((S.NUM_DISCS - 1) / 2) * S.PITCH + d * S.PITCH;
      for (const hz of [-0.46, 0.46]) {
        cad.addPRS('sprayNozzle', mats.brass, toW(dx, S.R_IN - 0.16, hz), [0, 0, 0], [1.15, 1.15, 1.15], 0);
      }
    }
    // 16x M24 Hex Bolts clamping BOTH dished pressure-vessel heads!
    for (const hx of [-halfL, halfL]) {
      for (let b = 0; b < 16; b++) {
        const a = (b / 16) * Math.PI * 2;
        cad.addPRS('hexBolt', mats.stainlessBright, toW(hx, Math.cos(a) * (S.R_OUT + 0.06), Math.sin(a) * (S.R_OUT + 0.06)), [0, 0, Math.PI / 2], [0.020, 0.036, 0.020], 0);
      }
    }
    // Dome Pressure Relief Safety Valve (PSV-401) + Ø 100 mm Dome Pressure Gauge (PI)!
    cad.addPRS('controlValve', mats.safetyYellow, toW(-1.8, S.R_OUT + 0.18, 0), [0, 0, 0], [0.55, 0.55, 0.55], 1);
    cad.addPRS('pressureGauge', mats.stainlessBright, toW(1.8, S.R_OUT + 0.08, 0.35), [0, 0, 0], [0.95, 0.95, 0.95], 0);
    // Hydraulic Power Unit (HPU-401) + Twin Proximity Limit Switches on ±6 mm Axial CPR Actuator!
    cad.addPRS('unitBox', mats.andritzBlueDark, toW(xHeadL - 2.35, S.Y_FLOOR + 0.42, 0.95), [0, 0, 0], [0.62, 0.72, 0.48], 1);
    cad.addTube(toW(xHeadL - 2.35, S.Y_FLOOR + 0.78, 0.95), toW(xHeadL - 1.92, 0.0, 0.18), 0.016, mats.darkRubber, 0);
    cad.addPRS('finnedMotor', mats.andritzBlueDark, toW(xHeadR + 0.80, 1.02, 0), [0, 0, 0], [1.05 * sc, 1.05 * sc, 1.05 * sc], 1);
  }

  // Default to Half Cutaway open on FL-401A so user immediately sees discs & sprays!
  let cakeHealth = 1.0;

  return {
    tag,
    group: root,
    setCutaway(open) {
      frontCutGroup.visible = !open;
      shaftFront.visible = !open;
    },
    update(dt, time, mode, rpm = 2.2) {
      const isWash = mode === 'washdown';
      const omega = (rpm * Math.PI * 2) / 60;
      rotorGroup.rotation.x += omega * (isWash ? -1.25 : 1.0) * dt;
      augerGroup.rotation.x += omega * 4.5 * dt;

      const axial = isWash ? 0 : Math.sin(time * 2.6) * 0.04;
      rotorGroup.position.x = axial;
      thrustGroup.position.x = axial;

      dilIM.visible = !isWash;
      hpIM.visible = isWash;

      const targetCake = isWash ? 0.15 : 1.0;
      cakeHealth += (targetCake - cakeHealth) * Math.min(1, dt * (isWash ? 0.7 : 1.1));
      unitCakeMat.opacity = 0.12 + cakeHealth * 0.85;
      cakeIM.visible = cakeHealth > 0.08;
    },
  };
}
