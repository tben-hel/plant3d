import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { addEquipmentNameplate } from './_shared.js';

export function buildKL801RotaryKiln(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'KL-801';

  const K = POS.KL801;
  const kilnLen = K.xFeed - K.xHot; // 52.0 m
  const kilnMidX = (K.xFeed + K.xHot) / 2;
  const kilnMidY = (ELEV.KILN_AXIS_FEED + ELEV.KILN_AXIS_HOT) / 2;
  const slopeAngle = Math.atan2(ELEV.KILN_AXIS_FEED - ELEV.KILN_AXIS_HOT, kilnLen);
  const R = K.r;

  const kilnAssembly = new THREE.Group();
  kilnAssembly.position.set(kilnMidX, kilnMidY, K.z);
  kilnAssembly.rotation.z = slopeAngle;

  const shellPerm = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, kilnLen, 32, 1, true, Math.PI * 0.35, Math.PI * 1.50),
    mats.kilnShell
  );
  shellPerm.rotation.z = Math.PI / 2;
  shellPerm.castShadow = true;
  const shellCut = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, kilnLen, 16, 1, true, -Math.PI * 0.15, Math.PI * 0.50),
    mats.kilnShell
  );
  shellCut.rotation.z = Math.PI / 2;
  const backupBrick = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.10, R - 0.10, kilnLen - 0.3, 24, 1, true, Math.PI * 0.35, Math.PI * 1.50),
    mats.refractoryBackup
  );
  backupBrick.rotation.z = Math.PI / 2;
  const workingBrick = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.25, R - 0.25, kilnLen - 0.5, 24, 1, true, Math.PI * 0.35, Math.PI * 1.50),
    mats.refractoryBrick
  );
  workingBrick.rotation.z = Math.PI / 2;
  const damRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.45, 0.22, 8, 24, Math.PI * 1.45), mats.refractoryBrick);
  damRing.rotation.y = Math.PI / 2;
  damRing.rotation.z = Math.PI * 0.38;
  damRing.position.x = -kilnLen / 2 + 4.4;
  kilnAssembly.add(shellPerm, shellCut, backupBrick, workingBrick, damRing);

  for (const lx of [-10, 0, 10, 18]) {
    const lifter = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 0.22), mats.refractoryBrick);
    lifter.position.set(lx, 0.4, -(R - 0.34));
    kilnAssembly.add(lifter);
  }

  const kilnRotor = new THREE.Group();
  const pierLocalXs = [-18.0, -6.0, 6.0, 18.0];
  for (const px of pierLocalXs) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.28, R + 0.28, 0.90, 32), mats.kilnTire);
    tire.rotation.z = Math.PI / 2;
    tire.position.x = px;
    kilnRotor.add(tire);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.18, 0.18), mats.stainlessDark);
      lug.position.set(px, Math.sin(a) * (R + 0.14), Math.cos(a) * (R + 0.14));
      lug.rotation.x = -a;
      kilnRotor.add(lug);
    }
  }

  const girthX = -9.6;
  const girthGear = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.52, R + 0.52, 0.62, 36), mats.stainlessDark);
  girthGear.rotation.z = Math.PI / 2;
  girthGear.position.x = girthX;
  kilnRotor.add(girthGear);
  for (let t = 0; t < 24; t++) {
    const a = (t / 24) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.14), mats.kilnTire);
    tooth.position.set(girthX, Math.sin(a) * (R + 0.56), Math.cos(a) * (R + 0.56));
    tooth.rotation.x = -a;
    kilnRotor.add(tooth);
  }

  // Circumferential welded shell course rings + 2 bolted refractory inspection manholes along kiln shell
  for (let cx = -kilnLen / 2 + 6; cx <= kilnLen / 2 - 4; cx += 6.0) {
    const weldRing = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 0.035, R + 0.035, 0.12, 28, 1, true, Math.PI * 0.35, Math.PI * 1.50),
      mats.stainlessDark
    );
    weldRing.rotation.z = Math.PI / 2;
    weldRing.position.x = cx;
    kilnAssembly.add(weldRing);
  }
  for (const mx of [-13.5, 12.0]) {
    const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), mats.stainlessDark);
    mh.position.set(mx, R + 0.06, 0);
    const mhLid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), mats.stainlessBright);
    mhLid.position.set(mx, R + 0.18, 0);
    kilnRotor.add(mh, mhLid);
  }

  // LC-801 10-Chamber ANDRITZ LimeCool™ Sector Coolers with Aluminum Shroud & Ribbed End Flanges
  const coolerGroup = new THREE.Group();
  coolerGroup.position.x = -kilnLen / 2 + 2.3;
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.82, R + 0.82, 4.0, 28, 1, true), mats.aluminumClad);
  shroud.rotation.z = Math.PI / 2;
  coolerGroup.add(shroud);
  for (const fx of [-1.95, 0, 1.95]) {
    const flRing = new THREE.Mesh(new THREE.TorusGeometry(R + 0.84, 0.075, 8, 28), mats.stainlessBright);
    flRing.rotation.y = Math.PI / 2;
    flRing.position.x = fx;
    coolerGroup.add(flRing);
  }
  const sectorGeo = new THREE.CylinderGeometry(0.35, 0.35, 4.2, 10);
  sectorGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const tube = new THREE.Mesh(sectorGeo, mats.kilnShell);
    tube.position.set(0, Math.cos(a) * (R + 0.40), Math.sin(a) * (R + 0.40));
    coolerGroup.add(tube);
  }
  kilnRotor.add(coolerGroup);
  kilnAssembly.add(kilnRotor);

  const hotBed = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.38, R - 0.38, kilnLen * 0.44, 16, 1, false, Math.PI * 1.22, Math.PI * 0.56),
    mats.hotLimeGlow
  );
  hotBed.rotation.z = Math.PI / 2;
  hotBed.position.set(-kilnLen * 0.24, 0.0, 0);
  const feedBed = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.38, R - 0.38, kilnLen * 0.48, 16, 1, false, Math.PI * 1.22, Math.PI * 0.56),
    mats.quicklimeCaO
  );
  feedBed.rotation.z = Math.PI / 2;
  feedBed.position.set(kilnLen * 0.22, 0.0, 0);
  kilnAssembly.add(hotBed, feedBed);

  const flameGroup = new THREE.Group();
  flameGroup.position.set(-kilnLen / 2 + 0.6, 0.0, 0.0);
  const fOuter = new THREE.Mesh(new THREE.ConeGeometry(1.18, 14.5, 16), mats.flameOuter);
  fOuter.rotation.z = -Math.PI / 2;
  fOuter.position.x = 7.25;
  const fCore = new THREE.Mesh(new THREE.ConeGeometry(0.62, 9.2, 14), mats.flameCore);
  fCore.rotation.z = -Math.PI / 2;
  fCore.position.x = 4.6;
  const flameLight = new THREE.PointLight(0xff7b1a, 18, 22, 1.5);
  flameLight.position.set(6.0, 0.2, 0.6);
  flameGroup.add(fOuter, fCore, flameLight);
  kilnAssembly.add(flameGroup);
  root.add(kilnAssembly);

  // 4 Concrete Kiln Piers with Soleplates + Trunnion Rollers + Thrust Roller
  for (let idx = 0; idx < pierLocalXs.length; idx++) {
    const px = pierLocalXs[idx];
    const wx = kilnMidX + px * Math.cos(slopeAngle);
    const wy = kilnMidY + px * Math.sin(slopeAngle);
    const pierH = wy - R - 0.58;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.5, pierH, 5.6), mats.concreteDark);
    pier.position.set(wx, pierH / 2, K.z);
    pier.castShadow = true;
    pier.receiveShadow = true;
    const solePlate = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.14, 5.75), mats.structuralSteel);
    solePlate.position.set(wx, pierH + 0.05, K.z);
    root.add(pier, solePlate);
    for (const tz of [-1.58, 1.58]) {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.96, 20), mats.kilnTire);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(wx, wy - R - 0.24, K.z + tz);
      const bearing = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.68, 0.78), mats.saddleBlue);
      bearing.position.set(wx, pierH + 0.36, K.z + tz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.32, 12), mats.stainlessDark);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(wx, pierH + 0.68, K.z + tz);
      root.add(roller, bearing, cap);
    }
    if (idx === 1) {
      const thrustCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 12), mats.safetyYellow);
      thrustCyl.position.set(wx - 0.85, pierH + 0.62, K.z + 1.1);
      root.add(thrustCyl);
    }
  }

  // IR-801 Infrared Kiln Shell Thermal Scanner Bar
  const irBeam = new THREE.Mesh(new THREE.BoxGeometry(38.0, 0.14, 0.14), mats.safetyYellow);
  irBeam.position.set(kilnMidX, 5.2, K.z - 4.8);
  root.add(irBeam);
  for (const sx of [-10, 6, 22]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.2, 8), mats.structuralSteel);
    post.position.set(sx, 2.6, K.z - 4.8);
    const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.38), mats.andritzBlue);
    camHead.position.set(sx, 5.38, K.z - 4.7);
    root.add(post, camHead);
  }

  // DR-801 Central Girth-Gear Pinion Drive Station + Detailed Emergency Diesel Pony Drive!
  const driveX = kilnMidX + girthX * Math.cos(slopeAngle);
  const drivePier = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.3, 3.6), mats.concreteDark);
  drivePier.position.set(driveX, 1.15, K.z + 3.8);
  const drivePlate = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 3.4), mats.structuralSteel);
  drivePlate.position.set(driveX, 2.34, K.z + 3.8);
  const mainGear = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.7, 1.6), mats.andritzBlue);
  mainGear.position.set(driveX, 3.22, K.z + 3.3);
  const pinion = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.64, 16), mats.kilnTire);
  pinion.rotation.z = Math.PI / 2;
  pinion.position.set(driveX, 3.62, K.z + 2.48);
  const mainCpl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.48), mats.safetyYellow);
  mainCpl.position.set(driveX + 1.02, 3.22, K.z + 3.8);
  // Detailed Red Diesel Emergency Pony Engine (block, radiator grille, exhaust muffler & curved tailpipe!)
  const ponyDrive = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.02, 0.92), mats.pumpRed);
  ponyDrive.position.set(driveX - 1.72, 2.86, K.z + 3.8);
  const ponyRad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.86, 0.78), mats.stainlessDark);
  ponyRad.position.set(driveX - 2.45, 2.86, K.z + 3.8);
  const ponyExh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.25, 10), mats.stainlessBright);
  ponyExh.position.set(driveX - 1.55, 3.92, K.z + 3.6);
  const ponyCpl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.34), mats.safetyYellow);
  ponyCpl.position.set(driveX - 0.96, 2.86, K.z + 3.8);
  // KH-801 Kiln Feed Hood with External Vertical Buckstay Stiffeners & Bolted Inspection Door
  const feedHood = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.0, 4.8), mats.flueDuct);
  feedHood.position.set(K.xFeed + 1.0, ELEV.KILN_AXIS_FEED + 0.2, K.z);
  feedHood.castShadow = true;
  for (const bz of [-1.6, 0, 1.6]) {
    const buck = new THREE.Mesh(new THREE.BoxGeometry(2.58, 5.05, 0.16), mats.structuralSteel);
    buck.position.set(K.xFeed + 1.0, ELEV.KILN_AXIS_FEED + 0.2, K.z + bz);
    root.add(buck);
  }
  const khDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.10), mats.stainlessDark);
  khDoor.position.set(K.xFeed + 1.0, ELEV.KILN_AXIS_FEED - 0.8, K.z + 2.44);
  const khLatch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 0.12), mats.safetyYellow);
  khLatch.position.set(K.xFeed + 1.38, ELEV.KILN_AXIS_FEED - 0.8, K.z + 2.48);
  root.add(khDoor, khLatch);

  // Safety-Yellow Perimeter Guardrails on DR-801 Main Drive Pier Platform
  for (const ry of [2.95, 3.45]) {
    const rS = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 0.04), mats.safetyYellow);
    rS.position.set(driveX, ry, K.z + 5.45);
    const rW = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 3.3), mats.safetyYellow);
    rW.position.set(driveX - 2.78, ry, K.z + 3.8);
    const rE = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 3.3), mats.safetyYellow);
    rE.position.set(driveX + 2.78, ry, K.z + 3.8);
    root.add(rS, rW, rE);
  }
  for (const px of [-2.78, 0, 2.78]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.15, 0.05), mats.safetyYellow);
    post.position.set(driveX + px, 2.92, K.z + 5.45);
    root.add(post);
  }

  // Physical Riveted 3D ANDRITZ Stainless Nameplates on DR-801 Drive Pier & KH-801 Feed Hood
  addEquipmentNameplate(root, {
    tag: 'KL-801',
    model: 'ANDRITZ LimeKiln™ + LimeCool™',
    spec: '535 t/d CaO · 33.4 MW · 355 kW DR-801',
    pos: [driveX, 1.45, K.z + 5.64],
    rotY: 0,
    width: 1.55,
    height: 0.66,
  }, mats);

  root.add(drivePier, drivePlate, mainGear, pinion, mainCpl, ponyDrive, ponyRad, ponyExh, ponyCpl, feedHood);
  if (!cad) {
    const mainMot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.7, 16), mats.andritzBlueDark);
    mainMot.rotation.z = Math.PI / 2;
    mainMot.position.set(driveX + 1.85, 3.22, K.z + 3.8);
    root.add(mainMot);
  }

  if (cad) {
    for (const [sx, sy] of [[K.xHot + 0.35, ELEV.KILN_AXIS_HOT], [K.xFeed - 0.25, ELEV.KILN_AXIS_FEED]]) {
      for (let l = 0; l < 16; l++) {
        const a = (l / 16) * Math.PI * 2;
        cad.addPRS('unitBox', mats.niHardLiner, [sx, sy + Math.sin(a) * (R + 0.08), K.z + Math.cos(a) * (R + 0.08)], [a, 0, 0], [0.46, 0.035, 0.36], 1);
      }
    }
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [driveX + 1.65, 3.15, K.z + 3.8], [0, 0, 0], [1.65, 1.65, 1.65], 1);
    cad.addPRS('unitBox', mats.safetyYellow, [driveX, 3.55, K.z + 2.45], [0, 0, 0], [0.95, 1.35, 0.72], 1);
    for (const px of pierLocalXs) {
      const wx = kilnMidX + px * Math.cos(slopeAngle);
      const wy = kilnMidY + px * Math.sin(slopeAngle);
      const pierH = wy - R - 0.58;
      cad.addPRS('pressureGauge', mats.brass, [wx, pierH + 0.72, K.z + 2.35], [0, 0, 0], [0.95, 0.95, 0.95], 0);
    }
  }

  return {
    root,
    setCutaway(open) { shellCut.visible = !open; },
    update(dt, time, simState) {
      kilnRotor.rotation.x += dt * 0.18;
      const tempNorm = Math.max(0.55, Math.min(1.45, (simState.kilnTemp - 850) / 260));
      const flicker = 1.0 + Math.sin(time * 16) * 0.06 + Math.cos(time * 23) * 0.04;
      fOuter.scale.set(tempNorm * flicker, tempNorm * (0.95 + flicker * 0.08), tempNorm * flicker);
      fCore.scale.set(tempNorm * flicker, tempNorm * flicker, tempNorm * flicker);
      flameLight.intensity = 15 * tempNorm * flicker;
      mats.hotLimeGlow.emissiveIntensity = 0.45 + tempNorm * 0.42;
    },
  };
}
