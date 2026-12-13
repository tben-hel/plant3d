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
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, legH + 0.35, 8), mats.saddleBlue);
    leg.position.set(Math.cos(a) * (R * 0.82), (legH + 0.35) / 2, Math.sin(a) * (R * 0.82));
    g.add(leg);
  }

  let cutPanel = null;
  let rotor = null;

  if (isCycloneSep || hasAgitator) {
    // Split vessel shell exposing cutaway internals facing +Z roadway!
    const cutArc = Math.PI * 0.65;
    const bodyPerm = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, bodyH, 22, 1, true, cutArc / 2, Math.PI * 2 - cutArc),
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

    // Internal fluid pool
    const pool = new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.10, R - 0.10, bodyH * 0.56, 18),
      accentMat
    );
    pool.position.y = legH + R * 0.35 + bodyH * 0.28;
    g.add(pool);

    if (isCycloneSep) {
      // WL Filtrate/Gas Cyclone Separator Internals: Central Vortex Finder Pipe + Tangential Deflector Baffle!
      const vortexFinder = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.28, R * 0.28, bodyH * 0.62, 12), mats.stainlessBright);
      vortexFinder.position.y = legH + R * 0.35 + bodyH * 0.72;
      const deflector = new THREE.Mesh(new THREE.TorusGeometry(R * 0.68, 0.06, 8, 18), mats.stainlessDark);
      deflector.rotation.x = Math.PI / 2;
      deflector.position.y = bodyCenterY + 0.25;
      g.add(vortexFinder, deflector);
    }

    if (hasAgitator) {
      // Lime Mud Repulper Internals: Spinning Stainless Shaft & 4-Blade Paddle Impeller!
      const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.72, 12), mats.andritzBlue);
      ag.position.y = legH + H + 0.15;
      g.add(ag);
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
    const blower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.72), mats.andritzBlueDark);
    blower.position.set(POS.V401.x, 0.55, bz);
    root.add(blower);
    if (cad) {
      cad.addPRS('finnedMotor', mats.andritzBlue, [POS.V401.x - 0.85, 0.55, bz], [0, 0, 0], [0.85, 0.85, 0.85], 1);
    }
  }
  if (cad) {
    cad.addPRS('pressureGauge', mats.brass, [POS.V401.x, POS.V401.h + 0.55, POS.V401.z + 0.4], [0, 0, 0], [0.95, 0.95, 0.95], 0);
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
