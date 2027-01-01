const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("scene-canvas");
const ctx = canvas.getContext("2d");
let w = 0, h = 0;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

function resizeCanvas() {
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // match the drawing to the visible window (on iPhones, CSS 100vh is taller than what's visible)
  canvas.style.height = h + "px";
  document.getElementById("scene-svg").style.height = h + "px";
}

let sunHit = { x: -9999, y: -9999, r: 0 };

function overSun(clientX, clientY) {
  return Math.hypot(clientX - sunHit.x, clientY - sunHit.y) <= sunHit.r;
}

window.addEventListener("pointermove", (e) => {
  pointer.tx = e.clientX;
  pointer.ty = e.clientY;
  const interactive = e.target && e.target.closest && e.target.closest("a, button, .bio");
  document.body.style.cursor = !interactive && overSun(e.clientX, e.clientY) ? "pointer" : "";
});
window.addEventListener("pointerleave", () => {
  pointer.tx = -9999;
  pointer.ty = -9999;
  document.body.style.cursor = "";
});
document.addEventListener("click", (e) => {
  if (e.target && e.target.closest && e.target.closest("a, button, .bio, .sun-toggle")) return;
  if (overSun(e.clientX, e.clientY)) toggleNight();
});

const isNarrow = () => w < 640;
const horizonY = () => h * (isNarrow() ? 0.72 : 0.78);
const isNight = () => document.documentElement.classList.contains("scene-night");

let t = 0;

function drawLattice(horizonY) {
  const spacing = 40;
  const cols = Math.ceil(w / spacing) + 2;
  const rows = Math.ceil(horizonY / spacing) + 2;
  if (isNight()) {
    ctx.strokeStyle = "rgba(186, 212, 232, 0.14)";
    ctx.fillStyle = "rgba(245, 236, 203, 0.24)";
  } else {
    ctx.strokeStyle = "rgba(107, 97, 128, 0.32)";
    ctx.fillStyle = "rgba(107, 97, 128, 0.34)";
  }
  ctx.lineWidth = 0.5;

  const pts = [];
  for (let r = 0; r < rows; r++) {
    pts[r] = [];
    for (let c = 0; c < cols; c++) {
      const bx = c * spacing;
      const by = r * spacing;
      const ox = Math.sin(t * 0.7 + r * 0.5 + c * 0.3) * 3;
      const oy = Math.cos(t * 0.6 + c * 0.4 - r * 0.3) * 3;
      const dx = bx - pointer.x;
      const dy = by - pointer.y;
      const dist = Math.hypot(dx, dy);
      const warp = dist < 180 ? (1 - dist / 180) * 10 : 0;
      const px = bx + ox + (dist > 0 ? (dx / dist) * warp : 0);
      const py = by + oy + (dist > 0 ? (dy / dist) * warp : 0);
      pts[r][c] = { x: px, y: py };
      ctx.fillRect(px - 1.75, py - 1.75, 3, 3);
    }
  }

  ctx.beginPath();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = pts[r][c];
      if (c + 1 < cols) { ctx.moveTo(p.x, p.y); ctx.lineTo(pts[r][c + 1].x, pts[r][c + 1].y); }
      if (r + 1 < rows) { ctx.moveTo(p.x, p.y); ctx.lineTo(pts[r + 1][c].x, pts[r + 1][c].y); }
    }
  }
  ctx.stroke();
}

function render() {
  ctx.clearRect(0, 0, w, h);
  pointer.x += (pointer.tx - pointer.x) * 0.08;
  pointer.y += (pointer.ty - pointer.y) * 0.08;
  drawLattice(horizonY());
  if (!prefersReducedMotion) {
    t += 0.015;
    requestAnimationFrame(render);
  }
}

const svg = document.getElementById("scene-svg");
const n = (v) => Math.round(v * 10) / 10;

function bumpy(points, close) {
  let d = `M${points[0][0]},${points[0][1]}`;
  const last = close ? points.length : points.length - 1;
  for (let i = 0; i < last; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    const r = n(Math.hypot(x2 - x1, y2 - y1) * 0.62);
    d += ` A${r},${r} 0 0 1 ${x2},${y2}`;
  }
  return d + " Z";
}

