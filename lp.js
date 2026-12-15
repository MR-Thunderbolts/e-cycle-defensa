/* Liquid Pixel para las pantallas de la defensa. Misma matemática del estándar v7 (grilla viva, onda de energía,
   estados reposo / clasificando / trazando / educando) y de src/components/ui/LiquidPixel/engine.ts.
   Escrito para el navegador de la Flip 2 (Chrome 69): sin ?. ni ??, sin ctx.roundRect, sin campos de clase. */
(function () {
  'use strict';
  var PAL = ['#121212', '#0d2621', '#004D40', '#0c8b6f', '#19B99A', '#1DE9B6'];
  var RGB = PAL.map(function (h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; });
  function col(l) {
    l = Math.max(0, Math.min(5, l));
    var a = Math.floor(l), b = Math.min(5, a + 1), f = l - a, p = RGB[a], q = RGB[b];
    return 'rgb(' + ((p[0] + (q[0] - p[0]) * f) | 0) + ',' + ((p[1] + (q[1] - p[1]) * f) | 0) + ',' + ((p[2] + (q[2] - p[2]) * f) | 0) + ')';
  }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function vn(x, y) { var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(i * 57 + j * 131), b = hash((i + 1) * 57 + j * 131), cc = hash(i * 57 + (j + 1) * 131), dd = hash((i + 1) * 57 + (j + 1) * 131);
    return a + (b - a) * fx + (cc - a) * fy + (a - b - cc + dd) * fx * fy; }
  function inout(x) { return x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  /** Cuadrado redondeado con arcTo (ctx.roundRect no existe en Chrome 69). */
  function cell(x, px, py, s, r) {
    x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + s, py, px + s, py + s, r); x.arcTo(px + s, py + s, px, py + s, r);
    x.arcTo(px, py + s, px, py, r); x.arcTo(px, py, px + s, py, r); x.fill();
  }

  /* Fuente de píxeles 5×7 para los números que arman las celdas. */
  var FONT = {
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    ',': ['00', '00', '00', '00', '00', '01', '10'], '.': ['0', '0', '0', '0', '0', '0', '1'], ' ': ['00', '00', '00', '00', '00', '00', '00'],
    '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'], '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
    'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], 'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    '$': ['00100', '01111', '10100', '01110', '00101', '11110', '00100'], 'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001']
  };
  function textWidth(s) { var w = 0; for (var i = 0; i < s.length; i++) w += (FONT[s[i]] || FONT[' '])[0].length + 1; return w - 1; }

  function LP(cv, cols) {
    this.cv = cv; this.ctx = cv.getContext('2d'); this.cols = cols; this.st = 'reposo'; this.dim = 1; this.energy = 1;
    this.fade = 'none'; this.mask = null; this.maskDim = 0.4; this.seed = hash(cols * 7) * 100; this.lite = false; this.dprMax = 2; this.W = 1; this.H = 1;
    this.lum = new Float32Array(1);
  }
  LP.prototype.size = function (w, h) {
    var dpr = this.lite ? 1 : Math.min(this.dprMax, window.devicePixelRatio || 1); // dprMax lo fija el nivel de calidad
    this.W = Math.max(1, (w * dpr) | 0); this.H = Math.max(1, (h * dpr) | 0);
    this.cv.width = this.W; this.cv.height = this.H; this.cs = this.W / this.cols; this.rows = Math.ceil(this.H / this.cs);
    var old = this.lum; this.lum = new Float32Array(this.cols * this.rows);
    if (old.length === this.lum.length) this.lum.set(old);
    if (this.maskFn) this.setMask(this.maskFn);
  };
  /** fn(cols, rows) → Float32Array con -1 donde manda el campo y 0..1 donde la celda se fija (números, gráficos). */
  LP.prototype.setMask = function (fn) {
    var nu = fn ? fn(this.cols, this.rows) : null, c = this.cols, r = this.rows, n = c * r;
    /* Reorganización líquida: cada celda pasa de la máscara anterior a la nueva cuando la alcanza un frente de ruido,
       así las cifras y diagramas se arman (y se desarman) sin cortes, dentro de la misma lámina. */
    if (fn !== this.maskFn || !this.mdel || this.mdel.length !== n) {
      this.prev = this.mask && this.mask.length === n ? this.mask : (this.prev && this.prev.length === n ? this.prev : null);
      var sd = Math.random() * 40, ox = 0.2 + 0.6 * hash(sd), oy = 0.2 + 0.6 * hash(sd + 1), d = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        var u = (i % c) / c, v = Math.floor(i / c) / r, w = vn(u * 5 + sd, v * 5 - sd);
        d[i] = Math.sqrt((u - ox) * (u - ox) + (v - oy) * (v - oy) * 0.6) * 1.5 + w * 0.5;
      }
      this.mdel = d; this.mt0 = this.tl || 0;
    }
    this.maskFn = fn || null; this.mask = nu;
  };
  LP.blank = function (c, r) { var m = new Float32Array(c * r); for (var i = 0; i < m.length; i++) m[i] = -1; return m; };
  /** Escribe texto en la máscara, centrado en (cx, cy) en celdas, con escala entera. */
  LP.text = function (m, c, r, s, cx, cy, sc, lit) {
    sc = sc || 1; var w = textWidth(s) * sc, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - 3.5 * sc);
    for (var i = 0; i < s.length; i++) {
      var g = FONT[s[i]] || FONT[' '];
      for (var y = 0; y < 7; y++) for (var x = 0; x < g[0].length; x++) if (g[y][x] === '1')
        for (var a = 0; a < sc; a++) for (var b = 0; b < sc; b++) {
          var q = x0 + x * sc + b, rr = y0 + y * sc + a;
          if (q >= 0 && q < c && rr >= 0 && rr < r) m[rr * c + q] = lit === undefined ? 1 : lit;
        }
      x0 += (g[0].length + 1) * sc;
    }
    return m;
  };
  LP.textWidth = textWidth;

  LP.prototype.field = function (u, v, t) {
    var A = this.H / this.W, S = this.seed, k, s = 0;
    function g(x, y, cx, cy, r) { return Math.exp(-((x - cx) * (x - cx) + (y - cy) * (y - cy)) / (r * r)); }
    if (this.st === 'reposo') {
      var a = 0, b = 0;
      for (k = 0; k < 3; k++) a += g(u, v, 0.5 + 0.38 * Math.sin(t * 0.07 + k * 2.1 + S), A * (0.5 + 0.36 * Math.cos(t * 0.055 + k * 1.7)), 0.2);
      for (k = 0; k < 5; k++) b += g(u, v, 0.5 + 0.45 * Math.sin(t * 0.16 + k * 1.3 + S * 2), A * (0.5 + 0.42 * Math.sin(t * 0.12 + k * 2.4)), 0.07);
      var ev = Math.floor(t / 5.5), ph = t - ev * 5.5, ex = 0.15 + 0.7 * hash(ev * 13 + 3), ey = A * (0.15 + 0.7 * hash(ev * 29 + 7));
      var e = g(u, v, ex, ey, 0.06) * Math.sin(Math.min(1, ph / 3) * Math.PI);
      return (Math.min(1, a * 0.62) * 0.75 + b * 0.3 + e * 0.8) * this.dim - 0.08;
    }
    if (this.st === 'clasificando') {
      var C = [[0.25, 0.42], [0.52, 0.36], [0.78, 0.46]], cyc = (t % 7) / 7, gat = inout(Math.min(1, cyc * 3)) * (1 - inout(Math.max(0, (cyc - 0.72) * 3.6)));
      for (k = 0; k < 18; k++) {
        var h0 = hash(k * 3 + 1), h1 = hash(k * 5 + 2), c = C[k % 3];
        s += g(u, v, h0 * (1 - gat) + (c[0] + 0.05 * Math.sin(t * 0.8 + k)) * gat, A * (h1 * (1 - gat) + (c[1] + 0.05 * Math.cos(t * 0.7 + k)) * gat), 0.045);
      }
      return Math.min(1, s) * this.dim;
    }
    if (this.st === 'trazando') {
      for (k = 0; k < 8; k++) { var p = (t * 0.07 + k * 0.022) % 1; s += g(u, v, 0.08 + 0.84 * p, A * (0.42 + 0.16 * Math.sin(p * 7 + S)), 0.05) * (1 - k * 0.08); }
      return Math.min(1, s * 1.1) * this.dim;
    }
    // educando: el líquido sube y baja dentro de un rectángulo (un aparato) al centro
    var X = u * this.W, Y = v * this.W, hg = this.H * 0.6, wd = hg * 0.5, cx = this.W * 0.5, cy = this.H * 0.46, dx = Math.abs(X - cx), dy = Math.abs(Y - cy), ed = this.cs * 1.05;
    if (dx < wd / 2 && dy < hg / 2) {
      if (dx > wd / 2 - ed || dy > hg / 2 - ed) return 0.95 * this.dim;
      var fill = 0.15 + 0.75 * (0.5 - 0.5 * Math.cos(t * 0.45)), sy = cy + hg / 2 - fill * hg + this.cs * 0.6 * Math.sin(X / this.cs * 0.9 + t * 2.2);
      return (Y > sy ? 0.82 + 0.14 * Math.sin(X * 0.05 + Y * 0.04 + t * 3) : 0.2) * this.dim;
    }
    return 0.1;
  };
  LP.prototype.frame = function (t, dt) {
    var x = this.ctx, c = this.cs, k = 1 - Math.exp(-dt / (this.st === 'trazando' ? 0.7 : 0.35)), EW = this.energy, m = this.mask;
    x.fillStyle = '#121212'; x.fillRect(0, 0, this.W, this.H);
    this.tl = t; var mT = t - (this.mt0 || 0), pv = this.prev, md = this.mdel;
    if (pv && md && mT > 2.2) pv = this.prev = null;
    for (var r = 0; r < this.rows; r++) for (var q = 0; q < this.cols; q++) {
      var i = r * this.cols + q, u = (q + 0.5) / this.cols, v = (r + 0.5) * c / this.W, f;
      var mk = m ? m[i] : -1;
      if (md && md.length === this.lum.length && mT < md[i]) mk = pv ? pv[i] : -1; // aún no llega el frente
      if (mk >= 2) { var w = Math.sin(6.2832 * (t * 0.45 - (mk - 2) * 2)); f = 0.3 + 0.62 * Math.pow(Math.max(0, w), 3); } // cadena: la energía la recorre
      else if (mk >= 0) f = mk > 0.5 ? mk * (0.92 + 0.08 * Math.sin(t * 1.3 + q * 0.31 + r * 0.23)) : mk;
      else {
        f = this.field(u, v, t); f = Math.max(0, Math.min(1, (f - 0.12) / 0.88));
        if (m) f *= this.maskDim;
        if (this.fade === 'center') f *= smooth(0.1, 0.42, Math.sqrt(Math.pow(u - 0.5, 2) + Math.pow((r + 0.5) / this.rows - 0.5, 2) * 0.5));
      }
      this.lum[i] += (f * 5 - this.lum[i]) * k;
      var l = this.lum[i], e = EW * (0.5 + 0.5 * Math.sin(q * 0.42 + r * 0.27 - t * 1.1 + Math.sin(t * 0.23 + r * 0.15) * 1.6));
      if (mk < 0 && this.fade === 'center') e *= 0.6;
      if (mk >= 0 && mk < 2) e *= 0.5;
      var s = c * 0.9 * Math.min(1, 0.4 + 0.22 * e + 0.38 * Math.min(1, l / 5 * 1.25));
      x.fillStyle = col(Math.max(l, e * 0.55));
      if (this.lite) x.fillRect(q * c + (c - s) / 2, r * c + (c - s) / 2, s, s);
      else cell(x, q * c + (c - s) / 2, r * c + (c - s) / 2, s, s * 0.22);
    }
  };

  window.ECLP = { LP: LP, col: col, hash: hash, inout: inout, smooth: smooth, cell: cell };
})();
