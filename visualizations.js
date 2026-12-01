let currentViz = 'terrain';
let rotY = 0.45, rotX = 0.22, zoom3D = 1.0, isDragging = false, prevMouse = { x: 0, y: 0 };
let hitTargets = new Array(), animStarted = false, hoveredIdx = -1;

const STARS_3D = Array.from({ length: 85 }, (_, i) => ({
  x: Math.sin(i * 19.3) * 0.48 + 0.5,
  y: Math.cos(i * 31.7) * 0.48 + 0.5,
  s: (i % 4 === 0) ? 2.6 : 1.5,
  c: i % 5 === 0 ? '#6366f1' : i % 7 === 0 ? '#22d3ee' : '#475569'
}));

const GEO_VERTS = new Array();
const GEO_EDGES = new Array();
(function buildGeodesic() {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw = new Array(
    new Array(-1, t, 0), new Array(1, t, 0), new Array(-1, -t, 0), new Array(1, -t, 0),
    new Array(0, -1, t), new Array(0, 1, t), new Array(0, -1, -t), new Array(0, 1, -t),
    new Array(t, 0, -1), new Array(t, 0, 1), new Array(-t, 0, -1), new Array(-t, 0, 1)
  );
  const vMap = {};
  const addV = (x, y, z) => {
    const l = Math.hypot(x, y, z);
    const nx = (x / l) * 1.48, ny = (y / l) * 1.48, nz = (z / l) * 1.48;
    const key = nx.toFixed(3) + "_" + ny.toFixed(3) + "_" + nz.toFixed(3);
    if (vMap[key] !== undefined) return vMap[key];
    const idx = GEO_VERTS.length;
    GEO_VERTS.push({ x: nx, y: ny, z: nz });
    vMap[key] = idx;
    return idx;
  };
  const faces = new Array(
    new Array(0,11,5), new Array(0,5,1), new Array(0,1,7), new Array(0,7,10), new Array(0,10,11),
    new Array(1,5,9), new Array(5,11,4), new Array(11,10,2), new Array(10,7,6), new Array(7,1,8),
    new Array(3,9,4), new Array(3,4,2), new Array(3,2,6), new Array(3,6,8), new Array(3,8,9),
    new Array(4,9,5), new Array(2,4,11), new Array(6,2,10), new Array(8,6,7), new Array(9,8,1)
  );
  const eSet = {};
  const addE = (a, b) => {
    const k = a < b ? a + "_" + b : b + "_" + a;
    if (!eSet[k]) { eSet[k] = true; GEO_EDGES.push(new Array(a, b)); }
  };
  faces.forEach(f => {
    const v0 = raw.at(f.at(0)), v1 = raw.at(f.at(1)), v2 = raw.at(f.at(2));
    const a = addV(v0.at(0), v0.at(1), v0.at(2)), b = addV(v1.at(0), v1.at(1), v1.at(2)), c = addV(v2.at(0), v2.at(1), v2.at(2));
    const ab = addV((v0.at(0)+v1.at(0))/2, (v0.at(1)+v1.at(1))/2, (v0.at(2)+v1.at(2))/2);
    const bc = addV((v1.at(0)+v2.at(0))/2, (v1.at(1)+v2.at(1))/2, (v1.at(2)+v2.at(2))/2);
    const ca = addV((v2.at(0)+v0.at(0))/2, (v2.at(1)+v0.at(1))/2, (v2.at(2)+v0.at(2))/2);
    addE(a, ab); addE(ab, ca); addE(ca, a); addE(b, bc); addE(bc, ab); addE(ab, b);
    addE(c, ca); addE(ca, bc); addE(bc, c); addE(ab, bc); addE(bc, ca); addE(ca, ab);
  });
})();

function getPalette() {
  const h = String.fromCharCode(35);
  return new Array(h+'06b6d4', h+'0891b2', h+'0d9488', h+'059669', h+'10b981', h+'6366f1', h+'4f46e5', h+'ca8a04', h+'eab308');
}

