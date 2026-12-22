/* Icon geometry for platforms that do not read SVG.
 *
 * Every icon in the set is reduced to two path strings on the 24-unit grid: the parts
 * that are stroked and the parts that are filled (the dots, fill="currentColor"
 * stroke="none"; a part that does both, such as contrast's half disc, is in both).
 * Each string uses only absolute M, L, C and Z, with numbers separated by single
 * spaces, so a platform needs no SVG parser: Compose's PathParser, kurbo's
 * BezPath::from_svg and a twenty-line Swift reader all take it as it is.
 *
 * What is reduced: path (every command, relative or absolute, H, V, Q, T, S and A
 * included), circle, ellipse, rect (with rx and ry), line, polyline and polygon, and
 * <g transform="rotate(a cx cy)">. Arcs and quadratics become cubics; a quadratic does
 * so exactly, and an arc to within about 3e-4 of the radius per quarter turn. Lucide's
 * files are drawn in the view box 1 1 22 22 (IC-1.5), so their geometry is scaled
 * 24/22 about the grid's origin after moving it by -1, -1. The stroke never scales:
 * a platform strokes 2pt at every size, as the SVG's non-scaling stroke does.
 */

const NUM = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
const KAPPA = 0.5522847498307936; // 4/3·(√2−1): a quarter circle as one cubic

/* ---------- path data ---------- */

function tokens(d) {
  const out = [];
  let i = 0;
  while (i < d.length) {
    const c = d[i];
    if (/[\s,]/.test(c)) { i += 1; continue; }
    if (/[MmLlHhVvCcSsQqTtAaZz]/.test(c)) { out.push(c); i += 1; continue; }
    NUM.lastIndex = i;
    const m = NUM.exec(d);
    if (!m) throw new Error(`Cannot read path data at ${i}: ${d.slice(i, i + 20)}`);
    out.push(m[0]);
    i = NUM.lastIndex;
  }
  return out;
}

/* Arc flags may be written without separators ("a1 1 0 011 1"), so they are read one
   character at a time from the token stream. */
function reader(list) {
  let k = 0;
  let pending = '';
  return {
    done: () => !pending && k >= list.length,
    isCommand: () => !pending && k < list.length && /^[A-Za-z]$/.test(list[k]),
    command: () => list[k++],
    num() {
      if (pending) { const v = Number(pending); pending = ''; return v; }
      const t = list[k++];
      if (t === undefined || /^[A-Za-z]$/.test(t)) throw new Error('Path data ended early');
      return Number(t);
    },
    flag() {
      if (!pending) {
        const t = list[k++];
        if (t === undefined || !/^[01]/.test(t)) throw new Error(`Bad arc flag: ${t}`);
        pending = t;
      }
      const f = pending[0];
      pending = pending.slice(1);
      return f === '1';
    },
  };
}

/* Arc from (x1, y1) to (x2, y2) as cubics (SVG 1.1 F.6.5 and F.6.6). */
function arcToCubics(x1, y1, rx, ry, phi, large, sweep, x2, y2) {
  if (x1 === x2 && y1 === y2) return [];
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
  const cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const xp = cos * dx + sin * dy, yp = -sin * dx + cos * dy;
  const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const den = rx * rx * yp * yp + ry * ry * xp * xp;
  let coef = Math.sqrt(Math.max(0, num / den));
  if (large === sweep) coef = -coef;
  const cxp = coef * (rx * yp) / ry, cyp = coef * -(ry * xp) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angle = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = angle(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = angle((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9));
  const step = dt / n;
  const k = (4 / 3) * Math.tan(step / 4);
  const point = (t) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const deriv = (t) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const a = t1 + i * step, b = a + step;
    const [ax, ay] = point(a), [bx, by] = point(b);
    const [dax, day] = deriv(a), [dbx, dby] = deriv(b);
    out.push([ax + k * dax, ay + k * day, bx - k * dbx, by - k * dby, i === n - 1 ? x2 : bx, i === n - 1 ? y2 : by]);
  }
  return out;
}

