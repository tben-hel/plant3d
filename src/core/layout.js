// Rev 5 Master Metric Plot Plan — True EPC Kraft White Liquor Plant Layout (1 unit = 1 meter)
// Design Basis: 7,500 m3/d Clarified GL | 7,240 m3/d White Liquor | 535 t/d CaO | 33.4 MW Kiln
// Key Rev 5 Layout Improvements:
//   1. Area 200 (SL-201 Slaker + BN-201 Day Silo + VS-201 Scrubber) relocated to SOUTH side directly upstream of R-301
//      -> Short gravity overflow launder SL-201 -> R-301 (zero road crossing!)
//      -> Short straight overhead CaO conveyor CV-901 from BN-901/902 -> BN-201 (zero diagonal plant crossing!)
//      -> SK-201 grit skip positioned right on central roadway edge for truck access!
//   2. Area 100 E-101 GL Heater moved to North pipe-rack edge directly feeding SL-201 across the rack.
//   3. All 1+1 Duty/Standby pump skids, CIP tanks, backpulse tank, screws & ducts aligned nozzle-to-nozzle!

export const ELEV = {
  GROUND: 0.0,
  CENTRIFUGE_DECK: 4.2, // Area 050 2-Phase Dregs Centrifuge platform
  RACK_T1: 4.5,         // Process liquor pipe rack tier (DN300/DN250/DN150)
  KILN_AXIS_HOT: 4.8,   // Rotary Lime Kiln centerline at hot burner end (West, X = -20)
  KILN_AXIS_FEED: 6.8,  // Rotary Lime Kiln centerline at feed end (East, X = +32, 52 m @ 2.2 deg slope!)
  RACK_T2: 6.4,         // Utilities (LP steam, air, fuel gas, NCG, weak wash, cable trays)
  LIMEDRY_DECK: 6.8,    // Area 700 LimeDry-H™ vacuum disc filter deck
  FILTER_FLOOR: 7.5,    // Area 400 LimeWhite-H™ Filter Floor elevation
  SLAKER_DECK: 8.6,     // Elevated Area 200 Slaker-Classifier deck (gravity overflow straight into R-301!)
  XFILTER_DECK: 9.2,    // Upper cassette hoist deck on X-Filters
  CAUST_BRIDGE: 9.6,    // Top agitator bridge across Ø 5.7 m x 8.2 m R-301..R-304
  CRANE_RAIL: 13.8,     // Overhead 10 t bridge crane CR-401 rail elevation
  LIME_DECK: 13.8,      // Slaker Day Silo BN-201 cone & gravimetric weigh-feeder deck directly behind SL-201
  FLASH_CYCLONE: 15.2,  // Area 700 LimeFlash-H™ twin cyclone upper deck
  RETURN_CONV: 20.6,    // Short straight overhead CaO conveyor CV-901 from BN-901/902 -> BN-201 top!
};

