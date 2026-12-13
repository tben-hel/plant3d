import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';
import { makeSignTexture } from '../core/materials.js';
import { addLinkCylinder } from './_shared.js';

function createLimeBin(tag, sub, pos, mats, signColor) {
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, 0, pos.z);
  const R = pos.r, H = pos.h;
  const legH = 3.2, coneH = 2.8;
  const yCylBot = legH + coneH;

  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.30, yCylBot + 0.3, 0.30), mats.structuralSteel);
    leg.position.set(Math.cos(a) * (R + 0.05), (yCylBot + 0.3) / 2, Math.sin(a) * (R + 0.05));
    g.add(leg);
  }

  const cone = new THREE.Mesh(new THREE.ConeGeometry(R, coneH, 26), mats.stainless);
  cone.rotation.x = Math.PI;
  cone.position.y = legH + coneH / 2;
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.68, 0.75), mats.andritzBlue);
  lock.position.y = legH - 0.28;
  g.add(cone, lock);

  const cutArc = Math.PI * 0.62;
  const cylH = H - coneH;
  const perm = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, cylH, 28, 1, true, cutArc / 2, Math.PI * 2 - cutArc),
    mats.aluminumClad
  );
  perm.position.y = yCylBot + cylH / 2;
  perm.castShadow = true;
  const cut = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, cylH, 16, 1, true, -cutArc / 2, cutArc),
    mats.aluminumClad
  );
  cut.position.y = yCylBot + cylH / 2;
  const fillH = cylH * 0.68;
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.14, R - 0.14, fillH, 20), mats.quicklimeCaO);
  fill.position.y = yCylBot + fillH / 2;
  const heapTop = new THREE.Mesh(new THREE.ConeGeometry(R - 0.16, 1.35, 20), mats.quicklimeCaO);
  heapTop.position.y = yCylBot + fillH + 0.67;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(R + 0.12, 0.95, 28), mats.stainless);
  roof.position.y = yCylBot + cylH + 0.48;
  const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.9, 16), mats.andritzBlue);
  bh.position.set(0.55, yCylBot + cylH + 1.65, 0);
  g.add(perm, cut, fill, heapTop, roof, bh);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 0.80),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, sub, signColor, '#ffffff'), roughness: 0.4 })
  );
  sign.position.set(0, cylH * 0.10, R + 0.06);
  cut.add(sign);

  return { group: g, setCutaway(open) { cut.visible = !open; } };
}

