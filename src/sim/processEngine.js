// Real-Time Coupled Kraft Recausticizing Mass & Energy Balance Engine
// Battery Limits: Clarified Green Liquor (TK-101) -> White Liquor (TK-501) & Lime Mud (TK-601)

export function createProcessEngine() {
  const state = {
    // Operator DCS Setpoints
    glFlow: 7500,        // m3/d Clarified Green Liquor flow (3,000 - 12,000)
    caoRatio: 1.00,      // Stoichiometric CaO/Na2CO3 dosing ratio (0.85 - 1.15)
    glTempOut: 98.0,     // deg C after E-101 Green Liquor Heater (92 - 102)
    kilnTemp: 1080,      // deg C Rotary Kiln Burning Zone Calcination Temp (950 - 1,180)
    autoWashdown: true,  // Automated ΔP-triggered alternating LimeWhite-H washdown

    // Live Calculated Process Telemetry
    slakerTemp: 102.4,         // deg C (exothermic CaO + H2O -> Ca(OH)2 + 65 kJ/mol)
    caustEfficiency: 82.6,     // % CE (Ca(OH)2 + Na2CO3 <-> 2 NaOH + CaCO3)
    limeMilkSolids: 112.0,     // g/L CaCO3 suspended solids
    wlFlow: 7240,              // m3/d clean White Liquor (< 20 ppm SS)
    wlClarityPpm: 11.4,        // mg/L suspended solids
    mudDrySolids: 41.2,        // % DS pumped from TK-601 to LimeDry-H
    mudTonDay: 810,            // t DS/d CaCO3 lime mud

    // Area 700–900 — Closed Kraft Lime Cycle (LimeDry-H, LimeFlash-H, 52 m Rotary Kiln, Lime Bins)
    mudFilterDS: 83.5,         // % DS cake leaving FL-701 LimeDry-H™ vacuum filter
    flashDryerExitT: 215,      // deg C flue gas leaving FD-701 LimeFlash-H™ twin cyclones
    residualCaCO3: 2.1,        // % uncalcined CaCO3 in reburned lime (target 1.5–3.0%)
    limeAvailability: 88.5,    // % active CaO in reburned lime returning via CV-901 -> BN-201
    reburnedCaOTonDay: 535,    // t/d burned lime produced (design basis 535 t/d CaO)
    kilnFuelGJ: 5.40,          // GJ/t CaO specific kiln thermal energy
    kilnDutyMW: 33.4,          // MW multi-fuel burner firing duty

    // Dual ANDRITZ LimeWhite-H™ Disc Filter states (independent alternating cycles!)
    flA: { mode: 'normal', dp: 1.45, washTimer: 0, rpm: 2.2 },
    flB: { mode: 'normal', dp: 2.15, washTimer: 0, rpm: 2.2 },

    // Area 050 — Raw GL X-Filter & 2-Phase Dregs Centrifuges
    tk051Level: 0.74,
    tk102Level: 0.66,          // TK-102 Weak Wash Storage Tank level
    weakWashFlow: 290,         // m3/h Weak Wash return to Recovery Boiler Dissolving Tank
    xfAMode: 'filter',         // 'filter' | 'backpulse'
    xfBMode: 'filter',
    xfTimer: 0,
    glClarityPpm: 12.2,        // mg/L SS leaving X-Filter -> TK-101 (< 20 mg/L target)
    dregsCakeDS: 52.4,         // % DS dry washed dregs leaving CF-051B Phase 2 -> SK-051
    dregsSodaLoss: 0.65,       // % Na2O in washed dregs after 2-phase wash
    dregsTonDay: 13.5,         // t DS/d purged NPE dregs

    // Tank holdup levels (0..1)
    tk101Level: 0.76,
    tk501Level: 0.68,
    tk601Level: 0.62,
  };

  function step(dt, time) {
    const flowNorm = state.glFlow / 7500;

    // 0. Area 050 X-Filter alternating backpulse & 2-Phase Dregs Centrifuge balance
    state.xfTimer = (state.xfTimer + dt) % 24.0;
    state.xfAMode = state.xfTimer >= 16 && state.xfTimer < 20 ? 'backpulse' : 'filter';
    state.xfBMode = state.xfTimer >= 20 ? 'backpulse' : 'filter';
    state.glClarityPpm = +(11.5 + flowNorm * 1.4 + Math.sin(time * 0.5) * 0.6).toFixed(1);
    state.dregsTonDay = +(13.5 * flowNorm).toFixed(1);
    state.dregsCakeDS = +(52.6 - (flowNorm - 1.0) * 1.8).toFixed(1);
    state.dregsSodaLoss = +(0.65 + (flowNorm - 1.0) * 0.12).toFixed(2);
    state.tk051Level = Math.max(0.30, Math.min(0.88, 0.74 + Math.sin(time * 0.19) * 0.02));
    state.weakWashFlow = Math.round(290 * flowNorm);
    state.tk102Level = Math.max(0.28, Math.min(0.88, 0.66 + Math.cos(time * 0.17) * 0.022));

    // 1. Exothermic Slaker Temperature: ΔT ~ +4.4 °C per unit stoichiometric CaO addition
    const exoDelta = 4.4 * Math.pow(state.caoRatio, 1.15);
    const targetSlakerT = Math.min(105.5, state.glTempOut + exoDelta);
    state.slakerTemp += (targetSlakerT - state.slakerTemp) * Math.min(1, dt * 1.5);

    // 2. Causticizing Equilibrium Efficiency (peaks ~82.8% at stoich 1.00–1.03, drops if under-limed)
    const dev = state.caoRatio - 1.02;
    const targetCE = Math.max(66, Math.min(84.2, 82.8 - (dev < 0 ? dev * dev * 520 : dev * dev * 85)));
    state.caustEfficiency += (targetCE - state.caustEfficiency) * Math.min(1, dt * 1.2);

    // 3. Lime Milk Solids & Product Flows
    state.limeMilkSolids = 108 * state.caoRatio * (state.caustEfficiency / 82.5);
    const activeFilters = (state.flA.mode === 'normal' ? 1 : 0) + (state.flB.mode === 'normal' ? 1 : 0);
    const filtFactor = activeFilters === 2 ? 1.0 : activeFilters === 1 ? 0.68 : 0.05;
    state.wlFlow = Math.round(state.glFlow * 0.965 * filtFactor);
    state.wlClarityPpm = +(9.5 + (state.caoRatio > 1.06 ? (state.caoRatio - 1.06) * 140 : 0) + Math.sin(time * 0.7) * 0.8).toFixed(1);
    state.mudTonDay = Math.round(state.glFlow * 0.1167 * state.caoRatio); // 875 t DS/d @ 7,500 m3/d
    state.mudDrySolids = +(40.5 + (state.caoRatio - 0.95) * 4.5).toFixed(1);

    // 4. Dual LimeWhite-H™ Differential Pressure (ΔP) & Interlocked Automated Washdown Sequence
    const dpRate = 0.042 * flowNorm * (state.caoRatio > 1.05 ? 1.45 : 1.0);
    const units = [state.flA, state.flB];
    units.forEach((u, i) => {
      const other = units[1 - i];
      u.rpm = +(1.6 + flowNorm * 0.9).toFixed(1);
      if (u.mode === 'normal') {
        u.dp = Math.min(2.75, u.dp + dpRate * dt);
        if (state.autoWashdown && u.dp >= 2.60 && other.mode === 'normal') {
          u.mode = 'washdown';
          u.washTimer = 14.0;
        }
      } else {
        u.dp = Math.max(1.15, u.dp - 0.14 * dt);
        if (state.autoWashdown) {
          u.washTimer -= dt;
          if (u.washTimer <= 0) {
            u.mode = 'normal';
            u.dp = 1.18;
          }
        }
      }
    });

    // 5. Area 700–900 Closed Lime Cycle (LimeDry-H™ -> LimeFlash-H™ -> 52 m Rotary Kiln -> Reburned CaO Bins)
    state.mudFilterDS = +(83.8 - (flowNorm - 1.0) * 1.4 + Math.sin(time * 0.35) * 0.25).toFixed(1);
    state.flashDryerExitT = Math.round(215 + (state.kilnTemp - 1080) * 0.18 + (flowNorm - 1.0) * 12);
    const residRaw = 2.1 * Math.exp(-(state.kilnTemp - 1080) / 85);
    state.residualCaCO3 = +Math.max(0.5, Math.min(9.5, residRaw)).toFixed(1);
    const overBurnPen = state.kilnTemp > 1135 ? (state.kilnTemp - 1135) * 0.07 : 0;
    state.limeAvailability = +Math.max(76.0, Math.min(92.5, 91.2 - state.residualCaCO3 * 1.15 - overBurnPen)).toFixed(1);
    state.reburnedCaOTonDay = Math.round(state.mudTonDay * 0.611 * (state.limeAvailability / 88.5)); // 535 t/d CaO
    state.kilnFuelGJ = +(5.40 + (state.kilnTemp - 1080) * 0.0045 + (83.8 - state.mudFilterDS) * 0.14).toFixed(2);
    state.kilnDutyMW = +((state.kilnFuelGJ * (state.reburnedCaOTonDay / 24)) / 3.6).toFixed(1);

    // 6. Gentle realistic tank level breathing around setpoints
    state.tk101Level = Math.max(0.25, Math.min(0.88, 0.76 - (flowNorm - 1.0) * 0.10 + Math.sin(time * 0.22) * 0.018));
    state.tk501Level = Math.max(0.25, Math.min(0.90, 0.68 + (flowNorm - 1.0) * 0.12 + Math.cos(time * 0.18) * 0.020));
    state.tk601Level = Math.max(0.25, Math.min(0.88, 0.62 + (state.caoRatio - 1.0) * 0.25 + Math.sin(time * 0.16) * 0.015));
  }

  return {
    state,
    step,
    triggerWashdown(which) {
      const u = which === 'A' ? state.flA : state.flB;
      if (u.mode === 'washdown') {
        u.mode = 'normal';
        u.dp = 1.22;
      } else {
        u.mode = 'washdown';
        u.washTimer = 16.0;
      }
    },
  };
}
