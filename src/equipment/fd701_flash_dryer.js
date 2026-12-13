import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

export function buildFD701FlashDryer(mats, cad = null) {
  const fdGroup = new THREE.Group();
  fdGroup.name = 'FD-701';
  fdGroup.position.set(POS.FD701.x, 0, POS.FD701.z);

  // MF-701 Cutaway Cake Fluffer / Cage Mill
  const flufferGroup = new THREE.Group();
  flufferGroup.position.set(-1.4, ELEV.LIMEDRY_DECK + 0.65, -0.5);
  const mfShellPerm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 1.5), mats.andritzBlueDark);
  const mfCutPanel = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.32, 0.14), mats.andritzBlue);
  mfCutPanel.position.set(0, 0, -0.76);
  const mfRotor = new THREE.Group();
  const mfHub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 12), mats.stainlessBright);
  mfHub.rotation.x = Math.PI / 2;
  mfRotor.add(mfHub);
  for (let p = 0; p < 6; p++) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.95), mats.safetyYellow);
    pin.rotation.z = (p / 6) * Math.PI * 2;
    mfRotor.add(pin);
  }
  flufferGroup.add(mfShellPerm, mfCutPanel, mfRotor);
  fdGroup.add(flufferGroup);

  const riser = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 13.5, 22), mats.flueDuct);
  riser.position.set(-1.2, 11.4, 0.0);
  riser.castShadow = true;
  fdGroup.add(riser);

  const flashCutPanels = [mfCutPanel];
  const cycSpecs = [
    { tag: 'CY-701A', x: 1.5, z: -1.65, r: 1.85, hCyl: 3.6, hCone: 4.4 },
    { tag: 'CY-701B', x: 0.4, z: 1.85, r: 1.65, hCyl: 3.4, hCone: 4.2 },
  ];
  for (const cs of cycSpecs) {
    const cG = new THREE.Group();
    cG.position.set(cs.x, ELEV.FLASH_CYCLONE + 1.6, cs.z);
    const cutArc = Math.PI * 0.60;
    const permB = new THREE.Mesh(new THREE.CylinderGeometry(cs.r, cs.r, cs.hCyl, 24, 1, true, cutArc / 2, Math.PI * 2 - cutArc), mats.flueDuct);
    permB.castShadow = true;
    const cutB = new THREE.Mesh(new THREE.CylinderGeometry(cs.r, cs.r, cs.hCyl, 12, 1, true, -cutArc / 2, cutArc), mats.flueDuct);
    flashCutPanels.push(cutB);

    const vf = new THREE.Mesh(new THREE.CylinderGeometry(cs.r * 0.42, cs.r * 0.42, cs.hCyl * 0.85, 16), mats.stainlessBright);
    vf.position.y = 0.55;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(cs.r, cs.hCone, 24), mats.flueDuct);
    cone.rotation.x = Math.PI;
    cone.position.y = -(cs.hCyl / 2 + cs.hCone / 2);
    const airlock = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.82), mats.andritzBlue);
    airlock.position.y = -(cs.hCyl / 2 + cs.hCone + 0.35);
    const topOutlet = new THREE.Mesh(new THREE.CylinderGeometry(cs.r * 0.42, cs.r * 0.42, 2.2, 16), mats.flueDuct);
    topOutlet.position.y = cs.hCyl / 2 + 1.1;

    cG.add(permB, cutB, vf, cone, airlock, topOutlet);
    fdGroup.add(cG);
  }

  // Gas ducts & dry CaCO3 chutes
  addLinkCylinder(fdGroup, [-3.2, ELEV.KILN_AXIS_FEED + 0.5, 0], [-1.2, ELEV.KILN_AXIS_FEED + 0.5, 0], 1.12, 1.12, mats.flueDuct);
  addLinkCylinder(fdGroup, [-1.2, 17.6, 0], [1.5, 17.6, -1.65], 0.92, 0.92, mats.flueDuct);
  addLinkCylinder(fdGroup, [0.4, ELEV.FLASH_CYCLONE + 5.2, 1.85], [-1.2, 17.6, 0], 0.72, 0.72, mats.flueDuct);
  addLinkCylinder(fdGroup, [1.5, 10.2, -1.65], [0.4, 15.8, 1.85], 0.30, 0.34, mats.stainlessDark);
  addLinkCylinder(fdGroup, [0.4, 10.55, 1.85], [-3.2, ELEV.KILN_AXIS_FEED + 1.4, 0.0], 0.32, 0.38, mats.stainlessDark);

  const espInX = POS.ESP701.x - 4.6 - POS.FD701.x;
  addLinkCylinder(fdGroup, [1.5, ELEV.FLASH_CYCLONE + 5.3, -1.65], [2.75, ELEV.FLASH_CYCLONE + 5.3, 0], 0.85, 0.85, mats.flueDuct);
  addLinkCylinder(fdGroup, [2.75, ELEV.FLASH_CYCLONE + 5.3, 0], [2.75, 7.6, 0], 0.92, 0.92, mats.flueDuct);
  addLinkCylinder(fdGroup, [2.75, 7.6, 0], [espInX + 0.3, 7.6, 0], 0.98, 0.98, mats.flueDuct);
  const espElbow = new THREE.Mesh(new THREE.SphereGeometry(0.98, 10, 10), mats.flueDuct);
  espElbow.position.set(2.75, 7.6, 0);
  fdGroup.add(espElbow);

  const fdSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.95),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('FD-701 · LIMEFLASH-H™', 'CY-701A DRY + CY-701B PREHEAT', '#c2410c', '#fff7ed'), side: THREE.DoubleSide })
  );
  fdSign.position.set(0.6, ELEV.FLASH_CYCLONE + 6.4, -2.6);
  fdSign.rotation.y = Math.PI;
  fdGroup.add(fdSign);

  if (cad) {
    for (let ring = 0; ring < 5; ring++) {
      cad.addPRS('unitTorus', mats.stainlessBright, [POS.FD701.x - 2.3 + ring * 0.11, ELEV.KILN_AXIS_FEED + 0.5, POS.FD701.z], [0, Math.PI / 2, 0], [1.18, 1.18, 1.18], 1);
      cad.addPRS('unitTorus', mats.stainlessBright, [POS.FD701.x + 2.75, 12.2 + ring * 0.12, POS.FD701.z], [Math.PI / 2, 0, 0], [0.98, 0.98, 0.98], 1);
    }
    for (const [ax, ay, az] of [[POS.FD701.x + 1.5, 10.25, POS.FD701.z - 1.65], [POS.FD701.x + 0.4, 10.55, POS.FD701.z + 1.85]]) {
      cad.addTube([ax + 0.42, ay, az], [ax + 0.92, ay + 0.28, az], 0.025, mats.safetyYellow, 0);
      cad.addPRS('unitCyl', mats.pumpRed, [ax + 0.94, ay + 0.28, az], [Math.PI / 2, 0, 0], [0.11, 0.14, 0.11], 0);
    }
  }

  return {
    root: fdGroup,
    setCutaway(open) { flashCutPanels.forEach(c => { c.visible = !open; }); },
    update(dt) { mfRotor.rotation.z += dt * 8.5; },
  };
}
