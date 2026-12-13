import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

export function buildFH801BurnerAndCrusher(mats, cad = null) {
  const fhGroup = new THREE.Group();
  fhGroup.name = 'FH-801';
  fhGroup.position.set(POS.FH801.x, 0, POS.FH801.z);

  // Refractory-Lined Firing Hood with External Buckstay Stiffeners, Armored Inspection Door & Nose Seal Collar!
  const hoodBox = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.8, 4.5), mats.kilnShell);
  hoodBox.position.set(0, ELEV.KILN_AXIS_HOT + 0.1, 0);
  hoodBox.castShadow = true;
  for (const bx of [-1.1, 0, 1.1]) {
    const buck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.92, 4.72), mats.structuralSteel);
    buck.position.set(bx, ELEV.KILN_AXIS_HOT + 0.1, 0);
    fhGroup.add(buck);
  }
  for (const lx of [-1.1, 1.1]) {
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 12, Math.PI), mats.safetyYellow);
    lug.position.set(lx, ELEV.KILN_AXIS_HOT + 2.55, 0);
    fhGroup.add(lug);
  }
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.48, 0.16), mats.stainlessDark);
  doorFrame.position.set(0, ELEV.KILN_AXIS_HOT + 0.32, 2.26);
  const sightRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), mats.safetyYellow);
  sightRim.position.set(0, ELEV.KILN_AXIS_HOT + 0.45, 2.34);
  const sightGlow = new THREE.Mesh(new THREE.CircleGeometry(0.30, 14), mats.flameCore);
  sightGlow.position.set(0, ELEV.KILN_AXIS_HOT + 0.45, 2.36);

  // Tapered Refractory Discharge Chute funneling hot CaO straight into CR-801 Lump Crusher
  const dropChute = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.15, 0.72, 4), mats.kilnShell);
  dropChute.rotation.y = Math.PI / 4;
  dropChute.position.set(0, 2.55, 0.45);
  fhGroup.add(hoodBox, doorFrame, sightRim, sightGlow, dropChute);

  // Retractable Multi-Fuel LimeFire™ Burner Lance + Windbox Diffuser + 4-Wheel Rail Trolley!
  const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 16), mats.stainlessBright);
  lance.rotation.z = Math.PI / 2;
  lance.position.set(-3.4, ELEV.KILN_AXIS_HOT, 0);
  const windbox = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.78, 16), mats.andritzBlueDark);
  windbox.rotation.z = Math.PI / 2;
  windbox.position.set(-1.85, ELEV.KILN_AXIS_HOT, 0);
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 1.32), mats.andritzBlue);
  trolley.position.set(-3.8, 4.02, 0);
  // 4 Steel Flanged Trolley Wheels riding cleanly on the +3.2 m burner deck rails!
  for (const wx of [-4.4, -3.2]) {
    for (const wz of [-0.62, 0.62]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 14), mats.kilnTire);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 3.38, wz);
      fhGroup.add(wheel);
    }
  }
  fhGroup.add(lance, windbox, trolley);

  // Multi-Fuel Skids + FN-802 Primary Air Scroll Fan
  const gasTrain = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.8, 12), mats.fuelGasYellow);
  gasTrain.rotation.x = Math.PI / 2;
  gasTrain.position.set(-3.6, 4.05, 1.8);
  const pitchTrain = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 3.0, 10), mats.pitchBrown);
  pitchTrain.rotation.x = Math.PI / 2;
  pitchTrain.position.set(-4.2, 3.95, 0.8);
  const primFan = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.68, 18), mats.andritzBlueDark);
  primFan.rotation.x = Math.PI / 2;
  primFan.position.set(-3.4, 4.05, -1.85);
  fhGroup.add(gasTrain, pitchTrain, primFan);

  addLinkCylinder(fhGroup, [-3.4, 4.55, -1.85], [-3.4, ELEV.KILN_AXIS_HOT, -1.85], 0.24, 0.24, mats.andritzBlue);
  addLinkCylinder(fhGroup, [-3.4, ELEV.KILN_AXIS_HOT, -1.85], [-3.4, ELEV.KILN_AXIS_HOT, 0], 0.24, 0.24, mats.andritzBlue);
  addLinkCylinder(fhGroup, [-3.6, 4.05, 0.0], [-3.6, ELEV.KILN_AXIS_HOT, 0.0], 0.13, 0.13, mats.fuelGasYellow);
  addLinkCylinder(fhGroup, [-3.6, 4.05, 1.8], [-3.6, 4.05, 0.0], 0.13, 0.13, mats.fuelGasYellow);
  addLinkCylinder(fhGroup, [-4.2, 3.95, 0.8], [-4.2, ELEV.KILN_AXIS_HOT, 0.0], 0.09, 0.09, mats.pitchBrown);

  // CR-801 Ground-Level Cutaway Hot Lime Lump Crusher with Pillow-Block Bearings, Stationary Anvil Comb & Belt Guard!
  const crGroup = new THREE.Group();
  crGroup.position.set(0.0, 1.32, 0.85);
  const crBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.9, 1.25), mats.saddleBlue);
  crBack.position.z = -0.55;
  const crTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 2.2), mats.safetyYellow);
  crTop.position.set(0, 0.96, 0.05);
  const crFrontCut = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.75, 0.16), mats.andritzBlue);
  crFrontCut.position.z = 1.05;
  // Heavy pillow-block bearings + yellow belt guard on drive end
  for (const bx of [-1.22, 1.22]) {
    const pb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.56), mats.stainlessDark);
    pb.position.set(bx, 0.0, 0.28);
    crGroup.add(pb);
  }
  const crGuard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.64), mats.safetyYellow);
  crGuard.position.set(1.42, 0.0, 0.28);
  crGroup.add(crGuard);

  const crusherRotor = new THREE.Group();
  crusherRotor.position.z = 0.28;
  const cShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.45, 14), mats.stainlessBright);
  cShaft.rotation.z = Math.PI / 2;
  crusherRotor.add(cShaft);
  for (let i = 0; i < 7; i++) {
    const toothBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.98, 0.18), mats.hotLimeGlow);
    toothBar.position.x = -0.84 + i * 0.28;
    toothBar.rotation.x = i * 0.52;
    crusherRotor.add(toothBar);
  }
  crGroup.add(crBack, crTop, crFrontCut, crusherRotor);
  if (!cad) {
    const crMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.85, 14), mats.andritzBlueDark);
    crMotor.rotation.z = Math.PI / 2;
    crMotor.position.set(1.92, 0.0, 0.28);
    crGroup.add(crMotor);
  }
  fhGroup.add(crGroup);

  const fhSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.86),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('FH-801 / BNR-801 / CR-801', 'LIMEFIRE™ 33.4 MW · CRUSHER', '#9a3412', '#fff7ed'), side: THREE.DoubleSide })
  );
  fhSign.position.set(-0.2, ELEV.KILN_AXIS_HOT + 3.05, 0);
  fhGroup.add(fhSign);

  if (cad) {
    const fx = POS.FH801.x, fz = POS.FH801.z;
    cad.addTube([fx - 3.6, 4.1, fz + 1.4], [fx - 3.8, ELEV.KILN_AXIS_HOT, fz + 0.25], 0.055, mats.stainlessBright, 0);
    cad.addTube([fx - 4.2, 4.0, fz + 0.8], [fx - 4.0, ELEV.KILN_AXIS_HOT, fz + 0.12], 0.042, mats.copperTrace, 0);
    cad.addTube([fx - 1.45, ELEV.KILN_AXIS_HOT + 0.55, fz + 0.85], [fx - 2.45, ELEV.KILN_AXIS_HOT + 0.55, fz + 0.85], 0.048, mats.safetyYellow, 1);
    cad.addPRS('pressureGauge', mats.stainlessBright, [fx - 3.6, 4.25, fz + 1.8], [0, 0, 0], [0.9, 0.9, 0.9], 0);
    cad.addPRS('pressureGauge', mats.brass, [fx - 4.2, 4.15, fz + 0.8], [0, 0, 0], [0.85, 0.85, 0.85], 0);
    // Double-block-and-bleed shutoff valves on gas train + finned motors on FN-802 & CR-801!
    cad.addPRS('controlValve', mats.safetyGreen, [fx - 3.6, 4.05, fz + 1.1], [0, Math.PI / 2, 0], [0.65, 0.65, 0.65], 1);
    cad.addPRS('finnedMotor', mats.andritzBlue, [fx - 3.4, 4.05, fz - 2.55], [0, Math.PI / 2, 0], [0.92, 0.92, 0.92], 1);
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [fx + 1.98, 1.32, fz + 1.13], [0, 0, 0], [1.05, 1.05, 1.05], 1);
    for (const rz of [-0.62, 0.62]) {
      cad.addTube([fx - 5.6, 3.24, fz + rz], [fx - 1.8, 3.24, fz + rz], 0.032, mats.kilnTire, 1);
    }
    for (const cx of [-1.25, 1.25]) {
      cad.addPRS('springHanger', mats.safetyYellow, [fx + cx, 1.1, fz + 1.65], [Math.PI / 2, 0, 0], [0.75, 0.65, 0.75], 0);
    }
  }

  return {
    root: fhGroup,
    setCutaway(open) { crFrontCut.visible = !open; },
    update(dt) { crusherRotor.rotation.x += dt * 4.2; },
  };
}
