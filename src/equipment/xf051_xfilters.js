import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { createSmallTank, createSkidPump } from './_shared.js';

function createXFilterVessel(tag, pos, mats, cad = null) {
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, pos.y, pos.z);

  const R = pos.r, cylH = 5.1, coneH = 1.95;
  const yConeBot = 0.95, yCylBot = yConeBot + coneH, yCylTop = yCylBot + cylH;

  // 4 Braced Structural Support Legs + Baseplates + Gussets
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const lx = Math.cos(a) * (R - 0.04), lz = Math.sin(a) * (R - 0.04);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, yCylBot + 0.45, 10), mats.saddleBlue);
    leg.position.set(lx, (yCylBot + 0.45) / 2, lz);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.34), mats.stainlessDark);
    pad.position.set(lx, 0.025, lz);
    g.add(leg, pad);
  }
  // Horizontal brace ring tying the 4 legs together
  const braceRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.04, 0.045, 6, 4), mats.structuralSteel);
  braceRing.rotation.x = Math.PI / 2;
  braceRing.position.y = 1.35;
  g.add(braceRing);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(R, coneH, 28, 1, true), mats.stainless);
  cone.rotation.x = Math.PI;
  cone.position.y = yConeBot + coneH / 2;
  cone.castShadow = true;
  const apexFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14), mats.stainlessDark);
  apexFlange.position.y = yConeBot;
  const dregsCone = new THREE.Mesh(new THREE.ConeGeometry(R - 0.10, coneH * 0.82, 20), mats.fluidDregs);
  dregsCone.rotation.x = Math.PI;
  dregsCone.position.y = yConeBot + coneH * 0.45;
  g.add(cone, apexFlange, dregsCone);

  const cutArc = Math.PI * 0.68;
  const permShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, cylH, 30, 1, true, cutArc / 2, Math.PI * 2 - cutArc),
    mats.stainless
  );
  permShell.position.y = yCylBot + cylH / 2;
  permShell.castShadow = true;
  const cutShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, cylH, 16, 1, true, -cutArc / 2, cutArc),
    mats.stainless
  );
  cutShell.position.y = yCylBot + cylH / 2;
  g.add(permShell, cutShell);

  // Heavy Bolted Top Tube-Sheet Flange + Internal Perforated Tube-Sheet + Bottom Retainer Grid + Vortex Ring
  const mainFlange = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.18, R + 0.18, 0.22, 30), mats.stainlessDark);
  mainFlange.position.y = yCylTop;
  const tubeSheet = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.04, R - 0.04, 0.14, 26), mats.stainlessBright);
  tubeSheet.position.y = yCylTop - 0.06;
  const retainerRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.26, 0.045, 8, 24), mats.stainlessBright);
  retainerRing.rotation.x = Math.PI / 2;
  retainerRing.position.y = yCylBot + 0.68;
  const vortexRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.18, 0.095, 10, 26), mats.stainlessDark);
  vortexRing.rotation.x = Math.PI / 2;
  vortexRing.position.y = yCylBot + 0.35;
  g.add(mainFlange, tubeSheet, retainerRing, vortexRing);

  // Ellipsoidal Upper Clean Filtrate Dome + Pneumatic Diaphragm Backpulse Valve + Lifting Lugs
  const domeH = 1.05;
  const topDome = new THREE.Mesh(
    new THREE.SphereGeometry(R, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.stainlessBright
  );
  topDome.scale.y = domeH / R;
  topDome.position.y = yCylTop + 0.08;
  topDome.castShadow = true;
  const cleanPool = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.12, R - 0.12, 0.35, 22), mats.fluidGreenLiquor);
  cleanPool.position.y = yCylTop + 0.22;
  // Dome lifting bail + flanged crown nozzle
  const crownBail = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 14, Math.PI), mats.safetyYellow);
  crownBail.position.set(0, yCylTop + domeH + 0.08, 0);
  g.add(topDome, cleanPool, crownBail);

  if (cad) {
    cad.addPRS('controlValve', mats.andritzBlue, [pos.x + 0.55, yCylTop + domeH + 0.18, pos.z], [0, 0, 0], [0.85, 0.85, 0.85], 1);
  }

  // 37 instanced tubular filter socks + stainless top clamp collars!
  const sockGeo = new THREE.CylinderGeometry(0.085, 0.085, cylH * 0.84, 8);
  const collarGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.14, 8);
  const sockCoords = [[0, 0]];
  for (let ring = 1; ring <= 3; ring++) {
    const rr = ring * 0.35;
    const count = ring * 6;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      sockCoords.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
  }
  const sockIM = new THREE.InstancedMesh(sockGeo, mats.filterSock, sockCoords.length);
  const collarIM = new THREE.InstancedMesh(collarGeo, mats.stainlessDark, sockCoords.length);
  const d = new THREE.Object3D();
  sockCoords.forEach(([sx, sz], i) => {
    d.position.set(sx, yCylBot + cylH * 0.54, sz);
    d.updateMatrix();
    sockIM.setMatrixAt(i, d.matrix);
    d.position.set(sx, yCylTop - 0.14, sz);
    d.updateMatrix();
    collarIM.setMatrixAt(i, d.matrix);
  });
  sockIM.instanceMatrix.needsUpdate = true;
  collarIM.instanceMatrix.needsUpdate = true;
  g.add(sockIM, collarIM);

  const crossflowVol = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.08, R - 0.08, cylH * 0.88, 22),
    new THREE.MeshStandardMaterial({
      color: 0x145338, roughness: 0.25, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide,
    })
  );
  crossflowVol.position.y = yCylBot + cylH * 0.46;
  const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.16, 0.045, 8, 24), mats.sprayCyan);
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.y = yCylBot + 1.0;
  g.add(crossflowVol, pulseRing);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 0.58),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, 'LIMEGREEN X-FILTER', '#0f5132', '#ffffff'), roughness: 0.4 })
  );
  sign.position.set(0, 0.35, R + 0.06);
  cutShell.add(sign);

  return {
    tag,
    group: g,
    setCutaway(open) { cutShell.visible = !open; },
    update(_dt, time, mode) {
      const isBackpulse = mode === 'backpulse';
      const speed = isBackpulse ? -1.4 : 0.9;
      const frac = ((time * speed) % 1 + 1) % 1;
      pulseRing.position.y = yCylBot + 0.35 + frac * (cylH - 0.7);
      pulseRing.material = isBackpulse ? mats.hpSprayCyan : mats.fluidGreenLiquor;
    },
  };
}