// Exact balance-sized world (x, y, z, r, h) positions — zero collisions, exact nozzle alignment
export const POS = {
  // === NORTH SIDE (Z < -3 m): WEAK WASH, RAW GL, X-FILTERS, CLEAN GL, GL HEATER, LIMEWHITE-H, WHITE LIQUOR ===
  TK102:  { x: -49.5, y: 0.0, z: -12.2, r: 4.6, h: 12.6 }, // Weak Wash Storage Tank (~840 m3)
  P102A:  { x: -45.5, y: 0.0, z: -5.4 },                   // Weak Wash Return Pump A -> Dissolving Tank
  P102B:  { x: -48.0, y: 0.0, z: -5.4 },                   // Weak Wash Return Pump B (1+1)

  TK051:  { x: -37.2, y: 0.0, z: -11.8, r: 5.2, h: 13.2 }, // Raw Unclarified Green Liquor Tank (~1,120 m3)
  P051A:  { x: -30.4, y: 0.0, z: -6.2 },                   // X-Filter Crossflow Feed Pump A
  P051B:  { x: -30.4, y: 0.0, z: -8.4 },                   // X-Filter Crossflow Feed Pump B (1+1)
  XF051A: { x: -27.2, y: 0.0, z: -7.2,  r: 1.45, h: 8.2 }, // Crossflow X-Filter Vessel A
  XF051B: { x: -27.2, y: 0.0, z: -13.2, r: 1.45, h: 8.2 }, // Crossflow X-Filter Vessel B
  V051:   { x: -23.6, y: 0.0, z: -10.2, r: 0.95, h: 3.8 }, // Clean GL Filtrate Receiver -> TK-101
  V052:   { x: -27.2, y: 0.0, z: -16.8, r: 0.55, h: 2.8 }, // X-Filter 6-bar Backpulse Air Accumulator
  TK056:  { x: -23.6, y: 0.0, z: -15.6, r: 0.72, h: 2.4 }, // X-Filter Acid CIP Tank

  TK101:  { x: -15.2, y: 0.0, z: -12.0, r: 5.6, h: 14.0 }, // Clarified Green Liquor Tank (~1,380 m3)
  P101A:  { x: -8.4,  y: 0.0, z: -5.4 },                   // Slaker GL Feed Pump A (1+1)
  P101B:  { x: -8.4,  y: 0.0, z: -7.6 },                   // Slaker GL Feed Pump B (1+1)
  E101:   { x: -4.2,  y: 0.0, z: -6.6 },                   // GL Steam Heater right on North rack edge -> SL-201!

  // Area 400 — Elevated Filter Building +7.5 m directly opposite Causticizer outlet P-301A/B!
  FL401A: { x: 8.2,  y: ELEV.FILTER_FLOOR, z: -6.8,  scale: 0.84 },
  FL401B: { x: 8.2,  y: ELEV.FILTER_FLOOR, z: -13.0, scale: 0.84 },
  V402A:  { x: 3.6,  y: 0.0, z: -6.8,  r: 1.00, h: 3.6 },
  V402B:  { x: 3.6,  y: 0.0, z: -13.0, r: 1.00, h: 3.6 },
  TK404A: { x: 8.2,  y: 0.0, z: -5.6,  r: 1.15, h: 2.9 },
  TK404B: { x: 8.2,  y: 0.0, z: -11.8, r: 1.15, h: 2.9 },
  P404A:  { x: 11.0, y: 0.0, z: -5.6 },
  P404B:  { x: 11.0, y: 0.0, z: -11.8 },
  V401:   { x: 14.0, y: 0.0, z: -6.8,  r: 0.90, h: 3.8 },
  TK402:  { x: 14.2, y: 0.0, z: -10.8, r: 1.20, h: 3.4 },
  P402:   { x: 14.2, y: 0.0, z: -13.6 },
  TK403:  { x: 3.6,  y: 0.0, z: -9.9,  r: 0.82, h: 2.7 },

  // Area 500 — White Liquor Product Storage Tank (North-East)
  TK501:  { x: 25.5, y: 0.0, z: -12.2, r: 6.4, h: 14.8 },
  P501A:  { x: 24.4, y: 0.0, z: -4.2 },
  P501B:  { x: 27.2, y: 0.0, z: -4.2 },

  // === SOUTH SIDE (Z = +4..+18 m): 2-PHASE DREGS, SLAKER-CLASSIFIER, 4 CAUSTICIZERS & LIME MUD STORAGE ===
  // Area 050 — 2-Phase Dregs Decanter Centrifuges directly opposite XF-051A/B across the pipe rack!
  CF051A: { x: -34.2, y: ELEV.CENTRIFUGE_DECK, z: 9.0 },   // Phase 1 Dregs Decanter Centrifuge
  CF051B: { x: -40.4, y: ELEV.CENTRIFUGE_DECK, z: 9.0 },   // Phase 2 Wash/Dewater Decanter Centrifuge
  TK052:  { x: -31.4, y: 0.0, z: 13.0, r: 1.20, h: 3.2 },  // Dregs Feed / Buffer Tank
  P052A:  { x: -31.4, y: 0.0, z: 9.4 },                    // Phase 1 Centrifuge Feed Pump
  TK053:  { x: -37.3, y: 0.0, z: 9.0,  r: 1.25, h: 2.9 },  // Inter-Stage Wash Repulper (AG-053)
  P052B:  { x: -37.3, y: 0.0, z: 5.5 },                    // Phase 2 Centrifuge Feed Pump
  TK054:  { x: -37.3, y: 0.0, z: 13.6, r: 1.15, h: 3.0 },  // Centrate Recovery Tank -> TK-102 Weak Wash
  TK055:  { x: -31.4, y: 0.0, z: 5.5,  r: 0.70, h: 2.4 },  // Polymer Flocculant Make-Down Skid
  SK051:  { x: -43.6, y: 0.0, z: 9.0 },                    // Wheeled Dry Washed Dregs Cake Skip

  // Area 200 — RELOCATED TO SOUTH SIDE DIRECTLY UPSTREAM OF R-301 CAUSTICIZER #1!
  SL201:  { x: -15.4, y: ELEV.SLAKER_DECK, z: 10.8 },      // Elevated Slaker-Classifier -> direct gravity launder into R-301!
  BN201:  { x: -15.4, y: ELEV.LIME_DECK,   z: 15.6, r: 2.30, h: 6.4 }, // Day Silo directly behind SL-201!
  VS201:  { x: -15.4, y: ELEV.SLAKER_DECK + 4.4, z: 10.8 }, // Packed Wet Vent Scrubber directly atop SL-201!
  SK201:  { x: -15.4, y: 0.0, z: 5.6 },                    // Grit Skip right on central roadway edge for truck pickup!

  // Area 300 — 4-Stage Stepped Causticizer Cascade (Gravity flow directly from SL-201 -> R-301 -> R-304!)
  R301:   { x: -8.2,  y: 1.05, z: 10.8, r: 2.85, h: 8.2 },
  R302:   { x: -1.6,  y: 0.70, z: 10.8, r: 2.85, h: 8.2 },
  R303:   { x:  5.0,  y: 0.35, z: 10.8, r: 2.85, h: 8.2 },
  R304:   { x: 11.6,  y: 0.00, z: 10.8, r: 2.85, h: 8.2 },
  P301A:  { x: 10.0,  y: 0.0,  z: 5.0 },                   // Lime Milk Slurry Pump A (1+1) -> directly opposite FL-401!
  P301B:  { x: 12.8,  y: 0.0,  z: 5.0 },                   // Lime Milk Slurry Pump B (1+1)

  // Area 600 — Lime Mud Storage Tank (South-East, directly between TK-404A/B and FL-701!)
  TK601:  { x: 24.5,  y: 0.0, z: 11.2, r: 5.4, h: 12.8 },
  P601A:  { x: 23.0,  y: 0.0, z: 18.0 },                   // Mud Filter Feed Pump A (1+1)
  P601B:  { x: 25.8,  y: 0.0, z: 18.0 },                   // Mud Filter Feed Pump B (1+1)

  // === FAR-SOUTH CALCINATION CORRIDOR (Z = +21..+36 m): LIMEDRY-H, FLASH DRYER, 52m KILN, BURNER & LIME BINS ===
  FL701:  { x: 31.2,  y: ELEV.LIMEDRY_DECK, z: 24.4 },     // ANDRITZ LimeDry-H™ Vacuum Filter (+6.8 m)
  VP701:  { x: 28.4,  y: 0.0, z: 24.4 },                   // Twin Liquid-Ring Vacuum Pumps + V-701
  FD701:  { x: 36.2,  y: 0.0, z: 31.0 },                   // ANDRITZ LimeFlash-H™ (MF-701 + CY-701A/B)
  ESP701: { x: 44.5,  y: 0.0, z: 31.0 },                   // 2-Field Cutaway Electrostatic Precipitator
  ST701:  { x: 53.2,  y: 0.0, z: 31.0 },                   // 32 m Flue Gas Stack + ID Fan FN-701 + CEMS

  KL801:  { xFeed: 32.0, xHot: -20.0, z: 31.0, r: 2.10 },  // 52 m x Ø 4.2 m Sloped Rotary Kiln on 4 Piers
  FH801:  { x: -21.8, y: 0.0, z: 31.0 },                   // Firing Hood + LimeFire™ Burner
  CR801:  { x: -21.8, y: 0.0, z: 31.0 },                   // Ground-level Cutaway Hot Lime Lump Crusher

  // Area 900 — Reburned & Makeup Lime Silos positioned directly between Kiln Discharge & Slaker BN-201!
  BE901:  { x: -26.8, y: 0.0, z: 26.8 },                   // 24 m Cutaway Vertical Hot Lime Bucket Elevator
  BN901:  { x: -24.2, y: 0.0, z: 21.2, r: 2.80, h: 13.6 }, // Reburned Lime Silo (Ø 5.6 m, 330 m3)
  BN902:  { x: -18.0, y: 0.0, z: 21.8, r: 2.20, h: 12.2 }, // Makeup Fresh Lime Silo (Ø 4.4 m, 140 m3) -> short straight CV-901 to BN-201!
};

