import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { createCentrifugalPump } from './_shared.js';

function createCausticizerUnit(tag, pos, stageIdx, mats) {
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, 0, pos.z);

  const R = pos.r;
  const H = pos.h;
  const baseH = pos.y + 0.45; // stepped plinth for gravity cascade!

  // Concrete stepped pedestal plinth
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.28, R + 0.36, baseH, 28),
    mats.concreteDark
  );
  plinth.position.y = baseH / 2;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Split insulated shell (cutaway faces -Z toward central roadway so all 4 impellers & vortices are visible!)
  const cutFace = Math.PI; // -Z direction
  const cutArc = Math.PI * 0.65;
  const cutStart = cutFace - cutArc / 2;

  const permShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 32, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.aluminumClad
  );
  permShell.position.y = baseH + H / 2;
  permShell.castShadow = true;
  g.add(permShell);

  const cutShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 16, 1, true, cutStart, cutArc),
    mats.aluminumClad
  );
  cutShell.position.y = baseH + H / 2;
  cutShell.castShadow = true;
  g.add(cutShell);

  // Inner stainless liner & 4 vertical anti-swirl wall baffles
  const innerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.12, R - 0.12, H, 28, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.stainlessDark
  );
  innerShell.position.y = baseH + H / 2;
  g.add(innerShell);

  for (let b = 0; b < 4; b++) {
    const ba = b * (Math.PI / 2) + Math.PI / 4;
    const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.28, H * 0.85, 0.06), mats.stainless);
    baffle.position.set(Math.sin(ba) * (R - 0.26), baseH + H * 0.48, Math.cos(ba) * (R - 0.26));
    baffle.rotation.y = ba + Math.PI / 2;
    g.add(baffle);
  }

  // Top flat-coned cover ring + 2 external wind-girder stiffening bands matching permShell span
  const topRim = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.08, R + 0.10, 0.20, 32), mats.stainless);
  topRim.position.y = baseH + H + 0.08;
  g.add(topRim);
  for (const frac of [0.35, 0.70]) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.11, 32, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
      mats.stainlessDark
    );
    band.position.y = baseH + H * frac;
    g.add(band);
  }
  // Lower bolted DN600 maintenance manway on South side (+Z)
  const mw = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 16), mats.stainlessDark);
  mw.rotation.x = Math.PI / 2;
  mw.position.set(0, baseH + 1.15, R + 0.10);
  g.add(mw);

  // Top bridge-mounted Helical-Bevel Vertical Agitator Drive (AG-30x) + Mechanical Seal Lantern + Coupling Guard
  const driveY = ELEV.CAUST_BRIDGE + 0.42;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.52, 14), mats.saddleBlue);
  lantern.position.y = driveY - 0.56;
  const gear = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.82, 0.78), mats.andritzBlue);
  gear.position.y = driveY;
  gear.castShadow = true;
  const cpl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.28), mats.safetyYellow);
  cpl.position.set(0.56, driveY + 0.16, 0);
  g.add(lantern, gear, cpl);

  // Rotating vertical agitator shaft + dual 4-blade pitched-blade turbine impellers!
  const rotor = new THREE.Group();
  const shaftLen = driveY - (baseH + 0.7);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, shaftLen, 12), mats.stainlessBright);
  shaft.position.y = baseH + 0.7 + shaftLen / 2;
  rotor.add(shaft);

  for (const impY of [baseH + 1.7, baseH + 4.2]) {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 12), mats.stainlessDark);
    hub.position.y = impY;
    rotor.add(hub);
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(R * 0.62, 0.34, 0.05), mats.stainlessBright);
      blade.position.set(Math.cos(a) * R * 0.36, impY, Math.sin(a) * R * 0.36);
      blade.rotation.y = -a;
      blade.rotation.x = 0.68; // 45-deg pitched axial pumping turbine
      rotor.add(blade);
    }
  }
  g.add(rotor);

  // Internal anti-short-circuiting feed downcomer pipe + bottom shaft steady-bearing spider
  const downcomer = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, H * 0.72, 10), mats.stainlessDark);
  downcomer.position.set(-R * 0.55, baseH + H * 0.54, 0.35);
  const steadyRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 14), mats.stainlessDark);
  steadyRing.rotation.x = Math.PI / 2;
  steadyRing.position.y = baseH + 0.68;
  g.add(downcomer, steadyRing);

  // Progressively whiter/brighter lime milk slurry as Ca(OH)2 + Na2CO3 -> CaCO3 progresses R-301 -> R-304!
  const progress = stageIdx / 3;
  const col = new THREE.Color(0xc5dfd4).lerp(new THREE.Color(0xeae9e0), progress);
  const slurryMat = new THREE.MeshStandardMaterial({
    color: col,
    roughness: 0.26,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const liqH = H * 0.80;
  const slurry = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.16, R - 0.16, liqH, 24), slurryMat);
  slurry.position.y = baseH + liqH / 2 + 0.05;
  g.add(slurry);

  // Tag sign flush on front panel facing roadway (-Z, relative to cutShell center!)
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.72),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture(tag, `CAUSTICIZER #${stageIdx + 1} · 209 m³`, '#1d4ed8', '#ffffff'),
      roughness: 0.4,
    })
  );
  sign.position.set(0, H * 0.22, -R - 0.05);
  sign.rotation.y = Math.PI;
  cutShell.add(sign);

  return {
    tag,
    group: g,
    rotor,
    setCutaway(open) {
      cutShell.visible = !open;
    },
  };
}

