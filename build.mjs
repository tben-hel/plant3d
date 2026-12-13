import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const baseDir = path.dirname(new URL(import.meta.url).pathname);
const localNm = path.join(baseDir, 'node_modules');
const fallbackNm = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/51069671-d33f-4190-a370-4371a8ce4773/scratch/bundler/node_modules';
const nmDir = fs.existsSync(path.join(localNm, 'three')) ? localNm : fallbackNm;
const artifactDir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/51069671-d33f-4190-a370-4371a8ce4773';

const require = createRequire(import.meta.url);
const { rollup } = require(path.join(nmDir, 'rollup'));
const { minify } = require(path.join(nmDir, 'terser'));

const threeResolver = {
  name: 'three-resolver',
  resolveId(source) {
    if (source === 'three') return path.join(nmDir, 'three/build/three.module.js');
    if (source.startsWith('three/examples/jsm/')) return path.join(nmDir, source);
    if (source === 'three/core' || source === './three.core.js') return path.join(nmDir, 'three/build/three.core.js');
    return null;
  },
};

const fastMode = process.argv.includes('--fast');

async function build() {
  const bundle = await rollup({
    input: path.join(baseDir, 'src/main.js'),
    plugins: [threeResolver],
    treeshake: true,
    onwarn(w, warn) {
      if (w.code === 'CIRCULAR_DEPENDENCY') return;
      warn(w);
    },
  });
  const { output } = await bundle.generate({ format: 'iife', name: 'RecaustFactoryApp', compact: true });
  let code = output[0].code;
  if (!fastMode) {
    const min = await minify(code, { compress: { passes: 1 }, mangle: true });
    code = min.code;
  }

  const tpl = fs.readFileSync(path.join(baseDir, 'template.html'), 'utf8');
  const parts = tpl.split('<!-- INLINE_FACTORY_BUNDLE -->');
  if (parts.length !== 2) throw new Error('Missing <!-- INLINE_FACTORY_BUNDLE --> in template.html');
  const outHtml = parts[0] + '<script>\n' + code + '\n</script>' + parts[1];

  const siteDir = path.join(baseDir, 'site');
  fs.mkdirSync(siteDir, { recursive: true });
  const siteIndex = path.join(siteDir, 'index.html');
  const rootPlant = path.join(baseDir, 'plant.html');
  fs.writeFileSync(siteIndex, outHtml, 'utf8');
  fs.writeFileSync(rootPlant, outHtml, 'utf8');
  if (fs.existsSync(artifactDir)) {
    fs.writeFileSync(path.join(artifactDir, 'plant.html'), outHtml, 'utf8');
  }
  console.log(`Built site/index.html & plant.html (${(outHtml.length / 1024).toFixed(1)} KB, fast=${fastMode})`);
}

build().catch(err => { console.error(err); process.exit(1); });