/* Path data to segments: ['M', x, y], ['L', x, y], ['C', x1, y1, x2, y2, x, y], ['Z']. */
function parsePath(d) {
  const r = reader(tokens(d));
  const segs = [];
  let x = 0, y = 0, sx = 0, sy = 0;
  let lastC = null, lastQ = null; // reflected control points for S and T
  let cmd = null;
  while (!r.done()) {
    if (r.isCommand()) cmd = r.command();
    else if (!cmd) throw new Error('Path data must start with a command');
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    let nextC = null, nextQ = null;
    switch (C) {
      case 'M': {
        x = ox + r.num(); y = oy + r.num(); sx = x; sy = y;
        segs.push(['M', x, y]);
        cmd = rel ? 'l' : 'L'; // further pairs are implicit linetos
        break;
      }
      case 'L': x = ox + r.num(); y = oy + r.num(); segs.push(['L', x, y]); break;
      case 'H': x = ox + r.num(); segs.push(['L', x, y]); break;
      case 'V': y = oy + r.num(); segs.push(['L', x, y]); break;
      case 'C': {
        const x1 = ox + r.num(), y1 = oy + r.num(), x2 = ox + r.num(), y2 = oy + r.num();
        x = ox + r.num(); y = oy + r.num();
        segs.push(['C', x1, y1, x2, y2, x, y]); nextC = [x2, y2];
        break;
      }
      case 'S': {
        const [x1, y1] = lastC ? [2 * x - lastC[0], 2 * y - lastC[1]] : [x, y];
        const x2 = ox + r.num(), y2 = oy + r.num();
        x = ox + r.num(); y = oy + r.num();
        segs.push(['C', x1, y1, x2, y2, x, y]); nextC = [x2, y2];
        break;
      }
      case 'Q': case 'T': {
        const [qx, qy] = C === 'Q' ? [ox + r.num(), oy + r.num()] : (lastQ ? [2 * x - lastQ[0], 2 * y - lastQ[1]] : [x, y]);
        const ex = ox + r.num(), ey = oy + r.num();
        segs.push(['C', x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey]);
        x = ex; y = ey; nextQ = [qx, qy];
        break;
      }
      case 'A': {
        const rx = r.num(), ry = r.num(), rot = r.num(), large = r.flag(), sweep = r.flag();
        const ex = ox + r.num(), ey = oy + r.num();
        for (const c of arcToCubics(x, y, rx, ry, (rot * Math.PI) / 180, large, sweep, ex, ey)) segs.push(['C', ...c]);
        x = ex; y = ey;
        break;
      }
      case 'Z': segs.push(['Z']); x = sx; y = sy; break;
      default: throw new Error(`Unknown path command ${cmd}`);
    }
    lastC = nextC; lastQ = nextQ;
  }
  return segs;
}

/* ---------- shapes ---------- */

const num = (attrs, name, fallback = 0) => {
  const m = new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(attrs);
  return m ? Number(m[1]) : fallback;
};
const has = (attrs, name) => new RegExp(`(?:^|\\s)${name}="`).test(attrs);

function ellipse(cx, cy, rx, ry) {
  const kx = rx * KAPPA, ky = ry * KAPPA;
  return [
    ['M', cx + rx, cy],
    ['C', cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
    ['C', cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
    ['C', cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
    ['C', cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy],
    ['Z'],
  ];
}

function rect(x, y, w, h, rx, ry) {
  rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
  if (!rx || !ry) return [['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']];
  const kx = rx * KAPPA, ky = ry * KAPPA;
  return [
    ['M', x + rx, y],
    ['L', x + w - rx, y],
    ['C', x + w - rx + kx, y, x + w, y + ry - ky, x + w, y + ry],
    ['L', x + w, y + h - ry],
    ['C', x + w, y + h - ry + ky, x + w - rx + kx, y + h, x + w - rx, y + h],
    ['L', x + rx, y + h],
    ['C', x + rx - kx, y + h, x, y + h - ry + ky, x, y + h - ry],
    ['L', x, y + ry],
    ['C', x, y + ry - ky, x + rx - kx, y, x + rx, y],
    ['Z'],
  ];
}

function points(list, close) {
  const n = (list.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) || []).map(Number);
  const segs = [];
  for (let i = 0; i + 1 < n.length; i += 2) segs.push([i ? 'L' : 'M', n[i], n[i + 1]]);
  if (close) segs.push(['Z']);
  return segs;
}

function shape(tag, attrs) {
  switch (tag) {
    case 'path': return parsePath(/(?:^|\s)d="([^"]*)"/.exec(attrs)[1]);
    case 'circle': { const r = num(attrs, 'r'); return ellipse(num(attrs, 'cx'), num(attrs, 'cy'), r, r); }
    case 'ellipse': return ellipse(num(attrs, 'cx'), num(attrs, 'cy'), num(attrs, 'rx'), num(attrs, 'ry'));
    case 'rect': {
      /* SVG: a missing rx or ry takes the other's value. */
      const rx = has(attrs, 'rx') ? num(attrs, 'rx') : num(attrs, 'ry');
      const ry = has(attrs, 'ry') ? num(attrs, 'ry') : rx;
      return rect(num(attrs, 'x'), num(attrs, 'y'), num(attrs, 'width'), num(attrs, 'height'), rx, ry);
    }
    case 'line': return [['M', num(attrs, 'x1'), num(attrs, 'y1')], ['L', num(attrs, 'x2'), num(attrs, 'y2')]];
    case 'polyline': return points(/points="([^"]*)"/.exec(attrs)[1], false);
    case 'polygon': return points(/points="([^"]*)"/.exec(attrs)[1], true);
    default: throw new Error(`Unknown element <${tag}>`);
  }
}