export const EQUIPMENT_CATALOG = [
  {
    tag: 'TK-051', area: '050', name: 'Raw Green Liquor Stabilization Tank',
    type: 'Unclarified Feed Tank', cutawaySupported: true,
    camPos: [-45.0, 13.0, -0.5], camTarget: [-37.2, 6.2, -11.8],
    desc: 'Stores hot unclarified green liquor (312.5 m³/h, ~1,800 mg/L dark dregs, 92 °C) from the Recovery Boiler Smelt Dissolving Tank with ~4.5 h retention and twin side-entry agitators AG-051A/B.',
    specs: ['Sized: Ø 10.4 m × 13.2 m (~1,120 m³)', 'Sub-equip: AG-051A/B, 1+1 P-051A/B (DN300)', 'Internals: Tangential baffle + vortex breaker'],
    children: ['AG-051A/B Side-Entry Agitators (2×22 kW)', 'P-051A/B 1+1 Crossflow Feed Manifold (DN300)', 'Internal Tangential Inlet Baffle & Vortex Breaker'],
  },
  {
    tag: 'XF-051A/B', area: '050', name: 'Green Liquor Crossflow X-Filters (LimeGreen-Filter™)',
    type: 'Pressurized Tubular X-Filter', cutawaySupported: true,
    camPos: [-20.0, 11.2, -0.5], camTarget: [-27.2, 5.4, -10.2],
    desc: 'Dual pressurized crossflow tubular sock filters (65 m² each). Raw green liquor flows upward across 37 suspended filter socks mounted in a perforated tube-sheet, with piped V-052 6-bar backpulse air and TK-056 acid CIP.',
    specs: ['Sized: 2 × Ø 2.9 m × 8.2 m (130 m² total)', 'Sub-equip: V-051, V-052 Backpulse Air, TK-056 CIP', 'Internals: Tube-sheet, 37 filter socks, vortex ring'],
    children: ['V-051 Clean GL Filtrate Receiver → TK-101', 'V-052 6-bar Backpulse Air Header to Domes', 'TK-056 Acid CIP Skid & Manifold', 'Internals: Tube-Sheet + 37 Tubular Socks + Vortex Ring'],
  },
  {
    tag: 'CF-051A', area: '050', name: 'Dregs Decanter Centrifuge — Phase 1',
    type: 'High-G Decanter (Stage 1)', cutawaySupported: true,
    camPos: [-28.0, 8.2, 2.0], camTarget: [-34.2, 5.0, 9.0],
    desc: 'Stage 1 horizontal solid-bowl decanter centrifuge directly across the rack from XF-051A/B. Dewaters 9.4 m³/h concentrated dregs (with polymer from TK-055) into centrate and ~35% DS cake dropping into wash repulper TK-053.',
    specs: ['Sized: Ø 0.60 m × 2.4 m bowl, 2,800 RPM', 'Sub-equip: TK-052 Buffer, P-052A, TK-055 Polymer', 'Internals: Conical bowl, helical scroll, feed lance, weir'],
    children: ['TK-052 Dregs Buffer Tank + P-052A Pump', 'TK-055 Polymer Flocculant Make-Down Skid', 'Internals: Rotating Bowl + Helical Scroll + Weir Dam'],
  },
  {
    tag: 'CF-051B', area: '050', name: 'Dregs Decanter Centrifuge — Phase 2 (Wash & Dry)',
    type: 'High-G Decanter (Stage 2)', cutawaySupported: true,
    camPos: [-47.0, 8.2, 2.0], camTarget: [-40.4, 5.0, 9.0],
    desc: 'Stage 2 decanter centrifuge completing 2-phase alkali washing: dewaters repulped washed dregs from TK-053 (fed with hot weak wash from TK-102) to 52% DS (<0.65% Na₂O) into skip SK-051, returning centrate via TK-054 → TK-102.',
    specs: ['Final washed cake: 52% DS, <0.65% Na₂O', 'Sub-equip: TK-053 Repulper (weak wash), TK-054, SK-051', 'Internals: Rotating Bowl + Scroll + Feed Lance'],
    children: ['TK-053 Wash Repulper (AG-053 + Weak Wash) + P-052B', 'TK-054 Centrate Recovery → TK-102', 'SK-051 Dry Washed Dregs Cake Skip'],
  },
  {
    tag: 'TK-102', area: '100', name: 'Weak Wash Storage Tank (Alkali Recovery)',
    type: 'Weak Wash Tank', cutawaySupported: true,
    camPos: [-56.0, 13.0, -1.0], camTarget: [-49.5, 6.2, -12.2],
    desc: 'Collects dilute alkaline filtrates from FL-701 LimeDry-H™ vacuum filter and 2-phase dregs centrifuges (TK-054), returning ~290 m³/h weak wash via 1+1 P-102A/B (DN250) to Recovery Boiler Dissolving Tank + Slaker/Dregs wash sprays.',
    specs: ['Sized: Ø 9.2 m × 12.6 m (~840 m³, ~3.5 h)', 'Sub-equip: 1+1 P-102A/B Manifold (DN250)', 'Internals: Submerged distributor + vortex breaker'],
    children: ['P-102A/B 1+1 Weak Wash Return Manifold (DN250)', 'Wash Branches → TK-053 Dregs & SL-201 Grit/Scrubber', 'Internals: Submerged Inlet Distributor & Vortex Breaker'],
  },
  {
    tag: 'TK-101', area: '100', name: 'Clarified Green Liquor Storage Tank',
    type: 'Clean GL Storage Tank', cutawaySupported: true,
    camPos: [-24.5, 13.5, -1.0], camTarget: [-15.2, 6.5, -12.0],
    desc: 'Insulated API-650 tank storing hot crystal-clear green liquor (<15 mg/L SS, 128 g/L TTA, ~90 °C) from XF-051A/B with ~5.5 h retention feeding 1+1 P-101A/B directly into E-101 GL Heater.',
    specs: ['Sized: Ø 11.2 m × 14.0 m (~1,380 m³)', 'Sub-equip: 1+1 P-101A/B Manifold (DN300), LT-101', 'Internals: Full-depth dip-pipe + cruciform vortex breaker'],
    children: ['P-101A/B 1+1 Slaker Feed Manifold (DN300)', 'LT-101 Radar & Gooseneck Vent', 'Internals: Anti-Splash Dip-Pipe & Vortex Breaker'],
  },
  {
    tag: 'E-101', area: '100', name: 'Green Liquor Steam Heater',
    type: 'Shell & Tube Exchanger', cutawaySupported: true,
    camPos: [-9.2, 4.8, -1.2], camTarget: [-4.2, 1.6, -6.6],
    desc: 'Duplex 2205 shell-and-tube heater (42 m², 2.9 MW) placed on the North pipe-rack edge directly downstream of P-101A/B, heating 312.5 m³/h GL to 98 °C before crossing the rack straight into SL-201 Slaker.',
    specs: ['Sized: Ø 0.95 m × 4.4 m (42 m², 2.9 MW)', 'Sub-equip: TCV-101 LP Steam Valve, V-101 Condensate', 'Internals: Duplex tube bundle + 6 segmental baffles'],
    children: ['TCV-101 LP Steam Control Valve (3.5 bar)', 'V-101 Condensate Trap & Return Header', 'Internals: Duplex 2205 Tube Bundle & Segmental Baffles'],
  },
  {
    tag: 'BN-201', area: '200', name: 'Reburned Lime Day Silo (CaO · South Slaker Tower)',
    type: 'Dry Solids Day Silo', cutawaySupported: true,
    camPos: [-22.5, 20.5, 8.5], camTarget: [-15.4, 16.5, 15.6],
    desc: 'Elevated mass-flow hot CaO day silo (+13.8 m deck directly behind SL-201 on the South side!) fed by a short, straight overhead conveyor CV-901 from BN-901/902, dosing slaker SL-201 via gravimetric weigh-screw SC-201.',
    specs: ['Sized: Ø 4.6 m × 6.4 m (~117 m³, 5 h buffer)', 'Short straight feed from BN-901/902 via CV-901', 'Internals: 60° mass-flow cone + granular CaO pile'],
    children: ['DC-201 Pulse-Jet Baghouse Dust Collector', 'SC-201 / WT-201 Gravimetric Weigh-Screw → SL-201', 'Internals: 60° Mass-Flow Cone & CaO Heap'],
  },
  {
    tag: 'SL-201', area: '200', name: 'Slaker-Classifier & Packed Scrubber (+8.6 m Deck)',
    type: 'Slaking Reactor / Classifier', cutawaySupported: true,
    camPos: [-22.5, 14.5, 1.5], camTarget: [-13.8, 10.2, 10.2],
    desc: 'Relocated directly upstream of R-301 Causticizer #1 at +8.6 m so exothermic slaked lime milk flows by a short, steep DN350 gravity launder directly into R-301! Inclined grit classifier points North toward roadway skip SK-201.',
    specs: ['Direct short gravity launder SL-201 → R-301!', 'Roadway-accessible grit skip SK-201 + weak wash spray', 'Internals: Dual turbine, grit screw, cutaway VS-201 packing'],
    children: ['AG-201 Slaker Turbine Agitator (37 kW)', 'North-Facing Inclined Grit Classifier → Roadway Skip SK-201', 'VS-201 Cutaway Packed Wet Vent Scrubber + P-201 + FN-201'],
  },
  {
    tag: 'R-301', area: '300', name: '4-Stage Stepped Causticizers (R-301 – R-304)',
    type: 'Agitated Reactor Cascade', cutawaySupported: true,
    camPos: [-13.5, 13.2, 1.2], camTarget: [1.5, 5.4, 10.8],
    desc: 'Four gravity-overflow baffled agitated reactors (836 m³ total = ~160 min residence time) receiving slaked lime milk directly by gravity from SL-201 and pumping via 1+1 P-301A/B straight across the rack into FL-401A/B.',
    specs: ['Sized: 4 × Ø 5.7 m × 8.2 m (160 min retention)', 'Sub-equip: AG-301..304, 1+1 P-301A/B Manifold (DN300)', 'Internals: 4 wall baffles, dual impellers, downcomers'],
    children: ['Direct Gravity Overflow Launder from SL-201', 'AG-301..304 Top Bridge Helical Agitator Drives', 'P-301A/B 1+1 VFD Slurry Pump Manifold (75 kW)', 'Internals: 4 Baffles + Dual Impellers + Downcomers'],
  },
  {
    tag: 'FL-401A', area: '400', name: 'ANDRITZ LimeWhite-H™ Filter #1 (+7.5 m)',
    type: 'Pressurized Disc Filter', cutawaySupported: true,
    camPos: [14.8, 11.6, -0.4], camTarget: [8.2, 9.6, -6.8],
    desc: 'Flagship pressurized white liquor disc filter (140 m²: 15 discs × 20 sectors, open hollow center shaft, ±6 mm axial CPR, raised mid-shaft vat, reverse-rotation HP washdown) fed straight across the rack from P-301A/B.',
    specs: ['Sized: 15 discs × Ø 2.6 m (140 m², 156 m³/h)', 'Sub-equip: CR-401 10 t Crane, V-402A, TK-404A, TK-403 CIP', 'Internals: 300 sectors, hollow shaft, mid-shaft vat, sprays'],
    children: ['CR-401 10 t Overhead Maintenance Bridge Crane', '15 Discs × 20 Sectors + Open Hollow Center Shaft', '±6 mm Axial CPR Drive & Top Crown HP Washdown Headers'],
  },
  {
    tag: 'FL-401B', area: '400', name: 'ANDRITZ LimeWhite-H™ Filter #2 (+7.5 m)',
    type: 'Pressurized Disc Filter', cutawaySupported: true,
    camPos: [14.8, 11.6, -6.6], camTarget: [8.2, 9.6, -13.0],
    desc: 'Parallel twin LimeWhite-H™ pressurized disc filter alternating automated ΔP washdown cycles with FL-401A so clean white liquor (<15 ppm SS) flows continuously via V-402B to TK-501.',
    specs: ['Parallel 140 m² twin unit on +7.5 m bay', 'Interlocked alternating ΔP washdown', 'Closed pressurized gas recycle via V-402B'],
    children: ['V-402B Cutaway Filtrate/Gas Cyclone Separator', 'TK-404B Cutaway Lime Mud Repulper + P-404B'],
  },
  {
    tag: 'V-402A/B', area: '400', name: 'Filter Floor Auxiliaries (Separators, Repulpers & CIP)',
    type: 'Area 400 Ground Auxiliaries', cutawaySupported: true,
    camPos: [-2.0, 4.8, -1.5], camTarget: [7.2, 2.0, -9.2],
    desc: 'Ground-floor auxiliary train directly beneath FL-401A/B: cutaway cyclone separators V-402A/B, cutaway agitated repulpers TK-404A/B with 1+1 P-404A/B manifold, air receiver V-401, HP wash TK-402/P-402, and piped Acid CIP TK-403.',
    specs: ['Cutaway: V-402A vortex finder + TK-404A paddle rotor', 'Piped TK-403 Acid CIP loop into FL-401A/B feed', '1+1 P-404A/B manifold → TK-601 Lime Mud Tank'],
    children: ['V-402A/B WL Cyclone Separators (Cutaway)', 'TK-404A/B Mud Repulpers (Cutaway) + 1+1 P-404A/B', 'V-401 Air Receiver + Twin Blowers', 'TK-402 Wash Skid + TK-403 Piped Acid CIP Loop'],
  },
  {
    tag: 'TK-501', area: '500', name: 'White Liquor Storage Tank (Product OUT)',
    type: 'Cooking Liquor Storage', cutawaySupported: true,
    camPos: [37.0, 14.5, -1.2], camTarget: [25.5, 7.2, -12.2],
    desc: 'Flagship insulated product tank (~1,900 m³, ~7.5 h buffer) storing crystal-clear cooking liquor (302 m³/h, 105 g/L EA, <12 mg/L SS) pumped via 1+1 P-501A/B manifold (DN300) to the Digester fiberline.',
    specs: ['Sized: Ø 12.8 m × 14.8 m (~1,900 m³)', 'Sub-equip: 1+1 P-501A/B Manifold (DN300), AT-501', 'Internals: Anti-splash dip-pipe + cruciform vortex breaker'],
    children: ['P-501A/B 1+1 Digester Feed Manifold (2×75 kW, DN300)', 'AT-501 Optical Clarity Analyzer (<15 ppm SS)', 'Internals: Submerged Dip-Pipe & Vortex Breaker'],
  },
  {
    tag: 'TK-601', area: '600', name: 'Lime Mud Storage & Mix Tank',
    type: 'Agitated Mud Buffer', cutawaySupported: true,
    camPos: [35.5, 13.0, 2.2], camTarget: [24.5, 6.2, 11.2],
    desc: 'Heavy-duty agitated slurry buffer tank (~1,170 m³, ~17 h retention) keeping 66 m³/h of 41% DS CaCO₃ lime mud homogeneous via slow-speed rake/picket agitator AG-601 ahead of 1+1 P-601A/B → FL-701.',
    specs: ['Sized: Ø 10.8 m × 12.8 m (~1,170 m³)', 'Sub-equip: AG-601 (55 kW), 1+1 P-601A/B (DN150)', 'Internals: Heavy rake/picket arms + 4 wall baffles'],
    children: ['AG-601 Full-Span Bridge & Heavy Rake/Picket Agitator', 'P-601A/B 1+1 Mud Filter Feed Manifold (DN150)', 'Internals: Multi-Arm Rake + Vertical Picket Bars + Baffles'],
  },
  {
    tag: 'FL-701', area: '700', name: 'ANDRITZ LimeDry-H™ Vacuum Mud Filter',
    type: 'Vacuum Lime Mud Disc Filter', cutawaySupported: true,
    camPos: [20.5, 13.5, 15.0], camTarget: [31.2, 8.6, 24.4],
    desc: 'Compact +6.8 m vacuum disc filter (56 m²: 8 discs × Ø 2.5 m) with ±6 mm oscillating hollow shaft, fixed scrapers, exact point-to-point SC-701 cake screw into MF-701, and twin vacuum pumps VP-701A/B piped via V-701 → TK-102.',
    specs: ['Sized: 8 discs × Ø 2.5 m (56 m², 36.5 t DS/h)', 'Exact SC-701 cake screw → MF-701 Fluffer Mill', 'VP-701A/B + V-701 filtrate return → TK-102 Weak Wash'],
    children: ['VP-701A/B Twin Liquid-Ring Vacuum Pumps (2×90 kW)', 'V-701 Filtrate Separator → TK-102 Weak Wash', 'SC-701 Exact Cake Discharge Screw → MF-701', 'Internals: Hollow CPR Shaft + 8 Cake Discs + Doctor Blades'],
  },
  {
    tag: 'FD-701', area: '700', name: 'ANDRITZ LimeFlash-H™ 2-Cyclone Flash Dryer',
    type: '2-Stage Flash Dryer Tower', cutawaySupported: true,
    camPos: [25.5, 19.0, 16.5], camTarget: [36.2, 12.0, 31.0],
    desc: 'Next-generation 2-cyclone feed-head heat recovery with continuous point-to-point gas ducts: fluffer MF-701 → flash riser → Drying Cyclone CY-701A (Ø 3.8 m) → Preheating Cyclone CY-701B (Ø 3.4 m) → exact gravity chute into KH-801.',
    specs: ['Sized: Ø 2.4 m Riser · CY-701A Ø 3.8 m · CY-701B Ø 3.4 m', 'Exact ducting: KH-801 → Riser → CY-701A/B → ESP-701', 'Internals: Spinning fluffer cage + cyclone vortex finders'],
    children: ['MF-701 Cutaway Lump Breaker / Fluffer Cage Mill', 'CY-701A Drying Cyclone (Ø 3.8 m) + Vortex Finder', 'CY-701B Preheating Cyclone (Ø 3.4 m) + Exact KH-801 Chute', 'AL-701A/B Double-Flap Rotary Airlocks'],
  },
  {
    tag: 'ESP-701', area: '700', name: '2-Field Dry ESP & 32 m Flue Stack (ST-701)',
    type: 'Flue Gas Dust Collection', cutawaySupported: true,
    camPos: [38.0, 12.5, 45.5], camTarget: [45.0, 7.0, 31.0],
    desc: '2-field dry electrostatic precipitator (8 m × 8 m × 9.5 m) with openable North & South walls exposing 7 parallel collecting plates & 6 amber HV electrode frames, dust return screw SC-703 into kiln feed, ID fan FN-701 & 32 m stack ST-701.',
    specs: ['Sized: 8.0 × 8.0 × 9.5 m (0.95 m/s face vel.)', 'SC-703 dust return screw piped directly into KH-801', 'Internals: Cutaway collecting plates + HV electrode frames'],
    children: ['TR-701A/B HV Transformer-Rectifier Sets + Rappers', 'Internals: 7 Parallel Collecting Plates & 6 HV Frames', 'SC-703 Dust Return Screw → KH-801 Kiln Feed', 'FN-701 ID Fan (250 kW) & 32 m Stack ST-701 + CEMS'],
  },
  {
    tag: 'KL-801', area: '800', name: '52 m Rotary Lime Kiln & LimeCool™ Coolers',
    type: 'Calcining Rotary Kiln', cutawaySupported: true,
    camPos: [4.0, 18.0, 56.0], camTarget: [6.0, 6.2, 31.0],
    desc: '52 m × Ø 4.2 m OD (L/D = 12.4) refractory rotary kiln sloped 2.2° on 4 concrete riding-ring piers (no chain section thanks to LimeFlash-H!). Calcines 36.5 t/h dry CaCO₃ → 535 t/d CaO at 1,080 °C (33.4 MW) with 10 integral LimeCool™ coolers.',
    specs: ['Sized: 52 m × Ø 4.2 m OD, 4 piers, 535 t/d CaO', 'Sub-equip: DR-801 Girth Gear + Pony Drive, IR-801, LC-801', 'Internals: 2-layer brick, lifters, discharge dam, 1,800 °C flame'],
    children: ['4 Concrete Piers, Riding Tires & Hydraulic Thrust Roller', 'DR-801 Central Girth Gear, 250 kW Main + Diesel Pony Drive', 'LC-801 10-Chamber Integral LimeCool™ Sector Coolers', 'Internals: 2-Layer Refractory, Lifters, Dam, Bed & Flame'],
  },
  {
    tag: 'FH-801', area: '800', name: 'Firing Hood, LimeFire™ Burner & Lump Crusher',
    type: 'Multi-Fuel Burner & Crusher', cutawaySupported: true,
    camPos: [-32.5, 9.5, 41.5], camTarget: [-21.5, 4.2, 31.0],
    desc: 'Refractory firing hood with retractable LimeFire™ multi-fuel burner piped directly to DN200 Natural Gas, orange NCG, brown Tall Oil Pitch & FN-802 primary air duct, above prominent ground-level cutaway hot lime lump crusher CR-801.',
    specs: ['Firing duty: 33.4 MW (5.40 GJ/t CaO), ~1,800 °C', 'Direct piped fuel trains + FN-802 air duct into burner', 'Prominent cutaway CR-801 toothed rotor → CV-801'],
    children: ['BNR-801 Retractable Multi-Fuel Burner Trolley', 'Piped Fuel Trains: Nat. Gas (DN200) + NCG + Tall Oil Pitch', 'FN-802 Primary Air Fan & Duct into Burner Windbox', 'CR-801 Hot Lime Lump Crusher (Cutaway Toothed Rotor)'],
  },
  {
    tag: 'BN-901', area: '900', name: 'Reburned & Makeup Lime Bins (Short Closed Loop)',
    type: 'CaO Storage & Return Loop', cutawaySupported: true,
    camPos: [-35.5, 17.5, 33.5], camTarget: [-19.5, 11.0, 20.0],
    desc: 'Armored drag chain CV-801 feeds 24 m cutaway hot bucket elevator BE-901 into Reburned Lime Silo BN-901 (Ø 5.6 m) alongside Makeup Silo BN-902 (with BL-902 blower) — feeding a short, direct overhead conveyor CV-901 straight into adjacent Slaker Day Silo BN-201!',
    specs: ['Sized: BN-901 Ø 5.6×13.6 m · BN-902 Ø 4.4×12.2 m', 'Short direct closed-loop CV-901 → adjacent BN-201!', 'Internals: BE-901 rising steel buckets + CaO silo cones'],
    children: ['CV-801 Armored Hot Lime Drag Chain Conveyor', 'BE-901 24 m Vertical Bucket Elevator (Cutaway Buckets!)', 'BN-901 Reburned CaO Silo + BN-902 Makeup + BL-902', 'CV-901 Short Direct Overhead Conveyor → Slaker BN-201'],
  },
];

