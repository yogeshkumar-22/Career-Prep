export const BRAND_NAME = 'thelabgen';

export const NAV_LINKS = [
  { label: 'Environments', href: '#environments' },
  { label: 'R&D Support', href: '#rd-support' },
  { label: 'Infra Ops', href: '#workflow' },
  { label: 'Docs', href: '#docs' },
  { label: 'Pricing', href: '#pricing' },
];

export const TERMINAL_TABS = [
  {
    id: 'sandbox',
    label: 'Student Sandbox',
    badge: 'ACADEMIC',
    command: 'npx create-ai-env --gpu=a100 --tier=academic --budget-cap=50',
    envSummary: '1x NVIDIA A100 (80GB) • PyTorch 2.5 + CUDA 12.4 • Zero-Setup SSH',
    bootLogs: [
      { time: '00:00.04', tag: 'AUTH', text: 'Verified .edu academic credentials [grant_tier=campus_sandbox]' },
      { time: '00:00.19', tag: 'QUOTA', text: 'Hard budget ceiling locked at $50.00/mo (auto-suspend enabled)' },
      { time: '00:00.62', tag: 'IMAGE', text: 'Mounting base container nvcr.io/thelabgen/pytorch:2.5-cuda12.4' },
      { time: '00:01.18', tag: 'ALLOC', text: 'Bound 1x NVIDIA A100-SXM4-80GB [node-us-east-acad-04]' },
      { time: '00:01.74', tag: 'NET', text: 'Injected Ed25519 SSH key & TLS JupyterLab tunnel' },
      { time: '00:02.10', tag: 'READY', text: 'Sandbox online -> ssh student@sbx-04f9.thelabgen.cloud (28.4s cold boot)', highlight: true },
    ],
  },
  {
    id: 'research',
    label: 'Research Cluster',
    badge: 'R&D LAB',
    command: 'labctl cluster up --nodes=4 --gpu=h100-sxm --rdma=infiniband --track=wandb',
    envSummary: '32x NVIDIA H100 (80GB) • 3.2 Tbps InfiniBand • FSDP / DeepSpeed Ready',
    bootLogs: [
      { time: '00:00.08', tag: 'INIT', text: 'Provisioning 4x bare-metal HGX H100 nodes (32 GPUs total)' },
      { time: '00:00.45', tag: 'FABRIC', text: 'Configuring 400Gbps NDR InfiniBand mesh + NCCL ring topology' },
      { time: '00:01.12', tag: 'DATA', text: 'Attached NVMe-oF scratch volume /mnt/datasets (24 TB @ 68 GB/s)' },
      { time: '00:01.65', tag: 'EVAL', text: 'Registered LLM evaluation hooks & checkpoint sync -> s3://lab-ckpt' },
      { time: '00:02.28', tag: 'ADVISORY', text: 'Assigned R&D Systems Engineer [#eng-channel-attached]' },
      { time: '00:02.64', tag: 'READY', text: 'Slurm + Ray head live -> ray://h100-head.thelabgen.cloud:10001', highlight: true },
    ],
  },
  {
    id: 'prod',
    label: 'Prod Ops',
    badge: 'ENTERPRISE',
    command: 'labctl deploy ./serve.yaml --engine=vllm --autoscale=2..16 --sla=99.99',
    envSummary: 'Multi-Region vLLM / TensorRT-LLM • Canary Rollouts • 24/7 Pager SLA',
    bootLogs: [
      { time: '00:00.05', tag: 'BUILD', text: 'Compiling quantized FP8 TensorRT-LLM engine [sha256:9f82c1e]' },
      { time: '00:00.51', tag: 'POLICY', text: 'Applied multi-AZ autoscaler (min=2, max=16, target_ttft<45ms)' },
      { time: '00:01.09', tag: 'CANARY', text: 'Shifting 10% -> 50% -> 100% traffic across us-east & eu-central' },
      { time: '00:01.58', tag: 'OBSERVE', text: 'Streaming Prometheus GPU telemetry, KV-cache & drift metrics' },
      { time: '00:02.02', tag: 'GUARD', text: '24/7 MLOps automated failover & PagerDuty escalation armed' },
      { time: '00:02.35', tag: 'READY', text: 'Endpoint active -> https://api.thelabgen.cloud/v1/chat [p99: 34ms]', highlight: true },
    ],
  },
];

