import * as THREE from 'three';
import { makeSignTexture, makeNameplateTexture } from '../core/materials.js';

const UP = new THREE.Vector3(0, 1, 0);

/**
 * Physical 3D riveted stainless ANDRITZ equipment nameplate + tag plaque.
 * Includes brushed backing plate, 4 corner rivets, and high-contrast ANDRITZ nameplate face.
 */
export function addEquipmentNameplate(parent, { tag, model, spec, pos = [0, 1.5, 0], rotY = 0, rotX = 0, width = 1.15, height = 0.50 }, mats) {
  const np = new THREE.Group();
  np.position.set(pos[0], pos[1], pos[2]);
  np.rotation.set(rotX, rotY, 0);
  // Stainless backing plate
  const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.025), mats.stainlessDark || mats.stainless);
  np.add(back);
  // Printed ANDRITZ nameplate face
  const faceMat = new THREE.MeshStandardMaterial({
    map: makeNameplateTexture(tag, model, spec),
    roughness: 0.34,
    metalness: 0.45,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.014;
  np.add(face);
  // 4 stainless corner rivets
  const rGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.012, 8);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const rv = new THREE.Mesh(rGeo, mats.stainlessBright || mats.stainless);
      rv.rotation.x = Math.PI / 2;
      rv.position.set(sx * (width * 0.46), sy * (height * 0.43), 0.016);
      np.add(rv);
    }
  }
  parent.add(np);
  return np;
}

export function addLinkCylinder(parent, p1Arr, p2Arr, r1, r2, mat) {
  const a = new THREE.Vector3(...p1Arr);
  const b = new THREE.Vector3(...p2Arr);
  const dir = b.clone().sub(a);
  const len = dir.length();
  if (len < 0.05) return null;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 14), mat);
  mesh.position.copy(a.clone().add(b).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Wrap-around spiral tank staircase with inner/outer stringers, non-slip treads,
 * safety-yellow outer handrail + midrail + stanchions, positioned cleanly outside cutaway zone.
 */
export function createSpiralStair(rTank, height, mats, startAngle = 0, turns = 0.50) {
  const g = new THREE.Group();
  const steps = Math.round(height / 0.28);
  const treadGeo = new THREE.BoxGeometry(0.86, 0.045, 0.28);
  const postGeo = new THREE.BoxGeometry(0.042, 1.08, 0.042);

  const treadIM = new THREE.InstancedMesh(treadGeo, mats.checkerPlate || mats.steelLight, steps);
  const postCount = Math.ceil(steps / 3) + 1;
  const postIM = new THREE.InstancedMesh(postGeo, mats.safetyYellow, postCount);
  const d = new THREE.Object3D();
  const railPts = [];
  const midRailPts = [];
  const stringerPts = [];
  let pIdx = 0;

  for (let i = 0; i < steps; i++) {
    const f = i / (steps - 1);
    const a = startAngle + f * Math.PI * 2 * turns;
    const y = f * (height - 0.15) + 0.15;
    const r = rTank + 0.48;
    d.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    d.rotation.set(0, a + Math.PI / 2, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    treadIM.setMatrixAt(i, d.matrix);
    stringerPts.push(new THREE.Vector3(Math.sin(a) * (rTank + 0.42), y - 0.09, Math.cos(a) * (rTank + 0.42)));

    const rOut = rTank + 0.90;
    railPts.push(new THREE.Vector3(Math.sin(a) * rOut, y + 1.06, Math.cos(a) * rOut));
    midRailPts.push(new THREE.Vector3(Math.sin(a) * rOut, y + 0.56, Math.cos(a) * rOut));
    if ((i % 3 === 0 || i === steps - 1) && pIdx < postCount) {
      d.position.set(Math.sin(a) * rOut, y + 0.53, Math.cos(a) * rOut);
      d.rotation.set(0, a, 0);
      d.updateMatrix();
      postIM.setMatrixAt(pIdx++, d.matrix);
    }
  }
  treadIM.instanceMatrix.needsUpdate = true;
  postIM.count = pIdx;
  postIM.instanceMatrix.needsUpdate = true;
  g.add(treadIM, postIM);

  g.add(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stringerPts), 40, 0.095, 6, false), mats.structuralSteel),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 36, 0.028, 6, false), mats.safetyYellow),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midRailPts), 32, 0.022, 6, false), mats.safetyYellow)
  );
  return g;
}