const VIZ_META = {
  terrain: { title: "3D Competency Geodesic Constellation", caption: "DRAG IN 3D TO ROTATE · SCROLL TO ZOOM · HOVER OR CLICK ANY SKILL SPHERE" },
  polar: { title: "Polar Domain Proficiency Bars", caption: "HOVER ANY RADIAL SECTOR TO HIGHLIGHT · CLICK TO FILTER DOMAIN" },
  boxplot: { title: "Domain Proficiency Distribution Boxplot", caption: "HOVER BOX TO INSPECT Q1 / MEDIAN / Q3 / MIN-MAX · CLICK TO FILTER" },
  radar: { title: "Polar Spider Radar Matrix (Domain Polygon)", caption: "HOVER VERTEX TO INSPECT DOMAIN SCORE · CONCENTRIC RINGS MARK 25%–100%" },
  clusters: { title: "Track-Wise Competency Super-Clusters", caption: "STRATEGIC ENGINEERING PILLARS · HOVER OR CLICK ANY DOMAIN PILL TO FILTER" },
  ecdf: { title: "Empirical Cumulative Distribution (ECDF)", caption: "HOVER STEP POINTS TO INSPECT INDIVIDUAL SKILL PERCENTILES" },
  honeycomb: { title: "Hexagonal Cyber Competency Honeycomb Grid", caption: "HOVER ANY COMPETENCY TILE TO HIGHLIGHT · CLICK TO FILTER DOMAIN" },
  stem: { title: "Domain Proficiency Stem & Whisker Plot", caption: "HOVER STEM TO INSPECT MIN–MAX WHISKER RANGE · CLICK TO FILTER" },
  treemap: { title: "Proportional Area Treemap", caption: "TREEMAP BLOCK DISTRIBUTION: AREA SIZE IS PROPORTIONAL TO SKILL PROFICIENCY · CLICK TO FILTER" }
};
function getDomainStats() {
  const map = {};
  PORTFOLIO_DATA.skills.forEach(s => {
    if (!map[s.domain]) map[s.domain] = { domain: s.domain, sum: 0, count: 0, skills: new Array() };
    map[s.domain].sum += s.level;
    map[s.domain].count += 1;
    map[s.domain].skills.push(s);
  });
  return Object.values(map).map(d => ({
    domain: d.domain,
    avg: Math.round(d.sum / d.count),
    min: Math.min(...d.skills.map(x => x.level)),
    max: Math.max(...d.skills.map(x => x.level)),
    count: d.count,
    skills: d.skills
  }));
}

function project3D(x, y, z, w, h) {
  const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
  const x1 = x * cosY - z * sinY, z1 = z * cosY + x * sinY;
  const y2 = y * cosX - z1 * sinX, z2 = z1 * cosX + y * sinX + 16;
  const scale = (450 * zoom3D) / Math.max(4, z2);
  return { sx: w / 2 + x1 * scale, sy: h / 2 - y2 * scale, scale, depth: z2 };
}

function drawHoverHUD(ctx, w, h, text) {
  if (!text) return;
  ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
  const tw = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(7, 15, 30, 0.95)';
  ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, h - 32, tw, 22, 6); ctx.fill();
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, h - 17);
}

function drawViz() {
  const canvas = document.getElementById('terrain-canvas');
  const wrap = document.getElementById('terrain-wrapper');
  if (!canvas || !wrap) return;
  const dpr = window.devicePixelRatio || 1;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);

  const isDark = document.documentElement.classList.contains('dark');
  const textCol = isDark ? '#e2e8f0' : '#0f172a';
  const gridCol = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(71, 85, 105, 0.2)';
  const palette = getPalette();
  const domains = getDomainStats();
  const skills = PORTFOLIO_DATA.skills;

  ctx.fillStyle = isDark ? '#050a14' : '#f1f5f9';
  ctx.fillRect(0, 0, w, h);
  hitTargets = new Array();

  if (currentViz === 'terrain') {
    STARS_3D.forEach(st => { ctx.fillStyle = st.c; ctx.fillRect(st.x * w, st.y * h, st.s, st.s); });
    const center = project3D(0, 0, 0, w, h);
    const pVerts = GEO_VERTS.map(v => project3D(v.x, v.y, v.z, w, h));

    const nodes = skills.map((s, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / skills.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const rad3D = 5.0 + (idx % 3) * 0.85;
      const pos = project3D(rad3D * Math.sin(phi) * Math.cos(theta), rad3D * Math.cos(phi) * 0.72, rad3D * Math.sin(phi) * Math.sin(theta), w, h);
      const col = s.level >= 91 ? '#eab308' : s.level >= 88 ? '#22d3ee' : s.level >= 85 ? '#6366f1' : '#10b981';
      return { s, pos, color: col, idx };
    }).sort((a, b) => b.pos.depth - a.pos.depth);

    const drawNode = (n, isFront) => {
      const isHov = (hoveredIdx === n.idx);
      ctx.strokeStyle = isHov ? '#facc15' : (isFront ? 'rgba(56, 189, 248, 0.34)' : 'rgba(56, 189, 248, 0.18)');
      ctx.lineWidth = isHov ? 2.2 : 1.05;
      ctx.beginPath(); ctx.moveTo(center.sx, center.sy); ctx.lineTo(n.pos.sx, n.pos.sy); ctx.stroke();

      const baseR = ((n.s.level - 80) * 0.011 + 0.22) * n.pos.scale * 0.55;
      const r = isHov ? baseR * 1.28 : baseR;
      const grad = ctx.createRadialGradient(n.pos.sx - r * 0.32, n.pos.sy - r * 0.32, r * 0.1, n.pos.sx, n.pos.sy, r);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, isHov ? '#facc15' : n.color); grad.addColorStop(1, '#040914');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(n.pos.sx, n.pos.sy, r, 0, Math.PI * 2); ctx.fill();
      if (isHov) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke(); }

      const lbl = n.s.name;
      ctx.font = (isHov ? "bold 13.5px" : "bold 12px") + " 'JetBrains Mono', monospace";
      const tw = ctx.measureText(lbl).width + 14;
      const bx = n.pos.sx - tw / 2, by = n.pos.sy - r - 25;
      ctx.fillStyle = isHov ? 'rgba(15, 23, 42, 0.96)' : 'rgba(8, 18, 36, 0.88)';
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 20, 5); ctx.fill();
      ctx.strokeStyle = isHov ? '#facc15' : 'rgba(34, 211, 238, 0.42)'; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.fillStyle = isHov ? '#facc15' : '#e2e8f0'; ctx.textAlign = 'center';
      ctx.fillText(lbl, n.pos.sx, by + 14.5);

      hitTargets.push({ x: n.pos.sx, y: n.pos.sy, r: r + 14, domain: n.s.domain, idx: n.idx });
    };

    nodes.filter(n => n.pos.depth >= center.depth).forEach(n => drawNode(n, false));
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.15;
    GEO_EDGES.forEach(e => {
      const p1 = pVerts.at(e.at(0)), p2 = pVerts.at(e.at(1));
      ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
    });
    const coreGlow = ctx.createRadialGradient(center.sx, center.sy, 2, center.sx, center.sy, 46);
    coreGlow.addColorStop(0, 'rgba(34, 211, 238, 0.28)'); coreGlow.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = coreGlow; ctx.beginPath(); ctx.arc(center.sx, center.sy, 46, 0, Math.PI * 2); ctx.fill();
    nodes.filter(n => n.pos.depth < center.depth).forEach(n => drawNode(n, true));

    if (hoveredIdx >= 0) {
      const hs = skills.at(hoveredIdx);
      if (hs) drawHoverHUD(ctx, w, h, hs.name + " · Domain: " + hs.domain + " · Proficiency: " + hs.level + "%");
    }
  } else {
    drawSkills2DCharts(ctx, w, h, domains, skills, palette, textCol, gridCol);
  }
}

