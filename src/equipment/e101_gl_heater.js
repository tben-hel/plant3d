import * as THREE from 'three';
import { POS } from '../core/layout.js';

export function buildE101GLHeater(mats, cad = null) {
  const g = new THREE.Group();
  g.name = 'E-101';
  g.position.set(POS.E101.x, POS.E101.y, POS.E101.z);

  const shellPerm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 4.6, 24, 1, true, Math.PI * 0.35, Math.PI * 1.45),
    mats.stainless
  );
  shellPerm.rotation.z = Math.PI / 2;
  shellPerm.position.y = 1.45;
  shellPerm.castShadow = true;

  const shellCut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 4.6, 14, 1, true, -Math.PI * 0.20, Math.PI * 0.55),
    mats.stainless
  );
  shellCut.rotation.z = Math.PI / 2;
  shellCut.position.y = 1.45;
  g.add(shellPerm, shellCut);

  // 37 triangular-pitch Duplex 2205 tubes
  const tubeGeo = new THREE.CylinderGeometry(0.024, 0.024, 4.45, 8);
  tubeGeo.rotateZ(Math.PI / 2);
  const tCoords = [[0, 0]];
  for (let r = 1; r <= 3; r++) {
    const cnt = r * 6;
    for (let k = 0; k < cnt; k++) {
      const a = (k / cnt) * Math.PI * 2;
      tCoords.push([Math.cos(a) * r * 0.135, Math.sin(a) * r * 0.135]);
    }
  }
  const tubeIM = new THREE.InstancedMesh(tubeGeo, mats.tubeDuplex, tCoords.length);
  const d = new THREE.Object3D();
  tCoords.forEach(([ty, tz], i) => {
    d.position.set(0, 1.45 + ty, tz);
    d.updateMatrix();
    tubeIM.setMatrixAt(i, d.matrix);
  });
  tubeIM.instanceMatrix.needsUpdate = true;
  g.add(tubeIM);

  // Thick Drilled Duplex 2205 Tube-Sheets at both ends + 4 Brass Tie-Rods + 6 Segmental Baffles + Steam Impingement Plate
  for (const tsx of [-2.22, 2.22]) {
    const ts = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.08, 24), mats.tubeDuplex);
    ts.rotation.z = Math.PI / 2;
    ts.position.set(tsx, 1.45, 0);
    g.add(ts);
  }
  const impinge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.42), mats.stainlessBright);
  impinge.position.set(-0.9, 1.94, 0);
  g.add(impinge);

  for (const [ry, rz] of [[0.42, 0.15], [-0.42, 0.15], [0.42, -0.15], [-0.42, -0.15]]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 4.42, 6), mats.brass);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 1.45 + ry, rz);
    g.add(rod);
  }

  for (let b = 0; b < 6; b++) {
    const bx = -1.75 + b * 0.70;
    const baf = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.04, 16, 1, false, 0, Math.PI * 1.4), mats.brass);
    baf.rotation.z = Math.PI / 2;
    baf.rotation.x = (b % 2) * Math.PI;
    baf.position.set(bx, 1.45, 0);
    g.add(baf);
  }

  // Heavy Bolted Channel Bonnets + Lifting Lugs + Flanged GL Inlet/Outlet Nozzles
  for (const sx of [-2.3, 2.3]) {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 24), mats.stainlessDark);
    fl.rotation.z = Math.PI / 2;
    fl.position.set(sx, 1.45, 0);
    const bonnet = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 12), mats.stainless);
    bonnet.scale.set(0.58, 1, 1);
    bonnet.position.set(sx + (sx > 0 ? 0.08 : -0.08), 1.45, 0);
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI), mats.safetyYellow);
    lug.position.set(sx + (sx > 0 ? 0.14 : -0.14), 2.02, 0);
    g.add(fl, bonnet, lug);
  }

  // Curved Structural Cradle Saddles with Web Stiffener Ribs + Sliding Baseplates!
  for (const sx of [-1.4, 1.4]) {
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.18), mats.stainlessDark);
    basePlate.position.set(sx, 0.03, 0);
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.96), mats.saddleBlue);
    web.position.set(sx, 0.52, 0);
    for (const wz of [-0.42, 0, 0.42]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.94, 0.06), mats.saddleBlue);
      rib.position.set(sx, 0.52, wz);
      g.add(rib);
    }
    // Curved cradle collar embracing bottom 120 deg of shell
    const cradle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.61, 0.61, 0.34, 18, 1, true, Math.PI * 0.65, Math.PI * 0.70),
      mats.saddleBlue
    );
    cradle.rotation.z = Math.PI / 2;
    cradle.position.set(sx, 1.45, 0);
    g.add(basePlate, web, cradle);
  }

  // Top Flanged LP Steam Nozzle + Real TCV-101 Pneumatic Diaphragm Control Valve (via CAD!)
  const steamNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.48, 12), mats.pipeSteam);
  steamNoz.position.set(-0.9, 2.15, 0);
  const steamFl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.06, 14), mats.stainlessDark);
  steamFl.position.set(-0.9, 2.38, 0);
  g.add(steamNoz, steamFl);

  // V-101 Condensate Flash Pot & Steam Trap Skid (Dished Heads + Legs + Y-Strainer + Sight Glass!)
  const vGrp = new THREE.Group();
  vGrp.position.set(1.2, 0, 0.62);
  const trapBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 16), mats.stainlessDark);
  trapBody.position.y = 0.56;
  const trapTop = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.stainless);
  trapTop.scale.y = 0.45;
  trapTop.position.y = 0.87;
  const trapBot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats.stainless);
  trapBot.scale.y = 0.45;
  trapBot.position.y = 0.25;
  const trapLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 10), mats.structuralSteel);
  trapLeg.position.y = 0.12;
  const trapGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), mats.gaugeFace);
  trapGlass.position.set(0.26, 0.56, 0);
  const trapConn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.68, 8), mats.pipeSteam);
  trapConn.rotation.x = Math.PI / 2;
  trapConn.position.set(0, 0.78, -0.34);
  const yStrain = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.22, 8), mats.brass);
  yStrain.rotation.x = Math.PI / 4;
  yStrain.position.set(0, 0.68, -0.34);
  vGrp.add(trapBody, trapTop, trapBot, trapLeg, trapGlass, trapConn, yStrain);
  g.add(vGrp);

  if (cad) {
    const xAxis = new THREE.Vector3(1, 0, 0);
    const yAxis = new THREE.Vector3(0, 1, 0);
    for (const sx of [-2.3, 2.3]) {
      cad.addBoltedFlange(new THREE.Vector3(POS.E101.x + sx, 1.45, POS.E101.z), xAxis, 0.48, mats, 16);
      cad.addPRS('pressureGauge', mats.stainlessBright, [POS.E101.x + sx * 0.75, 2.02, POS.E101.z], [0, 0, 0], [0.9, 0.9, 0.9], 0);
    }
    // Real Pneumatic Diaphragm Control Valve TCV-101 with bonnet, yoke, diaphragm dome & HART positioner!
    cad.addPRS('controlValve', mats.safetyGreen, [POS.E101.x - 0.9, 2.62, POS.E101.z], [0, 0, 0], [0.95, 0.95, 0.95], 1);
    cad.addBoltedFlange(new THREE.Vector3(POS.E101.x - 0.9, 2.38, POS.E101.z), yAxis, 0.14, mats, 8);
    // Saddle baseplate anchor bolts
    for (const sx of [-1.4, 1.4]) {
      for (const dz of [-0.46, 0.46]) {
        cad.addPRS('hexBolt', mats.stainlessBright, [POS.E101.x + sx, 0.06, POS.E101.z + dz], [0, 0, 0], [0.022, 0.032, 0.022], 0);
      }
    }
  }

  return {
    root: g,
    setCutaway(open) { shellCut.visible = !open; },
    update() {},
  };
}
