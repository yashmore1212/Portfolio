const VFS = {
  "~": {
    type: "dir",
    children: {
      "about.txt": { type: "file", content: "Yash More | B.Tech IT + C-DAC ACC-HPC-AI (Pune)\nTracks: HPC & IT Engineer | Linux & Cluster Admin | Software Developer\nContact: yashmore9581@gmail.com | ://github.com" },
      "benchmark.sh": { type: "file", content: "#!/bin/bash\n#SBATCH --job-name=cuda_mpi_bench\n#SBATCH --nodes=2\n#SBATCH --gres=gpu:2\nmpirun -np 4 ./matrix_mul_cuda --size=8192" },
      "projects": {
        type: "dir", section: "#projects",
        children: {
          "cuda-openmp-mpi.md": { type: "file", content: "Parallel & GPU Benchmark Suite: Serial C++ (42.5s) -> OpenMP 8T (6.1s) -> CUDA Tiled Kernel (0.45s | 94.4x speedup)." },
          "pytorch-ddp.md": { type: "file", content: "Distributed Deep Learning Scaler: Multi-GPU PyTorch DDP + Mixed Precision (AMP) across Slurm nodes." },
          "slurm-ops-toolkit.md": { type: "file", content: "HPC Slurm & Linux Ops Toolkit: Automated sbatch templates, GPU telemetry checks & Docker containers." },
          "cybersec-intel.md": { type: "file", content: "CyberSec Threat Intelligence Dashboard: Multi-source news scraper + NLTK TF-IDF + Logistic Regression ML classifier." }
        }
      },
      "skills": {
        type: "dir", section: "#skills",
        children: {
          "hpc_ai.txt": { type: "file", content: "CUDA (85%), OpenMP (89%), OpenMPI (88%), PyTorch DDP (84%), Intel VTune (82%), NVIDIA Nsight (80%)" },
          "linux_admin.txt": { type: "file", content: "Linux Admin (92%), Slurm (91%), Bash Scripting (90%), Networking TCP/IP (84%), Docker (82%)" },
          "programming.txt": { type: "file", content: "C/C++17 (91%), Python (90%), DSA (87%), Git (89%), SQL (82%)" }
        }
      },
      "education": {
        type: "dir", section: "#education",
        children: {
          "cdac.txt": { type: "file", content: "Centre for Development of Advanced Computing (C-DAC), Pune — ACC-HPC-AI" },
          "btech.txt": { type: "file", content: "JSPM's Rajarshi Shahu College of Engineering, Pune — B.Tech in Information Technology" }
        }
      }
    }
  }
};

let cwd = ["~"], cmdHistory = [], historyIdx = -1;

function getDirObj(pathArr) {
  let node = VFS["~"];
  for (let i = 1; i < pathArr.length; i++) {
    if (node.children && node.children[pathArr[i]] && node.children[pathArr[i]].type === "dir") node = node.children[pathArr[i]];
    else return null;
  }
  return node;
}

function formatPrompt() {
  const pathStr = cwd.length === 1 ? "~" : "~/" + cwd.slice(1).join("/");
  document.getElementById("terminal-prompt").textContent = "yash@hpc-node:" + pathStr + "$";
  document.getElementById("term-header-path").textContent = pathStr;
  return "yash@hpc-node:" + pathStr + "$";
}

