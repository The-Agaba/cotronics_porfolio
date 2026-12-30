// Run from the repository root with sharp installed when bundled artwork changes.
const fs = require('node:fs/promises');
const { createHash } = require('node:crypto');
const sharp = require('sharp');
const root = 'backend/media/seed';
const out = 'frontend/public/optimized';

async function generate() {
  await fs.mkdir(out, {recursive:true});
  const manifest = {};
  let before = 0, after = 0;
  for (const file of (await fs.readdir(root, {recursive:true})).sort()) {
    const name = file.replaceAll('\\','/');
    if (!/\.(png|jpg|svg|webp)$/i.test(name)) continue;
    const bytes = await fs.readFile(root + '/' + name);
    const variants = [];
    const save = async (data, width, ext) => {
      const hash = createHash('sha256').update(data).digest('hex').slice(0,16);
      const asset = hash + '.' + ext;
      await fs.writeFile(out + '/' + asset, data);
      variants.push([width, '/optimized/' + asset]);
    };
    before += bytes.length;
    if (name.endsWith('.webp')) {
      await save(bytes, (await sharp(bytes).metadata()).width, 'webp');
      after += bytes.length;
    } else if (name.endsWith('.svg')) {
      await save(bytes, 0, 'svg');
      after += bytes.length;
    } else {
      const img = sharp(bytes);
      const meta = await img.metadata();
      const logo = /^(logo-|favicon)/.test(name);
      const max = Math.min(meta.width, logo ? 240 : 1600, Math.floor(2048 * meta.width / meta.height));
      const widths = logo ? [max] : [360,720,1080].filter(w=>w < max * .87).concat(max);
      for (const width of widths) {
        const data = await img.clone().resize({width}).webp({quality:logo ? 94 : 83, effort:5}).toBuffer();
        await save(data, width, 'webp');
        if (width === max) {
          after += data.length;
          if (bytes.length > 1500000 || logo) console.log(name, bytes.length, data.length, widths);
        }
      }
    }
    manifest['/api/public/media/seed/' + name] = variants;
  }
  await fs.writeFile('frontend/src/media-manifest.json', JSON.stringify(manifest,null,2)+'\n');
  console.log({before, after, files:Object.keys(manifest).length});
}
generate().catch(error => { console.error(error); process.exitCode=1; });
