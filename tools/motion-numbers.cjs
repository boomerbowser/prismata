/* Keyframes as numbers (N-5, proposals/2026-12-21-native-export-request.md).
 *
 * motion-recipes.json writes each keyframe in CSS: `scale(1.1098,0.9011)`, `inset(0 0 100% 0
 * round 24px)`. A native library would have to parse CSS to use them, and two parsers will
 * disagree. `framesOf()` reads each keyframe once, here, and writes it as numbers by property, in
 * the order the keyframes give. `cssOf()` writes the numbers back as CSS, so a test can hold the
 * two forms to each other.
 *
 * A length is in pt (1pt = 1 CSS px). A deformation that keeps its area, `scale(a, b)` with
 * a × b = 1, is one `stretch` of a along x, so y is 1 / stretch. Two factors animated apart do not
 * keep the area part-way through an interrupted motion (CONTRACT §6); one stretch and its
 * reciprocal keep it at every instant. A scale that changes the area stays two factors, as drawn.
 */
const AREA = 2e-4; // the record writes factors to four places: 1.1098 × 0.9011 = 1.00004

function number(text) {
  const m = /^(-?[\d.]+)(px|%|deg)?$/.exec(text.trim());
  if (!m) throw new Error(`motion-numbers: cannot read "${text}"`);
  return { value: Number(m[1]), unit: m[2] === 'px' ? 'pt' : m[2] || '' };
}
const length = (text) => { const n = number(text); return { value: n.value, unit: n.unit || 'pt' }; };
const angle = (text) => { const n = number(text); if (n.unit && n.unit !== 'deg') throw new Error(`motion-numbers: "${text}" is not an angle`); return n.value; };
const args = (s) => s.split(/[\s,]+/).filter(Boolean);

function transform(css) {
  const ops = [];
  const re = /([a-zA-Z0-9]+)\(([^)]*)\)/g;
  let m;
  while ((m = re.exec(css))) {
    const [fn, a] = [m[1], args(m[2])];
    if (fn === 'perspective') ops.push({ fn, distance: length(a[0]) });
    else if (fn === 'translateX' || fn === 'translateY' || fn === 'translateZ') ops.push({ fn: 'translate', axis: fn.slice(-1).toLowerCase(), distance: length(a[0]) });
    else if (fn === 'rotate' || fn === 'rotateZ') ops.push({ fn: 'rotate', axis: 'z', deg: angle(a[0]) });
    else if (fn === 'rotateX' || fn === 'rotateY') ops.push({ fn: 'rotate', axis: fn.slice(-1).toLowerCase(), deg: angle(a[0]) });
    else if (fn === 'skewX' || fn === 'skewY') ops.push({ fn: 'skew', axis: fn.slice(-1).toLowerCase(), deg: angle(a[0]) });
    else if (fn === 'scale') {
      const x = Number(a[0]), y = a.length > 1 ? Number(a[1]) : x;
      if (x === y) ops.push({ fn: 'scale', by: x });
      else if (Math.abs(x * y - 1) <= AREA) ops.push({ fn: 'stretch', x });
      else ops.push({ fn: 'scale', x, y });
    } else throw new Error(`motion-numbers: no reading for ${fn}() in "${css}"`);
  }
  if (css.replace(re, '').trim()) throw new Error(`motion-numbers: unread text in "${css}"`);
  return ops;
}

function clip(css) {
  let m = /^inset\(([^)]*)\)$/.exec(css.trim());
  if (m) {
    const [box, round] = m[1].split(/\s+round\s+/);
    const v = args(box).map(length);
    const [top, right = top, bottom = top, left = right] = v;
    const out = { shape: 'inset', top, right, bottom, left };
    if (round) out.round = length(round);
    return out;
  }
  m = /^circle\(([^)]*)\)$/.exec(css.trim());
  if (m) {
    const [r, at] = m[1].split(/\s+at\s+/);
    const out = { shape: 'circle', radius: length(r) };
    if (at) { const [x, y] = args(at).map(length); out.at = { x, y }; }
    return out;
  }
  m = /^ellipse\(([^)]*)\)$/.exec(css.trim());
  if (m) {
    const [r, at] = m[1].split(/\s+at\s+/);
    const [rx, ry = rx] = args(r).map(length);
    const out = { shape: 'ellipse', rx, ry };
    if (at) { const [x, y] = args(at).map(length); out.at = { x, y }; }
    return out;
  }
  throw new Error(`motion-numbers: no reading for the clip "${css}"`);
}

/* One keyframe in numbers. Properties keep the names CSS gives them, except that a custom
   property keeps its own name and is read as a length. */
function frameOf(kf) {
  const out = { offset: kf.offset };
  for (const [prop, value] of Object.entries(kf)) {
    if (prop === 'offset') continue;
    if (prop === 'easing') out.easing = value;
    else if (prop === 'opacity') out.opacity = Number(value);
    else if (prop === 'transform') out.transform = transform(String(value));
    else if (prop === 'clipPath') out.clip = clip(String(value));
    else if (prop === 'width' || prop.startsWith('--')) out[prop] = length(String(value));
    else if (prop === 'backgroundPosition') { const [x, y = '50%'] = args(String(value)); out.backgroundPosition = { x: length(x), y: length(y) }; }
    else throw new Error(`motion-numbers: no reading for the property ${prop}`);
  }
  return out;
}

const framesOf = (keyframes) => keyframes.map(frameOf);

/* Back to CSS, for the test that holds the two forms together. */
const px = (l) => `${l.value}${l.unit === 'pt' ? 'px' : l.unit}`;
function cssOf(frame) {
  const out = { offset: frame.offset };
  for (const [prop, v] of Object.entries(frame)) {
    if (prop === 'offset') continue;
    if (prop === 'easing') out.easing = v;
    else if (prop === 'opacity') out.opacity = v;
    else if (prop === 'transform') out.transform = v.map((op) => {
      if (op.fn === 'perspective') return `perspective(${px(op.distance)})`;
      if (op.fn === 'translate') return `translate${op.axis.toUpperCase()}(${px(op.distance)})`;
      if (op.fn === 'rotate') return op.axis === 'z' ? `rotate(${op.deg}deg)` : `rotate${op.axis.toUpperCase()}(${op.deg}deg)`;
      if (op.fn === 'skew') return `skew${op.axis.toUpperCase()}(${op.deg}deg)`;
      if (op.fn === 'stretch') return `scale(${op.x},${1 / op.x})`;
      if (op.by != null) return `scale(${op.by})`;
      return `scale(${op.x},${op.y})`;
    }).join(' ');
    else if (prop === 'clip') out.clipPath = v.shape === 'inset'
      ? `inset(${[v.top, v.right, v.bottom, v.left].map(px).join(' ')}${v.round ? ` round ${px(v.round)}` : ''})`
      : v.shape === 'ellipse'
        ? `ellipse(${px(v.rx)} ${px(v.ry)}${v.at ? ` at ${px(v.at.x)} ${px(v.at.y)}` : ''})`
        : `circle(${px(v.radius)}${v.at ? ` at ${px(v.at.x)} ${px(v.at.y)}` : ''})`;
    else if (prop === 'backgroundPosition') out.backgroundPosition = `${px(v.x)} ${px(v.y)}`;
    else out[prop] = px(v);
  }
  return out;
}

module.exports = { framesOf, frameOf, cssOf, AREA };
