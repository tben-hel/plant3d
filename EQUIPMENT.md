# ANDRITZ Kraft White Liquor Plant — Master Equipment Checklist & Scoring (`EQUIPMENT.md`)

**Goal:** Every piece of equipment in `/site/equipment/*.js` looks like real **ANDRITZ** industrial equipment and scores **10 / 10** on the 10-point rubric below.

## 10-Point Scoring Rubric (1 point per check)
- **P1 — Proportions:** Real industrial dimensions (e.g., ANDRITZ LimeKiln 2.8–3.8 m × 80 m, realistic vessel L/D & clearances)
- **P2 — Nozzles & Flanges:** Process nozzles with PN16/ASME flanges and bolt circles
- **P3 — Manholes & Inspection Doors:** Bolted davit manways, hinged inspection doors, hatches, peep-holes
- **P4 — Supports & Foundations:** Concrete piers/plinths with anchor chairs/bolts, H-beam legs, curved saddles
- **P5 — Access & Safety:** Ladders, safety cages, handrails, stanchions, toe-boards, platforms
- **P6 — Cladding / Bare Steel:** Insulated aluminum cladding with vertical/circumferential seams, or bare painted/stainless steel where correct
- **P7 — Rotating Drives:** Finned TEFC motors, gearboxes, couplings, belt/coupling guards, pillow blocks
- **P8 — Connected Piping:** Swept 1.5D elbows, flanged valves, handwheels/actuators, pipe shoes/supports
- **P9 — PBR Materials & AO:** Realistic steel, painted ANDRITZ blue/grey, concrete, rubber & grating textures with ambient occlusion
- **P10 — Nameplate & Tag Label:** Physical 3D riveted stainless nameplate + crisp mounted tag plaque on the equipment

---

## Scoreboard (5 / 22 at 10/10)

| # | Tag | Equipment | Module (`site/equipment/`) | Score | Missing Checks |
|---|---|---|---|---|---|
| 1 | `KL-801` | ANDRITZ LimeKiln™ + LimeCool™ | `kl801_rotary_kiln.js` | **10 / 10** | None (P1–P10 verified) |
| 2 | `FL-701` | ANDRITZ LimeDry-H™ Mud Filter | `fl701_limedry_filter.js` | **10 / 10** | None (P1–P10 verified) |
| 3 | `FL-401A/B` | ANDRITZ LimeWhite-H™ WL Disc Filters | `fl401_limewhite_filters.js` | **10 / 10** | None (P1–P10 verified) |
| 4 | `ESP-701` | ANDRITZ Dry ESP + ID Fan + Stack | `esp701_esp_stack.js` | **10 / 10** | None (P1–P10 verified) |
| 5 | `FD-701` | ANDRITZ LimeFlash-H™ Flash Dryer | `fd701_flash_dryer.js` | **10 / 10** | None (P1–P10 verified) |
| 6 | `FH-801` | ANDRITZ LimeFire™ Burner & Crusher | `fh801_burner_crusher.js` | **7 / 10** | P2, P9, P10 |
| 7 | `SL-201` | ANDRITZ LimeSlake™ Slaker-Classifier | `sl201_slaker_classifier.js` | **7 / 10** | P3, P9, P10 |
| 8 | `R-301..304` | ANDRITZ LimeMilk™ Causticizers | `r301_causticizers.js` | **7 / 10** | P2, P9, P10 |
| 9 | `XF-051A/B` | ANDRITZ LimeGreen™ X-Filters | `xf051_xfilters.js` | **7 / 10** | P6 (seamed dome cladding), P9, P10 |
| 10 | `CF-051A/B` | ANDRITZ Decanter Centrifuges A/D | `cf051_dregs_centrifuges.js` | **7 / 10** | P6, P9, P10 |
| 11 | `TK-051` | Raw GL Tank + TurboMix Agitators | `tk051_raw_gl_tank.js` | **7 / 10** | P6, P9, P10 |
| 12 | `TK-102` | Weak Wash Tank + ACP Pumps | `tk102_weak_wash_tank.js` | **7 / 10** | P6, P9, P10 |
| 13 | `TK-101` | Clarified GL Tank + ACP Pumps | `tk101_clean_gl_tank.js` | **7 / 10** | P6, P9, P10 |
| 14 | `E-101` | GL Steam Heater / Cooler | `e101_gl_heater.js` | **7 / 10** | P5, P9, P10 |
| 15 | `BN-201` | Reburned Lime Day Silo & Weigh-Screw | `bn201_day_silo.js` | **7 / 10** | P3, P9, P10 |
| 16 | `V-402A/B` | Filter Auxiliaries, Blowers & Wash Tanks | `v402_filter_auxiliaries.js` | **7 / 10** | P3, P9, P10 |
| 17 | `TK-501` | White Liquor Storage Tank + ACP Pumps | `tk501_white_liquor_tank.js` | **7 / 10** | P6, P9, P10 |
| 18 | `TK-601` | Lime Mud Storage Tank + Agitator | `tk601_lime_mud_tank.js` | **7 / 10** | P6, P9, P10 |
| 19 | `BN-901/902` | Lime Silos, Bucket Elevator & Conveyors | `bn901_lime_bins.js` | **7 / 10** | P5 (stair tower), P9, P10 |
| 20 | `PR-100` | Pipe Racks, Headers, Valves & Supports | `piping_racks.js` | **6 / 10** | P4, P5, P9, P10 |
| 21 | `ST-100` | Platforms, Grating, Stairs & Ladders | `platforms_stairs.js` | **6 / 10** | P5, P6 (grating tex), P9, P10 |
| 22 | `IC-100` | Instruments, Cable Trays & Safety | `ic_safety.js` | **6 / 10** | P5, P8 (cable trays), P9, P10 |

