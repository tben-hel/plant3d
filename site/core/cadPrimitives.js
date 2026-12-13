import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const UP = new THREE.Vector3(0, 1, 0);

function prepGeo(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  // Keep position + normal + uv for clean merging and full mobile Metal/Adreno/Mali shader safety
  const keep = new THREE.BufferGeometry();
  keep.setAttribute('position', g.attributes.position);
  keep.setAttribute('normal', g.attributes.normal);
  if (g.attributes.uv) {
    keep.setAttribute('uv', g.attributes.uv);
  } else {
    const count = g.attributes.position.count;
    keep.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return keep;
}

function mergeParts(parts) {
  const prepped = parts.map(p => {
    const g = prepGeo(p.geo);
    if (p.pos || p.rot || p.scale) {
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      if (p.rot) q.setFromEuler(new THREE.Euler(...p.rot));
      m.compose(
        new THREE.Vector3(...(p.pos || [0, 0, 0])),
        q,
        new THREE.Vector3(...(p.scale || [1, 1, 1]))
      );
      g.applyMatrix4(m);
    }
    return g;
  });
  const merged = mergeGeometries(prepped, false);
  prepped.forEach(g => g.dispose());
  return merged;
}

/**
 * Shared library of exact 1-5 cm (10-50 mm) mechanical, structural, piping, and I&C unit geometries.
 * Every geometry is built once and instanced globally via PartBatcher for <120 total WebGL draw calls!
 */
export function createCADGeometryLibrary() {
  // 1. Extruded H/I-Beam unit profile (1 m along Y, depth 1 m along X, flange width 1 m along Z)
  const ibeam = mergeParts([
    { geo: new THREE.BoxGeometry(0.11, 1.0, 1.0), pos: [-0.445, 0, 0] },
    { geo: new THREE.BoxGeometry(0.11, 1.0, 1.0), pos: [0.445, 0, 0] },
    { geo: new THREE.BoxGeometry(0.80, 1.0, 0.085), pos: [0, 0, 0] },
  ]);

  // 2. Column Baseplate + 4 Stiffener Gussets (unit 1x1 footprint, y=0..0.18)
  const baseplate = mergeParts([
    { geo: new THREE.BoxGeometry(1.0, 0.04, 1.0), pos: [0, 0.02, 0] },
    { geo: new THREE.BoxGeometry(0.28, 0.16, 0.025), pos: [-0.30, 0.10, 0] },
    { geo: new THREE.BoxGeometry(0.28, 0.16, 0.025), pos: [0.30, 0.10, 0] },
    { geo: new THREE.BoxGeometry(0.025, 0.16, 0.28), pos: [0, 0.10, -0.30] },
    { geo: new THREE.BoxGeometry(0.025, 0.16, 0.28), pos: [0, 0.10, 0.30] },
  ]);

  // 3. M20 / M24 Hex Bolt Head + Washer + Threaded Nut & Stud (oriented along +Y, unit radius=1 -> scale by 0.022 m!)
  const hexBolt = mergeParts([
    { geo: new THREE.CylinderGeometry(1.0, 1.0, 0.72, 6), pos: [0, 1.45, 0] },   // top hex head
    { geo: new THREE.CylinderGeometry(1.18, 1.18, 0.16, 10), pos: [0, 1.02, 0] }, // washer
    { geo: new THREE.CylinderGeometry(0.58, 0.58, 3.0, 6), pos: [0, 0, 0] },     // threaded stud
    { geo: new THREE.CylinderGeometry(1.0, 1.0, 0.72, 6), pos: [0, -1.45, 0] },  // bottom hex nut
  ]);

  // 4. EN 1092-1 PN16 Raised-Face Flange Pair (unit pipe radius=1, axis along Y)
  const flangePair = mergeParts([
    { geo: new THREE.CylinderGeometry(1.58, 1.58, 0.16, 16), pos: [0, 0.10, 0] },
    { geo: new THREE.CylinderGeometry(1.58, 1.58, 0.16, 16), pos: [0, -0.10, 0] },
    { geo: new THREE.CylinderGeometry(1.22, 1.10, 0.16, 14), pos: [0, 0.24, 0] }, // weld-neck taper
    { geo: new THREE.CylinderGeometry(1.10, 1.22, 0.16, 14), pos: [0, -0.24, 0] },
  ]);

  // 5. True Swept 90-Degree Long-Radius Elbow (unit pipe radius=1, bend radius R=1.50 in +X/+Y quadrant)
  // Arc starts at (0, 0, 0) moving +X -> bends to (1.5, 1.5, 0) moving +Y; centered at (0, 1.5, 0)!
  const elbowCurve = new THREE.Curve();
  elbowCurve.getPoint = (t) => {
    const a = -Math.PI / 2 + t * (Math.PI / 2); // -90 deg -> 0 deg
    return new THREE.Vector3(Math.cos(a) * 1.5, 1.5 + Math.sin(a) * 1.5, 0);
  };
  const elbow90 = prepGeo(new THREE.TubeGeometry(elbowCurve, 10, 1.0, 10, false));

  // 6. Inverted-T Insulated Pipe Shoe Saddle (12 cm tall, resting on pipe rack beams)
  const pipeShoe = mergeParts([
    { geo: new THREE.BoxGeometry(0.24, 0.025, 0.34), pos: [0, 0.012, 0] },     // sliding base plate
    { geo: new THREE.BoxGeometry(0.03, 0.13, 0.32), pos: [0, 0.08, 0] },      // vertical web
    { geo: new THREE.BoxGeometry(0.20, 0.025, 0.32), pos: [0, 0.145, 0] },    // curved cradle seat
  ]);

  // 7. Variable Spring-Can Pipe Hanger (F-Type)
  const springHanger = mergeParts([
    { geo: new THREE.CylinderGeometry(0.085, 0.085, 0.42, 10), pos: [0, 0.21, 0] },
    { geo: new THREE.CylinderGeometry(0.016, 0.016, 0.85, 6), pos: [0, 0.72, 0] },
    { geo: new THREE.BoxGeometry(0.18, 0.03, 0.18), pos: [0, 0.015, 0] },
  ]);

  // 8. IEC Finned TEFC Electric Motor (axis along +X, length ~0.95 m, body R=0.26 m -> scalable!)
  const motorParts = [
    { geo: new THREE.CylinderGeometry(0.24, 0.24, 0.68, 16), rot: [0, 0, Math.PI / 2], pos: [0, 0, 0] }, // stator core
    { geo: new THREE.CylinderGeometry(0.255, 0.245, 0.22, 16), rot: [0, 0, Math.PI / 2], pos: [0.42, 0, 0] }, // rear fan cowl
    { geo: new THREE.CylinderGeometry(0.23, 0.18, 0.14, 14), rot: [0, 0, Math.PI / 2], pos: [-0.38, 0, 0] }, // DE endshield
    { geo: new THREE.BoxGeometry(0.18, 0.14, 0.18), pos: [-0.04, 0.31, 0] }, // top terminal box
    { geo: new THREE.CylinderGeometry(0.024, 0.024, 0.09, 8), rot: [Math.PI / 2, 0, 0], pos: [-0.04, 0.31, 0.12] }, // M32 gland
    { geo: new THREE.TorusGeometry(0.045, 0.012, 6, 12), pos: [0.14, 0.30, 0] }, // lifting eyebolt
    { geo: new THREE.BoxGeometry(0.56, 0.05, 0.44), pos: [0, -0.255, 0] }, // bolted mounting feet
  ];
  // 16 axial cooling fins (1.5 cm height) around motor barrel!
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    if (Math.abs(Math.sin(a) - 1) < 0.12 || Math.abs(Math.sin(a) + 1) < 0.15) continue;
    motorParts.push({
      geo: new THREE.BoxGeometry(0.62, 0.016, 0.036),
      pos: [0, Math.sin(a) * 0.252, Math.cos(a) * 0.252],
      rot: [a, 0, 0],
    });
  }
  const finnedMotor = mergeParts(motorParts);

  // 9. Wafer Knife-Gate Valve Body + Packing Gland + Yoke + Pneumatic Cylinder (oriented with flow along X, stem along +Y)
  const knifeGate = mergeParts([
    { geo: new THREE.BoxGeometry(0.11, 0.56, 0.44), pos: [0, 0.05, 0] },      // wafer stainless chest
    { geo: new THREE.BoxGeometry(0.15, 0.08, 0.42), pos: [0, 0.35, 0] },      // bolted packing gland
    { geo: new THREE.BoxGeometry(0.04, 0.44, 0.05), pos: [0, 0.58, -0.15] },  // left yoke pillar
    { geo: new THREE.BoxGeometry(0.04, 0.44, 0.05), pos: [0, 0.58, 0.15] },   // right yoke pillar
    { geo: new THREE.BoxGeometry(0.16, 0.05, 0.38), pos: [0, 0.80, 0] },      // top yoke plate
    { geo: new THREE.CylinderGeometry(0.11, 0.11, 0.42, 12), pos: [0, 1.04, 0] }, // pneumatic cylinder
    { geo: new THREE.CylinderGeometry(0.028, 0.028, 0.44, 8), pos: [0, 0.58, 0] }, // rising stem
  ]);

  // 10. Pneumatic Diaphragm Control Valve Body + Bonnet + Diaphragm Dome + HART Positioner
  const controlValve = mergeParts([
    { geo: new THREE.SphereGeometry(0.24, 12, 10), pos: [0, 0, 0] },          // globe/segment body
    { geo: new THREE.CylinderGeometry(0.09, 0.12, 0.24, 10), pos: [0, 0.26, 0] }, // bolted bonnet
    { geo: new THREE.BoxGeometry(0.035, 0.34, 0.04), pos: [0, 0.52, -0.11] }, // yoke legs
    { geo: new THREE.BoxGeometry(0.035, 0.34, 0.04), pos: [0, 0.52, 0.11] },
    { geo: new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), pos: [0, 0.52, 0] }, // valve stem
    { geo: new THREE.CylinderGeometry(0.24, 0.24, 0.13, 16), pos: [0, 0.76, 0] }, // diaphragm dome
    { geo: new THREE.BoxGeometry(0.11, 0.15, 0.10), pos: [0.10, 0.52, 0.12] },    // smart HART positioner
  ]);

  // 11. Flanged Swing Check Valve (with top bolted cover + external counterweight lever arm)
  const checkValve = mergeParts([
    { geo: new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12), rot: [0, 0, Math.PI / 2], pos: [0, 0, 0] },
    { geo: new THREE.CylinderGeometry(0.17, 0.17, 0.08, 12), pos: [0, 0.20, 0] }, // top cover flange
    { geo: new THREE.BoxGeometry(0.28, 0.03, 0.03), pos: [0.10, 0.06, 0.22] },    // external lever arm
    { geo: new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10), rot: [Math.PI / 2, 0, 0], pos: [0.22, 0.06, 0.22] }, // counterweight
  ]);

  // 12. Valve Handwheel (Spoked wheel, unit radius = 0.20 m)
  const handwheel = mergeParts([
    { geo: new THREE.TorusGeometry(0.20, 0.018, 8, 16), rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.CylinderGeometry(0.014, 0.014, 0.38, 6), rot: [0, 0, Math.PI / 2] },
    { geo: new THREE.CylinderGeometry(0.014, 0.014, 0.38, 6), rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.CylinderGeometry(0.042, 0.042, 0.04, 10) },
  ]);

  // 13. Ø 100 mm Industrial Pressure Gauge (PI) + Siphon Stem + Isolation Needle Valve
  const pressureGauge = mergeParts([
    { geo: new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), pos: [0, 0.09, 0] },
    { geo: new THREE.BoxGeometry(0.045, 0.04, 0.045), pos: [0, 0.14, 0] },         // isolation valve
    { geo: new THREE.CylinderGeometry(0.065, 0.065, 0.042, 14), rot: [Math.PI / 2, 0, 0], pos: [0, 0.24, 0] }, // Ø 130 mm bezel
  ]);

  // 14. Magnetic Flowmeter (FIT) Spool + Neck + Transmitter Head
  const magmeter = mergeParts([
    { geo: new THREE.CylinderGeometry(0.22, 0.22, 0.44, 14), rot: [0, 0, Math.PI / 2] },
    { geo: new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), pos: [0, 0.28, 0] },
    { geo: new THREE.BoxGeometry(0.18, 0.16, 0.15), pos: [0, 0.45, 0] },
  ]);

  // 15. Differential Pressure Transmitter (DPT) + 3-Valve Manifold + Stanchion Post
  const dptStation = mergeParts([
    { geo: new THREE.CylinderGeometry(0.032, 0.032, 1.35, 8), pos: [0, 0.675, 0] }, // 2" stanchion
    { geo: new THREE.BoxGeometry(0.16, 0.025, 0.16), pos: [0, 0.012, 0] },          // baseplate
    { geo: new THREE.BoxGeometry(0.14, 0.08, 0.09), pos: [0.06, 1.24, 0] },         // 3-valve manifold
    { geo: new THREE.CylinderGeometry(0.065, 0.065, 0.14, 10), rot: [0, 0, Math.PI / 2], pos: [0.08, 1.36, 0] }, // transmitter head
  ]);

  // 16. Local Control Station (LCS — IP66 Enclosure + Stanchion + Disconnect + E-Stop Boss)
  const lcsStation = mergeParts([
    { geo: new THREE.CylinderGeometry(0.036, 0.036, 1.32, 8), pos: [0, 0.66, 0] },
    { geo: new THREE.BoxGeometry(0.20, 0.025, 0.20), pos: [0, 0.012, 0] },
    { geo: new THREE.BoxGeometry(0.22, 0.34, 0.14), pos: [0, 1.26, 0.05] },
  ]);

  // 17. 3 cm Brass Flat-Fan Spray Nozzle
  const sprayNozzle = mergeParts([
    { geo: new THREE.CylinderGeometry(0.020, 0.020, 0.035, 6), pos: [0, -0.018, 0] },
    { geo: new THREE.ConeGeometry(0.016, 0.028, 6), rot: [Math.PI, 0, 0], pos: [0, -0.048, 0] },
  ]);

  // 18. Pillar Fire Hydrant (Red Industrial Dual-Storz)
  const hydrant = mergeParts([
    { geo: new THREE.CylinderGeometry(0.14, 0.18, 0.08, 12), pos: [0, 0.04, 0] },
    { geo: new THREE.CylinderGeometry(0.105, 0.115, 0.82, 12), pos: [0, 0.48, 0] },
    { geo: new THREE.SphereGeometry(0.11, 10, 8), pos: [0, 0.90, 0] },
    { geo: new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), rot: [0, 0, Math.PI / 2], pos: [0, 0.72, 0] },
    { geo: new THREE.CylinderGeometry(0.032, 0.032, 0.08, 5), pos: [0, 1.02, 0] },
  ]);

  // 19. Steel Crash Bollard (Ø 160 mm x 1.05 m + Baseplate)
  const bollard = mergeParts([
    { geo: new THREE.BoxGeometry(0.28, 0.025, 0.28), pos: [0, 0.012, 0] },
    { geo: new THREE.CylinderGeometry(0.085, 0.085, 0.98, 12), pos: [0, 0.50, 0] },
    { geo: new THREE.SphereGeometry(0.085, 10, 8), pos: [0, 0.99, 0] },
  ]);

  // 20. Unit Box & Unit Cylinder for arbitrary micro-tubing, conduit, straps & cleats
  const unitBox = prepGeo(new THREE.BoxGeometry(1, 1, 1));
  const unitCyl = prepGeo(new THREE.CylinderGeometry(1, 1, 1, 10));
  const unitTorus = prepGeo(new THREE.TorusGeometry(1, 0.04, 6, 18));

  return {
    ibeam, baseplate, hexBolt, flangePair, elbow90,
    pipeShoe, springHanger, finnedMotor, knifeGate, controlValve,
    checkValve, handwheel, pressureGauge, magmeter, dptStation,
    lcsStation, sprayNozzle, hydrant, bollard,
    unitBox, unitCyl, unitTorus,
  };
}

