let activeRoleTrack = 'all';
let selectedDomain = 'All';

function renderSkillDomainTabs() {
  const container = document.getElementById('skill-domain-filters');
  const domains = ['All', ...new Set(PORTFOLIO_DATA.skills.map(s => s.domain))];
  container.innerHTML = domains.map(d => `<button data-domain="${d}" class="domain-btn ${d === selectedDomain ? 'bg-cyan-600' : ''}">${d}</button>`).join('');
  container.querySelectorAll('.domain-btn').forEach(btn => btn.addEventListener('click', () => filterSkillsByDomain(btn.dataset.domain)));
}

function filterSkillsByDomain(domain) {
  selectedDomain = domain;
  const resetBtn = document.getElementById('reset-skill-filter');
  if (domain === 'All') resetBtn.classList.add('hidden'); else resetBtn.classList.remove('hidden');
  renderSkillDomainTabs();
  renderSkillsGrid();
}

function renderSkillsGrid() {
  const grid = document.getElementById('skills-grid');
  const query = document.getElementById('skill-search').value.toLowerCase().trim();
  const list = PORTFOLIO_DATA.skills.filter(s =>
    (selectedDomain === 'All' || s.domain === selectedDomain) &&
    (activeRoleTrack === 'all' || s.track === activeRoleTrack) &&
    (!query || s.name.toLowerCase().includes(query) || s.domain.toLowerCase().includes(query) || s.desc.toLowerCase().includes(query))
  );
  if (!list.length) { grid.innerHTML = `<div class="muted font-mono">No skills match current filter.</div>`; return; }
  grid.innerHTML = list.map(s => `
    <div class="card">
      <div class="edu-top font-mono" style="margin-bottom:4px;">
        <strong class="accent" style="font-size:0.9rem;">${s.name}</strong>
        <strong style="font-size:0.8rem;">${s.level}%</strong>
      </div>
      <div class="font-mono muted" style="font-size:0.68rem;">[${s.domain}]</div>
      <div class="w-full h-2"><div style="width:${s.level}%;"></div></div>
      <p class="muted" style="font-size:0.8rem;margin:0;">${s.desc}</p>
    </div>
  `).join('');
}

