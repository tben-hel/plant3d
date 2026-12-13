import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder, addEquipmentNameplate } from './_shared.js';

export function buildFL701LimeDryFilter(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'FL-701';
  const dummy = new THREE.Object3D();

  const flGroup = new THREE.Group();
  flGroup.position.set(POS.FL701.x, POS.FL701.y, POS.FL701.z);

  const vatLen = 5.2, vatW = 2.8, vatH = 1.42;

  // 1. Signature ANDRITZ Blue (#0075be) Structural H-Beam Frame with Diagonal Braces & Valve-Head Cantilever!
  const frameY = vatH + 0.12;
  const colXs = [-vatLen / 2 - 0.14, 0, vatLen / 2 + 0.14];
  for (const fx of colXs) {
    for (const fz of [-vatW / 2 - 0.12, vatW / 2 + 0.12]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, frameY + 0.18, 0.16), mats.andritzBlue);
      col.position.set(fx, (frameY + 0.18) / 2, fz);
      col.castShadow = true;
      const bp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.32), mats.andritzBlueDark);
      bp.position.set(fx, 0.025, fz);
      flGroup.add(col, bp);
    }
  }
  // Longitudinal top & bottom blue beams + diagonal X-braces matching ANDRITZ LimeDry-H photo
  for (const fz of [-vatW / 2 - 0.12, vatW / 2 + 0.12]) {
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.44, 0.16, 0.16), mats.andritzBlue);
    topBeam.position.set(0, frameY + 0.10, fz);
    const botBeam = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.44, 0.12, 0.14), mats.andritzBlue);
    botBeam.position.set(0, 0.14, fz);
    flGroup.add(topBeam, botBeam);
    // Diagonal structural braces per bay
    addLinkCylinder(flGroup, [-vatLen / 2 - 0.10, 0.16, fz], [0, frameY + 0.06, fz], 0.045, 0.045, mats.andritzBlue);
    addLinkCylinder(flGroup, [0, 0.16, fz], [vatLen / 2 + 0.10, frameY + 0.06, fz], 0.045, 0.045, mats.andritzBlue);
  }
  // West cantilevered blue cradle frame supporting the cylindrical filtrate/vacuum valve head
  const cantBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.35), mats.andritzBlue);
  cantBase.position.set(-vatLen / 2 - 0.65, vatH - 0.50, 0);
  flGroup.add(cantBase);
  for (const cz of [-0.58, 0.58]) {
    addLinkCylinder(flGroup, [-vatLen / 2 - 0.14, 0.25, cz * 2.1], [-vatLen / 2 - 1.05, vatH - 0.50, cz], 0.065, 0.065, mats.andritzBlue);
  }

  // 2. Brushed 316L Stainless Vat with External Stiffener Ribs & Lower Drain Manifold
  const vatBody = new THREE.Mesh(new THREE.BoxGeometry(vatLen, vatH - 0.08, vatW), mats.stainless);
  vatBody.position.y = (vatH - 0.08) / 2 + 0.18;
  vatBody.castShadow = true;
  const vatRim = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.14, 0.10, vatW + 0.14), mats.stainlessDark);
  vatRim.position.y = vatH + 0.14;
  const vatMud = new THREE.Mesh(new THREE.BoxGeometry(vatLen - 0.18, 0.24, vatW - 0.18), mats.fluidLimeMud);
  vatMud.position.y = vatH + 0.04;
  flGroup.add(vatBody, vatRim, vatMud);
  for (let rx = -2.1; rx <= 2.15; rx += 0.84) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, vatH - 0.10, vatW + 0.10), mats.stainlessDark);
    rib.position.set(rx, (vatH - 0.08) / 2 + 0.18, 0);
    flGroup.add(rib);
  }
  // Lower flanged vat drain header
  addLinkCylinder(flGroup, [-vatLen / 2 - 0.55, 0.34, 0], [vatLen / 2 + 0.15, 0.34, 0], 0.12, 0.12, mats.stainlessDark);

  // 3. Pitched Trapezoidal ANDRITZ LimeDry-H Hood with 4 Pairs of Hinged Double Maintenance Doors on BOTH Sides!
  const hoodBackGroup = new THREE.Group();
  const hoodFrontGroup = new THREE.Group();
  // End gable bulkheads (West & East)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.42, 0);
  gableShape.lineTo(1.42, 0);
  gableShape.lineTo(0.88, 1.48);
  gableShape.lineTo(-0.88, 1.48);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.08, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  for (const gx of [-vatLen / 2 - 0.04, vatLen / 2 - 0.04]) {
    const gMesh = new THREE.Mesh(gableGeo, mats.stainless);
    gMesh.position.set(gx, vatH + 0.16, 0);
    hoodBackGroup.add(gMesh);
  }
  // Flat crown top deck with vent louver & ANDRITZ blue top fascia strip
  const crown = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.08, 0.08, 1.78), mats.stainlessBright);
  crown.position.set(0, vatH + 1.62, 0);
  const ventLouver = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.40, 0.08), mats.stainlessDark);
  ventLouver.position.set(-vatLen / 2 - 0.07, vatH + 1.24, 0);
  const flSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.56),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('FL-701', 'ANDRITZ LimeDry-H™ · 83.5% DS', '#0075be', '#ffffff'), roughness: 0.35 })
  );
  flSign.position.set(0, vatH + 1.94, 0);
  flSign.rotation.y = Math.PI;
  hoodBackGroup.add(crown, ventLouver, flSign);

  // Sloped side panels + 4 pairs of double hinged maintenance doors on each side!
  const slopeAngle = Math.atan2(0.54, 1.48); // ~20 deg inward pitch
  for (const side of [-1, 1]) {
    const targetGrp = side === -1 ? hoodFrontGroup : hoodBackGroup;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.04, 1.56, 0.055), mats.stainless);
    panel.position.set(0, vatH + 0.89, side * 1.15);
    panel.rotation.x = side * slopeAngle;
    targetGrp.add(panel);
    // 4 double-door bays with vertical seam, top/bottom stainless hinges & twin dark D-handles
    for (let b = 0; b < 4; b++) {
      const bx = -1.86 + b * 1.24;
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.04), mats.stainlessBright);
      door.position.set(bx, vatH + 0.86, side * 1.19);
      door.rotation.x = side * slopeAngle;
      targetGrp.add(door);
      // Center seam + twin dark handles
      for (const hx of [-0.08, 0.08]) {
        const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.18, 0.05), mats.darkRubber);
        hdl.position.set(bx + hx, vatH + 0.84, side * 1.23);
        hdl.rotation.x = side * slopeAngle;
        targetGrp.add(hdl);
      }
      // 4 stainless hinges per bay
      for (const hy of [0.42, 1.28]) {
        for (const hsx of [-0.52, 0.52]) {
          const hng = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.05), mats.stainlessDark);
          hng.position.set(bx + hsx, vatH + hy, side * (1.36 - (hy - 0.16) * 0.35));
          targetGrp.add(hng);
        }
      }
    }
  }
  flGroup.add(hoodBackGroup, hoodFrontGroup);

  // 4. Iconic Side Spray-Bar Rail + Looping Black Rubber Flexible Wash Hoses (matching ANDRITZ LimeDry-H photo!)
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(vatLen + 0.10, 0.08, 0.24), mats.stainlessDark);
    rail.position.set(0, vatH + 0.12, side * (vatW / 2 + 0.28));
    const manifoldPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, vatLen + 0.10, 10), mats.stainlessBright);
    manifoldPipe.rotation.z = Math.PI / 2;
    manifoldPipe.position.set(0, vatH - 0.18, side * (vatW / 2 + 0.24));
    flGroup.add(rail, manifoldPipe);
    // 8 catenary black rubber flexible wash hoses looping cleanly under the spray rail
    for (let h = 0; h < 8; h++) {
      const hx = -2.1 + h * 0.60;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(hx, vatH + 0.10, side * (vatW / 2 + 0.36)),
        new THREE.Vector3(hx + 0.08, vatH - 0.42, side * (vatW / 2 + 0.30)),
        new THREE.Vector3(hx + 0.16, vatH - 0.18, side * (vatW / 2 + 0.24)),
      ]);
      const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.022, 6, false), mats.darkRubber);
      flGroup.add(hose);
    }
  }

  // 5. Rotating & Axially Oscillating (±6 mm CPR) Hollow Center Shaft + 8 Sectored Discs
  const rotor = new THREE.Group();
  rotor.position.y = vatH + 0.15;
  const hollowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, vatLen + 0.95, 20), mats.stainlessDark);
  hollowShaft.rotation.z = Math.PI / 2;
  rotor.add(hollowShaft);

  const nDiscs = 8;
  const pitch = (vatLen - 0.72) / (nDiscs - 1);
  const discGeo = new THREE.CylinderGeometry(1.24, 1.24, 0.09, 22);
  discGeo.rotateZ(Math.PI / 2);
  const cakeIM = new THREE.InstancedMesh(discGeo, mats.limeCake, nDiscs);
  const ribIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 2.46, 0.032), mats.stainlessBright, nDiscs * 6);
  let rIdx = 0;
  for (let d = 0; d < nDiscs; d++) {
    const dx = -((nDiscs - 1) / 2) * pitch + d * pitch;
    dummy.position.set(dx, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cakeIM.setMatrixAt(d, dummy.matrix);
    for (let k = 0; k < 6; k++) {
      dummy.rotation.set((k / 6) * Math.PI, 0, 0);
      dummy.updateMatrix();
      ribIM.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  cakeIM.instanceMatrix.needsUpdate = true;
  ribIM.instanceMatrix.needsUpdate = true;
  rotor.add(cakeIM, ribIM);
  flGroup.add(rotor);

  for (const sz of [-1.22, 1.22]) {
    const scraperBar = new THREE.Mesh(new THREE.BoxGeometry(vatLen - 0.3, 0.12, 0.24), mats.safetyYellow);
    scraperBar.position.set(0, vatH + 0.32, sz);
    flGroup.add(scraperBar);
  }

  // 6. Prominent Cylindrical Stainless Filtrate/Vacuum Valve Head (West) + Vertical Barometric Drop Pipe!
  const valveHead = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.05, 22), mats.stainlessBright);
  valveHead.rotation.z = Math.PI / 2;
  valveHead.position.set(-vatLen / 2 - 0.62, vatH + 0.15, 0);
  const valveCover = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 22), mats.stainlessDark);
  valveCover.rotation.z = Math.PI / 2;
  valveCover.position.set(-vatLen / 2 - 1.15, vatH + 0.15, 0);
  // Top flanged inspection port & vertical barometric filtrate drop pipe
  const valveTopNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 14), mats.stainless);
  valveTopNoz.position.set(-vatLen / 2 - 0.72, vatH + 0.85, 0);
  const baroPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.65, 16), mats.stainless);
  baroPipe.position.set(-vatLen / 2 - 0.78, vatH - 1.28, 0);
  // East Helical Gearbox + Yellow Belt Guard
  const gear = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.74, 0.68), mats.andritzBlue);
  gear.position.set(vatLen / 2 + 0.58, vatH + 0.15, 0);
  const beltGuard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.88, 0.42), mats.safetyYellow);
  beltGuard.position.set(vatLen / 2 + 0.96, vatH + 0.52, 0);
  const shower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, vatLen, 10), mats.pipeWashWater);
  shower.rotation.z = Math.PI / 2;
  shower.position.set(0, vatH + 1.40, 0.68);
  flGroup.add(valveHead, valveCover, valveTopNoz, baroPipe, gear, beltGuard, shower);

  // Physical Riveted 3D ANDRITZ Stainless Nameplate on Front Blue Frame
  addEquipmentNameplate(flGroup, {
    tag: 'FL-701',
    model: 'ANDRITZ LimeDry-H™ Disc Filter',
    spec: '8 Discs · 83.5% DS · Hollow Shaft CPR',
    pos: [-1.25, 0.85, -vatW / 2 - 0.22],
    rotY: Math.PI,
    width: 1.15,
    height: 0.48,
  }, mats);

  root.add(flGroup);

  // 7. SC-701 Cake Discharge Screw -> MF-701 + Smart LimeDry Solids Analyzer Optical Bridge!
  addLinkCylinder(root, [POS.FL701.x + 1.4, ELEV.LIMEDRY_DECK + 0.55, POS.FL701.z + 1.35], [POS.FD701.x - 1.4, ELEV.LIMEDRY_DECK + 1.38, POS.FD701.z - 0.5], 0.26, 0.26, mats.stainlessDark);
  const analyzerBridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.52), mats.andritzBlue);
  analyzerBridge.position.set(POS.FL701.x + 2.4, ELEV.LIMEDRY_DECK + 1.18, POS.FL701.z + 1.12);
  root.add(analyzerBridge);

  // 8. Ground-Floor VP-701A/B Twin Liquid-Ring Vacuum Pumps on Steel Skids + Dished V-701 Filtrate Separator on Legs!
  const vpGroup = new THREE.Group();
  vpGroup.position.set(POS.VP701.x, 0, POS.VP701.z);
  for (const vz of [-0.95, 0.95]) {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 1.05), mats.structuralSteel);
    skid.position.set(-0.55, 0.08, vz);
    const vpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.35, 18), mats.andritzBlue);
    vpBody.rotation.z = Math.PI / 2;
    vpBody.position.set(0, 0.72, vz);
    const vpCpl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.28), mats.safetyYellow);
    vpCpl.position.set(-0.78, 0.72, vz);
    addLinkCylinder(vpGroup, [0.35, 1.15, vz], [0.35, 1.75, vz], 0.12, 0.12, mats.stainless);
    vpGroup.add(skid, vpBody, vpCpl);
  }
  addLinkCylinder(vpGroup, [0.35, 1.75, -0.95], [0.35, 1.75, 0.95], 0.14, 0.14, mats.stainless);
  addLinkCylinder(vpGroup, [0.35, 1.75, 0], [1.5, 2.75, 0], 0.15, 0.15, mats.stainless);

  // V-701 Dished-Head Filtrate Separator with 4 Legs + Level Sight Glass + Nameplate
  const vpSep = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.2, 20), mats.stainless);
  vpSep.position.set(1.5, 1.65, 0);
  const vpTop = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.stainlessBright);
  vpTop.scale.y = 0.42;
  vpTop.position.set(1.5, 2.75, 0);
  const vpBot = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats.stainlessDark);
  vpBot.scale.y = 0.42;
  vpBot.position.set(1.5, 0.55, 0);
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.72, 8), mats.structuralSteel);
    leg.position.set(1.5 + Math.cos(a) * 0.50, 0.36, Math.sin(a) * 0.50);
    vpGroup.add(leg);
  }
  const vacTopY = ELEV.LIMEDRY_DECK + 1.55;
  addLinkCylinder(vpGroup, [1.5, 2.95, 0], [1.5, vacTopY, 0], 0.18, 0.18, mats.stainless);
  addLinkCylinder(vpGroup, [1.5, vacTopY, 0], [POS.FL701.x - 3.15 - POS.VP701.x, vacTopY, 0], 0.18, 0.18, mats.stainless);
  vpGroup.add(vpSep, vpTop, vpBot);
  root.add(vpGroup);

  if (cad) {
    const xAxis = new THREE.Vector3(1, 0, 0);
    const yAxis = new THREE.Vector3(0, 1, 0);
    // 16-bolt flange ring on cylindrical filtrate valve head + top inspection nozzle flange + drain flange
    cad.addBoltedFlange(new THREE.Vector3(POS.FL701.x - vatLen / 2 - 1.16, ELEV.LIMEDRY_DECK + vatH + 0.15, POS.FL701.z), xAxis, 0.65, mats, 16);
    cad.addBoltedFlange(new THREE.Vector3(POS.FL701.x - vatLen / 2 - 0.72, ELEV.LIMEDRY_DECK + vatH + 1.02, POS.FL701.z), yAxis, 0.21, mats, 8);
    cad.addBoltedFlange(new THREE.Vector3(POS.FL701.x - vatLen / 2 - 0.52, ELEV.LIMEDRY_DECK + 0.34, POS.FL701.z), xAxis, 0.16, mats, 8);
    for (let d = 0; d < 8; d++) {
      const dx = POS.FL701.x - 2.15 + d * 0.61;
      for (const sz of [-1.25, 1.25]) {
        cad.addPRS('unitBox', mats.stainlessBright, [dx, ELEV.LIMEDRY_DECK + 1.72, POS.FL701.z + sz], [0, 0, 0], [0.10, 0.16, 0.08], 0);
      }
      cad.addPRS('sprayNozzle', mats.brass, [dx, ELEV.LIMEDRY_DECK + 2.75, POS.FL701.z + 0.68], [0, 0, 0], [1.15, 1.15, 1.15], 0);
    }
    cad.addPRS('pressureGauge', mats.stainlessBright, [POS.FL701.x - vatLen / 2 - 0.62, ELEV.LIMEDRY_DECK + vatH + 0.88, POS.FL701.z - 0.42], [0, 0, 0], [0.95, 0.95, 0.95], 0);
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.FL701.x + vatLen / 2 + 0.58, ELEV.LIMEDRY_DECK + vatH + 0.88, POS.FL701.z], [0, 0, 0], [0.94, 0.94, 0.94], 1);
    for (const vz of [-0.95, 0.95]) {
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.VP701.x - 1.35, 0.72, POS.VP701.z + vz], [0, 0, 0], [1.18, 1.18, 1.18], 1);
      cad.addBoltedFlange(new THREE.Vector3(POS.VP701.x + 0.35, 1.45, POS.VP701.z + vz), yAxis, 0.14, mats, 8);
    }
    cad.addBoltedFlange(new THREE.Vector3(POS.VP701.x + 1.5, 4.2, POS.VP701.z), yAxis, 0.20, mats, 8);
  }

  return {
    root,
    setCutaway(open) { hoodFrontGroup.visible = !open; },
    update(dt, time) {
      rotor.rotation.x += dt * 0.35;
      rotor.position.x = Math.sin(time * 2.4) * 0.042;
    },
  };
}
