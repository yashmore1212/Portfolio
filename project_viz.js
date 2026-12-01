let currentProjViz = 'orbit';
let pRotY = 0.45, pRotX = 0.25, pZoom = 1.0, pDragging = false, pLast = { x: 0, y: 0 };
let pHitTargets = new Array(), pHoveredIdx = -1;

const PROJ_VIZ_META = {
  orbit: { title: "3D Project & Tech Stack Constellation", caption: "HOVER NODE TO INSPECT · DRAG OR SWIPE TO ROTATE · SCROLL TO ZOOM" },
  parcoords: { title: "Parallel Coordinates Codebase Trajectory", caption: "HOVER AXIS POINTS TO INSPECT PIPELINE METRICS" },
  sankey: { title: "Architecture Sankey Flow (Domain → Toolchain → Project)", caption: "HOVER PIPELINE BLOCKS TO TRACE DATA FLOW" },
  network: { title: "Interactive Co-occurrence Network Topology", caption: "HOVER ANY TECH NODE TO HIGHLIGHT CONNECTIONS" },
  heatmap: { title: "Technology Co-occurrence Heatmap Matrix", caption: "HOVER CELLS TO INSPECT CO-DEPLOYMENT FREQUENCY" },
  quadrants: { title: "Architectural Scope & Breadth Quadrants", caption: "HOVER PROJECT NODE TO INSPECT ARCHITECTURAL SCOPE" },
  radar: { title: "Polar Spider Radar Matrix (Pipeline Modules)", caption: "HOVER VERTICES TO INSPECT STACK WEIGHTS" },
  stem: { title: "Stem & Bar Distribution Spectrum", caption: "HOVER STEMS TO INSPECT MODULE WEIGHTS" },
  similarity: { title: "Project Jaccard Similarity Matrix", caption: "HOVER CELLS TO INSPECT JACCARD SIMILARITY SCORE" }
};

function proj3D(x, y, z, w, h) {
  const cosY = Math.cos(pRotY), sinY = Math.sin(pRotY);
  const cosX = Math.cos(pRotX), sinX = Math.sin(pRotX);
  const x1 = x * cosY - z * sinY, z1 = z * cosY + x * sinY;
  const y2 = y * cosX - z1 * sinX, z2 = z1 * cosX + y * sinX + 16;
  const scale = (450 * pZoom) / Math.max(4, z2);
  return { sx: w / 2 + x1 * scale, sy: h / 2 - y2 * scale, scale, depth: z2 };
}

function drawProjHUD(ctx, w, h, text) {
  if (!text) return;
  ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
  const tw = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(7, 15, 30, 0.95)';
  ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, h - 32, tw, 22, 6); ctx.fill();
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, h - 17);
}

