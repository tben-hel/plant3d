import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

export function buildFH801BurnerAndCrusher(mats, cad = null) {
  const fhGroup = new THREE.Group();
  fhGroup.name = 'FH-801';
  fhGroup.position.set(POS.FH801.x, 0, POS.FH801.z);

  const hoodBox = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.8, 4.5), mats.kilnShell);
  hoodBox.position.set(0, ELEV.KILN_AXIS_HOT + 0.1, 0);
  hoodBox.castShadow = true;
  const sightGlow = new THREE.Mesh(new THREE.CircleGeometry(0.30, 14), mats.flameCore);
  sightGlow.position.set(0, ELEV.KILN_AXIS_HOT + 0.45, 2.28);
  const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 14), mats.stainlessBright);
  lance.rotation.z = Math.PI / 2;
  lance.position.set(-3.4, ELEV.KILN_AXIS_HOT, 0);
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.45, 1.3), mats.andritzBlue);
  trolley.position.set(-3.8, 3.95, 0);
  fhGroup.add(hoodBox, sightGlow, lance, trolley);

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

  // CR-801 Ground-Level Cutaway Hot Lime Lump Crusher
  const crGroup = new THREE.Group();
  crGroup.position.set(0.0, 1.32, 0.85);
  const crBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.9, 1.25), mats.saddleBlue);
  crBack.position.z = -0.55;
  const crTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 2.2), mats.safetyYellow);
  crTop.position.set(0, 0.96, 0.05);
  const crFrontCut = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.75, 0.16), mats.andritzBlue);
  crFrontCut.position.z = 1.05;

  const crusherRotor = new THREE.Group();
  crusherRotor.position.z = 0.28;
  const cShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.15, 12), mats.stainlessBright);
  cShaft.rotation.z = Math.PI / 2;
  crusherRotor.add(cShaft);
  for (let i = 0; i < 7; i++) {
    const toothBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.98, 0.18), mats.hotLimeGlow);
    toothBar.position.x = -0.84 + i * 0.28;
    toothBar.rotation.x = i * 0.52;
    crusherRotor.add(toothBar);
  }
  const crMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.85, 14), mats.andritzBlueDark);
  crMotor.rotation.z = Math.PI / 2;
  crMotor.position.set(1.55, 0.0, 0.28);
  crGroup.add(crBack, crTop, crFrontCut, crusherRotor, crMotor);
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
