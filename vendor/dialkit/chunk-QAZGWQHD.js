// src/numeric.ts
function decimalsForStep(step, min = 0, max = 0) {
  return Math.min(100, Math.max(...[step, min, max].map((value) => {
    const [coefficient, exponent = "0"] = String(value).toLowerCase().split("e");
    return Math.max(0, (coefficient.split(".")[1]?.length ?? 0) - Number(exponent));
  })));
}
function cleanNumber(value) {
  return Number.isSafeInteger(value) ? value : Number(value.toPrecision(14));
}
function roundValue(value, step, min, max) {
  const lower = min ?? -Infinity;
  const upper = max ?? Infinity;
  const clamped = Math.max(lower, Math.min(upper, value));
  if (clamped === lower || clamped === upper || !Number.isFinite(step) || step <= 0) return clamped;
  const origin = min ?? 0;
  const snapped = origin + Math.round((clamped - origin) / step) * step;
  return Math.max(lower, Math.min(upper, cleanNumber(snapped)));
}

// src/value-controls.ts
var anchors = ["top left", "top", "top right", "left", "center", "right", "bottom left", "bottom", "bottom right"];
var valueControlFields = {
  range: ["min", "max", "step", "unit"],
  angle: ["step"],
  vector: ["labels", "min", "max", "step", "unit", "linked"],
  progress: ["duration", "loop"],
  seed: ["min", "max"],
  stepper: ["min", "max", "step", "unit"],
  anchor: []
};
var valueControlTypes = Object.keys(valueControlFields);
var finite = (v) => typeof v === "number" && Number.isFinite(v);
var at = (v, index) => Array.isArray(v) ? v[index] : v;
var vectorLabel = (c, i) => c.labels?.[i] ?? "XYZW"[i];
var vectorUnit = (c, i) => at(c.unit, i) ?? "";
function bounds(c, i = 0) {
  if (c.type === "progress") return { min: 0, max: 1, step: 1e-3 };
  if (c.type === "angle") return { min: 0, max: 360, step: finite(c.step) && c.step > 0 ? c.step : 1 };
  const low = at(c.min, i), high = at(c.max, i), increment = c.type === "seed" ? 1 : at(c.step, i);
  const integer = c.type === "seed" || c.type === "stepper";
  const min = finite(low) ? low : c.type === "vector" ? -1e6 : 0;
  const max = finite(high) ? high : c.type === "vector" ? 1e6 : c.type === "seed" ? 999999 : c.type === "stepper" ? 10 : 100;
  const step = finite(increment) && increment > 0 ? increment : c.type === "vector" || c.type === "range" && max - min <= 1 ? 0.01 : 1;
  if (max <= min || !Number.isFinite(max - min) || integer && ![min, max, step, max - min].every(Number.isSafeInteger)) {
    throw new RangeError(`Invalid ${c.type} limits. Expected min < max${integer ? " and integer bounds and step" : ""}.`);
  }
  if (c.type === "vector" && !finite(low)) return { min, max, step, origin: 0 };
  return { min, max, step };
}
function snap(v, { min, max, step, origin }) {
  if (origin === 0) {
    if (v <= min || v >= max) return v <= min ? min : max;
    return Math.max(min, Math.min(max, roundValue(v, step)));
  }
  return roundValue(v, step, min, max);
}
function stepAngle(degrees, step, offset) {
  const count = Math.max(1, Math.ceil(360 / step - 1e-9));
  const index = (Math.round(degrees / step) + offset) % count;
  return (index < 0 ? index + count : index) * step;
}
function normalizeControl(c, v) {
  switch (c.type) {
    case "anchor":
      return anchors.find((a) => a === v);
    case "range":
    case "vector": {
      const length = c.type === "range" ? 2 : c.default?.length;
      if (!Array.isArray(v) || v.length !== length || length < 2 || length > 4) return;
      const result = [];
      for (let i = 0; i < length; i++) {
        if (!finite(v[i])) return;
        result.push(snap(v[i], bounds(c, i)));
      }
      if (c.type === "range") result.sort((a, b) => a - b);
      return result;
    }
    case "angle": {
      if (!finite(v)) return;
      const degrees = (v % 360 + 360) % 360;
      return snap(degrees, bounds(c)) % 360;
    }
    default:
      return finite(v) ? snap(v, bounds(c)) : void 0;
  }
}
function controlInitial(c) {
  let value = c.default;
  if (value === void 0) {
    switch (c.type) {
      case "anchor":
        return "center";
      case "range":
        return [bounds(c).min, bounds(c).max];
      default:
        value = 0;
    }
  }
  const result = normalizeControl(c, value);
  if (result === void 0) throw new TypeError(`Invalid default for ${c.type} control.`);
  return result;
}

