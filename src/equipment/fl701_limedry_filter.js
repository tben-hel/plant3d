import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

export function buildFL701LimeDryFilter(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'FL-701';
  const dummy = new THREE.Object3D();

  const flGroup = new THREE.Group();
  flGroup.position.set(POS.FL701.x, POS.FL701.y, POS.FL701.z);

  const vatLen = 5.0, vatW = 2.8, vatH = 1.40;
  const vatBody = new THREE.Mesh(new THREE.BoxGeometry(vatLen, vatH, vatW), mats.stainless);
  vatBody.position.y = vatH / 2 + 0.15;
  vatBody.castShadow = true;
  const vatMud = new THREE.Mesh(new THREE.BoxGeometry(vatLen - 0.16, 0.25, vatW - 0.16), mats.fluidLimeMud);
  vatMud.position.y = vatH + 0.04;
  flGroup.add(vatBody, vatMud);

  const hoodGroup = new THREE.Group();
  const hoodTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.44, 1.44, vatLen + 0.08, 22, 1, false, -Math.PI * 0.5, Math.PI),
    mats.stainlessBright
  );
  hoodTop.rotation.z = Math.PI / 2;
  hoodTop.position.y = vatH + 0.15;
  const flSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.60),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('FL-701', 'ANDRITZ LimeDry-H™ · 83.5% DS', '#135ca8', '#ffffff'), roughness: 0.35 })
  );
  flSign.position.set(0, vatH + 1.62, -0.05);
  flSign.rotation.y = Math.PI;
  hoodGroup.add(hoodTop, flSign);
  flGroup.add(hoodGroup);

  const rotor = new THREE.Group();
  rotor.position.y = vatH + 0.15;
  const hollowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, vatLen + 0.85, 18), mats.stainlessDark);
  hollowShaft.rotation.z = Math.PI / 2;
  rotor.add(hollowShaft);

  const nDiscs = 8;
  const pitch = (vatLen - 0.65) / (nDiscs - 1);
  const discGeo = new THREE.CylinderGeometry(1.25, 1.25, 0.09, 18);
  discGeo.rotateZ(Math.PI / 2);
  const cakeIM = new THREE.InstancedMesh(discGeo, mats.limeCake, nDiscs);
  const ribIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 2.48, 0.032), mats.stainlessBright, nDiscs * 4);
  let rIdx = 0;
  for (let d = 0; d < nDiscs; d++) {
    const dx = -((nDiscs - 1) / 2) * pitch + d * pitch;
    dummy.position.set(dx, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cakeIM.setMatrixAt(d, dummy.matrix);
    for (let k = 0; k < 4; k++) {
      dummy.rotation.set((k / 4) * Math.PI, 0, 0);
      dummy.updateMatrix();
      ribIM.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  cakeIM.instanceMatrix.needsUpdate = true;
  ribIM.instanceMatrix.needsUpdate = true;
  rotor.add(cakeIM, ribIM);
  flGroup.add(rotor);

  for (const sz of [-1.22, 1.22]) {
    const scraperBar = new THREE.Mesh(new THREE.BoxGeometry(vatLen - 0.3, 0.12, 0.24), mats.safetyYellow);
    scraperBar.position.set(0, vatH + 0.32, sz);
    flGroup.add(scraperBar);
  }

  const jack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.44), mats.andritzBlue);
  jack.position.set(-vatLen / 2 - 0.68, vatH + 0.15, 0);
  const valveHead = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.38, 16), mats.stainlessDark);
  valveHead.rotation.z = Math.PI / 2;
  valveHead.position.set(-vatLen / 2 - 0.22, vatH + 0.15, 0);
  const gear = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.74, 0.68), mats.andritzBlue);
  gear.position.set(vatLen / 2 + 0.58, vatH + 0.15, 0);
  const driveM = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 14), mats.andritzBlueDark);
  driveM.rotation.z = Math.PI / 2;
  driveM.position.set(vatLen / 2 + 0.58, vatH + 0.88, 0);
  const shower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, vatLen, 10), mats.pipeWashWater);
  shower.rotation.z = Math.PI / 2;
  shower.position.set(0, vatH + 1.40, 0.68);
  flGroup.add(jack, valveHead, gear, driveM, shower);
  root.add(flGroup);

  // SC-701 Cake Discharge Screw -> MF-701
  addLinkCylinder(root, [POS.FL701.x + 1.4, ELEV.LIMEDRY_DECK + 0.55, POS.FL701.z + 1.35], [POS.FD701.x - 1.4, ELEV.LIMEDRY_DECK + 1.38, POS.FD701.z - 0.5], 0.26, 0.26, mats.stainlessDark);

  // VP-701A/B Twin Liquid-Ring Vacuum Pumps + V-701 Separator
  const vpGroup = new THREE.Group();
  vpGroup.position.set(POS.VP701.x, 0, POS.VP701.z);
  for (const vz of [-0.95, 0.95]) {
    const vpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.35, 16), mats.andritzBlue);
    vpBody.rotation.z = Math.PI / 2;
    vpBody.position.set(0, 0.72, vz);
    const vpMot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 14), mats.andritzBlueDark);
    vpMot.rotation.z = Math.PI / 2;
    vpMot.position.set(-1.35, 0.72, vz);
    addLinkCylinder(vpGroup, [0.35, 1.15, vz], [0.35, 1.75, vz], 0.12, 0.12, mats.stainless);
    vpGroup.add(vpBody, vpMot);
  }
  addLinkCylinder(vpGroup, [0.35, 1.75, -0.95], [0.35, 1.75, 0.95], 0.14, 0.14, mats.stainless);
  addLinkCylinder(vpGroup, [0.35, 1.75, 0], [1.5, 2.75, 0], 0.15, 0.15, mats.stainless);
  const vpSep = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.7, 18), mats.stainless);
  vpSep.position.set(1.5, 1.55, 0);
  const vacTopY = ELEV.LIMEDRY_DECK + 1.55;
  addLinkCylinder(vpGroup, [1.5, 2.85, 0], [1.5, vacTopY, 0], 0.18, 0.18, mats.stainless);
  addLinkCylinder(vpGroup, [1.5, vacTopY, 0], [POS.FL701.x - 2.72 - POS.VP701.x, vacTopY, 0], 0.18, 0.18, mats.stainless);
  vpGroup.add(vpSep);
  root.add(vpGroup);

  if (cad) {
    for (let d = 0; d < 8; d++) {
      const dx = POS.FL701.x - 2.15 + d * 0.61;
      for (const sz of [-1.25, 1.25]) {
        cad.addPRS('unitBox', mats.stainlessBright, [dx, ELEV.LIMEDRY_DECK + 1.72, POS.FL701.z + sz], [0, 0, 0], [0.10, 0.16, 0.08], 0);
      }
      cad.addPRS('sprayNozzle', mats.brass, [dx, ELEV.LIMEDRY_DECK + 2.75, POS.FL701.z + 0.68], [0, 0, 0], [1.15, 1.15, 1.15], 0);
    }
    cad.addPRS('pressureGauge', mats.stainlessBright, [POS.FL701.x - 2.72, ELEV.LIMEDRY_DECK + 2.02, POS.FL701.z], [0, 0, 0], [0.9, 0.9, 0.9], 0);
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.FL701.x + 3.08, ELEV.LIMEDRY_DECK + 2.28, POS.FL701.z], [0, 0, 0], [0.92, 0.92, 0.92], 1);
    for (const vz of [-0.95, 0.95]) {
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.VP701.x - 1.35, 0.72, POS.VP701.z + vz], [0, 0, 0], [1.18, 1.18, 1.18], 1);
    }
  }

  return {
    root,
    setCutaway(open) { hoodGroup.visible = !open; },
    update(dt, time) {
      rotor.rotation.x += dt * 0.35;
      rotor.position.x = Math.sin(time * 2.4) * 0.042;
    },
  };
}