export const MODEL_TREE = [
  { area: '050', title: 'Area 050 · Raw GL X-Filter & 2-Ph Dregs', tags: ['TK-051', 'XF-051A/B', 'CF-051A', 'CF-051B'] },
  { area: '100', title: 'Area 100 · Clean GL, Weak Wash & Heater', tags: ['TK-102', 'TK-101', 'E-101'] },
  { area: '200', title: 'Area 200 · Slaker-Classifier & Day Silo', tags: ['BN-201', 'SL-201'] },
  { area: '300', title: 'Area 300 · 4-Stage Causticizer Cascade', tags: ['R-301'] },
  { area: '400', title: 'Area 400 · LimeWhite-H™ Filters (+7.5 m)', tags: ['FL-401A', 'FL-401B', 'V-402A/B'] },
  { area: '500', title: 'Area 500/600 · WL & Lime Mud Tanks', tags: ['TK-501', 'TK-601'] },
  { area: '700', title: 'Area 700 · LimeDry-H™, Flash Dryer & ESP', tags: ['FL-701', 'FD-701', 'ESP-701'] },
  { area: '800', title: 'Area 800 · 52 m Rotary Kiln & Burner', tags: ['KL-801', 'FH-801'] },
  { area: '900', title: 'Area 900 · Lime Bins & Closed CaO Loop', tags: ['BN-901'] },
];

