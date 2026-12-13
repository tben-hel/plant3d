import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { createCentrifugalPump } from './_shared.js';

function createVerticalVessel(tag, sub, pos, shellMat, accentMat, mats, opts = {}) {
  const { hasAgitator = false, isCycloneSep = false } = opts;
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, pos.y, pos.z);

  const R = pos.r, H = pos.h;
  const legH = 0.65;
  const bodyH = H - R;
  const bodyCenterY = legH + bodyH / 2 + R * 0.35;

  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const lx = Math.cos(a) * (R * 0.82), lz = Math.sin(a) * (R * 0.82);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, legH + 0.35, 8), mats.saddleBlue);
    leg.position.set(lx, (legH + 0.35) / 2, lz);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.24), mats.stainlessDark);
    pad.position.set(lx, 0.022, lz);
    g.add(leg, pad);
  }

  let cutPanel = null;
  let rotor = null;

  if (isCycloneSep || hasAgitator) {
    // Split vessel shell exposing cutaway internals facing +Z roadway!
    const cutArc = Math.PI * 0.65;
    const bodyPerm = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, bodyH, 24, 1, true, cutArc / 2, Math.PI * 2 - cutArc),
      shellMat
    );
    bodyPerm.position.y = bodyCenterY;
    bodyPerm.castShadow = true;
    g.add(bodyPerm);

    cutPanel = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, bodyH, 12, 1, true, -cutArc / 2, cutArc),
      shellMat
    );
    cutPanel.position.y = bodyCenterY;
    g.add(cutPanel);

    const pool = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.10, R - 0.10, bodyH * 0.56, 18), accentMat);
    pool.position.y = legH + R * 0.35 + bodyH * 0.28;
    g.add(pool);

    if (isCycloneSep) {
      // WL Filtrate/Gas Cyclone Separator Internals: Central Vortex Finder + Deflector + Wire-Mesh Demister Pad!
      const vortexFinder = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.28, R * 0.28, bodyH * 0.62, 14), mats.stainlessBright);
      vortexFinder.position.y = legH + R * 0.35 + bodyH * 0.72;
      const deflector = new THREE.Mesh(new THREE.TorusGeometry(R * 0.68, 0.06, 8, 18), mats.stainlessDark);
      deflector.rotation.x = Math.PI / 2;
      deflector.position.y = bodyCenterY + 0.25;
      const demister = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.12, R - 0.12, 0.16, 18), mats.grating);
      demister.position.y = legH + R * 0.35 + bodyH * 0.88;
      g.add(vortexFinder, deflector, demister);
    }

    if (hasAgitator) {
      // Lime Mud Repulper Internals: 4 Wall Baffles + Bridge-Mounted Helical Drive + Spinning Paddle Rotor!
      for (let b = 0; b < 4; b++) {
        const ba = b * (Math.PI / 2) + Math.PI / 4;
        const baf = new THREE.Mesh(new THREE.BoxGeometry(0.14, bodyH * 0.80, 0.04), mats.stainlessDark);
        baf.position.set(Math.sin(ba) * (R - 0.16), bodyCenterY, Math.cos(ba) * (R - 0.16));
        baf.rotation.y = ba + Math.PI / 2;
        g.add(baf);
      }
      const agBridge = new THREE.Mesh(new THREE.BoxGeometry(R * 2.15, 0.14, 0.32), mats.structuralSteel);
      agBridge.position.y = legH + H - 0.10;
      const ag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.42), mats.andritzBlue);
      ag.position.y = legH + H + 0.22;
      g.add(agBridge, ag);
      rotor = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, bodyH + 0.4, 10), mats.stainlessBright);
      shaft.position.y = bodyCenterY + 0.15;
      rotor.add(shaft);
      for (const py of [bodyCenterY - 0.45, bodyCenterY + 0.15]) {
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(R * 1.45, 0.22, 0.05), mats.stainlessBright);
        b1.position.y = py;
        b1.rotation.x = 0.55;
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, R * 1.45), mats.stainlessBright);
        b2.position.y = py;
        b2.rotation.z = 0.55;
        rotor.add(b1, b2);
      }
      g.add(rotor);
    }
  } else {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, bodyH, 22), shellMat);
    body.position.y = bodyCenterY;
    body.castShadow = true;
    g.add(body);
  }

  const capTop = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), shellMat);
  capTop.scale.y = 0.45;
  capTop.position.y = legH + H - R * 0.65;
  g.add(capTop);

  const capBot = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), shellMat);
  capBot.scale.y = 0.45;
  capBot.position.y = legH + R * 0.35;
  g.add(capBot);

  const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, bodyH * 0.65, 8), accentMat);
  sg.position.set(R * 0.65, bodyCenterY, R * 0.85);
  g.add(sg);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.38),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, sub, '#1e3a5f', '#ffffff'), roughness: 0.4 })
  );
  if (cutPanel) {
    sign.position.set(0, 0.15, R + 0.05);
    cutPanel.add(sign);
  } else {
    sign.position.set(0, bodyCenterY, R + 0.05);
    g.add(sign);
  }

  return { group: g, cutPanel, rotor };
}

