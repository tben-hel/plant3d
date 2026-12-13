# Kraft White Liquor Plant — Master Equipment Visual & Engineering Checklist (`EQUIPMENT.md`)

Design basis: **7,500 m³/d Clarified Green Liquor · 7,240 m³/d White Liquor · 535 t/d Reburned CaO · 33.4 MW Rotary Lime Kiln**.  
Scale: `1 Three.js unit = 1.00 m`. All 19 equipment modules live in `src/equipment/*.js`, bundled into self-contained `site/index.html` & `plant.html` with 3-tier LOD instancing and 0 console errors.

---

## Status Summary (19 / 19 Verified)

| # | Tag | Module | Status |
|---|---|---|---|
| 1 | `TK-051` | `src/equipment/tk051_raw_gl_tank.js` | [x] Verified |
| 2 | `XF-051A/B` | `src/equipment/xf051_xfilters.js` | [x] Verified |
| 3 | `CF-051A/B` | `src/equipment/cf051_dregs_centrifuges.js` | [x] Verified |
| 4 | `TK-102` | `src/equipment/tk102_weak_wash_tank.js` | [x] Verified |
| 5 | `TK-101` | `src/equipment/tk101_clean_gl_tank.js` | [x] Verified |
| 6 | `E-101` | `src/equipment/e101_gl_heater.js` | [x] Verified |
| 7 | `BN-201` | `src/equipment/bn201_day_silo.js` | [x] Verified |
| 8 | `SL-201` | `src/equipment/sl201_slaker_classifier.js` | [x] Verified |
| 9 | `R-301..304` | `src/equipment/r301_causticizers.js` | [x] Verified |
| 10 | `FL-401A/B` | `src/equipment/fl401_limewhite_filters.js` | [x] Verified |
| 11 | `V-402A/B` | `src/equipment/v402_filter_auxiliaries.js` | [x] Verified |
| 12 | `TK-501` | `src/equipment/tk501_white_liquor_tank.js` | [x] Verified |
| 13 | `TK-601` | `src/equipment/tk601_lime_mud_tank.js` | [x] Verified |
| 14 | `FL-701` | `src/equipment/fl701_limedry_filter.js` | [x] Verified |
| 15 | `FD-701` | `src/equipment/fd701_flash_dryer.js` | [x] Verified |
| 16 | `ESP-701` | `src/equipment/esp701_esp_stack.js` | [x] Verified |
| 17 | `KL-801` | `src/equipment/kl801_rotary_kiln.js` | [x] Verified |
| 18 | `FH-801` | `src/equipment/fh801_burner_crusher.js` | [x] Verified |
| 19 | `BN-901/902` | `src/equipment/bn901_lime_bins.js` | [x] Verified |

---

## 1. `TK-051` — Raw Green Liquor Stabilization Tank (`src/equipment/tk051_raw_gl_tank.js`)
- **Dimensions:** Ø 10.4 m × 13.2 m cylinder + 1.25 m conical roof (~1,120 m³), concrete ring-wall plinth Ø 11.1 m × 0.45 m.
- **Nozzles:** DN300 tangential raw GL inlet, DN300 bottom suction outlet to P-051A/B, DN600 bolted davit side manway, DN200 roof breather gooseneck + overflow standpipe, LT-051 radar nozzle, 2× side-entry agitator mounting flanges (AG-051A/B).
- **Materials:** Corrugated aluminum thermal cladding (`aluminumClad`), 316L brushed stainless roof & nozzles (`stainless`/`stainlessDark`), painted steel handrails (`safetyYellow`), dark green raw liquor (`fluidRawGreenLiquor`), concrete plinth (`concreteDark`), copper earth strap (`copperTrace`).
- **Checklist:**
  - [x] Ring-wall plinth with anchor chairs, inner stainless liner visible in cutaway, external cladding seam bands & roof handrail stanchions + toe-boards.
  - [x] Twin side-entry agitators AG-051A/B with bolted mounting nozzles, gearbox pedestals, finned TEFC motors, shaft sleeves, and 3-blade marine hydrofoil propellers (not plain discs).
  - [x] Roof breather gooseneck with elbow/weather hood, radar LT-051 + flanged nozzle, roof access landing & spiral stair with stanchions/kickplate, DN600 davit manway + overflow pipe down to sump.

