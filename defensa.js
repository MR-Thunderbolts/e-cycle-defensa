/* Pantallas de la defensa: deck (proyector), Flip vertical (QR) y Flip horizontal (branding), sincronizadas por
   consulta REST a Supabase cada segundo. Sin inicio de sesión. Pensado para Chrome 69 (Samsung Flip 2, Tizen 5). */
(function () {
  'use strict';
  var D = window.EC_DATOS, M = window.EC_MOMENTOS, SEC = window.EC_SECCIONES, F = window.EC_FINANZAS, L = window.ECLP;
  var LP = L.LP, cell = L.cell, col = L.col, hash = L.hash, inout = L.inout;
  var SB = 'https://iuywmhzzqmbwpynvtmha.supabase.co', KEY = 'sb_publishable_R6-qFNxQ7Z9IYV-EerIM0A_JcMgJ6CL';
  var qs = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (kv) { var p = kv.split('='); qs[decodeURIComponent(p[0])] = p.length > 1 ? decodeURIComponent(p[1]) : ''; } });
  var VIEW = qs.p || window.EC_DEFAULT_VIEW || 'menu', LOCAL = 'local' in qs || location.protocol === 'file:' || /claude|anthropic|usercontent/.test(location.hostname);
  var RED = window.EC_RED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || qs.q === 'quieto';
  var WAVE_T = 1.7;
  var UNA = 'una' in qs || !!window.EC_UNA, FHQR = UNA || 'qr' in qs; // ?una: sala con proyector + una Flip horizontal; ?qr: QR a la app en la Flip horizontal
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function secOf(m) { for (var i = 0; i < SEC.length; i++) if (SEC[i].m.indexOf(m) >= 0) return i; return 0; }
  function logoSvg() {
    return '<svg viewBox="' + D.logo.vb + '" style="width:100%;display:block">' + D.logo.p.map(function (p) {
      return '<path fill="' + ({ sb: '#19B99A', sd: '#1DE9B6', wm: '#F5F4EB' })[p[0]] + '" d="' + p[1] + '"/>';
    }).join('') + '</svg>';
  }
  function txt(v, o) {
    var d = 0, h = '';
    function line(cls, val, sz) { var r = '<div class="' + cls + ' rv" style="font-size:' + sz + 'px;animation-delay:' + d.toFixed(2) + 's">' + esc(val).replace(/ (\S+)$/, '\u00a0$1') + '</div>'; d += 0.12; return r; }
    if (v[0]) h += line('ey', v[0], o.ey); if (v[1]) h += line('h', v[1], o.h); if (v[2]) h += line('s', v[2], o.s);
    return '<div class="tx" style="left:' + o.l + 'px;' + (o.b != null ? 'bottom:' + o.b + 'px' : 'top:' + o.t + 'px') + ';width:' + o.w + 'px;' + (o.c ? 'text-align:center;' : '') + '">' + h + '</div>';
  }
  /** Cambia el contenido de un hueco: lo viejo se borra en pasos de celda y lo nuevo se escribe igual. */
  function swap(slot, html, first) {
    var old = slot.firstElementChild;
    function put() { slot.innerHTML = html; }
    if (!old || first || RED) { put(); return; }
    old.classList.add('out'); setTimeout(put, 340);
  }

  /* ---------- pantallas ---------- */
  var KIND = { deck: { N: [1600, 1200], cols: 40 }, fv: { N: [1080, 1920], cols: 20 }, fh: { N: [1920, 1080], cols: 44 } };
  var screens = [], minis = [], logos = [];
  function Screen(host, kind) {
    var k = KIND[kind], s = this;
    s.kind = kind; s.N = k.N; s.host = host; s.sec = -1; s.m = -1; s.v = +(qs.v || 1);
    host.innerHTML = '<div class="box"><canvas class="bg"></canvas><div class="stg"></div><canvas class="wv"></canvas></div>';
    s.box = host.firstChild; s.bg = s.box.querySelector('.bg'); s.stg = s.box.querySelector('.stg'); s.wv = s.box.querySelector('.wv');
    s.stg.style.width = s.N[0] + 'px'; s.stg.style.height = s.N[1] + 'px';
    s.lay = document.createElement('div'); s.lay.className = 'lay'; s.stg.appendChild(s.lay);
    s.lp = new LP(s.bg, k.cols); s.lp.seed = hash(k.cols * 7) * 100;
    screens.push(s);
  }
  Screen.prototype.fit = function () {
    var W = this.host.clientWidth, H = this.host.clientHeight, sc = Math.min(W / this.N[0], H / this.N[1]);
    var w = Math.round(this.N[0] * sc), h = Math.round(this.N[1] * sc);
    var b = this.box.style; b.width = w + 'px'; b.height = h + 'px'; b.left = Math.round((W - w) / 2) + 'px'; b.top = Math.round((H - h) / 2) + 'px';
    this.scale = sc; this.stg.style.transform = 'scale(' + sc + ')'; this.lp.size(w, h);
  };
  Screen.prototype.skip = function () { var c = this.qrCard; return this.kind === 'fv' && c && c.style.display !== 'none' && !c.entra ? [72, 1460, 936, 400] : null; };

  /* Ruido líquido (fbm con deformación de dominio): el frente de la gota nunca es un círculo. */
  function hs(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function sm(t) { return t * t * (3 - 2 * t); }
  function vn(x, y) { var i = Math.floor(x), j = Math.floor(y), fx = sm(x - i), fy = sm(y - j), a = hs(i, j), b = hs(i + 1, j), c = hs(i, j + 1), d = hs(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
  function fbm(x, y) { return vn(x, y) * 0.57 + vn(x * 2.03 + 5.1, y * 2.03 - 1.7) * 0.29 + vn(x * 4.01 - 3.3, y * 4.01 + 2.9) * 0.14; }
  function flow(x, y, t) { var wx = fbm(x + t * 0.07, y - t * 0.05), wy = fbm(x + 5.2 - t * 0.04, y + 1.3 + t * 0.06); return fbm(x + 1.7 * wx + t * 0.05, y + 1.7 * wy - t * 0.03); }

  /* Transición entre secciones · Gota: una gota cae y se abre como tinta, cubre lo viejo celda a celda,
     cambia la sección y se escurre en el mismo orden dejando lo nuevo. Dos gotitas se adelantan y se funden. */
  var GOTA_T = 2.6, gseed = 0;
  function wave(scr, build) {
    if (scr.wOld && scr.wOld.parentNode) { scr.wOld.parentNode.removeChild(scr.wOld); stopIn(scr.wOld); }
    if (scr.lay) scr.lay.style.visibility = '';
    var old = scr.lay, nu = document.createElement('div'); nu.className = 'lay'; build(nu); scr.wOld = old;
    if (RED || scr.sec < 0) { old.parentNode.removeChild(old); scr.stg.insertBefore(nu, scr.stg.firstChild); scr.lay = nu; if (scr.onGota) { var h = scr.onGota; scr.onGota = null; h(null); } return; }
    var cv = scr.wv, W = scr.N[0], H = scr.N[1], dpr = scr.lp.lite ? 1 : Math.min(scr.lp.dprMax, window.devicePixelRatio || 1);
    cv.width = (W * scr.scale * dpr) | 0; cv.height = (H * scr.scale * dpr) | 0;
    var x = cv.getContext('2d'), cols = scr.lp.cols, c = cv.width / cols, rows = Math.ceil(cv.height / c), sk = scr.skip(), k2 = cv.width / W;
    var a = cv.width / cv.height, seed = (gseed += 3.7), ox = 0.3 + 0.4 * hs(seed, 1), oy = 0.35 + 0.3 * hs(seed, 2);
    var D = new Float32Array(cols * rows), mx = 0;
    for (var r0 = 0; r0 < rows; r0++) for (var q0 = 0; q0 < cols; q0++) {
      var u = (q0 + 0.5) / cols, v = (r0 + 0.5) / rows;
      var d = Math.sqrt((u - ox) * (u - ox) * a * a + (v - oy) * (v - oy));
      var s1 = Math.sqrt((u - ox - 0.28) * (u - ox - 0.28) * a * a + (v - oy + 0.22) * (v - oy + 0.22)), s2 = Math.sqrt((u - ox + 0.22) * (u - ox + 0.22) * a * a + (v - oy - 0.25) * (v - oy - 0.25));
      d = Math.min(d, 0.12 + s1 * 1.2, 0.2 + s2 * 1.25) + (flow(u * 2.6 + seed, v * 2.6, seed) - 0.5) * 0.42;
      D[r0 * cols + q0] = d; if (d > mx) mx = d;
    }
    for (var i0 = 0; i0 < D.length; i0++) D[i0] = Math.max(0, D[i0] / mx);
    scr.stg.insertBefore(nu, scr.stg.firstChild); nu.style.visibility = 'hidden';
    var t0 = performance.now(), swapped = false;
    if (scr.onGota) { var hk = scr.onGota; scr.onGota = null; hk({ t0: t0, D: D, cols: cols, rows: rows, cs: W / cols }); }
    function f(now) {
      var t = (now - t0) / 1000, p = t / GOTA_T, ph = p < 0.5 ? p * 2 : (p - 0.5) * 2;
      if (!swapped && p >= 0.5) { swapped = true; nu.style.visibility = ''; scr.lay = nu; if (old.parentNode) old.parentNode.removeChild(old); stopIn(old); }
      x.clearRect(0, 0, cv.width, cv.height);
      for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) {
        var cx = q * c + c / 2, cy = r * c + c / 2;
        if (sk && cx > sk[0] * k2 && cx < (sk[0] + sk[2]) * k2 && cy > sk[1] * k2 && cy < (sk[1] + sk[3]) * k2) continue;
        var dd = D[r * cols + q], s0 = (ph * 1.5 - dd * 0.9) / 0.6;
        var cov = p < 0.5 ? Math.min(1, Math.max(0, s0)) : 1 - Math.min(1, Math.max(0, s0));
        if (cov <= 0.02) continue;
        var e = sm(cov), lvl = 1.7 + 0.6 * e + 2.4 * Math.sin(Math.PI * Math.min(1, e * 1.15)) + 1.1 * (vn(q * 0.45 + t * 0.8, r * 0.45 - t * 0.5) - 0.5);
        x.fillStyle = 'rgba(18,18,18,' + Math.min(1, e * 1.15).toFixed(3) + ')'; x.fillRect(q * c, r * c, c + 0.5, c + 0.5);
        var s = c * 0.92 * e; x.fillStyle = col(lvl); cell(x, cx - s / 2, cy - s / 2, s, s * 0.22);
      }
      if (p < 1) requestAnimationFrame(f);
      else { x.clearRect(0, 0, cv.width, cv.height); if (!swapped) { nu.style.visibility = ''; scr.lay = nu; if (old.parentNode) old.parentNode.removeChild(old); stopIn(old); } }
    }
    requestAnimationFrame(f);
  }
  function stopIn(el) {
    logos = logos.filter(function (l) { if (el.contains(l.el)) { l.stop(); return false; } return true; });
    minis = minis.filter(function (m) { return !el.contains(m.cv); });
  }

  /* ---------- QR on-brand: módulos claros sobre la superficie oscura, armados con las celdas del Liquid Pixel ----------
     Código invertido (claro sobre oscuro): lo leen la cámara de iPhone y Google Lens. Con ?qrclaro vuelve a oscuro sobre claro. */
  var QR_CLARO = /[?&]qrclaro/.test(location.search);
  var QBG = QR_CLARO ? '#F5F4EB' : '#121212', QHOLE = QR_CLARO ? '#F5F4EB' : '#121212';
  function qcol(l) { return QR_CLARO ? (l > 4.6 ? '#004D40' : '#0d2621') : col(l); }
  function qrCanvas(m, S, label) {
    var n = m.length, q = 2, N = n + q * 2, ms = S / N, cv = document.createElement('canvas'), dpr = 2;
    cv.width = S * dpr; cv.height = S * dpr; cv.style.width = S + 'px'; cv.style.height = S + 'px';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label);
    var x = cv.getContext('2d'); x.scale(dpr, dpr);
    var c0 = Math.floor(n / 2), hole = n > 33 ? 5 : 4; // celdas libres al centro para el isotipo
    function eye(r, c) { return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7); }
    function inHole(r, c) { return Math.abs(r - c0) <= hole && Math.abs(c - c0) <= hole; }
    cv.mods = []; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c] === '1' && !eye(r, c) && !inHole(r, c)) cv.mods.push([r, c]);
    cv.t = 0; cv.eyeK = 1;
    /** Nivel de cada módulo: brillo alto siempre (para que se lea), con un flujo lento que lo recorre. */
    function lvl(r, c, t) { return 4.35 + 0.65 * flow(c * 0.13, r * 0.13, t * 0.6); }
    cv.draw = function (upto) {
      var t = cv.t; x.clearRect(0, 0, S, S);
      x.fillStyle = QBG; cell(x, 0, 0, S, ms * 1.4);
      var lim = upto == null ? cv.mods.length : upto;
      var rv = cv.rev, rt = cv.rt;
      /* rampa de encendido: de apagado a su nivel, pasando por un destello (como las celdas de la gota) */
      function ramp(d) { if (d == null) return 0; var k = Math.max(0, Math.min(1, (rt - d) / 0.45)); return k * k * (3 - 2 * k); }
      for (var i = 0; i < lim; i++) {
        var p = cv.mods[i], sz = ms * 0.92, L = lvl(p[0], p[1], t);
        if (rv) { var e = ramp(cv.del && cv.del[i]); if (e <= 0.01) continue; sz *= 0.6 + 0.4 * e; L = Math.min(5, 1.2 + (L - 1.2) * e + 1.1 * Math.sin(Math.PI * e)); }
        x.fillStyle = qcol(L); cell(x, (p[1] + q) * ms + (ms - sz) / 2, (p[0] + q) * ms + (ms - sz) / 2, sz, sz * 0.3);
      }
      var ek = cv.eyeK;
      [[0, 0], [0, n - 7], [n - 7, 0]].forEach(function (e, j) {
        var X = (e[1] + q) * ms, Y = (e[0] + q) * ms, L = lvl(e[0] + 3, e[1] + 3, t + j);
        x.globalAlpha = rv ? ramp(cv.eyeDel && cv.eyeDel[j]) : ek;
        x.fillStyle = qcol(L); cell(x, X, Y, 7 * ms, ms * 0.9);
        x.fillStyle = QBG; cell(x, X + ms, Y + ms, 5 * ms, ms * 0.6);
        x.fillStyle = qcol(Math.min(5, L + 0.3)); cell(x, X + 2 * ms, Y + 2 * ms, 3 * ms, ms * 0.45);
        x.globalAlpha = 1;
      });
      // isotipo de la marca al centro
      var iw = (hole * 2 + 1) * ms * 0.78, sc = iw / 49.5057, ox = (c0 + q + 0.5) * ms - iw / 2, oy = (c0 + q + 0.5) * ms - 47.8554 * sc / 2;
      x.save(); x.globalAlpha = rv ? ramp(cv.isoDel) : ek; x.translate(ox, oy); x.scale(sc, sc);
      D.iso.forEach(function (d, i) { x.fillStyle = QR_CLARO ? (i === 0 ? '#004D40' : '#19B99A') : (i === 0 ? '#F5F4EB' : '#1DE9B6'); x.fill(new Path2D(d)); });
      x.restore(); x.globalAlpha = 1;
    };
    cv.draw();
    /* Respira: el color de los módulos fluye despacio (forma y posición fijas, así el código se sigue leyendo). */
    if (!RED) {
      var last = 0;
      (function idle(now) {
        if (!cv.isConnected && last) return;
        if (!cv.busy && now - last > 66) { cv.t = now / 1000; cv.draw(); last = now; }
        requestAnimationFrame(idle);
      })(0);
    }
    return cv;
  }
  /** El código se enciende en su lugar, módulo a módulo, con la rampa de luminancia del Liquid Pixel.
      Con la gota (g): cada módulo se enciende justo cuando la gota se escurre de su celda, así el QR queda
      donde el líquido se retira. Sin gota: un frente de ruido líquido que nace en un punto al azar del código. */
  function reveal(scr, cv, g, card) {
    card = card || scr.qrCard;
    if (RED || !cv.mods) { card.entra = false; card.style.visibility = ''; cv.rev = null; cv.busy = false; cv.draw(); return; }
    var n = cv.qn, sr = scr.stg.getBoundingClientRect(), wr = cv.getBoundingClientRect(), k = sr.width / scr.N[0];
    var ox = (wr.left - sr.left) / k, oy = (wr.top - sr.top) / k, ms = wr.width / k / (n + 4), seed = Math.random() * 50, fo = [hash(seed), hash(seed + 3)];
    function when(r, c) { // segundos desde t0 en que se enciende la celda (r, c) del código
      var u = c / n, v = r / n, j = fbm(u * 4 + seed, v * 4) * 0.25;
      if (!g) { var d = Math.sqrt((u - fo[0]) * (u - fo[0]) + (v - fo[1]) * (v - fo[1])); return 0.1 + d * 1.0 + j * 1.6; }
      var X = ox + (c + 2.5) * ms, Y = oy + (r + 2.5) * ms, q = Math.min(g.cols - 1, Math.max(0, Math.floor(X / g.cs))), rr = Math.min(g.rows - 1, Math.max(0, Math.floor(Y / g.cs)));
      return GOTA_T * (0.5 + 0.3 * g.D[rr * g.cols + q]) + 0.12 + j; // inicio del escurrimiento en esa celda + un respiro
    }
    cv.del = cv.mods.map(function (p) { return when(p[0], p[1]); });
    cv.eyeDel = [[3, 3], [3, n - 4], [n - 4, 3]].map(function (e) { return when(e[0], e[1]) + 0.15; });
    cv.isoDel = when(n >> 1, n >> 1) + 0.25;
    var t0 = g ? g.t0 : performance.now(), end = Math.max.apply(null, cv.del.concat(cv.eyeDel, [cv.isoDel])) + 0.6, tok = {};
    cv.rev = tok; cv.busy = true; cv.rt = 0; cv.draw();
    if (!g) { card.entra = false; card.style.visibility = ''; }
    (function f(now) {
      if (cv.rev !== tok) return;
      var t = (now - t0) / 1000;
      if (card.entra && t >= GOTA_T * 0.5) { card.entra = false; card.style.visibility = ''; } // aparece bajo la gota, al cambiar de sección
      cv.t = now / 1000; cv.rt = t; cv.draw();
      if (t < end) requestAnimationFrame(f); else { cv.rev = null; cv.busy = false; cv.draw(); }
    })(performance.now());
  }
  function qrCard(m, S, label, title, url, style) {
    var w = document.createElement('div'); w.className = 'qrc'; w.setAttribute('style', style);
    var cv = qrCanvas(m, S, label); cv.qn = m.length; w.appendChild(cv);
    if (title) w.insertAdjacentHTML('beforeend', '<div class="qt"><b>' + esc(title) + '</b><small>' + esc(url) + '</small></div>');
    w.qr = cv; return w;
  }

  /* ---------- piezas visuales ---------- */
  function mini(host, st, cols) {
    var cv = document.createElement('canvas'); host.appendChild(cv);
    var lp = new LP(cv, cols); lp.st = st; lp.energy = 0.7; lp.seed = cols * 3 + st.length;
    minis.push({ cv: cv, lp: lp, w: 0 });
  }
  function principios(lay, big) {
    var P = [['clasificando', 'Clasificar', 'Hoy: la categoría al declarar.'], ['trazando', 'Trazar', 'Cada paso del aparato queda registrado.'], ['educando', 'Educar', 'Informar, ayudar y apoyar al vecino.']];
    var g = document.createElement('div'); g.className = 'pr' + (big ? ' big' : '');
    g.innerHTML = P.map(function (p, i) { return '<div class="pc rvv" style="animation-delay:' + (i * 0.35) + 's"><div class="pcv"></div><b>' + p[1] + '</b><span>' + p[2] + '</span></div>'; }).join('');
    lay.appendChild(g);
    [].forEach.call(g.querySelectorAll('.pcv'), function (h, i) { mini(h, P[i][0], 12); });
    return g;
  }
  function chartInversion() {
    var max = 6.6, rows = F.inversion.map(function (r, i) {
      var w = Math.max(6, r[1] / max * 470);
      return '<div class="ir"><span>' + esc(r[0]) + '</span><div class="bar"><i style="width:' + w + 'px;animation-delay:' + (0.3 + i * 0.25) + 's"></i><em>$' + (r[1] < 1 ? Math.round(r[1] * 1000) + ' mil' : String(r[1]).replace('.', ',') + '\u00a0M') + '</em></div></div>';
    }).join('');
    return '<div class="ch inv"><div class="cht">¿En qué se usan los ≈ $7 M?</div>' + rows + '</div>';
  }
  function chartPayback(W, H) {
    var months = 36, inv = F.total, mg = F.margenMes, lo = -inv, hi = months * mg - inv, pad = 34, cw = (W - pad) / months, zy = H * hi / (hi - lo);
    var cells = '';
    for (var i = 1; i <= months; i++) {
      var v = -inv + i * mg, y = v >= 0 ? zy - v / hi * zy : zy, h = Math.abs(v) / (v >= 0 ? hi : -lo) * (v >= 0 ? zy : H - zy);
      cells += '<rect x="' + (pad + (i - 1) * cw + cw * 0.12).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (cw * 0.76).toFixed(1) + '" height="' + Math.max(2, h).toFixed(1) + '" rx="' + (cw * 0.18).toFixed(1) + '" fill="' + (v >= 0 ? '#1DE9B6' : (i % 6 ? '#0c4d40' : '#0c8b6f')) + '" style="animation-delay:' + (0.4 + i * 0.035).toFixed(2) + 's"/>';
    }
    var x28 = pad + (F.mesesPayback - 0.5) * cw;
    return '<div class="ch pb"><div class="cht">¿Cuándo se recupera?</div><svg viewBox="0 0 ' + W + ' ' + (H + 50) + '" width="' + W + '" height="' + (H + 50) + '">' + cells +
      '<line x1="' + pad + '" x2="' + W + '" y1="' + zy + '" y2="' + zy + '" stroke="#9aa39f" stroke-width="2"/>' +
      '<text x="0" y="' + (zy + 8) + '" fill="#9aa39f" font-size="22">0</text><text x="0" y="' + (H - 4) + '" fill="#9aa39f" font-size="22">−7</text>' +
      '<line x1="' + x28 + '" x2="' + x28 + '" y1="0" y2="' + H + '" stroke="#1DE9B6" stroke-width="2" stroke-dasharray="6 8"/>' +
      '<text x="' + (x28 - 12) + '" y="34" fill="#1DE9B6" font-size="28" font-weight="800" text-anchor="end">≈ 28 meses</text>' +
      '<text x="' + pad + '" y="' + (H + 40) + '" fill="#9aa39f" font-size="22">mes 1</text><text x="' + W + '" y="' + (H + 40) + '" fill="#9aa39f" font-size="22" text-anchor="end">mes 36</text></svg>' +
      '<div class="chn">Saldo acumulado en millones, con 1 sistema de gestión (12 UF) y 1 operador (4 UF). Precio sin validar con clientes.</div></div>';
  }
  function maskUnit(lp, parte, cx, cy) {
    lp.setMask(function (c, r) {
      var m = LP.blank(c, r), x0 = Math.round(cx * c) - 5, y0 = Math.round(cy * r) - 5;
      for (var i = 0; i < 100; i++) {
        var q = x0 + (i % 10), rr = y0 + 9 - Math.floor(i / 10); if (q < 0 || q >= c || rr < 0 || rr >= r) continue;
        m[rr * c + q] = parte == null ? 0.3 : i < Math.floor(parte) ? 1 : i < parte ? 0.62 : 0.42;
      }
      return m;
    });
  }
  function maskMetas(lp, x0f, base, maxRows) {
    var metas = [3, 5, 16, 45];
    lp.setMask(function (c, r) {
      var m = LP.blank(c, r), x0 = Math.round(x0f * c), b = Math.round(base * r);
      metas.forEach(function (p, i) {
        var h = Math.max(1, Math.round(p / 45 * maxRows));
        for (var y = 0; y < h; y++) for (var k = 0; k < 2; k++) { var q = x0 + i * 3 + k, rr = b - y; if (q < c && rr >= 0) m[rr * c + q] = i === 3 ? 1 : 0.62 + i * 0.08; }
      });
      return m;
    });
  }
  function maskNum(lp, s) {
    lp.setMask(function (c, r) {
      var w = LP.textWidth(s), sc = Math.max(1, Math.min(Math.floor((c - 4) / w), Math.floor((r - 6) / 7), 3));
      return LP.text(LP.blank(c, r), c, r, s, c / 2, r * 0.44, sc);
    });
  }

  /* ---------- gráficas y diagramas de la Flip de branding: hechas de celdas que se encienden en un frente líquido ---------- */
  function ldl(x, y, sd) { return (0.15 + fbm(x * 0.16 + sd, y * 0.16 - sd) * 1.5 + (x + y) * 0.012).toFixed(2); }
  /* Motor de celdas de las gráficas: cada celda se ENCIENDE en su lugar (rampa de luminancia por la paleta del LP),
     en un frente de ruido líquido, y después respira con el mismo flujo de la grilla. Nada viaja ni aparece de golpe. */
  var LV = { '#1DE9B6': 5, '#19B99A': 4.2, '#0c8b6f': 3.3, '#0c4d40': 2.3, '#0f2e28': 1.2, '#3a4a45': 0.9, '#2a3431': 0.8, '#1a2a26': 0.75, '#152320': 0.55, '#151a19': 0.45 };
  var CUR = [], ARTS = {}, artN = 0;
  function sq(x, y, s, fill, dl, k) { CUR.push({ x: x, y: y, s: s, L: LV[fill] != null ? LV[fill] : 1, d: +dl, k: k || 0 }); return ''; }
  /** Cadena de celdas a lo largo de una polilínea: la energía la recorre como una onda (k = 1). */
  function chain(pts, s, gap, dl, L) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.floor(len / (s + gap)));
      for (var j = 0; j < n; j++) { var f = (j + 0.5) / n; CUR.push({ x: a[0] + dx * f - s / 2, y: a[1] + dy * f - s / 2, s: s, L: L || 2, d: dl + (i + f) * 0.12, k: 1, u: i + f }); }
    }
  }
  function bez(p0, p1, p2, p3, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; }
  function svgWrap(W, H, body) {
    var id = 'a' + (artN++); ARTS[id] = { W: W, H: H, cells: CUR }; CUR = [];
    return '<div class="art" data-a="' + id + '" style="position:relative;width:' + W + 'px;height:' + H + 'px"><canvas width="' + W + '" height="' + H + '" style="position:absolute;top:0;left:0;width:' + W + 'px;height:' + H + 'px"></canvas>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="position:absolute;top:0;left:0;display:block;overflow:visible">' + body + '</svg></div>';
  }
  function artStart(root, wait) {
    [].forEach.call(root.querySelectorAll('.art'), function (el) {
      var A = ARTS[el.getAttribute('data-a')]; if (!A) return; delete ARTS[el.getAttribute('data-a')];
      var cv = el.querySelector('canvas'), x = cv.getContext('2d'), t0 = performance.now() + (wait || 0) * 1000, last = 0, cells = A.cells;
      cells.forEach(function (c) { c.v = 0; });
      function fr(now) {
        if (!el.isConnected && last) return;
        if (now - last < 40) { requestAnimationFrame(fr); return; } // ~25 fps: liviano para la Flip
        var t = (now - t0) / 1000, dt = last ? Math.min(0.1, (now - last) / 1000) : 0.04; last = now;
        x.clearRect(0, 0, A.W, A.H);
        for (var i = 0; i < cells.length; i++) {
          var c = cells[i], on = smooth01((t - c.d) / 0.9), tgt;
          if (c.k === 1) { var w = Math.sin(6.283 * (t * 0.45 - (c.u || 0) * 0.5)); tgt = (c.L + 2.6 * Math.pow(Math.max(0, w), 3)) * on; }
          else { var fl = flow(c.x / 260, c.y / 260, t * 0.6) - 0.5; tgt = c.L * on + (c.L >= 3 ? 0.9 : 0.35) * fl * on; }
          c.v += (tgt - c.v) * (1 - Math.exp(-dt / 0.4)); // rampa de luminancia de ~0,4 s
          if (c.v < 0.12) continue;
          x.fillStyle = col(Math.min(5, c.v)); var sz = c.s * (0.82 + 0.18 * Math.min(1, c.v / Math.max(0.5, c.L)));
          cell(x, c.x + (c.s - sz) / 2, c.y + (c.s - sz) / 2, sz, sz * 0.24);
        }
        if (RED && t > 3) return;
        requestAnimationFrame(fr);
      }
      requestAnimationFrame(fr);
    });
  }
  function smooth01(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function T(x, y, t, sz, fill, anchor, w, dl) { return '<text class="lt" x="' + x + '" y="' + y + '" font-size="' + sz + '" fill="' + (fill || '#c5cbc8') + '" font-weight="' + (w || 400) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' style="animation-delay:' + (dl || 1.2) + 's">' + t + '</text>'; }
  var SRC = '#7f8985';
  /* ---------- Gráficas hechas con la grilla del Liquid Pixel ----------
     Las cifras y diagramas no van en un contenedor encima: son las mismas celdas del fondo, fijadas por la máscara.
     Al cambiar de momento la grilla se reorganiza con un frente líquido (lp.js · setMask); la gota queda para el cambio de sección.
     Los rótulos van en cards semitransparentes (.gl), como el panel de la vista previa del Liquid Pixel. */
  function GG(scr) { var c = scr.lp.cols, cs = scr.N[0] / c; return { c: c, r: Math.ceil(scr.N[1] / cs), cs: cs }; }
  function gmask(lp, draw) {
    lp.setMask(function (c, r) {
      var m = LP.blank(c, r);
      draw(function (q, y, v) { q = Math.round(q); y = Math.round(y); if (q >= 0 && q < c && y >= 0 && y < r && (m[y * c + q] < 2 || v >= 2)) m[y * c + q] = v; }, c, r);
      return m;
    });
  }
  /** Cadena de celdas por una polilínea (en celdas). La fase (0..1) hace que la energía la recorra. */
  function gline(put, pts, ph0, span) {
    var L = 0, i, segs = [];
    for (i = 0; i < pts.length - 1; i++) { var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.sqrt(dx * dx + dy * dy); segs.push(l); L += l; }
    var acc = 0;
    for (i = 0; i < segs.length; i++) {
      var n = Math.max(1, Math.ceil(segs[i] * 2));
      for (var j = 0; j <= n; j++) { var f = j / n, s = (acc + segs[i] * f) / (L || 1); put(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 2 + ((ph0 || 0) + s * (span || 1)) % 1 * 0.999); }
      acc += segs[i];
    }
  }
  var GD = 0; // retardo base de los rótulos (más largo si llegan con la gota)
  function chip(g, q, y, html, o) {
    o = o || {}; var dl = GD + (o.d || 0.9);
    var st = 'left:' + Math.round(q * g.cs) + 'px;top:' + Math.round(y * g.cs) + 'px;animation-delay:' + dl.toFixed(2) + 's;' + (o.s || '');
    return '<div class="gl' + (o.c ? ' ' + o.c : '') + '" style="' + st + '">' + html + '</div>';
  }
  function dot(c) { return '<i class="d" style="background:' + c + '"></i>'; }
  function gNum(scr, s, cy) { // cifra grande con la fuente de píxeles, en la grilla
    var g = GG(scr), w = LP.textWidth(s), sc = Math.max(1, Math.min(Math.floor((g.c - 2) / w), 3));
    scr.lp.setMask(function (c, r) { return LP.text(LP.blank(c, r), c, r, s, c / 2, cy, sc); });
  }
  function gCajon(scr) { // 12 personas de la encuesta: 7 guardan el aparato
    var g = GG(scr), q0 = Math.round((g.c - 11) / 2), y0 = 11;
    gmask(scr.lp, function (put) {
      for (var i = 0; i < 12; i++) { var x = q0 + (i % 4) * 3, y = y0 + Math.floor(i / 4) * 3, v = i < 7 ? 1 : 0.3; put(x, y, v); put(x + 1, y, v); put(x, y + 1, v); put(x + 1, y + 1, v); }
    });
    return chip(g, q0 - 0.4, y0 + 8.6, '<b>7 de 12 personas</b> guardan el aparato<br>que ya no usan.<small>Encuesta exploratoria propia (2025, n = 12).</small>', { c: 'big' });
  }
  function gCanal(scr) { // de dónde vino lo recolectado en 2017: 100 celdas
    var g = GG(scr), q0 = 3, y0 = 7;
    gmask(scr.lp, function (put) { for (var i = 0; i < 100; i++) put(q0 + i % 20, y0 + Math.floor(i / 20), i < 94 ? 0.5 : i < 99 ? 1 : 0.75); });
    return chip(g, 25, 7, dot('#0c8b6f') + '94 % · convenios con empresas', { d: 1 }) + chip(g, 25, 9, dot('#1DE9B6') + '<b>5,5 % · entrega directa y puntos verdes</b>', { d: 1.15 }) +
      chip(g, q0, 13.2, 'Cada celda: 1 % de las 5.677 t recolectadas en Chile en 2017. Los hogares están dentro del 5,5 % (proxy, no solo hogares).<small>MMA, Fundación Chile y E2BIZ (2019).</small>', { c: 'src', d: 1.4, s: 'width:' + Math.round(20 * g.cs) + 'px' });
  }
  function gLinea(scr) { // del decreto a la meta
    var g = GG(scr), y = 12, P = [[5, '17 jul 2025', 'Se firma el DS 22'], [16, '7 may 2026', 'Se publica en el Diario Oficial'], [27, 'feb–jul 2026', 'Piloto TRAEE y Pañiwe en La Florida'], [38, 'mayo 2028', 'Las metas se vuelven exigibles']], h = '';
    gmask(scr.lp, function (put) {
      gline(put, [[3, y], [41, y]], 0, 1.5);
      P.forEach(function (p, i) { var big = i === 3, k = big ? 1 : 0; for (var a = -k; a <= 1; a++) for (var b = -k; b <= 1; b++) put(p[0] + b - (big ? 0 : 0.5), y + a - (big ? 0 : 0.5), big ? 1 : 0.85); });
    });
    P.forEach(function (p, i) { h += chip(g, p[0], y - 3.2, '<b>' + p[1] + '</b>', { c: 'gc' + (i === 3 ? ' hi' : ''), d: 0.8 + i * 0.25 }) + chip(g, p[0], y + 3.2, p[2], { c: 'gc', d: 0.95 + i * 0.25 }); });
    return h + chip(g, 3, 19.5, 'Fuentes: Diario Oficial (DS 22/2025) y Oyarzún (2026). e-cycle no participó en el piloto.', { c: 'src', d: 1.9 });
  }
  function gActores(scr) { // el mapa de actores tal como está en la Memoria (Fig. 2.2): legibilidad antes que estilo
    var g = GG(scr); gmask(scr.lp, function () { }); scr.lp.maskDim = 0.22; // la grilla queda de fondo, tenue
    var h = '<div class="glp fig" style="left:792px;top:232px;--gd:' + GD.toFixed(2) + 's">' + window.EC_FIG.actores.replace('<svg ', '<svg width="993" height="780" ') + '</div>';
    h += chip(g, 2.2, 14.6, dot('#1DE9B6') + 'Contacto aplicado<br>' + dot('#F29B38') + 'Contactado, sin respuesta<br>' + dot('#8E9492') + 'Referencia<br><i class="d dsh"></i>Proyección', { c: 'leg', d: 1.6 });
    return h;
  }
  function gBench(scr) { // posicionamiento según información pública (Anexo A)
    var g = GG(scr), x0 = 15, x1 = 41, y0 = 4, y1 = 21, mx = 28, my = 12.5, h = '';
    var P = [['e-cycle (propuesta)', 32, 6, 1], ['Reciclapp', 33, 18, 0], ['ReBits', 18, 6, 0], ['New Hope Ecotech', 20, 9, 0], ['Rubicon (EE. UU.)', 23, 16, 0]];
    gmask(scr.lp, function (put) {
      for (var y = y0; y <= y1; y++) for (var q = x0; q <= x1; q++) put(q, y, q > mx && y < my ? 0.16 : 0.05);
      gline(put, [[x0, my], [x1, my]], 0, 1); gline(put, [[mx, y1], [mx, y0]], 0.5, 1);
      P.forEach(function (p) { put(p[1], p[2], p[3] ? 1 : 0.7); if (p[3]) { put(p[1] + 1, p[2], 1); put(p[1], p[2] + 1, 1); put(p[1] + 1, p[2] + 1, 1); } });
    });
    P.forEach(function (p, i) { h += chip(g, p[1] + (p[3] ? 2.4 : 1.4), p[2] + (p[3] ? 1 : 0.5), p[0], { c: 'lm' + (p[3] ? ' hi' : ''), d: 1 + i * 0.15 }); });
    h += chip(g, x1 + 1, my + 1.2, 'Pensado para el hogar →', { c: 'rm ey', d: 0.8 }) + chip(g, mx + 0.5, y0 - 0.4, '↑ Dato trazable para cumplir la REP', { c: 'ey', d: 0.8 });
    return h + chip(g, x0, y1 + 1.4, 'Lectura del autor sobre información pública (Anexo A). e-cycle aparece como propuesta, sin validar con operadores.', { c: 'src', d: 1.8 });
  }
  function gPasos(scr) { // los 7 pasos del recorrido
    var g = GG(scr), y = 11, S = ['Declarado', 'Entregado', 'Retirado', 'Recibido<br>y pesado', 'En lote', 'Valorizador', 'Reporte REP'], xs = [4, 10, 16, 22, 28, 34, 40], h = '';
    gmask(scr.lp, function (put) {
      gline(put, [[xs[0], y], [xs[6], y]], 0, 1.2);
      xs.forEach(function (x, i) { for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (i < 2 || (a + b + 2) % 2 === 0) put(x + b, y + a, i < 2 ? 1 : 0.55); });
    });
    xs.forEach(function (x, i) { h += chip(g, x + 0.5, y + 3.4, '<b>' + (i + 1) + '. ' + S[i] + '</b><small class="' + (i < 2 ? 'ok' : 'sim') + '">' + (i < 2 ? 'existe hoy' : 'simulado') + '</small>', { c: 'gc sm', s: 'top:' + Math.round((y + 2.4) * g.cs) + 'px;-webkit-transform:translateX(-50%);transform:translateX(-50%)', d: 0.9 + i * 0.18 }); });
    return h + chip(g, 3, 18.5, 'Backend de prueba: los pasos 1 y 2 quedan registrados; del 3 al 7 los haría el operador (proyección).', { c: 'src', d: 2.2 });
  }
  function gDiamante(scr) { // el Doble Diamante de la Memoria (Fig. 1.3), sobre un panel translúcido
    gmask(scr.lp, function () { }); scr.lp.maskDim = 0.25;
    return '<div class="glp fig" style="left:82px;top:170px;--gd:' + GD.toFixed(2) + 's">' + window.EC_FIG.diamante.replace('viewBox="0 -34 1000 370"', 'viewBox="0 -34 1000 330"').replace('<svg ', '<svg width="1400" height="462" ') + '</div>';
  }
  /** Flip vertical en el giro: del boceto a la app, en loop (bocetos y wireframes de 2025, primera versión, la app hoy). */
  var EVO = [['img/pre/bocetos.jpg', 'BOCETOS · 2025', 'Papel y lápiz'], ['img/pre/wf.jpg', 'WIREFRAMES · 2025', 'Flujos y estructura'], [['img/pre/gam.jpg', 'img/pre/g3.jpg', 'img/pre/old.jpg', 'img/pre/g4.jpg'], 'PRIMERA VERSIÓN · 2025', 'Misiones, niveles y logros', '#F6F8F7'], [['img/ben.jpg', 'img/pts.jpg', 'img/dec.jpg', 'img/his.jpg'], 'LA APP HOY · 2026', 'Canje simple, sin gamificación', '#121212']];
  /* Proceso en la Flip horizontal: una etapa grande a la vez (ritmo aprendido de Jitter: la nueva entra desde 1,1
     con rebote suave cuando la vieja lleva un 33 % de su salida a 0,96; la lista de pasos sigue en una segunda ola 0,39 s
     después; cada etapa dura 6,4 s con una barra que respira el tiempo; en los iPhone rota una pantalla cada 1,6 s). */
  var EVO_T = 6400, EVO_IN = 1600; // cada etapa 6,4 s; dentro del iPhone, una pantalla cada 1,6 s
  function evoRow() {
    return '<div class="evs">' + EVO.map(function (e, i) { return '<figure class="evf' + (i ? '' : ' on') + '">' + (e[3] ? '<div class="iph"><div class="isc" style="background:' + e[3] + '">' + e[0].map(function (u, j) { return '<img class="' + (j ? '' : 'on') + '" src="' + u + '" alt="' + esc(e[1]) + '">'; }).join('') + '</div></div>' : '<img src="' + e[0] + '" alt="' + esc(e[1]) + '">') + '</figure>'; }).join('') + '</div>' +
      '<ol class="evl">' + EVO.map(function (e, i) { return '<li class="' + (i ? '' : 'on') + '"><i>0' + (i + 1) + '</i><b>' + e[1] + '</b><span>' + esc(e[2]) + '</span><em></em></li>'; }).join('') + '</ol>';
  }
  function evoPlay(host) {
    var fs = host.querySelectorAll('.evf'), ls = host.querySelectorAll('.evl li'), k = 0;
    if (!fs.length || RED || host.evoOn) return; host.evoOn = true; // arranca cuando el proceso se ve, desde la etapa 1
    var iv = setInterval(function () {
      if (!host.isConnected) { clearInterval(iv); return; }
      var a = k; k = (k + 1) % fs.length;
      fs[a].className = 'evf out';
      setTimeout(function () { fs[k].className = 'evf on'; }, 200);
      setTimeout(function () { fs[a].className = 'evf'; ls[a].className = ''; ls[k].className = 'on'; }, 590);
      ph(fs[k], true);
    }, EVO_T);
    function ph(f, reset) { // pantallas que cambian dentro del iPhone
      var im = f.querySelectorAll('.isc img'); if (im.length < 2) return; clearInterval(f.piv); var j = 0;
      if (reset) for (var q = 0; q < im.length; q++) im[q].className = q ? '' : 'on';
      f.piv = setInterval(function () { if (!host.isConnected || f.className.indexOf('on') < 0) { clearInterval(f.piv); return; } im[j].className = ''; j = (j + 1) % im.length; im[j].className = 'on'; }, EVO_IN);
    }
  }
  function gEvo(host) {
    host.innerHTML = '<div class="evo">' + EVO.map(function (e, i) { return '<figure class="' + (i ? '' : 'on') + '"><img src="' + (e[0].join ? e[0][0] : e[0]) + '" alt="' + esc(e[1]) + '"><figcaption><b>' + e[1] + '</b><small>' + e[2] + '</small></figcaption></figure>'; }).join('') + '</div>';
    var k = 0, fs = host.querySelectorAll('.evo figure');
    (function nx() { setTimeout(function () { if (!host.isConnected) return; fs[k].className = ''; k = (k + 1) % fs.length; fs[k].className = 'on'; nx(); }, 4200); })();
  }

  /* ---------- deck (proyector, 1600 × 1200) ---------- */
  function deckBuild(scr, lay, sec) {
    lay.innerHTML = '<div class="shade"></div><div class="logoS" style="left:96px;top:84px;width:220px">' + logoSvg() + '</div>' +
      '<div class="secl" style="right:96px;top:88px"><span></span><i></i></div><div class="vis"></div><div class="txt"></div>';
  }
  function deckMoment(scr, m, first) {
    var mo = M[m], lay = scr.lay, sec = secOf(m), i = SEC[sec].m.indexOf(m), lp = scr.lp;
    lay.querySelector('.secl span').textContent = SEC[sec].n.toUpperCase();
    lay.querySelector('.secl').style.visibility = lay.querySelector('.logoS').style.visibility = m === 0 ? 'hidden' : ''; // el gancho va solo
    lay.querySelector('.secl i').innerHTML = SEC[sec].m.map(function (_, k) { return '<b class="' + (k === i ? 'on' : '') + '"></b>'; }).join('');
    lp.st = mo.st === 'educando' ? 'reposo' : mo.st; lp.dim = m === 8 ? 0.55 : 1; lp.energy = m === 8 ? 0.6 : 1; lp.fade = m === 8 || m === 3 ? 'center' : 'none'; lp.setMask(null); lp.maskDim = 0.45;
    var vis = lay.querySelector('.vis'), o = { l: 96, b: 96, w: 1400, ey: 28, h: 104, s: 38 }, v = '';
    if (m === 0) o = { l: 120, t: 460, w: 1360, ey: 28, h: 128, s: 38, c: 1 };
    if (m === 1) { maskUnit(lp, 3.4, 0.79, 0.4); o.w = 860; o.h = 200; v = '<div class="cap rvv" style="left:1080px;top:720px;width:430px">Cada celda: 1 % de los residuos electrónicos.<br><b>3,4 encendidas.</b></div>'; }
    if (m === 2) { maskMetas(lp, 0.62, 0.64, 13); o.w = 860; o.h = 120; v = '<div class="cap rvv" style="left:980px;top:800px;width:520px;display:grid;grid-template-columns:repeat(4,120px)"><span>Año 1<br><b>3 %</b></span><span>Año 2<br><b>5 %</b></span><span>Año 5<br><b>16 %</b></span><span>Año 10<br><b>45 %</b></span></div>'; }
    if (m === 3) { o = { l: 160, b: 190, w: 1280, ey: 28, h: 96, s: 38, c: 1 }; }
    if (m === 5) { o.w = 820; }
    if (m === 6) { o.h = 72; o.s = 30; o.w = 1000; }
    if (m === 7) { o.h = 84; o.s = 34; }
    swap(lay.querySelector('.txt'), mo.d[0] || mo.d[1] || mo.d[2] ? txt(mo.d, o) : '', first);
    // visual del momento
    var host = document.createElement('div'); host.className = 'vin';
    GD = first ? GOTA_T * 0.55 : 0;
    if (m === 3) { lp.fade = 'none'; lp.dim = 0.5; host.innerHTML = gDiamante(scr); }
    if (m === 4) { principios(host, false); }
    if (m === 5) {
      // Dos códigos en el proyector: 1 abre la app, 2 es el punto donde entregan (la única Flip queda para la pantalla en vivo)
      var c1 = qrCard(D.qr.root, 360, 'Código QR a la app', '', '', 'left:340px;top:200px;padding:26px;border-radius:40px');
      var c2 = qrCard(D.qr.punto, 360, 'Código QR a un punto de La Florida', '', '', 'left:860px;top:200px;padding:26px;border-radius:40px');
      [c1, c2].forEach(function (card) { host.appendChild(card); card.qr.rev = {}; card.qr.draw(); });
      if (first && !RED) scr.onGota = function (g) { reveal(scr, c1.qr, g, c1); reveal(scr, c2.qr, g, c2); }; else setTimeout(function () { reveal(scr, c1.qr, null, c1); reveal(scr, c2.qr, null, c2); }, 100);
      host.insertAdjacentHTML('beforeend', '<div class="cap" style="left:340px;top:640px;width:412px;text-align:center"><b>1 · La app</b><span>e-cycle-tau.vercel.app</span></div><div class="cap" style="left:860px;top:640px;width:412px;text-align:center"><b>2 · El punto</b><span>Dir. de Medio Ambiente · La&nbsp;Florida</span></div>');
    }
    if (m === 6) host.innerHTML = '<div class="browser rvv" style="left:96px;top:220px;width:900px"><div class="bb"><i></i><i></i><i></i><b>Gestión · operador</b></div><img src="img/ges.jpg" alt="Diseño de Gestión"></div>' +
      '<div class="phone rvv" style="left:1060px;top:190px;width:320px;height:692px;animation-delay:.3s"><div class="vp"><img src="img/con.jpg" alt="Diseño de Conductor"></div></div><span class="tag" style="left:96px;top:166px">PROYECCIÓN · SOLO DISEÑO</span>';
    if (m === 7) host.innerHTML = '<div style="position:absolute;left:96px;top:250px">' + chartInversion() + '</div><div style="position:absolute;left:820px;top:230px">' + chartPayback(684, 420) + '</div>';
    if (m === 8) {
      host.innerHTML = '<div class="center"><div class="dl" style="margin-top:-170px"></div></div><div class="tx" style="left:160px;bottom:150px;width:1280px;text-align:center"><div class="h rv" style="font-size:72px;animation-delay:3.2s">' + esc(window.EC_CIERRE) + '</div></div>';
      logos.push(window.AppLogo(host.querySelector('.dl'), { iconHeight: 230, wordHeight: 96, gap: 52, tagline: window.EC_SLOGAN, tagLine: 44, delay: 0.6 }));
    }
    if (v) host.insertAdjacentHTML('beforeend', v);
    stopIn(vis); vis.innerHTML = ''; vis.appendChild(host);
  }

  /* ---------- Flip vertical (1080 × 1920): texto, la app y el QR siempre visible ---------- */
  var PH = ['esc', 'dec', 'pts', 'ben', 'his'], phI = 0;
  function fvBuild(scr, lay) {
    lay.innerHTML = '<div class="shadeT"></div><div class="vis"></div><div class="logoS" style="left:96px;top:110px;width:300px">' + logoSvg() + '</div><div class="txt"></div>' +
      '<div class="phone" style="left:350px;top:620px;width:380px;height:822px"><div class="vp">' + PH.map(function (p, k) { return '<img src="img/' + p + '.jpg" alt="" style="opacity:' + (k === phI ? 1 : 0) + '">'; }).join('') + '</div></div>';
  }
  var DEMO = 5; // desde «La demo» la Flip vertical muestra la app y el QR; antes, el problema y la idea
  function fvMoment(scr, m, first) {
    var mo = M[m], lp = scr.lp, app = m >= DEMO, fv = mo.fv || {};
    lp.st = mo.st === 'educando' ? 'reposo' : mo.st; lp.dim = app ? 0.7 : 1; lp.energy = 1; lp.setMask(null); lp.maskDim = 0.4; lp.fade = 'none';
    var ph = scr.lay.querySelector('.phone'), sh = scr.lay.querySelector('.shadeT');
    if (ph) ph.style.display = app ? '' : 'none'; if (sh) sh.style.display = app || fv.ch ? '' : 'none';
    if (scr.qrCard) {
      var card = scr.qrCard, was = card.style.display !== 'none';
      if (!app) { card.style.display = 'none'; card.entra = false; card.qr.rev = null; card.qr.busy = false; }
      else if (!was) { // el QR nace con la gota: queda oculto bajo el líquido y se enciende donde este se escurre
        card.style.display = ''; card.style.visibility = 'hidden'; card.entra = true; card.qr.rev = {}; card.qr.del = null;
        if (first && !RED) scr.onGota = function (g) { reveal(scr, scr.qr, g); };
        else reveal(scr, scr.qr, null);
      }
    }
    var host = document.createElement('div'), t = app ? mo.fa : (fv.t || ['', '', '']); host.className = 'vin';
    var lg = scr.lay.querySelector('.logoS'); if (lg) lg.style.display = m === 0 ? 'none' : '';
    GD = first ? GOTA_T * 0.55 : 0;
    if (!app && fv.ch === 'cajon') { lp.dim = 0.6; host.innerHTML = gCajon(scr); }
    if (!app && fv.num) { lp.dim = 0.6; gNum(scr, fv.num, 16); }
    if (!app && fv.ch === 'evo') { lp.dim = 0.5; gEvo(host); }
    if (!app && fv.ch === 'principios') { lp.dim = 0.5; var g = principios(host, false); g.className = 'pr col'; }
    swap(scr.lay.querySelector('.txt'), t[0] || t[1] || t[2] ? txt(t, fv.num ? { l: 96, b: 170, w: 888, ey: 40, h: 88, s: 40 } : { l: 96, t: 250, w: 888, ey: 40, h: 96, s: 44 }) : '', first);
    var vis = scr.lay.querySelector('.vis'); if (vis) { stopIn(vis); vis.innerHTML = ''; vis.appendChild(host); artStart(host, first ? GOTA_T * 0.55 : 0); }
  }
  function fvQR(scr) {
    var card = qrCard(D.qr.root, 330, 'Código QR a la app', 'Escanea y prueba la app', 'e-cycle-tau.vercel.app', 'left:72px;top:1460px;width:936px;height:400px;padding:35px;border-radius:52px;z-index:4');
    scr.stg.appendChild(card); scr.qr = card.qr; scr.qrCard = card;
    if (scr.m < DEMO) card.style.display = 'none'; else setTimeout(function () { reveal(scr, card.qr, null); }, 500);
  }
  function phoneTick() {
    screens.forEach(function (s) {
      if (s.kind !== 'fv') return; var imgs = s.lay.querySelectorAll('.phone img'); if (!imgs.length) return;
      var a = phI % imgs.length, b = (phI + 1) % imgs.length; imgs[a].style.opacity = 0; imgs[b].style.opacity = 1;
    });
    phI = (phI + 1) % PH.length;
  }

  /* ---------- Flip horizontal de branding (1920 × 1080) ---------- */
  function fhBuild(scr, lay, sec) {
    lay.innerHTML = '<div class="shade"></div><div class="vis"></div><div class="txt"></div>';
  }
  function fhMoment(scr, m, first) {
    var mo = M[m], f = mo.fb, lp = scr.lp, lay = scr.lay, sec = secOf(m), v = sec === 0 ? scr.v : 1;
    lp.st = mo.st === 'educando' ? 'reposo' : mo.st; lp.dim = 1; lp.energy = 1; lp.fade = 'none'; lp.setMask(null); lp.maskDim = 0.38;
    var host = document.createElement('div'), cap = ''; host.className = 'vin';
    var small = { l: 96, b: 80, w: 1000, ey: 28, h: 64, s: 32 };
    if (f.k === 'reposo') { lp.dim = 1; lp.energy = 1; if (f.st) lp.st = f.st; }
    else if (f.ch) {
      lp.dim = 0.55; lp.energy = 0.7;
      GD = first ? GOTA_T * 0.55 : 0; lp.dim = 0.5;
      var CH = { canal: gCanal, actores: gActores, bench: gBench, linea: gLinea, pasos: gPasos }[f.ch];
      if (f.ch === 'actores') { // momento 4: alterna el proceso (del boceto a la app) con el mapa de actores
        var o4 = { l: 96, t: 70, w: 1700, ey: 28, h: 72, s: 32 };
        // paso 0: mapa de actores; la flecha del deck (paso 1) lo cambia por el proceso, sin pasar de momento
        host.innerHTML = '<div class="alt' + (paso ? '' : ' on') + '">' + txt(f.t, f.o || o4) + CH(scr) + '</div><div class="alt' + (paso ? ' on' : '') + '">' + txt(['EL PROCESO', 'Del boceto a la app.', ''], o4) + evoRow() + '</div>';
        scr.alts = host.querySelectorAll('.alt'); scr.evoHost = host; if (paso) evoPlay(host);
      } else {
        host.innerHTML = CH(scr);
        cap = txt(f.t, f.o || { l: 96, t: 70, w: 1700, ey: 28, h: 72, s: 32 });
      }
    }
    else if (f.k === 'dato') {
      if (v === 1) { maskNum(lp, f.num); cap = txt(f.t, small); }
      else if (v === 2) {
        if (f.metas) maskMetas(lp, 0.6, 0.78, 15); else maskUnit(lp, f.parte == null ? null : f.parte, 0.72, 0.42);
        cap = txt(f.t, { l: 96, b: 120, w: 820, ey: 30, h: f.num === '?' ? 96 : 150, s: 40 });
      } else { cap = txt(f.t, { l: 96, b: 110, w: 1500, ey: 32, h: f.num === '?' ? 120 : 200, s: 44 }); }
    }
    if (f.k === 'logo') {
      lp.fade = 'center'; lp.dim = 0.7; lp.energy = 0.6;
      host.innerHTML = '<div class="center"><div class="fl"></div></div>';
      logos.push(window.AppLogo(host.querySelector('.fl'), { iconHeight: 250, wordHeight: 104, gap: 56, tagline: window.EC_SLOGAN, tagLine: 46, delay: 0.5 }));
    }
    if (f.k === 'principios') { lp.dim = 0.5; principios(host, true); }
    if (f.k === 'vivo') {
      var src = LOCAL ? '<img src="img/vivo.jpg" alt="Pantalla en vivo" style="width:100%;display:block">' : '<iframe src="https://e-cycle-tau.vercel.app/trazabilidad.html?vivo" title="Pantalla en vivo de la demo" style="width:1500px;height:844px;border:0;display:block;background:#121212"></iframe>';
      // a pantalla completa: la pantalla en vivo está hecha para 1920 × 1080
      host.innerHTML = LOCAL ? '<img src="img/vivo.jpg" alt="Pantalla en vivo" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:contain">' : '<iframe src="https://e-cycle-tau.vercel.app/trazabilidad.html?vivo" title="Pantalla en vivo de la demo" style="position:absolute;left:0;top:0;width:1920px;height:1080px;border:0;display:block;background:#121212"></iframe>';
      lp.dim = 0.2;
    }
    if (f.k === 'gestion') {
      host.innerHTML = '<div class="browser rvv" style="left:96px;top:120px;width:1100px"><div class="bb"><i></i><i></i><i></i><b>Gestión · operador</b></div><img src="img/ges.jpg" alt="Diseño de Gestión"></div>' +
        '<div class="phone rvv" style="left:1240px;top:110px;width:360px;height:779px;animation-delay:.3s"><div class="vp"><img src="img/con.jpg" alt="Diseño de Conductor"></div></div><span class="tag" style="left:96px;top:50px">PROYECCIÓN · SOLO DISEÑO</span>';
      cap = txt(f.t, { l: 1640, b: 110, w: 250, ey: 22, h: 44, s: 24 });
    }
    swap(lay.querySelector('.txt'), cap, first);
    var vis = lay.querySelector('.vis'); stopIn(vis); vis.innerHTML = ''; vis.appendChild(host); artStart(host, first ? GOTA_T * 0.55 : 0);
  }

  var RENDER = { deck: [deckBuild, deckMoment], fv: [fvBuild, fvMoment], fh: [fhBuild, fhMoment] };
  function show(scr, m, force) {
    var sec = secOf(m), R = RENDER[scr.kind];
    if (scr.sec !== sec || force) {
      var firstEver = scr.sec < 0;
      wave(scr, function (lay) { scr.lay = lay; R[0](scr, lay, sec); R[1](scr, m, true); });
      scr.sec = sec; if (firstEver) { /* nada */ }
    } else if (scr.m !== m) R[1](scr, m, false);
    scr.m = m;
  }

  /* ---------- sincronización ---------- */
  var cur = 0, paso = 0, clave = null, net = { ok: true, fails: 0, lastOk: Date.now() };
  try { var hm = /clave=(\d+)/.exec(location.hash); if (hm) { localStorage.setItem('ecDefClave', hm[1]); history.replaceState(null, '', location.pathname + location.search); } clave = localStorage.getItem('ecDefClave'); } catch (e) { }
  function leer() {
    return fetch(SB + '/rest/v1/defensa_estado?id=eq.1&select=momento,paso,actualizado', { headers: { apikey: KEY }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (a) { return a[0]; });
  }
  function fijar(m) {
    if (LOCAL || !clave) return Promise.resolve(false);
    return fetch(SB + '/rest/v1/rpc/defensa_fijar', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_momento: m, p_paso: paso, p_clave: clave }) })
      .then(function (r) { if (r.status === 400 || r.status === 401 || r.status === 403) { status('Clave incorrecta: las Flip no te siguen', true); return false; } if (!r.ok) throw new Error(r.status); status('Flip sincronizadas'); return true; })
      .catch(function () { status('Sin conexión: el deck sigue, las Flip quedan en loop', true); return false; });
  }
  function status(t, bad) { var s = $('st'); if (s) { s.textContent = t; s.className = bad ? 'bad' : ''; } }
  function goAll(m) {
    m = Math.max(0, Math.min(M.length - 1, m)); var same = m === cur && screens[0].m === m; cur = m;
    if (!same) screens.forEach(function (s) { show(s, m); });
    var n = $('now'); if (n) n.innerHTML = '<b>' + (m + 1) + ' / ' + M.length + '</b> · ' + esc(SEC[secOf(m)].n) + ' · ' + esc(M[m].n);
    [].forEach.call(document.querySelectorAll('.mo'), function (b) { b.className = 'mo' + (+b.getAttribute('data-i') === m ? ' cur' : ''); });
  }
  /* Momento 4 tiene dos pasos en la Flip horizontal: mapa de actores (0) y proceso (1). La flecha recorre ambos. */
  var PASOS = { 3: 2 };
  function setPaso(p) {
    paso = p;
    screens.forEach(function (s) { if (s.alts && s.alts[0].isConnected) { s.alts[0].className = 'alt' + (p ? '' : ' on'); s.alts[1].className = 'alt' + (p ? ' on' : ''); if (p) { var l = s.evoHost.querySelector('.evl li.on'); if (l && !s.evoHost.evoOn) { l.className = ''; void l.offsetWidth; l.className = 'on'; } evoPlay(s.evoHost); } } });
  }
  function present(m) {
    var n = PASOS[cur] || 1;
    if (m === cur + 1 && paso < n - 1) setPaso(paso + 1);
    else if (m === cur - 1 && paso > 0) setPaso(paso - 1);
    else { paso = 0; goAll(m); }
    if (VIEW === 'deck') fijar(cur);
  }
  function follow() {
    leer().then(function (r) {
      net.fails = 0; net.lastOk = Date.now(); document.body.classList.remove('offline');
      if (r && r.momento !== cur) { paso = r.paso || 0; goAll(r.momento); }
      else if (r && (r.paso || 0) !== paso) setPaso(r.paso || 0);
    }).catch(function () { net.fails++; if (net.fails >= 3) document.body.classList.add('offline'); });
  }
  var loopAt = 0;
  function offlineLoop() {
    // Sin señal por más de 10 s: recorre los momentos de la sección actual. El QR nunca se apaga.
    if (!document.body.classList.contains('offline') || Date.now() - net.lastOk < 10000 || Date.now() - loopAt < 14000) return;
    loopAt = Date.now(); var s = SEC[secOf(cur)].m, i = s.indexOf(cur); goAll(s[(i + 1) % s.length]);
  }

  /* ---------- bucle ---------- */
  /* Niveles de calidad (para la Flip 2: Tizen 5, Chromium 63-69, Cortex-A72, panel 4K).
     ?q=alto|medio|bajo|quieto fija el nivel; sin ?q (o ?q=auto) parte en alto y baja solo si los cuadros no alcanzan.
     ?lite equivale a ?q=bajo. ?diag muestra nivel, cuadros/s y pantalla; tocar el recuadro baja un nivel (ciclo).
     alto: celdas redondeadas a dpr hasta 2, sin tope · medio: dpr 1, tope 30 cps · bajo: celdas cuadradas, dpr 1, tope 20 cps
     quieto: sin transiciones ni QR armado, el fondo se repinta 2 veces por segundo (casi fijo). */
  var QN = ['alto', 'medio', 'bajo', 'quieto'], QCAP = [0, 33, 50, 500], QDPR = [2, 1, 1, 1];
  var qFix = qs.q && qs.q !== 'auto' ? QN.indexOf(qs.q) : -1; if ('lite' in qs && qFix < 0) qFix = 2;
  var qLvl = qFix >= 0 ? qFix : 0, AUTO = qFix < 0;
  if (AUTO) { try { var sq = +sessionStorage.getItem('ecQ'); if (sq > 0 && sq < 4) qLvl = sq; } catch (e) { } } // al recargar, parte donde quedó
  if (qLvl === 3) RED = window.EC_RED = true;
  var last = performance.now(), T0 = last, lastDraw = 0, wN = 0, wT = last, lowN = 0, qAt = last, fpsNow = 0, diag = 'diag' in qs;
  function setQ(n) {
    n = Math.max(0, Math.min(3, n)); qLvl = n; qAt = performance.now(); lowN = 0;
    RED = window.EC_RED = n === 3 || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function ap(lp) { lp.lite = n >= 2; lp.dprMax = QDPR[n]; }
    screens.forEach(function (s) { ap(s.lp); s.fit(); }); minis.forEach(function (m) { ap(m.lp); m.w = 0; });
    try { sessionStorage.setItem('ecQ', n); } catch (e) { }
    diagShow();
  }
  function diagShow() {
    var d = $('qdiag'); if (!diag) return;
    if (!d) { d = document.createElement('div'); d.id = 'qdiag'; d.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;background:rgba(0,0,0,.75);color:#1DE9B6;font:14px/1.3 monospace;padding:6px 10px;border-radius:8px;cursor:pointer';
      d.onclick = function () { AUTO = false; setQ((qLvl + 1) % 4); }; document.body.appendChild(d); }
    d.textContent = 'calidad ' + QN[qLvl] + (AUTO ? ' (auto)' : '') + ' · ' + fpsNow + ' cps · ' + window.innerWidth + '×' + window.innerHeight + ' dpr ' + (window.devicePixelRatio || 1);
  }
  function loop(now) {
    var t = (now - T0) / 1000;
    // Medición: cuadros reales del navegador en ventanas de 2 s. Dos ventanas seguidas bajo el umbral → baja un nivel.
    wN++;
    if (now - wT >= 2000) {
      fpsNow = Math.round(wN * 1000 / (now - wT)); wN = 0; wT = now; diagShow();
      if (AUTO && !document.hidden && t > 1.5 && now - qAt > 3000 && qLvl < 3) {
        var need = [40, 24, 12][qLvl];
        if (fpsNow < need) { if (++lowN >= 2) setQ(qLvl + 1); } else lowN = 0;
      }
    }
    if (now - lastDraw >= QCAP[qLvl]) {
      var dt = Math.min(qLvl === 3 ? 0.6 : 0.1, (now - last) / 1000); last = now; lastDraw = now;
      screens.forEach(function (s, i) { s.lp.frame(t + i * 3, dt); });
      minis.forEach(function (mi) {
        var w = mi.cv.clientWidth; if (!w) return;
        if (mi.w !== w) { mi.w = w; mi.lp.lite = qLvl >= 2; mi.lp.dprMax = QDPR[qLvl]; mi.lp.size(w, mi.cv.clientHeight); }
        mi.lp.frame(t, dt);
      });
    }
    requestAnimationFrame(loop);
  }
  function setLite() { AUTO = false; setQ(2); }

  /* ---------- arranque por vista ---------- */
  function start() {
    document.body.className = 'v-' + VIEW + (UNA ? ' una' : '');
    if (VIEW === 'menu') return;
    var root = $('app'), kinds = VIEW === 'sala' ? (UNA ? ['deck', 'fh'] : ['deck', 'fv', 'fh']) : [VIEW];
    if (!KIND[kinds[0]] && VIEW !== 'sala') { VIEW = 'deck'; kinds = ['deck']; }
    root.innerHTML = kinds.map(function (k) { return '<div class="scr s-' + k + '"><div class="lab">' + ({ deck: 'Proyector', fv: 'Flip vertical · QR', fh: 'Flip horizontal · branding' })[k] + '</div><div class="host" id="h-' + k + '"></div></div>'; }).join('');
    kinds.forEach(function (k) { var s = new Screen($('h-' + k), k); s.lp.lite = qLvl >= 2; s.lp.dprMax = QDPR[qLvl]; });
    function fitAll() { screens.forEach(function (s) { s.fit(); }); }
    window.addEventListener('resize', fitAll); fitAll();
    screens.forEach(function (s) { show(s, 0); if (s.kind === 'fv') fvQR(s); });
    if (VIEW === 'sala' || VIEW === 'deck') {
      $('hud').innerHTML = '<div class="tl">' + SEC.map(function (sc) { return '<div class="act"><span>' + esc(sc.n) + '</span><div>' + sc.m.map(function (i) { return '<button class="mo" data-i="' + i + '" title="' + esc(M[i].n) + '">' + (i + 1) + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
        '<div class="ctr"><button id="prev" aria-label="Momento anterior">←</button><div id="now"></div><button id="next" aria-label="Momento siguiente">→</button>' +
        (VIEW === 'sala' ? '<button id="var" title="Propuestas de la Flip de branding para El problema">Branding: propuesta <b id="vn">1</b> de 3 →</button><button id="reqr">Ver armado del QR</button>' : '<span id="st"></span>' + (LOCAL ? '' : '<button id="key">Clave</button>')) + '</div>';
      $('prev').onclick = function () { present(cur - 1); }; $('next').onclick = function () { present(cur + 1); };
      $('hud').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.mo') : null; if (b) present(+b.getAttribute('data-i')); });
      if ($('var')) $('var').onclick = function () { screens.forEach(function (s) { if (s.kind === 'fh') { s.v = s.v % 3 + 1; $('vn').textContent = s.v; if (secOf(cur) === 0) fhMoment(s, cur, false); } }); };
      if ($('reqr')) $('reqr').onclick = function () { screens.forEach(function (s) { if (s.qr && s.qrCard.style.display !== 'none') reveal(s, s.qr, null); }); };
      if ($('key')) $('key').onclick = function () { var k = prompt('Clave del presentador (6 dígitos)'); if (k) { clave = k.trim(); try { localStorage.setItem('ecDefClave', clave); } catch (e) { } fijar(cur); } };
      document.addEventListener('keydown', function (e) {
        if (/^(ArrowRight|PageDown| |Enter)$/.test(e.key) && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); present(cur + 1); }
        if (/^(ArrowLeft|PageUp|Backspace)$/.test(e.key)) { e.preventDefault(); present(cur - 1); }
      });
      if (VIEW === 'deck') {
        status(LOCAL ? 'Modo local' : clave ? 'Conectando…' : 'Sin clave: las Flip no te siguen', !clave && !LOCAL);
        var hideT = 0; document.addEventListener('mousemove', function () { document.body.classList.add('hud-on'); clearTimeout(hideT); hideT = setTimeout(function () { document.body.classList.remove('hud-on'); }, 2500); });
        // El deck siempre parte en el momento 1 y lleva la Flip ahí (antes saltaba al último momento guardado).
        if (!LOCAL) leer().then(function () { if (clave) fijar(cur); }).catch(function () { status('Sin conexión: el deck sigue, las Flip quedan en loop', true); });
      }
    } else if (!LOCAL) { follow(); setInterval(follow, 1000); setInterval(offlineLoop, 1000); }
    goAll(cur);
    if (!RED) setInterval(phoneTick, 3200);
    diagShow(); requestAnimationFrame(loop);
  }
  // Espera la tipografía (máx. 3 s) antes de dibujar, para que no aparezca primero la de sistema y luego cambie.
  function boot() {
    var done = false; function go() { if (done) return; done = true; document.documentElement.style.visibility = ''; start(); }
    document.documentElement.style.visibility = 'hidden'; setTimeout(go, 3000);
    try {
      var F = document.fonts; if (!F || !F.load) { go(); return; }
      Promise.all(['400', '600', '700', '800'].map(function (w) { return F.load(w + ' 40px "Plus Jakarta Sans"'); })).then(go, go);
    } catch (e) { go(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.ECDEF = { go: present, screens: screens };
})();