export function buildFilterAuxiliaries(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'Area400_FilterAuxiliaries';

  const v402a = createVerticalVessel('V-402A', 'WL CYCLONE SEP', POS.V402A, mats.stainless, mats.fluidWhiteLiquor, mats, { isCycloneSep: true });
  const v402b = createVerticalVessel('V-402B', 'WL CYCLONE SEP', POS.V402B, mats.stainless, mats.fluidWhiteLiquor, mats, { isCycloneSep: true });

  const xAxis = new THREE.Vector3(1, 0, 0);
  const upAxis = new THREE.Vector3(0, 1, 0);
  for (const [vp, fp] of [[POS.V402A, POS.FL401A], [POS.V402B, POS.FL401B]]) {
    const wlY = ELEV.FILTER_FLOOR + 1.30;
    const flOutX = fp.x - 2.95;
    const wlHorizLen = Math.abs(flOutX - vp.x);
    const wlHoriz = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, wlHorizLen, 12), mats.pipeWhiteLiquor);
    wlHoriz.rotation.z = Math.PI / 2;
    wlHoriz.position.set((flOutX + vp.x) / 2, wlY, vp.z);
    const wlElbow = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), mats.pipeWhiteLiquor);
    wlElbow.position.set(vp.x, wlY, vp.z);
    const dropH = wlY - (vp.h + 0.35);
    const dropPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, dropH, 12), mats.pipeWhiteLiquor);
    dropPipe.position.set(vp.x, vp.h + 0.35 + dropH / 2, vp.z);
    root.add(wlHoriz, wlElbow, dropPipe);

    const gasY = ELEV.FILTER_FLOOR + 2.65;
    const gasRiseH = gasY - (vp.h + 0.35);
    const gasReturn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, gasRiseH, 10), mats.pipeAir);
    gasReturn.position.set(vp.x + 0.55, vp.h + 0.35 + gasRiseH / 2, vp.z);
    const gasTargetX = fp.x - 1.65;
    const gasHorizLen = Math.abs(gasTargetX - (vp.x + 0.55));
    const gasHoriz = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, gasHorizLen, 10), mats.pipeAir);
    gasHoriz.rotation.z = Math.PI / 2;
    gasHoriz.position.set((gasTargetX + vp.x + 0.55) / 2, gasY, vp.z);
    const gasElbow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), mats.pipeAir);
    gasElbow.position.set(vp.x + 0.55, gasY, vp.z);
    root.add(gasReturn, gasHoriz, gasElbow);

    if (cad) {
      cad.addBoltedFlange(new THREE.Vector3(vp.x, vp.h + 0.55, vp.z), upAxis, 0.18, mats, 8);
      cad.addBoltedFlange(new THREE.Vector3((flOutX + vp.x) / 2, wlY, vp.z), xAxis, 0.17, mats, 8);
      // Red/White Magnetic Flap Level Gauge (LG-402A/B) on vessel side (1-5 cm detail!)
      cad.addTube([vp.x - vp.r - 0.14, 1.1, vp.z], [vp.x - vp.r - 0.14, 3.3, vp.z], 0.036, mats.stainlessBright, 1);
      cad.addPRS('unitBox', mats.estopRed, [vp.x - vp.r - 0.18, 1.7, vp.z], [0, 0, 0], [0.02, 1.0, 0.05], 0);
      cad.addPRS('unitBox', mats.gaugeFace, [vp.x - vp.r - 0.18, 2.7, vp.z], [0, 0, 0], [0.02, 0.95, 0.05], 0);
      cad.addPRS('pressureGauge', mats.stainlessBright, [vp.x + 0.55, vp.h + 0.65, vp.z + 0.25], [0, 0, 0], [0.85, 0.85, 0.85], 0);
    }
  }

  const tk404a = createVerticalVessel('TK-404A', 'MUD REPULPER', POS.TK404A, mats.stainless, mats.fluidLimeMud, mats, { hasAgitator: true });
  const tk404b = createVerticalVessel('TK-404B', 'MUD REPULPER', POS.TK404B, mats.stainless, mats.fluidLimeMud, mats, { hasAgitator: true });

  for (const tp of [POS.TK404A, POS.TK404B]) {
    const chuteH = (ELEV.FILTER_FLOOR + 0.35) - (tp.h + 0.35);
    const mudChute = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, chuteH, 12), mats.stainlessDark);
    mudChute.position.set(tp.x, tp.h + 0.35 + chuteH / 2, tp.z);
    root.add(mudChute);
    if (cad) {
      cad.addBoltedFlange(new THREE.Vector3(tp.x, tp.h + 0.65, tp.z), upAxis, 0.28, mats, 8);
    }
  }

  const v401 = createVerticalVessel('V-401', 'AIR RECEIVER', POS.V401, mats.andritzBlue, mats.pipeAir, mats);
  for (const bz of [-5.2, -8.2]) {
    const bSkid = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.86), mats.structuralSteel);
    bSkid.position.set(POS.V401.x - 0.35, 0.06, bz);
    const blower = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.62), mats.andritzBlueDark);
    blower.position.set(POS.V401.x + 0.08, 0.52, bz);
    const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.85, 14), mats.stainlessDark);
    silencer.position.set(POS.V401.x + 0.08, 1.24, bz);
    const bGuard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.52), mats.safetyYellow);
    bGuard.position.set(POS.V401.x - 0.34, 0.52, bz);
    root.add(bSkid, blower, silencer, bGuard);
    if (cad) {
      cad.addPRS('finnedMotor', mats.andritzBlue, [POS.V401.x - 0.85, 0.52, bz], [0, 0, 0], [0.85, 0.85, 0.85], 1);
    }
  }
  if (cad) {
    cad.addPRS('pressureGauge', mats.brass, [POS.V401.x, POS.V401.h + 0.55, POS.V401.z + 0.4], [0, 0, 0], [0.95, 0.95, 0.95], 0);
    cad.addPRS('controlValve', mats.safetyYellow, [POS.V401.x, POS.V401.h + 0.62, POS.V401.z - 0.32], [0, 0, 0], [0.55, 0.55, 0.55], 1);
    for (const tp of [POS.TK404A, POS.TK404B]) {
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [tp.x + 0.55, 0.65 + tp.h + 0.25, tp.z], [0, 0, 0], [0.72, 0.72, 0.72], 1);
    }
  }

  const tk402 = createVerticalVessel('TK-402', 'WASH WATER', POS.TK402, mats.stainless, mats.pipeWashWater, mats);
  const tk403 = createVerticalVessel('TK-403', 'ACID CIP', POS.TK403, mats.safetyYellow, mats.pumpRed, mats);

  root.add(
    v402a.group, v402b.group, tk404a.group, tk404b.group, v401.group, tk402.group, tk403.group,
    createCentrifugalPump(mats, true, mats.andritzBlue, cad, POS.P404A, 0),
    createCentrifugalPump(mats, true, mats.andritzBlue, cad, POS.P404B, 0),
    createCentrifugalPump(mats, false, mats.pipeWashWater, cad, POS.P402, Math.PI / 2)
  );

  const cutTargets = [v402a.cutPanel, v402b.cutPanel, tk404a.cutPanel, tk404b.cutPanel].filter(Boolean);
  const rotors = [tk404a.rotor, tk404b.rotor].filter(Boolean);

  return {
    root,
    setCutaway(open) {
      cutTargets.forEach(c => { c.visible = !open; });
    },
    update(dt) {
      rotors.forEach(r => { r.rotation.y += dt * 3.4; });
    },
  };
}