/**
 * Global LOD-aware InstancedMesh batcher.
 * Groups all instances by (geoKey, material, lodTier) into single InstancedMeshes!
 */
export class PartBatcher {
  constructor(geoLib) {
    this.geoLib = geoLib;
    this.buckets = new Map();
    this.totalInstances = 0;
  }

  addMatrix(geoKey, mat, matrix, lodTier = 1) {
    const key = `${lodTier}|${geoKey}|${mat.uuid}`;
    let b = this.buckets.get(key);
    if (!b) {
      b = { geoKey, mat, lodTier, matrices: [] };
      this.buckets.set(key, b);
    }
    b.matrices.push(matrix.clone());
    this.totalInstances++;
  }

  addPRS(geoKey, mat, posArr, rotArr = [0, 0, 0], scaleArr = [1, 1, 1], lodTier = 1) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotArr[0], rotArr[1], rotArr[2]));
    m.compose(
      new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
      q,
      new THREE.Vector3(scaleArr[0], scaleArr[1], scaleArr[2])
    );
    this.addMatrix(geoKey, mat, m, lodTier);
  }

  addQuat(geoKey, mat, posVec, quat, scaleVec, lodTier = 1) {
    const m = new THREE.Matrix4().compose(posVec, quat, scaleVec);
    this.addMatrix(geoKey, mat, m, lodTier);
  }

  /**
   * Stamps a 3D strut/cylinder/conduit between two world points p1 -> p2!
   */
  addTube(p1Arr, p2Arr, radius, mat, lodTier = 1) {
    const a = new THREE.Vector3(...p1Arr), b = new THREE.Vector3(...p2Arr);
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 0.01) return;
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
    this.addQuat('unitCyl', mat, a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(radius, len, radius), lodTier);
  }

  /**
   * Stamps a real H/I-beam (HEB/IPE) along any 3D axis p1 -> p2!
   */
  addIBeam(p1Arr, p2Arr, depth, flangeW, mat, roll = 0, lodTier = 1) {
    const a = new THREE.Vector3(...p1Arr), b = new THREE.Vector3(...p2Arr);
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 0.05) return;
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
    if (roll !== 0) {
      q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, roll));
    }
    this.addQuat('ibeam', mat, a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(depth, len, flangeW), lodTier);
  }

  /**
   * Stamps an EN 1092-1 PN16 raised-face bolted flange pair (LOD1) + 8x M20/M24 hex bolts (LOD0)!
   */
  addBoltedFlange(posVec, dirNorm, pipeRadius, mats, boltCount = 8) {
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dirNorm);
    // Flange ring pair (LOD1)
    this.addQuat('flangePair', mats.stainlessDark, posVec, q, new THREE.Vector3(pipeRadius, pipeRadius, pipeRadius), 1);
    // Dark 5 mm graphite gasket ring (LOD0)
    this.addQuat('unitCyl', mats.darkRubber, posVec, q, new THREE.Vector3(pipeRadius * 1.46, Math.max(0.012, pipeRadius * 0.14), pipeRadius * 1.46), 0);

    // Build orthonormal tangent basis perpendicular to dirNorm for exact bolt circle
    const ref = Math.abs(dirNorm.y) < 0.9 ? UP : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(dirNorm, ref).normalize();
    const v = new THREE.Vector3().crossVectors(dirNorm, u).normalize();
    const bcR = pipeRadius * 1.38;
    const boltS = Math.max(0.013, Math.min(0.024, pipeRadius * 0.13));

    for (let i = 0; i < boltCount; i++) {
      const a = (i / boltCount) * Math.PI * 2;
      const bp = posVec.clone()
        .addScaledVector(u, Math.cos(a) * bcR)
        .addScaledVector(v, Math.sin(a) * bcR);
      this.addQuat('hexBolt', mats.stainlessBright, bp, q, new THREE.Vector3(boltS, boltS * 1.35, boltS), 0);
    }
  }

  /**
   * Stamps a true smooth swept 90-degree long-radius elbow (R = 1.5*r) at corner vertex `corner`
   * joining unit vectors `dirIn` (pointing INTO corner) and `dirOut` (pointing OUT OF corner).
   */
  addSweptElbow(corner, dirIn, dirOut, radius, mat, lodTier = 2) {
    // Basis: local +X = dirIn, local +Y = dirOut, local +Z = dirIn x dirOut
    const xAxis = dirIn.clone().normalize();
    const yAxis = dirOut.clone().normalize();
    const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis);
    if (zAxis.lengthSq() < 0.001) return false;
    zAxis.normalize();
    // Re-orthogonalize yAxis cleanly
    const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
    const rotM = new THREE.Matrix4().makeBasis(xAxis, yOrtho, zAxis);
    const q = new THREE.Quaternion().setFromRotationMatrix(rotM);
    // Start point of curve in local space is (0, 0, 0) which maps to corner - dirIn * 1.5 * r!
    const bendR = radius * 1.5;
    const origin = corner.clone().addScaledVector(xAxis, -bendR);
    this.addQuat('elbow90', mat, origin, q, new THREE.Vector3(radius, radius, radius), lodTier);
    return true;
  }

  /**
   * Stamps a column bolted baseplate + 4x M24 anchor bolts at ground/pedestal top (x, y, z)
   */
  addColumnBaseplate(x, y, z, size, mats) {
    this.addPRS('baseplate', mats.structuralSteel, [x, y, z], [0, 0, 0], [size, 1.0, size], 1);
    const off = size * 0.36;
    for (const dx of [-off, off]) {
      for (const dz of [-off, off]) {
        this.addPRS('hexBolt', mats.stainlessBright, [x + dx, y + 0.04, z + dz], [0, 0, 0], [0.022, 0.032, 0.022], 0);
      }
    }
  }

  /**
   * Stamps an EN ISO 14122 Caged Vertical Access Ladder with rungs every 30 cm & safety hoops every 1.5 m!
   */
  addCagedLadder(x, z, yBot, yTop, facingYaw, mats) {
    const h = yTop - yBot;
    if (h < 1.5) return;
    const cos = Math.cos(facingYaw), sin = Math.sin(facingYaw);
    const toW = (lx, ly, lz) => [x + lx * cos + lz * sin, ly, z - lx * sin + lz * cos];
    // Twin vertical stringers (40 cm apart)
    this.addTube(toW(-0.20, yBot, 0), toW(-0.20, yTop + 1.05, 0), 0.022, mats.safetyYellow, 1);
    this.addTube(toW(0.20, yBot, 0), toW(0.20, yTop + 1.05, 0), 0.022, mats.safetyYellow, 1);
    // Rungs every 30 cm (LOD0)
    const nRungs = Math.floor(h / 0.30);
    for (let i = 1; i <= nRungs; i++) {
      const ry = yBot + i * 0.30;
      this.addTube(toW(-0.20, ry, 0), toW(0.20, ry, 0), 0.013, mats.safetyYellow, 0);
    }
    // Safety hoop cage starting at +2.2 m above bottom (hoops every 1.5 m + 3 vertical spine bars)
    const cageStart = yBot + 2.2;
    if (yTop > cageStart + 0.6) {
      for (let cy = cageStart; cy <= yTop + 1.0; cy += 1.45) {
        const hp = toW(0, cy, 0.36);
        this.addPRS('unitTorus', mats.safetyYellow, hp, [Math.PI / 2, facingYaw, 0], [0.38, 0.38, 0.38], 1);
      }
      for (const ang of [-1.05, 0, 1.05]) {
        const lx = Math.sin(ang) * 0.38, lz = 0.36 + Math.cos(ang) * 0.38;
        this.addTube(toW(lx, cageStart, lz), toW(lx, yTop + 1.0, lz), 0.012, mats.safetyYellow, 0);
      }
    }
  }

  /**
   * Builds final InstancedMeshes grouped into lod0Group (1-5 cm), lod1Group (5-15 cm), lod2Group (macro).
   */
  build(parent) {
    const lod0Group = new THREE.Group();
    lod0Group.name = 'CAD_LOD0_1to5cm';
    const lod1Group = new THREE.Group();
    lod1Group.name = 'CAD_LOD1_Assemblies';
    const lod2Group = new THREE.Group();
    lod2Group.name = 'CAD_LOD2_Macro';

    const targets = [lod0Group, lod1Group, lod2Group];
    let drawCalls = 0;
    const tierCounts = [0, 0, 0];

    for (const b of this.buckets.values()) {
      const geo = this.geoLib[b.geoKey];
      if (!geo || !b.matrices.length) continue;
      const im = new THREE.InstancedMesh(geo, b.mat, b.matrices.length);
      for (let i = 0; i < b.matrices.length; i++) {
        im.setMatrixAt(i, b.matrices[i]);
      }
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false; // global multi-area batch
      targets[b.lodTier].add(im);
      drawCalls++;
      tierCounts[b.lodTier] += b.matrices.length;
    }

    parent.add(lod2Group, lod1Group, lod0Group);
    return {
      lod0Group,
      lod1Group,
      lod2Group,
      stats: {
        drawCalls,
        totalInstances: this.totalInstances,
        lod0Count: tierCounts[0],
        lod1Count: tierCounts[1],
        lod2Count: tierCounts[2],
      },
    };
  }
}