function renderProjectsGrid() {
  const grid = document.getElementById('projects-grid');
  const query = document.getElementById('project-search').value.toLowerCase().trim();
  const list = PORTFOLIO_DATA.projects.filter(p =>
    (activeRoleTrack === 'all' || p.track === activeRoleTrack) &&
    (!query || p.title.toLowerCase().includes(query) || p.summary.toLowerCase().includes(query) || p.tags.some(t => t.toLowerCase().includes(query)))
  );
  grid.innerHTML = list.map((p, idx) => `
    <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div class="edu-top mb-2">
          <h3 class="font-mono" style="margin:0;">${p.title}</h3>
          <span class="tag-pill font-mono">${p.badge}</span>
        </div>
        <p class="muted mb-4" style="font-size:0.88rem;">${p.summary}</p>
        <div class="tag-list font-mono mb-5">${p.tags.map(t => `<span class="tag-pill">${t}</span>`).join('')}</div>
      </div>
      <div class="btn-group font-mono">
        <button data-proj-idx="${idx}" class="open-proj-btn btn-primary">FULL SPEC ↗</button>
        <a href="${p.github}" target="_blank" class="btn-outline">GITHUB ↗</a>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.open-proj-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = list[parseInt(btn.dataset.projIdx, 10)];
      document.getElementById('modal-badge').textContent = p.badge;
      document.getElementById('modal-title').textContent = p.title;
      document.getElementById('modal-arch').textContent = p.architecture;
      document.getElementById('modal-github').href = p.github;
      document.getElementById('modal-tags').innerHTML = p.tags.map(t => `<span class="tag-pill">${t}</span>`).join('');
      document.getElementById('project-modal').classList.remove('hidden');
    });
  });
}

async function fetchGitHubTelemetry() {
  const el = document.getElementById('github-telemetry');
  try {
    const res = await fetch('https://github.com');
    if (!res.ok) throw new Error();
    const data = await res.json();
    el.innerHTML = `GITHUB: <a href="${data.html_url}" target="_blank" class="accent">@${data.login}</a> · Repos: <strong>${data.public_repos}</strong> · Followers: <strong>${data.followers}</strong>`;
  } catch {
    el.innerHTML = `GITHUB: <a href="https://github.com" target="_blank" class="accent">@yashmore1212</a> · Status: <strong style="color:#10b981;">CONNECTED</strong>`;
  }
}
document.addEventListener('DOMContentLoaded', () => {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  function applyTheme(theme) {
    if (theme === 'dark') { htmlEl.classList.add('dark'); document.getElementById('theme-icon').textContent = '☀️'; document.getElementById('theme-label').textContent = 'LIGHT'; }
    else { htmlEl.classList.remove('dark'); document.getElementById('theme-icon').textContent = '🌙'; document.getElementById('theme-label').textContent = 'DARK'; }
    localStorage.setItem('theme', theme);
    if (currentViz !== 'terrain') renderPlotlyViz(currentViz);
    updateAmdahlChart();
  }
  applyTheme(localStorage.getItem('theme') || 'dark');
  toggleBtn.addEventListener('click', () => applyTheme(htmlEl.classList.contains('dark') ? 'light' : 'dark'));

  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeRoleTrack = btn.dataset.role;
      document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('active', b.dataset.role === activeRoleTrack));
      document.getElementById('role-subtitle').innerHTML = PORTFOLIO_DATA.roleLenses[activeRoleTrack].subtitle;
      document.getElementById('role-pitch').textContent = PORTFOLIO_DATA.roleLenses[activeRoleTrack].pitch;
      renderSkillsGrid(); renderProjectsGrid();
    });
  });

  document.querySelectorAll('.topo-node').forEach(btn => {
    btn.addEventListener('click', () => {
      const info = PORTFOLIO_DATA.topologyNodes[btn.dataset.node];
      document.querySelectorAll('.topo-node').forEach(n => n.classList.remove('active-node'));
      btn.classList.add('active-node');
      document.getElementById('topo-title').textContent = info.title;
      document.getElementById('topo-desc').textContent = info.desc;
      document.getElementById('topo-tags').innerHTML = info.tags.map(t => `<span class="tag-pill">${t}</span>`).join('');
    });
  });

  document.querySelectorAll('.viz-tab').forEach(btn => btn.addEventListener('click', () => switchVisualization(btn.dataset.viz)));
  document.getElementById('reset-skill-filter').addEventListener('click', () => filterSkillsByDomain('All'));
  document.getElementById('skill-search').addEventListener('input', renderSkillsGrid);
  document.getElementById('project-search').addEventListener('input', renderProjectsGrid);
  document.getElementById('close-modal').addEventListener('click', () => document.getElementById('project-modal').classList.add('hidden'));
  document.getElementById('project-modal').addEventListener('click', e => { if (e.target.id === 'project-modal') document.getElementById('project-modal').classList.add('hidden'); });
  document.getElementById('amdahl-p').addEventListener('input', updateAmdahlChart);
  document.getElementById('amdahl-n').addEventListener('input', updateAmdahlChart);

    const mobBtn = document.getElementById('mobile-nav-btn');
  const navLinks = document.querySelector('.nav-links');
  if (mobBtn && navLinks) {
    mobBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
  }
  window.addEventListener('resize', () => {
    if (typeof drawViz === 'function') drawViz();
    if (typeof updateAmdahlChart === 'function') updateAmdahlChart();
  });
  init3DTerrain(); renderSkillDomainTabs(); renderSkillsGrid(); renderProjectsGrid(); updateAmdahlChart(); initTerminal(); fetchGitHubTelemetry();
});










document.addEventListener('DOMContentLoaded', () => {
  const filterBar = document.getElementById('home-skill-filters');
  const grid = document.getElementById('home-core-skills-grid');
  if (!filterBar || !grid || typeof PORTFOLIO_DATA === 'undefined') return;

  let activeCat = 'All';
  const cats = new Array('All', 'Programming', 'HPC', 'Parallel Computing', 'Systems', 'GPU Computing', 'AI');

  const iconFor = (name) => {
    const n = name.toLowerCase();
    if (n.includes('c / c++')) return 'C';
    if (n.includes('supercomputing') || n.includes('high-performance')) return '&#9638;';
    if (n.includes('mpi')) return '&#10019;';
    if (n.includes('openmp')) return '&#9678;';
    if (n.includes('cuda') || n.includes('gpu')) return '&#9889;';
    if (n.includes('python')) return 'PY';
    if (n.includes('linux')) return '&#128039;';
    if (n.includes('bash')) return '&gt;_';
    if (n.includes('slurm')) return '&#9776;';
    return '&#10070;';
  };

  function drawCoreSkills() {
    filterBar.innerHTML = cats.map(c => `<button type="button" data-cat="${c}" class="sk-dom-btn ${c === activeCat ? 'active' : ''}">${c}</button>`).join('');
    filterBar.querySelectorAll('.sk-dom-btn').forEach(b => {
      b.addEventListener('click', () => { activeCat = b.dataset.cat; drawCoreSkills(); });
    });

    const list = PORTFOLIO_DATA.skills
      .filter(s => activeCat === 'All' || s.domain === activeCat)
      .slice(0, 8);

    grid.innerHTML = list.map(s => `
      <div class="sk-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div class="sk-badge font-mono">${iconFor(s.name)}</div>
            <span class="font-mono" style="color:#22d3ee;font-weight:800;font-size:1.05rem;">${s.level}%</span>
          </div>
          <h3 style="margin:0 0 4px;color:#ffffff;font-size:1.08rem;font-weight:700;">${s.name}</h3>
          <div class="font-mono" style="color:#22d3ee;font-size:0.72rem;letter-spacing:0.06em;margin-bottom:12px;">[${s.domain.toUpperCase()}]</div>
          <div class="sk-bar-track"><div class="sk-bar-fill" style="width:${s.level}%;"></div></div>
        </div>
        <p style="color:#94a3b8;font-size:0.86rem;line-height:1.6;margin:4px 0 0;">${s.desc || 'Production engineering proficiency across Linux, parallel computing, and system workflows.'}</p>
      </div>
    `).join('');
  }

  drawCoreSkills();
});
document.addEventListener('DOMContentLoaded', () => {
  const pGrid = document.getElementById('projects-grid');
  const pInput = document.getElementById('project-search');
  if (!pGrid || typeof PORTFOLIO_DATA === 'undefined') return;

  function drawHomeProjects(q = '') {
    const query = q.trim().toLowerCase();
    const list = PORTFOLIO_DATA.projects.filter(p =>
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.summary.toLowerCase().includes(query) ||
      p.tags.some(t => t.toLowerCase().includes(query))
    );

    pGrid.innerHTML = list.map(p => `
      <div class="sk-card" style="grid-column: 1 / -1;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <span class="font-mono" style="color:#22d3ee;font-size:0.76rem;font-weight:700;">&#128737; ${p.track.toUpperCase()}</span>
            <span class="font-mono" style="color:#facc15;font-size:0.78rem;font-weight:700;">${p.impact}</span>
          </div>
          <h3 style="margin:0 0 8px;color:#ffffff;font-size:1.25rem;font-weight:800;">${p.title}</h3>
          <p style="color:#cbd5e1;font-size:0.95rem;line-height:1.68;margin:0 0 14px;max-width:78ch;">${p.summary}</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;" class="font-mono">
            ${p.tags.map(t => `<span style="background:rgba(15,23,42,0.9);border:1px solid #334155;color:#22d3ee;border-radius:6px;padding:4px 10px;font-size:0.76rem;">${t}</span>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <a href="${p.github || 'github.html'}" target="_blank" rel="noopener" class="chamfer-explore font-mono" style="padding:9px 18px;font-size:0.76rem;"><span>VIEW SOURCE ON GITHUB &#8599;</span></a>
          <a href="github.html" class="chamfer-outline-cyan font-mono" style="padding:9px 18px;font-size:0.76rem;"><span>OPEN REPO HUB &rarr;</span></a>
        </div>
      </div>
    `).join('');
  }

  drawHomeProjects();
  if (pInput) {
    pInput.addEventListener('input', e => drawHomeProjects(e.target.value));
  }
});
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[title]').forEach(el => {
    const msg = el.getAttribute('title');
    if (msg && msg.trim().length > 0) {
      el.setAttribute('data-tip', msg);
      el.classList.add('cyber-tip');
      el.removeAttribute('title');
    }
  });
});
document.addEventListener('DOMContentLoaded', () => {
  const tipBox = document.createElement('div');
  tipBox.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;opacity:0;transition:opacity 0.14s ease,transform 0.14s ease;background:#000000;color:#ffffff;border:1px solid #ffffff;box-shadow:0 8px 24px rgba(0,0,0,0.75);padding:6px 12px;border-radius:7px;font-family:"JetBrains Mono",monospace;font-size:0.74rem;font-weight:700;white-space:nowrap;';
  document.body.appendChild(tipBox);

  document.querySelectorAll('[data-tip], [title]').forEach(el => {
    const text = el.getAttribute('data-tip') || el.getAttribute('title');
    if (!text) return;
    el.setAttribute('data-tip', text);
    el.removeAttribute('title');

    el.addEventListener('mouseenter', () => {
      tipBox.textContent = text;
      const r = el.getBoundingClientRect();
      tipBox.style.opacity = '1';
      const topPos = (r.bottom + 10 + tipBox.offsetHeight <= window.innerHeight) ? (r.bottom + 10) : (r.top - tipBox.offsetHeight - 10);
      const leftPos = Math.max(10, Math.min(window.innerWidth - tipBox.offsetWidth - 10, r.left + r.width / 2 - tipBox.offsetWidth / 2));
      tipBox.style.top = topPos + 'px';
      tipBox.style.left = leftPos + 'px';
    });

    el.addEventListener('mouseleave', () => {
      tipBox.style.opacity = '0';
    });
  });
});