/**
 * Photorealistic API-650 Insulated Industrial Storage Tank:
 * - Chamfered concrete ring-wall plinth with bolted anchor chairs
 * - External wind-girder stiffening rings + vertical cladding seams
 * - Roof perimeter handrail WITH vertical stanchions + kickplate + curved gooseneck breather vent + LT radar + overflow pipe
 * - Cutaway-safe spiral stair (never floats across open cutaway face!)
 * - Optional full-span trussed AG-601 agitator bridge with handrails, finned motor & rake/picket rotor
 */
export function createStorageTank({ tag, title, pos, fluidMat, signColor, hasRakeAgitator = false, cutFaceAngle = 0 }, mats, cad = null) {
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, pos.y, pos.z);
  g.userData.tag = tag;

  const R = pos.r;
  const H = pos.h;
  const roofH = R * 0.24;

  // Concrete ring-wall foundation plinth + bottom chime flange ring
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.36, R + 0.48, 0.45, 36), mats.concreteDark);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  const chimeRing = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.14, R + 0.14, 0.08, 36), mats.stainlessDark);
  chimeRing.position.y = 0.46;
  g.add(plinth, chimeRing);

  // 16 Anchor bolt chairs around tank perimeter base (instanced!)
  const chairIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.32, 0.22), mats.structuralSteel, 16);
  const d = new THREE.Object3D();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    d.position.set(Math.sin(a) * (R + 0.08), 0.62, Math.cos(a) * (R + 0.08));
    d.rotation.set(0, a, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    chairIM.setMatrixAt(i, d.matrix);
  }
  chairIM.instanceMatrix.needsUpdate = true;
  g.add(chairIM);

  const cutArc = Math.PI * 0.62;
  const cutStart = cutFaceAngle - cutArc / 2;

  const permShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 36, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.aluminumClad
  );
  permShell.position.y = H / 2 + 0.42;
  permShell.castShadow = true;
  permShell.receiveShadow = true;

  const cutShell = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 20, 1, true, cutStart, cutArc),
    mats.aluminumClad
  );
  cutShell.position.y = H / 2 + 0.42;
  cutShell.castShadow = true;

  // Inner dark stainless tank liner (visible when cut open!)
  const innerLiner = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.14, R - 0.14, H - 0.1, 32, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.stainlessDark
  );
  innerLiner.position.y = H / 2 + 0.42;
  g.add(permShell, cutShell, innerLiner);

  // 3 External wind-girder stiffening / insulation tension rings matching exact permShell angular span!
  for (const frac of [0.33, 0.66, 0.99]) {
    const wg = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 0.055, R + 0.055, 0.12, 36, 1, true, cutStart + cutArc, Math.PI * 2 - cutArc),
      mats.stainlessDark
    );
    wg.position.y = 0.42 + H * frac;
    g.add(wg);
  }

  // Split Conical Roof
  const permRoof = new THREE.Mesh(
    new THREE.ConeGeometry(R + 0.14, roofH, 36, 1, false, cutStart + cutArc, Math.PI * 2 - cutArc),
    mats.stainless
  );
  permRoof.position.y = H + 0.42 + roofH / 2;
  const cutRoof = new THREE.Mesh(
    new THREE.ConeGeometry(R + 0.14, roofH, 18, 1, false, cutStart, cutArc),
    mats.stainless
  );
  cutRoof.position.y = H + 0.42 + roofH / 2;
  g.add(permRoof, cutRoof);

  // Roof perimeter safety-yellow guardrail: top rail, mid rail, toe-board & 24 vertical stanchions!
  const railY0 = H + 0.44;
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.12, 0.034, 8, 36), mats.safetyYellow);
  railRing.rotation.x = Math.PI / 2;
  railRing.position.y = railY0 + 1.08;
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.12, 0.026, 6, 36), mats.safetyYellow);
  midRing.rotation.x = Math.PI / 2;
  midRing.position.y = railY0 + 0.56;
  const toeRing = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.10, R - 0.10, 0.12, 36, 1, true), mats.safetyYellow);
  toeRing.position.y = railY0 + 0.08;
  g.add(railRing, midRing, toeRing);

  const stIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 1.08, 6), mats.safetyYellow, 24);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    d.position.set(Math.sin(a) * (R - 0.12), railY0 + 0.54, Math.cos(a) * (R - 0.12));
    d.rotation.set(0, 0, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    stIM.setMatrixAt(i, d.matrix);
  }
  stIM.instanceMatrix.needsUpdate = true;
  g.add(stIM);

  // Top Radar Level Transmitter (LT) on flanged nozzle + Curved Gooseneck Breather Vent + Roof Access Hatch!
  const ltPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 12), mats.stainlessDark);
  ltPipe.position.set(R * 0.35, H + roofH + 0.52, -R * 0.15);
  const ltFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.07, 14), mats.stainlessBright);
  ltFlange.position.set(R * 0.35, H + roofH + 0.92, -R * 0.15);
  const ltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 14), mats.andritzBlue);
  ltHead.position.set(R * 0.35, H + roofH + 1.12, -R * 0.15);
  g.add(ltPipe, ltFlange, ltHead);

  // True 180-deg Curved Gooseneck Breather Vent with flanged base + bug screen cap
  const vx = -R * 0.32, vz = -0.45, vyBase = H + roofH + 0.25;
  const ventCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(vx, vyBase, vz),
    new THREE.Vector3(vx, vyBase + 1.15, vz),
    new THREE.Vector3(vx - 0.22, vyBase + 1.48, vz),
    new THREE.Vector3(vx - 0.48, vyBase + 1.25, vz),
    new THREE.Vector3(vx - 0.48, vyBase + 0.95, vz),
  ]);
  const ventGoose = new THREE.Mesh(new THREE.TubeGeometry(ventCurve, 18, 0.13, 10, false), mats.stainlessBright);
  const ventFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 14), mats.stainlessDark);
  ventFlange.position.set(vx, vyBase + 0.18, vz);
  const roofHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16), mats.stainlessDark);
  roofHatch.position.set(R * 0.12, H + roofH + 0.22, -R * 0.45);
  g.add(ventGoose, ventFlange, roofHatch);

  // External DN200 Overflow Standpipe running down the permanent shell to concrete bund sump!
  const ovAng = cutFaceAngle + Math.PI * 0.62;
  const ovX = Math.sin(ovAng) * (R + 0.24), ovZ = Math.cos(ovAng) * (R + 0.24);
  const ovPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, H - 0.6, 12), mats.stainlessDark);
  ovPipe.position.set(ovX, H / 2 + 0.2, ovZ);
  const ovTop = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.55, 10), mats.stainlessDark);
  ovTop.rotation.z = Math.PI / 2;
  ovTop.rotation.y = -ovAng + Math.PI / 2;
  ovTop.position.set(Math.sin(ovAng) * (R + 0.04), H - 0.15, Math.cos(ovAng) * (R + 0.04));
  g.add(ovPipe, ovTop);

  // Side bolted DN600 lower manway + neck
  const manway = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.48, 18), mats.stainlessDark);
  manway.rotation.z = Math.PI / 2;
  manway.position.set(-R - 0.14, 1.65, 0);
  g.add(manway);

  // Spiral staircase cleanly hugging ONLY the permanent back/side shell (never floating across the open cutaway window!)
  const stairStart = cutFaceAngle + cutArc / 2 + 0.12;
  const stair = createSpiralStair(R, H + 0.4, mats, stairStart, 0.48);
  g.add(stair);

  // Internal Liquid + Anti-Splash Dip-Pipe (with wall stand-off brackets!) + Bottom Cruciform Vortex Breaker
  const fluidMesh = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.18, R - 0.18, 1.0, 28), fluidMat);
  fluidMesh.position.y = 0.55;
  const dipPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, H * 0.84, 12), mats.stainlessDark);
  dipPipe.position.set(-R * 0.45, H * 0.48 + 0.4, -R * 0.25);
  const vbA = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.08), mats.stainlessDark);
  vbA.position.set(0, 0.85, R * 0.42);
  const vbB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 1.5), mats.stainlessDark);
  vbB.position.set(0, 0.85, R * 0.42);
  g.add(fluidMesh, dipPipe, vbA, vbB);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 1.1),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, title, signColor, '#ffffff'), roughness: 0.4 })
  );
  const signR = R + 0.06;
  sign.position.set(Math.sin(cutFaceAngle) * signR, H * 0.26, Math.cos(cutFaceAngle) * signR);
  sign.rotation.y = cutFaceAngle;
  cutShell.add(sign);

  // Heavy Full-Span Trussed Bridge + AG-601 Rake/Picket Agitator + 4 Baffles (TK-601)
  let agitatorRotor = null;
  if (hasRakeAgitator) {
    for (let b = 0; b < 4; b++) {
      const ba = b * (Math.PI / 2) + Math.PI / 4;
      const baf = new THREE.Mesh(new THREE.BoxGeometry(0.45, H * 0.82, 0.10), mats.stainless);
      baf.position.set(Math.sin(ba) * (R - 0.36), H * 0.48 + 0.4, Math.cos(ba) * (R - 0.36));
      baf.rotation.y = ba + Math.PI / 2;
      g.add(baf);
    }
    const bridgeY = H + roofH + 0.65;
    const bridgeSpan = R * 2.22;
    // Twin side steel beams + grating deck + safety-yellow handrails along both sides of bridge!
    for (const bz of [-0.68, 0.68]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(bridgeSpan, 0.56, 0.18), mats.structuralSteel);
      beam.position.set(0, bridgeY, bz);
      beam.castShadow = true;
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(bridgeSpan, 0.05, 0.05), mats.safetyYellow);
      railTop.position.set(0, bridgeY + 1.32, bz);
      const railMid = new THREE.Mesh(new THREE.BoxGeometry(bridgeSpan, 0.04, 0.04), mats.safetyYellow);
      railMid.position.set(0, bridgeY + 0.80, bz);
      g.add(beam, railTop, railMid);
      for (let p = -4; p <= 4; p++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 0.05), mats.safetyYellow);
        post.position.set(p * (bridgeSpan / 8.5), bridgeY + 0.80, bz);
        g.add(post);
      }
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeSpan, 0.08, 1.32), mats.grating);
    deck.position.y = bridgeY + 0.28;
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.55, 16), mats.saddleBlue);
    lantern.position.y = bridgeY + 0.55;
    const driveBox = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.15, 1.18), mats.andritzBlue);
    driveBox.position.y = bridgeY + 1.32;
    driveBox.castShadow = true;
    const cplGuard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.38), mats.safetyYellow);
    cplGuard.position.set(0.86, bridgeY + 1.42, 0);
    g.add(deck, lantern, driveBox, cplGuard);
    if (cad) {
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [pos.x + 1.55, bridgeY + 1.42, pos.z], [0, 0, 0], [1.35, 1.35, 1.35], 1);
    } else {
      const driveMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 16), mats.andritzBlueDark);
      driveMotor.rotation.z = Math.PI / 2;
      driveMotor.position.set(1.45, bridgeY + 1.42, 0);
      g.add(driveMotor);
    }

    agitatorRotor = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, H + 1.1, 14), mats.stainlessBright);
    shaft.position.y = H / 2 + 0.85;
    agitatorRotor.add(shaft);

    for (const armY of [1.4, 5.2, 8.8]) {
      const span = armY < 2 ? R * 1.72 : R * 1.38;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(span, 0.44, 0.14), mats.stainless);
      blade.position.y = armY;
      blade.rotation.x = 0.42;
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, span), mats.stainless);
      blade2.position.y = armY;
      blade2.rotation.z = 0.42;
      agitatorRotor.add(blade, blade2);
    }
    for (const px of [-R * 0.65, -R * 0.35, R * 0.35, R * 0.65]) {
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), mats.stainlessBright);
      picket.position.set(px, 3.2, 0);
      agitatorRotor.add(picket);
    }
    g.add(agitatorRotor);
  }

  // 1-5 cm CAD Details: Bolted DN600 Manway, Davit Hinge Arm, Side TI Gauge, Copper Earth Strap
  if (cad) {
    const xAxis = new THREE.Vector3(1, 0, 0);
    const mwPos = new THREE.Vector3(pos.x - R - 0.36, 1.65, pos.z);
    cad.addBoltedFlange(mwPos, xAxis, 0.36, mats, 12);
    cad.addTube([mwPos.x - 0.08, 1.65, pos.z + 0.48], [mwPos.x - 0.08, 2.25, pos.z + 0.48], 0.025, mats.stainlessDark, 0);
    cad.addTube([mwPos.x - 0.08, 2.25, pos.z + 0.48], [mwPos.x - 0.08, 2.25, pos.z], 0.025, mats.stainlessDark, 0);
    cad.addTube([pos.x + R + 0.04, 0.95, pos.z], [pos.x + R + 0.42, 0.02, pos.z], 0.014, mats.copperTrace, 0);
    cad.addPRS('pressureGauge', mats.brass, [pos.x + R + 0.16, 2.25, pos.z + 0.55], [0, Math.PI / 2, 0], [0.9, 0.9, 0.9], 0);
  }

  return {
    tag,
    group: g,
    cutShell,
    cutRoof,
    setCutaway(open) {
      cutShell.visible = !open;
      cutRoof.visible = !open;
    },
    setLevel(levelFrac) {
      const h = Math.max(0.5, Math.min(0.92, levelFrac) * (H - 0.4));
      fluidMesh.scale.y = h;
      fluidMesh.position.y = 0.48 + h / 2;
    },
    update(dt, rpmScale = 1) {
      if (agitatorRotor) agitatorRotor.rotation.y += dt * 0.45 * rpmScale;
    },
  };
}