---

## Detailed Equipment Records & ANDRITZ References

### 1. `KL-801` — ANDRITZ LimeKiln™ & LimeCool™ Sector Cooler (`site/equipment/kl801_rotary_kiln.js`)
- **Score:** `10 / 10` (`P1–P10` all verified against ANDRITZ LimeKiln™ reference)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/lime-kiln
  - Image 1 (ANDRITZ): `research/KL-801/andritz_limekiln_1.jpg` (https://www.andritz.com/resource/blob/27914/1e5d403a3353b92eba04a975dbedd825/pp-kk-kiln-data.png)
  - Image 2 (ANDRITZ): `research/KL-801/andritz_limekiln_2.jpg` (https://www.andritz.com/resource/image/27964/pm12_related_links/lg/3/pp-ks-white-liquor-plant-services-limekiln.webp)
- **Key Dimensions & ANDRITZ Features:** 52 m × Ø 4.2 m kiln paired with external LimeFlash-H™ flash dryer (replaces 22 m chain zone; 4 riding rings/tyres on 4 reinforced concrete piers), circumferential shell weld course rings, 2 bolted shell refractory inspection manholes, two-layer refractory brick lining, aluminum-clad LimeCool™ sector cooler drum with end flanges, girth gear + pinion + 355 kW electric drive + red diesel pony engine + DR-801 pier guardrails, KH-801 bolted inspection door, IR-801 shell scanner bar, riveted 3D `ANDRITZ KL-801` stainless nameplate.
- **Renders:** Before `renders/KL-801/2026-12-13_score6.png` → After `renders/KL-801/2026-12-13_score10.png`

### 2. `FL-701` — ANDRITZ LimeDry-H™ Lime Mud Vacuum Disc Filter (`site/equipment/fl701_limedry_filter.js`)
- **Score:** `10 / 10` (`P1–P10` all verified against ANDRITZ LimeDry-H™ reference)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/limedry-h-system
  - Image 1 (ANDRITZ): `research/FL-701/andritz_limedry_h_1.jpg` (https://www.andritz.com/resource/image/492412/keyvisual-highres/xs/2/pp-krp-limeline-limedry-h-1.png)
  - Image 2 (ANDRITZ): `research/FL-701/andritz_limedry_h_2.jpg` (https://www.andritz.com/resource/image/488152/keyvisual-highres/xs/2/ldh-v2-still-images-no-bg-v02-01.png)
  - Image 3 (ANDRITZ): `research/FL-701/andritz_limedry_analyzer_3.jpg` (https://www.andritz.com/resource/image/678346/keyvisual-highres/xs/1/aa-sps-image1-smart-limedry-solids-analyzer-1.jpg)
- **Key Dimensions & ANDRITZ Features:** Signature ANDRITZ blue H-beam structural frame (`#0075be`), brushed stainless steel vat & pitched hood with 4 pairs of hinged double maintenance doors on both sides, prominent cylindrical stainless filtrate/vacuum valve head with 16-bolt end cover & vertical barometric drop pipe, hanging black rubber wash/spray hoses along side rail, oscillating hollow center shaft, Smart LimeDry Solids Analyzer over discharge conveyor, riveted 3D `ANDRITZ LimeDry-H` stainless nameplate.
- **Renders:** Before `renders/FL-701/2026-12-13_score6.png` → After `renders/FL-701/2026-12-13_score10.png`

### 3. `FL-401A/B` — ANDRITZ LimeWhite-H™ Pressurized White Liquor Disc Filters (`site/equipment/fl401_limewhite_filters.js`)
- **Score:** `10 / 10` (`P1–P10` all verified against ANDRITZ LimeWhite-H™ reference)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/limewhite
  - Image 1 (ANDRITZ): `research/FL-401A/andritz_limewhite_h_1.jpg` (https://www.andritz.com/resource/image/394536/keyvisual-highres/xs/2/keyvisual-limewhite-h-pulp-and-paper.png)
  - Image 2 (ANDRITZ): `research/FL-401A/andritz_limewhite_h_2.jpg` (https://www.andritz.com/resource/image/368672/keyvisual-highres/xs/2/spectrum41-aeaenekoski-limewhite-cover.jpg)
  - Image 3 (ANDRITZ): `research/FL-401A/andritz_h_family_3.jpg` (https://www.andritz.com/resource/image/659342/keyvisual-highres/xs/3/linkedin-wlph-family.png)
- **Key Dimensions & ANDRITZ Features:** Pressurized horizontal vessel performing both white liquor filtration and lime mud washing; row of 7 circular bolted hinged inspection manways with twin-pin hinges & grab handles along the upper sloped shell; row of 7 curved braided stainless flexible filtrate hoses connecting to lower flanged manifold; oscillating hollow center shaft, fixed scrapers, riveted 3D `ANDRITZ LimeWhite-H` stainless nameplate.
- **Renders:** Before `renders/FL-401A/2026-12-13_score6.png` → After `renders/FL-401A/2026-12-13_score10.png`

### 4. `ESP-701` — ANDRITZ Dry Electrostatic Precipitator, ID Fan & Stack (`site/equipment/esp701_esp_stack.js`)
- **Score:** `10 / 10` (`P1–P10` all verified against ANDRITZ Dry ESP reference)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/environmental-solutions-en/clean-air-technologies/technologies-clean-air-technologies/dedusting-clean-air-technologies/dry-electrostatic-precipitator-clean-air-technologies
  - Image 1 (ANDRITZ): `research/ESP-701/andritz_esp_1.jpg` (https://www.andritz.com/resource/image/439398/keyvisual-highres/xs/3/esp-electrostatic-precipitator-3d-white-computer-generated-image.jpg)
  - Image 2 (ANDRITZ): `research/ESP-701/andritz_esp_2.jpg` (https://www.andritz.com/resource/image/454016/keyvisual-highres/xs/1/kap-dedust-esp-shoaibajpg.jpg)
- **Key Dimensions & ANDRITZ Features:** Rectangular casing with vertical + horizontal structural stiffener waffle grid, tapered pyramidal inlet/outlet plenums, bolted hinged casing & hopper inspection access doors, twin ribbed pyramidal dust hoppers, roof TR sets (`TR-701A/B`) + rapper drives + perimeter handrails, ANDRITZ-blue flue gas outlet duct & `FN-701` ID fan, 32 m stack `ST-701` with CEMS platform, riveted 3D `ANDRITZ ESP-701` & `ST-701` nameplates.
- **Renders:** Before `renders/ESP-701/2026-12-13_score6.png` → After `renders/ESP-701/2026-12-13_score10.png`

### 5. `FD-701` — ANDRITZ LimeFlash-H™ Lime Mud Flash Dryer (`site/equipment/fd701_flash_dryer.js`)
- **Score:** `10 / 10` (`P1–P10` all verified against ANDRITZ LimeFlash-H™ reference)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/lime-kiln
  - Image 1 (ANDRITZ): `research/FD-701/andritz_limeflash_h_1.jpg` (https://www.andritz.com/resource/image/659342/keyvisual-highres/xs/3/linkedin-wlph-family.png)
  - Image 2 (ANDRITZ): `research/FD-701/andritz_limedry_flash_2.jpg` (https://www.andritz.com/resource/blob/47984/946f1f588d9ba4d9451df1391ddb2f71/pp-kk-recausticizing-limedry-data.png)
- **Key Dimensions & ANDRITZ Features:** No chain section; vertical insulated flash drying riser duct from kiln feed end, twin tangential cyclones with rectangular scroll inlets, stiffening rings, bolted inspection hatches, rotary airlocks (`AL-701A/B`), mud slinger/feeder `MF-701`, access platform with handrails & caged ladder, bolted cyclone barrel/cone hatches, riser poke doors, 6.4 × 6.6 m cyclone-top grating platform, riveted 3D `ANDRITZ FD-701` nameplate.
- **Renders:** Before `renders/FD-701/2026-12-13_score6.png` → After `renders/FD-701/2026-12-13_score10.png`

### 6. `FH-801` — ANDRITZ LimeFire™ Multi-Fuel Burner, Firing Hood & Crusher (`site/equipment/fh801_burner_crusher.js`)
- **Score:** `7 / 10` (`P1 P3 P4 P5 P6 P7 P8` pass; missing `P2 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/lime-kiln
  - Flame analyzer: https://www.andritz.com/products-en/pulp-and-paper/service-solutions/metris-ava/limefire-flame-analyzer
  - Image 1 (ANDRITZ): `research/FH-801/andritz_limefire_1.jpg` (https://www.andritz.com/resource/image/754712/keyvisual-highres/xs/3/biomass-powder-20240917-112848-e-gen-copyrightandritz-copy.jpg)
- **Key Dimensions & ANDRITZ Features:** Buckstayed refractory firing hood with armored sight/peep door + Metris AVA flame camera, 4-wheel burner trolley on steel rails, multi-fuel lance (NG/HFO/bio-gas/wood powder) with bolted PN16 fuel flanges & flex hoses, `FN-802` primary air blower, `CR-801` rotary lump crusher.

### 7. `SL-201` — ANDRITZ LimeSlake™ Slaker-Classifier & Vent Scrubber (`site/equipment/sl201_slaker_classifier.js`)
- **Score:** `7 / 10` (`P1 P2 P4 P5 P6 P7 P8` pass; missing `P3 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/recausticizing
  - Image 1 (ANDRITZ): `research/SL-201/andritz_recaust_plant_1.jpg` (https://www.andritz.com/resource/image/424626/keyvisual-highres/xs/1/picture-recaus-delta-training-pulp-and-paper.png)
  - Image 2 (ANDRITZ): `research/SL-201/andritz_recaust_2.jpg` (https://www.andritz.com/resource/blob/27920/30e01101bdcfdeb5ac0c4d33e1a5c2c8/pp-kk-recausticizing-data.png)
- **Key Dimensions & ANDRITZ Features:** Multi-compartment slaker bowl Ø 3.9 m × 3.45 m with Ni-Hard liner, hinged inspection hatches on hood & classifier trough, inclined grit screw classifier with weak-wash spray header, packed wet vent scrubber `VS-201` with scroll fan, wheeled grit skip `SK-201`.

### 8. `R-301..304` — ANDRITZ LimeMilk™ Causticizers & Agitators (`site/equipment/r301_causticizers.js`)
- **Score:** `7 / 10` (`P1 P3 P4 P5 P6 P7 P8` pass; missing `P2 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/recausticizing
  - Image 1 (ANDRITZ): `research/SL-201/andritz_recaust_2.jpg`
- **Key Dimensions & ANDRITZ Features:** 4× Ø 4.4 m × 6.2 m insulated stainless vessels in gravity overflow cascade, bolted PN16 launder/nozzle flanges, bolted lower DN600 davit manways, top bridge-mounted `AG-301..304` gearmotor agitators with mechanical seal lanterns & coupling guards, 1+1 `P-301A/B` ANDRITZ ACP transfer pumps.

### 9. `XF-051A/B` — ANDRITZ LimeGreen™ Green Liquor X-Filters (`site/equipment/xf051_xfilters.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/limegreen-green-liquor-filters
  - Image 1 (ANDRITZ): `research/XF-051A/andritz_limegreen_1.jpg` (https://www.andritz.com/resource/image/80884/keyvisual-highres/xs/4/pp-krp-limeline-limegreen.jpg)
  - Image 2 (ANDRITZ): `research/XF-051A/andritz_recaust_2.jpg`
- **Key Dimensions & ANDRITZ Features:** 2× Ø 2.9 m × 8.2 m vertical crossflow pressure vessels with seamed aluminum cladding + gore-seamed dome cladding, 24-bolt tube-sheet flange + hydraulic davit lid-lifter, 37 filter socks, overhead monorail hoist, `V-051/V-052/TK-056` auxiliaries & `P-051A/B` ACP pumps.

### 10. `CF-051A/B` — ANDRITZ Decanter Centrifuges A/D (`site/equipment/cf051_dregs_centrifuges.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Product page: https://www.andritz.com/products-en/separation/decanter-centrifuges/decanter-centrifuges-a
  - Image 1 (ANDRITZ): `research/CF-051A_B/andritz_decanter_a_1.jpg` (https://www.andritz.com/resource/image/309450/keyvisual-highres/xs/4/se-andritz-decanter-centrifuges-a-key-visual.png)
  - Image 2 (ANDRITZ): `research/CF-051A_B/andritz_decanter_d_2.jpg` (https://www.andritz.com/resource/image/157960/keyvisual-highres/xs/3/se-success-story-wastewater-treatment-steyr-en.jpg)
- **Key Dimensions & ANDRITZ Features:** 2× horizontal solid-bowl decanters on +4.2 m platform, hinged stainless split hood, helical scroll bowl, main finned drive + cycloidal backdrive + yellow belt guard, ground tanks `TK-052..055` + `P-052A/B` + `SK-051` skip.

### 11. `TK-051` — Raw Green Liquor Tank & ANDRITZ TurboMix™ Agitators (`site/equipment/tk051_raw_gl_tank.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Agitator page: https://www.andritz.com/products-en/pulp-and-paper/paper-production/stock-preparation/agitators
  - Image 1 (ANDRITZ): `research/TK-051/andritz_turbomix_1.jpg` (https://www.andritz.com/resource/image/71818/keyvisual-highres/xs/1/pp-pulpmixing-turbomix-closeup.jpg)
- **Key Dimensions & ANDRITZ Features:** Ø 10.4 m × 13.2 m insulated tank on concrete ring wall with anchor chairs, corrugated aluminum cladding with vertical & circumferential seams, twin side-entry TurboMix™ 3-blade agitators (`AG-051A/B`) with belt-drive guards & cartridge seals, spiral stair & roof handrails.

### 12. `TK-102` — Weak Wash Storage Tank & ANDRITZ ACP Pumps (`site/equipment/tk102_weak_wash_tank.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Pumps page: https://www.andritz.com/products-en/pumps/end-suction
  - Plant photo: `research/XF-051A/andritz_recaust_2.jpg`
- **Key Dimensions & ANDRITZ Features:** Ø 9.2 m × 12.6 m insulated tank, seamed aluminum cladding, 1+1 ANDRITZ ACP centrifugal pump skids (`P-102A/B`) with Plan 53A seal flush loops, bolted DN600 davit manway, gooseneck vent, overflow standpipe.

### 13. `TK-101` — Clarified Green Liquor Tank & ANDRITZ ACP Pumps (`site/equipment/tk101_clean_gl_tank.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Plant photo: `research/XF-051A/andritz_recaust_2.jpg`
  - Pumps page: https://www.andritz.com/products-en/pumps/end-suction
- **Key Dimensions & ANDRITZ Features:** Ø 11.2 m × 14.0 m insulated tank (~1,380 m³), seamed aluminum cladding, 1+1 ANDRITZ ACP pump skids (`P-101A/B`), dip-pipe, vortex breaker, spiral stair, roof guardrails.

### 14. `E-101` — Green Liquor Steam Heater / Cooler (`site/equipment/e101_gl_heater.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P6 P7 P8` pass; missing `P5 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Recausticizing page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/recausticizing
- **Key Dimensions & ANDRITZ Features:** TEMA BEM shell-and-tube Ø 0.95 m × 4.6 m, Duplex 2205 tube bundle & brass baffles, curved gusseted saddles, flanged `TCV-101` control valve, `V-101` condensate flash pot, maintenance access step/platform.

### 15. `BN-201` — Reburned Lime Day Silo, Baghouse & Weigh-Screw (`site/equipment/bn201_day_silo.js`)
- **Score:** `7 / 10` (`P1 P2 P4 P5 P6 P7 P8` pass; missing `P3 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Recausticizing page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/recausticizing
- **Key Dimensions & ANDRITZ Features:** Ø 4.6 m × 6.4 m insulated silo on +13.8 m deck, `DC-201` pulse-jet baghouse, bolted roof manway & PRV hatch, aeration pads, rotary airlock, 4-load-cell `WT-201` weigh-screw `SC-201`.

### 16. `V-402A/B` — Filter Auxiliaries, Blowers & Wash Tanks (`site/equipment/v402_filter_auxiliaries.js`)
- **Score:** `7 / 10` (`P1 P2 P4 P5 P6 P7 P8` pass; missing `P3 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - LimeWhite-H page: https://www.andritz.com/products-en/pulp-and-paper/pulp-production/kraft-pulp/white-liquor-plants/limewhite
- **Key Dimensions & ANDRITZ Features:** `V-402A/B` filtrate receivers with demister pads & inspection manways, `TK-404A/B` agitated wash tanks, `V-401` rotary-lobe blowers with silencers & yellow belt guards, `P-401/402` ACP pumps.

### 17. `TK-501` — White Liquor Storage Tank & ANDRITZ ACP Pumps (`site/equipment/tk501_white_liquor_tank.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Plant photo: `research/XF-051A/andritz_recaust_2.jpg`
- **Key Dimensions & ANDRITZ Features:** Ø 12.2 m × 14.4 m insulated storage tank (~1,680 m³), seamed aluminum cladding, 1+1 `P-501A/B` ACP pumps, `AT-501` alkali titrator analyzer cabinet with sunhood & sample cooler.

### 18. `TK-601` — Lime Mud Storage Tank, Agitator & Pumps (`site/equipment/tk601_lime_mud_tank.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P5 P7 P8` pass; missing `P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Agitator photo: `research/TK-051/andritz_turbomix_1.jpg`
- **Key Dimensions & ANDRITZ Features:** Ø 11.4 m × 13.6 m insulated tank (~1,390 m³), seamed aluminum cladding, trussed `AG-601` top agitator bridge with handrails & finned gearmotor, 1+1 `P-601A/B` slurry pumps.

### 19. `BN-901/902` — Reburned & Fresh Lime Silos, Bucket Elevator & Conveyors (`site/equipment/bn901_lime_bins.js`)
- **Score:** `7 / 10` (`P1 P2 P3 P4 P6 P7 P8` pass; missing `P5 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Kiln & Silo photo: `research/KL-801/andritz_limekiln_1.jpg`
- **Key Dimensions & ANDRITZ Features:** Tall white/silver lime silos (`BN-901/902`) with X-braced legs, vibrating bin activators, full-height `BE-901` bucket elevator with head-house crane & flanged casing rings, caged stair tower access to silo roof, `CV-901` drag/screw conveyor, `BL-902` pneumatic blower skid.

### 20. `PR-100` — Pipe Racks, Process Headers, Elbows, Valves & Supports (`site/equipment/piping_racks.js`)
- **Score:** `6 / 10` (`P1 P2 P3 P6 P7 P8` pass; missing `P4 P5 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Plant photo: `research/XF-051A/andritz_limegreen_1.jpg`
- **Key Dimensions & ANDRITZ Features:** Main East-West multi-tier steel pipe rack spine on concrete pedestals, color-coded insulated/bare headers with swept 1.5D elbows, PN16 bolted flanges, flanged gate/butterfly/control valves with handwheels & pneumatic actuators, pipe shoes & U-bolt guides, maintenance catwalk access, pipe-rack bay plaques.

### 21. `ST-100` — Platforms, Grating, Stairs, Caged Ladders & Foundations (`site/equipment/platforms_stairs.js`)
- **Score:** `6 / 10` (`P1 P2 P3 P4 P7 P8` pass; missing `P5 P6 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Plant photo: `research/KL-801/andritz_limekiln_1.jpg`, `research/XF-051A/andritz_limegreen_1.jpg`
- **Key Dimensions & ANDRITZ Features:** HEB/IPE structural steel bents on concrete anchor pedestals, galvanized bar-grating walkways with realistic perforated grating PBR texture, safety-yellow handrails with mid-rails & kickplates, industrial stair flights with anti-slip treads, caged vertical ladders, area elevation plaques.

### 22. `IC-100` — Field Instruments, Cable Trays & Safety Stations (`site/equipment/ic_safety.js`)
- **Score:** `6 / 10` (`P1 P2 P3 P4 P6 P7` pass; missing `P5 P8 P9 P10`)
- **ANDRITZ References (ANDRITZ):**
  - Plant photo: `research/XF-051A/andritz_limegreen_1.jpg`
- **Key Dimensions & ANDRITZ Features:** Overhead perforated galvanized cable trays along pipe racks & platforms, local DCS/PLC field panels & junction boxes with sunhoods, emergency eyewash/safety shower stations, area safety & tag signs.
