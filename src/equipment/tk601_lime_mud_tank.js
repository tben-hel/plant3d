import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { createStorageTank, createCentrifugalPump } from './_shared.js';

export function buildTK601LimeMudTank(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'TK-601';

  const tank = createStorageTank({
    tag: 'TK-601',
    title: 'LIME MUD · 1,170 m³',
    pos: POS.TK601,
    fluidMat: mats.fluidLimeMud,
    signColor: '#7c5321',
    hasRakeAgitator: true,
    cutFaceAngle: Math.PI,
  }, mats, cad);
  tank.setLevel(0.62);
  root.add(tank.group);

  root.add(
    createCentrifugalPump(mats, true, mats.pumpRed, cad, POS.P601A, Math.PI / 2),
    createCentrifugalPump(mats, true, mats.pumpRed, cad, POS.P601B, Math.PI / 2)
  );

  return {
    root,
    setCutaway(open) { tank.setCutaway(open); },
    update(dt, _time, simState) {
      tank.setLevel(simState.tk601Level);
      tank.update(dt, 1.0);
    },
  };
}