export const CORE_PILLARS = [
  {
    id: 'pillar-student',
    index: '01',
    tag: 'CAMPUS_SANDBOX',
    title: 'Dedicated Student Cloud Environments',
    subtitle: 'Zero-friction GPU compute built for coursework, capstones, and thesis breakthroughs.',
    description:
      'Instant, pre-configured JupyterLab, PyTorch, JAX, and CUDA 12.x sandboxes. Strictly enforced budget caps eliminate surprise billing while native SSH/VS Code Remote access feels like local hardware.',
    highlights: [
      'Hard budget caps & automatic idle hibernation',
      'Pre-loaded CUDA, PyTorch, FlashAttention & HuggingFace cache',
      'Zero-setup SSH, VS Code Tunnel & browser JupyterLab',
      'Persistent home volumes across spot & dedicated sessions',
    ],
    specs: [
      { key: 'COLD_BOOT', val: '28.4 sec' },
      { key: 'GPU_TIERS', val: 'L4 / A10G / A100' },
      { key: 'BILLING_GUARD', val: 'Hard Cap ($0 Overrun)' },
      { key: 'ACCESS', val: 'SSH + HTTPS + VSCode' },
    ],
    cliPreview: 'ssh -A dev@sbx-thesis.thelabgen.cloud',
  },
  {
    id: 'pillar-rd',
    index: '02',
    tag: 'R&D_ENGINEERING',
    title: 'AI Research & Development Support',
    subtitle: 'Embedded ML systems engineers turning novel papers into reproducible architectures.',
    description:
      'Hands-on technical partnership for multi-node model fine-tuning, rigorous LLM evaluation harnesses, high-throughput dataset curation pipelines, and deterministic experiment tracking.',
    highlights: [
      'LoRA, QLoRA, DPO & full-parameter FSDP distributed training',
      'Automated LLM evaluation benchmarks & hallucination guardrails',
      'Petabyte-scale dataset deduplication & streaming tokenization',
      'Reproducible lineage across Weights & Biases, MLflow & Git',
    ],
    specs: [
      { key: 'INTERCONNECT', val: '3.2 Tbps InfiniBand' },
      { key: 'FRAMEWORKS', val: 'FSDP / DeepSpeed / Megatron' },
      { key: 'EVAL_SUITE', val: 'Custom + lm-eval-harness' },
      { key: 'SUPPORT_MODE', val: 'Embedded Slack + Architecture PRs' },
    ],
    cliPreview: 'labctl eval run --suite=rag-truthfulness-v3',
  },
  {
    id: 'pillar-ops',
    index: '03',
    tag: 'MANAGED_INFRA_OPS',
    title: 'Comprehensive AI Infrastructure Operations',
    subtitle: 'Production-hardened GPU orchestration, MLOps CI/CD, and continuous cost optimization.',
    description:
      'End-to-end ownership of Kubernetes GPU fleets, sub-50ms auto-scaling inference endpoints, automated canary model deployments, deep kernel-level observability, and spot-to-reserved arbitrage.',
    highlights: [
      'Managed K8s + Slurm hybrid GPU scheduling with MIG slicing',
      'High-throughput vLLM & TensorRT-LLM autoscaling endpoints',
      'GitOps CI/CD pipelines for model weights, containers & prompts',
      'Real-time DCGM telemetry, KV-cache profiling & FinOps savings',
    ],
    specs: [
      { key: 'UPTIME_SLA', val: '99.98% Guaranteed' },
      { key: 'P99_TTFT', val: '< 38 ms' },
      { key: 'COST_SAVINGS', val: 'Up to 47% via Dynamic Spot' },
      { key: 'ON_CALL', val: '24/7/365 SRE & MLOps' },
    ],
    cliPreview: 'labctl ops status --region=global --metrics=dcgm',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    phase: 'Prototype',
    context: 'Campus',
    badge: 'STAGE_01 // SANDBOX',
    headline: 'Spin up isolated GPU sandboxes in seconds with academic grant credits.',
    summary:
      'Students and faculty bypass week-long university queue times. Launch pre-verified CUDA environments directly from a Git repo with versioned notebooks and deterministic container snapshots.',
    bullets: [
      'Dedicated sandbox with pre-mounted academic datasets',
      '$100+ free academic compute credits & strict spend caps',
      'Git-synced versioned notebooks & 1-click environment snapshots',
    ],
    metrics: [
      { label: 'PROVISION LATENCY', value: '31s' },
      { label: 'QUEUE WAIT TIME', value: '0.0s' },
      { label: 'SNAPSHOTOVERHEAD', value: '< 1.2%' },
    ],
    diagramNodes: [
      { id: 'git', label: 'Campus Git Repo', meta: 'main @ a82f10' },
      { id: 'sbx', label: 'Isolated CUDA Sandbox', meta: '1x A100 • 80GB VRAM' },
      { id: 'ckpt', label: 'Versioned Snapshot', meta: 'oci://registry/v0.1' },
    ],
    codeFilename: 'sandbox.toml',
    codeBlock: `[environment]
name = "vision-transformer-capstone"
tier = "academic-grant"
image = "thelabgen/pytorch:2.5.1-cuda12.4"

[compute]
gpu = "nvidia-a100-80gb"
count = 1
auto_hibernate_minutes = 20
hard_budget_usd = 50.00

[storage]
mount = "/workspace/ckpt"
snapshot_on_exit = true`,
  },
  {
    step: '02',
    phase: 'Validate',
    context: 'R&D',
    badge: 'STAGE_02 // DISTRIBUTED R&D',
    headline: 'Scale across multi-node InfiniBand clusters with hands-on R&D engineering.',
    summary:
      'Promote your sandbox snapshot directly to an RDMA-connected training cluster without rewriting Dockerfiles. Our R&D engineers assist with FSDP sharding, dataset streaming, and automated benchmark validation.',
    bullets: [
      'Multi-node distributed training over 400Gbps NDR InfiniBand',
      'Live loss, gradient norm & throughput benchmark monitoring',
      'Direct code reviews & kernel profiling from AI systems engineers',
    ],
    metrics: [
      { label: 'MFU EFFICIENCY', value: '58.4%' },
      { label: 'CHECKPOINT I/O', value: '64 GB/s' },
      { label: 'CLUSTER UPTIME', value: '99.95%' },
    ],
    diagramNodes: [
      { id: 'data', label: 'Streaming Dataset Lake', meta: 'NVMe-oF • 64 GB/s' },
      { id: 'train', label: '4x8 H100 FSDP Cluster', meta: 'NCCL + InfiniBand' },
      { id: 'eval', label: 'Automated Eval Gate', meta: 'MMLU / Custom Suite' },
    ],
    codeFilename: 'rd-cluster.yaml',
    codeBlock: `apiVersion: thelabgen.cloud/v2
kind: DistributedTrainingJob
metadata:
  name: vit-7b-finetune-rc2
spec:
  fromSnapshot: oci://registry/v0.1
  topology:
    nodes: 4
    gpusPerNode: 8
    accelerator: nvidia-h100-sxm5
    fabric: infiniband-ndr-400g
  strategy: fsdp-hybrid-shard
  evalGate:
    benchmark: "./evals/domain_accuracy.py"
    minScore: 0.915`,
  },
  {
    step: '03',
    phase: 'Scale',
    context: 'Production',
    badge: 'STAGE_03 // PRODUCTION OPS',
    headline: 'Deploy SLA-backed, low-latency inference APIs with automated failover.',
    summary:
      'Once evaluation gates pass, compile weights into FP8/AWQ optimized engines and serve globally. We manage autoscaling, token-level observability, canary traffic splitting, and 24/7 SRE incident response.',
    bullets: [
      'Hardened OpenAI-compatible inference APIs with mTLS & rate limits',
      '99.98%+ SLA-backed multi-region GPU fleet operations',
      'Zero-downtime canary rollouts & automated multi-AZ failover',
    ],
    metrics: [
      { label: 'P99 TTFT LATENCY', value: '34ms' },
      { label: 'PRODUCTION SLA', value: '99.99%' },
      { label: 'FAILOVER RTO', value: '< 1.8s' },
    ],
    diagramNodes: [
      { id: 'edge', label: 'Global Anycast Gateway', meta: 'mTLS + Token Auth' },
      { id: 'vllm', label: 'Autoscaling vLLM Pool', meta: '2..32 Replicas • FP8' },
      { id: 'sre', label: '24/7 Telemetry & Failover', meta: 'DCGM + Auto-Heal' },
    ],
    codeFilename: 'production-serve.yaml',
    codeBlock: `apiVersion: thelabgen.cloud/v2
kind: InferenceDeployment
metadata:
  name: vit-7b-prod-api
spec:
  engine: tensorrt-llm-fp8
  regions: [us-east-1, eu-central-1]
  autoscaling:
    minReplicas: 2
    maxReplicas: 32
    targetTtftMs: 40
  failover:
    multiAzHotStandby: true
    healthProbeIntervalMs: 500
  slaTier: mission-critical-24x7`,
  },
];