function spin(deg, cx, cy, dur, begin) {
  return `<animateTransform attributeName="transform" type="rotate" values="${-deg} ${cx} ${cy};${deg} ${cx} ${cy};${-deg} ${cx} ${cy}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
}

const pineArt = `<g transform="translate(-42,-112)">
        <path class="sc-fill sc-line" d="M42,12c-1.5,3.7-3.3,6.4-4.5,11s-3,7.3-4.5,11q2-.5,4-1c-2,3.9-3,7.5-6.1,11.6-3,4-3.3,6.3-4.9,9.4q3.5-.5,7-1c-2.4,3.9-3.6,8.2-7.1,11.7s-4.6,7.5-6.9,11.3q5-.5,10-1c-2.9,4.1-3.5,7.9-8.6,12.3s-4.9,7.1-7.4,10.7h26v14h6v-14h26c-2.4-3.4-6.1-4.6-7.1-10.2s-5.9-8.5-8.9-12.8q5,.5,10,1c-2.7-4.4-4-1.1-8-13.1-3.9-12-4-6.6-6-9.9q3.5.5,7,1c-2.3-4.4-5.7-8.1-7-13.3s-2.7-5.1-4-7.7q2,.5,4,1c-1.6-4-4.1-6.1-4.9-12S43.4,15.3,42,12Z"/>
        <path class="sc-hatch" d="M42,12l9,22-4-1,11,21-7-1,14,23-10-1,16,23h-29V12Z"/>
        <rect class="ink" x="38.7" y="97.9" width="6.2" height="13.9"/>
        <path class="sc-line plum" style="stroke-opacity:0.45;stroke-width:0.2" d="M56.8,64.1 L40.7,83 M58.1,79 L42,97.8 M53.3,45.6 L37.2,64.5"/>
      </g>`;

function pine(x, y, scale, i) {
  return `<g transform="translate(${n(x)},${n(y)}) scale(${n(scale * 100) / 100})">
    <g>
      ${pineArt}
      ${spin(1.4, 0, 0, 5 + (i % 3), -i * 1.3)}
    </g>
  </g>`;
}

// Slightly gnarled Polylepis (Andean paper-bark tree) trunk with original hand-drawn canopy
const leafyTrunk = `<path class="sc-line" transform="translate(-52,-112)" d="M48.5,112 C50.5,101 47.5,91 50.5,78 M54.5,112 C53,101 55.5,91 53.5,78 M51,92 C45,86 41,82 37,76 M53.5,85 C58,79 61,74 64,68"/>`;
const leafyCanopy = `<g transform="translate(-52,-112)">
        <path class="sc-fill sc-line" d="M29.8,69.3c-6.9-1.2-10.4-6.1-7-13,.6-1.3.4-5.7,1.4-6.7-2.5-9.4,1-18.6,10.5-21.1,1.7-.4,3.3.5,5.1.6,2.7-7.1,13.7-10.3,20.7-6,1.3.8,6.1,6.2,7.1,7.3,11.3-.8,13.7,1.4,14.7,10.5.1,1.7-.5,5.8-.8,7.4,1.6,3,7.4,12.5,2,18.8-1,1.1-2.2,3.3-3.5,4.1-1.2,7.5-4.6,10.3-11.9,10.2s-4.9-1.6-6.1-2.2c-4.1,5.5-13.8,7.5-19.3,3.5-1.1-.8-.1-2.9-.9-4-5,2.3-11.7.6-15-3.8S29.9,70.4,29.8,69.3Z"/>
        <path class="sc-line soft" d="M58,68c6.2,2.2,13.1-1,15.4-7.2.3-.9.5-1.9.6-2.8M34,50c0-5.5,4.5-10,10-10M48,60c4.1.6,8-2,9-6"/>
        <path class="sc-line plum" style="stroke-opacity:0.45;stroke-width:0.8" d="M71.7,56.9c-1.5,2.4.6,5.4-4.5,7.1M37.7,47.4c1.9-1.9.5-5.3,5.8-5.8M77.9,71.2c-2.9,2.5-1.7,7.7-8.7,7.6"/>
      </g>`;

function leafy(x, y, scale, i) {
  return `<g transform="translate(${n(x)},${n(y)}) scale(${n(scale * 100) / 100})">
    ${leafyTrunk}
    <g>
      ${leafyCanopy}
      ${spin(1.6, 0, -34, 6 + (i % 2), -i * 1.1)}
    </g>
  </g>`;
}

function dog() {
  return `
    <g>
      <path class="dog-tail" d="M-28,-4 C-35,-4 -39,-8 -38,-13"/>
      <animateTransform attributeName="transform" type="rotate" values="0 -28 -4;0 -28 -4;-14 -28 -4;6 -28 -4;-14 -28 -4;0 -28 -4" keyTimes="0;0.55;0.65;0.75;0.85;1" dur="5s" repeatCount="indefinite"/>
    </g>
    <path class="dog-solid" d="M-30,0 C-32,-8 -26,-15 -16,-15 C-8,-15 -2,-16 3,-18 C5,-24 8,-30 14,-30 C18,-31 21,-29 22,-27 L28,-25 C30,-24.5 30,-21.5 28,-21 L21,-19.5 C19,-19 18,-17 18,-14 C18,-10 20,-5 24,-4 L31,-4 C33,-4 33,0 31,0 Z"/>
    <path class="dog-line light" d="M-24,-2 C-26,-9 -18,-12 -12,-8"/>
    <g>
      <path class="dog-ear" d="M12,-29 C8,-27 7,-21 9,-18 C11,-16 13,-18 13.5,-21 C14,-24 13.5,-27 12,-29 Z"/>
      <animateTransform attributeName="transform" type="rotate" values="0 12 -29;0 12 -29;6 12 -29;-2 12 -29;0 12 -29" keyTimes="0;0.7;0.78;0.88;1" dur="8s" repeatCount="indefinite"/>
    </g>
    <circle cx="19.5" cy="-25.8" r="1.2" class="dog-eye"/>`;
}

// Delicate long-tailed quinde (Andean hummingbird) hovering beside a tall chuquiragua blossom
function quindeWithFlower() {
  return `
    <!-- Tall chuquiragua blossom on the bank -->
    <g>
      <path class="plant" d="M-18,0 Q-17,-9 -15,-18 M-15,-18 l-2.4,-2.6 M-15,-18 l0,-3.2 M-15,-18 l2.4,-2.6"/>
      <circle class="flower chuquiragua" cx="-15" cy="-19.4" r="2.1"/>
      ${spin(2.2, -18, 0, 4.4, -1.2)}
    </g>
    <!-- Hovering long-tailed quinde facing the chuquiragua -->
    <g transform="translate(-1,-31) scale(0.45)">
      <g>
        <g>
          <path class="quinde-wing-back" d="M2,-5 C8,-12 16,-16 23,-15 C19,-10 12,-6 4,-3 Z"/>
          <animateTransform attributeName="transform" type="rotate" values="-16 2 -4;14 2 -4;-16 2 -4" dur="0.18s" repeatCount="indefinite"/>
        </g>
        <g>
          <path class="quinde-wing" d="M0,-4 C4,-13 12,-19 20,-19 C17,-12 10,-6 2,-2 Z"/>
          <path class="sc-line soft" d="M4,-6 C9,-11 14,-15 18,-17"/>
          <animateTransform attributeName="transform" type="rotate" values="16 1 -3;-18 1 -3;16 1 -3" dur="0.16s" repeatCount="indefinite"/>
        </g>
        <path class="quinde-bill" d="M-8.5,-5.5 L-22,-5.8"/>
        <path class="quinde-body" d="M-8.5,-5.5 C-8,-8 -5,-9 -2.5,-7.5 C0,-6 3,-3.5 5.5,0.5 C8.5,5 13,9 19,12.5 C14,11 9.5,8.5 6.5,5.5 C8.5,9 11,12.5 14.5,15 C10,12.5 6,9 3,4.5 C-1,3.5 -4.5,1.5 -6.5,-1.5 C-7.8,-3.2 -8.5,-4.2 -8.5,-5.5 Z"/>
        <path class="quinde-gorget" d="M-7.4,-3.4 C-6.2,-1.4 -4.4,0 -2.4,0.8"/>
        <circle class="quinde-eye" cx="-5.8" cy="-6" r="0.8"/>
        <animateTransform attributeName="transform" type="translate" values="0 -1.5;1.5 1.5;-1 -0.5;0 -1.5" dur="3.4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>
      </g>
    </g>`;
}

// Minimalist Andean balsa de totora (reed sailboat) + night lantern glow
function boat() {
  const hull = "M-35,-12 C-30,-4 -19,-3 0,-3 C19,-3 30,-4 35,-12 C33,1 21,7 0,7 C-21,7 -33,1 -35,-12 Z";
  return `
    <path class="sc-line" d="M-1,-3 L-1,-52"/>
    <path class="boat-flag" d="M-1,-52 l9,2.5 -9,2.5 V-52 Z"/>
    <path class="sc-fill sc-line" d="M-12,-46 C-1,-47 10,-46 19,-44 C22,-32 23,-20 20,-9 L-14,-9 C-12,-21 -12,-34 -12,-46 Z"/>
    <path class="sc-line soft" d="M-12,-34 C0,-35 11,-34 21,-32 M-13,-22 C0,-23 11,-22 22,-20"/>
    <path class="boat-fine" stroke-opacity="0.45" d="M6,-22 L19,-18.5 M6.8,-20.2 L19.8,-16.8 M7.8,-14 L20.4,-10.8 M8,-12.4 L19.6,-9.5"/>
    <path class="sc-fill sc-line" d="${hull}"/>
    <path class="sc-hatch" d="${hull}"/>
    <path class="boat-lash" d="M-21,-3 C-21,1 -20,3 -18,5 M-11,-3 C-11,1 -10,4 -9,6 M0,-3 L0,6.5 M11,-3 C11,1 10,4 9,6 M21,-3 C21,1 20,3 18,5"/>
    <path class="boat-fine" stroke-opacity="0.24" d="M9.1,6.6 L13.6,1 M16.9,5.9 L21.4,0.3 M19.9,4.6 L24.4,-1"/>
    <path class="sc-line plum" stroke-opacity="0.22" d="M-30,12 L30,12 M-18,16 L18,16"/>
    <!-- Warm bow lantern (visible in Andean night mode) -->
    <g class="boat-lantern">
      <circle cx="24" cy="-9" r="14" class="lantern-halo"/>
      <path d="M24,-6 L24,-10" stroke="#DCE7F0" stroke-width="0.7" stroke-opacity="0.7"/>
      <circle cx="24" cy="-9" r="2.2" class="lantern-core"/>
      <path class="lantern-reflect" d="M16,11 L30,11 M19,15 L28,15 M21,19 L26,19" stroke-opacity="0.48"/>
    </g>`;
}

// Soaring Andean Condor (minimalist sweeping silhouette with splayed wingtips & white collar)
function condor() {
  return `
    <path class="condor-body" d="M-28,-5 C-22,-7 -13,-6.5 -4,-2.5 C-1.5,-1.5 0.5,-2.5 2,-4.8 C3.4,-6.4 5.2,-6.8 6.4,-5.8 C5.2,-4.6 4,-3.2 4.2,-2.2 C12,-5.5 20,-6 28,-3.2 L24.5,-1.8 L27.5,-0.5 L23,-0.2 L25,1.2 L20,0.6 C14,-0.6 8.5,0 3.5,2.2 L5.2,7.2 C2.2,8.4 -1.4,8.4 -4.2,7 L-2.4,2.2 C-7.8,0 -14,-0.8 -20,0.5 L-24.5,1.2 L-22,-0.2 L-27,-0.8 L-23.5,-2 L-28,-3.2 Z"/>
    <path class="condor-collar" d="M0.6,-2.8 C2,-2.2 3.2,-2.2 4.2,-2.7"/>
    <path class="condor-wing-bar" d="M-19,-3.4 C-13,-4.2 -8,-3.4 -4,-1.8 M6.5,-2.2 C11.5,-3.6 17,-3.6 21,-2.2"/>`;
}

// Southern Cross (Crux / Chakana) + Pointers + quiet highland starfield (shown in night mode)
function nightStars(w, H, peakX, peakY, s) {
  const cx = isNarrow() ? w * 0.28 : w * 0.55;
  const cy = isNarrow() ? Math.max(88, peakY - 90) : Math.max(96, h * 0.21);
  const sc = s * (isNarrow() ? 0.85 : 1);

  // Crux (Southern Cross) stars relative to (cx, cy): Gacrux (top), Acrux (bottom), Mimosa (left), Imai (right), Epsilon
  const gacrux = [cx + 4 * sc, cy - 30 * sc];
  const acrux = [cx - 4 * sc, cy + 32 * sc];
  const mimosa = [cx - 24 * sc, cy - 4 * sc];
  const imai = [cx + 22 * sc, cy - 8 * sc];
  const eps = [cx + 12 * sc, cy + 8 * sc];
  // Alpha & Beta Centauri (Southern Pointers)
  const hadar = [cx - 56 * sc, cy + 20 * sc];
  const rigil = [cx - 78 * sc, cy + 30 * sc];

  const spark = (x, y, r) => `<g transform="translate(${n(x)},${n(y)})">
      <path d="M0,${n(-r * 2.3)} L${n(r * 0.45)},${n(-r * 0.45)} L${n(r * 2.3)},0 L${n(r * 0.45)},${n(r * 0.45)} L0,${n(r * 2.3)} L${n(-r * 0.45)},${n(r * 0.45)} L${n(-r * 2.3)},0 L${n(-r * 0.45)},${n(-r * 0.45)} Z" class="star-dot"/>
    </g>`;

  const r = seeded(29);
  let field = "";
  const count = isNarrow() ? 14 : 24;
  for (let i = 0; i < count; i++) {
    const sx = w * (isNarrow() ? 0.06 + r() * 0.88 : 0.36 + r() * 0.6);
    const sy = 28 + r() * (Math.max(120, peakY - 24));
    const sr = 0.7 + r() * 1.05;
    const op = n(0.35 + r() * 0.55);
    field += `<circle cx="${n(sx)}" cy="${n(sy)}" r="${n(sr)}" class="star-dot" opacity="${op}"/>`;
  }

  return `<g class="night-stars" aria-hidden="true">
      ${field}
      <!-- Southern Cross (Crux / Chakana) -->
      <path class="star-line" d="M${n(gacrux[0])},${n(gacrux[1])} L${n(acrux[0])},${n(acrux[1])} M${n(mimosa[0])},${n(mimosa[1])} L${n(imai[0])},${n(imai[1])}"/>
      ${spark(acrux[0], acrux[1], 2.2)}
      ${spark(mimosa[0], mimosa[1], 1.9)}
      ${spark(gacrux[0], gacrux[1], 1.8)}
      ${spark(imai[0], imai[1], 1.5)}
      <circle cx="${n(eps[0])}" cy="${n(eps[1])}" r="1.2" class="star-dot" opacity="0.85"/>
      <!-- Pointers (Alpha & Beta Centauri) -->
      ${isNarrow() ? "" : `<path class="star-line" d="M${n(rigil[0])},${n(rigil[1])} L${n(hadar[0])},${n(hadar[1])}"/>${spark(rigil[0], rigil[1], 1.9)}${spark(hadar[0], hadar[1], 1.6)}`}
    </g>`;
}

function waveRow(y, amp, period, opacity, dur, dir) {
  let d = `M${-period * 2},${n(y)} Q${-period * 2 + period / 4},${n(y - amp)} ${-period * 2 + period / 2},${n(y)}`;
  for (let x = -period * 2 + period; x <= w + period * 2; x += period / 2) d += ` T${x},${n(y)}`;
  const to = dir > 0 ? period : -period;
  return `<path class="sc-line plum" stroke-opacity="${opacity}" d="${d}">
      <animateTransform attributeName="transform" type="translate" values="0 0;${to} 0" dur="${dur}s" repeatCount="indefinite"/>
    </path>`;
}

const mountainArt = `<g transform="translate(-642,-318)">
      <path class="sc-fill sc-line faint-stroke" d="M12,318c37.3-15,154.6-71.1,170.2-75.3s20-12.4,25.6-12.6c10.2-9.2,77.8-55.1,111-53.6,46.3-37.4,77.7-61.3,125.2-42.1,96.3,1.4,165.5,151,180,183.6H12Z"/>
      <path class="sc-hatch-light" d="M12,318c216-73.4,302.4-183.6,432-183.6s90,110.2,180,183.6H12Z"/>
      <path class="sc-fill sc-line strong" d="M228,318c72.5-12.2,190.8-92.7,208.7-119.7s50.5-48.3,50.5-48.3c0,0,28.5-22.5,51.2-52.5s38-41.2,60.4-67.1c9.6-6.2,28.8-18.4,28.8-18.4l32.4,3.7,28.8,14.7c79.2,88.7,192.6,263.1,295.2,287.6H228Z"/>
      <path class="sc-hatch" d="M688.8,30.4c79.2,88.7,192.6,263.1,295.2,287.6h-277.2C663.6,226.2,685.2,134.4,688.8,30.4Z"/>
      <path class="sc-line soft" d="M642,15.1c-14.4,88.7,36,165.2,21.6,302.9"/>
      <path class="sc-line plum" style="stroke-opacity:0.45;stroke-width:0.2" d="M486.3,154.3 L444.7,194 M513,130.1 L454.1,190 M483.5,164.5 L424.6,224.3"/>
      <path class="snow" d="M598.8,30.4l28.8-18.4s9.2-4,32.4,3.7,28.8,14.7,28.8,14.7c0,0,50.4,53.7,50.4,64.2s-21.6-6.1-21.6-6.1c-7.2,24.5-17.8,18.6-21.6,3.1s-21.6-3.1-21.6-3.1c-5.8,59.8-19.2,32.6-28.8,0,0,0-15.7,8.6-25.2-3.1s-12.9,3.9-25.2-3-28.2,8.5-39.6,6.1S598.8,30.4,598.8,30.4Z"/>
    </g>`;

// Subtle Inti sun rays (alternating short straight & gently wavy rays)
function intiRays(cx, cy, rInner, rOuter) {
  let d = "";
  const count = 12;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const x1 = cx + ca * rInner, y1 = cy + sa * rInner;
    const x2 = cx + ca * rOuter, y2 = cy + sa * rOuter;
    if (i % 2 === 0) {
      d += `M${n(x1)},${n(y1)} L${n(x2)},${n(y2)} `;
    } else {
      const midR = (rInner + rOuter) / 2;
      const px = -sa * 2.4, py = ca * 2.4;
      const xm = cx + ca * midR + px, ym = cy + sa * midR + py;
      d += `M${n(x1)},${n(y1)} Q${n(xm)},${n(ym)} ${n(x2)},${n(y2)} `;
    }
  }
  return d;
}

function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pajonal (wind-swept Andean páramo bunchgrass)
function pajonalTuft(r) {
  const blades = 3 + Math.floor(r() * 4);
  let d = "";
  const wind = 1.6 + r() * 2.2;
  for (let b = 0; b < blades; b++) {
    const bx = (r() - 0.5) * 4.5;
    const hgt = 4.5 + r() * 7.5;
    const lean = wind + (b - blades / 2) * 1.9 + (r() - 0.5) * 3;
    d += `M${n(bx)},0 Q${n(bx + lean * 0.28)},${n(-hgt * 0.65)} ${n(bx + lean)},${n(-hgt)} `;
  }
  return `<path class="plant" d="${d}"/>`;
}

// Frailejón (Espeletia — iconic Andean páramo rosette on a slender stem)
function frailejon(r) {
  const stemH = 5.5 + r() * 6.5;
  const rx = 3.8 + r() * 1.8;
  let d = `M0,0 L0,${n(-stemH)} `;
  const petals = 7;
  for (let k = 0; k < petals; k++) {
    const a = -Math.PI + (k / (petals - 1)) * Math.PI;
    const lx = Math.cos(a) * rx;
    const ly = -stemH + Math.sin(a) * (rx * 0.78) - 1;
    d += `M0,${n(-stemH)} L${n(lx)},${n(ly)} `;
  }
  const hasStalk = r() > 0.45;
  const stalk = hasStalk
    ? `<path class="plant" d="M0,${n(-stemH - rx * 0.6)} Q${n((r() - 0.5) * 3)},${n(-stemH - rx - 3)} ${n((r() - 0.5) * 2.5)},${n(-stemH - rx - 5.5)}"/><circle class="flower" cx="${n((r() - 0.5) * 2)}" cy="${n(-stemH - rx - 6)}" r="1.2"/>`
    : "";
  return `<path class="frailejon" d="${d}"/>${stalk}`;
}

// Chuquiragua (Flor nacional de los Andes — slender stem with ochre starburst blossom)
function chuquiragua(r) {
  const hgt = 7.5 + r() * 6.5;
  const bend = (r() - 0.4) * 5;
  const head = 1.6 + r() * 0.9;
  const isChuqui = r() > 0.4;
  const cls = isChuqui ? " chuquiragua" : (r() > 0.5 ? "" : " white");
  const bx = bend, by = -hgt;
  const rays = isChuqui
    ? `<path class="plant" d="M${n(bx)},${n(by)} l-2,-2.2 M${n(bx)},${n(by)} l0,-2.8 M${n(bx)},${n(by)} l2,-2.2"/>`
    : "";
  return `<path class="plant" d="M0,0 Q${n(bend * 0.2)},${n(-hgt * 0.6)} ${n(bx)},${n(by)}"/>${rays}
      <circle class="flower${cls}" cx="${n(bx)}" cy="${n(by - head * 0.5)}" r="${n(head)}"/>`;
}

function cushion(r) {
  const wd = 7 + r() * 8, ht = 3.2 + r() * 3.5, peak = (r() - 0.5) * wd * 0.5;
  return `<path class="plant plant-fill" d="M${n(-wd / 2)},0 C${n(-wd / 2)},${n(-ht * 0.9)} ${n(peak - wd * 0.2)},${n(-ht * 1.15)} ${n(peak)},${n(-ht)} C${n(peak + wd * 0.15)},${n(-ht * 1.2)} ${n(wd / 2)},${n(-ht * 0.8)} ${n(wd / 2)},0 Z"/>`;
}

function pebble(r) {
  const rx = 1.5 + r() * 1.8, ry = 0.9 + r() * 0.8;
  return `<ellipse class="plant plant-fill" cx="0" cy="${n(-ry * 0.7)}" rx="${n(rx)}" ry="${n(ry)}"/>`;
}

function groundPlants(xa, xb, y, s) {
  const r = seeded(11);
  let out = "";
  let x = xa + r() * 8;
  while (x < xb) {
    const pick = r();
    const sc = s * (0.95 + r() * 0.55);
    let art;
    if (pick < 0.44) art = pajonalTuft(r);
    else if (pick < 0.66) art = frailejon(r);
    else if (pick < 0.81) art = chuquiragua(r);
    else if (pick < 0.91) art = cushion(r);
    else art = pebble(r);
    const sway = pick < 0.81 ? spin(n(1.8 + r() * 2.6), 0, 0, n(3.2 + r() * 3), n(-r() * 5)) : "";
    out += `<g transform="translate(${n(x)},${n(y)}) scale(${n(sc * 100) / 100})"><g>${art}${sway}</g></g>`;
    x += r() < 0.35 ? 3 + r() * 4.5 : 8 + r() * 18;
  }
  return out;
}

function toggleNight() {
  document.documentElement.classList.toggle("scene-night");
  if (prefersReducedMotion) render();
}

function bindSunToggle() {
  const el = svg.querySelector(".sun-toggle");
  if (!el) return;
  el.addEventListener("click", toggleNight);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleNight();
    }
  });
}

function buildScene() {
  const H = horizonY();                                // horizon
  const s = Math.max(0.65, Math.min(1.15, w / 1300));  // element scale

  const peakX = w * 0.76;
  const peakY = Math.max(h * 0.34, H - Math.min(w, h) * 0.34);
  const bh = Math.min(w * 0.36, 360);
  const mh = H - peakY;
  const leftX = peakX - bh * 1.15;
  const rightX = peakX + bh * 0.95;
  const sunR = 34 * s;
  const sunX = Math.min(w - (sunR + 24 * s), peakX + bh * (isNarrow() ? 0.5 : 0.6));
  const sunY = peakY + mh * (isNarrow() ? -0.06 : 0.12);
  sunHit = { x: sunX, y: sunY, r: sunR + 24 * s };

  let reflection = "";
  for (let i = 1; i <= 5; i++) {
    const half = ((rightX - leftX) / 2) * (1 - i * 0.16);
    const cx = (leftX + rightX) / 2 + bh * 0.05;
    reflection += `M${n(cx - half)},${n(H + 8 + i * 9)} L${n(cx + half)},${n(H + 8 + i * 9)} `;
  }

  const bankH = 10 * s;
  const bankTop = H - bankH;
  const x0 = w * 0.38 - 60, x1 = w * 0.7 + 120;
  const ease = Math.min(90, (x1 - x0) / 3);
  const bank = `M${n(x0)},${n(H)} C${n(x0 + ease * 0.45)},${n(H)} ${n(x0 + ease * 0.45)},${n(bankTop)} ${n(x0 + ease)},${n(bankTop)} L${n(x1 - ease)},${n(bankTop)} C${n(x1 - ease * 0.45)},${n(bankTop)} ${n(x1 - ease * 0.45)},${n(H)} ${n(x1)},${n(H)} Z`;

  const trees = [
    { f: 0.42, hgt: 70, kind: "pine" },
    { f: 0.46, hgt: 96, kind: "pine" },
    { f: 0.5, hgt: 64, kind: "leafy" },
    { f: 0.535, hgt: 82, kind: "pine" },
    { f: 0.58, hgt: 54, kind: "leafy" },
    { f: 0.62, hgt: 66, kind: "pine" },
    { f: 0.656, hgt: 44, kind: "pine" }
  ];
  const treeMarkup = trees.map((tr, i) => {
    const sc = (tr.hgt / 100) * s;
    return tr.kind === "pine" ? pine(w * tr.f, bankTop + 1, sc, i) : leafy(w * tr.f, bankTop + 1, sc, i);
  }).join("");

  const plants = groundPlants(x0 + ease * 0.8, x1 - ease * 0.95, bankTop + 0.5, s);

  const cloudShape = bumpy([[-44, 0], [-36, -14], [-16, -24], [8, -22], [28, -14], [44, 0]], false);
  const cloud = (x, y, scale, dur, begin) => `<g transform="translate(${n(x)},${n(y)})">
      <g>
        <g transform="scale(${n(scale * 100) / 100})"><path class="sc-fill sc-line" d="${cloudShape}"/><path class="sc-line soft" d="M-24,-6 a10,10 0 0 1 12,-8 M6,-8 a9,9 0 0 1 10,-6"/></g>
        <animateTransform attributeName="transform" type="translate" values="-40 0;40 0;-40 0" keyTimes="0;0.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      </g>
    </g>`;

  // Soaring Andean condor riding a thermal near the volcano peak
  const condorX = isNarrow() ? w * 0.44 : w * 0.62;
  const condorY = isNarrow() ? peakY - mh * 0.1 : peakY - mh * 0.08;
  const condorMarkup = `<g transform="translate(${n(condorX)},${n(condorY)})">
      <g>
        <g transform="scale(${n(s * 88) / 100})">
          ${condor()}
          <animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
        </g>
        <animateTransform attributeName="transform" type="translate" values="-28 4;28 -6;-28 4" keyTimes="0;0.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="30s" repeatCount="indefinite"/>
      </g>
    </g>`;

  const dogX = w * 0.686;
  const quindeX = Math.min(x1 - ease * 0.55, dogX + (isNarrow() ? 32 : 44) * s);
  const boatX = w * 0.82, boatY = H + 40;

  let waves = "";
  for (let i = 0; i < 4; i++) {
    waves += waveRow(H + 18 + i * 20, 2 - i * 0.3, 170 + i * 30, n((0.3 - i * 0.06) * 100) / 100, 9 + i * 2, i % 2 ? -1 : 1);
  }

  const raysPath = intiRays(sunX, sunY, sunR + 8 * s, sunR + 21 * s);
  // Crescent moon path centered at (sunX, sunY) with radius sunR * 0.92
  const mr = sunR * 0.92;
  const moonPath = `M${n(sunX + mr * 0.36)},${n(sunY - mr * 0.92)} A${n(mr)},${n(mr)} 0 1 0 ${n(sunX + mr * 0.72)},${n(sunY + mr * 0.68)} A${n(mr * 0.76)},${n(mr * 0.76)} 0 1 1 ${n(sunX + mr * 0.36)},${n(sunY - mr * 0.92)} Z`;

  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.innerHTML = `
    <defs>
      <pattern id="hatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(40)">
        <line x1="0" y1="0" x2="0" y2="5" style="stroke: var(--plum)" stroke-opacity="0.36" stroke-width="1"/>
      </pattern>
      <pattern id="hatch-light" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(-35)">
        <line x1="0" y1="0" x2="0" y2="7" style="stroke: var(--plum)" stroke-opacity="0.2" stroke-width="1"/>
      </pattern>
      <radialGradient id="lantern-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FCE49C" stop-opacity="0.65"/>
        <stop offset="45%" stop-color="#F5D37A" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#F5D37A" stop-opacity="0"/>
      </radialGradient>
    </defs>

    ${nightStars(w, H, peakX, peakY, s)}

    ${isNarrow() ? "" : cloud(w * 0.66, h * 0.2, 1.1 * s, 46, -10) + cloud(w * 0.88, h * 0.12, 0.8 * s, 60, -35)}

    <!-- Hidden Easter egg: click the sun (or crescent moon) to toggle Andean night sky -->
    <g class="sun sun-toggle" role="button" tabindex="0" aria-label="Toggle Andean night sky">
      <title>Toggle Andean night sky</title>
      <circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR + 24 * s)}" fill="transparent"/>
      <g class="sun-day">
        <path d="${raysPath}" class="sun-ray"/>
        <circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR + 24 * s)}" class="sun-ring" stroke-dasharray="2 7"/>
        <circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR + 6 * s)}" class="sun-ring"/>
        <circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" class="sun-disc"/>
      </g>
      <g class="moon-night">
        <circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR + 18 * s)}" class="moon-ring" stroke-dasharray="2 8"/>
        <path d="${moonPath}" class="moon-disc"/>
      </g>
    </g>

    ${condorMarkup}

    <g transform="translate(${n(peakX)},${n(H)}) scale(${n((bh / 360) * 1000) / 1000},${n((mh / 306) * 1000) / 1000})">
      ${mountainArt}
    </g>

    <rect x="0" y="${n(H)}" width="${w}" height="${n(h - H)}" class="sc-fill"/>
    <path class="sc-line plum" stroke-opacity="0.45" d="M0,${n(H)} L${w},${n(H)}"/>
    <path class="sc-line faint" stroke-dasharray="14 7" d="${reflection}"/>
    ${waves}

    <path class="sc-fill sc-line" d="${bank}"/>
    ${treeMarkup}
    ${plants}

    <g transform="translate(${n(dogX)},${n(bankTop + 0.5)}) scale(${n(s * 75) / 100})">
      ${dog()}
    </g>

    <g transform="translate(${n(quindeX)},${n(bankTop + 0.5)}) scale(${n(s * 78) / 100})">
      ${quindeWithFlower()}
    </g>

    <g transform="translate(${n(boatX)},${n(boatY)})">
      <g>
      <g transform="scale(${n(s * 100) / 100})">
        <g>
          ${boat()}
          <animateTransform attributeName="transform" type="rotate" values="-2.5;2.5;-2.5" dur="4.6s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
          <animateTransform attributeName="transform" type="translate" values="0 -1.5;0 1.5;0 -1.5" dur="3.1s" additive="sum" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
        </g>
      </g>
      <animateTransform attributeName="transform" type="translate" values="-24 0;24 0;-24 0" keyTimes="0;0.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="44s" repeatCount="indefinite"/>
      </g>
    </g>`;

  bindSunToggle();
  if (prefersReducedMotion) svg.pauseAnimations();
}

let resizeTimer;
// Mobile browsers fire "resize" when their toolbar shows or hides while scrolling.
// Ignore those small height-only changes; rebuild only on real size changes.
function onResize() {
  const sameWidth = window.innerWidth === w;
  const smallHeightChange = Math.abs(window.innerHeight - h) <= 150;
  if (sameWidth && smallHeightChange) return;
  resizeCanvas();
  if (prefersReducedMotion) render();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildScene, 120);
}

window.addEventListener("resize", onResize);
resizeCanvas();
buildScene();
render();
