// Builds the OGV dot logo and site icons from ogv-dots.json.
// Run from the repo root: node scripts/brand/build-logo.mjs
//
// The dots are "OGV" in Plus Jakarta Sans 800 sampled onto a grid, the recipe the navbar's
// ParticleText uses live (dot radius ≈ 0.45 × grid step), so the static logo matches the header.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const INK = '#e1e3de';
const BG = '#0c0d0c';
const { word, icon } = JSON.parse(readFileSync(new URL('./ogv-dots.json', import.meta.url)));

const circles = (pts, r, dx = 0, dy = 0) =>
  pts.map(([x, y]) => `<circle cx="${+(x + dx).toFixed(2)}" cy="${+(y + dy).toFixed(2)}" r="${r}"/>`).join('');

// Wordmark, cropped to the dots with a margin of one dot
function wordmark(fill) {
  const r = 5;
  const xs = word.map((p) => p[0]);
  const ys = word.map((p) => p[1]);
  const pad = r * 2;
  const x0 = Math.min(...xs) - r - pad;
  const y0 = Math.min(...ys) - r - pad;
  const w = Math.max(...xs) + r + pad - x0;
  const h = Math.max(...ys) + r + pad - y0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="OGV"><title>OGV</title><g fill="${fill}">${circles(word, r, -x0, -y0)}</g></svg>\n`;
}

// App icon: the dotted word on a dark rounded tile (the navbar pill's colours)
function tile(pts, r, { round = 12 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="${round}" fill="${BG}"/><g fill="${INK}">${circles(pts, r)}</g></svg>\n`;
}

// ICO holding PNG images (supported by every current browser)
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e);
    head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(buf.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * (size / 64) * 4 }).resize(size, size).png().toBuffer();

mkdirSync('public/brand', { recursive: true });
const light = wordmark(INK);
const dark = wordmark(BG);
writeFileSync('public/brand/ogv-logo-light.svg', light);
writeFileSync('public/brand/ogv-logo-dark.svg', dark);

const iconSvg = tile(icon.s24, 1.2);
writeFileSync('public/brand/ogv-icon.svg', iconSvg);
writeFileSync('app/icon.svg', iconSvg);
writeFileSync('app/apple-icon.png', await sharp(Buffer.from(tile(icon.s24, 1.2, { round: 0 })), { density: 72 * 3 * 4 }).resize(180, 180).png().toBuffer());
writeFileSync('app/favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await png(iconSvg, size) })))));

// PNG copies for places that don't take SVG (decks, socials, email signatures)
const wpng = (svg, width) => sharp(Buffer.from(svg), { density: 300 }).resize({ width }).png().toBuffer();
writeFileSync('public/brand/ogv-logo-light.png', await wpng(light, 1200));
writeFileSync('public/brand/ogv-logo-dark.png', await wpng(dark, 1200));
writeFileSync('public/brand/ogv-icon-512.png', await png(iconSvg, 512));

// HD: rendered straight from the vectors, so every dot is a clean circle at any size.
// Transparent wordmarks for placing on anything, plus versions on a solid backdrop with room
// around the mark (ready for banners, slides and print).
const hd = (svg, width) => sharp(Buffer.from(svg), { density: 72 * (width / 600) * 1.5 }).resize({ width }).png().toBuffer();
const onBackdrop = (svg, bg, width, height) => {
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const s = Math.min((width * 0.6) / vw, (height * 0.5) / vh);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${bg}"/><g transform="translate(${(width - vw * s) / 2} ${(height - vh * s) / 2}) scale(${s})">${inner}</g></svg>`;
};
mkdirSync('public/brand/hd', { recursive: true });
writeFileSync('public/brand/hd/ogv-logo-light-4096.png', await hd(light, 4096));
writeFileSync('public/brand/hd/ogv-logo-dark-4096.png', await hd(dark, 4096));
writeFileSync('public/brand/hd/ogv-logo-on-dark-3840x2160.png', await sharp(Buffer.from(onBackdrop(light, BG, 3840, 2160)), { density: 72 }).png().toBuffer());
writeFileSync('public/brand/hd/ogv-logo-on-light-3840x2160.png', await sharp(Buffer.from(onBackdrop(dark, INK, 3840, 2160)), { density: 72 }).png().toBuffer());
writeFileSync('public/brand/hd/ogv-icon-2048.png', await png(iconSvg, 2048));

console.log('Built public/brand/*, app/icon.svg, app/apple-icon.png, app/favicon.ico');

// Social share card (Open Graph / Twitter), 1200x630
writeFileSync('public/og.png', await sharp(Buffer.from(onBackdrop(light, BG, 1200, 630)), { density: 72 }).png().toBuffer());
console.log('Built public/og.png');
