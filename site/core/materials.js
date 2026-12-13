import * as THREE from 'three';

function makeConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#aeb4ba';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle aggregate speckles + weathered blotches
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const v = 152 + Math.floor((Math.random() - 0.5) * 42);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Expansion joint grid lines
  ctx.strokeStyle = 'rgba(65,72,80,0.45)';
  ctx.lineWidth = 2;
  for (let p = 0; p < 512; p += 128) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 6);
  return t;
}

function makeCladdingTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Corrugated aluminum thermal insulation jacketing with horizontal seam bands
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 32) * 18;
    const v = Math.round(202 + wave);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
    ctx.fillRect(x, 0, 1, 256);
  }
  ctx.fillStyle = 'rgba(90,98,108,0.45)';
  for (let y = 0; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 3);
  return t;
}

function makeBrushedTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cfd5db';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * 256;
    const v = 190 + Math.floor((Math.random() - 0.5) * 40);
    ctx.strokeStyle = `rgba(${v},${v + 2},${v + 5},0.25)`;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

function makeGratingTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(40,46,54,0.28)';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#9aa4ae';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 128; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 6);
  return t;
}

function makeCakeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e0c07c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const d = Math.floor((Math.random() - 0.5) * 30);
    ctx.fillStyle = `rgb(${222 + d},${190 + d},${122 + d})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function makePaintedMetalTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e8ecf0';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle industrial powder-coat grain + panel-edge ambient occlusion
  for (let i = 0; i < 2400; i++) {
    const v = 224 + Math.floor((Math.random() - 0.5) * 20);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const gTop = ctx.createLinearGradient(0, 0, 0, 24);
  gTop.addColorStop(0, 'rgba(30,38,48,0.22)');
  gTop.addColorStop(1, 'rgba(30,38,48,0)');
  ctx.fillStyle = gTop;
  ctx.fillRect(0, 0, 256, 24);
  const gBot = ctx.createLinearGradient(0, 232, 0, 256);
  gBot.addColorStop(0, 'rgba(30,38,48,0)');
  gBot.addColorStop(1, 'rgba(30,38,48,0.22)');
  ctx.fillStyle = gBot;
  ctx.fillRect(0, 232, 256, 24);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function makeRubberTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d3239';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    ctx.fillStyle = 'rgba(12,15,20,0.45)';
    ctx.fillRect(0, y, 128, 2);
    ctx.fillStyle = 'rgba(95,105,118,0.20)';
    ctx.fillRect(0, y + 2, 128, 1);
  }
  for (let i = 0; i < 900; i++) {
    const v = 38 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}

export function makeNameplateTexture(tag, model = 'ANDRITZ White Liquor Plant', spec = '316L / Duplex 2205 · PN16') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 220;
  const ctx = c.getContext('2d');
  // Brushed stainless steel plate background with subtle border AO
  const grad = ctx.createLinearGradient(0, 0, 512, 220);
  grad.addColorStop(0, '#d7dde3');
  grad.addColorStop(0.5, '#edf1f5');
  grad.addColorStop(1, '#c5cdd6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 220);
  // Outer recessed bezel
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 208);
  // Official ANDRITZ blue top header band
  ctx.fillStyle = '#0075be';
  ctx.fillRect(14, 14, 484, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('ANDRITZ', 30, 41);
  ctx.font = 'bold 18px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText('PULP & PAPER · WLP', 482, 41);
  // Bold Equipment Tag
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 58px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(tag, 256, 114, 468);
  // Divider rule
  ctx.fillStyle = '#64748b';
  ctx.fillRect(28, 150, 456, 2);
  // Model + Spec line
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 20px Arial, Helvetica, sans-serif';
  ctx.fillText(model, 256, 173, 468);
  ctx.fillStyle = '#475569';
  ctx.font = '16px monospace';
  ctx.fillText(spec, 256, 198, 468);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeSignTexture(title, sub, bg = '#0075be', fg = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 148;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 148);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 132);
  ctx.fillStyle = fg;
  ctx.font = 'bold 52px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, sub ? 56 : 74, 472);
  if (sub) {
    ctx.font = 'bold 25px Arial, Helvetica, sans-serif';
    ctx.globalAlpha = 0.88;
    ctx.fillText(sub, 256, 108, 472);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createFactoryMaterials() {
  const concreteTex = makeConcreteTexture();
  const claddingTex = makeCladdingTexture();
  const brushedTex = makeBrushedTexture();
  const gratingTex = makeGratingTexture();
  const cakeTex = makeCakeTexture();
  const paintedTex = makePaintedMetalTexture();
  const rubberTex = makeRubberTexture();

  const concrete = new THREE.MeshStandardMaterial({
    color: 0xb4bac0,
    map: concreteTex,
    bumpMap: concreteTex,
    bumpScale: 0.025,
    roughness: 0.90,
    metalness: 0.04,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    color: 0x7c848c,
    map: concreteTex,
    bumpMap: concreteTex,
    bumpScale: 0.022,
    roughness: 0.92,
    metalness: 0.05,
  });

  const asphalt = new THREE.MeshStandardMaterial({
    color: 0x525860,
    bumpMap: concreteTex,
    bumpScale: 0.018,
    roughness: 0.94,
    metalness: 0.03,
  });

  const structuralSteel = new THREE.MeshStandardMaterial({
    color: 0x3b4958,
    map: paintedTex,
    bumpMap: paintedTex,
    bumpScale: 0.01,
    metalness: 0.62,
    roughness: 0.44,
  });

  const steelLight = new THREE.MeshStandardMaterial({
    color: 0x627284,
    map: paintedTex,
    bumpMap: paintedTex,
    bumpScale: 0.01,
    metalness: 0.65,
    roughness: 0.40,
  });

  const grating = new THREE.MeshStandardMaterial({
    map: gratingTex,
    bumpMap: gratingTex,
    bumpScale: 0.03,
    color: 0x9aa6b2,
    metalness: 0.72,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  const safetyYellow = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    map: paintedTex,
    metalness: 0.25,
    roughness: 0.36,
  });

  const safetyGreen = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    emissive: 0x064e22,
    emissiveIntensity: 0.15,
    metalness: 0.2,
    roughness: 0.38,
  });

  const safetyGreenBeacon = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  const aluminumClad = new THREE.MeshStandardMaterial({
    color: 0xdce2e8,
    map: claddingTex,
    bumpMap: claddingTex,
    bumpScale: 0.022,
    metalness: 0.78,
    roughness: 0.30,
    side: THREE.DoubleSide,
  });

  const stainless = new THREE.MeshStandardMaterial({
    color: 0xd4dae0,
    map: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.012,
    metalness: 0.85,
    roughness: 0.27,
    side: THREE.DoubleSide,
  });

  const stainlessDark = new THREE.MeshStandardMaterial({
    color: 0x939da8,
    map: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.014,
    metalness: 0.86,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });

  const stainlessBright = new THREE.MeshStandardMaterial({
    color: 0xe8edf2,
    map: brushedTex,
    metalness: 0.90,
    roughness: 0.19,
  });

  const saddleBlue = new THREE.MeshStandardMaterial({
    color: 0x264462,
    map: paintedTex,
    bumpMap: paintedTex,
    bumpScale: 0.012,
    metalness: 0.45,
    roughness: 0.42,
  });

  // Signature ANDRITZ Industrial Blue (#0075be) with powder-coat PBR grain & AO
  const andritzBlue = new THREE.MeshStandardMaterial({
    color: 0x0075be,
    map: paintedTex,
    bumpMap: paintedTex,
    bumpScale: 0.012,
    metalness: 0.38,
    roughness: 0.34,
  });

  const andritzBlueDark = new THREE.MeshStandardMaterial({
    color: 0x00548c,
    map: paintedTex,
    bumpMap: paintedTex,
    bumpScale: 0.012,
    metalness: 0.44,
    roughness: 0.40,
  });

  const feedSkyBlue = new THREE.MeshStandardMaterial({
    color: 0x5c9be0,
    map: paintedTex,
    metalness: 0.34,
    roughness: 0.36,
  });

  const pumpRed = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    map: paintedTex,
    metalness: 0.38,
    roughness: 0.38,
  });

  const cabinetGrey = new THREE.MeshStandardMaterial({
    color: 0xcbd2da,
    map: paintedTex,
    metalness: 0.32,
    roughness: 0.44,
  });

  const darkRubber = new THREE.MeshStandardMaterial({
    color: 0x2a3038,
    map: rubberTex,
    bumpMap: rubberTex,
    bumpScale: 0.02,
    metalness: 0.10,
    roughness: 0.84,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xc9a246,
    metalness: 0.86,
    roughness: 0.28,
  });

  const couplingWhite = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.15,
    roughness: 0.35,
  });

  const lampEmissive = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffebc2,
    emissiveIntensity: 0.25, // boosted in Night Shift!
    roughness: 0.2,
  });

  // --- Process Media & Piping Colors (ISO / Kraft Mill Standard) ---
  const pipeGreenLiquor = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    metalness: 0.40,
    roughness: 0.38,
  });

  const pipeLimeMilk = new THREE.MeshStandardMaterial({
    color: 0xd6d3c4,
    metalness: 0.35,
    roughness: 0.42,
  });

  const pipeWhiteLiquor = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    metalness: 0.46,
    roughness: 0.34,
  });

  const pipeLimeMud = new THREE.MeshStandardMaterial({
    color: 0xb68c4a,
    metalness: 0.30,
    roughness: 0.48,
  });

  const pipeSteam = new THREE.MeshStandardMaterial({
    color: 0xc8cfd6,
    metalness: 0.78,
    roughness: 0.28,
  });

  const pipeAir = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    metalness: 0.38,
    roughness: 0.38,
  });

  const pipeWashWater = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    metalness: 0.36,
    roughness: 0.36,
  });

  // --- Animated Process Fluids & Solids ---
  const fluidGreenLiquor = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    emissive: 0x084a22,
    emissiveIntensity: 0.22,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
  });

  const fluidLimeMilk = new THREE.MeshStandardMaterial({
    color: 0xe3eef2,
    roughness: 0.24,
    metalness: 0.04,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });

  const fluidWhiteLiquor = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: 0x8a5808,
    emissiveIntensity: 0.24,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });

  const limeCake = new THREE.MeshStandardMaterial({
    color: 0xe2c17e,
    map: cakeTex,
    roughness: 0.88,
    metalness: 0.04,
    transparent: true,
    opacity: 0.96,
  });

  const fluidLimeMud = new THREE.MeshStandardMaterial({
    color: 0xdcc796,
    map: cakeTex,
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const quicklimeCaO = new THREE.MeshStandardMaterial({
    color: 0xf1efe8,
    roughness: 0.92,
    metalness: 0.02,
  });

  const gritStone = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.92,
    metalness: 0.08,
  });

  const sprayCyan = new THREE.MeshBasicMaterial({
    color: 0x5cc7f2,
    transparent: true,
    opacity: 0.50,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const hpSprayCyan = new THREE.MeshBasicMaterial({
    color: 0x22b8ff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const steamPlume = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const andritzSign = new THREE.MeshStandardMaterial({
    map: makeSignTexture('ANDRITZ', 'LimeWhite-H™'),
    roughness: 0.35,
    metalness: 0.2,
  });

  // Area 050 — Raw Green Liquor, Dregs & Crossflow X-Filter Materials
  const pipeRawGreenLiquor = new THREE.MeshStandardMaterial({
    color: 0x0f5132,
    metalness: 0.42,
    roughness: 0.40,
  });

  const pipeDregs = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.45,
    roughness: 0.46,
  });

  const fluidRawGreenLiquor = new THREE.MeshStandardMaterial({
    color: 0x114b34,
    emissive: 0x052618,
    emissiveIntensity: 0.18,
    roughness: 0.22,
    metalness: 0.08,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  const fluidDregs = new THREE.MeshStandardMaterial({
    color: 0x1f2933,
    roughness: 0.45,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  const dregsCake = new THREE.MeshStandardMaterial({
    color: 0x2a343d,
    roughness: 0.92,
    metalness: 0.05,
  });

  const filterSock = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.72,
    metalness: 0.15,
  });

  const polymerPurple = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    metalness: 0.28,
    roughness: 0.38,
  });

  // Areas 700-900 — Rotary Lime Kiln, Refractory, Live Burner Flame & Flash Dryer Materials
  const kilnShell = new THREE.MeshStandardMaterial({
    color: 0x5c6670,
    map: brushedTex,
    metalness: 0.72,
    roughness: 0.46,
    side: THREE.DoubleSide,
  });

  const kilnTire = new THREE.MeshStandardMaterial({
    color: 0xd4dbe2,
    metalness: 0.92,
    roughness: 0.22,
  });

  const refractoryBrick = new THREE.MeshStandardMaterial({
    color: 0xb4532a,
    emissive: 0x4a1604,
    emissiveIntensity: 0.35,
    roughness: 0.88,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const hotLimeGlow = new THREE.MeshStandardMaterial({
    color: 0xffd7a8,
    emissive: 0xff6b1a,
    emissiveIntensity: 0.72,
    roughness: 0.75,
  });

  const flameCore = new THREE.MeshBasicMaterial({
    color: 0xfff7cc,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });

  const flameOuter = new THREE.MeshBasicMaterial({
    color: 0xff6a00,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });

  const fuelGasYellow = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.32,
    roughness: 0.36,
  });

  const flueDuct = new THREE.MeshStandardMaterial({
    color: 0x8b95a1,
    map: claddingTex,
    metalness: 0.68,
    roughness: 0.38,
    side: THREE.DoubleSide,
  });

  // Rev 4 Equipment Internals Materials
  const refractoryBackup = new THREE.MeshStandardMaterial({
    color: 0xd9b98b,
    roughness: 0.90,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const fluidWeakWash = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.14,
    roughness: 0.18,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  const pitchBrown = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    metalness: 0.35,
    roughness: 0.42,
  });

  const espPlate = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.78,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });

  const espElectrode = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x92400e,
    emissiveIntensity: 0.28,
    metalness: 0.75,
    roughness: 0.25,
  });

  const packingBed = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: gratingTex,
    roughness: 0.78,
    metalness: 0.25,
    side: THREE.DoubleSide,
  });

  const tubeDuplex = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.18,
  });

  // === Rev 6 1-5 cm Micro-PBR Procedural Textures & Precision Materials ===
  function makeBrickTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3d1c10'; // dark refractory mortar joints
    ctx.fillRect(0, 0, 256, 256);
    const rows = 12, cols = 6;
    const rh = 256 / rows, cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const shade = Math.floor((Math.random() - 0.5) * 28);
        ctx.fillStyle = `rgb(${176 + shade},${82 + Math.floor(shade * 0.5)},${42 + Math.floor(shade * 0.3)})`;
        ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(16, 4);
    return t;
  }

  function makeCheckerPlateTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5c6670';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 3;
    for (let y = 8; y < 128; y += 16) {
      for (let x = 8; x < 128; x += 16) {
        const diag = ((x + y) / 16) % 2 === 0;
        ctx.beginPath();
        if (diag) { ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); }
        else { ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); }
        ctx.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    return t;
  }

  function makeHazardStripeTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#18181b';
    for (let i = -128; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0); ctx.lineTo(i + 16, 0);
      ctx.lineTo(i - 48, 128); ctx.lineTo(i - 64, 128);
      ctx.closePath();
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  const brickTex = makeBrickTexture();
  refractoryBrick.map = brickTex;
  refractoryBrick.bumpMap = brickTex;
  refractoryBrick.bumpScale = 0.025;

  const checkerTex = makeCheckerPlateTexture();
  const checkerPlate = new THREE.MeshStandardMaterial({
    color: 0x76828e,
    map: checkerTex,
    bumpMap: checkerTex,
    bumpScale: 0.018,
    metalness: 0.72,
    roughness: 0.42,
  });

  const hazardStripe = new THREE.MeshStandardMaterial({
    map: makeHazardStripeTexture(),
    roughness: 0.42,
    metalness: 0.22,
  });

  const copperTrace = new THREE.MeshStandardMaterial({
    color: 0xc2703e,
    metalness: 0.88,
    roughness: 0.26,
  });

  const conduitGalv = new THREE.MeshStandardMaterial({
    color: 0xaab4be,
    metalness: 0.78,
    roughness: 0.34,
  });

  const porcelainHV = new THREE.MeshStandardMaterial({
    color: 0x6b3a24,
    metalness: 0.12,
    roughness: 0.16,
  });

  const niHardLiner = new THREE.MeshStandardMaterial({
    color: 0x39414a,
    metalness: 0.82,
    roughness: 0.48,
  });

  const gaugeFace = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x334155,
    emissiveIntensity: 0.12,
    roughness: 0.18,
    metalness: 0.10,
  });

  const estopRed = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.15,
  });

  return {
    concrete, concreteDark, asphalt, structuralSteel, steelLight, grating,
    safetyYellow, safetyGreen, safetyGreenBeacon, aluminumClad,
    stainless, stainlessDark, stainlessBright, saddleBlue,
    andritzBlue, andritzBlueDark, feedSkyBlue, pumpRed, cabinetGrey,
    darkRubber, brass, couplingWhite, lampEmissive,
    pipeGreenLiquor, pipeLimeMilk, pipeWhiteLiquor, pipeLimeMud,
    pipeSteam, pipeAir, pipeWashWater,
    pipeRawGreenLiquor, pipeDregs,
    fluidGreenLiquor, fluidLimeMilk, fluidWhiteLiquor, limeCake, fluidLimeMud,
    fluidRawGreenLiquor, fluidDregs, dregsCake, filterSock, polymerPurple,
    kilnShell, kilnTire, refractoryBrick, hotLimeGlow, flameCore, flameOuter, fuelGasYellow, flueDuct,
    refractoryBackup, fluidWeakWash, pitchBrown, espPlate, espElectrode, packingBed, tubeDuplex,
    checkerPlate, hazardStripe, copperTrace, conduitGalv, porcelainHV, niHardLiner, gaugeFace, estopRed,
    quicklimeCaO, gritStone, sprayCyan, hpSprayCyan, steamPlume, andritzSign,
  };
}
