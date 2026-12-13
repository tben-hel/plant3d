import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder, addEquipmentNameplate } from './_shared.js';

export function buildESP701EspAndStack(mats, cad = null) {
  const espGroup = new THREE.Group();
  espGroup.name = 'ESP-701';
  espGroup.position.set(POS.ESP701.x, 0, POS.ESP701.z);
  const dummy = new THREE.Object3D();

  const eW = 9.2, eH = 7.4, eD = 7.2, eBaseY = 2.8;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(eW, eH, 0.18), mats.flueDuct);
  backWall.position.set(0, eBaseY + eH / 2, -eD / 2);
  const topRoof = new THREE.Mesh(new THREE.BoxGeometry(eW + 0.18, 0.24, eD + 0.18), mats.flueDuct);
  topRoof.position.set(0, eBaseY + eH, 0);
  const leftEnd = new THREE.Mesh(new THREE.BoxGeometry(0.18, eH, eD), mats.flueDuct);
  leftEnd.position.set(-eW / 2, eBaseY + eH / 2, 0);
  const rightEnd = new THREE.Mesh(new THREE.BoxGeometry(0.18, eH, eD), mats.flueDuct);
  rightEnd.position.set(eW / 2, eBaseY + eH / 2, 0);
  const espSouthCut = new THREE.Mesh(new THREE.BoxGeometry(eW, eH, 0.18), mats.flueDuct);
  espSouthCut.position.set(0, eBaseY + eH / 2, eD / 2);
  espSouthCut.castShadow = true;
  espGroup.add(backWall, topRoof, leftEnd, rightEnd, espSouthCut);

  // External Waffle-Grid Buckstay + Horizontal Stiffener Ribs (matching ANDRITZ Dry ESP photo!) + Tapered Plenums!
  for (let bx = -3.8; bx <= 3.85; bx += 1.9) {
    const ribN = new THREE.Mesh(new THREE.BoxGeometry(0.18, eH + 0.1, 0.24), mats.structuralSteel);
    ribN.position.set(bx, eBaseY + eH / 2, -eD / 2 - 0.14);
    espGroup.add(ribN);
  }
  for (let by = eBaseY + 1.4; by <= eBaseY + eH - 0.8; by += 1.85) {
    const hRibN = new THREE.Mesh(new THREE.BoxGeometry(eW + 0.24, 0.14, 0.22), mats.steelLight);
    hRibN.position.set(0, by, -eD / 2 - 0.12);
    const hRibW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, eD + 0.24), mats.steelLight);
    hRibW.position.set(-eW / 2 - 0.12, by, 0);
    const hRibE = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, eD + 0.24), mats.steelLight);
    hRibE.position.set(eW / 2 + 0.12, by, 0);
    espGroup.add(hRibN, hRibW, hRibE);
  }
  // Bolted Hinged Casing Inspection Doors on West & East end walls
  for (const dx of [-eW / 2 - 0.12, eW / 2 + 0.12]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 0.88), mats.stainlessDark);
    door.position.set(dx, eBaseY + 1.15, 2.1);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.08), mats.safetyYellow);
    latch.position.set(dx + (dx < 0 ? -0.04 : 0.04), eBaseY + 1.15, 1.78);
    espGroup.add(door, latch);
  }
  // Tapered Pyramidal West Inlet & East Outlet Transition Plenums (realistic industrial ESP silhouette!)
  const westPlenum = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 3.6, 1.85, 4), mats.flueDuct);
  westPlenum.rotation.z = Math.PI / 2;
  westPlenum.rotation.x = Math.PI / 4;
  westPlenum.position.set(-eW / 2 - 0.90, eBaseY + eH * 0.52, 0);
  const eastPlenum = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 3.6, 1.85, 4), mats.flueDuct);
  eastPlenum.rotation.z = -Math.PI / 2;
  eastPlenum.rotation.x = Math.PI / 4;
  eastPlenum.position.set(eW / 2 + 0.90, eBaseY + eH * 0.36, 0);
  espGroup.add(westPlenum, eastPlenum);

  // Roof Perimeter Safety-Yellow Handrails around ESP Penthouse Deck!
  const roofY = eBaseY + eH + 0.12;
  for (const ry of [roofY + 0.55, roofY + 1.05]) {
    const rN = new THREE.Mesh(new THREE.BoxGeometry(eW, 0.045, 0.045), mats.safetyYellow);
    rN.position.set(0, ry, -eD / 2 + 0.08);
    const rS = new THREE.Mesh(new THREE.BoxGeometry(eW, 0.045, 0.045), mats.safetyYellow);
    rS.position.set(0, ry, eD / 2 - 0.08);
    const rW = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, eD), mats.safetyYellow);
    rW.position.set(-eW / 2 + 0.08, ry, 0);
    const rE = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, eD), mats.safetyYellow);
    rE.position.set(eW / 2 - 0.08, ry, 0);
    espGroup.add(rN, rS, rW, rE);
  }
  for (const px of [-eW / 2 + 0.08, 0, eW / 2 - 0.08]) {
    for (const pz of [-eD / 2 + 0.08, eD / 2 - 0.08]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.08, 0.05), mats.safetyYellow);
      post.position.set(px, roofY + 0.54, pz);
      espGroup.add(post);
    }
  }

  // ESP-701 Cutaway Internals: Gas Distribution Screen + 2 Fields x 7 Collecting Plates + 6 Amber HV Electrode Frames!
  const distScreen = new THREE.Mesh(new THREE.BoxGeometry(0.10, eH - 0.8, eD - 0.8), mats.grating);
  distScreen.position.set(-eW / 2 + 0.65, eBaseY + eH / 2, 0);
  espGroup.add(distScreen);

  for (let p = 0; p < 7; p++) {
    const pz = -eD / 2 + 0.85 + p * ((eD - 1.7) / 6);
    for (const fx of [-1.85, 2.05]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(3.4, eH - 1.1, 0.05), mats.espPlate);
      plate.position.set(fx, eBaseY + eH / 2, pz);
      espGroup.add(plate);
    }
    if (p < 6) {
      const ez = pz + (eD - 1.7) / 12;
      for (const fx of [-1.85, 2.05]) {
        const hvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.9, eH - 1.5, 0.04), mats.espElectrode);
        hvFrame.position.set(fx, eBaseY + eH / 2, ez);
        espGroup.add(hvFrame);
      }
    }
  }

  // 2 HV Transformer-Rectifier Sets (TR-701A/B) with Oil Cooling Fins + HV Bushing Housings + Rapping Motors!
  for (const tx of [-2.0, 2.0]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.35, 1.65), mats.andritzBlue);
    tr.position.set(tx, eBaseY + eH + 0.72, 0);
    for (let f = -0.65; f <= 0.66; f += 0.22) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.12, 1.84), mats.andritzBlueDark);
      fin.position.set(tx + f, eBaseY + eH + 0.72, 0);
      espGroup.add(fin);
    }
    const rapMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.85, 12), mats.safetyYellow);
    rapMotor.rotation.x = Math.PI / 2;
    rapMotor.position.set(tx, eBaseY + eH + 0.42, 2.1);
    espGroup.add(tr, rapMotor);
  }

  // Ribbed Pyramidal Dust Hoppers + Bolted Hopper Poke/Inspection Doors!
  for (const hx of [-2.1, 2.1]) {
    const hop = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.2, 4), mats.stainlessDark);
    hop.rotation.x = Math.PI;
    hop.rotation.y = Math.PI / 4;
    hop.position.set(hx, 1.75, 0);
    espGroup.add(hop);
    for (const [hy, hw] of [[2.25, 2.85], [1.55, 1.85]]) {
      const hBand = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.10, hw), mats.structuralSteel);
      hBand.position.set(hx, hy, 0);
      espGroup.add(hBand);
    }
    // Hopper hinged inspection door on front/south face
    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.08), mats.stainlessBright);
    hDoor.position.set(hx, 1.85, 1.18);
    hDoor.rotation.x = 0.55;
    espGroup.add(hDoor);
  }

  const khLocalX = (POS.KL801.xFeed + 1.0) - POS.ESP701.x;
  addLinkCylinder(espGroup, [2.2, 0.58, 0], [khLocalX, 0.58, 0], 0.20, 0.20, mats.stainlessDark);
  addLinkCylinder(espGroup, [khLocalX, 0.58, 0], [khLocalX, ELEV.KILN_AXIS_FEED - 1.5, 0], 0.20, 0.20, mats.stainlessDark);

  for (const cx of [-eW / 2 + 0.3, eW / 2 - 0.3]) {
    for (const cz of [-eD / 2 + 0.3, eD / 2 - 0.3]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, eBaseY + 0.4, 0.36), mats.structuralSteel);
      leg.position.set(cx, (eBaseY + 0.4) / 2, cz);
      espGroup.add(leg);
    }
  }

  // Physical Riveted 3D ANDRITZ Stainless Nameplates on ESP-701 Casing & ST-701 Stack Base
  addEquipmentNameplate(espGroup, {
    tag: 'ESP-701',
    model: 'ANDRITZ Dry ESP · 2-Field',
    spec: '>99.5% Capture · 70 kV TR-701A/B',
    pos: [-eW / 2 + 0.3, 1.65, eD / 2 - 0.08],
    rotY: 0,
    width: 1.45,
    height: 0.62,
  }, mats);

  const espSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.95),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('ESP-701 · 2-FIELD ESP', '>99.5% DUST CAPTURE · SC-703', '#0075be', '#ffffff'), side: THREE.DoubleSide })
  );
  espSign.position.set(0, 1.0, -0.14);
  espSign.rotation.y = Math.PI;
  backWall.add(espSign);

  // Outlet Duct (ANDRITZ signature blue!) -> Detailed FN-701 Radial Scroll ID Fan (250 kW) -> 32 m Flue Gas Stack ST-701!
  const dxStack = POS.ST701.x - POS.ESP701.x;
  const outDuct = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, dxStack - 3.8, 16), mats.andritzBlue);
  outDuct.rotation.z = Math.PI / 2;
  outDuct.position.set(eW / 2 + (dxStack - 3.8) / 2 - 0.3, 2.8, 0);
  addEquipmentNameplate(espGroup, {
    tag: 'ST-701',
    model: 'ANDRITZ Kiln Flue Stack & CEMS',
    spec: '32 m H · FN-701 250 kW ID Fan',
    pos: [dxStack, 1.65, 1.52],
    rotY: 0,
    width: 1.25,
    height: 0.54,
  }, mats);
  const fanPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 3.6), mats.concreteDark);
  fanPlinth.position.set(dxStack - 2.3, 0.275, -0.65);
  const idFan = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 1.25, 24), mats.andritzBlue);
  idFan.rotation.x = Math.PI / 2;
  idFan.position.set(dxStack - 2.3, 2.0, 0);
  idFan.castShadow = true;
  const fanVoluteOut = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.35, 1.18), mats.andritzBlueDark);
  fanVoluteOut.position.set(dxStack - 1.05, 2.55, 0);
  const fanPed = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.95), mats.saddleBlue);
  fanPed.position.set(dxStack - 2.3, 1.15, -1.0);
  const fanGuard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.38), mats.safetyYellow);
  fanGuard.position.set(dxStack - 2.3, 1.55, -1.15);
  espGroup.add(outDuct, fanPlinth, idFan, fanVoluteOut, fanPed, fanGuard);
  if (!cad) {
    const fanMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 1.35, 14), mats.andritzBlueDark);
    fanMotor.rotation.x = Math.PI / 2;
    fanMotor.position.set(dxStack - 2.3, 1.55, -1.85);
    espGroup.add(fanMotor);
  }

  // 32 m Tall Lime Kiln Flue Gas Stack ST-701 with Bolted Base Ring, +17.5 m CEMS Grating Platform & Handrails, & Detailed CEMS Shelter!
  const stackH = 32.0;
  const stackPlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 0.55, 24), mats.concreteDark);
  stackPlinth.position.set(dxStack, 0.275, 0);
  const stackBaseFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 0.14, 24), mats.stainlessDark);
  stackBaseFlange.position.set(dxStack, 0.62, 0);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.48, stackH, 24), mats.stainless);
  stack.position.set(dxStack, stackH / 2 + 0.5, 0);
  stack.castShadow = true;
  const bandRed = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.16, 2.6, 22), mats.pumpRed);
  bandRed.position.set(dxStack, stackH - 3.2, 0);
  const bandWhite = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.20, 2.6, 22), mats.couplingWhite);
  bandWhite.position.set(dxStack, stackH - 5.8, 0);
  // Real +17.5 m CEMS Sampling Grating Platform Ring + Safety Handrail!
  const sampDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.10, 24), mats.grating);
  sampDeck.position.set(dxStack, 17.5, 0);
  const sampRailTop = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.045, 8, 24), mats.safetyYellow);
  sampRailTop.rotation.x = Math.PI / 2;
  sampRailTop.position.set(dxStack, 18.55, 0);
  const sampRailMid = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.032, 6, 24), mats.safetyYellow);
  sampRailMid.rotation.x = Math.PI / 2;
  sampRailMid.position.set(dxStack, 18.02, 0);
  // CEMS Analyzer Shelter with Roof Overhang & Wall-Mounted AC Unit
  const cems = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 2.2), mats.cabinetGrey);
  cems.position.set(dxStack + 2.4, 1.2, -1.8);
  const cemsRoof = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 2.45), mats.stainlessDark);
  cemsRoof.position.set(dxStack + 2.4, 2.45, -1.8);
  const cemsAC = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.72), mats.stainlessBright);
  cemsAC.position.set(dxStack + 3.85, 1.45, -1.8);
  espGroup.add(stackPlinth, stackBaseFlange, stack, bandRed, bandWhite, sampDeck, sampRailTop, sampRailMid, cems, cemsRoof, cemsAC);

  const PLUME_N = 20;
  const plumeIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.75, 1), mats.steamPlume, PLUME_N);
  const plumeData = Array.from({ length: PLUME_N }, () => ({
    age: Math.random(), driftX: 0.7 + Math.random() * 0.4, driftZ: (Math.random() - 0.5) * 0.35, phase: Math.random() * Math.PI * 2,
  }));
  espGroup.add(plumeIM);

  if (cad) {
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.ESP701.x + dxStack - 2.3, 1.55, POS.ESP701.z - 1.95], [0, Math.PI / 2, 0], [1.45, 1.45, 1.45], 1);
    for (const tx of [-2.0, 2.0]) {
      for (const tz of [-1.25, 1.25]) {
        cad.addPRS('unitCyl', mats.porcelainHV, [POS.ESP701.x + tx, 10.65, POS.ESP701.z + tz], [0, 0, 0], [0.18, 0.72, 0.18], 1);
      }
      cad.addTube([POS.ESP701.x + tx, 10.62, POS.ESP701.z - 2.6], [POS.ESP701.x + tx, 10.62, POS.ESP701.z + 2.6], 0.045, mats.safetyYellow, 1);
    }
    cad.addTube([POS.ST701.x + 1.25, 17.5, POS.ST701.z - 0.8], [POS.ST701.x + 2.4, 17.5, POS.ST701.z - 1.8], 0.045, mats.darkRubber, 1);
    cad.addTube([POS.ST701.x + 2.4, 17.5, POS.ST701.z - 1.8], [POS.ST701.x + 2.4, 2.4, POS.ST701.z - 1.8], 0.045, mats.darkRubber, 1);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      cad.addPRS('unitCyl', mats.estopRed, [POS.ST701.x + Math.cos(a) * 1.18, 32.25, POS.ST701.z + Math.sin(a) * 1.18], [0, 0, 0], [0.12, 0.28, 0.12], 1);
    }
    // 16 Stack base anchor bolts
    for (let b = 0; b < 16; b++) {
      const a = (b / 16) * Math.PI * 2;
      cad.addPRS('hexBolt', mats.stainlessBright, [POS.ST701.x + Math.cos(a) * 1.66, 0.70, POS.ST701.z + Math.sin(a) * 1.66], [0, 0, 0], [0.024, 0.040, 0.024], 0);
    }
  }

  return {
    root: espGroup,
    setCutaway(open) { espSouthCut.visible = !open; backWall.visible = !open; },
    update(dt, time) {
      for (let i = 0; i < PLUME_N; i++) {
        const p = plumeData[i];
        p.age = (p.age + dt * 0.18) % 1.0;
        const sc = (0.55 + p.age * 2.5) * Math.sin(Math.min(1, p.age * 4) * Math.PI * 0.5) * (1 - p.age * 0.45);
        dummy.position.set(
          dxStack + p.age * 5.6 * p.driftX + Math.sin(time + p.phase) * 0.3,
          stackH + 0.8 + p.age * 8.0,
          p.age * 2.0 * p.driftZ + Math.cos(time + p.phase) * 0.25
        );
        dummy.rotation.set(time * 0.2 + p.phase, p.phase, 0);
        dummy.scale.set(sc, sc * 0.85, sc);
        dummy.updateMatrix();
        plumeIM.setMatrixAt(i, dummy.matrix);
      }
      plumeIM.instanceMatrix.needsUpdate = true;
    },
  };
}
