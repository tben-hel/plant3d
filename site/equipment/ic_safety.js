import * as THREE from 'three';
import { ELEV, POS } from '../core/layout.js';

/**
 * Rev 6 1-5 cm Field Instrumentation (FIT Magmeters, DPT + 12 mm Impulse Tubing, TI Thermowells),
 * Electrical (Local Control Stations with E-Stop + 25 mm Galvanized Conduit Drops),
 * and Plant Safety Hardware (Pillar Fire Hydrants & Steel Crash Bollards).
 * All stamped via PartBatcher for near-zero draw call overhead!
 */
export function buildInstrumentationAndSafety(mats, cad) {
  if (!cad) return;

  const T1 = ELEV.RACK_T1 + 0.34; // +4.84 m
  const TRAY_Y = ELEV.RACK_T2 + 0.22;
  const TRAY_Z = 1.92;
  const xAxis = new THREE.Vector3(1, 0, 0);
  const zAxis = new THREE.Vector3(0, 0, 1);

  // === 1. FLANGED MAGNETIC FLOWMETERS (FIT) WITH TRANSMITTER HEADS ON MAJOR PROCESS HEADERS ===
  const magmeters = [
    { pos: [-44.5, T1, -1.5], yaw: 0, dir: xAxis, r: 0.18 },       // FIT-051 Raw GL IN
    { pos: [-10.0, T1, -0.8], yaw: 0, dir: xAxis, r: 0.17 },       // FIT-101 Heated GL -> Slaker
    { pos: [7.6, T1, -0.2],   yaw: 0, dir: xAxis, r: 0.18 },       // FIT-301 Causticized Lime Milk -> FL-401
    { pos: [29.5, T1, -1.2],  yaw: 0, dir: xAxis, r: 0.18 },       // FIT-501 White Liquor OUT
    { pos: [14.5, T1, 1.0],   yaw: 0, dir: xAxis, r: 0.12 },       // FIT-404 Lime Mud -> TK-601
    { pos: [-49.0, T1, 1.2],  yaw: 0, dir: xAxis, r: 0.15 },       // FIT-102 Weak Wash Return
    { pos: [28.9, 2.05, 19.8], yaw: Math.PI / 2, dir: zAxis, r: 0.12 }, // FIT-601 Mud -> FL-701
  ];
  for (const fm of magmeters) {
    const s = Math.max(0.72, fm.r / 0.17);
    cad.addPRS('magmeter', mats.andritzBlue, fm.pos, [0, fm.yaw, 0], [s, s, s], 1);
    const pVec = new THREE.Vector3(...fm.pos);
    cad.addBoltedFlange(pVec.clone().addScaledVector(fm.dir, -0.22 * s), fm.dir, fm.r, mats, 8);
    cad.addBoltedFlange(pVec.clone().addScaledVector(fm.dir, 0.22 * s), fm.dir, fm.r, mats, 8);
    // Backlit LCD window on transmitter head (LOD0)
    cad.addPRS('unitBox', mats.gaugeFace, [fm.pos[0], fm.pos[1] + 0.45 * s, fm.pos[2] + 0.08 * s], [0, fm.yaw, 0], [0.11 * s, 0.07 * s, 0.02], 0);
  }

  // === 2. DIFFERENTIAL PRESSURE TRANSMITTERS (DPT) + 3-VALVE MANIFOLDS + 12 mm SS IMPULSE TUBING ===
  const dptStations = [
    { x: POS.XF051A.x + 1.85, y: 4.6, z: POS.XF051A.z, tap1: [POS.XF051A.x + 1.4, 3.4, POS.XF051A.z], tap2: [POS.XF051A.x + 1.4, 8.2, POS.XF051A.z] },
    { x: POS.FL401A.x + 3.4,  y: ELEV.FILTER_FLOOR, z: POS.FL401A.z + 2.1, tap1: [POS.FL401A.x + 2.4, ELEV.FILTER_FLOOR + 1.5, POS.FL401A.z + 1.2], tap2: [POS.FL401A.x + 2.4, ELEV.FILTER_FLOOR + 2.6, POS.FL401A.z + 1.2] },
    { x: POS.FL701.x - 3.1,   y: ELEV.LIMEDRY_DECK, z: POS.FL701.z - 1.5, tap1: [POS.FL701.x - 2.6, ELEV.LIMEDRY_DECK + 1.5, POS.FL701.z], tap2: [POS.FL701.x - 2.6, ELEV.LIMEDRY_DECK + 2.4, POS.FL701.z] },
    { x: POS.VS201.x - 1.45,  y: ELEV.SLAKER_DECK, z: POS.VS201.z - 1.6, tap1: [POS.VS201.x - 0.85, POS.VS201.y + 0.8, POS.VS201.z], tap2: [POS.VS201.x - 0.85, POS.VS201.y + 3.1, POS.VS201.z] },
    { x: POS.ESP701.x - 5.1,  y: 0.0, z: POS.ESP701.z + 3.9, tap1: [POS.ESP701.x - 4.6, 4.2, POS.ESP701.z + 3.4], tap2: [POS.ESP701.x + 4.4, 4.2, POS.ESP701.z + 3.4] },
  ];
  for (const dpt of dptStations) {
    cad.addPRS('dptStation', mats.andritzBlue, [dpt.x, dpt.y, dpt.z], [0, 0, 0], [1, 1, 1], 1);
    const head = [dpt.x + 0.06, dpt.y + 1.24, dpt.z];
    // Dual 12 mm stainless impulse capillary tubes from high/low process taps to 3-valve manifold (LOD0)!
    cad.addTube(head, [head[0], dpt.tap1[1], head[2]], 0.011, mats.stainlessBright, 0);
    cad.addTube([head[0], dpt.tap1[1], head[2]], dpt.tap1, 0.011, mats.stainlessBright, 0);
    cad.addTube(head, [head[0], dpt.tap2[1], head[2]], 0.011, mats.stainlessBright, 0);
    cad.addTube([head[0], dpt.tap2[1], head[2]], dpt.tap2, 0.011, mats.stainlessBright, 0);
  }

  // === 3. LOCAL CONTROL STATIONS (LCS: START/STOP/RED E-STOP) + 25 mm GALVANIZED CONDUIT DROPS ===
  const lcsList = [
    { x: POS.P102A.x + 1.5, y: 0, z: POS.P102A.z + 0.8, yaw: 0, dropFromRack: true },
    { x: POS.P051A.x - 1.3, y: 0, z: POS.P051A.z + 1.1, yaw: 0, dropFromRack: true },
    { x: POS.P101A.x - 1.2, y: 0, z: POS.P101A.z + 1.2, yaw: 0, dropFromRack: true },
    { x: POS.P301A.x - 1.4, y: 0, z: POS.P301A.z - 1.1, yaw: Math.PI, dropFromRack: true },
    { x: POS.P404A.x + 1.4, y: 0, z: POS.P404A.z + 1.1, yaw: 0, dropFromRack: true },
    { x: POS.P501A.x - 1.5, y: 0, z: POS.P501A.z + 0.9, yaw: 0, dropFromRack: true },
    { x: POS.P601A.x - 1.4, y: 0, z: POS.P601A.z - 1.0, yaw: Math.PI, dropFromRack: false },
    { x: POS.P052A.x + 1.4, y: 0, z: POS.P052A.z - 1.2, yaw: Math.PI, dropFromRack: false },
    { x: POS.VP701.x - 2.2, y: 0, z: POS.VP701.z - 1.8, yaw: Math.PI, dropFromRack: false },
    { x: POS.SL201.x - 2.6, y: ELEV.SLAKER_DECK, z: POS.SL201.z - 2.8, yaw: Math.PI, dropFromRack: false },
    { x: POS.FH801.x - 5.2, y: 3.2, z: POS.FH801.z + 2.6, yaw: 0, dropFromRack: false },
  ];
  for (const lcs of lcsList) {
    cad.addPRS('lcsStation', mats.cabinetGrey, [lcs.x, lcs.y, lcs.z], [0, lcs.yaw, 0], [1, 1, 1], 1);
    const fz = lcs.yaw === 0 ? 0.13 : -0.13;
    // Red Mushroom E-Stop button + Green Start + Red Stop pushbuttons (1-3 cm LOD0 detail!)
    cad.addPRS('unitCyl', mats.estopRed, [lcs.x, lcs.y + 1.18, lcs.z + fz], [Math.PI / 2, 0, 0], [0.028, 0.035, 0.028], 0);
    cad.addPRS('unitCyl', mats.safetyGreen, [lcs.x - 0.045, lcs.y + 1.32, lcs.z + fz], [Math.PI / 2, 0, 0], [0.016, 0.022, 0.016], 0);
    cad.addPRS('unitCyl', mats.pumpRed, [lcs.x + 0.045, lcs.y + 1.32, lcs.z + fz], [Math.PI / 2, 0, 0], [0.016, 0.022, 0.016], 0);

    // 25 mm Galvanized Electrical Conduit Drop from Tier-2 Cable Ladder straight down into LCS!
    if (lcs.dropFromRack && lcs.x >= -50 && lcs.x <= 32) {
      cad.addTube([lcs.x, TRAY_Y, TRAY_Z], [lcs.x, TRAY_Y, lcs.z], 0.018, mats.conduitGalv, 0);
      cad.addTube([lcs.x, TRAY_Y, lcs.z], [lcs.x, lcs.y + 1.42, lcs.z], 0.018, mats.conduitGalv, 0);
    }
  }

  // === 4. INDUSTRIAL PILLAR FIRE HYDRANTS & HAZARD-STRIPED CRASH BOLLARDS ===
  const hydrants = [
    [-42.0, 0, -3.5],
    [-19.8, 0,  3.5],
    [  0.4, 0, -3.5],
    [ 18.8, 0,  3.5],
    [-29.5, 0, 26.8],
    [ 25.5, 0, 26.5],
  ];
  for (const hp of hydrants) {
    cad.addPRS('hydrant', mats.pumpRed, hp, [0, 0, 0], [1, 1, 1], 1);
  }

  // Steel Crash Bollards guarding skips (SK-201, SK-051), roadway pipe-rack bents, pump skids & MCC kiosk!
  const bollards = [
    // Guarding SK-201 roadway grit skip
    [POS.SK201.x - 1.45, 0, POS.SK201.z - 1.05],
    [POS.SK201.x + 1.45, 0, POS.SK201.z - 1.05],
    // Guarding SK-051 dregs cake skip
    [POS.SK051.x - 1.45, 0, POS.SK051.z - 1.15],
    [POS.SK051.x + 1.45, 0, POS.SK051.z - 1.15],
    // Guarding roadway corners at Area 400, Area 300 & MCC Kiosk
    [1.0, 0, -3.2], [15.8, 0, -3.2],
    [-10.2, 0, 3.2], [14.2, 0, 3.2],
    [-8.6, 0, -11.3], [-1.8, 0, -11.3],
    // Guarding Kiln Firing Hood & Lime Bins driveway
    [-28.6, 0, 27.2], [-28.6, 0, 34.6],
    [-15.2, 0, 24.4], [26.2, 0, 20.6],
  ];
  for (const bp of bollards) {
    cad.addPRS('bollard', mats.hazardStripe, bp, [0, 0, 0], [1, 1, 1], 1);
  }
}