## 2. `XF-051A/B` — Green Liquor Crossflow X-Filters (`src/equipment/xf051_xfilters.js`)
- **Dimensions:** 2× Ø 2.9 m × 8.2 m vertical pressure vessels (5.1 m shell + 1.95 m 60° bottom cone + 1.05 m dished top dome) + V-051 (Ø 1.9×3.8 m), V-052 (Ø 1.1×2.8 m), TK-056 (Ø 1.44×2.4 m), 1+1 P-051A/B.
- **Nozzles:** Tangential bottom raw GL inlet (DN250), bottom apex dregs blowdown (DN100) with cone flange, upper dome clean filtrate exit (DN250) with sight glass, 6-bar pneumatic backpulse air valve on dome crown (DN100), CIP spray nozzle, ΔP transmitter taps.
- **Materials:** Brushed Duplex 2205 / 316L stainless (`stainless`, `stainlessBright`, `stainlessDark`), PTFE/PP filter sock weave (`filterSock`), industrial blue actuators & monorail hoist (`andritzBlue`, `safetyYellow`).
- **Checklist:**
  - [x] 4 braced tubular/H-beam skirt legs with baseplates & anchor bolts, heavy bolted main tube-sheet flange with 24 swing-bolts, hydraulic davit lid-lifter with cylinder & hinge lug.
  - [x] Cutaway exposes perforated stainless tube-sheet with sock collars, 37 suspended filter socks with bottom retainer grid, tangential vortex distributor ring, and conical dregs thickener zone.
  - [x] Overhead yellow monorail jib crane with traveling chain-hoist trolley + hook, properly detailed V-051/V-052/TK-056 dished heads, legs, nozzles & pressure gauges.

## 3. `CF-051A/B` — 2-Phase Dregs Decanter Centrifuges (`src/equipment/cf051_dregs_centrifuges.js`)
- **Dimensions:** 2× horizontal solid-bowl decanters on +4.2 m platform (4.4 × 1.55 m skid, Ø 0.60 m × 2.4 m cylindrical-conical bowl), plus ground-floor TK-052, TK-053 wash repulper, TK-054 centrate tank, TK-055 polymer skid, P-052A/B, and wheeled skip SK-051.
- **Nozzles:** Concentric DN80 slurry feed lance + polymer injection tee, DN150 centrate gravity drain box, 680×720 mm solids cake chute to TK-053 / SK-051, casing vent & CIP spray manifold.
- **Materials:** 316L stainless split hood & bowl (`stainless`, `stainlessBright`), cast blue pedestals & motors (`andritzBlue`, `saddleBlue`), yellow belt guard & spring isolators (`safetyYellow`), dark dregs cake (`dregsCake`).
- **Checklist:**
  - [x] True split hinged stainless hood with bolted split-flange rim, lifting eyes, heavy pillow-block bearing housings with grease fittings & RTDs, and vibration spring isolator pads.
  - [x] Realistic rotating cylindrical-conical bowl with true helical scroll flight ribbons, feed acceleration zone, adjustable yellow weir dam, finned main drive motor + belt guard + cycloidal backdrive gearbox.
  - [x] Ground-floor tanks TK-052/053/054/055 upgraded with conical/dished bottoms, legs, flanged agitator bridges (AG-052/053/055), level gauges, and SK-051 wheeled skip with lifting trunnions & structural ribs.

## 4. `TK-102` — Weak Wash Storage Tank (`src/equipment/tk102_weak_wash_tank.js`)
- **Dimensions:** Ø 9.2 m × 12.6 m (~840 m³) + 1.1 m conical roof + 1+1 P-102A/B centrifugal pump skids (DN250).
- **Nozzles:** DN250 filtrate return inlet from FL-701/TK-054, DN250 dual bottom suction nozzles to P-102A/B, DN600 davit manway, roof gooseneck breather vent, LT-102 radar nozzle, overflow pipe.
- **Materials:** Corrugated aluminum cladding (`aluminumClad`), 316L stainless roof & nozzles, sky-blue weak-wash pump accents (`pipeWashWater`), safety-yellow roof handrail + spiral stair.
- **Checklist:**
  - [x] Concrete ring-wall with anchor chairs, bolted roof guardrail stanchions + kickplate + stair landing gate, gooseneck vent elbow with weather cap, and full overflow standpipe to ground sump.
  - [x] Cutaway exposes submerged sparger distributor header, full-depth anti-splash dip-pipe, cruciform suction vortex breaker, and translucent weak-wash liquid surface.
  - [x] 1+1 P-102A/B pump skids with volute casing ribs, flanged suction/discharge nozzles, finned TEFC motors, Plan 53A seal flush loops, and coupling guards.