export function buildBN901LimeBins(mats, cad = null) {
  const root = new THREE.Group();
  root.name = 'BN-901';
  const dummy = new THREE.Object3D();

  // CV-801 Armored Hot Lime Drag Chain Conveyor
  const pCrusher = new THREE.Vector3(POS.CR801.x, 0.55, POS.CR801.z);
  const pElevBoot = new THREE.Vector3(POS.BE901.x, 0.85, POS.BE901.z);
  const cvDir = pElevBoot.clone().sub(pCrusher);
  const cv801 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, cvDir.length()), mats.stainlessDark);
  cv801.position.copy(pCrusher.clone().add(pElevBoot).multiplyScalar(0.5));
  cv801.lookAt(pElevBoot);
  root.add(cv801);

  // BE-901 24 m Cutaway Hot Lime Bucket Elevator
  const elevH = 22.8;
  const beGroup = new THREE.Group();
  beGroup.position.set(POS.BE901.x, 0, POS.BE901.z);
  const beBack = new THREE.Mesh(new THREE.BoxGeometry(1.25, elevH, 0.52), mats.stainless);
  beBack.position.set(0, elevH / 2, -0.24);
  beBack.castShadow = true;
  const beFrontCut = new THREE.Mesh(new THREE.BoxGeometry(1.25, elevH, 0.44), mats.stainless);
  beFrontCut.position.set(0, elevH / 2, 0.24);
  const beHead = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.5, 1.35), mats.andritzBlue);
  beHead.position.set(0, elevH + 0.6, 0);
  const chainBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, elevH - 1.0, 0.08), mats.stainlessDark);
  chainBar.position.set(0, elevH / 2, 0.14);
  const BUCKET_N = 14;
  const bucketIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.32, 0.34), mats.hotLimeGlow, BUCKET_N);
  beGroup.add(beBack, beFrontCut, beHead, chainBar, bucketIM);
  root.add(beGroup);

  addLinkCylinder(root, [POS.BE901.x, elevH + 0.2, POS.BE901.z], [POS.BN901.x, 17.5, POS.BN901.z], 0.28, 0.28, mats.stainlessDark);

  const bn901 = createLimeBin('BN-901', 'REBURNED CaO · 330 m³', POS.BN901, mats, '#1e3a5f');
  const bn902 = createLimeBin('BN-902', 'MAKEUP LIME · 140 m³', POS.BN902, mats, '#475569');
  root.add(bn901.group, bn902.group);

  const bl902 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.1), mats.andritzBlue);
  bl902.position.set(POS.BN902.x + POS.BN902.r + 1.2, 0.5, POS.BN902.z);
  const fillPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 15.2, 10), mats.stainlessBright);
  fillPipe.position.set(POS.BN902.x + POS.BN902.r + 0.35, 7.8, POS.BN902.z);
  addLinkCylinder(root, [POS.BN902.x + POS.BN902.r + 0.35, 15.4, POS.BN902.z], [POS.BN902.x + 0.5, 15.8, POS.BN902.z], 0.10, 0.10, mats.stainlessBright);
  root.add(bl902, fillPipe);

  const liftX = -18.0, liftZ = 20.0;
  addLinkCylinder(root, [POS.BN901.x, 2.9, POS.BN901.z], [POS.BN902.x, 2.9, POS.BN902.z], 0.25, 0.25, mats.stainlessDark);
  addLinkCylinder(root, [POS.BN902.x, 2.9, POS.BN902.z], [liftX, 2.9, liftZ], 0.25, 0.25, mats.stainlessDark);

  const binLift = new THREE.Mesh(new THREE.BoxGeometry(0.92, ELEV.RETURN_CONV - 2.2, 0.78), mats.stainless);
  binLift.position.set(liftX, (ELEV.RETURN_CONV + 2.2) / 2, liftZ);
  binLift.castShadow = true;

  const pBinOut = new THREE.Vector3(liftX, ELEV.RETURN_CONV, liftZ);
  const pDaySilo = new THREE.Vector3(POS.BN201.x, ELEV.RETURN_CONV, POS.BN201.z);
  const retDir = pDaySilo.clone().sub(pBinOut);
  const retMid = pBinOut.clone().add(pDaySilo).multiplyScalar(0.5);
  const cv901 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, retDir.length()), mats.andritzBlue);
  cv901.position.copy(retMid);
  cv901.lookAt(pDaySilo);
  cv901.castShadow = true;

  const cvDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 1.2, 12), mats.stainlessDark);
  cvDrop.position.set(POS.BN201.x, ELEV.RETURN_CONV - 0.65, POS.BN201.z);

  const retSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.88),
    new THREE.MeshStandardMaterial({ map: makeSignTexture('CV-901 · CLOSED LIME LOOP', '535 t/d CaO → ADJACENT BN-201', '#14569e', '#ffffff'), side: THREE.DoubleSide })
  );
  retSign.position.set(retMid.x - 0.9, ELEV.RETURN_CONV + 1.05, retMid.z);
  retSign.rotation.y = Math.PI / 2;
  root.add(binLift, cv901, cvDrop, retSign);

  if (cad) {
    cad.addPRS('finnedMotor', mats.andritzBlueDark, [POS.BE901.x + 1.25, elevH + 0.75, POS.BE901.z], [0, 0, 0], [1.05, 1.05, 1.05], 1);
    for (const tz of [-0.55, 0.55]) {
      cad.addPRS('hexBolt', mats.safetyYellow, [POS.BE901.x - 0.68, 0.85, POS.BE901.z + tz], [0, 0, 0], [0.035, 0.25, 0.035], 0);
    }
    for (const bp of [POS.BN901, POS.BN902]) {
      const yTop = 3.2 + bp.h + 2.2;
      for (let v = 0; v < 4; v++) {
        const a = (v / 4) * Math.PI * 2;
        cad.addPRS('pressureGauge', mats.brass, [bp.x + 0.55 + Math.cos(a) * 0.78, yTop, bp.z + Math.sin(a) * 0.78], [0, a, 0], [0.75, 0.75, 0.75], 0);
      }
    }
  }

  return {
    root,
    setCutaway(open) {
      bn901.setCutaway(open);
      bn902.setCutaway(open);
      beFrontCut.visible = !open;
    },
    update(_dt, time) {
      for (let i = 0; i < BUCKET_N; i++) {
        const frac = ((i / BUCKET_N) + time * 0.12) % 1.0;
        dummy.position.set(0, 1.0 + frac * (elevH - 2.0), 0.24);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bucketIM.setMatrixAt(i, dummy.matrix);
      }
      bucketIM.instanceMatrix.needsUpdate = true;
    },
  };
}
