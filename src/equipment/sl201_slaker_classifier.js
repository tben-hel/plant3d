import * as THREE from 'three';
import { POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';

export function buildSL201SlakerClassifier(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'SL-201';

  const cutArc = Math.PI * 0.65, cutFace = Math.PI, cutStart = cutFace - cutArc / 2;

  const slakerGroup = new THREE.Group();
  slakerGroup.position.set(POS.SL201.x, POS.SL201.y, POS.SL201.z);

  const slR = 1.95, slH = 3.45;
  const slPerm = new THREE.Mesh(
    new THREE.CylinderGeometry(slR, slR, slH, 28, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.aluminumClad
  );
  slPerm.position.y = slH / 2 + 0.1;
  slPerm.castShadow = true;

  const slCut = new THREE.Mesh(
    new THREE.CylinderGeometry(slR, slR, slH, 16, 1, true, cutStart, cutArc),
    mats.aluminumClad
  );
  slCut.position.y = slH / 2 + 0.1;

  // Dark Ni-Hard abrasion-resistant inner wear liner visible inside cutaway!
  const niHardInner = new THREE.Mesh(
    new THREE.CylinderGeometry(slR - 0.10, slR - 0.10, slH - 0.1, 26, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.niHardLiner || mats.stainlessDark
  );
  niHardInner.position.y = slH / 2 + 0.1;
  slakerGroup.add(slPerm, slCut, niHardInner);

  for (let b = 0; b < 4; b++) {
    const ba = b * (Math.PI / 2) + Math.PI / 4;
    const baf = new THREE.Mesh(new THREE.BoxGeometry(0.24, slH * 0.80, 0.06), mats.stainless);
    baf.position.set(Math.sin(ba) * (slR - 0.22), slH * 0.48 + 0.1, Math.cos(ba) * (slR - 0.22));
    baf.rotation.y = ba + Math.PI / 2;
    slakerGroup.add(baf);
  }

  const slBottom = new THREE.Mesh(new THREE.CylinderGeometry(slR + 0.08, slR + 0.08, 0.16, 28), mats.stainlessDark);
  slBottom.position.y = 0.08;
  const slHood = new THREE.Mesh(new THREE.CylinderGeometry(slR + 0.10, slR + 0.10, 0.24, 28), mats.stainless);
  slHood.position.y = slH + 0.20;
  const slFlangeRim = new THREE.Mesh(new THREE.TorusGeometry(slR + 0.10, 0.055, 8, 28), mats.stainlessDark);
  slFlangeRim.rotation.x = Math.PI / 2;
  slFlangeRim.position.y = slH + 0.10;

  const slakerFluid = new THREE.Mesh(
    new THREE.CylinderGeometry(slR - 0.14, slR - 0.14, slH * 0.78, 22),
    new THREE.MeshStandardMaterial({
      color: 0xaedcc2, emissive: 0x165e3a, emissiveIntensity: 0.14, roughness: 0.25, transparent: true, opacity: 0.82,
    })
  );
  slakerFluid.position.y = 0.16 + (slH * 0.78) / 2;

  // AG-201 Slaker Agitator Mechanical Seal Lantern + Helical Gearbox + Yellow Coupling Guard
  const sealLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.42, 16), mats.saddleBlue);
  sealLantern.position.set(0, slH + 0.46, 0);
  const agDrive = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.76), mats.andritzBlue);
  agDrive.position.set(0, slH + 0.96, 0);
  const agCplGuard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.30), mats.safetyYellow);
  agCplGuard.position.set(-0.54, slH + 1.02, 0);
  slakerGroup.add(slBottom, slHood, slFlangeRim, slakerFluid, sealLantern, agDrive, agCplGuard);
  if (!cad) {
    const agMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 12), mats.andritzBlueDark);
    agMotor.rotation.z = Math.PI / 2;
    agMotor.position.set(-0.98, slH + 1.02, 0);
    slakerGroup.add(agMotor);
  }

  // Hinged top inspection hatch with toggle handle
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.52), mats.niHardLiner || mats.stainlessDark);
  hatch.position.set(0.95, slH + 0.36, -0.65);
  const hatchHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), mats.safetyYellow);
  hatchHandle.position.set(0.95, slH + 0.45, -0.82);
  slakerGroup.add(hatch, hatchHandle);

  const slakerRotor = new THREE.Group();
  const slShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, slH + 0.35, 12), mats.stainlessBright);
  slShaft.position.y = slH / 2 + 0.45;
  slakerRotor.add(slShaft);
  for (const impY of [0.95, 2.05]) {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12), mats.stainlessDark);
    hub.position.y = impY;
    slakerRotor.add(hub);
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.30, 0.05), mats.stainlessBright);
      bl.position.set(Math.cos(a) * 0.68, impY, Math.sin(a) * 0.68);
      bl.rotation.y = -a;
      bl.rotation.x = 0.65;
      slakerRotor.add(bl);
    }
  }
  slakerGroup.add(slakerRotor);

  const slSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.64),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('SL-201', 'SLAKER-CLASSIFIER', '#047857', '#ffffff') })
  );
  slSign.position.set(0, 0.25, -slR - 0.06);
  slSign.rotation.y = Math.PI;
  slCut.add(slSign);

  // North-facing inclined grit classifier U-trough with steel stiffening ribs & continuous helical ribbon screw!
  const classYaw = new THREE.Group();
  classYaw.position.set(0, 1.45, -3.35);
  classYaw.rotation.y = Math.PI / 2;
  const classGroup = new THREE.Group();
  classGroup.rotation.z = 0.30;

  const troughLen = 3.85;
  const troughBase = new THREE.Mesh(new THREE.BoxGeometry(troughLen, 0.72, 1.08), mats.stainless);
  troughBase.castShadow = true;
  const troughRimL = new THREE.Mesh(new THREE.BoxGeometry(troughLen + 0.08, 0.08, 0.10), mats.stainlessDark);
  troughRimL.position.set(0, 0.36, -0.54);
  const troughRimR = new THREE.Mesh(new THREE.BoxGeometry(troughLen + 0.08, 0.08, 0.10), mats.stainlessDark);
  troughRimR.position.set(0, 0.36, 0.54);
  const troughOpen = new THREE.Mesh(new THREE.BoxGeometry(troughLen - 0.16, 0.18, 0.90), mats.darkRubber);
  troughOpen.position.y = 0.30;
  const gritSprayBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.75, 8), mats.pipeWashWater);
  gritSprayBar.rotation.z = Math.PI / 2;
  gritSprayBar.position.set(0.65, 0.82, 0);
  classGroup.add(troughBase, troughRimL, troughRimR, troughOpen, gritSprayBar);

  // Side stiffening ribs along classifier trough
  for (let rx = -1.5; rx <= 1.5; rx += 0.75) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 1.16), mats.structuralSteel);
    rib.position.set(rx, 0, 0);
    classGroup.add(rib);
  }

  // Continuous helical grit classifier screw
  const gritScrewGroup = new THREE.Group();
  gritScrewGroup.position.y = 0.35;
  const gShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, troughLen - 0.15, 10), mats.stainlessBright);
  gShaft.rotation.z = Math.PI / 2;
  gritScrewGroup.add(gShaft);
  const gPts = [];
  for (let i = 0; i <= 72; i++) {
    const f = i / 72;
    const gx = -troughLen / 2 + 0.25 + f * (troughLen - 0.5);
    const ga = f * Math.PI * 2 * 8.5;
    gPts.push(new THREE.Vector3(gx, Math.cos(ga) * 0.27, Math.sin(ga) * 0.27));
  }
  const gHelix = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gPts), 80, 0.032, 6, false), mats.stainlessDark);
  gritScrewGroup.add(gHelix);
  classGroup.add(gritScrewGroup);

  const cDrive = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.46, 0.46), mats.andritzBlue);
  cDrive.position.set(troughLen / 2 + 0.24, 0.35, 0);
  const cMot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.48, 12), mats.andritzBlueDark);
  cMot.rotation.z = Math.PI / 2;
  cMot.position.set(troughLen / 2 + 0.68, 0.42, 0);
  classGroup.add(cDrive, cMot);
  classYaw.add(classGroup);
  slakerGroup.add(classYaw);

  const chuteTopY = POS.SL201.y + 1.45 + (troughLen / 2) * Math.sin(0.30) - 0.18;
  const chuteH = chuteTopY - 1.35;
  const gritChute = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, chuteH, 12), mats.stainlessDark);
  gritChute.position.set(POS.SK201.x, 1.35 + chuteH / 2, POS.SK201.z);
  const chuteFl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), mats.stainlessBright);
  chuteFl.position.set(POS.SK201.x, chuteTopY - 0.15, POS.SK201.z);
  root.add(gritChute, chuteFl);

  // Direct short gravity overflow launder SL-201 -> R-301
  const pLaunderA = new THREE.Vector3(POS.SL201.x + slR - 0.15, POS.SL201.y + 2.15, POS.SL201.z);
  const pLaunderB = new THREE.Vector3(POS.R301.x - POS.R301.r + 0.15, POS.R301.y + 0.45 + POS.R301.h * 0.90, POS.R301.z);
  const lDir = pLaunderB.clone().sub(pLaunderA);
  const lMid = pLaunderA.clone().add(pLaunderB).multiplyScalar(0.5);
  const slakerLaunder = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, lDir.length(), 14), mats.pipeLimeMilk);
  slakerLaunder.position.copy(lMid);
  slakerLaunder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lDir.clone().normalize());
  slakerLaunder.castShadow = true;
  root.add(slakerLaunder, slakerGroup);

  if (cad) {
    const lNorm = lDir.clone().normalize();
    cad.addPRS('knifeGate', mats.stainlessDark, [lMid.x, lMid.y, lMid.z], [0, 0, 0], [1.18, 1.18, 1.18], 1);
    cad.addBoltedFlange(lMid.clone().addScaledVector(lNorm, -0.26), lNorm, 0.24, mats, 8);
    cad.addBoltedFlange(lMid.clone().addScaledVector(lNorm, 0.26), lNorm, 0.24, mats, 8);
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.SL201.x - 1.05, POS.SL201.y + slH + 1.02, POS.SL201.z], [0, 0, 0], [0.95, 0.95, 0.95], 1);
    for (let k = 0; k < 6; k++) {
      const f = k / 5;
      cad.addPRS('sprayNozzle', mats.brass, [POS.SL201.x, POS.SL201.y + 2.15 + f * 0.46, POS.SL201.z - 2.95 - f * 1.55], [0, 0, 0], [1.3, 1.3, 1.3], 0);
    }
    for (let n = 0; n < 8; n++) {
      const a = (n / 8) * Math.PI * 2;
      cad.addPRS('sprayNozzle', mats.brass, [POS.VS201.x + Math.cos(a) * 0.54, POS.VS201.y + 2.42, POS.VS201.z + Math.sin(a) * 0.54], [0, 0, 0], [1.2, 1.2, 1.2], 0);
    }
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.VS201.x + 0.92, POS.VS201.y + 3.30, POS.VS201.z - 0.65], [0, Math.PI / 2, 0], [0.75, 0.75, 0.75], 1);
  }

  // SK-201 Heavy Ribbed Wheeled Grit Skip with Yellow Rim & Trunnions
  const skip = new THREE.Group();
  skip.name = 'SK-201';
  skip.position.set(POS.SK201.x, 0, POS.SK201.z);
  const skipBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 1.55), mats.saddleBlue);
  skipBody.position.y = 0.78;
  skipBody.castShadow = true;
  const skipRim = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.09, 1.66), mats.safetyYellow);
  skipRim.position.y = 1.42;
  const gritHeap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 12), mats.gritStone);
  gritHeap.position.y = 1.52;
  skip.add(skipBody, skipRim, gritHeap);
  for (const rx of [-0.65, 0, 0.65]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.20, 1.62), mats.structuralSteel);
    rib.position.set(rx, 0.78, 0);
    skip.add(rib);
  }
  for (const wx of [-0.75, 0.75]) {
    for (const wz of [-0.62, 0.62]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), mats.darkRubber);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.16, wz);
      skip.add(wheel);
    }
  }
  root.add(skip);

  // VS-201 Cutaway Packed Wet Slaker Vent Scrubber + Packing Grid + Scroll Fan FN-201 + Piped P-201 Recirc Loop!
  const scrub = new THREE.Group();
  scrub.name = 'VS-201';
  scrub.position.set(POS.VS201.x, POS.VS201.y, POS.VS201.z);
  const scrubPerm = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 3.8, 22, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc), mats.stainless);
  scrubPerm.position.y = 1.9;
  scrubPerm.castShadow = true;
  const scrubCut = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 3.8, 12, 1, true, cutStart, cutArc), mats.stainless);
  scrubCut.position.y = 1.9;
  const packGrid = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 16), mats.grating);
  packGrid.position.y = 0.76;
  const packBed = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 1.35, 16), mats.packingBed);
  packBed.position.y = 1.45;
  const sprayHdr = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 16), mats.pipeWashWater);
  sprayHdr.rotation.x = Math.PI / 2;
  sprayHdr.position.y = 2.45;
  const mistPad = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.36, 16), mats.stainlessBright);
  mistPad.position.y = 3.18;
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 1.4, 14), mats.stainlessDark);
  duct.position.y = -0.5;
  const topCone = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.55, 20), mats.stainlessDark);
  topCone.position.y = 4.08;
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 2.1, 16), mats.stainlessBright);
  stack.position.y = 5.1;
  // FN-201 Exhaust Blower Scroll + Outlet Transition
  const fanHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.38, 18), mats.andritzBlue);
  fanHousing.rotation.x = Math.PI / 2;
  fanHousing.position.set(0.92, 3.3, 0);
  const fanDisch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, 0.34), mats.andritzBlueDark);
  fanDisch.position.set(0.72, 3.72, 0);
  // P-201 Recirculation Pump + External Riser Pipe up into Spray Header!
  const p201 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 12), mats.pipeWashWater);
  p201.rotation.z = Math.PI / 2;
  p201.position.set(-1.15, 0.35, 0);
  const p201Riser = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.25, 10), mats.pipeWashWater);
  p201Riser.position.set(-1.05, 1.45, 0);
  const p201Arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.52, 10), mats.pipeWashWater);
  p201Arm.rotation.z = Math.PI / 2;
  p201Arm.position.set(-0.80, 2.45, 0);
  scrub.add(scrubPerm, scrubCut, packGrid, packBed, sprayHdr, mistPad, duct, topCone, stack, fanHousing, fanDisch, p201, p201Riser, p201Arm);
  root.add(scrub);

  // Steam Plume & Falling Grit particles
  const STEAM_N = 28;
  const steamIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.42, 1), mats.steamPlume, STEAM_N);
  const steamData = Array.from({ length: STEAM_N }, () => ({
    age: Math.random(), driftX: 0.55 + Math.random() * 0.45, driftZ: (Math.random() - 0.5) * 0.35, phase: Math.random() * Math.PI * 2,
  }));
  const GRIT_N = 16;
  const gritIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.065, 0), mats.gritStone, GRIT_N);
  const gritAges = Array.from({ length: GRIT_N }, () => Math.random());
  root.add(steamIM, gritIM);
  const dummy = new THREE.Object3D();

  return {
    root,
    setCutaway(open) { slCut.visible = !open; scrubCut.visible = !open; },
    update(dt, time, simState) {
      slakerRotor.rotation.y += dt * 3.2;
      gritScrewGroup.rotation.x += dt * 1.6;
      const steamGain = Math.max(0.45, Math.min(1.5, (simState.slakerTemp - 92) / 10));
      for (let i = 0; i < STEAM_N; i++) {
        const s = steamData[i];
        s.age = (s.age + dt * 0.24 * steamGain) % 1.0;
        const sc = (0.45 + s.age * 1.95) * Math.sin(Math.min(1, s.age * 4) * Math.PI * 0.5) * (1 - s.age * 0.55);
        dummy.position.set(
          POS.VS201.x + s.age * 2.8 * s.driftX + Math.sin(time * 1.5 + s.phase) * 0.25,
          POS.VS201.y + 6.15 + s.age * 5.2 * steamGain,
          POS.VS201.z + s.age * 1.4 * s.driftZ + Math.cos(time * 1.3 + s.phase) * 0.2
        );
        dummy.rotation.set(time * 0.3 + s.phase, time * 0.2, 0);
        dummy.scale.set(sc, sc * 0.85, sc);
        dummy.updateMatrix();
        steamIM.setMatrixAt(i, dummy.matrix);
      }
      steamIM.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < GRIT_N; i++) {
        gritAges[i] = (gritAges[i] + dt * 0.85) % 1.0;
        dummy.position.set(POS.SK201.x + Math.sin(i * 4.2) * 0.14, 1.6 + (1 - gritAges[i]) * 0.45, POS.SK201.z + Math.cos(i * 3.1) * 0.14);
        dummy.rotation.set(time * 2 + i, i, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        gritIM.setMatrixAt(i, dummy.matrix);
      }
      gritIM.instanceMatrix.needsUpdate = true;
    },
  };
}