## 5. `TK-101` — Clarified Green Liquor Storage Tank (`src/equipment/tk101_clean_gl_tank.js`)
- **Dimensions:** Ø 11.2 m × 14.0 m (~1,380 m³) + 1.35 m conical roof + 1+1 P-101A/B centrifugal pump skids (DN300).
- **Nozzles:** DN300 clean GL inlet from V-051, DN300 dual suction nozzles to P-101A/B, DN600 bolted davit manway, LT-101 radar nozzle, gooseneck vent, TI-101 side thermowell, overflow line.
- **Materials:** Corrugated aluminum cladding (`aluminumClad`), stainless roof/nozzles, emerald-green clarified liquor (`fluidGreenLiquor`), green pump accents (`pipeGreenLiquor`).
- **Checklist:**
  - [x] Ring-wall plinth with anchor chairs, external insulation stiffening rings, roof guardrail stanchions + toe-board + top stair gate, gooseneck vent hood & overflow pipe.
  - [x] Cutaway shows full-depth anti-splash dip-pipe with support brackets, cruciform vortex breaker, side temperature gauge TI-101, and clear green liquor level.
  - [x] 1+1 P-101A/B pump skids with volute flanges, eccentric reducers, Plan 53A seal-water loops, finned TEFC motors, and M20 plinth anchor bolts.

## 6. `E-101` — Green Liquor Steam Heater (`src/equipment/e101_gl_heater.js`)
- **Dimensions:** TEMA BEM/AES shell-and-tube exchanger, Ø 0.95 m × 4.6 m shell (42 m², 2.9 MW), two structural saddles + TCV-101 steam control valve + V-101 condensate flash pot.
- **Nozzles:** DN250 GL tube-side inlet & outlet nozzles on channel bonnets, DN150 top LP steam inlet with flanged TCV-101 diaphragm control valve, DN80 bottom condensate drain into V-101 steam trap skid, shell vent & drain valves, TI/PI thermowells.
- **Materials:** Duplex 2205 stainless shell & tube sheets (`stainless`, `tubeDuplex`), brass segmental baffles & tie-rods (`brass`), industrial blue saddles (`saddleBlue`), steam-grey piping (`pipeSteam`).
- **Checklist:**
  - [x] Curved cradle saddles with web stiffener ribs, sliding/fixed baseplates & anchor bolts, thick drilled Duplex tube-sheets at both ends, and 16-bolt bonnet channel flanges with lifting lugs.
  - [x] Cutaway cleanly reveals 37 triangular-pitch Duplex 2205 tubes, 6 alternating brass segmental baffles, 4 brass tie-rods with spacers, and shell-side impingement plate under the steam nozzle.
  - [x] Flanged GL inlet/outlet channel nozzles, proper pneumatic diaphragm TCV-101 control valve with HART positioner & bypass, and V-101 condensate flash pot with float trap, Y-strainer, and sight glass.

## 7. `BN-201` — Reburned Lime Day Silo (`src/equipment/bn201_day_silo.js`)
- **Dimensions:** Ø 4.6 m × 6.4 m total (4.2 m cylinder + 2.6 m 60° mass-flow cone) on +13.8 m lime deck + DC-201 pulse-jet baghouse + SC-201/WT-201 gravimetric weigh-screw feeder.
- **Nozzles:** Top CV-901 lime drop inlet with flanged boot, top DC-201 pulse-jet dust collector flange + exhaust stack, pressure relief vent hatch, bottom 60° cone outlet -> rotary airlock -> SC-201 weigh-screw -> SL-201 slaker chute.
- **Materials:** Insulated aluminum cladding (`aluminumClad`), 316L stainless cone & screw trough (`stainless`, `stainlessDark`), industrial blue baghouse & rotary valve (`andritzBlue`), safety-yellow weigh-frame & roof handrail (`safetyYellow`).
- **Checklist:**
  - [x] Silo roof perimeter handrail with stanchions, pressure-vacuum relief hatch, radar level transmitter LT-201, and external cone fluidizing/aeration air pads + ring header.
  - [x] Detailed DC-201 pulse-jet baghouse with compressed-air header tank, 4 diaphragm pulse valves + blowpipes, access door, and weather-capped exhaust stack.
  - [x] Detailed rotary airlock with finned gearmotor, flanged expansion boot, load-cell weigh-frame WT-201 with 4 load cells, and inspection hatches along inclined screw feeder SC-201.

