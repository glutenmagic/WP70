// Printed halftone sea: a fine dot screen over the whole sea (CSS, .map-sea), plus larger dots
// in a soft band along the coast (SVG), so the dots grow toward the shore like a print screen.
// The band's pattern is kept in screen pixels and lined up with the CSS dots at every zoom.
let n = 0;
const NS = 'http://www.w3.org/2000/svg';
const DOT = 8;      // px between dots, same as .map-sea
const BAND = 48;    // px width of the coastal band
const SOFT = 10;    // px blur on the band's edge

export function halftoneSea(stage: HTMLElement, svg: SVGSVGElement) {
  const id = `sea${++n}`;
  const layer = document.createElement('div');
  layer.className = 'map-sea'; layer.setAttribute('aria-hidden', 'true');
  stage.prepend(layer);

  const g = document.createElementNS(NS, 'g');
  g.setAttribute('aria-hidden', 'true'); g.setAttribute('pointer-events', 'none');
  g.innerHTML = `<defs>
    <pattern id="${id}-dots" patternUnits="userSpaceOnUse" width="${DOT}" height="${DOT}">
      <circle cx="${DOT / 2}" cy="${DOT / 2}" r="1.8"/><circle cx="0" cy="0" r="1.8"/><circle cx="${DOT}" cy="0" r="1.8"/><circle cx="0" cy="${DOT}" r="1.8"/><circle cx="${DOT}" cy="${DOT}" r="1.8"/>
    </pattern>
    <filter id="${id}-blur" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="7000" height="7000"><feGaussianBlur stdDeviation="${SOFT}"/></filter>
    <mask id="${id}-band" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="7000" height="7000">
      <use href="#sg-land" fill="none" stroke="white" stroke-width="${BAND}" stroke-linejoin="round" vector-effect="non-scaling-stroke" filter="url(#${id}-blur)"/>
    </mask></defs>
    <rect class="map-sea__band" x="-3000" y="-3000" width="7000" height="7000" fill="url(#${id}-dots)" mask="url(#${id}-band)"/>`;
  const coast = svg.querySelector('.map-coast');
  (coast?.parentNode ?? svg).insertBefore(g, coast);
  const pattern = g.querySelector('pattern')!, blur = g.querySelector('feGaussianBlur')!;

  // Map units per screen pixel changes with zoom: rescale the pattern and blur to match.
  const sync = () => {
    const vb = svg.viewBox.baseVal; const w = stage.clientWidth; if (!vb || !w || !vb.width) return;
    const k = vb.width / w;
    pattern.setAttribute('patternTransform', `translate(${vb.x} ${vb.y}) scale(${k})`);
    blur.setAttribute('stdDeviation', String(SOFT * k));
  };
  new MutationObserver(sync).observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
  new ResizeObserver(sync).observe(stage);
  sync();
}