function appendTerminalLine(htmlText) {
  const out = document.getElementById("terminal-output");
  const div = document.createElement("div");
  div.innerHTML = htmlText;
  out.appendChild(div);
  out.scrollTop = out.scrollHeight;
}
function executeSingleCommand(rawCmd) {
  const trimmed = rawCmd.trim();
  if (!trimmed) return;
  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts[1];

  if (cmd === "clear") { document.getElementById("terminal-output").innerHTML = ""; return; }
  if (cmd === "help") {
    appendTerminalLine(`<span style="color:#22d3ee;">Commands:</span> ls, ls -la, cd &lt;dir&gt;, cd .., cat &lt;file&gt;, pwd, whoami, sinfo, squeue, nvidia-smi, sbatch benchmark.sh, clear`);
    return;
  }
  if (cmd === "pwd") { appendTerminalLine(cwd.length === 1 ? "/home/yash" : "/home/yash/" + cwd.slice(1).join("/")); return; }
  if (cmd === "whoami") { appendTerminalLine("yash_more — HPC & IT Engineer | Linux Cluster Admin | C-DAC ACC-HPC-AI"); return; }
  if (cmd === "ls") {
    const entries = Object.entries(getDirObj(cwd).children);
    if (arg === "-la" || arg === "-l") {
      appendTerminalLine(entries.map(([n, it]) => `${it.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--"} yash hpc 4096 Dec 01 <span style="color:${it.type === "dir" ? "#22d3ee" : "#e2e8f0"}">${n}${it.type === "dir" ? "/" : ""}</span>`).join("<br/>"));
    } else {
      appendTerminalLine(entries.map(([n, it]) => `<span style="color:${it.type === "dir" ? "#22d3ee" : "#e2e8f0"};margin-right:14px;">${n}${it.type === "dir" ? "/" : ""}</span>`).join(""));
    }
    return;
  }
  if (cmd === "cd") {
    if (!arg || arg === "~") { cwd = ["~"]; formatPrompt(); return; }
    if (arg === "..") { if (cwd.length > 1) cwd.pop(); formatPrompt(); return; }
    const target = arg.replace(/\/$/, "");
    const dir = getDirObj(cwd);
    if (dir.children[target] && dir.children[target].type === "dir") {
      cwd.push(target); formatPrompt();
      const obj = getDirObj(cwd);
      if (obj.section) { const el = document.querySelector(obj.section); if (el) el.scrollIntoView({ behavior: "smooth" }); }
      appendTerminalLine(`<span style="color:#94a3b8;">Navigated to ${target}/</span>`);
    } else appendTerminalLine(`<span style="color:#f43f5e;">bash: cd: ${arg}: No such directory</span>`);
    return;
  }
  if (cmd === "cat") {
    const dir = getDirObj(cwd);
    if (arg && dir.children[arg] && dir.children[arg].type === "file") {
      appendTerminalLine(`<pre style="white-space:pre-wrap;background:#0f172a;padding:8px;border-radius:6px;">${dir.children[arg].content}</pre>`);
    } else appendTerminalLine(`<span style="color:#f43f5e;">cat: ${arg || ""}: No such file</span>`);
    return;
  }
  if (cmd === "sinfo") { appendTerminalLine(`<pre style="color:#34d399;">PARTITION   AVAIL  NODES  STATE   NODELIST\ngpu-a100*      up      4   idle   param-gpu[01-04]\ncpu-compute    up     16   alloc  param-cpu[01-16]</pre>`); return; }
  if (cmd === "squeue") { appendTerminalLine(`<pre style="color:#22d3ee;">JOBID   PARTITION   NAME         USER   ST   TIME  NODES\n40912   gpu-a100    ddp_resnet   yash   R    4:18      2</pre>`); return; }
  if (cmd === "nvidia-smi") { appendTerminalLine(`<pre style="color:#34d399;">| NVIDIA-SMI 535.129 | CUDA 12.2 | GPU 0: NVIDIA A100-SXM4-80GB | 34C | 68W/400W |</pre>`); return; }
  if (cmd === "sbatch") {
    appendTerminalLine(`<span style="color:#34d399;">Submitted batch job 40913 on gpu-a100...</span>`);
    setTimeout(() => appendTerminalLine(`<span style="color:#22d3ee;">[JOB 40913] Serial C++: 42.50s | CUDA Tiled: 0.45s -> Speedup: 94.4x!</span>`), 600);
    return;
  }
  appendTerminalLine(`<span style="color:#f43f5e;">bash: ${cmd}: command not found. Type 'help'.</span>`);
}

function handleCommandInput(raw) {
  const p = formatPrompt();
  appendTerminalLine(`<span style="color:#34d399;">${p}</span> ${raw}`);
  raw.split("&&").forEach(sub => executeSingleCommand(sub));
}