## 8. `SL-201` — Slaker-Classifier & Packed Vent Scrubber (`src/equipment/sl201_slaker_classifier.js`)
- **Dimensions:** Ø 3.9 m × 3.45 m cylindrical slaker bowl (+8.6 m deck) + 3.85 m North-facing inclined grit classifier trough + VS-201 packed wet scrubber (Ø 1.7 m × 3.8 m + stack) + SK-201 wheeled grit skip (+0.0 m).
- **Nozzles:** Heated GL DN300 inlet nozzle, top CaO feed chute from SC-201, DN350 East gravity overflow launder with knife-gate valve to R-301, top vapor riser duct to VS-201, weak-wash spray header on grit incline, bottom grit discharge chute to SK-201.
- **Materials:** Aluminum cladding + dark Ni-Hard inner wear liner (`niHardLiner`), 316L stainless classifier trough & scrubber (`stainless`), pitched-blade bright stainless turbine (`stainlessBright`), brass spray nozzles (`brass`).
- **Checklist:**
  - [x] Heavy slaker top cover with bolted flange ring, Ni-Hard wear liner visible inside cutaway, hinged inspection hatch with toggle clamps, top gearbox pedestal + finned AG-201 motor + coupling guard, and 4 wall baffles + dual pitched-blade turbines.
  - [x] Realistic open U-trough grit classifier with flanged mounting legs, helical ribbon/rake flight screw, upper helical gearmotor drive, weak-wash spray header with 6 brass nozzles, and flanged vertical grit chute into ribbed SK-201 skip.
  - [x] Cutaway VS-201 wet scrubber with structured packing support grid, spray header with 8 brass nozzles, chevron mist eliminator, flanged FN-201 exhaust blower with scroll volute, P-201 recirc pump + piping, and animated steam plume.

## 9. `R-301..304` — 4-Stage Stepped Causticizer Cascade (`src/equipment/r301_causticizers.js`)
- **Dimensions:** 4× Ø 5.7 m × 8.2 m vessels stepped at +1.05 / +0.70 / +0.35 / 0.00 m (~209 m³ each, 836 m³ total) + top agitator bridge AG-301..304 + 1+1 P-301A/B Warman slurry pumps.
- **Nozzles:** Top-side DN350 gravity overflow launders with weir boxes & knife-gate valves between stages, top vapor vent drops into overhead vent header -> VS-201, side thermowells TT-301..304, DN600 lower manways, R-304 grab-sample cooler, DN300 suction outlet to P-301A/B.
- **Materials:** Corrugated aluminum cladding (`aluminumClad`), 316L stainless internal baffles/downcomers/impellers (`stainless`, `stainlessBright`), industrial blue helical gearboxes (`andritzBlue`), Warman red slurry pumps (`pumpRed`).
- **Checklist:**
  - [x] Concrete stepped plinths with anchor bolts, bolted DN600 side manways with davit arms on all 4 vessels, and full-length top agitator bridge with H-beam stringers, grating deck & safety-yellow handrails.
  - [x] Cutaway shows 4 vertical stainless wall baffles, dual pitched-blade impellers on steady-bearing shaft, full-depth internal downcomer pipe preventing short-circuiting, and milky lime slurry surface.
  - [x] Detailed helical bevel gearbox pedestals + finned TEFC motors + mechanical seal lanterns on AG-301..304, overflow weir boxes with knife-gate valves, TT-301..304 dial gauges, and R-304 sample cooler + 1+1 P-301A/B Warman skids.

