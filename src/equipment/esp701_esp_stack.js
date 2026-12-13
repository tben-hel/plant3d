import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

export function buildESP701EspAndStack(mats, cad = null) {
  const espGroup = new THREE.Group();
  espGroup.name = 'ESP-701';
  espGroup.position.set(POS.ESP701.x, 0, POS.ESP701.z);
  const dummy = new THREE.Object3D();

  const eW = 9.2, eH = 7.4, eD = 7.2, eBaseY = 2.8;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(eW, eH, 0.18), mats.flueDuct);
  backWall.position.set(0, eBaseY + eH / 2, -eD / 2);
  const topRoof = new THREE.Mesh(new THREE.BoxGeometry(eW, 0.22, eD), mats.flueDuct);
  topRoof.position.set(0, eBaseY + eH, 0);
  const leftEnd = new THREE.Mesh(new THREE.BoxGeometry(0.18, eH, eD), mats.flueDuct);
  leftEnd.position.set(-eW / 2, eBaseY + eH / 2, 0);
  const rightEnd = new THREE.Mesh(new THREE.BoxGeometry(0.18, eH, eD), mats.flueDuct);
  rightEnd.position.set(eW / 2, eBaseY + eH / 2, 0);
  const espSouthCut = new THREE.Mesh(new THREE.BoxGeometry(eW, eH, 0.18), mats.flueDuct);
  espSouthCut.position.set(0, eBaseY + eH / 2, eD / 2);
  espSouthCut.castShadow = true;
  espGroup.add(backWall, topRoof, leftEnd, rightEnd, espSouthCut);

  const distScreen = new THREE.Mesh(new THREE.BoxGeometry(0.10, eH - 0.8, eD - 0.8), mats.grating);
  distScreen.position.set(-eW / 2 + 0.65, eBaseY + eH / 2, 0);
  espGroup.add(distScreen);

  for (let p = 0; p < 7; p++) {
    const pz = -eD / 2 + 0.85 + p * ((eD - 1.7) / 6);
    for (const fx of [-1.85, 2.05]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(3.4, eH - 1.1, 0.05), mats.espPlate);
      plate.position.set(fx, eBaseY + eH / 2, pz);
      espGroup.add(plate);
    }
    if (p < 6) {
      const ez = pz + (eD - 1.7) / 12;
      for (const fx of [-1.85, 2.05]) {
        const hvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.9, eH - 1.5, 0.04), mats.espElectrode);
        hvFrame.position.set(fx, eBaseY + eH / 2, ez);
        espGroup.add(hvFrame);
      }
    }
  }

  for (const tx of [-2.0, 2.0]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.35, 1.65), mats.andritzBlue);
    tr.position.set(tx, eBaseY + eH + 0.72, 0);
    const rapMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.85, 12), mats.safetyYellow);
    rapMotor.rotation.x = Math.PI / 2;
    rapMotor.position.set(tx, eBaseY + eH + 0.42, 2.1);
    espGroup.add(tr, rapMotor);
  }

  for (const hx of [-2.1, 2.1]) {
    const hop = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.2, 4), mats.stainlessDark);
    hop.rotation.x = Math.PI;
    hop.rotation.y = Math.PI / 4;
    hop.position.set(hx, 1.75, 0);
    espGroup.add(hop);
  }

  const khLocalX = (POS.KL801.xFeed + 1.0) - POS.ESP701.x;
  addLinkCylinder(espGroup, [2.2, 0.58, 0], [khLocalX, 0.58, 0], 0.20, 0.20, mats.stainlessDark);
  addLinkCylinder(espGroup, [khLocalX, 0.58, 0], [khLocalX, ELEV.KILN_AXIS_FEED - 1.5, 0], 0.20, 0.20, mats.stainlessDark);

  for (const cx of [-eW / 2 + 0.3, eW / 2 - 0.3]) {
    for (const cz of [-eD / 2 + 0.3, eD / 2 - 0.3]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, eBaseY + 0.4, 0.36), mats.structuralSteel);
      leg.position.set(cx, (eBaseY + 0.4) / 2, cz);
      espGroup.add(leg);
    }
  }

  const espSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.95),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('ESP-701 · 2-FIELD ESP', '>99.5% DUST CAPTURE · SC-703', '#1e3a5f', '#ffffff'), side: THREE.DoubleSide })
  );
  espSign.position.set(0, 1.0, -0.14);
  espSign.rotation.y = Math.PI;
  backWall.add(espSign);

  const dxStack = POS.ST701.x - POS.ESP701.x;
  const outDuct = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, dxStack - 3.8, 16), mats.flueDuct);
  outDuct.rotation.z = Math.PI / 2;
  outDuct.position.set(eW / 2 + (dxStack - 3.8) / 2 - 0.3, 2.8, 0);
  const idFan = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 1.25, 22), mats.andritzBlue);
  idFan.rotation.x = Math.PI / 2;
  idFan.position.set(dxStack - 2.3, 2.0, 0);
  idFan.castShadow = true;
  const fanMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 1.35, 14), mats.andritzBlueDark);
  fanMotor.rotation.x = Math.PI / 2;
  fanMotor.position.set(dxStack - 2.3, 1.55, -1.65);

  const stackH = 32.0;
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.48, stackH, 24), mats.stainless);
  stack.position.set(dxStack, stackH / 2, 0);
  stack.castShadow = true;
  const bandRed = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.16, 2.6, 22), mats.pumpRed);
  bandRed.position.set(dxStack, stackH - 3.2, 0);
  const bandWhite = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.20, 2.6, 22), mats.couplingWhite);
  bandWhite.position.set(dxStack, stackH - 5.8, 0);
  const sampRing = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.09, 8, 24), mats.safetyYellow);
  sampRing.rotation.x = Math.PI / 2;
  sampRing.position.set(dxStack, 17.5, 0);
  const cems = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 2.2), mats.cabinetGrey);
  cems.position.set(dxStack + 2.4, 1.2, -1.8);
  espGroup.add(outDuct, idFan, fanMotor, stack, bandRed, bandWhite, sampRing, cems);

  const PLUME_N = 20;
  const plumeIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.75, 1), mats.steamPlume, PLUME_N);
  const plumeData = Array.from({ length: PLUME_N }, () => ({
    age: Math.random(), driftX: 0.7 + Math.random() * 0.4, driftZ: (Math.random() - 0.5) * 0.35, phase: Math.random() * Math.PI * 2,
  }));
  espGroup.add(plumeIM);

  if (cad) {
    for (const tx of [-2.0, 2.0]) {
      for (const tz of [-1.25, 1.25]) {
        cad.addPRS('unitCyl', mats.porcelainHV, [POS.ESP701.x + tx, 10.65, POS.ESP701.z + tz], [0, 0, 0], [0.18, 0.72, 0.18], 1);
      }
      cad.addTube([POS.ESP701.x + tx, 10.62, POS.ESP701.z - 2.6], [POS.ESP701.x + tx, 10.62, POS.ESP701.z + 2.6], 0.045, mats.safetyYellow, 1);
    }
    cad.addTube([POS.ST701.x + 1.25, 17.5, POS.ST701.z - 0.8], [POS.ST701.x + 2.4, 17.5, POS.ST701.z - 1.8], 0.045, mats.darkRubber, 1);
    cad.addTube([POS.ST701.x + 2.4, 17.5, POS.ST701.z - 1.8], [POS.ST701.x + 2.4, 2.4, POS.ST701.z - 1.8], 0.045, mats.darkRubber, 1);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      cad.addPRS('unitCyl', mats.estopRed, [POS.ST701.x + Math.cos(a) * 1.18, 31.85, POS.ST701.z + Math.sin(a) * 1.18], [0, 0, 0], [0.12, 0.28, 0.12], 1);
    }
  }

  return {
    root: espGroup,
    setCutaway(open) { espSouthCut.visible = !open; backWall.visible = !open; },
    update(dt, time) {
      for (let i = 0; i < PLUME_N; i++) {
        const p = plumeData[i];
        p.age = (p.age + dt * 0.18) % 1.0;
        const sc = (0.55 + p.age * 2.5) * Math.sin(Math.min(1, p.age * 4) * Math.PI * 0.5) * (1 - p.age * 0.45);
        dummy.position.set(
          dxStack + p.age * 5.6 * p.driftX + Math.sin(time + p.phase) * 0.3,
          stackH + 0.5 + p.age * 8.0,
          p.age * 2.0 * p.driftZ + Math.cos(time + p.phase) * 0.25
        );
        dummy.rotation.set(time * 0.2 + p.phase, p.phase, 0);
        dummy.scale.set(sc, sc * 0.85, sc);
        dummy.updateMatrix();
        plumeIM.setMatrixAt(i, dummy.matrix);
      }
      plumeIM.instanceMatrix.needsUpdate = true;
    },
  };
}
