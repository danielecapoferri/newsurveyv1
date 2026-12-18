// Sirena 🚨 animata a partire dall'emoji VERA del dispositivo (v2).
// Nessuna immagine copiata: l'emoji la disegna il telefono. Durante il giro la disegno su una tela,
// ritaglio dai suoi pixel la lente (con la stella di luce) e il riflettore, copro il punto di partenza
// con il rosso della cupola preso dall'emoji stessa e li muovo come una lampada che gira.
// A fine giro rimetto l'emoji vera: identica all'inizio e alla fine.
// Le posizioni di lente e riflettore sono quelle dell'emoji Apple (iPhone, Mac): sugli altri sistemi
// l'emoji ha un altro disegno, quindi lì faccio solo il rimbalzo d'entrata.

export const NATIVE_SPIN = { delay: 380, duration: 1200, size: 12 };

// misure relative al riquadro dei pixel visibili dell'emoji Apple (prese dall'emoji ingrandita)
const GEO = {
  lens: { x: 0.37, y: 0.41, r: 0.31 },   // lente + stella di luce
  refl: { x: 0.70, y: 0.31, rx: 0.15, ry: 0.14 }, // calotta del riflettore (sotto il cappello)
  axis: 0.5,
};

export const isAppleEmoji = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

export function sirenNativeHTML(animate) {
  return `<span class="flag siren${animate ? ' is-new' : ''}"><span class="siren-emoji">🚨</span></span>`;
}