export const PRICING_MODES = {
  academic: {
    id: 'academic',
    label: 'Academic / Student',
    badge: '.EDU VERIFIED SUBSIDY (45% OFF)',
    description: 'Built for university students, PhD candidates, and campus AI labs with strict budget protection.',
    gpuModel: 'NVIDIA A100 80GB / L40S Pool',
    hourlyRate: 1.15,
    basePlatformFee: 0,
    vcpuPerUnit: 12,
    vramPerUnit: 80,
    storageBaseGb: 250,
    storagePerHourFactor: 2,
    sla: '99.9% Uptime • Academic Discord + 12h Ticket SLA',
    perks: [
      '$50 free starter grant upon .edu verification',
      'Zero platform fee — pay strictly per active GPU second',
      'Hard spending ceiling (guaranteed $0 unexpected overages)',
      'Pre-configured JupyterLab, PyTorch 2.5 & SSH tunnels',
      'Office-hours access to AI R&D systems mentors',
    ],
  },
  enterprise: {
    id: 'enterprise',
    label: 'Enterprise / R&D Teams',
    badge: 'DEDICATED CLUSTER & MANAGED MLOPS',
    description: 'Reserved InfiniBand H100/A100 capacity, embedded R&D support, and 24/7 managed production operations.',
    gpuModel: 'NVIDIA H100 80GB SXM5 (RDMA)',
    hourlyRate: 2.65,
    basePlatformFee: 450,
    vcpuPerUnit: 24,
    vramPerUnit: 80,
    storageBaseGb: 2000,
    storagePerHourFactor: 10,
    sla: '99.99% SLA • 24/7 PagerDuty SRE + Dedicated Slack Channel',
    perks: [
      '400Gbps NDR InfiniBand multi-node RDMA interconnect',
      'Embedded AI R&D engineer for fine-tuning & eval pipelines',
      'Managed vLLM / TensorRT-LLM autoscaling endpoints',
      'SOC2 Type II isolation, VPC peering & custom IAM policies',
      'Automated spot-to-reserved FinOps orchestration',
    ],
  },
};

export const LIVE_METRICS = [
  {
    id: 'uptime',
    prefix: '~',
    target: 99.98,
    decimals: 2,
    suffix: '%',
    label: 'Cluster Uptime',
    sublabel: 'Rolling 365d multi-AZ telemetry',
  },
  {
    id: 'provision',
    prefix: '< ',
    target: 45,
    decimals: 0,
    suffix: 's',
    label: 'Sandbox Provision Time',
    sublabel: 'Cached CUDA container cold-start',
  },
  {
    id: 'projects',
    prefix: '',
    target: 120,
    decimals: 0,
    suffix: '+',
    label: 'Academic Projects Hosted',
    sublabel: 'Across 38 partner universities & labs',
  },
  {
    id: 'monitoring',
    prefix: '',
    target: 24,
    decimals: 0,
    suffix: '/7',
    label: 'MLOps & R&D Monitoring',
    sublabel: 'Automated DCGM drift & failover ops',
  },
];