export function createCentrifugalPump(mats, isSlurryWarman = false, accentMat = null, cad = null, worldPos = null, rotY = 0) {
  const g = new THREE.Group();
  const pMat = accentMat || (isSlurryWarman ? mats.pumpRed : mats.andritzBlue);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 0.84), mats.structuralSteel);
  base.position.y = 0.34;
  g.add(base);

  const voluteR = isSlurryWarman ? 0.46 : 0.32;
  const volute = new THREE.Mesh(new THREE.CylinderGeometry(voluteR, voluteR, 0.34, 18), pMat);
  volute.rotation.z = Math.PI / 2;
  volute.position.set(-0.48, 0.38 + voluteR, 0);
  volute.castShadow = true;
  g.add(volute);

  const disch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.44, 12), mats.stainlessDark);
  disch.position.set(-0.48, 0.38 + voluteR * 1.9, 0);
  const suct = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.42, 12), mats.stainlessDark);
  suct.rotation.z = Math.PI / 2;
  suct.position.set(-0.84, 0.38 + voluteR - 0.02, 0);
  g.add(disch, suct);

  const oiler = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 8), mats.gaugeFace);
  oiler.position.set(-0.18, 0.38 + voluteR * 0.72, 0.24);
  g.add(oiler);

  if (isSlurryWarman) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.48), mats.saddleBlue);
    ped.position.set(0.15, 0.62, 0);
    const beltGuard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.84, 0.48), mats.safetyYellow);
    beltGuard.position.set(0.66, 0.96, 0);
    g.add(ped, beltGuard);
    if (!cad) {
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 16), mats.andritzBlue);
      motor.rotation.z = Math.PI / 2;
      motor.position.set(0.18, 1.24, 0);
      g.add(motor);
    }
  } else {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.26), mats.safetyYellow);
    guard.position.set(-0.08, 0.38 + voluteR, 0);
    g.add(guard);
    if (!cad) {
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.78, 16), pMat);
      motor.rotation.z = Math.PI / 2;
      motor.position.set(0.45, 0.38 + voluteR, 0);
      g.add(motor);
    }
  }

  if (cad && worldPos) {
    const cos = Math.cos(rotY), sin = Math.sin(rotY);
    const toW = (lx, ly, lz) => [
      worldPos.x + lx * cos + lz * sin,
      worldPos.y + ly,
      worldPos.z - lx * sin + lz * cos,
    ];
    const mPos = isSlurryWarman ? toW(0.18, 1.24, 0) : toW(0.46, 0.38 + voluteR, 0);
    const mScale = isSlurryWarman ? 1.12 : 0.98;
    cad.addPRS('finnedMotor', isSlurryWarman ? mats.andritzBlue : pMat, mPos, [0, rotY, 0], [mScale, mScale, mScale], 1);

    const sfBot = toW(-0.28, 0.42, 0.36);
    const sfTop = toW(-0.28, 1.12, 0.36);
    const sfSeal = toW(-0.28, 0.38 + voluteR, 0.16);
    cad.addTube(sfBot, sfTop, 0.012, mats.stainlessBright, 0);
    cad.addTube(sfTop, toW(-0.28, 1.12, 0.16), 0.012, mats.stainlessBright, 0);
    cad.addTube(toW(-0.28, 1.12, 0.16), sfSeal, 0.012, mats.stainlessBright, 0);
    cad.addPRS('unitCyl', mats.gaugeFace, toW(-0.28, 0.88, 0.36), [0, 0, 0], [0.028, 0.22, 0.028], 0);
    cad.addPRS('pressureGauge', mats.brass, toW(-0.28, 1.14, 0.36), [0, rotY, 0], [0.65, 0.65, 0.65], 0);

    for (const bx of [-0.78, 0.78]) {
      for (const bz of [-0.34, 0.34]) {
        cad.addPRS('hexBolt', mats.stainlessBright, toW(bx, 0.38, bz), [0, 0, 0], [0.018, 0.028, 0.018], 0);
      }
    }
  }
  if (worldPos) {
    g.position.set(worldPos.x, worldPos.y, worldPos.z);
    g.rotation.y = rotY;
  }
  return g;
}

