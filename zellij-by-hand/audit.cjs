/**
 * Check the three model cells against the 800 x 522 Tashfinia plate.
 * Needs Node.js and sharp (reference version 0.35.6).
 * Usage from source root:
 * node audit.cjs dist/assets/tashfinia.webp dist/constructions
 *
 * Model coordinates and cell pitches are fixed before assessing alignment.
 * All offsets move the model, leaving the image and its mask in place.
 * No fitting, dynamic range adjustment, thresholding or smoothing.
 */
const sharp = require('sharp');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const source = process.argv[2] || 'dist/assets/tashfinia.webp';
const srcDir = process.argv[3] || 'dist/constructions';
const samples = [
  { name: 'rosettes', region: [31, 32, 268, 185], grout: 1.23 },
  { name: 'star', region: [344, 124, 114, 150], grout: 0.72 },
  { name: 'alternating', region: [495, 153, 214, 119], grout: 0.72 }
];
const luma = (buf, k) => .299*buf[k] + .587*buf[k+1] + .114*buf[k+2];
const pad = 12;
const scale = 8;
const omit = (name, x, y) => name === 'alternating' && x >= 607 && x < 667 && y < 221;

async function synth({ name, region, grout }) {
  const [left, top, W, H] = region;
  const width = W + 2 * pad, height = H + 2 * pad;
  const { cx, cy, dx, dy, art } = (await import(pathToFileURL(resolve(srcDir, name+'.mjs')))).default;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
    width="${width*scale}" height="${height*scale}" viewBox="${left-pad} ${top-pad} ${width} ${height}">
    <defs>
      <clipPath id="c"><rect x="${-dx/2}" y="${-dy/2}" width="${dx}" height="${dy}"/></clipPath>
      <g id="tile" clip-path="url(#c)" fill="none" stroke="#f6edd7" stroke-width="${grout}"
        stroke-linejoin="round" stroke-linecap="round">${art}</g>
    </defs>`;
  for (let j = -3; j <= 3; j++)
    for (let k = -3; k <= 3; k++)
      svg += `<use x="${cx+j*dx}" y="${cy+k*dy}" xlink:href="#tile"/>`;
  const buf = await sharp(Buffer.from(svg + '</svg>')).flatten({background:'#f6edd7'}).removeAlpha().raw().toBuffer();
  const lum = new Float64Array(width * height);
  for (let y = 0; y < height*scale; y++) {
    for (let x = 0; x < width*scale; x++) {
      const index = Math.floor(y/scale)*width + Math.floor(x/scale);
      lum[index] += luma(buf, 3*(y*width*scale+x)) / (scale*scale);
    }
  }
  return lum;
}

async function audit(spec, image) {
  const [left, top, W, H] = spec.region;
  const lum = await synth(spec);
  function corr(sx, sy) {
    let xy=0, sumX=0, sumY=0, xx=0, yy=0, n=0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (omit(spec.name, x+left, y+top)) continue;
        const a = luma(image, 3*((top+y)*800+left+x));
        const b = lum[(pad+y-sy)*(W+pad*2) + pad+x-sx];
        n++;
        xy += a*b;
        sumX += a;
        sumY += b;
        xx += a*a;
        yy += b*b;
      }
    }
    const r = (n*xy - sumX*sumY) / Math.sqrt((n*xx-sumX*sumX)*(n*yy-sumY*sumY));
    return { r: Number(r.toFixed(5)), n, sx, sy };
  }
  const shifts = [];
  for (let x = -8; x <= 8; x++)
    for (let y = -8; y <= 8; y++)
      shifts.push(corr(x,y));
  shifts.sort((a,b)=>b.r-a.r);
  console.log(spec.name, { atZero: corr(0,0), best: shifts[0], secondBest: shifts[1], median: shifts[144], fiveRight: corr(5,0) });
}

(async () => {
  const { data, info } = await sharp(source, { ignoreIcc:true }).removeAlpha().raw().toBuffer({resolveWithObject:true});
  if (info.width !== 800 || info.height !== 522 || info.channels !== 3)
    throw Error('This test requires the 800 × 522 plate, decoded as RGB.');
  for (const spec of samples) await audit(spec, data);
})();