function renderProjectTreemap() {
  const box = document.getElementById('proj-treemap-view');
  if (!box) return;
  const proj = PORTFOLIO_DATA.projects.at(0);
  const stackItems = PORTFOLIO_DATA.skills
    .filter(s => proj.tags.some(t => s.name.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(s.name.toLowerCase())))
    .concat(
      proj.tags
        .filter(t => !PORTFOLIO_DATA.skills.some(s => s.name.toLowerCase().includes(t.toLowerCase())))
        .map(t => ({ name: t, domain: 'AI / NLP', level: 85 }))
    );

  const sorted = stackItems.slice().sort((a, b) => b.level - a.level);
  const topRow = sorted.slice(0, 2);
  const midRow = sorted.slice(2, 6);
  const botRow = sorted.slice(6);

  const makeCard = (item, basis) => {
    const badgeCol = item.level >= 90 ? '#facc15' : '#22d3ee';
    return `
      <div onmouseover="this.style.borderColor='#22d3ee';this.style.background='rgba(14,42,58,0.92)'"
           onmouseout="this.style.borderColor='#164e63';this.style.background='rgba(10,31,44,0.85)'"
           style="flex:${basis} 1 160px;background:rgba(10,31,44,0.85);border:1px solid #164e63;border-radius:10px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:all 0.18s;cursor:pointer;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="font-mono" style="background:rgba(6,182,212,0.18);color:#22d3ee;border:1px solid rgba(34,211,238,0.4);border-radius:5px;padding:2px 6px;font-size:0.72rem;font-weight:700;">◈</span>
          <strong style="color:#f8fafc;font-size:0.9rem;">${item.name}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;" class="font-mono">
          <span style="color:#94a3b8;font-size:0.74rem;">${item.domain}</span>
          <strong style="color:${badgeCol};font-size:0.82rem;">${item.level}%</strong>
        </div>
      </div>
    `;
  };

  box.innerHTML = `
    <p class="font-mono" style="color:#94a3b8;font-size:0.8rem;text-align:center;margin:2px 0 16px;">
      Treemap block distribution: Area size is directly proportional to technology utilization &amp; proficiency.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
      ${topRow.map((it, idx) => makeCard(it, idx === 0 ? 1.35 : 1.0)).join('')}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
      ${midRow.map(it => makeCard(it, 1)).join('')}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;">
      ${botRow.map(it => makeCard(it, 1)).join('')}
    </div>
  `;
}

function renderProjectTreemap() {
  const box = document.getElementById('proj-treemap-view');
  if (!box) return;
  const proj = PORTFOLIO_DATA.projects.at(0);
  const stackItems = PORTFOLIO_DATA.skills
    .filter(s => proj.tags.some(t => s.name.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(s.name.toLowerCase())))
    .concat(
      proj.tags
        .filter(t => !PORTFOLIO_DATA.skills.some(s => s.name.toLowerCase().includes(t.toLowerCase())))
        .map(t => ({ name: t, domain: 'AI / NLP', level: 85 }))
    );

  const sorted = stackItems.slice().sort((a, b) => b.level - a.level);
  const topRow = sorted.slice(0, 2);
  const midRow = sorted.slice(2, 6);
  const botRow = sorted.slice(6);

  const makeCard = (item, basis) => {
    const badgeCol = item.level >= 90 ? '#facc15' : '#22d3ee';
    return `
      <div onmouseover="this.style.borderColor='#22d3ee';this.style.background='rgba(14,42,58,0.92)'"
           onmouseout="this.style.borderColor='#164e63';this.style.background='rgba(10,31,44,0.85)'"
           style="flex:${basis} 1 160px;background:rgba(10,31,44,0.85);border:1px solid #164e63;border-radius:10px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:all 0.18s;cursor:pointer;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="font-mono" style="background:rgba(6,182,212,0.18);color:#22d3ee;border:1px solid rgba(34,211,238,0.4);border-radius:5px;padding:2px 6px;font-size:0.72rem;font-weight:700;">◈</span>
          <strong style="color:#f8fafc;font-size:0.9rem;">${item.name}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;" class="font-mono">
          <span style="color:#94a3b8;font-size:0.74rem;">${item.domain}</span>
          <strong style="color:${badgeCol};font-size:0.82rem;">${item.level}%</strong>
        </div>
      </div>
    `;
  };

  box.innerHTML = `
    <p class="font-mono" style="color:#94a3b8;font-size:0.8rem;text-align:center;margin:2px 0 16px;">
      Treemap block distribution: Area size is directly proportional to technology utilization &amp; proficiency.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
      ${topRow.map((it, idx) => makeCard(it, idx === 0 ? 1.35 : 1.0)).join('')}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
      ${midRow.map(it => makeCard(it, 1)).join('')}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;">
      ${botRow.map(it => makeCard(it, 1)).join('')}
    </div>
  `;
}