function drawSkills2DCharts(ctx, w, h, domains, skills, palette, textCol, gridCol) {
  let hudText = "";

  if (currentViz === 'radar' || currentViz === 'polar') {
    const cx = w / 2, cy = h / 2 + 12, maxR = 132, n = domains.length;
    if (currentViz === 'radar') {
      ctx.fillStyle = '#94a3b8'; ctx.font = "11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
      ctx.fillText("Polar spider radar matrix: " + n + "-domain polygon. Hover any vertex to inspect score or click to filter.", w / 2, 24);

      for (let ring = 25; ring <= 100; ring += 25) {
        const rr = (ring / 100) * maxR;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        ctx.fillStyle = '#22d3ee'; ctx.font = "9px 'JetBrains Mono', monospace"; ctx.textAlign = 'left';
        ctx.fillText(ring + "%", cx + 6, cy - rr + 3);
      }

      domains.forEach((_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR); ctx.stroke();
      });

      const polyGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR);
      polyGrad.addColorStop(0, 'rgba(234, 179, 8, 0.25)');
      polyGrad.addColorStop(0.55, 'rgba(16, 185, 129, 0.25)');
      polyGrad.addColorStop(1, 'rgba(6, 182, 212, 0.34)');

      ctx.beginPath();
      const verts = domains.map((d, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2, r = (d.avg / 100) * maxR;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        return { px, py, a, d, i };
      });
      ctx.closePath(); ctx.fillStyle = polyGrad; ctx.fill();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.2; ctx.stroke();

      verts.forEach(v => {
        const isHov = (hoveredIdx === v.i);
        ctx.fillStyle = isHov ? '#facc15' : '#22d3ee';
        ctx.beginPath(); ctx.arc(v.px, v.py, isHov ? 7 : 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = isHov ? 2 : 1; ctx.stroke();

        const lx = cx + Math.cos(v.a) * (maxR + 36), ly = cy + Math.sin(v.a) * (maxR + 24);
        ctx.fillStyle = isHov ? '#facc15' : textCol;
        ctx.font = (isHov ? "bold 11px" : "10.5px") + " 'JetBrains Mono', monospace";
        ctx.textAlign = Math.cos(v.a) > 0.2 ? 'left' : Math.cos(v.a) < -0.2 ? 'right' : 'center';
        ctx.fillText(v.d.domain + " (" + v.d.avg + "%)", lx, ly + 3);

        hitTargets.push({ x: v.px, y: v.py, r: 24, domain: v.d.domain, idx: v.i });
        if (isHov) hudText = v.d.domain + " · Avg " + v.d.avg + "% (Range: " + v.d.min + "%–" + v.d.max + "%)";
      });
    } else {
      const sorted = domains.slice().sort((a, b) => b.avg - a.avg);
      const rHub = 22, outerMax = 136, step = (Math.PI * 2) / n;
      ctx.fillStyle = '#94a3b8'; ctx.font = "11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
      ctx.fillText("Plotly go.Barpolar: Radial wind rose bar chart. Hover any sector to highlight or click to filter.", w / 2, 24);

      for (let ring = 25; ring <= 100; ring += 25) {
        const rr = rHub + (ring / 100) * (outerMax - rHub);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#22d3ee'; ctx.font = "9px 'JetBrains Mono', monospace"; ctx.textAlign = 'left';
        ctx.fillText(ring + "%", cx + 5, cy - rr + 3);
      }

      sorted.forEach((d, i) => {
        const a = i * step - Math.PI / 2, r = rHub + (d.avg / 100) * (outerMax - rHub);
        const isHov = (hoveredIdx === i), col = palette[i % palette.length];
        ctx.save();
        ctx.globalAlpha = (hoveredIdx === -1 || isHov) ? 1.0 : 0.42;
        ctx.fillStyle = isHov ? '#22d3ee' : col;
        ctx.beginPath();
        ctx.arc(cx, cy, isHov ? r + 5 : r, a - step * 0.38, a + step * 0.38);
        ctx.arc(cx, cy, rHub + 3, a + step * 0.38, a - step * 0.38, true);
        ctx.closePath(); ctx.fill();
        if (isHov) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.restore();

        const midR = (rHub + r) / 2;
        hitTargets.push({ x: cx + Math.cos(a) * midR, y: cy + Math.sin(a) * midR, r: 28, domain: d.domain, idx: i });
        if (isHov) hudText = d.domain + " · Avg " + d.avg + "% (" + d.count + " skills)";

        const lx = cx + Math.cos(a) * (outerMax + 34), ly = cy + Math.sin(a) * (outerMax + 24);
        ctx.fillStyle = isHov ? '#22d3ee' : textCol;
        ctx.font = (isHov ? "bold 11px" : "10.5px") + " 'JetBrains Mono', monospace";
        ctx.textAlign = Math.cos(a) > 0.2 ? 'left' : Math.cos(a) < -0.2 ? 'right' : 'center';
        ctx.fillText(d.domain + " (" + d.avg + "%)", lx, ly + 3);
      });
      ctx.fillStyle = '#060c18'; ctx.beginPath(); ctx.arc(cx, cy, rHub, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  } else {
    drawSkillsStatCharts(ctx, w, h, domains, skills);
    return;
  }
  drawHoverHUD(ctx, w, h, hudText);
}
function drawSkillsStatCharts(ctx, w, h, domains, skills) {
  let hudText = "";
  const gL = Math.max(85, w * 0.12), gR = w - Math.max(60, w * 0.08), gT = 66, gB = h - 85;
  const gW = gR - gL, gH = gB - gT;

  if (currentViz === 'boxplot' || currentViz === 'stem') {
    const sortedDomains = domains.slice().sort((a, b) => b.avg - a.avg);
    ctx.fillStyle = '#94a3b8'; ctx.font = "11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
    ctx.fillText(currentViz === 'boxplot' ? "Matplotlib boxplot(): Hover any box for Q1 / Median / Q3 / Min-Max stats." : "Matplotlib stem(): Hover any stem to inspect Min–Max whisker range.", w / 2, 24);

    ctx.font = "10px 'JetBrains Mono', monospace";
    for (let pct = 40; pct <= 100; pct += 10) {
      const y = gB - ((pct - 40) / 60) * gH;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gL, y); ctx.lineTo(gR, y); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.textAlign = 'right'; ctx.fillText(pct + "%", gL - 12, y + 3.5);
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(gL, gB); ctx.lineTo(gR, gB); ctx.stroke();

    const dotCols = new Array('#22d3ee', '#eab308', '#22d3ee', '#22d3ee', '#a855f7', '#22d3ee', '#f97316', '#f43f5e', '#d946ef');
    sortedDomains.forEach((d, i) => {
      const x = gL + (i + 0.5) * (gW / sortedDomains.length);
      const isHov = (hoveredIdx === i);
      const vals = d.skills.map(s => s.level).sort((a, b) => a - b);
      const minV = vals.at(0), maxV = vals.at(vals.length - 1);
      const q1V = vals.at(Math.floor((vals.length - 1) * 0.25));
      const medV = vals.at(Math.floor((vals.length - 1) * 0.5));
      const q3V = vals.at(Math.ceil((vals.length - 1) * 0.75));
      const yMin = gB - ((minV - 40) / 60) * gH, yMax = gB - ((maxV - 40) / 60) * gH;
      const yAvg = gB - ((d.avg - 40) / 60) * gH, yQ1 = gB - ((q1V - 40) / 60) * gH;
      const yMed = gB - ((medV - 40) / 60) * gH, yQ3 = gB - ((q3V - 40) / 60) * gH;

      if (currentViz === 'boxplot') {
        ctx.save();
        ctx.strokeStyle = isHov ? '#ffffff' : '#22d3ee'; ctx.lineWidth = 1.4;
        ctx.setLineDash(new Array(3, 3));
        ctx.beginPath(); ctx.moveTo(x, yMax); ctx.lineTo(x, yQ3); ctx.moveTo(x, yQ1); ctx.lineTo(x, yMin); ctx.stroke();
        ctx.setLineDash(new Array());
        ctx.beginPath(); ctx.moveTo(x - 7, yMax); ctx.lineTo(x + 7, yMax); ctx.moveTo(x - 7, yMin); ctx.lineTo(x + 7, yMin); ctx.stroke();
        ctx.restore();

        const boxTop = Math.min(yQ3, yMed - 3), boxH = Math.max(8, Math.max(yQ1, yMed + 3) - boxTop);
        ctx.fillStyle = isHov ? 'rgba(34, 211, 238, 0.45)' : 'rgba(6, 182, 212, 0.22)';
        ctx.beginPath(); ctx.roundRect(x - 14, boxTop, 28, boxH, 3); ctx.fill();
        ctx.strokeStyle = isHov ? '#ffffff' : '#22d3ee'; ctx.lineWidth = isHov ? 2.2 : 1.6; ctx.stroke();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(x - 14, yMed); ctx.lineTo(x + 14, yMed); ctx.stroke();

        hitTargets.push({ x, y: yMed, r: 26, domain: d.domain, idx: i });
        if (isHov) hudText = d.domain + " · Min " + minV + "% | Q1 " + q1V + "% | Med " + medV + "% | Q3 " + q3V + "% | Max " + maxV + "%";
      } else {
        const col = dotCols[i % dotCols.length];
        ctx.save();
        ctx.setLineDash(new Array(3, 3));
        ctx.strokeStyle = isHov ? '#ffffff' : col + '77'; ctx.lineWidth = isHov ? 2.2 : 1.5;
        ctx.beginPath(); ctx.moveTo(x, gB); ctx.lineTo(x, yAvg); ctx.stroke();
        if (d.max > d.min) {
          ctx.strokeStyle = '#eab308'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, yMin); ctx.lineTo(x, yMax); ctx.stroke();
          ctx.setLineDash(new Array());
          ctx.beginPath(); ctx.moveTo(x - 6, yMax); ctx.lineTo(x + 6, yMax); ctx.moveTo(x - 6, yMin); ctx.lineTo(x + 6, yMin); ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = isHov ? '#ffffff' : col;
        ctx.beginPath(); ctx.arc(x, yAvg, isHov ? 7 : 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isHov ? '#facc15' : '#ffffff'; ctx.font = "bold 10px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
        ctx.fillText(d.avg + "%", x, Math.min(yAvg, yMax) - 10);

        hitTargets.push({ x, y: yAvg, r: 26, domain: d.domain, idx: i });
        if (isHov) hudText = d.domain + " · Avg " + d.avg + "% (Min " + d.min + "% – Max " + d.max + "%)";
      }

      ctx.save(); ctx.translate(x, gB + 12); ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = isHov ? '#22d3ee' : '#94a3b8'; ctx.font = "10px 'JetBrains Mono', monospace"; ctx.textAlign = 'right';
      ctx.fillText(d.domain, 0, 4); ctx.restore();
    });
  } else if (currentViz === 'ecdf') {
    const sorted = skills.slice().sort((a, b) => a.level - b.level), n = sorted.length;
    ctx.fillStyle = '#94a3b8'; ctx.font = "11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
    ctx.fillText("Matplotlib ecdf(): Hover any step point to inspect skill percentile rank.", w / 2, 24);

    for (let pct = 0; pct <= 100; pct += 25) {
      const y = gB - (pct / 100) * gH;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; ctx.beginPath(); ctx.moveTo(gL, y); ctx.lineTo(gR, y); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.textAlign = 'right'; ctx.fillText(pct + "%", gL - 10, y + 3.5);
    }
    for (let xPct = 50; xPct <= 100; xPct += 10) {
      const x = gL + ((xPct - 50) / 50) * gW;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; ctx.beginPath(); ctx.moveTo(x, gT); ctx.lineTo(x, gB); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.textAlign = 'center'; ctx.fillText(xPct + "%", x, gB + 18);
    }

    const pts = new Array();
    sorted.forEach((s, i) => {
      const x = gL + ((s.level - 50) / 50) * gW;
      pts.push({ x, y: gB - (i / n) * gH });
      pts.push({ x, y: gB - ((i + 1) / n) * gH });
    });
    pts.push({ x: gR, y: gT });

    const areaGrad = ctx.createLinearGradient(0, gT, 0, gB);
    areaGrad.addColorStop(0, 'rgba(6, 182, 212, 0.34)'); areaGrad.addColorStop(1, 'rgba(6, 182, 212, 0.04)');
    ctx.fillStyle = areaGrad; ctx.beginPath(); ctx.moveTo(pts.at(0).x, gB);
    pts.forEach(p => ctx.lineTo(p.x, p.y)); ctx.lineTo(gR, gB); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(gL, gB); ctx.lineTo(gR, gB); ctx.moveTo(pts.at(0).x, pts.at(0).y);
    pts.forEach(p => ctx.lineTo(p.x, p.y)); ctx.stroke();

    sorted.forEach((s, i) => {
      const x = gL + ((s.level - 50) / 50) * gW, y = gB - ((i + 1) / n) * gH;
      const isHov = (hoveredIdx === i), cumPct = Math.round(((i + 1) / n) * 100);
      ctx.fillStyle = isHov ? '#facc15' : '#22d3ee';
      ctx.beginPath(); ctx.arc(x, y, isHov ? 6.5 : 3.5, 0, Math.PI * 2); ctx.fill();
      hitTargets.push({ x, y, r: 16, domain: s.domain, idx: i });
      if (isHov) hudText = s.name + " · Level " + s.level + "% · Cumulative " + cumPct + "%";
    });
  }
  drawHoverHUD(ctx, w, h, hudText);
}
function getSkillGlyph(name) {
  const n = name.toLowerCase();
  if (n.includes('linux')) return { badge: '🐧', col: '#eab308' };
  if (n.includes('bash')) return { badge: '>_', col: '#10b981' };
  if (n.includes('c / c++')) return { badge: 'C++', col: '#3b82f6' };
  if (n.includes('python')) return { badge: 'PY', col: '#facc15' };
  if (n.includes('cuda') || n.includes('gpu')) return { badge: '⚡', col: '#22c55e' };
  if (n.includes('pytorch') || n.includes('machine')) return { badge: '🔥', col: '#f97316' };
  if (n.includes('docker')) return { badge: '🐳', col: '#22d3ee' };
  if (n.includes('git')) return { badge: '⎇', col: '#f43f5e' };
  if (n.includes('slurm') || n.includes('high-performance') || n.includes('distributed')) return { badge: '▤', col: '#22d3ee' };
  if (n.includes('mpi') || n.includes('openmp')) return { badge: '◈', col: '#a855f7' };
  return { badge: '❖', col: '#22d3ee' };
}

function renderSkillsTreemapView() {
  const box = document.getElementById('skills-treemap-view');
  if (!box) return;
  const sorted = PORTFOLIO_DATA.skills.slice().sort((a, b) => b.level - a.level);
  const topRow = sorted.slice(0, 2);
  const midRow = sorted.slice(2, 6);
  const row3 = sorted.slice(6, 11);
  const row4 = sorted.slice(11, 16);
  const row5 = sorted.slice(16);

  const makeCard = (s, flexGrow) => {
    const g = getSkillGlyph(s.name);
    const pctCol = s.level >= 90 ? '#facc15' : '#22d3ee';
    return `
      <div data-tm-domain="${s.domain}" class="tm-card"
           onmouseover="this.style.borderColor='#22d3ee';this.style.background='rgba(14,42,58,0.94)';this.style.transform='translateY(-2px)'"
           onmouseout="this.style.borderColor='#164e63';this.style.background='rgba(10,31,44,0.86)';this.style.transform='none'"
           style="flex:${flexGrow} 1 165px;background:rgba(10,31,44,0.86);border:1px solid #164e63;border-radius:10px;padding:15px 16px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;cursor:pointer;transition:all 0.18s;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="font-mono" style="background:rgba(15,23,42,0.9);color:${g.col};border:1px solid ${g.col}66;border-radius:5px;padding:2px 6px;font-size:0.75rem;font-weight:700;">${g.badge}</span>
          <strong style="color:#f8fafc;font-size:0.88rem;line-height:1.25;">${s.name}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;" class="font-mono">
          <span style="color:#94a3b8;font-size:0.74rem;">${s.domain}</span>
          <strong style="color:${pctCol};font-size:0.82rem;">${s.level}%</strong>
        </div>
      </div>
    `;
  };

  box.innerHTML = `
    <p class="font-mono" style="color:#94a3b8;font-size:0.8rem;text-align:center;margin:2px 0 16px;">
      Treemap block distribution: Area size is directly proportional to competency proficiency across ${sorted.length} skills. Click any tile to filter.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">${topRow.map((s, i) => makeCard(s, i === 0 ? 1.35 : 1.0)).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">${midRow.map(s => makeCard(s, 1)).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">${row3.map(s => makeCard(s, 1)).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">${row4.map(s => makeCard(s, 1)).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;">${row5.map(s => makeCard(s, 1)).join('')}</div>
  `;

  box.querySelectorAll('.tm-card').forEach(el => {
    el.addEventListener('click', () => filterSkillsByDomain(el.dataset.tmDomain));
  });
}

function renderHoneycombView() {
  const box = document.getElementById('honeycomb-view');
  if (!box) return;
  const sorted = PORTFOLIO_DATA.skills.slice().sort((a, b) => b.level - a.level);
  const cells = sorted.map(s => {
    const g = getSkillGlyph(s.name), pctColor = s.level >= 90 ? '#facc15' : '#22d3ee';
    return `<button type="button" data-hc-domain="${s.domain}" class="hc-cell" onmouseover="this.style.borderColor='#22d3ee';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='#1e293b';this.style.transform='none'" style="cursor:pointer;background:rgba(10,18,34,0.88);border:1px solid #1e293b;border-radius:10px;padding:18px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;transition:all 0.18s;"><div class="font-mono" style="width:28px;height:28px;border-radius:6px;background:rgba(15,23,42,0.95);border:1px solid ${g.col}66;color:${g.col};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.82rem;">${g.badge}</div><div style="color:#f1f5f9;font-weight:600;font-size:0.82rem;line-height:1.3;">${s.name}</div><div class="font-mono" style="color:${pctColor};font-weight:700;font-size:0.78rem;">${s.level}%</div></button>`;
  }).join('');
  box.innerHTML = `<p class="font-mono" style="color:#94a3b8;font-size:0.8rem;text-align:center;margin:4px 0 18px;">Hover any cell to highlight · Click any cell to filter domain.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:14px;">${cells}</div>`;
  box.querySelectorAll('.hc-cell').forEach(btn => btn.addEventListener('click', () => filterSkillsByDomain(btn.dataset.hcDomain)));
}

function renderSuperClustersView() {
  const box = document.getElementById('super-clusters-view');
  if (!box) return;
  const byName = {}; getDomainStats().forEach(d => byName[d.domain] = d);
  const pillars = new Array(
    { title: "High Performance & Scientific Computing", domains: new Array("HPC", "Parallel Computing", "GPU Computing", "HPC Tools") },
    { title: "Low-Level Systems & Cluster Administration", domains: new Array("Systems", "Containers") },
    { title: "Languages, Algorithms & Core Software", domains: new Array("Programming") },
    { title: "AI Infrastructure & DevOps Platforms", domains: new Array("AI", "DevOps") }
  );
  const cardsHtml = pillars.map(p => {
    const matched = p.domains.map(name => byName[name]).filter(Boolean);
    const totalSkills = matched.reduce((a, d) => a + d.count, 0);
    const totalScore = matched.reduce((a, d) => a + d.skills.reduce((s, sk) => s + sk.level, 0), 0);
    const avg = totalSkills ? Math.round(totalScore / totalSkills) : 0;
    const pills = matched.map(d => `<button type="button" data-sc-domain="${d.domain}" class="sc-pill font-mono" onmouseover="this.style.borderColor='#22d3ee';this.style.color='#22d3ee'" onmouseout="this.style.borderColor='#334155';this.style.color='#cbd5e1'" style="cursor:pointer;background:rgba(15,23,42,0.85);color:#cbd5e1;border:1px solid #334155;border-radius:6px;padding:5px 10px;font-size:0.75rem;transition:all 0.18s;">${d.domain} (${d.avg}%)</button>`).join('');
    return `<div onmouseover="this.style.borderColor='#22d3ee'" onmouseout="this.style.borderColor='#1e293b'" style="background:rgba(10,18,34,0.85);border:1px solid #1e293b;border-radius:12px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:border-color 0.2s;"><div><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px;"><h3 class="font-mono" style="margin:0;color:#22d3ee;font-size:1.05rem;line-height:1.35;">${p.title}</h3><span class="font-mono" style="color:#eab308;font-weight:700;font-size:1.1rem;">${avg}%</span></div><div class="font-mono" style="color:#94a3b8;font-size:0.78rem;margin-bottom:14px;">${totalSkills} Competencies across ${matched.length} Domains</div></div><div style="display:flex;flex-wrap:wrap;gap:8px;">${pills}</div></div>`;
  }).join('');
  box.innerHTML = `<p class="font-mono" style="color:#94a3b8;font-size:0.82rem;margin:4px 0 18px;">Strategic Engineering Pillars: Hover cards or click domain pills to filter.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;">${cardsHtml}</div>`;
  box.querySelectorAll('.sc-pill').forEach(btn => btn.addEventListener('click', () => filterSkillsByDomain(btn.dataset.scDomain)));
}

function init3DTerrain() {
  const canvas = document.getElementById('terrain-canvas');
  canvas.addEventListener('mousedown', e => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 1) { isDragging = true; prevMouse = { x: e.touches.item(0).clientX, y: e.touches.item(0).clientY }; }
  }, { passive: true });
  canvas.addEventListener('touchend', () => { isDragging = false; });
  canvas.addEventListener('touchmove', e => {
    if (!isDragging || currentViz !== 'terrain' || e.touches.length !== 1) return;
    rotY += (e.touches.item(0).clientX - prevMouse.x) * 0.01; rotX = Math.max(-1.1, Math.min(1.1, rotX + (e.touches.item(0).clientY - prevMouse.y) * 0.008));
    prevMouse = { x: e.touches.item(0).clientX, y: e.touches.item(0).clientY };
    drawViz();
  }, { passive: true });
  window.addEventListener('mouseup', () => { isDragging = false; });
  canvas.addEventListener('mouseleave', () => { if (hoveredIdx !== -1) { hoveredIdx = -1; drawViz(); } });
  canvas.addEventListener('mousemove', e => {
    if (isDragging && currentViz === 'terrain') {
      rotY += (e.clientX - prevMouse.x) * 0.009; rotX = Math.max(-1.1, Math.min(1.1, rotX + (e.clientY - prevMouse.y) * 0.007));
      prevMouse = { x: e.clientX, y: e.clientY };
      drawViz();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const hit = hitTargets.find(t => Math.hypot(mx - t.x, my - t.y) <= t.r);
    const nextIdx = hit ? hit.idx : -1;
    if (nextIdx !== hoveredIdx) { hoveredIdx = nextIdx; drawViz(); }
    canvas.style.cursor = hit ? 'pointer' : (currentViz === 'terrain' ? 'grab' : 'default');
  });
  canvas.addEventListener('wheel', e => {
    if (currentViz !== 'terrain') return;
    e.preventDefault(); zoom3D = Math.max(0.7, Math.min(1.4, zoom3D - e.deltaY * 0.0008)); drawViz();
  }, { passive: false });
  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const hit = hitTargets.find(t => Math.hypot((e.clientX - rect.left) - t.x, (e.clientY - rect.top) - t.y) <= t.r);
    if (hit) filterSkillsByDomain(hit.domain);
  });
  if (!animStarted) {
    animStarted = true;
    function loop() {
      if (currentViz === 'terrain' && !isDragging && hoveredIdx === -1) { rotY += 0.0035; drawViz(); }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
}

function renderPlotlyViz() { drawViz(); }

function updateAmdahlChart() {
  const P = parseInt(document.getElementById('amdahl-p').value, 10) / 100;
  const maxN = parseInt(document.getElementById('amdahl-n').value, 10);
  document.getElementById('amdahl-p-val').textContent = Math.round(P * 100) + "%";
  document.getElementById('amdahl-n-val').textContent = maxN;
  const finalSpeedup = 1 / ((1 - P) + P / maxN);
  document.getElementById('amdahl-speedup').textContent = finalSpeedup.toFixed(2) + "x";
  document.getElementById('amdahl-eff').textContent = ((finalSpeedup / maxN) * 100).toFixed(1) + "%";
  const box = document.getElementById('amdahl-chart');
  box.innerHTML = `<canvas id="amdahl-canvas" style="width:100%;height:260px;"></canvas>`;
  const c = document.getElementById('amdahl-canvas'), dpr = window.devicePixelRatio || 1;
  c.width = box.clientWidth * dpr; c.height = 260 * dpr;
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
  const w = box.clientWidth, h = 260, padL = 45, padB = 30, padT = 20, padR = 20;
  ctx.strokeStyle = '#1e293b'; ctx.strokeRect(padL, padT, w - padL - padR, h - padT - padB);
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let n = 1; n <= maxN; n++) {
    const s = 1 / ((1 - P) + P / n);
    const x = padL + ((n - 1) / Math.max(1, maxN - 1)) * (w - padL - padR);
    const y = (h - padB) - (Math.min(20, s) / 20) * (h - padT - padB);
    if (n === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function switchVisualization(type) {
  currentViz = type; hoveredIdx = -1;
  document.getElementById('viz-title').textContent = VIZ_META[type].title;
  document.getElementById('viz-caption').textContent = VIZ_META[type].caption;
  document.querySelectorAll('.viz-tab').forEach(btn => btn.className = btn.dataset.viz === type ? "viz-tab active" : "viz-tab");
  const canvasWrap = document.getElementById('terrain-wrapper');
  const scView = document.getElementById('super-clusters-view');
  const hcView = document.getElementById('honeycomb-view');
  const tmView = document.getElementById('skills-treemap-view');
  canvasWrap.classList.add('hidden'); scView.classList.add('hidden'); hcView.classList.add('hidden'); tmView.classList.add('hidden');
  if (type === 'clusters') { scView.classList.remove('hidden'); renderSuperClustersView(); }
  else if (type === 'honeycomb') { hcView.classList.remove('hidden'); renderHoneycombView(); }
  else if (type === 'treemap') { tmView.classList.remove('hidden'); renderSkillsTreemapView(); }
  else { canvasWrap.classList.remove('hidden'); drawViz(); }
}
















