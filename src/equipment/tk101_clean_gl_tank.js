import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { createStorageTank, createCentrifugalPump } from './_shared.js';

export function buildTK101CleanGLTank(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'TK-101';

  const tank = createStorageTank({
    tag: 'TK-101',
    title: 'CLEAN GL · 1,380 m³',
    pos: POS.TK101,
    fluidMat: mats.fluidGreenLiquor,
    signColor: '#15803d',
    cutFaceAngle: 0,
  }, mats, cad);
  tank.setLevel(0.76);
  root.add(tank.group);

  root.add(
    createCentrifugalPump(mats, false, mats.pipeGreenLiquor, cad, POS.P101A, 0),
    createCentrifugalPump(mats, false, mats.pipeGreenLiquor, cad, POS.P101B, 0)
  );

  return {
    root,
    setCutaway(open) { tank.setCutaway(open); },
    update(_dt, _time, simState) { tank.setLevel(simState.tk101Level); },
  };
}
