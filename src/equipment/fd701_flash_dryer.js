import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

export function buildFD701FlashDryer(mats, cad = null) {
  const fdGroup = new THREE.Group();
  fdGroup.name = 'FD-701';
  fdGroup.position.set(POS.FD701.x, 0, POS.FD701.z);

  // MF-701 Cutaway Cake Fluffer / Cage Mill with Top Feed Hopper Transition + Belt Guard + Finned Drive Motor!
  const flufferGroup = new THREE.Group();
  flufferGroup.position.set(-1.4, ELEV.LIMEDRY_DECK + 0.65, -0.5);
  const mfShellPerm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 1.5), mats.andritzBlueDark);
  const mfHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 0.58, 4), mats.stainlessDark);
  mfHopper.rotation.y = Math.PI / 4;
  mfHopper.position.y = 1.02;
  const mfGuard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.48), mats.safetyYellow);
  mfGuard.position.set(-0.98, 0.05, 0.25);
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
  flufferGroup.add(mfShellPerm, mfHopper, mfGuard, mfCutPanel, mfRotor);
  fdGroup.add(flufferGroup);

  // Refractory-Lined Vertical Flash Drying Riser Duct + Circumferential Stiffening Flanges!
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 13.5, 24), mats.flueDuct);
  riser.position.set(-1.2, 11.4, 0.0);
  riser.castShadow = true;
  fdGroup.add(riser);
  for (const ry of [7.5, 11.2, 14.8, 17.5]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.065, 8, 24), mats.stainlessDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-1.2, ry, 0);
    fdGroup.add(ring);
  }

  const flashCutPanels = [mfCutPanel];
  const cycSpecs = [
    { tag: 'CY-701A', x: 1.5, z: -1.65, r: 1.85, hCyl: 3.6, hCone: 4.4 },
    { tag: 'CY-701B', x: 0.4, z: 1.85, r: 1.65, hCyl: 3.4, hCone: 4.2 },
  ];
  for (const cs of cycSpecs) {
    const cG = new THREE.Group();
    cG.position.set(cs.x, ELEV.FLASH_CYCLONE + 1.6, cs.z);
    const cutArc = Math.PI * 0.60;
    const permB = new THREE.Mesh(new THREE.CylinderGeometry(cs.r, cs.r, cs.hCyl, 26, 1, true, cutArc / 2, Math.PI * 2 - cutArc), mats.flueDuct);
    permB.castShadow = true;
    const cutB = new THREE.Mesh(new THREE.CylinderGeometry(cs.r, cs.r, cs.hCyl, 12, 1, true, -cutArc / 2, cutArc), mats.flueDuct);
    flashCutPanels.push(cutB);

    // Circumferential cyclone stiffening bands + flanged top cover + rectangular tangential scroll inlet box!
    const topCover = new THREE.Mesh(new THREE.CylinderGeometry(cs.r + 0.14, cs.r + 0.14, 0.16, 26), mats.stainlessDark);
    topCover.position.y = cs.hCyl / 2 + 0.06;
    const midBand = new THREE.Mesh(new THREE.CylinderGeometry(cs.r + 0.06, cs.r + 0.06, 0.12, 26, 1, true, cutArc / 2, Math.PI * 2 - cutArc), mats.stainlessDark);
    midBand.position.y = 0;
    const scrollBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 0.92), mats.flueDuct);
    scrollBox.position.set(-cs.r * 0.72, cs.hCyl * 0.22, 0.35);

    const vf = new THREE.Mesh(new THREE.CylinderGeometry(cs.r * 0.42, cs.r * 0.42, cs.hCyl * 0.85, 16), mats.stainlessBright);
    vf.position.y = 0.55;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(cs.r, cs.hCone, 26), mats.flueDuct);
    cone.rotation.x = Math.PI;
    cone.position.y = -(cs.hCyl / 2 + cs.hCone / 2);
    const coneFlange = new THREE.Mesh(new THREE.TorusGeometry(cs.r + 0.05, 0.055, 8, 26), mats.stainlessDark);
    coneFlange.rotation.x = Math.PI / 2;
    coneFlange.position.y = -cs.hCyl / 2;

    // Flanged Double-Flap Rotary Airlock (AL-701A/B) with upper/lower chambers
    const airlock = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.88, 0.86), mats.andritzBlue);
    airlock.position.y = -(cs.hCyl / 2 + cs.hCone + 0.40);
    const alFlTop = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.02), mats.stainlessDark);
    alFlTop.position.y = -(cs.hCyl / 2 + cs.hCone);
    const alFlBot = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.02), mats.stainlessDark);
    alFlBot.position.y = -(cs.hCyl / 2 + cs.hCone + 0.82);

    const topOutlet = new THREE.Mesh(new THREE.CylinderGeometry(cs.r * 0.42, cs.r * 0.42, 2.2, 16), mats.flueDuct);
    topOutlet.position.y = cs.hCyl / 2 + 1.1;

    cG.add(permB, cutB, topCover, midBand, scrollBox, vf, cone, coneFlange, airlock, alFlTop, alFlBot, topOutlet);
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
  const espElbow = new THREE.Mesh(new THREE.SphereGeometry(0.98, 12, 12), mats.flueDuct);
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
    cad.addPRS('finnedMotor', mats.andritzBlue, [POS.FD701.x - 2.65, ELEV.LIMEDRY_DECK + 0.65, POS.FD701.z - 0.15], [0, 0, 0], [0.88, 0.88, 0.88], 1);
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