// src/color.ts
var clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
var wrapHue = (h) => (h % 360 + 360) % 360;
var multiply = (m, v) => m.map((row) => row.reduce((n, x, i) => n + x * v[i], 0));
var linearize = (v) => Math.abs(v) <= 0.04045 ? v / 12.92 : Math.sign(v) * ((Math.abs(v) + 0.055) / 1.055) ** 2.4;
var encode = (v) => Math.abs(v) <= 31308e-7 ? 12.92 * v : Math.sign(v) * (1.055 * Math.abs(v) ** (1 / 2.4) - 0.055);
var RGB_XYZ = [[0.4123907993, 0.3575843394, 0.1804807884], [0.2126390059, 0.7151686788, 0.0721923154], [0.0193308187, 0.1191947798, 0.9505321522]];
var P3_XYZ = [[0.4865709486, 0.2656676932, 0.1982172852], [0.2289745641, 0.6917385218, 0.0792869141], [0, 0.0451133819, 1.0439443689]];
var XYZ_RGB = [[3.2409699419, -1.5373831776, -0.4986107603], [-0.9692436363, 1.8759675015, 0.0415550574], [0.0556300797, -0.2039769589, 1.0569715142]];
var XYZ_P3 = [[2.4934969119, -0.9313836179, -0.4027107845], [-0.8294889696, 1.7626640603, 0.0236246858], [0.0358458302, -0.0761723893, 0.956884524]];
function rgbToColor(rgb, a = 1, space = "srgb") {
  const xyz = multiply(space === "p3" ? P3_XYZ : RGB_XYZ, rgb.map(linearize));
  const [l, m, s] = multiply([[0.819022438, 0.3619062601, -0.1288737815], [0.0329836539, 0.9292868616, 0.0361446664], [0.0481771894, 0.2642395318, 0.6335478285]], xyz).map(Math.cbrt);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(A, B);
  return { l: clamp(L), c: c < 1e-7 ? 0 : c, h: c < 1e-7 ? 0 : wrapHue(Math.atan2(B, A) * 180 / Math.PI), a: clamp(a) };
}
function colorToRgb(color, space = "srgb") {
  const a = color.c * Math.cos(color.h * Math.PI / 180);
  const b = color.c * Math.sin(color.h * Math.PI / 180);
  const lms = [
    (color.l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (color.l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (color.l - 0.0894841775 * a - 1.291485548 * b) ** 3
  ];
  const xyz = multiply([[1.2268798734, -0.5578149966, 0.2813910502], [-0.0405757626, 1.1122868294, -0.0717110667], [-0.0763729497, -0.421493324, 1.5869240244]], lms);
  return multiply(space === "p3" ? XYZ_P3 : XYZ_RGB, xyz).map(encode);
}
function inGamut(color, space = "srgb") {
  return colorToRgb(color, space).every((n) => n >= -1e-5 && n <= 1.00001);
}
function fitGamut(color, space = "srgb") {
  if (inGamut(color, space)) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut({ ...color, c: mid }, space)) lo = mid;
    else hi = mid;
  }
  return { ...color, c: lo };
}
function maxChroma(l, h, space = "srgb") {
  if (l <= 0 || l >= 1) return 0;
  return fitGamut({ l, c: 0.5, h, a: 1 }, space).c;
}
function colorFormat(value) {
  return /^oklch\(/i.test(value.trim()) ? "oklch" : /^color\(display-p3\s/i.test(value.trim()) ? "p3" : "hex";
}
var round = (v, digits = 4) => Number(v.toFixed(digits));
function formatColor(color, format) {
  const alpha = color.a < 1 ? ` / ${round(color.a)}` : "";
  if (format === "oklch") return `oklch(${round(color.l)} ${round(color.c)} ${round(color.h, 2)}${alpha})`;
  const rgb = colorToRgb(fitGamut(color, format === "p3" ? "p3" : "srgb"), format === "p3" ? "p3" : "srgb");
  if (format === "p3") return `color(display-p3 ${rgb.map((n) => round(clamp(n), 5)).join(" ")}${alpha})`;
  const bytes = rgb.map((n) => Math.round(clamp(n) * 255));
  if (color.a < 1) bytes.push(Math.round(color.a * 255));
  return "#" + bytes.map((n) => n.toString(16).padStart(2, "0")).join("");
}
var NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(%|deg|grad|rad|turn)?$/i;
function number(value, percentScale = 1, hue = false) {
  const match = value.match(NUMBER);
  if (!match) return null;
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return null;
  const unit = match[1]?.toLowerCase();
  if (hue) return unit === "rad" ? n * 180 / Math.PI : unit === "turn" ? n * 360 : unit === "grad" ? n * 0.9 : !unit || unit === "deg" ? n : null;
  return unit === "%" ? n * percentScale / 100 : !unit ? n : null;
}
function parseCssAngle(value) {
  const degrees = number(value, 1, true);
  if (degrees === null || !Number.isFinite(degrees) || degrees !== 0 && !/[a-z]$/i.test(value)) return null;
  return degrees;
}
function parseColor(value) {
  const text = value.trim().toLowerCase();
  if (text === "transparent") return { l: 0, c: 0, h: 0, a: 0 };
  if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(text)) {
    let hex = text.slice(1);
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join("");
    const bytes = hex.match(/../g).map((c) => parseInt(c, 16) / 255);
    return rgbToColor(bytes.slice(0, 3), bytes[3] ?? 1);
  }
  const match = text.match(/^(oklch|rgb|rgba|hsl|hsla|color)\(([^()]*)\)$/);
  if (!match) return null;
  const kind = match[1];
  let body = match[2].trim();
  const p3 = kind === "color";
  if (p3) {
    if (!body.startsWith("display-p3 ")) return null;
    body = body.slice(11).trim();
  }
  const legacy = body.includes(",");
  if (legacy && (p3 || kind === "oklch" || body.includes("/"))) return null;
  const parts = legacy ? body.split(",").map((x) => x.trim()) : body.split(/\s*\/\s*/);
  if (!legacy && parts.length > 2) return null;
  const channels = legacy ? parts.slice(0, 3) : parts[0].split(/\s+/);
  if (channels.length !== 3 || legacy && parts.length !== 3 && parts.length !== 4) return null;
  if (legacy && kind.startsWith("rgb") && channels.some((c) => c.endsWith("%")) && !channels.every((c) => c.endsWith("%"))) return null;
  const alphaText = legacy ? parts[3] : parts[1];
  const alpha = alphaText === void 0 ? 1 : number(alphaText);
  if (alpha === null) return null;
  if (kind === "oklch") {
    const l = number(channels[0]);
    const c = number(channels[1], 0.4);
    const h = number(channels[2], 1, true);
    return l === null || c === null || h === null ? null : { l: clamp(l), c: Math.max(0, c), h: wrapHue(h), a: clamp(alpha) };
  }
  if (kind.startsWith("hsl")) {
    const h = number(channels[0], 1, true);
    const s = number(channels[1]);
    const l = number(channels[2]);
    if (h === null || s === null || l === null || !channels[1].endsWith("%") || !channels[2].endsWith("%")) return null;
    const sat = clamp(s), light = clamp(l);
    const a = sat * Math.min(light, 1 - light);
    const f = (n) => {
      const k = (n + wrapHue(h) / 30) % 12;
      return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return rgbToColor([f(0), f(8), f(4)], alpha);
  }
  const values = channels.map((c) => number(c, p3 ? 1 : 255));
  if (values.some((n) => n === null)) return null;
  return rgbToColor(values.map((n) => p3 ? n : clamp(n / 255)), alpha, p3 ? "p3" : "srgb");
}

// src/gradient.ts
var DEFAULT_GRADIENT = "linear-gradient(90deg, #2b3a67, #ffcf8b)";
function isColorValue(value) {
  return value !== "transparent" && !!(parseColor(value) || parseGradient(value));
}
function acceptsFill(value, allowGradient = true) {
  if (typeof value !== "string" || /^\s*url\s*\(/i.test(value)) return false;
  return !/^\s*[\w-]*gradient\s*\(/i.test(value) || allowGradient && !!parseGradient(value);
}
function percentage(token) {
  if (!/^(?:\d+\.?\d*|\.\d+)%$/.test(token)) return;
  const value = parseFloat(token);
  if (value <= 100) return value;
}
function parseCenter(text) {
  const [a, b, extra] = text.split(" ");
  if (extra) return;
  const x = (token) => token === "left" ? 0 : token === "right" ? 100 : token === "center" ? 50 : percentage(token);
  const y = (token) => token === "top" ? 0 : token === "bottom" ? 100 : token === "center" ? 50 : percentage(token);
  if ((a === "top" || a === "bottom") && (!b || ["left", "center", "right"].includes(b))) return [x(b ?? "center"), y(a)];
  const left = x(a), top = y(b ?? "center");
  if (left !== void 0 && top !== void 0) return [left, top];
}
function parseGradient(value) {
  if (typeof value !== "string") return;
  const match = /^(linear|radial|conic)-gradient\(([\s\S]+)\)$/i.exec(value.trim());
  if (!match) return;
  const kind = match[1].toLowerCase();
  const body = match[2];
  const parts = [];
  let start = 0, depth = 0;
  for (let i = 0; i < body.length; i++) {
    const char = body[i];
    if (char === "(") depth++;
    if (char === ")" && --depth < 0) return;
    if (!depth && char === ",") {
      parts.push(body.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(body.slice(start).trim());
  if (depth || !parts[0]) return;
  let angle = kind === "linear" ? 180 : 0;
  let center = [50, 50];
  let shape = "ellipse";
  const header = parts[0].toLowerCase().replace(/\s+/g, " ");
  if (kind === "linear") {
    const direction = ["to top", "to right", "to bottom", "to left"].indexOf(header);
    const degrees = direction >= 0 ? direction * 90 : parseCssAngle(header);
    if (degrees !== null) {
      angle = degrees;
      parts.shift();
    }
  } else {
    const geometry = kind === "radial" ? /^(?:(circle|ellipse)(?: |$))?(?:at (.+))?$/.exec(header) : /^(?:from (\S+)(?: |$))?(?:at (.+))?$/.exec(header);
    if (geometry) {
      if (kind === "radial" && geometry[1] === "circle") shape = "circle";
      if (kind === "conic" && geometry[1]) {
        const degrees = parseCssAngle(geometry[1]);
        if (degrees === null) return;
        angle = degrees;
      }
      if (geometry[2]) {
        const position = parseCenter(geometry[2]);
        if (!position) return;
        center = position;
      }
      parts.shift();
    }
  }
  if (parts.length < 2) return;
  if (angle < 0 || angle > 360) angle = wrapHue(angle);
  const stops = [];
  let previous = 0;
  for (const [i, part] of parts.entries()) {
    const suffix = /\s+(\S+)$/.exec(part);
    const token = suffix?.[1];
    let explicit = token && token.endsWith("%") ? percentage(token) : void 0;
    if (token && kind === "conic" && explicit === void 0) {
      const degrees = parseCssAngle(token);
      if (degrees !== null) explicit = degrees / 360 * 100;
    }
    const color = explicit === void 0 ? part : part.slice(0, suffix.index);
    if (!parseColor(color)) return;
    const position = explicit ?? (!i ? 0 : i === parts.length - 1 ? 100 : NaN);
    if (position < 0 || position > 100) return;
    stops.push({ color, position });
    if (i && Number.isFinite(position)) {
      const from = stops[previous].position;
      if (position < from) return;
      for (let j = previous + 1; j < i; j++) {
        stops[j].position = from + (position - from) * (j - previous) / (i - previous);
      }
      previous = i;
    }
  }
  return { kind, angle, center, shape, stops };
}
function stopCSS(stops) {
  return stops.map((s) => `${s.color} ${+s.position.toFixed(4)}%`).join(", ");
}
function rampCSS(stops) {
  return `linear-gradient(90deg, ${stopCSS(stops)})`;
}
function gradientCSS({ kind, angle, center, shape, stops }) {
  const origin = `at ${center[0]}% ${center[1]}%`;
  const geometry = kind === "linear" ? `${angle}deg` : kind === "radial" ? `${shape} ${origin}` : `from ${angle}deg ${origin}`;
  return `${kind}-gradient(${geometry}, ${stopCSS(stops)})`;
}

// src/dial-pad.ts
var PAD_GRID_DIVISIONS = 6;
function padGridIntersection(x, y, width, height) {
  if (width <= 0 || height <= 0) return void 0;
  const column = Math.round(x / width * PAD_GRID_DIVISIONS);
  const row = Math.round(y / height * PAD_GRID_DIVISIONS);
  if (column < 1 || column >= PAD_GRID_DIVISIONS || row < 1 || row >= PAD_GRID_DIVISIONS) return void 0;
  const target = { x: column / PAD_GRID_DIVISIONS * width, y: row / PAD_GRID_DIVISIONS * height };
  return Math.abs(x - target.x) <= 8 && Math.abs(y - target.y) <= 8 ? target : void 0;
}
function resolvePadAxis(config = [0, -1, 1, 0.01]) {
  const [initial, min, max, suppliedStep] = config;
  const step = suppliedStep ?? (max - min) / 200;
  if (![initial, min, max, step, max - min].every(Number.isFinite) || max <= min || step <= 0) {
    throw new RangeError("DialPad axes need finite [default, min, max, step?] values, min < max, and a positive step.");
  }
  const axis = { default: initial, min, max, step };
  axis.default = snapPadAxis(initial, axis);
  return axis;
}
function snapPadAxis(value, axis) {
  if (!Number.isFinite(value)) return axis.default;
  const clamped = Math.max(axis.min, Math.min(axis.max, value));
  if (clamped === axis.min || clamped === axis.max) return clamped;
  const snapped = axis.min + Math.round((clamped - axis.min) / axis.step) * axis.step;
  return Math.max(axis.min, Math.min(axis.max, Number(snapped.toPrecision(12))));
}
function normalizePadValue(value, config = {}) {
  const axes = { x: resolvePadAxis(config.x), y: resolvePadAxis(config.y) };
  const input = typeof value === "object" && value !== null ? value : {};
  return {
    x: typeof input.x === "number" ? snapPadAxis(input.x, axes.x) : axes.x.default,
    y: typeof input.y === "number" ? snapPadAxis(input.y, axes.y) : axes.y.default
  };
}
function padValueFromPoint(x, y, config = {}) {
  const horizontal = resolvePadAxis(config.x);
  const vertical = resolvePadAxis(config.y);
  return {
    x: snapPadAxis(horizontal.min + x * (horizontal.max - horizontal.min), horizontal),
    y: snapPadAxis(vertical.max - y * (vertical.max - vertical.min), vertical)
  };
}
function padValueFromKey(value, key, shift, config = {}) {
  const axis = key === "ArrowLeft" || key === "ArrowRight" ? "x" : key === "ArrowUp" || key === "ArrowDown" ? "y" : void 0;
  if (!axis) return void 0;
  const range = resolvePadAxis(config[axis]);
  const direction = key === "ArrowRight" || key === "ArrowUp" ? 1 : -1;
  return { ...value, [axis]: snapPadAxis(value[axis] + direction * range.step * (shift ? 10 : 1), range) };
}

// src/path.ts
function isPathConfig(value) {
  return typeof value === "object" && value !== null && "type" in value && value.type === "path";
}
function pathSize(spec) {
  const size = (n, fallback) => typeof n === "number" && Number.isFinite(n) && n > 0 ? n : fallback;
  return { width: size(spec.width, 270), height: size(spec.height, 134) };
}
function parsePath(text) {
  if (typeof text !== "string") return null;
  const token = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
  const space = /[ \t\n\r]*/y;
  let at2 = 0;
  function skip() {
    space.lastIndex = at2;
    space.exec(text);
    at2 = space.lastIndex;
  }
  function number2(allowComma) {
    skip();
    if (allowComma && text[at2] === ",") {
      at2++;
      skip();
    }
    token.lastIndex = at2;
    const match = token.exec(text);
    if (!match) return NaN;
    at2 = token.lastIndex;
    return Number(match[0]);
  }
  function pair(allowComma) {
    const x = number2(allowComma);
    const y = number2(true);
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  }
  skip();
  if (text[at2++] !== "M") return null;
  const start = pair(false);
  if (!start) return null;
  const anchors2 = [{ ...start, in: start, out: start }];
  skip();
  if (text[at2] !== "C") return null;
  while (at2 < text.length) {
    const command = text[at2] === "C";
    if (command) at2++;
    const outgoing = pair(!command);
    const incoming = pair(true);
    const end = pair(true);
    if (!outgoing || !incoming || !end) return null;
    anchors2[anchors2.length - 1].out = outgoing;
    anchors2.push({ ...end, in: incoming, out: end });
    skip();
  }
  return anchors2;
}
function thousandths({ x, y }) {
  return { x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) };
}
function toPathString(points, map = thousandths) {
  const xy = (point) => {
    const { x, y } = map(point);
    return x + " " + y;
  };
  return points.map((p, i) => i === 0 ? "M " + xy(p) : "C " + xy(points[i - 1].out) + " " + xy(p.in) + " " + xy(p)).join(" ");
}
function normalizePath(_spec, value) {
  return typeof value === "string" && parsePath(value) ? value : void 0;
}
function defaultPath(spec) {
  const initial = normalizePath(spec, spec.default);
  if (initial !== void 0) return initial;
  const { width, height } = pathSize(spec);
  const point = (x, y) => ({ x: x * width, y: y * height });
  const start = point(0.06, 0.78), end = point(0.94, 0.22);
  return toPathString([
    { ...start, in: start, out: point(0.41, 0.78) },
    { ...end, in: point(0.59, 0.22), out: end }
  ]);
}

// src/store/shared.ts
function pageSingleton(name, create) {
  const registry = globalThis;
  const key = /* @__PURE__ */ Symbol.for(`dialkit.v3.${name}`);
  return registry[key] ?? (registry[key] = create());
}
var warned = /* @__PURE__ */ new Set();
function warnOnce(message) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[dialkit] ${message}`);
}
function callListeners(listeners, ...args) {
  if (!listeners) return;
  for (const listener of listeners) {
    try {
      listener(...args);
    } catch (error) {
      console.error("[dialkit] A subscriber threw:", error);
    }
  }
}

// src/store/control-registry.ts
function hasType(value, type) {
  return typeof value === "object" && value !== null && "type" in value && value.type === type;
}
function isSpringConfigValue(value) {
  return hasType(value, "spring");
}
function isEasingConfigValue(value) {
  return hasType(value, "easing");
}
var SPRING_DEFAULTS = {
  stiffness: 100,
  damping: 10,
  mass: 1,
  visualDuration: 0.3,
  bounce: 0.3
};
function isPhysicsSpring(transition) {
  return transition.type === "spring" && (transition.stiffness !== void 0 || transition.damping !== void 0 || transition.mass !== void 0);
}
function transitionModeOf(transition) {
  if (transition.type === "easing") return "easing";
  return isPhysicsSpring(transition) ? "advanced" : "simple";
}
function isValidTransition(value) {
  const finiteOrMissing = (part) => part === void 0 || typeof part === "number" && Number.isFinite(part);
  if (isEasingConfigValue(value)) {
    return typeof value.duration === "number" && Number.isFinite(value.duration) && Array.isArray(value.ease) && value.ease.length === 4 && value.ease.every(Number.isFinite);
  }
  return isSpringConfigValue(value) && [value.stiffness, value.damping, value.mass, value.visualDuration, value.bounce].every(finiteOrMissing);
}
function isHexColor(value) {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(value);
}
function formatLabel(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase()).trim();
}
function inferStep(min, max) {
  const range = max - min;
  if (range <= 1) return 0.01;
  if (range <= 10) return 0.1;
  if (range <= 100) return 1;
  return 10;
}
function isSliderTuple(value) {
  return Array.isArray(value) && value.length <= 4 && typeof value[0] === "number";
}
function inferRange(value) {
  if (value >= 0 && value <= 1) return { min: 0, max: 1, step: 0.01 };
  if (value >= 0 && value <= 10) return { min: 0, max: value * 3 || 10, step: 0.1 };
  if (value >= 0 && value <= 100) return { min: 0, max: value * 3 || 100, step: 1 };
  if (value >= 0) return { min: 0, max: value * 3 || 1e3, step: 10 };
  return { min: value * 3, max: -value * 3, step: 1 };
}
function sliderRange(value, report) {
  const isFinite = (part) => typeof part === "number" && Number.isFinite(part);
  const raw = typeof value === "number" ? [value] : value;
  const seed = isFinite(raw[0]) ? raw[0] : 0;
  const inferred = inferRange(seed);
  if (typeof value === "number") return { initial: seed, ...inferred };
  let min = isFinite(raw[1]) ? raw[1] : inferred.min;
  let max = isFinite(raw[2]) ? raw[2] : inferred.max;
  if (!isFinite(raw[1]) || !isFinite(raw[2])) report?.("needs a finite min and max, so its range was inferred");
  if (min > max) {
    [min, max] = [max, min];
    report?.("has min above max, so they were swapped");
  } else if (min === max) {
    max = min + 1;
    report?.(`has an empty range, so ${min}-${max} is used`);
  }
  const explicitStep = raw[3];
  const validStep = isFinite(explicitStep) && explicitStep > 0;
  if (explicitStep !== void 0 && !validStep) report?.("needs a positive step, so one was inferred");
  const initial = Math.max(min, Math.min(max, seed));
  if (initial !== seed) report?.(`has default ${seed} outside ${min}-${max}, so ${initial} is used`);
  return { initial, min, max, step: validStep ? explicitStep : inferStep(min, max) };
}
function firstOptionValue(options) {
  const first = options[0];
  if (first === void 0) return "";
  return typeof first === "string" ? first : first.value;
}
var stringOrNothing = (value) => typeof value === "string" ? value : void 0;
var define = (definition) => definition;
function valueControl(type) {
  return {
    type,
    fields: ["default", ...valueControlFields[type]],
    matches: (v) => hasType(v, type),
    meta: (spec) => ({ spec }),
    defaultValue: controlInitial,
    coerce(value, { spec }) {
      return spec && spec.type !== "monitor" ? normalizeControl(spec, value) : void 0;
    }
  };
}
var CONTROL_DEFINITIONS = [
  // A range tuple [default, min, max, step?], or a single number with an inferred range.
  define({
    type: "slider",
    matches: (value) => isSliderTuple(value) || typeof value === "number",
    meta(config, { path, shortcut }) {
      const { min, max, step } = sliderRange(config, (problem) => warnOnce(`Slider "${path}" ${problem}.`));
      return { min, max, step, shortcut };
    },
    defaultValue: (config) => sliderRange(config).initial,
    coerce(value, control) {
      if (typeof value !== "number" || !Number.isFinite(value)) return void 0;
      return roundValue(value, control.step ?? 0, control.min, control.max);
    }
  }),
  define({
    type: "toggle",
    matches: (value) => typeof value === "boolean",
    meta: (_config, { shortcut }) => ({ shortcut }),
    defaultValue: (config) => config,
    coerce: (value) => typeof value === "boolean" ? value : void 0
  }),
  define({
    type: "transition",
    matches: (value) => isSpringConfigValue(value) || isEasingConfigValue(value),
    defaultValue: (config) => config,
    coerce: (value) => isValidTransition(value) ? value : void 0
  }),
  // A button: it holds its own declaration and takes no writes.
  define({
    type: "action",
    matches: (value) => hasType(value, "action"),
    fields: ["label"],
    meta: (config, { label }) => ({ label: config.label || label }),
    defaultValue: (config) => config
  }),
  // Without an options array a `type: 'select'` object is a folder.
  define({
    type: "select",
    matches: (value) => hasType(value, "select") && "options" in value && Array.isArray(value.options),
    fields: ["options", "default"],
    meta: (config) => ({ options: config.options }),
    defaultValue: (config) => config.default ?? firstOptionValue(config.options),
    coerce(value, control) {
      if (typeof value !== "string") return void 0;
      const options = control.options ?? [];
      return options.some((option) => (typeof option === "string" ? option : option.value) === value) ? value : void 0;
    }
  }),
  define({
    type: "color",
    matches: (value) => hasType(value, "color") || hasType(value, "gradient") || typeof value === "string" && isColorValue(value),
    fields: ["default", "allowGradient"],
    meta: (config) => typeof config === "object" && config.type === "color" && config.allowGradient === false ? { allowGradient: false } : {},
    defaultValue: (config) => {
      if (typeof config === "string") return config;
      const value = config.default ?? (config.type === "gradient" ? DEFAULT_GRADIENT : "#000000");
      if (!acceptsFill(value, config.type !== "color" || config.allowGradient !== false)) {
        throw new TypeError("Invalid color or gradient default.");
      }
      return value;
    },
    coerce(value, control) {
      return acceptsFill(value, control.allowGradient) ? value : void 0;
    }
  }),
  define({
    type: "image",
    matches: (value) => hasType(value, "image"),
    fields: ["options", "default"],
    meta: (config) => ({ options: config.options }),
    defaultValue: (config) => config.default ?? firstOptionValue(config.options ?? []),
    coerce: stringOrNothing
  }),
  define({
    type: "text",
    matches: (value) => hasType(value, "text") || typeof value === "string",
    fields: ["default", "placeholder"],
    meta: (config) => typeof config === "string" ? {} : { placeholder: config.placeholder },
    defaultValue: (config) => typeof config === "string" ? config : config.default ?? "",
    coerce: stringOrNothing
  }),
  define({
    type: "path",
    matches: isPathConfig,
    fields: ["default", "width", "height", "canvas"],
    meta: (pathConfig) => ({ pathConfig }),
    defaultValue: defaultPath,
    coerce: (value, { pathConfig }) => pathConfig && normalizePath(pathConfig, value)
  }),
  ...valueControlTypes.map(valueControl),
  define({
    type: "monitor",
    matches: (v) => hasType(v, "monitor"),
    fields: ["read", "min", "max", "interval", "decimals", "unit"],
    meta: (spec) => ({ spec }),
    // Display only. The config compiler leaves this out of the value tree.
    defaultValue: () => 0
  }),
  define({
    type: "pad",
    matches: (value) => hasType(value, "pad"),
    fields: ["x", "y", "labels"],
    meta: (config) => ({ pad: config }),
    defaultValue: (config) => normalizePadValue(void 0, config),
    coerce(value, control) {
      if (!value || typeof value !== "object" || !("x" in value) || !("y" in value) || !Number.isFinite(value.x) || !Number.isFinite(value.y)) return void 0;
      return normalizePadValue(value, control.pad);
    }
  })
];
var DEFINITIONS_BY_TYPE = new Map(
  CONTROL_DEFINITIONS.map((definition) => [definition.type, definition])
);
function controlDefinitionFor(value) {
  if (Array.isArray(value) && !isSliderTuple(value)) return void 0;
  return CONTROL_DEFINITIONS.find((definition) => definition.matches(value));
}
function controlDefinition(type) {
  return DEFINITIONS_BY_TYPE.get(type);
}
function isLeafConfigValue(value) {
  return controlDefinitionFor(value) !== void 0;
}
function takesWrites(control) {
  return controlDefinition(control.type)?.coerce !== void 0;
}
function coerceControlValue(value, control) {
  return controlDefinition(control.type)?.coerce?.(value, control);
}

// src/store/values.ts
function cloneDialValue(value) {
  if (Array.isArray(value)) return value.map(cloneDialValue);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, nested]) => [key, cloneDialValue(nested)])
  );
}
function sameDialValue(previous, next) {
  if (Object.is(previous, next)) return true;
  if (typeof previous !== "object" || typeof next !== "object" || previous === null || next === null) return false;
  const previousKeys = Object.keys(previous);
  if (previousKeys.length !== Object.keys(next).length) return false;
  return previousKeys.every((key) => key in next && sameDialValue(previous[key], next[key]));
}
function reconcileValues(defaultValues, previousValues, controlsByPath, previousDefaults) {
  const entries = Object.entries(defaultValues);
  for (const entry of entries) {
    const [path, defaultValue] = entry;
    entry[1] = cloneDialValue(preservedValue(
      previousValues[path],
      defaultValue,
      controlsByPath.get(path),
      previousDefaults?.[path]
    ));
  }
  return Object.fromEntries(entries);
}
function reconcilePresets(presets, defaultValues, controlsByPath, previousDefaults) {
  return presets.map((preset) => ({
    ...preset,
    values: reconcileValues(defaultValues, preset.values, controlsByPath, previousDefaults)
  }));
}
function preservedValue(existingValue, defaultValue, control, previousDefault) {
  if (existingValue === void 0 || !control || sameDialValue(existingValue, defaultValue) || previousDefault !== void 0 && sameDialValue(existingValue, previousDefault)) {
    return defaultValue;
  }
  return coerceControlValue(existingValue, control) ?? defaultValue;
}

// src/store/changes.ts
var revisions = /* @__PURE__ */ pageSingleton("valueRevisions", () => /* @__PURE__ */ new WeakMap());
function publishValues(values, paths) {
  const previous = revisions.get(values);
  const sequence = (previous?.sequence ?? 0) + 1;
  const revision = {
    values,
    sequence,
    paths,
    lastEdit: paths ? sequence : previous?.lastEdit ?? 0,
    differences: paths ? previous?.differences : void 0
  };
  revisions.set(values, revision);
  return revision;
}
function revisionOf(values) {
  let revision = revisions.get(values);
  if (!revision) {
    revision = { values, sequence: 0, lastEdit: 0 };
    revisions.set(values, revision);
  }
  return revision;
}
function editedPaths(previous, next) {
  return previous.values === next.values && previous.sequence + 1 === next.sequence ? next.paths : void 0;
}
function overwritten(previous) {
  return revisionOf(previous.values).lastEdit > previous.sequence;
}
function hasChanges(revision, baseline) {
  const { values, sequence, paths } = revision;
  const index = revision.differences ?? (revision.differences = /* @__PURE__ */ new WeakMap());
  let diff = index.get(baseline);
  if (diff?.sequence === sequence) return diff.paths.size > 0;
  if (diff && paths && diff.sequence + 1 === sequence) {
    for (const path of paths) {
      if (sameDialValue(values[path], baseline[path])) diff.paths.delete(path);
      else diff.paths.add(path);
    }
    diff.sequence = sequence;
  } else {
    diff = { sequence, paths: /* @__PURE__ */ new Set() };
    for (const path of Object.keys(values)) {
      if (!sameDialValue(values[path], baseline[path])) diff.paths.add(path);
    }
    index.set(baseline, diff);
  }
  return diff.paths.size > 0;
}

// src/store/config.ts
var isFolderConfig = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function parseConfig(config, shortcuts, currentConfig) {
  const defaultValues = {};
  const controlsByPath = /* @__PURE__ */ new Map();
  const visit = (config2, prefix, parents) => {
    const controls2 = [];
    for (const [key, value] of Object.entries(config2)) {
      if (key === "_collapsed") continue;
      if (key.includes(".")) {
        warnOnce(`Key "${key}" contains ".", which also separates nested paths, so it can collide with a nested key.`);
      }
      const path = prefix ? `${prefix}.${key}` : key;
      const label = formatLabel(key);
      const definition = controlDefinitionFor(value);
      if (definition) {
        const control = {
          type: definition.type,
          path,
          label,
          ...definition.meta?.(value, { path, label, shortcut: shortcuts?.[path] })
        };
        if (definition.fields && typeof value === "object" && value !== null) {
          const ignored = Object.keys(value).filter((field) => field !== "type" && !definition.fields.includes(field));
          if (ignored.length) {
            warnOnce(`"${path}" has type "${control.type}", so it is a control and ${ignored.join(", ")} ignored. Rename its "type" key if it should be a folder.`);
          }
        }
        if (control.spec?.type === "monitor" && currentConfig) {
          const keys = [...parents, key];
          control.spec = { ...control.spec, read: () => {
            let latest = currentConfig();
            for (const part of keys) latest = latest?.[part];
            return latest?.read?.() ?? NaN;
          } };
        }
        controls2.push(control);
        controlsByPath.set(path, control);
        if (control.type !== "monitor") defaultValues[path] = cloneDialValue(definition.defaultValue(value));
      } else if (Array.isArray(value)) {
        warnOnce(`"${path}" is an array but not a [default, min, max, step?] tuple, so it was skipped.`);
      } else if (isFolderConfig(value)) {
        const defaultOpen = "_collapsed" in value ? !value._collapsed : true;
        const control = { type: "folder", path, label, defaultOpen, children: visit(value, path, [...parents, key]) };
        controls2.push(control);
        controlsByPath.set(path, control);
      }
    }
    return controls2;
  };
  const controls = visit(config, "", []);
  return { controls, defaultValues, controlsByPath };
}
function resolveDialValues(config, flatValues) {
  return resolveConfigValues(config, flatValues, "");
}
function resolveSnapshot(config, revision, previous) {
  const flat = revision.values;
  const paths = previous && editedPaths(previous.revision, revision);
  if (previous && paths && paths.every((path) => previous.locations.get(path))) {
    const values2 = { ...previous.values };
    for (const path of paths) {
      const keys = previous.locations.get(path);
      let before = previous.values;
      let after = values2;
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        before = before[key];
        if (after[key] === before) after[key] = { ...before };
        after = after[key];
      }
      after[keys[keys.length - 1]] = flat[path];
    }
    return { revision, values: values2, locations: previous.locations };
  }
  const locations = previous?.locations ?? /* @__PURE__ */ new Map();
  const values = resolveConfigValues(config, flat, "", previous ? void 0 : locations);
  return { revision, values, locations };
}
function flattenDialValueUpdates(config, updates) {
  const values = {};
  if (typeof updates === "object" && updates !== null) {
    flattenConfigUpdates(config, updates, "", values);
  }
  return values;
}
function resolveConfigValues(config, flatValues, prefix, locations, parents = []) {
  const result = {};
  for (const [key, configValue] of Object.entries(config)) {
    if (key === "_collapsed") continue;
    const path = prefix ? `${prefix}.${key}` : key;
    const definition = controlDefinitionFor(configValue);
    if (definition) {
      if (definition.type === "monitor") continue;
      result[key] = flatValues[path] ?? definition.defaultValue(configValue);
      if (locations) locations.set(path, locations.has(path) ? null : [...parents, key]);
    } else if (isFolderConfig(configValue)) {
      result[key] = resolveConfigValues(configValue, flatValues, path, locations, locations ? [...parents, key] : parents);
    }
  }
  return result;
}
function flattenConfigUpdates(config, updates, prefix, values) {
  for (const [key, nextValue] of Object.entries(updates)) {
    if (key === "_collapsed" || !Object.prototype.hasOwnProperty.call(config, key)) continue;
    const configValue = config[key];
    if (nextValue === void 0) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    const definition = controlDefinitionFor(configValue);
    if (definition) {
      if (definition.coerce) values[path] = nextValue;
    } else if (isFolderConfig(configValue) && isFolderConfig(nextValue)) {
      flattenConfigUpdates(configValue, nextValue, path, values);
    }
  }
}
function configSignature(config) {
  try {
    return JSON.stringify(config);
  } catch {
    return "";
  }
}
function declaredControlTypes(controls) {
  return new Map([...controls].filter(([, control]) => control.type !== "folder").map(([path, control]) => [path, control.type]));
}
function sameDeclaration(released, controls) {
  if (!released) return false;
  const paths = [...controls].filter(([, control]) => control.type !== "folder").map(([path]) => path);
  const shared = paths.filter((path) => released.has(path));
  if (!shared.length || shared.some((path) => released.get(path) !== controls.get(path)?.type)) return false;
  return shared.length === paths.length || shared.length === released.size;
}

// src/store/persistence.ts
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function resolvePersistConfig(id, name, options) {
  const { persist } = options;
  if (!persist) return null;
  const settings = typeof persist === "object" ? persist : {};
  let key = settings.key;
  let legacyKey;
  if (!key) {
    if (options.retainOnUnmount === false) {
      warnOnce(`Panel "${name}" uses persist without an id, so it saves under its name. Pass a stable id to keep two "${name}" panels apart.`);
      key = `dialkit:${name}`;
      if (options.legacyId) legacyKey = `dialkit:${options.legacyId}`;
    } else {
      key = `dialkit:${id}`;
    }
  }
  return {
    key,
    storage: settings.storage ?? "localStorage",
    presets: settings.presets ?? true,
    legacyKey
  };
}
function getStorage(kind) {
  if (typeof globalThis === "undefined" || !("window" in globalThis)) {
    return null;
  }
  try {
    return kind === "sessionStorage" ? globalThis.window?.sessionStorage ?? null : globalThis.window?.localStorage ?? null;
  } catch {
    return null;
  }
}
function moveLegacyData(storage, config) {
  const legacyKey = config.legacyKey;
  const raw = legacyKey ? storage.getItem(legacyKey) : null;
  if (!legacyKey || !raw) return null;
  try {
    storage.setItem(config.key, raw);
    const thumbnails = storage.getItem(`${legacyKey}:thumbnails`);
    if (thumbnails) storage.setItem(`${config.key}:thumbnails`, thumbnails);
    storage.removeItem(legacyKey);
    storage.removeItem(`${legacyKey}:thumbnails`);
  } catch {
  }
  return raw;
}
var PanelStorage = class {
  constructor() {
    /** Storage keys holding data from a newer DialKit, which this one must not overwrite. */
    this.frozenKeys = /* @__PURE__ */ new Set();
    this.listening = false;
    // The live record is replaced on re-registration, version loads and
    // cross-tab adoption. Metadata changes always rebuild this prefix too.
    this.savedVersions = /* @__PURE__ */ new WeakMap();
  }
  /** What is saved for a panel, in a shape this version understands. Null when there is nothing usable. */
  load(config) {
    const storage = getStorage(config.storage);
    if (!storage) return null;
    try {
      const raw = storage.getItem(config.key) ?? moveLegacyData(storage, config);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!isRecord(parsed)) return null;
      if (parsed.version !== 1) {
        if (typeof parsed.version === "number" && parsed.version > 1) {
          this.frozenKeys.add(config.key);
          warnOnce(`"${config.key}" was saved by a newer DialKit, so it is being left alone and changes stay in memory.`);
        }
        return null;
      }
      const values = isRecord(parsed.values) ? parsed.values : void 0;
      const presets = config.presets && Array.isArray(parsed.presets) ? parsed.presets.filter((preset) => isRecord(preset) && typeof preset.id === "string" && typeof preset.name === "string" && isRecord(preset.values)) : [];
      return {
        version: 1,
        values,
        baseValues: config.presets && isRecord(parsed.baseValues) ? parsed.baseValues : values,
        presets,
        activePresetId: presets.some((preset) => preset.id === parsed.activePresetId) ? parsed.activePresetId : null,
        baseName: config.presets && typeof parsed.baseName === "string" ? parsed.baseName : void 0,
        defaults: isRecord(parsed.defaults) ? parsed.defaults : void 0
      };
    } catch {
      return null;
    }
  }
  save(config, panel, edit = false) {
    if (!edit) this.savedVersions.delete(panel.values);
    if (this.frozenKeys.has(config.key)) return;
    const storage = getStorage(config.storage);
    if (!storage) return;
    let prefix = this.savedVersions.get(panel.values);
    if (!prefix) {
      const state = { version: 1, defaults: panel.defaults };
      if (config.presets) {
        state.baseValues = panel.baseValues ?? panel.values;
        state.presets = panel.presets ?? [];
        state.activePresetId = panel.activePresetId ?? null;
        if (panel.baseName) state.baseName = panel.baseName;
      }
      prefix = JSON.stringify(state).slice(0, -1);
      if (!config.presets || panel.baseValues) this.savedVersions.set(panel.values, prefix);
    }
    const text = `${prefix},"values":${JSON.stringify(panel.values)}}`;
    try {
      storage.setItem(config.key, text);
    } catch {
      try {
        storage.removeItem(`${config.key}:thumbnails`);
        storage.setItem(config.key, text);
      } catch {
        this.savedVersions.delete(panel.values);
        warnOnce(`Couldn't save "${config.key}" to ${config.storage}, so recent changes only exist in memory.`);
      }
    }
  }
  /** Whether a storage event is another tab writing the slot `config` names. */
  wroteTo(event, config) {
    return event.key === config.key && event.storageArea === getStorage(config.storage);
  }
  /** Starts hearing other tabs' writes. Only the first listener is attached, and only where there is a window. */
  listenToOtherTabs(listener) {
    if (this.listening) return;
    const target = globalThis;
    if (typeof target.window?.addEventListener !== "function") return;
    this.listening = true;
    target.window.addEventListener("storage", listener);
  }
};

// src/store/shortcuts.ts
function findShortcutTarget(sources, key, modifier) {
  for (const { panel, controls } of sources) {
    for (const [path, shortcut] of Object.entries(panel.shortcuts)) {
      if (!shortcut.key) continue;
      if (shortcut.key.toLowerCase() !== key.toLowerCase()) continue;
      const scMod = shortcut.modifier ?? void 0;
      if (scMod !== modifier) continue;
      const control = controls.get(path);
      if (control) {
        return { panelId: panel.id, path, control };
      }
    }
  }
  return null;
}
function findScrollOnlyTargets(sources) {
  const results = [];
  for (const { panel, controls } of sources) {
    for (const [path, shortcut] of Object.entries(panel.shortcuts)) {
      if ((shortcut.interaction ?? "scroll") !== "scroll-only") continue;
      const control = controls.get(path);
      if (control) {
        results.push({ panelId: panel.id, path, control, shortcut });
      }
    }
  }
  return results;
}
function warnShortcutConflicts(sources, id, shortcuts) {
  const panels = [...sources].map((source) => source.panel);
  for (const [path, shortcut] of Object.entries(shortcuts ?? {})) {
    if (!shortcut.key) continue;
    for (const panel of panels) {
      for (const [otherPath, other] of Object.entries(panel.shortcuts)) {
        if (panel.id === id && otherPath === path) continue;
        if (other.key?.toLowerCase() === shortcut.key.toLowerCase() && other.modifier === shortcut.modifier) {
          warnOnce(`Shortcut "${shortcut.key}" is used by both "${otherPath}" and "${path}"; the first registered wins.`);
        }
      }
    }
  }
}

// src/store/store.ts
var EMPTY_VALUES = Object.freeze({});
var DialStoreClass = class {
  constructor() {
    /** All panel state, by id. */
    this.records = /* @__PURE__ */ new Map();
    /** Registered panels in registration order, which is the order shortcuts resolve in. */
    this.registered = /* @__PURE__ */ new Set();
    /** Persisting panels in the order they began to, which is the order another tab's write reaches them in. */
    this.persisting = /* @__PURE__ */ new Set();
    /** State of panels unregistered in the current task, in release order, held out of
     * sight until a re-registration takes it back or the microtask drops it. */
    this.released = /* @__PURE__ */ new Map();
    this.nextPanelOrder = 0;
    // Subscriptions are not panel state: a subscriber can arrive before its panel and
    // outlive it, so these stay keyed by id whatever happens to the record.
    this.listeners = /* @__PURE__ */ new Map();
    this.actionListeners = /* @__PURE__ */ new Map();
    this.globalListeners = /* @__PURE__ */ new Set();
    this.panelOpenListeners = /* @__PURE__ */ new Set();
    this.panelMoveListeners = /* @__PURE__ */ new Set();
    this.panelsSnapshot = [];
    this.standardPanelsSnapshot = [];
    this.timelinePanelsSnapshot = [];
    this.storage = new PanelStorage();
    /** Another tab saved this panel: show its state rather than overwrite it on our next write. */
    this.handleStorageEvent = (event) => {
      if (event.newValue === null) return;
      for (const record of this.persisting) {
        if (!record.persist || !this.storage.wroteTo(event, record.persist)) continue;
        const persisted = this.loadPersisted(record);
        if (persisted) this.adoptPersisted(record, persisted);
      }
    };
  }
  registerPanel(id, name, config, shortcuts, options = {}) {
    const { controls, controlsByPath, defaultValues } = parseConfig(config, shortcuts, options.currentConfig);
    this.restoreReleased(id, name, options, controlsByPath);
    const record = this.record(id);
    if (record.order === void 0) record.order = this.nextPanelOrder++;
    if (record.open === void 0 && options.defaultCollapsed !== void 0) {
      record.open = !options.defaultCollapsed;
    }
    const existing = record.registration;
    if (existing && existing.panel.kind !== options.kind) {
      console.warn(
        `[dialkit] Panel id "${id}" cannot be shared by a timeline and a standard panel; the most recent registration controls where it renders.`
      );
    }
    const signature = configSignature(config);
    if (existing && existing.signature !== signature) {
      warnOnce(`Panel id "${id}" is registered with different configs; the most recent one is used. Keep their configs consistent.`);
    }
    const keyChanged = this.configureRetention(record, name, options);
    const persisted = this.loadPersisted(record);
    const moved = keyChanged ? persisted : null;
    const previous = (fromMoved, fromMemory, fromStorage) => fromMoved !== void 0 ? { state: fromMoved, defaults: moved?.defaults } : fromMemory !== void 0 ? { state: fromMemory, defaults: record.defaults } : { state: fromStorage, defaults: persisted?.defaults };
    const previousValues = previous(moved?.values, record.revision?.values, persisted?.values);
    const values = reconcileValues(defaultValues, previousValues.state ?? {}, controlsByPath, previousValues.defaults);
    const previousBaseValues = previous(moved?.baseValues, record.baseValues, persisted?.baseValues ?? persisted?.values);
    const baseValues = reconcileValues(defaultValues, previousBaseValues.state ?? {}, controlsByPath, previousBaseValues.defaults);
    const existingPresets = previous(moved?.presets, record.presets, persisted?.presets);
    const panel = { id, name, controls, values, shortcuts: shortcuts ?? {}, kind: options.kind };
    record.registration = {
      panel,
      controls: controlsByPath,
      count: (existing?.count ?? 0) + 1,
      signature,
      adoptsByName: Boolean(options.adoptByName)
    };
    this.registered.add(record);
    record.revision = publishValues(values);
    record.baseValues = baseValues;
    record.defaults = defaultValues;
    if (existingPresets.state) {
      record.presets = reconcilePresets(existingPresets.state, defaultValues, controlsByPath, existingPresets.defaults);
    }
    if (moved || record.activePresetId === void 0 && persisted?.activePresetId !== void 0) {
      record.activePresetId = persisted?.activePresetId ?? null;
    }
    if (persisted?.baseName && (moved || record.baseName === void 0)) {
      record.baseName = persisted.baseName;
    }
    warnShortcutConflicts(this.sources(), id, shortcuts);
    this.persistPanel(record);
    this.notify(id);
    this.notifyGlobal();
  }
  /** Updates a registered panel. An unregistered id stays unregistered: a late
   * update must not bring back a panel nothing is left to release. */
  updatePanel(id, name, config, shortcuts, options = {}) {
    const record = this.records.get(id);
    const registration = record?.registration;
    if (!record || !registration) return;
    const existing = registration.panel;
    const { controls, controlsByPath, defaultValues } = parseConfig(config, shortcuts ?? existing.shortcuts, options.currentConfig);
    registration.signature = configSignature(config);
    const moved = this.configureRetention(record, name, options) ? this.loadPersisted(record) : null;
    const previousDefaults = record.defaults;
    const nextValues = moved?.values ? reconcileValues(defaultValues, moved.values, controlsByPath, moved.defaults) : reconcileValues(defaultValues, existing.values, controlsByPath, previousDefaults);
    registration.panel = { id, name, controls, values: nextValues, shortcuts: shortcuts ?? existing.shortcuts, kind: options.kind ?? existing.kind };
    registration.controls = controlsByPath;
    record.revision = publishValues(nextValues);
    record.baseValues = moved?.baseValues ? reconcileValues(defaultValues, moved.baseValues, controlsByPath, moved.defaults) : reconcileValues(defaultValues, record.baseValues ?? {}, controlsByPath, previousDefaults);
    record.defaults = defaultValues;
    record.presets = moved?.presets ? reconcilePresets(moved.presets, defaultValues, controlsByPath, moved.defaults) : reconcilePresets(record.presets ?? [], defaultValues, controlsByPath, previousDefaults);
    if (moved) {
      record.activePresetId = moved.activePresetId ?? null;
      if (moved.baseName) record.baseName = moved.baseName;
    }
    warnShortcutConflicts(this.sources(), id, shortcuts);
    this.persistPanel(record);
    this.notify(id);
    this.notifyGlobal();
  }
  unregisterPanel(id) {
    const record = this.records.get(id);
    const registration = record?.registration;
    if (registration && registration.count > 1) {
      registration.count--;
      return;
    }
    if (record) {
      record.registration = void 0;
      this.registered.delete(record);
    }
    if (this.listeners.get(id)?.size === 0) this.listeners.delete(id);
    if (this.actionListeners.get(id)?.size === 0) this.actionListeners.delete(id);
    if (!record?.retained) this.release(id, record, registration);
    this.notifyGlobal();
  }
  /**
   * Takes an unretained panel's record out of the store at once, as a real unmount
   * needs, but only frees it after the current task's synchronous work, so a hot
   * update keeps an id-less panel's tuning. React tears effects down and runs them
   * again with the same id (Fast Refresh, StrictMode), which takes the record back by
   * id. Solid, Svelte and Vue unmount every old instance and then mount new ones with
   * new generated ids, so their adapters pass `adoptByName`: such a registration with
   * no state of its own adopts the first panel released with the same option, name and
   * kind whose controls look like the same declaration (one's paths contain the
   * other's, shared paths keep their control type, and at least one is shared), so an
   * edit that adds or removes a control keeps the rest. Several like-named panels pair
   * up in release order. A different component of the same name (a route swap, an
   * `{#if}`/`{:else}`) declares other controls and starts fresh; React, plain JS and
   * Lit never adopt by name, since their ids survive a hot update or the page reloads.
   * Unmount and remount happen in one synchronous run, and a microtask is the
   * shortest window that spans it: a remount in a later task starts fresh, while one
   * in the same run that adopts (a Svelte `{#key}`, a list item replaced by one with
   * the same controls) carries the state over. A React `key` change gets a new id and
   * starts fresh.
   */
  release(id, record, registration) {
    const held = {
      name: registration?.panel.name,
      kind: registration?.panel.kind,
      controlTypes: registration?.adoptsByName ? declaredControlTypes(registration.controls) : void 0,
      record
    };
    this.records.delete(id);
    this.released.delete(id);
    this.released.set(id, held);
    queueMicrotask(() => {
      if (this.released.get(id) === held) this.released.delete(id);
    });
  }
  restoreReleased(id, name, options, controls) {
    let releasedId = this.released.has(id) ? id : void 0;
    const own = this.records.get(id);
    if (!releasedId && options.adoptByName && !options.retainOnUnmount && !options.persist && !own?.registration && !own?.revision) {
      for (const [otherId, released] of this.released) {
        if (released.name !== name || released.kind !== options.kind || !sameDeclaration(released.controlTypes, controls)) continue;
        releasedId = otherId;
        break;
      }
    }
    const held = releasedId && this.released.get(releasedId);
    if (!releasedId || !held) return;
    this.released.delete(releasedId);
    if (held.record) {
      const { id: _id, registration: _registration, retained: _retained, explicitId: _explicitId, ...state } = held.record;
      const returning = Object.fromEntries(Object.entries(state).filter(([, part]) => part !== void 0));
      Object.assign(this.record(id), returning);
    }
    if (releasedId !== id) callListeners(this.panelMoveListeners, releasedId, id);
  }
  /** A panel's state was adopted under a new id (see `release`), so what is keyed by its id elsewhere can follow. */
  subscribePanelMoves(listener) {
    this.panelMoveListeners.add(listener);
    return () => {
      this.panelMoveListeners.delete(listener);
    };
  }
  /** Undefined delegates the initial state to DialRoot.defaultOpen. */
  getPanelOpen(panelId) {
    return this.records.get(panelId)?.open;
  }
  isPanelOpen(panelId) {
    return this.records.get(panelId)?.open ?? true;
  }
  togglePanelOpen(panelId) {
    this.setPanelOpen(panelId, !this.isPanelOpen(panelId));
  }
  /** Applies a host component's own default; no-op once the panel has state. */
  initPanelOpen(panelId, open) {
    const record = this.records.get(panelId);
    if (!record?.registration || record.open !== void 0) return;
    record.open = open;
    this.notify(panelId);
  }
  /** Observe open requests so a containing toolkit can reveal its requested panel. */
  subscribePanelOpen(listener) {
    this.panelOpenListeners.add(listener);
    return () => {
      this.panelOpenListeners.delete(listener);
    };
  }
  setPanelOpen(panelId, open) {
    const record = this.records.get(panelId);
    if (!record?.registration) return;
    if (record.open !== open) {
      record.open = open;
      this.notify(panelId);
    }
    callListeners(this.panelOpenListeners, panelId, open);
  }
  updateValue(panelId, path, value) {
    const registration = this.records.get(panelId)?.registration;
    if (registration && this.writeValue(registration, path, value)) this.commit(panelId, [path]);
  }
  updateValues(panelId, updates) {
    const registration = this.records.get(panelId)?.registration;
    if (!registration) return;
    const changed = [];
    for (const [path, value] of Object.entries(updates)) {
      if (this.writeValue(registration, path, value)) changed.push(path);
    }
    if (changed.length) this.commit(panelId, changed);
  }
  writeValue({ panel, controls }, path, value) {
    const control = controls.get(path);
    if (!control || !takesWrites(control) || !Object.prototype.hasOwnProperty.call(panel.values, path)) return false;
    const next = coerceControlValue(value, control);
    if (next === void 0) {
      warnOnce(`Ignored a value that doesn't fit ${control.type} control "${path}".`);
      return false;
    }
    if (sameDialValue(panel.values[path], next)) return false;
    panel.values[path] = typeof next === "object" && next === value ? cloneDialValue(next) : next;
    return true;
  }
  resetValues(panelId) {
    const record = this.records.get(panelId);
    const panel = record?.registration?.panel;
    const defaults = record?.defaults;
    if (!record || !panel || !defaults) return;
    this.writeEditsToVersion(panelId);
    panel.values = cloneDialValue(defaults);
    record.baseValues = cloneDialValue(defaults);
    record.activePresetId = null;
    this.commit(panelId);
  }
  getSpringMode(panelId, path) {
    const mode = this.getTransitionMode(panelId, path);
    if (mode === "easing") return "simple";
    return mode;
  }
  getTransitionMode(panelId, path) {
    const value = this.getPanel(panelId)?.values[path];
    return isValidTransition(value) ? transitionModeOf(value) : "simple";
  }
  getValue(panelId, path) {
    return this.getPanel(panelId)?.values[path];
  }
  getValues(panelId) {
    const revision = this.records.get(panelId)?.revision;
    if (!revision) return EMPTY_VALUES;
    return revision.snapshot ?? (revision.snapshot = { ...revision.values });
  }
  getPanels(kind) {
    if (kind === "panel") return this.standardPanelsSnapshot;
    if (kind === "timeline") return this.timelinePanelsSnapshot;
    return this.panelsSnapshot;
  }
  getPanel(id) {
    return this.records.get(id)?.registration?.panel;
  }
  subscribe(panelId, listener) {
    if (!this.listeners.has(panelId)) {
      this.listeners.set(panelId, /* @__PURE__ */ new Set());
    }
    this.listeners.get(panelId).add(listener);
    return () => {
      const listeners = this.listeners.get(panelId);
      listeners?.delete(listener);
      if (listeners?.size === 0 && !this.getPanel(panelId)) {
        this.listeners.delete(panelId);
      }
    };
  }
  subscribeGlobal(listener) {
    this.globalListeners.add(listener);
    return () => this.globalListeners.delete(listener);
  }
  subscribeActions(panelId, listener) {
    if (!this.actionListeners.has(panelId)) {
      this.actionListeners.set(panelId, /* @__PURE__ */ new Set());
    }
    this.actionListeners.get(panelId).add(listener);
    return () => {
      const listeners = this.actionListeners.get(panelId);
      listeners?.delete(listener);
      if (listeners?.size === 0 && !this.getPanel(panelId)) {
        this.actionListeners.delete(panelId);
      }
    };
  }
  triggerAction(panelId, path) {
    callListeners(this.actionListeners.get(panelId), path);
  }
  saveNewPreset(panelId) {
    const names = [this.getBaseName(panelId), ...this.getPresets(panelId).map((preset) => preset.name)];
    const highest = names.reduce((max, name) => {
      const match = /^(?:V|Version )(\d+)$/.exec(name);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 1);
    return this.savePreset(panelId, `V${highest + 1}`);
  }
  /** Edits made on the selected version go with the new one; the selected version keeps what it held. */
  savePreset(panelId, name) {
    const record = this.records.get(panelId);
    const panel = record?.registration?.panel;
    if (!record || !panel) throw new Error(`Panel ${panelId} not found`);
    const id = `preset-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const preset = {
      id,
      name: this.uniqueVersionName(panelId, name),
      values: cloneDialValue(panel.values)
    };
    record.presets = [...record.presets ?? [], preset];
    record.activePresetId = id;
    this.commit(panelId);
    return id;
  }
  loadPreset(panelId, presetId) {
    const record = this.records.get(panelId);
    const panel = record?.registration?.panel;
    if (!record || !panel) return;
    const preset = (record.presets ?? []).find((p) => p.id === presetId);
    if (!preset) return;
    this.writeEditsToVersion(panelId);
    panel.values = cloneDialValue(preset.values);
    record.activePresetId = presetId;
    this.commit(panelId);
  }
  deletePreset(panelId, presetId) {
    const record = this.records.get(panelId);
    if (!record?.presets) return;
    const index = record.presets.findIndex((p) => p.id === presetId);
    if (index < 0) return;
    const previous = record.presets[index - 1];
    record.presets = record.presets.filter((_, i) => i !== index);
    if (record.activePresetId === presetId) {
      record.activePresetId = previous?.id ?? null;
      const panel = record.registration?.panel;
      const values = previous?.values ?? record.baseValues;
      if (panel && values) panel.values = cloneDialValue(values);
    }
    this.commit(panelId);
  }
  /** Rename a saved version. A null presetId renames the base version. */
  renamePreset(panelId, presetId, name) {
    const trimmed = name.trim();
    const record = this.records.get(panelId);
    if (!trimmed || !record?.revision) return;
    if (presetId === null) {
      record.baseName = this.uniqueVersionName(panelId, trimmed, null);
    } else {
      const presets = record.presets ?? [];
      if (!presets.some((p) => p.id === presetId)) return;
      const unique = this.uniqueVersionName(panelId, trimmed, presetId);
      record.presets = presets.map((p) => p.id === presetId ? { ...p, name: unique } : p);
    }
    this.commit(panelId);
  }
  /** Where a panel's saved versions persist, if they do. */
  getPresetStorage(panelId) {
    const config = this.records.get(panelId)?.persist;
    return config?.presets ? { key: config.key, storage: config.storage } : null;
  }
  /** Display name of the base version (the values before any saved preset). */
  getBaseName(panelId) {
    return this.records.get(panelId)?.baseName ?? "V1";
  }
  getPresets(panelId) {
    return this.records.get(panelId)?.presets ?? [];
  }
  getActivePresetId(panelId) {
    return this.records.get(panelId)?.activePresetId ?? null;
  }
  clearActivePreset(panelId) {
    const record = this.record(panelId);
    const panel = record.registration?.panel;
    this.writeEditsToVersion(panelId);
    if (panel && record.baseValues) panel.values = cloneDialValue(record.baseValues);
    record.activePresetId = null;
    this.commit(panelId);
  }
  /** Whether the visible values differ from what the selected version holds. */
  hasEdits(panelId) {
    const record = this.records.get(panelId);
    const held = this.selectedVersionValues(panelId);
    return !!record?.registration && !!record.revision && !!held && hasChanges(record.revision, held);
  }
  /** The values the panel's config declares, as last registered (or as marked by `markApplied`). Read-only. */
  getDefaults(panelId) {
    return this.records.get(panelId)?.defaults;
  }
  /** Whether the panel was declared with an `id` option, which then names its call site in source. */
  hasExplicitId(panelId) {
    return this.records.get(panelId)?.explicitId ?? false;
  }
  /**
   * Values were written into the panel's source. They become its defaults and the
   * selected version's values, so the panel reads as clean for them and the hot
   * update that follows finds every version already reconciled (its previous
   * default is the new one). Other versions keep what they hold, to switch back
   * to and apply again.
   */
  markApplied(panelId, written, version = this.getActivePresetId(panelId)) {
    const record = this.records.get(panelId);
    const controls = record?.registration?.controls;
    const defaults = record?.defaults;
    if (!record || !controls || !defaults) return;
    const applied = {};
    for (const [path, value] of Object.entries(written)) {
      if (path in defaults && controls.has(path)) applied[path] = cloneDialValue(value);
    }
    record.defaults = { ...defaults, ...applied };
    if (version !== this.getActivePresetId(panelId)) {
      this.commit(panelId);
      return;
    }
    const activeId = record.activePresetId;
    const presets = record.presets;
    if (activeId && presets?.some((preset) => preset.id === activeId)) {
      record.presets = presets.map((preset) => preset.id === activeId ? { ...preset, values: { ...preset.values, ...cloneDialValue(applied) } } : preset);
    } else if (!activeId) {
      if (record.baseValues) record.baseValues = { ...record.baseValues, ...cloneDialValue(applied) };
    }
    this.commit(panelId);
  }
  /** Make the current edits part of the selected version. Leaving a version does this too. */
  keepEdits(panelId) {
    if (this.writeEditsToVersion(panelId)) this.commit(panelId);
  }
  /** `modifier` is whatever is held; only a shortcut declaring exactly it matches. */
  resolveShortcutTarget(key, modifier) {
    return findShortcutTarget(this.sources(), key, modifier);
  }
  resolveScrollOnlyTargets() {
    return findScrollOnlyTargets(this.sources());
  }
  /** The record for an id, made empty when the store has none. */
  record(id) {
    let record = this.records.get(id);
    if (!record) {
      record = { id, retained: false, explicitId: false };
      this.records.set(id, record);
    }
    return record;
  }
  /** Registered panels with their controls, in registration order. */
  *sources() {
    for (const record of this.registered) {
      if (record.registration) yield record.registration;
    }
  }
  /** What the selected version holds. Edits stay in `panel.values` until the version is left,
   * so saving them as a new version leaves this one as it was. */
  selectedVersionValues(panelId) {
    const record = this.records.get(panelId);
    const activeId = record?.activePresetId;
    return activeId ? record?.presets?.find((preset) => preset.id === activeId)?.values : record?.baseValues;
  }
  writeEditsToVersion(panelId) {
    const panel = this.getPanel(panelId);
    const held = this.selectedVersionValues(panelId);
    if (!panel || !held || sameDialValue(panel.values, held)) return false;
    Object.assign(held, cloneDialValue(panel.values));
    return true;
  }
  /** Publish a change: every mutation of panel, preset, or version state ends here,
   * because subscribers learn about all of them from a new snapshot object. */
  commit(panelId, paths) {
    const record = this.records.get(panelId);
    if (record) {
      const panel = record.registration?.panel;
      if (panel) record.revision = publishValues(panel.values, paths);
      this.persistPanel(record, !!paths);
    }
    this.notify(panelId);
  }
  uniqueVersionName(panelId, name, renaming) {
    const taken = new Set(this.getPresets(panelId).filter((preset) => preset.id !== renaming).map((preset) => preset.name));
    if (renaming !== null) taken.add(this.getBaseName(panelId));
    if (!taken.has(name)) return name;
    let suffix = 2;
    while (taken.has(`${name} ${suffix}`)) suffix++;
    return `${name} ${suffix}`;
  }
  /** Reports whether the panel moved to a different storage slot. Leaving `persist`
   * out of the options keeps the current setting; passing it as undefined or false
   * removes it, which is how a host drops the option. */
  configureRetention(record, name, options) {
    const previous = record.persist;
    if (options.retainOnUnmount) record.retained = true;
    record.explicitId = Boolean(options.retainOnUnmount);
    const persistConfig = resolvePersistConfig(record.id, name, options);
    if (persistConfig) {
      record.persist = persistConfig;
      record.retained = true;
      this.persisting.add(record);
      this.storage.listenToOtherTabs(this.handleStorageEvent);
    } else if ("persist" in options) {
      record.persist = void 0;
      this.persisting.delete(record);
    }
    if (options.retainOnUnmount === false && !record.persist) record.retained = false;
    return Boolean(previous && persistConfig && (previous.key !== persistConfig.key || previous.storage !== persistConfig.storage));
  }
  loadPersisted(record) {
    return record.persist ? this.storage.load(record.persist) : null;
  }
  persistPanel(record, edit = false) {
    const values = record.revision?.values;
    if (!record.persist || !values) return;
    this.storage.save(record.persist, {
      values,
      defaults: record.defaults,
      baseValues: record.baseValues,
      presets: record.presets,
      activePresetId: record.activePresetId,
      baseName: record.baseName
    }, edit);
  }
  adoptPersisted(record, persisted) {
    const { registration, defaults } = record;
    if (!registration || !defaults) {
      record.revision = void 0;
      record.baseValues = void 0;
      record.presets = void 0;
      record.activePresetId = void 0;
      record.baseName = void 0;
      return;
    }
    const { panel, controls } = registration;
    panel.values = reconcileValues(defaults, persisted.values ?? {}, controls, persisted.defaults);
    record.baseValues = reconcileValues(defaults, persisted.baseValues ?? {}, controls, persisted.defaults);
    record.presets = reconcilePresets(persisted.presets ?? [], defaults, controls, persisted.defaults);
    record.activePresetId = persisted.activePresetId ?? null;
    if (persisted.baseName) record.baseName = persisted.baseName;
    record.revision = publishValues(panel.values);
    this.notify(record.id);
  }
  notify(panelId) {
    callListeners(this.listeners.get(panelId));
  }
  notifyGlobal() {
    this.panelsSnapshot = [...this.registered].sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity)).flatMap((record) => record.registration?.panel ?? []);
    this.standardPanelsSnapshot = this.panelsSnapshot.filter((panel) => panel.kind !== "timeline");
    this.timelinePanelsSnapshot = this.panelsSnapshot.filter((panel) => panel.kind === "timeline");
    callListeners(this.globalListeners);
  }
};
var DialStore = /* @__PURE__ */ pageSingleton("DialStore", () => new DialStoreClass());
function currentRevision(id) {
  const panel = DialStore.getPanel(id);
  const revision = panel && revisionOf(panel.values);
  return revision?.sequence ? revision : revisionOf(DialStore.getValues(id));
}

// src/store/binding.ts
function serializer() {
  let last;
  return (value, fresh = false) => {
    if (fresh || !last || !Object.is(last.value, value)) {
      let text;
      try {
        text = JSON.stringify(value);
      } catch {
        text = "";
      }
      last = { value, text };
    }
    return last.text;
  };
}
function createPanelBinding(init) {
  return bindPanel(init).binding;
}
function bindPanel(init) {
  const { id } = init;
  let name = init.name;
  let config = init.config;
  let committedConfig = config;
  let options = init.options ?? {};
  let connected = false;
  let stopActions;
  let pushed;
  let cache;
  let resolvedConfig;
  const text = { config: serializer(), shortcuts: serializer(), persist: serializer() };
  function signature(fresh = false) {
    return [name, text.config(config, fresh), text.shortcuts(options.shortcuts, fresh), text.persist(options.persist, fresh)];
  }
  const storeOptions = () => ({
    currentConfig: () => committedConfig,
    retainOnUnmount: init.retainOnUnmount,
    adoptByName: init.adoptByName,
    legacyId: typeof init.legacyId === "function" ? init.legacyId(name) : init.legacyId,
    // Always an explicit key, so removing the option removes persistence.
    persist: options.persist,
    defaultCollapsed: options.defaultCollapsed,
    kind: init.kind
  });
  function stage(next) {
    name = next.name ?? name;
    config = next.config ?? config;
    options = next.options ?? options;
  }
  function read() {
    const revision = currentRevision(id);
    const configText = text.config(config);
    if (!cache || cache.revision !== revision || resolvedConfig !== configText) {
      cache = resolveSnapshot(config, revision, resolvedConfig === configText ? cache : void 0);
      resolvedConfig = configText;
    }
    return cache;
  }
  const binding = {
    id,
    get connected() {
      return connected;
    },
    connect() {
      if (connected) return;
      committedConfig = config;
      DialStore.registerPanel(id, name, config, options.shortcuts, storeOptions());
      connected = true;
      pushed = signature();
      stopActions = DialStore.subscribeActions(id, (action) => options.onAction?.(action));
    },
    disconnect() {
      if (!connected) return;
      connected = false;
      stopActions?.();
      stopActions = void 0;
      DialStore.unregisterPanel(id);
    },
    stage,
    update(next = {}, how = {}) {
      stage(next);
      if (how.force) cache = void 0;
      if (!connected) return;
      committedConfig = config;
      const current = signature(how.force);
      if (!how.force && pushed && current.every((part, index) => part === pushed[index])) return;
      pushed = current;
      DialStore.updatePanel(id, name, config, options.shortcuts ?? {}, storeOptions());
    },
    getValues() {
      return read().values;
    },
    getFlatValues() {
      return DialStore.getValues(id);
    },
    subscribe(listener) {
      return DialStore.subscribe(id, listener);
    },
    setValue(path, value) {
      DialStore.updateValue(id, path, value);
    },
    setValues(values) {
      DialStore.updateValues(id, flattenDialValueUpdates(config, values));
    },
    resetValues() {
      DialStore.resetValues(id);
    },
    setOpen(open) {
      DialStore.setPanelOpen(id, open);
    },
    getOpen() {
      return DialStore.getPanelOpen(id);
    }
  };
  return { binding, read };
}

export {
  decimalsForStep,
  cleanNumber,
  roundValue,
  anchors,
  vectorLabel,
  vectorUnit,
  bounds,
  stepAngle,
  normalizeControl,
  clamp,
  rgbToColor,
  colorToRgb,
  fitGamut,
  maxChroma,
  colorFormat,
  formatColor,
  parseColor,
  parseGradient,
  rampCSS,
  gradientCSS,
  PAD_GRID_DIVISIONS,
  padGridIntersection,
  resolvePadAxis,
  snapPadAxis,
  normalizePadValue,
  padValueFromPoint,
  padValueFromKey,
  pathSize,
  parsePath,
  toPathString,
  defaultPath,
  pageSingleton,
  warnOnce,
  callListeners,
  isSpringConfigValue,
  isEasingConfigValue,
  SPRING_DEFAULTS,
  isPhysicsSpring,
  transitionModeOf,
  isHexColor,
  formatLabel,
  inferStep,
  isLeafConfigValue,
  cloneDialValue,
  sameDialValue,
  revisionOf,
  editedPaths,
  overwritten,
  hasChanges,
  resolveDialValues,
  flattenDialValueUpdates,
  DialStore,
  currentRevision,
  createPanelBinding,
  bindPanel
};
//# sourceMappingURL=chunk-QAZGWQHD.js.map