export function animateNativeSiren(host) {
  if (!host || !isAppleEmoji() || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const emoji = host.querySelector('.siren-emoji');
  if (!emoji) return;
  const dpr = Math.max(2, Math.min(4, window.devicePixelRatio || 2));
  // misura di layout (non quella visiva: all'avvio il rimbalzo d'entrata la rimpicciolisce)
  const box = { width: emoji.offsetWidth, height: emoji.offsetHeight };
  if (!box.width || !box.height) return;
  const W = Math.round(box.width * dpr * 2), H = Math.round(box.height * dpr * 2); // 2x per nitidezza
  const font = getComputedStyle(emoji).fontSize;
  const fs = parseFloat(font) * dpr * 2;

  // 1. l'emoji vera su una tela, alla stessa posizione del testo
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const glyph = mk(W, H);
  const g = glyph.getContext('2d');
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.font = `${fs}px "Apple Color Emoji", system-ui, sans-serif`;
  const m = g.measureText('🚨');
  const baseline = (H + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.fillText('🚨', (W - m.width) / 2, baseline);

  // 2. riquadro dei pixel visibili
  const data = g.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0 || y1 <= y0) return;
  const bw = x1 - x0, bh = y1 - y0;
  const P = (fx, fy) => ({ x: x0 + fx * bw, y: y0 + fy * bh });

  // 3. "cupola pulita": la riga del rosso della cupola stirata in verticale (sfumatura orizzontale fedele)
  // per ogni colonna, sfumatura dal rosso sotto il cappello a quello sopra la fascia scura:
  // segue le luci e le ombre della cupola ed evita i raggi orizzontali della stella
  const clean = mk(W, H); const ck = clean.getContext('2d');
  const yt = Math.round(P(0, 0.16).y), yb = Math.round(P(0, 0.72).y);
  const px = (x, y) => { const i = (y * W + x) * 4; return `rgba(${data[i]},${data[i + 1]},${data[i + 2]},${(data[i + 3] / 255).toFixed(3)})`; };
  for (let x = x0; x <= x1; x++) {
    const gr = ck.createLinearGradient(0, yt, 0, yb);
    gr.addColorStop(0, px(x, yt)); gr.addColorStop(1, px(x, yb));
    ck.fillStyle = gr; ck.fillRect(x, 0, 1, H);
  }

  // 4. ritagli della lente e del riflettore
  const L = P(GEO.lens.x, GEO.lens.y), lr = GEO.lens.r * bw;
  const R = P(GEO.refl.x, GEO.refl.y), rrx = GEO.refl.rx * bw, rry = GEO.refl.ry * bh;
  // maschera sfumata ellittica: opaca al centro, trasparente sul bordo (niente cerchi netti)
  const feather = (k, cx, cy, rx, ry, inner = 0.62) => {
    k.save(); k.translate(cx, cy); k.scale(1, ry / rx);
    const gr = k.createRadialGradient(0, 0, rx * inner, 0, 0, rx);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    k.globalCompositeOperation = 'destination-in'; k.fillStyle = gr; k.fillRect(-rx, -rx, rx * 2, rx * 2);
    k.restore(); k.globalCompositeOperation = 'source-over';
  };
  const crop = (cx, cy, rx, ry) => {
    const c = mk(Math.ceil(rx * 2), Math.ceil(ry * 2));
    const k = c.getContext('2d');
    k.drawImage(glyph, cx - rx, cy - ry, rx * 2, ry * 2, 0, 0, rx * 2, ry * 2);
    feather(k, rx, ry, rx, ry);
    return c;
  };
  const lens = crop(L.x, L.y, lr, lr);
  const refl = crop(R.x, R.y, rrx, rry);

  // 5. la tela al posto dell'emoji (stessa misura), per la durata del giro
  const out = mk(W, H);
  out.className = 'siren-canvas';
  out.style.width = `${box.width}px`; out.style.height = `${box.height}px`;
  const o = out.getContext('2d');
  const layer = mk(W, H); const l = layer.getContext('2d');
  emoji.style.visibility = 'hidden';
  host.appendChild(out);

  const AX = P(GEO.axis, 0).x;
  const RL = Math.abs(L.x - AX) / Math.sin(0.8), th0 = -0.8;          // lente a sinistra, verso di noi
  const RB = Math.abs(R.x - AX) / Math.sin(0.8);                      // riflettore dalla parte opposta
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const C0 = Math.cos(th0);
  // toppa: cupola pulita solo dove stanno lente e riflettore, con bordi sfumati
  const patch = mk(W, H); const pk = patch.getContext('2d');
  const tmp = mk(W, H); const tk = tmp.getContext('2d');
  tk.drawImage(clean, 0, 0); feather(tk, L.x, L.y, lr * 1.08, lr * 1.08, 0.8); pk.drawImage(tmp, 0, 0);
  tk.clearRect(0, 0, W, H); tk.drawImage(clean, 0, 0); feather(tk, R.x, R.y, rrx * 1.1, rry * 1.1, 0.75); pk.drawImage(tmp, 0, 0);

  const draw = (th) => {
    const z = Math.cos(th), front = Math.max(0, z);
    const lx = AX + RL * Math.sin(th), bx = AX - RB * Math.sin(th);
    l.clearRect(0, 0, W, H);
    // copro lente e riflettore nella posa originale con il rosso della cupola (bordi sfumati)
    l.drawImage(patch, 0, 0);
    const drawRefl = () => {
      const s = (0.35 + 0.65 * Math.abs(z)) / (0.35 + 0.65 * C0);
      l.globalAlpha = Math.min(1, (0.55 + 0.45 * (1 - front * 0.5)) / (0.55 + 0.45 * (1 - C0 * 0.5)));
      l.drawImage(refl, bx - rrx * s, R.y - rry, rrx * 2 * s, rry * 2);
    };
    const drawLens = () => {
      const s = (0.3 + 0.7 * Math.abs(z)) / (0.3 + 0.7 * C0);
      l.globalAlpha = Math.min(1, (0.35 + 0.65 * front) / (0.35 + 0.65 * C0));
      l.drawImage(lens, lx - lr * s, L.y - lr, lr * 2 * s, lr * 2);
    };
    if (z >= 0) { drawRefl(); drawLens(); } else { drawLens(); drawRefl(); }
    l.globalAlpha = 1;
    // bagliore quando la luce punta verso di noi
    const gI = Math.max(0, (front * front - C0 * C0) / (1 - C0 * C0)); // 0 nella posa dell'emoji
    if (gI > 0.01) {
      const gr = l.createRadialGradient(lx, L.y, 0, lx, L.y, lr * 1.6);
      gr.addColorStop(0, `rgba(255,235,225,${0.5 * gI})`); gr.addColorStop(1, 'rgba(255,120,100,0)');
      l.globalCompositeOperation = 'lighter'; l.fillStyle = gr; l.fillRect(0, 0, W, H);
      l.globalCompositeOperation = 'source-over';
    }
    // tutto resta dentro la sagoma dell'emoji
    l.globalCompositeOperation = 'destination-in'; l.drawImage(glyph, 0, 0); l.globalCompositeOperation = 'source-over';
    o.clearRect(0, 0, W, H); o.drawImage(glyph, 0, 0);
    o.globalAlpha = mix; o.drawImage(layer, 0, 0); o.globalAlpha = 1;
  };
  // dissolvenza dall'emoji vera all'inizio del giro e verso l'emoji vera alla fine: nessuno scatto
  let mix = 0;
  const smooth = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

  // a fine giro la tela resta, con l'emoji ferma: nessuno scambio tela/testo, quindi la misura non cambia mai
  const finish = () => { mix = 0; draw(th0); };
  draw(th0);
  const t0 = performance.now() + NATIVE_SPIN.delay;
  const tick = (now) => {
    if (!out.isConnected) return;
    const p = Math.min(1, Math.max(0, (now - t0) / NATIVE_SPIN.duration));
    if (p >= 1) return finish();           // fine giro: di nuovo l'emoji vera
    mix = smooth(0, 0.14, p) * (1 - smooth(0.86, 1, p));
    draw(th0 + 2 * Math.PI * ease(p));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  host.__sirenDraw = (th, m = 1) => { mix = m; draw(th); }; host.__sirenTh0 = th0; // per i test
}
