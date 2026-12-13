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

  const cone = new THREE.Mesh(new THREE.ConeGeometry(sR, coneH, 28, 1, true), mats.stainless);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.2;
  cone.castShadow = true;

  const siloPerm = new THREE.Mesh(
    new THREE.CylinderGeometry(sR, sR, cylH, 28, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.aluminumClad
  );
  siloPerm.position.y = coneH / 2 + cylH / 2 + 0.2;
  siloPerm.castShadow = true;

  const siloCut = new THREE.Mesh(
    new THREE.CylinderGeometry(sR, sR, cylH, 16, 1, true, cutStart, cutArc),
    mats.aluminumClad
  );
  siloCut.position.y = coneH / 2 + cylH / 2 + 0.2;

  const limeFill = new THREE.Mesh(new THREE.CylinderGeometry(sR - 0.14, sR - 0.14, cylH * 0.72, 22), mats.quicklimeCaO);
  limeFill.position.y = coneH / 2 + cylH * 0.36 + 0.2;

  const siloRoof = new THREE.Mesh(new THREE.ConeGeometry(sR + 0.08, 0.7, 28), mats.stainless);
  siloRoof.position.y = coneH / 2 + cylH + 0.55;

  const baghouse = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.9, 18), mats.andritzBlue);
  baghouse.position.set(0.65, coneH / 2 + cylH + 1.65, 0);
  baghouse.castShadow = true;

  const bhStack = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.1, 12), mats.stainless);
  bhStack.position.set(0.65, coneH / 2 + cylH + 3.05, 0);

  const siloSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.72),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('BN-201', 'DAY SILO · 117 m³ CaO', '#334155', '#f8fafc') })
  );
  siloSign.position.set(0, 0.35, -sR - 0.06);
  siloSign.rotation.y = Math.PI;
  siloCut.add(siloSign);

  siloGroup.add(cone, siloPerm, siloCut, limeFill, siloRoof, baghouse, bhStack);
  root.add(siloGroup);

  // SC-201 / WT-201 Gravimetric Weigh-Screw Feeder (BN-201 cone -> SL-201 top hood)
  const pConeOut = new THREE.Vector3(POS.BN201.x, POS.BN201.y - 1.15, POS.BN201.z);
  const pSlakerIn = new THREE.Vector3(POS.SL201.x, POS.SL201.y + 3.70, POS.SL201.z + 0.72);
  const feederDir = pSlakerIn.clone().sub(pConeOut);
  const feederMid = pConeOut.clone().add(pSlakerIn).multiplyScalar(0.5);

  const screwFeeder = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, feederDir.length(), 14), mats.stainless);
  screwFeeder.position.copy(feederMid);
  screwFeeder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), feederDir.clone().normalize());
  screwFeeder.castShadow = true;

  const airlock = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.76), mats.andritzBlue);
  airlock.position.copy(pConeOut);

  const slakerFeedDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.55, 12), mats.stainlessDark);
  slakerFeedDrop.position.set(pSlakerIn.x, pSlakerIn.y - 0.15, pSlakerIn.z);

  root.add(screwFeeder, airlock, slakerFeedDrop);

  if (cad) {
    for (let v = 0; v < 4; v++) {
      const a = (v / 4) * Math.PI * 2;
      cad.addPRS('pressureGauge', mats.brass, [POS.BN201.x + 0.65 + Math.cos(a) * 0.82, POS.BN201.y + 7.2, POS.BN201.z + Math.sin(a) * 0.82], [0, a, 0], [0.75, 0.75, 0.75], 0);
    }
    cad.addPRS('unitBox', mats.safetyYellow, [feederMid.x, feederMid.y - 0.32, feederMid.z], [0, 0, 0], [0.95, 0.14, 0.72], 1);
  }

  return {
    root,
    setCutaway(open) { siloCut.visible = !open; },
    update() {},
  };
}