/* ---------- transforms ---------- */

const IDENTITY = [1, 0, 0, 1, 0, 0];
const multiply = (a, b) => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
];

function parseTransform(text) {
  let m = IDENTITY;
  for (const [, fn, args] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = (args.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) || []).map(Number);
    let t;
    if (fn === 'rotate') {
      const r = (a[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      const [cx, cy] = [a[1] || 0, a[2] || 0];
      t = [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy];
    } else if (fn === 'translate') t = [1, 0, 0, 1, a[0], a[1] || 0];
    else if (fn === 'scale') t = [a[0], 0, 0, a[1] ?? a[0], 0, 0];
    else if (fn === 'matrix') t = a;
    else throw new Error(`Unsupported transform ${fn}`);
    m = multiply(m, t);
  }
  return m;
}

function apply(m, segs) {
  const p = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  return segs.map((s) => {
    if (s[0] === 'Z') return s;
    const out = [s[0]];
    for (let i = 1; i < s.length; i += 2) out.push(...p(s[i], s[i + 1]));
    return out;
  });
}

/* ---------- an icon ---------- */

/* Read the drawing inside a symbol or file. Returns { stroke: segs, fill: segs }. */
function readDrawing(inner, base = IDENTITY) {
  const stack = [base];
  const out = { stroke: [], fill: [] };
  for (const [, close, tag, attrs] of inner.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)\/?>/g)) {
    if (tag === 'g') {
      if (close) stack.pop();
      else {
        const t = /transform="([^"]*)"/.exec(attrs);
        const m = multiply(stack[stack.length - 1], t ? parseTransform(t[1]) : IDENTITY);
        if (!/\/\s*$/.test(attrs)) stack.push(m);
      }
      continue;
    }
    if (close || ['svg', 'symbol', 'title', 'desc', 'defs'].includes(tag)) continue;
    let m = stack[stack.length - 1];
    const t = /transform="([^"]*)"/.exec(attrs);
    if (t) m = multiply(m, parseTransform(t[1]));
    /* The icon's own paint is fill none, stroke currentColor: an element fills when it names a fill, and
       strokes unless it says stroke="none". A half-filled disc (contrast) does both. */
    const segs = apply(m, shape(tag, attrs));
    if (/fill="(?!none)[^"]+"/.test(attrs)) out.fill.push(...segs);
    if (!/stroke="none"/.test(attrs)) out.stroke.push(...segs);
  }
  return out;
}

const fmt = (v) => {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) || r === 0 ? '0' : String(r);
};

function serialise(segs) {
  return segs.map((s) => (s[0] === 'Z' ? 'Z' : [s[0], ...s.slice(1).map(fmt)].join(' '))).join(' ');
}

/* Lucide's 1 1 22 22 view box, drawn into the 24 grid. */
const LUCIDE = multiply([24 / 22, 0, 0, 24 / 22, 0, 0], [1, 0, 0, 1, -1, -1]);

function bounds(segs) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of segs) for (let i = 1; i < s.length; i += 2) {
    x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]);
  }
  return [x0, y0, x1, y1];
}

module.exports = { tokens, parsePath, arcToCubics, readDrawing, serialise, bounds, LUCIDE, IDENTITY, KAPPA };