export function buildXF051XFilters(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'XF-051A/B';

  const xfA = createXFilterVessel('XF-051A', POS.XF051A, mats, cad);
  const xfB = createXFilterVessel('XF-051B', POS.XF051B, mats, cad);
  root.add(xfA.group, xfB.group);

  // Overhead Yellow Monorail Jib Beam + Traveling Electric Chain Hoist Trolley + Hook!
  const monoY = ELEV.XFILTER_DECK + 2.4;
  const monoBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 9.6), mats.safetyYellow);
  monoBeam.position.set(POS.XF051A.x, monoY, -10.2);
  root.add(monoBeam);
  for (const mz of [-14.8, -5.6]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.5, 0.24), mats.structuralSteel);
    col.position.set(POS.XF051A.x, ELEV.XFILTER_DECK + 1.25, mz);
    root.add(col);
  }
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.62), mats.andritzBlue);
  trolley.position.set(POS.XF051A.x, monoY - 0.36, -8.2);
  const chainRope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.35, 6), mats.stainlessBright);
  chainRope.position.set(POS.XF051A.x, monoY - 1.15, -8.2);
  const sheave = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.16), mats.hazardStripe || mats.safetyYellow);
  sheave.position.set(POS.XF051A.x, monoY - 1.85, -8.2);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12, Math.PI * 1.4), mats.stainlessBright);
  hook.position.set(POS.XF051A.x, monoY - 2.06, -8.2);
  root.add(trolley, chainRope, sheave, hook);

  // Upgraded Dished-Head Auxiliary Vessels with Legs, Flanged Nozzles & Level Gauges
  root.add(
    createSmallTank('V-051', 'GL FILTRATE', POS.V051, mats.stainless, mats, false, cad),
    createSmallTank('V-052', '6 BAR PULSE AIR', POS.V052, mats.andritzBlue, mats, false, cad),
    createSmallTank('TK-056', 'X-FILT ACID CIP', POS.TK056, mats.safetyYellow, mats, true, cad),
    createSkidPump(POS.P051A, mats.pipeRawGreenLiquor, mats, 0, cad),
    createSkidPump(POS.P051B, mats.pipeRawGreenLiquor, mats, 0, cad)
  );

  if (cad) {
    for (const xp of [POS.XF051A, POS.XF051B]) {
      const boltR = xp.r + 0.10;
      for (let b = 0; b < 24; b++) {
        const a = (b / 24) * Math.PI * 2;
        cad.addPRS('hexBolt', mats.stainlessBright, [xp.x + Math.cos(a) * boltR, 8.00, xp.z + Math.sin(a) * boltR], [0, 0, 0], [0.022, 0.042, 0.022], 0);
      }
      cad.addTube([xp.x - xp.r - 0.18, 7.6, xp.z], [xp.x - xp.r - 0.18, 9.45, xp.z], 0.065, mats.andritzBlue, 1);
      cad.addTube([xp.x - xp.r - 0.18, 9.40, xp.z], [xp.x, 9.40, xp.z], 0.055, mats.andritzBlue, 1);
      cad.addPRS('pressureGauge', mats.stainlessBright, [xp.x - 0.55, 9.15, xp.z + 0.35], [0, 0, 0], [0.95, 0.95, 0.95], 0);
      cad.addPRS('unitCyl', mats.gaugeFace, [xp.x + 1.15, 9.20, xp.z], [0, 0, Math.PI / 2], [0.11, 0.34, 0.11], 0);
    }
  }

  return {
    root,
    setCutaway(open) { xfA.setCutaway(open); xfB.setCutaway(open); },
    update(dt, time, simState) {
      xfA.update(dt, time, simState.xfAMode);
      xfB.update(dt, time, simState.xfBMode);
    },
  };
}