export function buildCausticizerTrain(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'CausticizerTrain';

  const specs = [
    ['R-301', POS.R301],
    ['R-302', POS.R302],
    ['R-303', POS.R303],
    ['R-304', POS.R304],
  ];
  const units = specs.map(([tag, pos], idx) => {
    const u = createCausticizerUnit(tag, pos, idx, mats);
    root.add(u.group);
    return u;
  });

  // Sloped Gravity-Overflow Insulated Launders connecting R-301 -> R-302 -> R-303 -> R-304
  const xAxis = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < specs.length - 1; i++) {
    const a = specs[i][1];
    const b = specs[i + 1][1];
    const yA = a.y + 0.45 + a.h * 0.84;
    const yB = b.y + 0.45 + b.h * 0.80;
    const dx = b.x - a.x;
    const dy = yB - yA;
    const len = Math.hypot(dx - 3.9, dy);

    const launder = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, len, 14), mats.pipeLimeMilk);
    launder.position.set((a.x + b.x) / 2, (yA + yB) / 2, a.z - 0.65);
    launder.rotation.z = Math.PI / 2 + Math.atan2(dy, dx - 3.9);
    launder.castShadow = true;
    root.add(launder);

    const mx = (a.x + b.x) / 2, my = (yA + yB) / 2, mz = a.z - 0.65;
    if (cad) {
      // Real pneumatic Knife-Gate Valve + PN16 bolted flanges + bolted cleanout weir box!
      cad.addPRS('knifeGate', mats.stainlessDark, [mx, my, mz], [0, 0, 0], [1.15, 1.15, 1.15], 1);
      cad.addBoltedFlange(new THREE.Vector3(mx - 0.25, my, mz), xAxis, 0.24, mats, 8);
      cad.addBoltedFlange(new THREE.Vector3(mx + 0.25, my, mz), xAxis, 0.24, mats, 8);
      // Overflow weir sampling box with bolted hatch on outlet side
      cad.addPRS('unitBox', mats.stainless, [a.x + a.r + 0.12, yA, mz], [0, 0, 0], [0.46, 0.68, 0.66], 1);
    } else {
      const valve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.52), mats.andritzBlueDark);
      valve.position.set(mx, my + 0.22, mz);
      root.add(valve);
    }
  }

  // Rev 6 1-5 cm Causticizer Details: Finned TEFC Motors, Side Thermowells (TT-301..304) & R-304 Grab-Sample Cooling Coil!
  if (cad) {
    const zAxis = new THREE.Vector3(0, 0, 1);
    for (const [, pos] of specs) {
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [pos.x + 1.02, ELEV.CAUST_BRIDGE + 0.58, pos.z], [0, 0, 0], [0.98, 0.98, 0.98], 1);
      cad.addBoltedFlange(new THREE.Vector3(pos.x, pos.y + 1.60, pos.z + pos.r + 0.30), zAxis, 0.32, mats, 12);
      // Side flanged thermowell TT-30x + local temperature dial gauge (LOD0)
      cad.addTube([pos.x, pos.y + 3.2, pos.z - pos.r], [pos.x, pos.y + 3.2, pos.z - pos.r - 0.35], 0.025, mats.stainlessBright, 0);
      cad.addPRS('pressureGauge', mats.brass, [pos.x, pos.y + 3.2, pos.z - pos.r - 0.35], [0, Math.PI, 0], [0.85, 0.85, 0.85], 0);
    }
    // R-304 manual grab-sample valve + stainless sample cooler cylinder at operator level!
    const spX = POS.R304.x + POS.R304.r + 0.35, spZ = POS.R304.z - 1.2;
    cad.addPRS('unitCyl', mats.stainlessBright, [spX, 1.35, spZ], [0, 0, 0], [0.11, 0.42, 0.11], 1);
    cad.addTube([POS.R304.x + POS.R304.r, 1.55, spZ], [spX, 1.55, spZ], 0.016, mats.stainlessBright, 0);
    cad.addPRS('handwheel', mats.pumpRed, [spX - 0.14, 1.66, spZ], [0, 0, 0], [0.55, 0.55, 0.55], 0);
  }

  // Overhead Vapor Vent Header tying all 4 causticizers together and routing vapor back to VS-201 scrubber!
  const ventY = ELEV.CAUST_BRIDGE + 1.55;
  const ventMain = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 27.6, 14), mats.stainless);
  ventMain.rotation.z = Math.PI / 2;
  ventMain.position.set(-1.8, ventY, 12.6);
  root.add(ventMain);
  const ventToScrub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.9, 12), mats.stainless);
  ventToScrub.rotation.x = Math.PI / 2;
  ventToScrub.position.set(POS.VS201.x, ventY, 11.7);
  const ventDropScrub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 12), mats.stainless);
  ventDropScrub.position.set(POS.VS201.x, ventY + 1.1, POS.VS201.z + 0.55);
  root.add(ventToScrub, ventDropScrub);
  for (const [, pos] of specs) {
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, ventY - (pos.y + 0.45 + pos.h), 12), mats.stainless);
    drop.position.set(pos.x, (ventY + pos.y + 0.45 + pos.h) / 2, 12.6);
    root.add(drop);
  }

  root.add(
    createCentrifugalPump(mats, true, mats.pumpRed, cad, POS.P301A, Math.PI / 2),
    createCentrifugalPump(mats, true, mats.pumpRed, cad, POS.P301B, Math.PI / 2)
  );

  return {
    root,
    units,
    setCutaway(open) {
      units.forEach(u => u.setCutaway(open));
    },
    update(dt, rpmScale = 1) {
      units.forEach((u, idx) => {
        u.rotor.rotation.y += dt * (2.6 - idx * 0.15) * rpmScale;
      });
    },
  };
}
