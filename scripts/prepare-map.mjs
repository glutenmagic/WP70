// Takes the Figma export of "SG Map / GE2025 constituencies" (public/img/sg-map-wards.svg)
// and writes src/assets/sg-map.svg with a data-ward attribute on each division path,
// using each path's id (the Figma layer name), falling back to layer order. WP wards get class="is-wp".
import { readFileSync, writeFileSync } from 'node:fs';
const order = ['JURONG EAST-BUKIT BATOK','WEST COAST-JURONG WEST','KEBUN BARU','YIO CHU KANG','QUEENSTOWN','TANJONG PAGAR','RADIN MAS','POTONG PASIR','PUNGGOL','JALAN KAYU','ALJUNIED','ANG MO KIO','BUKIT GOMBAK','CHUA CHU KANG','HOLLAND-BUKIT TIMAH','JURONG CENTRAL','JALAN BESAR','PIONEER','MARYMOUNT','BISHAN-TOA PAYOH','HOUGANG','BUKIT PANJANG','SENGKANG','MARSILING-YEW TEE','NEE SOON','SEMBAWANG WEST','TAMPINES CHANGKAT','MOUNTBATTEN','SEMBAWANG','EAST COAST','MARINE PARADE-BRADDELL HEIGHTS','TAMPINES','PASIR RIS-CHANGI'];
const wp = new Set(['ALJUNIED', 'SENGKANG', 'HOUGANG']);
let svg = readFileSync('public/img/sg-map-wards.svg', 'utf8');
let i = 0;
svg = svg.replace(/<path\b([^>]*?)(\/?)>/g, (m, attrs, close) => {
  const idName = /\bid="([^"]+)"/.exec(attrs)?.[1];
  const name = idName && order.includes(idName) ? idName : order[i];
  i++;
  if (!name) return m;
  attrs = attrs.replace(/\s(fill|stroke|stroke-width)="[^"]*"/g, '');
  const cls = wp.has(name) ? ' class="is-wp"' : '';
  return `<path${attrs} data-ward="${name}"${cls}><title>${name}</title></path>`.replace('/></path>', '></path>');
});
if (i !== order.length) console.warn(`Expected ${order.length} paths, found ${i}. Check the mapping.`);
writeFileSync('src/assets/sg-map.svg', svg);
console.log(`Wrote src/assets/sg-map.svg with ${Math.min(i, order.length)} wards`);