document.addEventListener('DOMContentLoaded', () => {
  if (typeof init3DTerrain === 'function' && document.getElementById('terrain-canvas')) {
    init3DTerrain();
    drawViz();
  }
  document.querySelectorAll('.viz-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      if (typeof switchVisualization === 'function') switchVisualization(btn.dataset.viz);
    });
  });
});
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('theme-toggle');
  const icon = document.getElementById('theme-icon');
  if (!btn) return;

  const sunSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const moonSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2.2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const saved = localStorage.getItem('ym-theme');
  if (saved === 'light') {
    document.documentElement.classList.remove('dark');
    if (icon) icon.innerHTML = moonSvg;
  }

  btn.onclick = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('ym-theme', isDark ? 'dark' : 'light');
    if (icon) icon.innerHTML = isDark ? sunSvg : moonSvg;
  };
});
/* Universal Safe Re-Initializer for All Interactive Sections */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof PORTFOLIO_DATA === 'undefined') return;

  // 1. Role Lens Switcher Tabs
  const roleBtns = document.querySelectorAll('.role-btn, [data-role]');
  const pitchEl = document.getElementById('role-pitch');
  if (roleBtns.length && PORTFOLIO_DATA.roleLenses) {
    roleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.role || 'all';
        roleBtns.forEach(b => b.classList.toggle('active', b === btn));
        const lens = PORTFOLIO_DATA.roleLenses[key];
        if (lens && pitchEl && lens.pitch) pitchEl.textContent = lens.pitch;
      });
    });
  }

  // 2. Cluster & System Topology Section
  const topoBox = document.getElementById('topology-grid') || document.getElementById('topology-container');
  if (topoBox && topoBox.children.length === 0 && Array.isArray(PORTFOLIO_DATA.topology)) {
    topoBox.innerHTML = PORTFOLIO_DATA.topology.map(t => `
      <div class="sk-card">
        <div>
          <div class="font-mono" style="color:#22d3ee;font-size:0.74rem;font-weight:700;margin-bottom:6px;">${t.layer || 'CLUSTER NODE'}</div>
          <h3 style="margin:0 0 8px;color:#ffffff;font-size:1.1rem;">${t.title || t.name}</h3>
          <p class="muted" style="margin:0 0 12px;">${t.desc || t.summary || ''}</p>
        </div>
        <div class="font-mono" style="color:#facc15;font-size:0.76rem;">${t.specs || t.metric || 'ACTIVE TELEMETRY'}</div>
      </div>
    `).join('');
  }

  // 3. Education & Training Section
  const eduBox = document.getElementById('education-grid') || document.getElementById('education-list');
  if (eduBox && eduBox.children.length === 0 && Array.isArray(PORTFOLIO_DATA.education)) {
    eduBox.innerHTML = PORTFOLIO_DATA.education.map(ed => `
      <div class="sk-card">
        <div>
          <div class="font-mono" style="color:#22d3ee;font-size:0.76rem;font-weight:700;margin-bottom:6px;">${ed.period || ed.year || ''}</div>
          <h3 style="margin:0 0 6px;color:#ffffff;font-size:1.12rem;">${ed.degree || ed.title}</h3>
          <div style="color:#22d3ee;font-weight:600;font-size:0.9rem;margin-bottom:10px;">${ed.institution || ed.school}</div>
          <p class="muted" style="margin:0;">${ed.details || ed.desc || ''}</p>
        </div>
      </div>
    `).join('');
  }

  // 4. Mobile Navigation Menu Toggle
  const mobBtn = document.getElementById('mobile-nav-btn');
  const navLinks = document.querySelector('.nav-links');
  if (mobBtn && navLinks) {
    mobBtn.onclick = () => {
      const open = navLinks.style.display === 'flex';
      navLinks.style.display = open ? '' : 'flex';
      navLinks.style.flexDirection = open ? '' : 'column';
      navLinks.style.position = open ? '' : 'absolute';
      navLinks.style.top = open ? '' : '64px';
      navLinks.style.right = open ? '' : '20px';
      navLinks.style.background = open ? '' : '#071122';
      navLinks.style.padding = open ? '' : '14px 18px';
      navLinks.style.border = open ? '' : '1px solid #22d3ee';
      navLinks.style.borderRadius = open ? '' : '10px';
      navLinks.style.zIndex = open ? '' : '9999';
    };
  }
});