export const CAMERA_PRESETS = {
  aerial:      { pos: [-74, 52, 82],    target: [-4, 5.5, 9] },
  xfilter:     { pos: [-17.5, 11.5, 3.2], target: [-29.0, 5.5, -10.5] },
  centrifuges: { pos: [-30.0, 9.5, 21.5], target: [-37.3, 3.8, 9.0] },
  rack:        { pos: [-44, 9.5, 2.2],  target: [16, 5.5, 0.0] },
  area100:     { pos: [-30, 16.0, 5.0], target: [-28.0, 6.2, -12.0] },
  slaker:      { pos: [-24.5, 15.2, 0.5], target: [-13.0, 10.5, 11.0] },
  caust:       { pos: [-16.0, 13.5, 0.8], target: [1.5, 5.4, 10.8] },
  filters:     { pos: [16.5, 12.5, 0.2], target: [8.2, 9.2, -9.8] },
  outTanks:    { pos: [39.0, 14.5, 1.8], target: [25.0, 6.8, -0.5] },
  limedry:     { pos: [15.5, 18.5, 12.0], target: [36.0, 11.0, 29.0] },
  kiln:        { pos: [4.0, 19.5, 60.0], target: [6.0, 6.2, 31.0] },
  burner:      { pos: [-33.5, 9.8, 42.0], target: [-21.5, 4.2, 31.0] },
  limebins:    { pos: [-37.5, 19.0, 34.0], target: [-19.5, 11.0, 19.5] },
  walkway:     { pos: [14.6, ELEV.FILTER_FLOOR + 1.65, -3.5], target: [7.8, ELEV.FILTER_FLOOR + 1.6, -7.2] },
  // Rev 6 Macro 1-5 cm Inspection Close-Ups (1.8-3.5 m from target!)
  macroPump:   { pos: [7.8, 2.2, 3.0],    target: [10.4, 1.15, 5.0] },
  macroSlaker: { pos: [-12.6, 12.6, 7.6], target: [-12.4, 10.2, 10.8] },
  macroE101:   { pos: [-6.4, 2.5, -4.4],  target: [-4.2, 1.45, -6.6] },
  macroDisc:   { pos: [10.6, ELEV.FILTER_FLOOR + 3.2, -3.9], target: [8.2, ELEV.FILTER_FLOOR + 2.4, -6.8] },
  macroBurner: { pos: [-27.8, 5.6, 34.2], target: [-24.4, 4.4, 31.0] },
};
