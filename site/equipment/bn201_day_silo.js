import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';

export function buildBN201DaySilo(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'BN-201';

  const siloGroup = new THREE.Group();
  siloGroup.position.set(POS.BN201.x, POS.BN201.y, POS.BN201.z);

  const sR = POS.BN201.r, cylH = 4.2, coneH = 2.6;
  const cutArc = Math.PI * 0.65, cutFace = Math.PI, cutStart = cutFace - cutArc / 2;
  const yCylBot = coneH / 2 + 0.2;
  const yCylTop = yCylBot + cylH;

  // 60-deg mass-flow bottom cone + external aeration ring header & fluidizing pads!
  const cone = new THREE.Mesh(new THREE.ConeGeometry(sR, coneH, 28, 1, true), mats.stainless);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.2;
  cone.castShadow = true;
  const coneCollar = new THREE.Mesh(new THREE.TorusGeometry(sR + 0.04, 0.055, 8, 28), mats.stainlessDark);
  coneCollar.rotation.x = Math.PI / 2;
  coneCollar.position.y = yCylBot;
  const aerRing = new THREE.Mesh(new THREE.TorusGeometry(sR * 0.62, 0.035, 6, 20), mats.pipeAir);
  aerRing.rotation.x = Math.PI / 2;
  aerRing.position.y = -0.25;
  siloGroup.add(cone, coneCollar, aerRing);
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.08), mats.andritzBlue);
    pad.position.set(Math.cos(a) * (sR * 0.56), -0.25, Math.sin(a) * (sR * 0.56));
    pad.rotation.y = -a + Math.PI / 2;
    siloGroup.add(pad);
  }

  // Split cylindrical insulated silo wall + stiffening ring
  const siloPerm = new THREE.Mesh(
    new THREE.CylinderGeometry(sR, sR, cylH, 28, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.aluminumClad
  );
  siloPerm.position.y = yCylBot + cylH / 2;
  siloPerm.castShadow = true;
  const siloCut = new THREE.Mesh(
    new THREE.CylinderGeometry(sR, sR, cylH, 16, 1, true, cutStart, cutArc),
    mats.aluminumClad
  );
  siloCut.position.y = yCylBot + cylH / 2;
  const stiffBand = new THREE.Mesh(
    new THREE.CylinderGeometry(sR + 0.05, sR + 0.05, 0.11, 28, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.stainlessDark
  );
  stiffBand.position.y = yCylBot + cylH * 0.5;
  siloGroup.add(siloPerm, siloCut, stiffBand);

  // Quicklime (CaO) granular heap with angle-of-repose cone
  const limeFill = new THREE.Mesh(new THREE.CylinderGeometry(sR - 0.14, sR - 0.14, cylH * 0.68, 22), mats.quicklimeCaO);
  limeFill.position.y = yCylBot + cylH * 0.34;
  const limeCone = new THREE.Mesh(new THREE.ConeGeometry(sR - 0.16, 0.72, 20), mats.quicklimeCaO);
  limeCone.position.y = yCylBot + cylH * 0.68 + 0.36;
  siloGroup.add(limeFill, limeCone);

  // Conical roof + full safety-yellow perimeter handrail with stanchions + PRV hatch + LT-201 radar!
  const siloRoof = new THREE.Mesh(new THREE.ConeGeometry(sR + 0.10, 0.75, 28), mats.stainless);
  siloRoof.position.y = yCylTop + 0.375;
  const topRail = new THREE.Mesh(new THREE.TorusGeometry(sR - 0.06, 0.030, 6, 28), mats.safetyYellow);
  topRail.rotation.x = Math.PI / 2;
  topRail.position.y = yCylTop + 1.05;
  const midRail = new THREE.Mesh(new THREE.TorusGeometry(sR - 0.06, 0.022, 6, 28), mats.safetyYellow);
  midRail.rotation.x = Math.PI / 2;
  midRail.position.y = yCylTop + 0.55;
  siloGroup.add(siloRoof, topRail, midRail);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 6), mats.safetyYellow);
    post.position.set(Math.cos(a) * (sR - 0.06), yCylTop + 0.52, Math.sin(a) * (sR - 0.06));
    siloGroup.add(post);
  }
  const prvHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.24, 14), mats.safetyYellow);
  prvHatch.position.set(-0.95, yCylTop + 0.48, -0.55);
  const ltPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 10), mats.stainlessDark);
  ltPipe.position.set(-0.75, yCylTop + 0.65, 0.75);
  const ltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12), mats.andritzBlue);
  ltHead.position.set(-0.75, yCylTop + 1.02, 0.75);
  siloGroup.add(prvHatch, ltPipe, ltHead);

  // Detailed DC-201 Pulse-Jet Baghouse Dust Collector (housing, access door, compressed air header, weather-capped stack!)
  const baghouse = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.95, 18), mats.andritzBlue);
  baghouse.position.set(0.65, yCylTop + 1.45, 0);
  baghouse.castShadow = true;
  const bhPlenum = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.80, 0.32, 18), mats.andritzBlueDark);
  bhPlenum.position.set(0.65, yCylTop + 2.48, 0);
  const bhDoor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.08), mats.stainlessDark);
  bhDoor.position.set(0.65, yCylTop + 1.45, -0.76);
  const airHeader = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.15, 12), mats.pipeAir);
  airHeader.rotation.z = Math.PI / 2;
  airHeader.position.set(0.65, yCylTop + 2.25, -0.82);
  const bhStack = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.15, 12), mats.stainless);
  bhStack.position.set(0.65, yCylTop + 3.15, 0);
  const bhCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 12), mats.stainlessDark);
  bhCap.position.set(0.65, yCylTop + 3.88, 0);
  siloGroup.add(baghouse, bhPlenum, bhDoor, airHeader, bhStack, bhCap);

  const siloSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.72),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('BN-201', 'DAY SILO · 117 m³ CaO', '#334155', '#f8fafc') })
  );
  siloSign.position.set(0, 0.35, -sR - 0.06);
  siloSign.rotation.y = Math.PI;
  siloCut.add(siloSign);

  root.add(siloGroup);

  // SC-201 / WT-201 Gravimetric Weigh-Screw Feeder (flanged rotary airlock + expansion boot + load-cell weigh-frame + inspection hatches!)
  const pConeOut = new THREE.Vector3(POS.BN201.x, POS.BN201.y - 1.15, POS.BN201.z);
  const pSlakerIn = new THREE.Vector3(POS.SL201.x, POS.SL201.y + 3.70, POS.SL201.z + 0.72);
  const feederDir = pSlakerIn.clone().sub(pConeOut);
  const feederLen = feederDir.length();
  const feederMid = pConeOut.clone().add(pSlakerIn).multiplyScalar(0.5);
  const feederQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), feederDir.clone().normalize());

  const screwFeeder = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, feederLen, 16), mats.stainless);
  screwFeeder.position.copy(feederMid);
  screwFeeder.quaternion.copy(feederQuat);
  screwFeeder.castShadow = true;
  root.add(screwFeeder);

  // Bolted flange collars & inspection hatches along SC-201 screw casing
  for (const frac of [0.22, 0.50, 0.78]) {
    const fp = pConeOut.clone().lerp(pSlakerIn, frac);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.08, 16), mats.stainlessDark);
    fl.position.copy(fp);
    fl.quaternion.copy(feederQuat);
    root.add(fl);
  }

  // Rotary Airlock Valve + Flex Boot + Discharge Drop Chute
  const airlock = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.68, 16), mats.andritzBlue);
  airlock.rotation.z = Math.PI / 2;
  airlock.position.copy(pConeOut);
  const airlockFlTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.76), mats.stainlessDark);
  airlockFlTop.position.set(pConeOut.x, pConeOut.y + 0.36, pConeOut.z);
  const flexBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.32, 12), mats.darkRubber);
  flexBoot.position.set(pConeOut.x, pConeOut.y - 0.38, pConeOut.z);
  const slakerFeedDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.62, 12), mats.stainlessDark);
  slakerFeedDrop.position.set(pSlakerIn.x, pSlakerIn.y - 0.18, pSlakerIn.z);
  const dropFl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 14), mats.stainlessBright);
  dropFl.position.set(pSlakerIn.x, pSlakerIn.y - 0.45, pSlakerIn.z);
  root.add(airlock, airlockFlTop, flexBoot, slakerFeedDrop, dropFl);

  // WT-201 Structural Load-Cell Weigh-Frame cradling SC-201 with 4 brass load-cell pucks
  const wfGrp = new THREE.Group();
  wfGrp.position.set(feederMid.x, feederMid.y - 0.30, feederMid.z);
  const wfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 1.35), mats.safetyYellow);
  wfGrp.add(wfFrame);
  for (const lx of [-0.42, 0.42]) {
    for (const lz of [-0.52, 0.52]) {
      const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 10), mats.brass);
      cell.position.set(lx, 0.11, lz);
      wfGrp.add(cell);
    }
  }
  root.add(wfGrp);

  if (cad) {
    for (let v = 0; v < 4; v++) {
      const a = (v / 4) * Math.PI * 2;
      cad.addPRS('pressureGauge', mats.brass, [POS.BN201.x + 0.65 + Math.cos(a) * 0.82, POS.BN201.y + yCylTop + 2.35, POS.BN201.z + Math.sin(a) * 0.82], [0, a, 0], [0.75, 0.75, 0.75], 0);
    }
    // Finned TEFC drive motors on rotary airlock & SC-201 screw feeder
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [pConeOut.x + 0.78, pConeOut.y, pConeOut.z], [0, 0, 0], [0.68, 0.68, 0.68], 1);
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [pConeOut.x, pConeOut.y - 0.55, pConeOut.z + 0.82], [0, Math.PI / 2, 0], [0.72, 0.72, 0.72], 1);
  }

  return {
    root,
    setCutaway(open) { siloCut.visible = !open; },
    update() {},
  };
}