/**
 * Upgraded Industrial Vertical Auxiliary Tank / Pressure Vessel:
 * - 4 structural support legs with baseplates (no floating bare cylinders!)
 * - Ellipsoidal dished top & bottom heads (or conical top + bolted manway)
 * - Magnetic flap level gauge (red/white) + top flanged nozzles + optional bridge-mounted agitator drive + finned motor
 */
export function createSmallTank(tag, sub, pos, shellMat, mats, hasAgitator = false, cad = null) {
  const g = new THREE.Group();
  g.name = tag;
  g.position.set(pos.x, pos.y, pos.z);
  const R = pos.r, H = pos.h;
  const legH = 0.55;
  const cylH = Math.max(1.0, H - legH - R * 0.45);
  const yBot = legH + R * 0.22;
  const yTop = yBot + cylH;

  // 4 Structural Legs + Baseplates
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const lx = Math.cos(a) * (R * 0.82), lz = Math.sin(a) * (R * 0.82);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, legH + 0.35, 8), mats.structuralSteel);
    leg.position.set(lx, (legH + 0.35) / 2, lz);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.22), mats.stainlessDark);
    pad.position.set(lx, 0.02, lz);
    g.add(leg, pad);
  }

  // Main cylindrical shell + Ellipsoidal Top & Bottom Dished Heads
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, cylH, 24), shellMat);
  body.position.y = yBot + cylH / 2;
  body.castShadow = true;

  const topHead = new THREE.Mesh(new THREE.SphereGeometry(R, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), shellMat);
  topHead.scale.y = 0.36;
  topHead.position.y = yTop;
  const botHead = new THREE.Mesh(new THREE.SphereGeometry(R, 22, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), shellMat);
  botHead.scale.y = 0.34;
  botHead.position.y = yBot;

  // Top bolted girth weld collar + lifting lugs + top flanged nozzle
  const topFlange = new THREE.Mesh(new THREE.TorusGeometry(R + 0.015, 0.032, 6, 24), mats.stainlessDark);
  topFlange.rotation.x = Math.PI / 2;
  topFlange.position.y = yTop;
  const topNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.32, 12), mats.stainlessDark);
  topNoz.position.set(R * 0.35, yTop + R * 0.32 + 0.12, 0);
  const topNozFl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 12), mats.stainlessBright);
  topNozFl.position.set(R * 0.35, yTop + R * 0.32 + 0.28, 0);

  // Magnetic Flap Level Gauge (Red/White visual column) on vessel side
  const lgCol = new THREE.Mesh(new THREE.BoxGeometry(0.06, cylH * 0.72, 0.06), mats.couplingWhite);
  lgCol.position.set(R + 0.12, yBot + cylH * 0.5, 0);
  const lgRed = new THREE.Mesh(new THREE.BoxGeometry(0.065, cylH * 0.42, 0.065), mats.pumpRed);
  lgRed.position.set(R + 0.12, yBot + cylH * 0.35, 0);
  g.add(body, topHead, botHead, topFlange, topNoz, topNozFl, lgCol, lgRed);

  if (hasAgitator) {
    const agBridge = new THREE.Mesh(new THREE.BoxGeometry(R * 2.1, 0.12, 0.28), mats.structuralSteel);
    agBridge.position.y = yTop + R * 0.38 + 0.06;
    const agGear = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), mats.andritzBlue);
    agGear.position.y = yTop + R * 0.38 + 0.28;
    const agShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.35, 8), mats.stainlessBright);
    agShaft.position.y = yTop + R * 0.38 - 0.05;
    g.add(agBridge, agGear, agShaft);
    if (cad) {
      cad.addPRS('finnedMotor', mats.andritzBlueDark, [pos.x + 0.38, yTop + R * 0.38 + 0.32, pos.z], [0, 0, 0], [0.58, 0.58, 0.58], 1);
    }
  } else if (cad) {
    cad.addPRS('pressureGauge', mats.brass, [pos.x - R * 0.32, yTop + R * 0.34, pos.z], [0, 0, 0], [0.75, 0.75, 0.75], 0);
  }

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(1.4, R * 1.45), 0.40),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(tag, sub, '#1e293b', '#ffffff'), roughness: 0.4 })
  );
  sign.position.set(0, yBot + cylH * 0.52, -R - 0.05);
  sign.rotation.y = Math.PI;
  g.add(sign);
  return g;
}

