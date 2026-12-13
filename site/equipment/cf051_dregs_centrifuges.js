import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder, createSmallTank, createSkidPump } from './_shared.js';

function createDecanterCentrifuge(tag, sub, pos, mats, cad = null) {
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, pos.y, pos.z);

  // Heavy painted steel vibration-isolated skid baseplate + side stiffener channels
  const skid = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 1.55), mats.saddleBlue);
  skid.position.y = 0.20;
  skid.castShadow = true;
  g.add(skid);

  // Twin pillow-block bearing pedestals with bolted split caps & lube fittings
  for (const px of [-1.45, 1.35]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 1.12), mats.andritzBlueDark);
    ped.position.set(px, 0.85, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 14), mats.stainlessDark);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(px, 1.32, 0);
    g.add(ped, cap);
  }

  const yAxis = 1.32, cR = 0.62, cLen = 2.65;
  const casingLower = new THREE.Mesh(
    new THREE.CylinderGeometry(cR, cR, cLen, 22, 1, true, Math.PI * 0.55, Math.PI * 1.15),
    mats.stainless
  );
  casingLower.rotation.z = Math.PI / 2;
  casingLower.position.set(-0.05, yAxis, 0);
  // Horizontal bolted split-flange rim along decanter hood
  for (const sz of [-cR - 0.04, cR + 0.04]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(cLen + 0.06, 0.08, 0.10), mats.stainlessDark);
    rim.position.set(-0.05, yAxis, sz);
    g.add(rim);
  }
  const casingUpperCut = new THREE.Mesh(
    new THREE.CylinderGeometry(cR, cR, cLen, 16, 1, true, -Math.PI * 0.30, Math.PI * 0.85),
    mats.stainlessBright
  );
  casingUpperCut.rotation.z = Math.PI / 2;
  casingUpperCut.position.set(-0.05, yAxis, 0);
  casingUpperCut.castShadow = true;
  // Lifting eyes on hinged upper hood
  for (const lx of [-0.75, 0.65]) {
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 12), mats.safetyYellow);
    lug.position.set(lx, yAxis + cR + 0.05, 0);
    casingUpperCut.add(lug);
  }
  g.add(casingLower, casingUpperCut);

  // Rotating Cylindrical-Conical Bowl + True Helical Scroll Ribbon Flights!
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(-0.05, yAxis, 0);

  const bowlCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.45, 20, 1, true), mats.stainlessDark);
  bowlCyl.rotation.z = Math.PI / 2;
  bowlCyl.position.x = 0.45;
  const bowlCone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.44, 0.98, 20, 1, true), mats.stainlessDark);
  bowlCone.rotation.z = Math.PI / 2;
  bowlCone.position.x = -0.76;
  const scrollShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.35, 12), mats.stainlessBright);
  scrollShaft.rotation.z = Math.PI / 2;
  bowlGroup.add(bowlCyl, bowlCone, scrollShaft);

  // Continuous helical scroll ribbon curve around the shaft
  const helixPts = [];
  const turns = 7.5;
  for (let i = 0; i <= 75; i++) {
    const f = i / 75;
    const fx = -1.16 + f * 2.28;
    const fr = fx < -0.25 ? 0.22 + ((fx + 1.25) / 1.0) * 0.19 : 0.40;
    const a = f * Math.PI * 2 * turns;
    helixPts.push(new THREE.Vector3(fx, Math.cos(a) * fr, Math.sin(a) * fr));
  }
  const scrollHelix = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 84, 0.035, 6, false),
    mats.dregsCake
  );
  bowlGroup.add(scrollHelix);
  g.add(bowlGroup);

  const feedLance = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 8), mats.pipeDregs);
  feedLance.rotation.z = Math.PI / 2;
  feedLance.position.set(0.65, yAxis, 0);
  const weirPlate = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), mats.safetyYellow);
  weirPlate.rotation.y = Math.PI / 2;
  weirPlate.position.set(1.12, yAxis, 0);
  const beltGuard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, 0.88), mats.safetyYellow);
  beltGuard.position.set(1.72, 1.12, 0.28);
  const backdrive = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.62, 16), mats.andritzBlue);
  backdrive.rotation.z = Math.PI / 2;
  backdrive.position.set(-1.92, yAxis, 0);
  const bdFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 16), mats.stainlessDark);
  bdFlange.rotation.z = Math.PI / 2;
  bdFlange.position.set(-1.65, yAxis, 0);
  const cakeChute = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.72), mats.stainlessDark);
  cakeChute.position.set(-1.05, 0.25, 0);
  const liqBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.78), mats.stainless);
  liqBox.position.set(0.95, 0.55, 0);
  g.add(feedLance, weirPlate, beltGuard, backdrive, bdFlange, cakeChute, liqBox);

  if (cad) {
    cad.addPRS('finnedMotor', mats.andritzBlue, [pos.x + 1.75, pos.y + 0.86, pos.z + 0.56], [0, 0, 0], [1.05, 1.05, 1.05], 1);
  } else {
    const mainMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 16), mats.andritzBlue);
    mainMotor.rotation.z = Math.PI / 2;
    mainMotor.position.set(1.75, 0.86, 0.56);
    g.add(mainMotor);
  }

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.56),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, sub, '#1e3a5f', '#ffffff'), roughness: 0.4 })
  );
  sign.position.set(0, yAxis + 0.82, -0.05);
  sign.rotation.y = Math.PI;
  g.add(sign);

  return {
    tag,
    group: g,
    setCutaway(open) { casingUpperCut.visible = !open; },
    update(dt) { bowlGroup.rotation.x += dt * 9.5; },
  };
}

