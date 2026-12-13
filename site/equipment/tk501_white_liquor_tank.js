import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { createStorageTank, createCentrifugalPump } from './_shared.js';

export function buildTK501WhiteLiquorTank(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'TK-501';

  const tank = createStorageTank({
    tag: 'TK-501',
    title: 'WHITE LIQUOR · 1,900 m³',
    pos: POS.TK501,
    fluidMat: mats.fluidWhiteLiquor,
    signColor: '#b45309',
    cutFaceAngle: 0,
  }, mats, cad);
  tank.setLevel(0.68);
  root.add(tank.group);

  root.add(
    createCentrifugalPump(mats, false, mats.pipeWhiteLiquor, cad, POS.P501A, Math.PI / 2),
    createCentrifugalPump(mats, false, mats.pipeWhiteLiquor, cad, POS.P501B, Math.PI / 2)
  );

  // AT-501 Optical White Liquor Clarity Analyzer Cabinet + Sunhood + Sample Cooler + Dual Tubing Loop
  if (cad) {
    const atX = POS.TK501.x - 6.8, atZ = POS.TK501.z + 5.8;
    cad.addPRS('unitBox', mats.cabinetGrey, [atX, 1.15, atZ], [0, 0, 0], [0.65, 1.15, 0.42], 1);
    cad.addPRS('unitBox', mats.stainlessDark, [atX, 1.76, atZ + 0.08], [0.18, 0, 0], [0.76, 0.05, 0.62], 1); // sunhood
    cad.addPRS('unitBox', mats.gaugeFace, [atX, 1.42, atZ + 0.22], [0, 0, 0], [0.34, 0.24, 0.02], 0);
    cad.addPRS('unitCyl', mats.stainlessBright, [atX + 0.42, 1.05, atZ], [0, 0, 0], [0.09, 0.36, 0.09], 1); // sample cooler
    cad.addTube([atX, 0.0, atZ], [atX, 0.60, atZ], 0.045, mats.structuralSteel, 1);
    cad.addTube([atX + 0.42, 1.15, atZ], [POS.P501A.x, 1.55, POS.P501A.z], 0.015, mats.stainlessBright, 0);
    cad.addTube([atX + 0.42, 0.85, atZ], [POS.P501A.x, 0.95, POS.P501A.z], 0.015, mats.stainlessBright, 0);
  }

  return {
    root,
    setCutaway(open) { tank.setCutaway(open); },
    update(_dt, _time, simState) { tank.setLevel(simState.tk501Level); },
  };
}