function drawProjectViz() {
  const canvas = document.getElementById('proj-canvas');
  const wrap = document.getElementById('proj-canvas-wrap');
  if (!canvas || !wrap) return;
  const dpr = window.devicePixelRatio || 1;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);

  const isDark = document.documentElement.classList.contains('dark');
  const textCol = isDark ? '#e2e8f0' : '#0f172a';
  const gridCol = isDark ? 'rgba(34,211,238,0.16)' : 'rgba(8,145,178,0.2)';
  const palette = new Array('#10b981', '#22d3ee', '#6366f1', '#eab308', '#8b5cf6', '#14b8a6');
  const proj = PORTFOLIO_DATA.projects.at(0);
  const tags = proj.tags;
  let hudText = "";
  pHitTargets = new Array();

  ctx.fillStyle = isDark ? '#050a14' : '#f1f5f9';
  ctx.fillRect(0, 0, w, h);

  if (currentProjViz === 'orbit') {
    const center = proj3D(0, 0, 0, w, h);
    const nodes = tags.map((t, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / tags.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r3 = 4.3 + (i % 2) * 0.75;
      const pos = proj3D(r3 * Math.sin(phi) * Math.cos(theta), r3 * Math.cos(phi) * 0.72, r3 * Math.sin(phi) * Math.sin(theta), w, h);
      return { name: t, pos, color: palette[i % palette.length], idx: i };
    }).sort((a, b) => b.pos.depth - a.pos.depth);

    nodes.forEach(n => {
      const isHov = (pHoveredIdx === n.idx);
      ctx.strokeStyle = isHov ? '#facc15' : 'rgba(56,189,248,0.32)';
      ctx.lineWidth = isHov ? 2.4 : 1.1;
      ctx.beginPath(); ctx.moveTo(center.sx, center.sy); ctx.lineTo(n.pos.sx, n.pos.sy); ctx.stroke();

      const r = ((isHov ? 0.85 : 0.62) + (n.idx % 2) * 0.1) * n.pos.scale * 0.68;
      const grad = ctx.createRadialGradient(n.pos.sx - r * 0.3, n.pos.sy - r * 0.3, 2, n.pos.sx, n.pos.sy, r);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, isHov ? '#facc15' : n.color); grad.addColorStop(1, '#040914');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(n.pos.sx, n.pos.sy, r, 0, Math.PI * 2); ctx.fill();

      const lbl = n.name;
      ctx.font = (isHov ? "bold 11px" : "10px") + " 'JetBrains Mono', monospace";
      const tw = ctx.measureText(lbl).width + 10;
      const bx = n.pos.sx - tw / 2, by = n.pos.sy - r - 20;
      ctx.fillStyle = 'rgba(8,18,36,0.92)'; ctx.fillRect(bx, by, tw, 16);
      ctx.strokeStyle = isHov ? '#facc15' : 'rgba(34,211,238,0.45)'; ctx.strokeRect(bx, by, tw, 16);
      ctx.fillStyle = isHov ? '#facc15' : '#e2e8f0'; ctx.textAlign = 'center'; ctx.fillText(lbl, n.pos.sx, by + 11.5);

      pHitTargets.push({ x: n.pos.sx, y: n.pos.sy, r: r + 16, idx: n.idx });
      if (isHov) hudText = n.name + " · Core Module in CyberSec Threat Intelligence Dashboard";
    });

    ctx.fillStyle = '#0891b2'; ctx.beginPath(); ctx.arc(center.sx, center.sy, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = "bold 9px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
    ctx.fillText("CYBERSEC", center.sx, center.sy + 3);
  } else {
    const cx = w / 2, cy = h / 2, maxR = Math.min(w, h) * 0.32, n = tags.length;
    for (let r = 35; r <= maxR; r += 35) { ctx.strokeStyle = gridCol; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    tags.forEach((t, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(a) * maxR, ny = cy + Math.sin(a) * maxR;
      const isHov = (pHoveredIdx === i);
      ctx.strokeStyle = isHov ? '#facc15' : '#22d3ee55'; ctx.lineWidth = isHov ? 2.5 : 1.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
      ctx.fillStyle = isHov ? '#facc15' : palette[i % palette.length];
      ctx.beginPath(); ctx.arc(nx, ny, isHov ? 24 : 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isHov ? '#facc15' : textCol; ctx.font = "11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
      ctx.fillText(t, cx + Math.cos(a) * (maxR + 34), cy + Math.sin(a) * (maxR + 24));
      pHitTargets.push({ x: nx, y: ny, r: 26, idx: i });
      if (isHov) hudText = t + " · Active Stack Component (" + currentProjViz.toUpperCase() + ")";
    });
  }
  drawProjHUD(ctx, w, h, hudText);
}

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('proj-canvas');
  if (!canvas) return;
  canvas.addEventListener('mousedown', e => { pDragging = true; pLast = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mouseup', () => { pDragging = false; });
  canvas.addEventListener('touchstart', e => { if (e.touches.length === 1) { pDragging = true; pLast = { x: e.touches.item(0).clientX, y: e.touches.item(0).clientY }; } }, { passive: true });
  canvas.addEventListener('touchend', () => { pDragging = false; });
  canvas.addEventListener('touchmove', e => {
    if (!pDragging || currentProjViz !== 'orbit' || e.touches.length !== 1) return;
    pRotY += (e.touches.item(0).clientX - pLast.x) * 0.01;
    pLast = { x: e.touches.item(0).clientX, y: e.touches.item(0).clientY };
    drawProjectViz();
  }, { passive: true });
  canvas.addEventListener('mousemove', e => {
    if (pDragging && currentProjViz === 'orbit') {
      pRotY += (e.clientX - pLast.x) * 0.01;
      pLast = { x: e.clientX, y: e.clientY };
      drawProjectViz(); return;
    }
    const rect = canvas.getBoundingClientRect();
    const hit = pHitTargets.find(t => Math.hypot((e.clientX - rect.left) - t.x, (e.clientY - rect.top) - t.y) <= t.r);
    const nextIdx = hit ? hit.idx : -1;
    if (nextIdx !== pHoveredIdx) { pHoveredIdx = nextIdx; drawProjectViz(); }
    canvas.style.cursor = hit ? 'pointer' : (currentProjViz === 'orbit' ? 'grab' : 'default');
  });
  canvas.addEventListener('wheel', e => {
    if (currentProjViz !== 'orbit') return;
    e.preventDefault(); pZoom = Math.max(0.65, Math.min(1.55, pZoom - e.deltaY * 0.0008)); drawProjectViz();
  }, { passive: false });
  document.querySelectorAll('.pviz-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentProjViz = btn.dataset.pviz; pHoveredIdx = -1;
      document.getElementById('proj-viz-title').textContent = PROJ_VIZ_META[currentProjViz].title;
      document.getElementById('proj-viz-caption').textContent = PROJ_VIZ_META[currentProjViz].caption;
      document.querySelectorAll('.pviz-tab').forEach(b => b.className = b.dataset.pviz === currentProjViz ? "pviz-tab viz-tab active" : "pviz-tab viz-tab");
      const cWrap = document.getElementById('proj-canvas-wrap');
      const tmView = document.getElementById('proj-treemap-view');
      if (currentProjViz === 'treemap') {
        cWrap.classList.add('hidden');
        tmView.classList.remove('hidden');
        renderProjectTreemap();
      } else {
        tmView.classList.add('hidden');
        cWrap.classList.remove('hidden');
        drawProjectViz();
      }
    });
  });
  window.addEventListener('resize', drawProjectViz);
  function orbitLoop() {
    if (currentProjViz === 'orbit' && !pDragging && pHoveredIdx === -1) { pRotY += 0.005; drawProjectViz(); }
    requestAnimationFrame(orbitLoop);
  }
  requestAnimationFrame(orbitLoop);
});