## 10. `FL-401A/B` — ANDRITZ LimeWhite-H™ Pressurized Disc Filters (`src/equipment/fl401_limewhite_filters.js`)
- **Dimensions:** 2× horizontal pressurized cylindrical disc filter vessels (Ø 3.2 m × 6.8 m @ 0.84 scale, 15 discs × 20 sectors = 140 m² each) on +7.5 m Filter Floor.
- **Nozzles:** Bottom-side DN250 lime milk feed manifold, hollow-shaft DN250 WL filtrate/gas exit to V-402A/B, bottom mud screw discharge chute to TK-404A/B, top crown HP washdown header (DN100), dome PSV-401 relief valve, pressurized air recycle inlet.
- **Materials:** Brushed 316L/Duplex stainless pressure vessel (`stainless`, `stainlessBright`, `stainlessDark`), industrial ANDRITZ blue saddles, drive gearbox & HPU (`andritzBlue`), golden-ochre filter cake (`limeCake`), brass wash nozzles (`brass`).
- **Checklist:**
  - [x] Curved structural blue saddles with gussets & anchor bolts, 16-bolt dished end-head flanges on both ends, hinged quick-opening inspection ports, dome PSV-401 safety valve & PI/ΔP gauges.
  - [x] Cutaway cleanly showcases 15 radial-ribbed discs with filter cake & sector clamp rings on open hollow center shaft, raised mid-shaft slurry vat with weir, bottom mud discharge screw conveyor, and top crown twin HP wash headers with 30 brass nozzles.
  - [x] Heavy helical-bevel main drive gearbox + finned TEFC motor + yellow coupling guard on drive end, ±6 mm axial CPR hydraulic oscillation cylinder + HPU-401 hydraulic power pack + rotary filtrate valve head on non-drive end.

## 11. `V-402A/B` — Filter Floor Auxiliaries (`src/equipment/v402_filter_auxiliaries.js`)
- **Dimensions:** Ground-floor bay under +7.5 m deck: V-402A/B cyclone filtrate/gas separators (Ø 2.0×3.6 m), TK-404A/B agitated lime mud repulpers (Ø 2.3×2.9 m), V-401 air receiver (Ø 1.8×3.8 m) + twin blowers, TK-402 wash water (Ø 2.4×3.4 m), TK-403 acid CIP (Ø 1.64×2.7 m), plus P-404A/B & P-402 pumps.
- **Nozzles:** Tangential cyclone inlets on V-402A/B, top air recycle outlets, bottom WL outlets to TK-501, top mud drop chutes into TK-404A/B, bottom slurry suction to P-404A/B, CIP pump & acid manifold on TK-403.
- **Materials:** 316L stainless vessels (`stainless`, `stainlessDark`), industrial blue blowers & motors (`andritzBlue`), safety-yellow acid CIP tank (`safetyYellow`), red/white magnetic flap level gauges (`pumpRed`, `couplingWhite`).
- **Checklist:**
  - [x] V-402A/B upgraded with ellipsoidal dished top/bottom heads, 4 structural legs with baseplates, cutaway internal tangential vortex finder & demister pad, bolted PN16 flanges, and magnetic flap level gauges LG-402A/B.
  - [x] TK-404A/B cutaway repulpers with bridge-mounted top helical agitator drives + finned motors, 4 internal baffles, paddle rotors, and flanged chutes aligning with FL-401A/B above.
  - [x] V-401 pressure receiver with dished heads, PSV & dome PI gauge + detailed twin rotary-lobe blowers (silencers, belt guards, finned motors); TK-402 & TK-403 with dished roofs, manways, sight gauges, and clean P-404A/B + P-402 skids.

## 12. `TK-501` — White Liquor Storage Tank (`src/equipment/tk501_white_liquor_tank.js`)
- **Dimensions:** Ø 12.8 m × 14.8 m (~1,900 m³) + 1.54 m conical roof + 1+1 P-501A/B Digester feed pumps (DN300) + AT-501 optical clarity analyzer cabinet.
- **Nozzles:** DN300 WL inlet from V-402A/B, DN300 dual suction nozzles to P-501A/B, DN600 davit manway, roof breather gooseneck + overflow pipe, LT-501 radar level, AT-501 sample takeoff & return loop.
- **Materials:** Corrugated aluminum cladding (`aluminumClad`), 316L stainless roof/nozzles, amber-gold white liquor (`fluidWhiteLiquor`, `pipeWhiteLiquor`), grey IP66 analyzer enclosure (`cabinetGrey`).
- **Checklist:**
  - [x] Ring-wall concrete plinth with anchor chairs, insulation wind-girder stiffening rings, full roof handrail with stanchions & kickplate, gooseneck vent cap & vertical overflow pipe to sump.
  - [x] Cutaway exposes submerged dip-pipe with wall brackets, bottom cruciform vortex breaker, side thermowell TI-501, and amber-gold white liquor level.
  - [x] Detailed AT-501 clarity analyzer pedestal with sunhood, illuminated optical cell/screen, sample cooler coil & dual stainless tubing to P-501A/B skids.

