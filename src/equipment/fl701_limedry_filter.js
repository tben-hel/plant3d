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
  const vatRim = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.16, 0.10, vatW + 0.16), mats.stainlessDark);
  vatRim.position.y = vatH + 0.14;
  const vatMud = new THREE.Mesh(new THREE.BoxGeometry(vatLen - 0.16, 0.25, vatW - 0.16), mats.fluidLimeMud);
  vatMud.position.y = vatH + 0.04;
  flGroup.add(vatBody, vatRim, vatMud);

  // External stainless structural stiffener ribs & base mounting foot channels on vat!
  for (let rx = -2.1; rx <= 2.15; rx += 0.84) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, vatH, vatW + 0.14), mats.stainlessDark);
    rib.position.set(rx, vatH / 2 + 0.15, 0);
    flGroup.add(rib);
  }
  for (const fz of [-1.25, 1.25]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.25, 0.14, 0.24), mats.structuralSteel);
    foot.position.set(0, 0.07, fz);
    flGroup.add(foot);
  }

  // Removable / openable LimeDry-H machine-vision hood with curved end-plates, lifting handles & inspection window!
  const hoodGroup = new THREE.Group();
  const hoodTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.44, 1.44, vatLen + 0.08, 24, 1, false, -Math.PI * 0.5, Math.PI),
    mats.stainlessBright
  );
  hoodTop.rotation.z = Math.PI / 2;
  hoodTop.position.y = vatH + 0.15;
  const hoodWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.06), mats.gaugeFace);
  hoodWin.position.set(0, vatH + 0.95, -1.24);
  hoodWin.rotation.x = -0.58;
  const flSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.60),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('FL-701', 'ANDRITZ LimeDry-H™ · 83.5% DS', '#135ca8', '#ffffff'), roughness: 0.35 })
  );
  flSign.position.set(0, vatH + 1.62, -0.05);
  flSign.rotation.y = Math.PI;
  hoodGroup.add(hoodTop, hoodWin, flSign);
  for (const hx of [-1.6, 1.6]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.022, 6, 12, Math.PI), mats.safetyYellow);
    handle.position.set(hx, vatH + 1.60, 0);
    hoodGroup.add(handle);
  }
  flGroup.add(hoodGroup);

  // Rotating & Axially Oscillating (±6 mm CPR) Hollow Center Shaft + 8 Sectored Discs
  const rotor = new THREE.Group();
  rotor.position.y = vatH + 0.15;
  const hollowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, vatLen + 0.85, 18), mats.stainlessDark);
  hollowShaft.rotation.z = Math.PI / 2;
  rotor.add(hollowShaft);

  const nDiscs = 8;
  const pitch = (vatLen - 0.65) / (nDiscs - 1);
  const discGeo = new THREE.CylinderGeometry(1.25, 1.25, 0.09, 20);
  discGeo.rotateZ(Math.PI / 2);
  const cakeIM = new THREE.InstancedMesh(discGeo, mats.limeCake, nDiscs);
  const ribIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 2.48, 0.032), mats.stainlessBright, nDiscs * 6);
  let rIdx = 0;
  for (let d = 0; d < nDiscs; d++) {
    const dx = -((nDiscs - 1) / 2) * pitch + d * pitch;
    dummy.position.set(dx, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cakeIM.setMatrixAt(d, dummy.matrix);
    for (let k = 0; k < 6; k++) {
      dummy.rotation.set((k / 6) * Math.PI, 0, 0);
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

  // Left ±6 mm CPR jack + Rotary Vacuum Valve Head; Right Helical Gearbox + Yellow Belt Guard
  const jack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.44), mats.andritzBlue);
  jack.position.set(-vatLen / 2 - 0.68, vatH + 0.15, 0);
  const valveHead = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.38, 16), mats.stainlessDark);
  valveHead.rotation.z = Math.PI / 2;
  valveHead.position.set(-vatLen / 2 - 0.22, vatH + 0.15, 0);
  const gear = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.74, 0.68), mats.andritzBlue);
  gear.position.set(vatLen / 2 + 0.58, vatH + 0.15, 0);
  const beltGuard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.88, 0.42), mats.safetyYellow);
  beltGuard.position.set(vatLen / 2 + 0.96, vatH + 0.52, 0);
  const shower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, vatLen, 10), mats.pipeWashWater);
  shower.rotation.z = Math.PI / 2;
  shower.position.set(0, vatH + 1.40, 0.68);
  flGroup.add(jack, valveHead, gear, beltGuard, shower);
  if (!cad) {
    const driveM = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 14), mats.andritzBlueDark);
    driveM.rotation.z = Math.PI / 2;
    driveM.position.set(vatLen / 2 + 0.58, vatH + 0.88, 0);
    flGroup.add(driveM);
  }
  root.add(flGroup);

  // SC-701 Cake Discharge Screw -> MF-701 with bolted end flanges
  addLinkCylinder(root, [POS.FL701.x + 1.4, ELEV.LIMEDRY_DECK + 0.55, POS.FL701.z + 1.35], [POS.FD701.x - 1.4, ELEV.LIMEDRY_DECK + 1.38, POS.FD701.z - 0.5], 0.26, 0.26, mats.stainlessDark);

  // Ground-Floor VP-701A/B Twin Liquid-Ring Vacuum Pumps on Steel Skids + Dished V-701 Filtrate Separator on Legs!
  const vpGroup = new THREE.Group();
  vpGroup.position.set(POS.VP701.x, 0, POS.VP701.z);
  for (const vz of [-0.95, 0.95]) {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 1.05), mats.structuralSteel);
    skid.position.set(-0.55, 0.08, vz);
    const vpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.35, 18), mats.andritzBlue);
    vpBody.rotation.z = Math.PI / 2;
    vpBody.position.set(0, 0.72, vz);
    const vpCpl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.28), mats.safetyYellow);
    vpCpl.position.set(-0.78, 0.72, vz);
    addLinkCylinder(vpGroup, [0.35, 1.15, vz], [0.35, 1.75, vz], 0.12, 0.12, mats.stainless);
    vpGroup.add(skid, vpBody, vpCpl);
    if (!cad) {
      const vpMot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 14), mats.andritzBlueDark);
      vpMot.rotation.z = Math.PI / 2;
      vpMot.position.set(-1.35, 0.72, vz);
      vpGroup.add(vpMot);
    }
  }
  addLinkCylinder(vpGroup, [0.35, 1.75, -0.95], [0.35, 1.75, 0.95], 0.14, 0.14, mats.stainless);
  addLinkCylinder(vpGroup, [0.35, 1.75, 0], [1.5, 2.75, 0], 0.15, 0.15, mats.stainless);

  // V-701 Dished-Head Filtrate Separator with 4 Legs + Level Sight Glass
  const vpSep = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.2, 20), mats.stainless);
  vpSep.position.set(1.5, 1.65, 0);
  const vpTop = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.stainlessBright);
  vpTop.scale.y = 0.42;
  vpTop.position.set(1.5, 2.75, 0);
  const vpBot = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats.stainlessDark);
  vpBot.scale.y = 0.42;
  vpBot.position.set(1.5, 0.55, 0);
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.72, 8), mats.structuralSteel);
    leg.position.set(1.5 + Math.cos(a) * 0.50, 0.36, Math.sin(a) * 0.50);
    vpGroup.add(leg);
  }
  const vacTopY = ELEV.LIMEDRY_DECK + 1.55;
  addLinkCylinder(vpGroup, [1.5, 2.95, 0], [1.5, vacTopY, 0], 0.18, 0.18, mats.stainless);
  addLinkCylinder(vpGroup, [1.5, vacTopY, 0], [POS.FL701.x - 2.72 - POS.VP701.x, vacTopY, 0], 0.18, 0.18, mats.stainless);
  vpGroup.add(vpSep, vpTop, vpBot);
  root.add(vpGroup);

  if (cad) {
    const yAxis = new THREE.Vector3(0, 1, 0);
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
      cad.addBoltedFlange(new THREE.Vector3(POS.VP701.x + 0.35, 1.45, POS.VP701.z + vz), yAxis, 0.14, mats, 8);
    }
    cad.addBoltedFlange(new THREE.Vector3(POS.VP701.x + 1.5, 4.2, POS.VP701.z), yAxis, 0.20, mats, 8);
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