export function buildCF051DregsCentrifuges(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'CF-051A/B';

  const cfA = createDecanterCentrifuge('CF-051A', 'PHASE 1 DEWATER', POS.CF051A, mats, cad);
  const cfB = createDecanterCentrifuge('CF-051B', 'PHASE 2 WASH/DRY', POS.CF051B, mats, cad);
  root.add(cfA.group, cfB.group);

  addLinkCylinder(root, [POS.CF051A.x - 1.05, ELEV.CENTRIFUGE_DECK - 0.15, POS.CF051A.z], [POS.TK053.x + 0.35, POS.TK053.h + 0.25, POS.TK053.z], 0.24, 0.28, mats.stainlessDark);
  addLinkCylinder(root, [POS.CF051B.x - 1.05, ELEV.CENTRIFUGE_DECK - 0.15, POS.CF051B.z], [POS.SK051.x + 0.20, 1.45, POS.SK051.z], 0.24, 0.30, mats.stainlessDark);

  // Upgraded Dished-Head Ground-Floor Dregs Tanks with Legs, Agitator Bridges & Level Gauges
  root.add(
    createSmallTank('TK-052', 'DREGS FEED', POS.TK052, mats.stainlessDark, mats, true, cad),
    createSmallTank('TK-053', 'STAGE 1/2 WASH', POS.TK053, mats.stainless, mats, true, cad),
    createSmallTank('TK-054', 'WEAK WASH REC', POS.TK054, mats.stainless, mats, false, cad),
    createSmallTank('TK-055', 'POLYMER SKID', POS.TK055, mats.polymerPurple, mats, true, cad),
    createSkidPump(POS.P052A, mats.pipeDregs, mats, Math.PI / 2, cad),
    createSkidPump(POS.P052B, mats.pipeDregs, mats, Math.PI / 2, cad)
  );

  // SK-051 Heavy Ribbed Wheeled Dry Washed Dregs Cake Skip with Lifting Trunnions
  const skip = new THREE.Group();
  skip.name = 'SK-051';
  skip.position.set(POS.SK051.x, 0, POS.SK051.z);
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.25, 1.65), mats.saddleBlue);
  sBody.position.y = 0.78;
  sBody.castShadow = true;
  const sRim = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.10, 1.76), mats.safetyYellow);
  sRim.position.y = 1.42;
  const heap = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.62, 14), mats.dregsCake);
  heap.position.y = 1.56;
  skip.add(sBody, sRim, heap);
  for (const rx of [-0.75, 0, 0.75]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.20, 1.72), mats.structuralSteel);
    rib.position.set(rx, 0.78, 0);
    skip.add(rib);
  }
  for (const tz of [-0.90, 0.90]) {
    const trun = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 10), mats.safetyYellow);
    trun.rotation.x = Math.PI / 2;
    trun.position.set(0, 1.05, tz);
    skip.add(trun);
  }
  for (const wx of [-0.8, 0.8]) {
    for (const wz of [-0.65, 0.65]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), mats.darkRubber);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.16, wz);
      skip.add(w);
    }
  }
  root.add(skip);

  if (cad) {
    for (const cp of [POS.CF051A, POS.CF051B]) {
      for (const sx of [-1.95, 1.95]) {
        for (const sz of [-0.62, 0.62]) {
          cad.addPRS('springHanger', mats.safetyYellow, [cp.x + sx, cp.y, cp.z + sz], [0, 0, 0], [0.55, 0.35, 0.55], 0);
        }
      }
      cad.addPRS('pressureGauge', mats.stainlessBright, [cp.x + 1.1, cp.y + 1.85, cp.z - 0.35], [0, Math.PI, 0], [0.8, 0.8, 0.8], 0);
    }
  }

  return {
    root,
    setCutawayA(open) { cfA.setCutaway(open); },
    setCutawayB(open) { cfB.setCutaway(open); },
    update(dt) { cfA.update(dt); cfB.update(dt); },
  };
}