function initTerminal() {
  const input = document.getElementById("terminal-input");
  appendTerminalLine(`<span style="color:#22d3ee;">Welcome to Yash More's Interactive HPC Node Shell (C-DAC ACC-HPC-AI).</span>`);
  appendTerminalLine(`<span style="color:#94a3b8;">Type 'ls', 'cd projects', 'cat about.txt', 'sinfo', or 'help'.</span>`);
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      const val = input.value;
      if (val.trim()) { cmdHistory.unshift(val); historyIdx = -1; }
      input.value = "";
      handleCommandInput(val);
    } else if (e.key === "ArrowUp" && historyIdx + 1 < cmdHistory.length) {
      e.preventDefault(); input.value = cmdHistory[++historyIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault(); input.value = historyIdx > 0 ? cmdHistory[--historyIdx] : (historyIdx = -1, "");
    }
  });
  document.querySelectorAll(".quick-cmd").forEach(btn => btn.addEventListener("click", () => handleCommandInput(btn.dataset.cmd)));
}







document.addEventListener('DOMContentLoaded', () => {
  const out = document.getElementById('terminal-output');
  const inp = document.getElementById('terminal-input');
  if (!out || !inp) return;

  if (typeof initTerminal === 'function' && out.children.length === 0) {
    try { initTerminal(); } catch (e) {}
  }

  if (out.children.length === 0) {
    const printLine = (html) => {
      const div = document.createElement('div');
      div.style.marginBottom = '6px';
      div.innerHTML = html;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    };

    printLine('<span style="color:#22d3ee;">[SYSTEM]</span> Connected to <strong>yash@cdac-param-node01</strong> (Slurm 23.11 · CUDA 12.4)');
    printLine('Type <span style="color:#facc15;">help</span> or click any quick-command chip above to explore.');

    const runFallbackCmd = (raw) => {
      const cmd = raw.trim();
      if (!cmd) return;
      printLine(`<span style="color:#10b981;">yash@hpc-node:~$</span> <span style="color:#f8fafc;">${cmd}</span>`);
      if (cmd === 'clear') { out.innerHTML = ''; return; }
      if (typeof handleCommand === 'function') {
        try { handleCommand(cmd); return; } catch (e) {}
      }
      const replies = {
        'help': 'Available commands: <span style="color:#22d3ee;">ls, cd projects, sinfo, nvidia-smi, sbatch benchmark.sh, whoami, clear</span>',
        'ls': '<span style="color:#22d3ee;">about.md</span> &nbsp; <span style="color:#22d3ee;">skills.json</span> &nbsp; <span style="color:#22d3ee;font-weight:700;">projects/</span> &nbsp; <span style="color:#10b981;">benchmark.sh</span> &nbsp; <span style="color:#facc15;">Yash_More_Resume.pdf</span>',
        'cd projects': 'Switched to <span style="color:#22d3ee;">~/projects</span> -> <span style="color:#f8fafc;">cybersec-threat-intel-dashboard/</span>',
        'whoami': 'Yash More — HPC &amp; IT Engineer · Programmer · Linux Administrator (C-DAC ACTS Pune)',
        'sinfo': 'PARTITION &nbsp; AVAIL &nbsp; TIMELIMIT &nbsp; NODES &nbsp; STATE &nbsp; NODELIST<br/>gpu-prod* &nbsp; up &nbsp;&nbsp;&nbsp; infinite &nbsp;&nbsp;&nbsp;&nbsp; 4 &nbsp;&nbsp; idle &nbsp; node[01-04]',
        'nvidia-smi': 'GPU 0: NVIDIA A100-SXM4-80GB | Temp: 36C | Pwr: 54W / 400W | Mem: 1024MiB / 81920MiB',
        'sbatch benchmark.sh': 'Submitted batch job <span style="color:#10b981;">48291</span> on partition <span style="color:#22d3ee;">gpu-prod</span> (MPI + CUDA matrix kernel)'
      };
      printLine(replies[cmd.toLowerCase()] || `Command executed: <span style="color:#94a3b8;">${cmd}</span> (type <span style="color:#facc15;">help</span> for full command list)`);
    };

    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = inp.value;
        inp.value = '';
        runFallbackCmd(val);
      }
    });

    document.querySelectorAll('.quick-cmd').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.cmd || btn.textContent.trim();
        runFallbackCmd(c);
      });
    });
  }
});