## 13. `TK-601` — Lime Mud Storage & Mix Tank (`src/equipment/tk601_lime_mud_tank.js`)
- **Dimensions:** Ø 10.8 m × 12.8 m (~1,170 m³) + 1.3 m conical roof + full-span AG-601 rake/picket agitator bridge (55 kW) + 1+1 P-601A/B Warman slurry pumps (DN150).
- **Nozzles:** DN150 mud inlet from P-404A/B, DN150 dual bottom suction nozzles to P-601A/B, DN600 davit manway, top dilution water spray ring, roof vent & LT-601 radar.
- **Materials:** Corrugated aluminum cladding (`aluminumClad`), heavy structural steel bridge (`structuralSteel`), 316L stainless rake/picket rotor & baffles (`stainless`, `stainlessBright`), creamy tan CaCO₃ lime mud (`fluidLimeMud`), Warman red pumps (`pumpRed`).
- **Checklist:**
  - [x] Full-span trussed agitator bridge (H-beam side chords, grating walkway, safety-yellow handrails) supporting AG-601 helical gearbox, finned TEFC 55 kW motor, cooling fan & torque limiter.
  - [x] Cutaway cleanly reveals 4 full-height stainless wall baffles, heavy stepped shaft, bottom raking scraper truss arms, vertical picket dewatering bars, mid-depth pitched paddles, and creamy mud surface.
  - [x] Concrete plinth with anchor chairs, roof guardrail stanchions, gooseneck vent, DN600 davit manway, and 1+1 P-601A/B Warman slurry pump skids with seal-water flush loops.

## 14. `FL-701` — ANDRITZ LimeDry-H™ Vacuum Mud Filter (`src/equipment/fl701_limedry_filter.js`)
- **Dimensions:** 8 discs × Ø 2.5 m (56 m²) in 5.0 × 2.8 × 1.4 m stainless vat (+6.8 m deck) + removable hood + SC-701 cake screw + ground-floor VP-701A/B twin liquid-ring vacuum pumps & V-701 filtrate separator.
- **Nozzles:** Bottom mud slurry inlet (DN150), hollow-shaft filtrate/vacuum valve head (DN200) -> V-701 -> VP-701A/B, HP wash header (DN80) with 8 brass nozzles, cake trough discharge into SC-701 screw -> MF-701.
- **Materials:** Brushed 316L stainless vat, hood & hollow shaft (`stainless`, `stainlessBright`), golden-tan 83.5% DS lime mud cake (`limeCake`), industrial blue drive/jack/vacuum pumps (`andritzBlue`), safety-yellow ceramic scraper bars (`safetyYellow`).
- **Checklist:**
  - [x] Detailed openable machine-vision hood with curved end-plates, lifting handles, inspection window & bolted flange lip, plus vat bottom agitation/drain ports and mounting saddles.
  - [x] Cutaway exposes 8 radial-sectored discs with thick CaCO₃ cake on oscillating hollow shaft, 16 spring-loaded ceramic doctor blade assemblies with cake discharge chutes, and HP wash header with brass nozzles.
  - [x] Detailed helical drive gearbox + finned motor, ±6 mm CPR axial oscillation jack, rotary vacuum valve head with vacuum gauge, flanged SC-701 screw trough, and VP-701A/B liquid-ring vacuum skids (seal-water separator V-701, flanged suction manifold, baseplates & finned motors).

## 15. `FD-701` — ANDRITZ LimeFlash-H™ 2-Cyclone Flash Dryer (`src/equipment/fd701_flash_dryer.js`)
- **Dimensions:** MF-701 fluffer cage mill (1.7×1.5×1.5 m), Ø 2.4 m × 13.5 m vertical refractory riser duct, CY-701A drying cyclone (Ø 3.8 m × 8.0 m), CY-701B preheating cyclone (Ø 3.4 m × 7.6 m), AL-701A/B double-flap rotary airlocks.
- **Nozzles:** Kiln exhaust hot gas duct (Ø 2.2 m) with expansion bellows into riser base, MF-701 cake feed chute from SC-701, tangential cyclone scroll inlets, top vortex-finder gas outlets, bottom AL-701A/B airlock chutes into CY-701B & KH-801, continuous gas duct to ESP-701.
- **Materials:** Insulated dark flue-gas steel (`flueDuct`), stainless thermal expansion bellows & vortex finders (`stainlessBright`), industrial blue fluffer/airlocks (`andritzBlue`), yellow counterweight arms & red weights (`safetyYellow`, `pumpRed`).
- **Checklist:**
  - [x] Detailed MF-701 cutaway cage mill with top feed hopper, side finned drive motor + belt guard, spinning pinned rotor, and clean duct transition into the flash riser.
  - [x] Realistic CY-701A & CY-701B cyclones with rectangular tangential scroll inlet boxes, circumferential stiffening rings, flanged top covers, cutaway inner vortex finders, cone wear-plates, and detailed AL-701A/B double-flap airlocks with counterweight lever arms.
  - [x] Clean mitered/swept duct elbows with flange collars, corrugated stainless thermal expansion bellows, and support steel brackets tying riser and cyclones to the tower frame.