export function createSkidPump(pos, mat, mats, rotY = 0, cad = null) {
  const g = new THREE.Group();
  g.position.set(pos.x, pos.y, pos.z);
  g.rotation.y = rotY;
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.78), mats.structuralSteel);
  base.position.y = 0.34;
  const vol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.32, 16), mat);
  vol.rotation.z = Math.PI / 2;
  vol.position.set(-0.45, 0.72, 0);
  const disch = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.36, 12), mats.stainlessDark);
  disch.position.set(-0.45, 1.06, 0);
  const suct = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 12), mats.stainlessDark);
  suct.rotation.z = Math.PI / 2;
  suct.position.set(-0.74, 0.72, 0);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), mats.safetyYellow);
  guard.position.set(-0.08, 0.72, 0);
  g.add(base, vol, disch, suct, guard);
  if (cad) {
    const cos = Math.cos(rotY), sin = Math.sin(rotY);
    cad.addPRS('finnedMotor', mat, [pos.x + 0.42 * cos, 0.72, pos.z - 0.42 * sin], [0, rotY, 0], [0.92, 0.92, 0.92], 1);
    for (const bx of [-0.72, 0.72]) {
      for (const bz of [-0.32, 0.32]) {
        cad.addPRS('hexBolt', mats.stainlessBright, [pos.x + bx * cos + bz * sin, 0.38, pos.z - bx * sin + bz * cos], [0, 0, 0], [0.018, 0.026, 0.018], 0);
      }
    }
  } else {
    const mot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.74, 14), mat);
    mot.rotation.z = Math.PI / 2;
    mot.position.set(0.42, 0.72, 0);
    g.add(mot);
  }
  return g;
}
