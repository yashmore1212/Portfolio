const PORTFOLIO_DATA = {
  roleLenses: {
    all: {
      subtitle: "Programmer  &bull;  <span class=\"hero-role-pill font-mono\">HPC & IT Engineer</span>  &bull;  Linux Administrator",
      pitch: "B.Tech in Information Technology graduate specializing in High-Performance Computing & Artificial Intelligence (ACC-HPC-AI) at C-DAC, Pune. Building parallel computing pipelines, GPU-accelerated AI workloads, and automated Linux cluster environments."
    },
    hpc: {
      subtitle: "Parallel Computing  &bull;  <span class=\"hero-role-pill font-mono\">HPC & IT Engineer</span>  &bull;  GPU Kernels",
      pitch: "Specializing in CUDA kernel optimization, shared/distributed memory parallelism (OpenMP, OpenMPI), multi-GPU PyTorch DDP scaling, and hotspot profiling using Intel VTune & NVIDIA Nsight at C-DAC Pune."
    },
    linux: {
      subtitle: "Slurm Ops  &bull;  <span class=\"hero-role-pill font-mono\">Linux &amp; Cluster Admin</span>  &bull;  Bash &amp; Docker",
      pitch: "Experienced in managing multi-node Linux compute environments, Slurm Workload Manager scheduling, Bash/Python automation, containerized HPC runtimes (Docker), and TCP/IP cluster networking."
    },
    dev: {
      subtitle: "C++17 &amp; Python  &bull;  <span class=\"hero-role-pill font-mono\">Software Developer</span>  &bull;  Systems &amp; ML",
      pitch: "B.Tech IT graduate building low-latency C/C++ multithreaded systems, Python data/ML pipelines, and clean software architectures backed by strong Data Structures, Algorithms, and OS fundamentals."
    }
  },
  topologyNodes: {
    head: {
      title: "Slurm Master & Linux Ops",
      desc: "Managing multi-node Linux clusters, writing sbatch submission scripts, configuring queues/partitions, automating node health checks in Bash/Python, and containerizing workloads with Docker.",
      tags: ["Slurm", "Linux Admin", "Bash", "Docker", "TCP/IP"]
    },
    gpu: {
      title: "CUDA & PyTorch DDP Compute",
      desc: "Designing GPU kernels with shared-memory tiling and coalesced memory access, and scaling deep learning models across multiple GPUs using PyTorch DistributedDataParallel and Mixed Precision.",
      tags: ["CUDA", "PyTorch DDP", "Mixed Precision", "GPU Computing"]
    },
    cpu: {
      title: "C/C++, OpenMP & OpenMPI",
      desc: "Parallelizing compute-heavy simulations across multi-core SMP nodes with OpenMP and scaling distributed-memory workloads across cluster nodes using OpenMPI (mpi4py).",
      tags: ["C / C++", "OpenMP", "OpenMPI", "Distributed Systems"]
    },
    prof: {
      title: "Intel VTune & NVIDIA Nsight",
      desc: "Identifying CPU cache misses, thread contention, warp divergence, and memory bandwidth bottlenecks through strong/weak scaling benchmarks and hardware-level profilers.",
      tags: ["Intel VTune", "NVIDIA Nsight", "Benchmarking", "Performance Tuning"]
    }
  },
  skills: [
    { name: "High-Performance Computing", domain: "HPC", track: "hpc", level: 90, desc: "Multi-node cluster execution, strong/weak scaling & supercomputing workflows." },
    { name: "OpenMPI / MPI", domain: "Parallel Computing", track: "hpc", level: 88, desc: "Distributed-memory message passing, collective operations & mpi4py." },
    { name: "OpenMP", domain: "Parallel Computing", track: "hpc", level: 89, desc: "Shared-memory multithreading, loop scheduling & synchronization directives." },
    { name: "Distributed Computing", domain: "Parallel Computing", track: "hpc", level: 85, desc: "Domain decomposition, load balancing & inter-node communication." },
    { name: "CUDA", domain: "GPU Computing", track: "hpc", level: 85, desc: "GPU kernel programming, shared memory tiling & host-device optimization." },
    { name: "GPU Architecture", domain: "GPU Computing", track: "hpc", level: 82, desc: "SM warps, memory hierarchy, coalesced access & occupancy tuning." },
    { name: "PyTorch DDP", domain: "AI", track: "hpc", level: 84, desc: "Multi-GPU DistributedDataParallel training & mixed precision scaling." },
    { name: "Machine Learning & NLP", domain: "AI", track: "dev", level: 83, desc: "Scikit-learn, TF-IDF, NLTK pipelines & classification modeling." },
    { name: "Intel VTune Profiler", domain: "HPC Tools", track: "hpc", level: 82, desc: "CPU hotspot detection, vectorization & memory bandwidth profiling." },
    { name: "NVIDIA Nsight", domain: "HPC Tools", track: "hpc", level: 80, desc: "GPU kernel timeline tracing & occupancy bottleneck analysis." },
    { name: "Slurm Workload Manager", domain: "HPC Tools", track: "linux", level: 91, desc: "Batch job scripting (sbatch), queue management & cluster telemetry." },
    { name: "Linux Administration", domain: "Systems", track: "linux", level: 92, desc: "Ubuntu/RHEL administration, permissions, process control & kernel tuning." },
    { name: "Bash / Shell Scripting", domain: "Systems", track: "linux", level: 90, desc: "Automated cluster health checks, log parsing & deployment pipelines." },
    { name: "Computer Networking", domain: "Systems", track: "linux", level: 84, desc: "TCP/IP, SSH tunneling, DNS, firewalls & high-speed cluster interconnects." },
    { name: "Docker & Containers", domain: "Containers", track: "linux", level: 82, desc: "Reproducible containerized environments for AI and HPC workloads." },
    { name: "Operating Systems", domain: "Systems", track: "linux", level: 88, desc: "Virtual memory, process scheduling, mutexes & POSIX threads." },
    { name: "C / C++ (C++17/20)", domain: "Programming", track: "dev", level: 91, desc: "Systems programming, manual memory management, STL & multithreading." },
    { name: "Python", domain: "Programming", track: "dev", level: 90, desc: "Scientific computing (NumPy/Pandas), automation & web scraping." },
    { name: "Data Structures & Algorithms", domain: "Programming", track: "dev", level: 87, desc: "Algorithmic complexity optimization, trees, graphs & dynamic programming." },
    { name: "Git & GitHub", domain: "DevOps", track: "dev", level: 89, desc: "Branching workflows, version control & reproducible repository structuring." },
    { name: "SQL & Databases", domain: "Programming", track: "dev", level: 82, desc: "Relational schema design, indexing & analytical query optimization." }
  ],
  projects: [
    {
      title: "CyberSec Threat Intelligence Dashboard",
      badge: "ML & NLP // FULL-STACK PYTHON",
      track: "dev",
      summary: "End-to-end threat intelligence pipeline scraping live security feeds, extracting indicators via NLP, and classifying threats via ML.",
      architecture: "Engineered a multi-source web scraper (BeautifulSoup/Requests) paired with an NLTK text preprocessing pipeline (tokenization, stopword removal, stemming, TF-IDF) and a Scikit-learn Logistic Regression classifier served via a dark-themed Streamlit analytics dashboard.",
      tags: ["Python", "Scikit-learn", "NLTK", "TF-IDF", "Streamlit", "Pandas"],
      github: "https://github.com"
    }
  ]
};