## 16. `ESP-701` — 2-Field Dry ESP & 32 m Flue Stack (`src/equipment/esp701_esp_stack.js`)
- **Dimensions:** 9.2 × 7.2 × 7.4 m casing (elevated +2.8 m) with 2 pyramidal hoppers, TR-701A/B HV transformer-rectifiers, SC-703 dust return screw -> KH-801, FN-701 250 kW ID fan, and 32 m tapered stack ST-701 (Ø 3.0 m base → Ø 2.16 m crown) + CEMS shelter.
- **Nozzles:** West tapered inlet transition plenum with gas distribution screen, East tapered outlet plenum -> FN-701 scroll volute -> ST-701 base breeching, 2× bottom dust hopper outlets -> SC-703 screw, CEMS probe port at +17.5 m.
- **Materials:** Insulated flue-gas casing (`flueDuct`), galvanized collecting plates (`espPlate`), amber-copper HV discharge frames (`espElectrode`), brown porcelain HV insulators (`porcelainHV`), brushed stainless stack with red/white aviation bands (`pumpRed`, `couplingWhite`).
- **Checklist:**
  - [x] External vertical casing buckstay stiffener ribs, tapered West inlet & East outlet transition pyramids (no abrupt flat box cuts), insulated HV bushing penthouses with porcelain insulators, TR-701A/B cooling fins, and roof safety handrails.
  - [x] Cutaway clearly reveals perforated gas distribution screen, 2 fields × 7 collecting plates, 6 amber HV discharge electrode frames, and side rapping hammer shafts + drive motors.
  - [x] Detailed FN-701 radial scroll ID fan (inlet damper louver box, discharge transition duct, pillow-block shaft, finned 250 kW motor on concrete plinth) and ST-701 32 m stack (flanged base ring with anchor bolts, +17.5 m CEMS grating platform with handrails, heated umbilical hose to CEMS shelter with AC unit, aviation beacons).

## 17. `KL-801` — 52 m Rotary Lime Kiln & LimeCool™ (`src/equipment/kl801_rotary_kiln.js`)
- **Dimensions:** 52.0 m × Ø 4.2 m OD steel shell sloped 2.2° (hot end +4.8 m, feed end +6.8 m) on 4 concrete piers, central DR-801 girth gear + 250 kW main & diesel pony drive, 10-chamber LC-801 LimeCool™ sector coolers, IR-801 shell scanner, KH-801 feed hood.
- **Nozzles:** Hot discharge end sealing ring into FH-801, feed end sealing ring into KH-801, 10× LimeCool™ peripheral scoop/air ports, girth-gear lubrication spray hood.
- **Materials:** Heat-resistant matte dark kiln shell (`kilnShell`), polished forged steel riding tyres & trunnion rollers (`kilnTire`), 2-layer terracotta & pale refractory brick (`refractoryBrick`, `refractoryBackup`), glowing 1,080 °C lime bed (`hotLimeGlow`), concrete piers (`concreteDark`).
- **Checklist:**
  - [x] 4 stepped concrete piers with chamfered plinth caps, twin forged steel trunnion rollers seated in gusseted pillow-block housings with lube lines & gauges, hydraulic axial thrust roller on Pier #2, and tire keeper blocks/lugs on all 4 riding rings.
  - [x] Cutaway exposes 2-layer staggered refractory brick lining, discharge retaining dam ring, tumbling brick lifters, calcining white-to-glowing lime bed, and animated multi-zone 1,800 °C flame.
  - [x] Detailed DR-801 drive station (spur pinion meshing with 24-tooth girth gear, lube spray hood, parallel-shaft reducer, finned 250 kW main motor + red diesel emergency pony engine with exhaust stack), LC-801 10-tube coolers with scoop chutes, overlapping 16-leaf end air seals, and IR-801 shell scanner bar.

