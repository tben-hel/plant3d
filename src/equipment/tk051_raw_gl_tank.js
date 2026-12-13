import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { createStorageTank } from './_shared.js';

export function buildTK051RawGLTank(mats, cad = null) {
  const pos = POS.TK051;
  const R = pos.r, H = pos.h;

  // Build full API-650 insulated storage tank (ring-wall, anchor chairs, wind girders, roof stanchions, gooseneck vent, cutaway-safe spiral stair, davit manway)
  const tank = createStorageTank({
    tag: 'TK-051',
    title: 'RAW GREEN LIQUOR · 1,120 m³',
    pos,
    fluidMat: mats.fluidRawGreenLiquor,
    signColor: '#0f5132',
    cutFaceAngle: 0,
  }, mats, cad);
  const g = tank.group;

  // Internal tangential anti-vortex inlet baffle
  const inletBaffle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 1.45), mats.stainlessDark);
  inletBaffle.position.set(R - 0.65, H - 2.2, 0.8);
  inletBaffle.rotation.y = 0.55;
  g.add(inletBaffle);

  // Twin Side-Entry Agitators AG-051A & AG-051B (2 x 22 kW):
  // Bolted mounting nozzle + mechanical seal housing + structural pedestal + finned TEFC motor + 3-blade marine hydrofoil propeller!
  const propellers = [];
  for (const ang of [-0.50, 0.50]) {
    const agGrp = new THREE.Group();
    agGrp.position.set(Math.cos(ang) * R, 1.65, Math.sin(ang) * R);
    agGrp.rotation.y = -ang;

    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.45, 16), mats.stainlessDark);
    noz.rotation.z = Math.PI / 2;
    noz.position.x = 0.14;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 16), mats.stainlessBright);
    fl.rotation.z = Math.PI / 2;
    fl.position.x = 0.36;
    const gear = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.42), mats.andritzBlue);
    gear.position.x = 0.65;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.45, 0.36), mats.structuralSteel);
    ped.position.set(0.75, -0.92, 0);
    const pedBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.54), mats.stainlessDark);
    pedBase.position.set(0.75, -1.62, 0);
    const beltGuard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.62, 0.34), mats.safetyYellow);
    beltGuard.position.set(0.95, 0.14, 0);
    agGrp.add(noz, fl, gear, ped, pedBase, beltGuard);

    // Shaft + 3-blade marine hydrofoil propeller inside tank
    const propGrp = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.45, 10), mats.stainlessBright);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = -0.58;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 12), mats.stainlessBright);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = -1.25;
    propGrp.add(shaft, hub);
    for (let k = 0; k < 3; k++) {
      const ba = (k / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.52, 0.22), mats.stainlessBright);
      blade.position.set(-1.25, Math.cos(ba) * 0.34, Math.sin(ba) * 0.34);
      blade.rotation.x = ba;
      blade.rotation.y = 0.42;
      propGrp.add(blade);
    }
    agGrp.add(propGrp);
    propellers.push(propGrp);
    g.add(agGrp);

    if (cad) {
      const mx = pos.x + Math.cos(ang) * (R + 1.05);
      const mz = pos.z + Math.sin(ang) * (R + 1.05);
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [mx, 2.02, mz], [0, -ang, 0], [0.85, 0.85, 0.85], 1);
      cad.addBoltedFlange(new THREE.Vector3(pos.x + Math.cos(ang) * (R + 0.36), 1.65, pos.z + Math.sin(ang) * (R + 0.36)), new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)), 0.26, mats, 8);
    }
  }

  tank.setLevel(0.74);
  return {
    root: g,
    setCutaway(open) { tank.setCutaway(open); },
    setLevel(frac) { tank.setLevel(frac); },
    update(dt, _time, simState) {
      tank.setLevel(simState.tk051Level);
      for (const p of propellers) p.rotation.x += dt * 4.5;
    },
  };
}
