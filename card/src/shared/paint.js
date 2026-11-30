// Hand-painted look for the Fire TV app stones (Pebble skin): one inline SVG per stone, coloured via currentColor.
// Same recipe as the approved mock: bristle strokes in many directions, grain, frayed edge, grey rim left on one side.
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const f1 = (n) => n.toFixed(1);
const BLOB = [[8, 32], [18, 10], [48, 4], [82, 12], [94, 34], [84, 54], [50, 58], [16, 52]];
const blob = (r, j) => {
  const p = BLOB.map((a) => [a[0] + (r() - 0.5) * j, a[1] + (r() - 0.5) * j * 0.75]);
  return `M${p[0]} ${p.map((a, k) => { const b = p[(k + 1) % p.length]; return `Q${a} ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; }).join(" ")}Z`;
};
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 2147483000; return h + 1; };
const FLT = (v, S) => {
  const id = (n) => `${n}${v}${S}`;
  const g = (bf, seed, k, o) => `<feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="${seed}" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${k} 0 0 0 ${o}" result="a"/>`;
  return `<filter id="${id("fr")}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${S ? 14 : 9}" xChannelSelector="R" yChannelSelector="G"/></filter>`
    + `<filter id="${id("pg")}" x="-5%" y="-5%" width="110%" height="110%">${g(S ? ".3" : ".34", 11, 4, S ? -1.0 : -0.62)}<feComposite in="SourceGraphic" in2="a" operator="in"/></filter>`;
};
export function paintSvg(name, idx) {
  const r = rnd(101 + (idx % 40) * 37 + hash(name) % 97);
  const d = blob(r, 12), id = `pn${idx}`;
  const ox = (r() - 0.5) * 7, oy = (r() - 0.5) * 5, sc = 0.98 + r() * 0.05;
  const tf = `translate(${f1(50 + ox)} ${f1(31 + oy)}) scale(${sc.toFixed(2)}) translate(-50 -31)`;
  // thin white / black overlays give the bristle tone variation without knowing the colour
  const strokes = (n) => { let o = ""; for (let k = 0; k < n; k++) {
    const ang = r() * Math.PI, len = 14 + r() * 20, x = 10 + r() * 70, y = 6 + r() * 46, w = 1.4 + r() * 1.6, tone = r() < 0.5 ? "#fff" : "#000";
    o += `<path d="M${f1(x)} ${f1(y)} l${f1(Math.cos(ang) * len)} ${f1(Math.sin(ang) * len * 0.8)}" stroke="${tone}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none" opacity="${(0.06 + r() * 0.1).toFixed(2)}"/>`; }
    return o; };
  const fill = `<path d="${d}" fill="currentColor" transform="${tf}" />`;
  const layer = (S) => `<g class="${S ? "ps" : "pl"}"><g filter="url(#pg${id}${S ? 1 : 0})"><g filter="url(#fr${id}${S ? 1 : 0})"><g clip-path="url(#ci${id})">${fill}</g></g></g><g clip-path="url(#ci${id})">${strokes(S ? 16 : 20)}</g></g>`;
  return `<svg class="pnt" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="ci${id}"><path d="${d}" transform="${tf}"/></clipPath>${FLT(id, 0)}${FLT(id, 1)}</defs>${layer(0)}${layer(1)}</svg>`;
}