## 18. `FH-801` — Firing Hood, LimeFire™ Burner & Lump Crusher (`src/equipment/fh801_burner_crusher.js`)
- **Dimensions:** Refractory firing hood (3.0×4.8×4.5 m), retractable BNR-801 multi-fuel burner lance (4.2 m) on +3.2 m trolley rails, FN-802 primary air fan, Nat. Gas / NCG / Tall Oil Pitch trains, ground-level cutaway CR-801 toothed lump crusher (2.4×1.9×2.2 m).
- **Nozzles:** Circular kiln nose seal collar, primary air windbox inlet from FN-802, Nat. Gas DN200 flanged train, NCG orange flanged train, steam-traced Tall Oil Pitch train, armored sight-glass viewports, UV flame scanner tube, bottom hot lime drop chute into CR-801.
- **Materials:** Refractory-lined kiln shell steel (`kilnShell`), bright stainless burner lance & braided flex hoses (`stainlessBright`), industrial blue trolley/fan/crusher (`andritzBlue`), fuel yellow gas train (`fuelGasYellow`), pitch brown traced line (`pitchBrown`), glowing hot lime (`hotLimeGlow`).
- **Checklist:**
  - [x] Firing hood upgraded with external steel buckstay stiffener ribs, armored hinged inspection door with glowing sight port, top lifting lugs, kiln nose seal collar, and clean refractory discharge hopper funneling straight into CR-801.
  - [x] Detailed BNR-801 burner trolley with 4 flanged rail wheels riding on I-beam rails, windbox diffuser housing, braided flex hoses, multi-fuel valve trains (shutoff valves, pressure gauges, double-block-and-bleed), UV flame scanner tube, and FN-802 scroll blower + finned motor.
  - [x] Detailed cutaway CR-801 lump crusher with flanged grizzly/feed throat, heavy bearing pillow blocks, spinning toothed breaker shaft + anvil teeth, finned drive motor + belt guard, tramp-iron relief cylinders, and enclosed discharge chute to CV-801.

## 19. `BN-901/902` — Reburned & Makeup Lime Bins & Bucket Elevator (`src/equipment/bn901_lime_bins.js`)
- **Dimensions:** CV-801 armored drag conveyor, BE-901 24 m cutaway bucket elevator, BN-901 reburned CaO silo (Ø 5.6×13.6 m, 330 m³), BN-902 makeup lime silo (Ø 4.4×12.2 m, 140 m³) + BL-902 pneumatic blower, SC-901 collecting screw, vertical lift casing & CV-901 closed-loop overhead conveyor -> BN-201.
- **Nozzles:** CV-801 boot inlet -> BE-901, BE-901 head discharge chute -> BN-901 roof, BL-902 pneumatic fill pipe -> BN-902 roof, top DC-901A/B pulse-jet baghouses, bottom vibrating bin activators & rotary airlocks -> SC-901 -> CV-901 -> BN-201.
- **Materials:** Insulated aluminum cladding (`aluminumClad`), 316L stainless elevator casing & cones (`stainless`, `stainlessDark`), industrial blue drives/baghouses/conveyor (`andritzBlue`), white granular CaO (`quicklimeCaO`), glowing hot lime buckets (`hotLimeGlow`).
- **Checklist:**
  - [x] Detailed BE-901 24 m bucket elevator with flanged casing seam rings every 3 m, boot take-up tensioning screws + inspection door, cutaway revealing chain & 14 deep-scooped buckets, head pulley hood with finned drive motor + backstop + maintenance platform.
  - [x] Detailed BN-901 & BN-902 silos with X-braced steel support legs + baseplates, 60° mass-flow cones with vibrating bin activators & rotary valves, roof perimeter handrails + DC-901A/B baghouses with pulse valves & exhaust stacks, and BL-902 acoustic blower skid with truck Camlock fill station.
  - [x] Detailed CV-801 armored drag chain casing with drive/tail housings, SC-901 collecting screw with bolted cover flanges, and CV-901 enclosed overhead bridge conveyor with drive head & flanged drop spout into BN-201.
