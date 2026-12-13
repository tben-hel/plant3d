import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { createStorageTank, createCentrifugalPump } from './_shared.js';

export function buildTK102WeakWashTank(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'TK-102';

  const tank = createStorageTank({
    tag: 'TK-102',
    title: 'WEAK WASH · 840 m³',
    pos: POS.TK102,
    fluidMat: mats.fluidWeakWash,
    signColor: '#0369a1',
    cutFaceAngle: 0,
  }, mats, cad);
  tank.setLevel(0.66);
  root.add(tank.group);

  root.add(
    createCentrifugalPump(mats, false, mats.pipeWashWater, cad, POS.P102A, Math.PI / 2),
    createCentrifugalPump(mats, false, mats.pipeWashWater, cad, POS.P102B, Math.PI / 2)
  );

  return {
    root,
    setCutaway(open) { tank.setCutaway(open); },
    update(_dt, _time, simState) { tank.setLevel(simState.tk102Level || 0.66); },
  };
}
