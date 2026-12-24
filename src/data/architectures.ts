import type { Project } from '../types/project';

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  layer: number; // 0, 1, 2, 3
  protocol?: string;
  detail: string;
  sourceFile?: string;
  isCritical?: boolean;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectArchitecture {
  subtitle: string;
  layerTitles: [string, string, string, string];
  engineeringNote: string;
  specBadges: { label: string; value: string }[];
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export const PROJECT_ARCHITECTURES: Record<string, ProjectArchitecture> = {
  'Truck Black Box': {
    subtitle: '150-Sensor J1939 Telemetry, HIL ECU Simulator & ESP32-S3 Black Box',
    layerTitles: ['J1939 Bus / HIL', 'Wire Protocol', 'ESP32-S3 Firmware', 'Diagnostics & Alerts'],
    engineeringNote:
      'Models commercial diesel trucks via digital SAE J1939 SPN/FMI parameters (not raw analog sine waves) across 13 systems & 31 sub-systems. The 20 Hz HIL dashboard streams CSV frames over USB Web Serial or WiFi HTTP into a bare-metal ST7735 ESP32-S3 black box.',
    specBadges: [
      { label: 'Catalog', value: '150 Sensors · 13 Systems' },
      { label: 'MCU & Display', value: 'ESP32-S3 · ST7735 SPI' },
      { label: 'Stream', value: '5 Hz Serial / HTTP /d' },
    ],
    nodes: [
      {
        id: 'j1939_eng',
        label: 'Engine & Oil (SPN)',
        sublabel: 'RPM 190 · LOAD 92 · OILP',
        layer: 0,
        protocol: 'J1939 SPN/FMI Model',
        detail: 'Powertrain parameters driven by 20 Hz driving physics (updatePhysicsTick): engine tachometer, torque, coolant temp (ECT), oil pressure, and rail pressure.',
        sourceFile: 'src/catalog/defaultCatalog.ts',
      },
      {
        id: 'j1939_brk',
        label: 'Brakes, DPF & SCR',
        sublabel: 'BAIR1/2 · WS1–6 · DEF',
        layer: 0,
        protocol: 'Pneumatic & Exhaust',
        detail: 'Tracks dual air-brake supply tanks, 6 ABS wheel speed channels, DPF differential soot pressure, AdBlue level, and live fault injection states.',
        sourceFile: 'src/utils/physics.ts',
      },
      {
        id: 'j1939_elec',
        label: 'Fuses, Relays & MIL',
        sublabel: 'FU1–4 · RL1–4 · Flag Bit 0',
        layer: 0,
        protocol: 'Digital Bitmask',
        detail: 'Circuit integrity flags for primary fuses, switching relay bank, and Malfunction Indicator Lamp (MIL) plus simulated ECU cable-cut detection.',
        isCritical: true,
      },
      {
        id: 'usb_ser',
        label: 'USB Web Serial',
        sublabel: 'D,v0..v149,flags @ 115200',
        layer: 1,
        protocol: 'Web Serial API (5 Hz)',
        detail: 'Persistent writer streams comma-separated digital sensor packets plus T,<epoch>, C,<idx> threshold updates, CR reset, and ? catalog handshake.',
        sourceFile: 'src/utils/serial.ts',
      },
      {
        id: 'wifi_http',
        label: 'WiFi SoftAP HTTP',
        sublabel: 'POST /d · GET /status',
        layer: 1,
        protocol: '192.168.4.1 REST',
        detail: 'Dual-link transport serving JSON /catalog, live /status, /d telemetry ingest, and /dash upload for standalone HTML flashed directly onto the ESP32.',
        sourceFile: 'src/utils/wifi.ts',
      },
      {
        id: 'esp_core',
        label: 'ESP32-S3 Engine',
        sublabel: 'Limit Checks & Latching',
        layer: 2,
        protocol: 'truck_black_box_v5_1.ino',
        detail: 'Evaluates warning/critical low & high thresholds (respecting flag-1 engine-running guards), detects sensor dropouts ("x"), and escalates MIL/derate faults.',
        sourceFile: 'truck_black_box_v5_1.ino',
        isCritical: true,
      },
      {
        id: 'littlefs',
        label: 'LittleFS Black Box',
        sublabel: 'Flash Incident Store',
        layer: 2,
        protocol: 'Internal Flash Ring',
        detail: 'Records fault timelines and timestamped incident logs inside ESP32-S3 LittleFS partitions with onboard Morse dot/dash log search.',
      },
      {
        id: 'tft_ui',
        label: 'ST7735 Bare-Metal UI',
        sublabel: '128×160 SPI + Touch',
        layer: 3,
        protocol: 'Custom SPI.h Driver',
        detail: 'Zero-library 128×160 TFT driver with dedicated touch SPI pins (GPIO 15–18, 21), 3 hardware buttons, Auto Scan, and mechanic mode interlock.',
      },
      {
        id: 'web_cockpit',
        label: 'Cockpit & Standalone',
        sublabel: 'Gauges · LimitsModal',
        layer: 3,
        protocol: 'React / In-Flash HTML',
        detail: 'Interactive 13-system diagnostics cockpit with 10 warning lamps, fault-override cards, and self-contained HTML generator stored at /dash.',
        sourceFile: 'src/components/CockpitStrip.tsx',
      },
      {
        id: 'tg_alert',
        label: 'Telegram Bot Alert',
        sublabel: 'Verified Fault Dispatch',
        layer: 3,
        protocol: 'WiFiClientSecure HTTPS',
        detail: 'Fires concise diagnostic alerts over WiFi only when verified warning/critical conditions occur — avoiding alert fatigue from healthy idle traffic.',
        isCritical: true,
      },
    ],
    edges: [
      { from: 'j1939_eng', to: 'usb_ser', label: 'CSV 5Hz' },
      { from: 'j1939_brk', to: 'usb_ser' },
      { from: 'j1939_elec', to: 'usb_ser' },
      { from: 'j1939_eng', to: 'wifi_http', label: 'HTTP /d' },
      { from: 'j1939_brk', to: 'wifi_http' },
      { from: 'usb_ser', to: 'esp_core', label: '115200' },
      { from: 'wifi_http', to: 'esp_core', label: 'AP/STA' },
      { from: 'esp_core', to: 'littlefs', label: 'Fault Log' },
      { from: 'esp_core', to: 'tft_ui', label: 'SPI 16MHz' },
      { from: 'littlefs', to: 'web_cockpit', label: '/status' },
      { from: 'esp_core', to: 'web_cockpit', label: 'Live' },
      { from: 'esp_core', to: 'tg_alert', label: 'CRITICAL' },
    ],
  },

  'SimpleESP Web IDE': {
    subtitle: 'Bilingual English/Hinglish Parser, Transpiler & Dual Web-Serial Flasher',
    layerTitles: ['Authoring', 'NL & Fuzzy Parser', 'Transpiler & Protocol', 'MCU Runtime'],
    engineeringNote:
      'Turns forgiving English/Hinglish commands (like "led jalao", "ruko 1 second", "hamesha") into valid ESP32/Pico code and flashes boards directly from the browser via Web Serial with zero local IDE installation.',
    specBadges: [
      { label: 'Boards', value: 'ESP32 · S3 · C3 · Pico' },
      { label: 'Parser', value: 'Phonetic + Damerau-Lev.' },
      { label: 'Flasher', value: 'esptool-js + MD5 / v2' },
    ],
    nodes: [
      {
        id: 'monaco_ed',
        label: 'Monaco DSL Editor',
        sublabel: '.sesp · Hinglish/EN',
        layer: 0,
        protocol: 'Custom Monarch Grammar',
        detail: 'Syntax-highlighted browser editor with auto-correct, inline typo annotations, and board-aware pin presets across ESP32, S3, C3, and RPi Pico.',
        sourceFile: 'src/language/registerSimpleEsp.ts',
      },
      {
        id: 'board_cfg',
        label: 'Board Pin Registry',
        sublabel: 'GPIO & Sensor Defaults',
        layer: 0,
        protocol: 'TypeScript Pin Maps',
        detail: 'Automatically maps logical device names (led, ldr, dht11, servo, ultrasonic, rgb) to safe target pins for the selected microcontroller.',
        sourceFile: 'src/boards/pins.ts',
      },
      {
        id: 'fuzzy_eng',
        label: 'Phonetic Fuzzy Matcher',
        sublabel: 'fuzzy.ts · autoCorrect.ts',
        layer: 1,
        protocol: 'Damerau-Levenshtein',
        detail: 'Normalizes Hinglish spellings and human typos (e.g., "hamaesha" → "hamesha", "bujho" → "bujhao", "secnd" → "second") before AST parsing.',
        sourceFile: 'src/language/fuzzy.ts',
      },
      {
        id: 'nat_parser',
        label: 'Natural Parser & Check',
        sublabel: 'naturalParser.ts · analyzer',
        layer: 1,
        protocol: 'Tokenize → Clause Expand',
        detail: 'Expands freeform phrases into structured SimpleESP commands, detects required bundled drivers, and emits board-specific pin warnings.',
        sourceFile: 'src/language/naturalParser.ts',
      },
      {
        id: 'transpiler',
        label: 'Codegen Transpiler',
        sublabel: 'transpiler.ts',
        layer: 2,
        protocol: 'DSL → MicroPython / v2',
        detail: 'Emits clean MicroPython targeting /simpleesp_lib.py OR normalized lines for the single-file C++ SimpleESP Firmware v2 interpreter.',
        sourceFile: 'src/language/transpiler.ts',
        isCritical: true,
      },
      {
        id: 'flash_br',
        label: 'esptool-js / Raw REPL',
        sublabel: 'rawRepl.ts · md5.ts',
        layer: 2,
        protocol: 'Web Serial @ 115200+',
        detail: 'Auto-flashes MicroPython binaries (0x1000 ESP32, 0x0 S3/C3) with RFC 1321 MD5 verification, installs /simpleesp_lib.py, and uploads /main.py.',
        sourceFile: 'src/serial/firmwareFlasher.ts',
        isCritical: true,
      },
      {
        id: 'v2_fw',
        label: 'SimpleESP v2 Firmware',
        sublabel: 'NVS Flash Persistence',
        layer: 3,
        protocol: 'C++ Single-File .ino',
        detail: 'Runs 300-line programs natively with chunked Preferences NVS auto-run on boot, Hinglish synonym table, 0x03 Ctrl-C stop, and zero external libs.',
        sourceFile: 'public/firmware/SimpleESP_Firmware_v2.ino',
        isCritical: true,
      },
      {
        id: 'serial_mon',
        label: 'Serial Monitor & Status',
        sublabel: 'Live RX/TX REPL Stream',
        layer: 3,
        protocol: 'Streaming Console',
        detail: 'Displays real-time timestamps, acknowledgements, sensor prints, and flash progress inside the dockable bottom panel.',
        sourceFile: 'src/components/SerialMonitor.tsx',
      },
    ],
    edges: [
      { from: 'monaco_ed', to: 'fuzzy_eng', label: 'Raw Lines' },
      { from: 'board_cfg', to: 'nat_parser', label: 'Pin Map' },
      { from: 'fuzzy_eng', to: 'nat_parser', label: 'Canonical' },
      { from: 'nat_parser', to: 'transpiler', label: 'AST / Drivers' },
      { from: 'transpiler', to: 'flash_br', label: 'main.py / Cmds' },
      { from: 'flash_br', to: 'v2_fw', label: 'USB Flash' },
      { from: 'v2_fw', to: 'serial_mon', label: 'ACK / RX' },
      { from: 'flash_br', to: 'serial_mon', label: 'Logs' },
    ],
  },

  'CHRONOS-X Early Warning': {
    subtitle: 'Kalman → PCA → CUSUM → Bayes → Monte Carlo CVaR Safety Engine',
    layerTitles: ['Sensor Telemetry', 'Anomaly Detectors', 'Bayesian Fusion', 'CVaR Decision & Audit'],
    engineeringNote:
      'Synthetic reactor cooling proof-of-concept (seed 7, unsupervised training on 2,880 normal samples): watches flow-rate physics rather than waiting for a late 90 °C threshold. Achieved 28.58 min mean lead time vs 9.50 min fixed alarm with 0 false alarms in benign runs.',
    specBadges: [
      { label: 'Mean Lead Time', value: '28.58 vs 9.50 min' },
      { label: 'False Alarms', value: '0 vs 1 (Benign)' },
      { label: 'Brier Score', value: '0.07 (Seed 7 Sim)' },
    ],
    nodes: [
      {
        id: 'cx_src',
        label: 'Reactor & Flow Feeds',
        sublabel: 'TEMP-14 · FLOW-1 · OUT-3',
        layer: 0,
        protocol: 'Thermal Model dT/dt',
        detail: 'Coupled physics simulator (C dT/dt = Q - h·flow·(T-Tc)) emitting temperature, cooling flow fraction, coolant outlet temp, power kW, and vibration.',
        sourceFile: 'chronos_x_final.py',
      },
      {
        id: 'cx_msg',
        label: 'Maintenance & Signatures',
        sublabel: 'Trust & Replay Guard',
        layer: 0,
        protocol: 'Signed Event Envelope',
        detail: 'Evaluates source reliability, cryptographic signature validity, timeliness, consistency, and physical plausibility against spoofing & replay attacks.',
      },
      {
        id: 'cx_kalman',
        label: 'Kalman Filter (NIS)',
        sublabel: 'v = z - Hx̂ · vᵀS⁻¹v',
        layer: 1,
        protocol: 'State Residual Check',
        detail: 'Distinguishes one-tick sensor spikes (huge transient innovation) from persistent real thermal mismatches in the cooling loop.',
        sourceFile: 'chronos_x_final.py',
      },
      {
        id: 'cx_pca_cusum',
        label: 'PCA + CUSUM Drift',
        sublabel: 'T² · SPE · S⁺ Accumulator',
        layer: 1,
        protocol: 'Unsupervised (2,880 pts)',
        detail: 'Multivariate PCA limits (Hotelling T² and SPE) paired with CUSUM accumulation catch slow sensor bias drift and multi-sensor divergence.',
        isCritical: true,
      },
      {
        id: 'cx_bayes',
        label: 'Bayes + Trust Fusion',
        sublabel: 'P(H|E) over 4 Hypotheses',
        layer: 2,
        protocol: 'Posterior Inference',
        detail: 'Computes calibrated probabilities across normal, sensor_fault, cooling_failure, and spoofing — preventing a single lying sensor from triggering shutdown.',
        isCritical: true,
      },
      {
        id: 'cx_mc',
        label: 'Monte Carlo Rollouts',
        sublabel: '500 Futures · P(crit 45m)',
        layer: 2,
        protocol: 'Paired-Seed Simulation',
        detail: 'Simulates 500 stochastic futures per candidate action using identical seeds to measure critical temperature breach probability.',
      },
      {
        id: 'cx_cvar',
        label: 'CVaR Decision Rule',
        sublabel: 'E[L] + λ·CVaR₀.₉₅ + μ·C',
        layer: 3,
        protocol: 'λ=0.5 · μ=1.0 · Abstain',
        detail: 'Issues SHUTDOWN only when temp rises, ≥2 independent cooling sources are abnormal, and P(critical) ≥ 0.80. Optional LLM has zero decision weight.',
        isCritical: true,
      },
      {
        id: 'cx_audit',
        label: 'Hash-Chained Audit',
        sublabel: 'Safety Cert & Replay',
        layer: 3,
        protocol: 'PASS / FAIL / UNKNOWN',
        detail: 'Writes tamper-evident SHA-1 hash-chained ledger entries enabling deterministic replay, counterexample inspection, and Telegram reporting.',
      },
    ],
    edges: [
      { from: 'cx_src', to: 'cx_kalman', label: 'Raw z' },
      { from: 'cx_src', to: 'cx_pca_cusum' },
      { from: 'cx_msg', to: 'cx_bayes', label: 'Trust' },
      { from: 'cx_kalman', to: 'cx_bayes', label: 'NIS' },
      { from: 'cx_pca_cusum', to: 'cx_bayes', label: 'T² / S⁺' },
      { from: 'cx_bayes', to: 'cx_mc', label: 'P(H|E)' },
      { from: 'cx_mc', to: 'cx_cvar', label: '500 Runs' },
      { from: 'cx_bayes', to: 'cx_cvar' },
      { from: 'cx_cvar', to: 'cx_audit', label: 'Action + Cert' },
    ],
  },

  'TalentRank AI': {
    subtitle: 'Hybrid Lexical NLP (TF-IDF + Okapi BM25), Groq Semantics & Online ML',
    layerTitles: ['Document Intake', 'Parsers & Extraction', 'Hybrid NLP + ML', 'Ranking & Feedback'],
    engineeringNote:
      'Combines classical information retrieval (smooth IDF Cosine Similarity & Okapi BM25 k1=1.5/b=0.75) with skill taxonomy matching, Groq LLM qualitative scoring, and an in-browser L2-regularized Logistic Regression model trained on recruiter feedback.',
    specBadges: [
      { label: 'Lexical IR', value: 'TF-IDF + Okapi BM25' },
      { label: 'Online ML', value: 'In-Browser LogReg (L2)' },
      { label: 'Parsing', value: 'PDF Links + Mammoth DOCX' },
    ],
    nodes: [
      {
        id: 'tr_pdf',
        label: 'PDF & DOCX Uploads',
        sublabel: 'Batch Resume Intake',
        layer: 0,
        protocol: 'Binary File Stream',
        detail: 'Accepts batch PDF, DOCX, TXT, and MD resumes alongside a structured or raw Job Description.',
      },
      {
        id: 'tr_jd',
        label: 'Job Description Spec',
        sublabel: 'Req/Pref Skills & Exp',
        layer: 0,
        protocol: 'JD Criteria Graph',
        detail: 'Auto-extracts mandatory skills, preferred tools, min/max years of experience, and degree prerequisites.',
        sourceFile: 'src/components/jd/JobDescriptionTab.tsx',
      },
      {
        id: 'tr_parse',
        label: 'pdfParser & docxParser',
        sublabel: 'Text + Hyperlink Annots',
        layer: 1,
        protocol: 'pdfjs-dist · mammoth',
        detail: 'Reads PDF text layers AND extracts embedded link annotations (GitHub, LinkedIn, Kaggle, LeetCode) directly from PDF metadata.',
        sourceFile: 'src/lib/parsers/pdfParser.ts',
      },
      {
        id: 'tr_extract',
        label: 'Entity Extractor',
        sublabel: 'Skills, Edu, Exp & Links',
        layer: 1,
        protocol: 'resumeExtractor.ts',
        detail: 'Normalizes candidate profiles, maps synonyms against the skills taxonomy, and masks PII automatically in Blind Screening mode.',
        sourceFile: 'src/lib/parsers/resumeExtractor.ts',
      },
      {
        id: 'tr_ir',
        label: 'TF-IDF & Okapi BM25',
        sublabel: 'k1=1.5 · b=0.75 · L2 Norm',
        layer: 2,
        protocol: 'tfidf.ts · bm25.ts',
        detail: 'Computes smooth-IDF cosine similarity and Robertson-Spärck Jones BM25 overlap with length normalization across the entire applicant pool.',
        sourceFile: 'src/lib/nlp/bm25.ts',
        isCritical: true,
      },
      {
        id: 'tr_llm',
        label: 'Groq + Local Fallback',
        sublabel: 'Semantic & Red Flags',
        layer: 2,
        protocol: 'Exponential Backoff',
        detail: 'Runs structured JSON evaluation for strengths, weaknesses, and interview questions with graceful heuristic fallback when offline.',
        sourceFile: 'src/lib/groq/client.ts',
      },
      {
        id: 'tr_lr',
        label: 'Logistic Regression',
        sublabel: '250-Epoch Gradient Descent',
        layer: 2,
        protocol: 'L2 Reg · λ=0.01',
        detail: 'Learns custom feature weights in-browser from Shortlist/Reject recruiter decisions across the 6 component score dimensions.',
        sourceFile: 'src/lib/ml/logisticRegression.ts',
      },
      {
        id: 'tr_rank',
        label: 'Ranking & Radar Compare',
        sublabel: 'Leaderboard & ChatTab',
        layer: 3,
        protocol: 'hybridScorer.ts',
        detail: 'Presents weighted final scores, plain-English explanations, side-by-side radar overlays (up to 4 candidates), and CSV/Markdown reports.',
        sourceFile: 'src/lib/ml/hybridScorer.ts',
        isCritical: true,
      },
    ],
    edges: [
      { from: 'tr_pdf', to: 'tr_parse', label: 'Files' },
      { from: 'tr_parse', to: 'tr_extract', label: 'Text+URLs' },
      { from: 'tr_extract', to: 'tr_ir', label: 'Tokens' },
      { from: 'tr_jd', to: 'tr_ir', label: 'Query' },
      { from: 'tr_extract', to: 'tr_llm', label: 'Profile' },
      { from: 'tr_ir', to: 'tr_rank', label: 'Lexical' },
      { from: 'tr_llm', to: 'tr_rank', label: 'Semantic' },
      { from: 'tr_rank', to: 'tr_lr', label: 'Feedback' },
      { from: 'tr_lr', to: 'tr_rank', label: 'Weights' },
    ],
  },

  IndiHost: {
    subtitle: 'Micro-Xerox 3-Phase Compression, Content Vault & Slug Deployment',
    layerTitles: ['Source Upload', 'Micro-Xerox Codec', 'Storage & API', 'Live Hosting'],
    engineeringNote:
      'Sovereign static hosting platform (712 source files, 83 commits): compresses files reversibly through Phase A (strip), Phase B (Unicode PUA dictionary tokens), and Phase C (bit-packing + basE91 + optional DEFLATE), serving live slugs straight from Supabase.',
    specBadges: [
      { label: 'Codec', value: 'Micro-Xerox (b / b+d)' },
      { label: 'Encoding', value: 'Dict PUA + basE91 + Deflate' },
      { label: 'Scale', value: '712 Files · 83 Commits' },
    ],
    nodes: [
      {
        id: 'ih_up',
        label: 'Drag/Drop & ZIP Intake',
        sublabel: 'fflate · Folder Walk',
        layer: 0,
        protocol: 'UploadDropzone.tsx',
        detail: 'Walks nested folders or extracts ZIP archives while skipping node_modules, .git, and binary blobs over 512 KB.',
        sourceFile: 'src/components/UploadDropzone.tsx',
      },
      {
        id: 'ih_mx_a',
        label: 'Phase A: Strip & Clean',
        sublabel: 'Safe Token Scanner',
        layer: 1,
        protocol: 'microxerox.ts',
        detail: 'String-aware scanner removes redundant comments and whitespace without corrupting template literals or regex blocks.',
        sourceFile: 'src/lib/microxerox.ts',
      },
      {
        id: 'ih_mx_bc',
        label: 'Phase B/C: Dict + base91',
        sublabel: 'U+E000 Tokens · 13b/2c',
        layer: 1,
        protocol: 'Reversible Byte Pack',
        detail: 'Substitutes frequent code tokens via dictionary header, packs bits into 91-char printable alphabet, and keeps each phase only if byte-smaller.',
        sourceFile: 'src/lib/microxerox.ts',
        isCritical: true,
      },
      {
        id: 'ih_vault',
        label: 'Vault + Supabase DB',
        sublabel: '127.0.0.1:7654 / IDB',
        layer: 2,
        protocol: 'repo_files + Dedup',
        detail: 'Stores compressed blobs in local agent or IndexedDB fallback while Supabase stores repository metadata, commits, and SHA-256 API keys.',
        sourceFile: 'src/lib/vault.ts',
      },
      {
        id: 'ih_api',
        label: 'POST /v1/deploy',
        sublabel: 'Bearer ixk_ Auth',
        layer: 2,
        protocol: 'SHA-256 Key Lookup',
        detail: 'Validates Zod payload and hashed agent API keys (rejecting revoked tokens), records deployment logs, and activates slug routing.',
        sourceFile: 'src/routes/api/public/v1/deploy.ts',
      },
      {
        id: 'ih_live',
        label: 'Live Slug Server',
        sublabel: 'live.$slug.$.tsx',
        layer: 3,
        protocol: 'On-the-Fly Decode',
        detail: 'Decompresses Micro-Xerox payloads per request, injects <base href> so nested CSS/JS assets resolve cleanly, and serves standalone sites.',
        sourceFile: 'src/routes/api/public/live.$slug.$.tsx',
        isCritical: true,
      },
      {
        id: 'ih_edit',
        label: 'Monaco & Dedup Center',
        sublabel: '/r/$slug · Byte Proof',
        layer: 3,
        protocol: 'Browser Editor & ZIP',
        detail: 'Provides live editing with real-time byte-savings telemetry, public read-only sharing, cross-repo dedup proof, and one-click ZIP export.',
        sourceFile: 'src/routes/repo.$id.edit.$.tsx',
      },
    ],
    edges: [
      { from: 'ih_up', to: 'ih_mx_a', label: 'Raw Files' },
      { from: 'ih_mx_a', to: 'ih_mx_bc', label: 'Stripped' },
      { from: 'ih_mx_bc', to: 'ih_vault', label: 'b / b+d' },
      { from: 'ih_vault', to: 'ih_api', label: 'Commit' },
      { from: 'ih_api', to: 'ih_live', label: 'Slug' },
      { from: 'ih_vault', to: 'ih_live', label: 'Inflate' },
      { from: 'ih_vault', to: 'ih_edit', label: 'Edit / ZIP' },
    ],
  },

  'GroqEdit Pro': {
    subtitle: 'Offline Whisper WASM/WebGPU & Groq LPU Audio-to-Caption Editor',
    layerTitles: ['Media Intake', 'Audio Conditioning', 'Dual ASR Engine', 'Composite Export'],
    engineeringNote:
      'Resamples audio to 16 kHz mono 16-bit PCM WAV (~1.92 MB/min) using RBJ 2nd-order Biquad filters, runs either in-browser Whisper (WebGPU/WASM) or Groq Whisper Large v3, supports Hinglish/Kanglish Roman transliteration, and burns styled captions directly via Canvas + MediaRecorder.',
    specBadges: [
      { label: 'Audio', value: '16 kHz Mono PCM · Biquad' },
      { label: 'Offline ASR', value: 'Whisper Tiny/Base/Small' },
      { label: 'Cloud ASR', value: 'Groq Whisper Large v3' },
    ],
    nodes: [
      {
        id: 'ge_vid',
        label: 'Source Video / Sample',
        sublabel: '9:16 · 16:9 · 1:1 · 4:5',
        layer: 0,
        protocol: 'Media Stream Demux',
        detail: 'Accepts creator MP4/WebM uploads or synthesizes an in-browser narrated sample reel for instant testing.',
        sourceFile: 'src/utils/sampleVideo.ts',
      },
      {
        id: 'ge_dsp',
        label: 'audioExtractor.ts DSP',
        sublabel: '16 kHz WAV · RBJ Biquad',
        layer: 1,
        protocol: 'High/Lowpass + VAD',
        detail: 'Applies phase-clean 2nd-order Biquad voice filtering, detects voiced regions, slices windows, and computes silence gaps (0.25–1.2 s).',
        sourceFile: 'src/utils/audioExtractor.ts',
      },
      {
        id: 'ge_local',
        label: 'Offline Whisper ONNX',
        sublabel: 'WebGPU / WASM q8',
        layer: 2,
        protocol: '@huggingface/transformers',
        detail: 'Runs cached Whisper Tiny (~45 MB), Base (~85 MB), or Small (~250 MB) locally inside the browser with zero network calls.',
        sourceFile: 'src/services/localWhisper.ts',
      },
      {
        id: 'ge_groq',
        label: 'Groq Whisper + Edits',
        sublabel: 'LPU · Hinglish / Kanglish',
        layer: 2,
        protocol: 'Word-Level Timestamps',
        detail: 'Fast cloud transcription plus Indic-to-Roman transliteration, emphasis markers, emoji cues, and procedural Web Audio SFX markers.',
        sourceFile: 'src/services/groqApi.ts',
        isCritical: true,
      },
      {
        id: 'ge_canvas',
        label: 'VideoCanvas & Timeline',
        sublabel: '60 fps Frame Sync',
        layer: 3,
        protocol: 'TimelineTrack.tsx',
        detail: 'Interactive caption templates, draggable vertical placement, live highlight mode previews, and millisecond timeline scrubbing.',
        sourceFile: 'src/components/VideoCanvas.tsx',
      },
      {
        id: 'ge_exp',
        label: 'Burn-In Render & Subs',
        sublabel: '720p/1080p · SRT/VTT/JSON',
        layer: 3,
        protocol: 'Canvas + MediaRecorder',
        detail: 'Renders final captioned video locally with optional auto-skip-silence or exports clean SRT, VTT, and structured JSON caption tracks.',
        sourceFile: 'src/utils/videoRenderer.ts',
        isCritical: true,
      },
    ],
    edges: [
      { from: 'ge_vid', to: 'ge_dsp', label: 'Audio' },
      { from: 'ge_vid', to: 'ge_canvas', label: 'Video' },
      { from: 'ge_dsp', to: 'ge_local', label: 'PCM Float' },
      { from: 'ge_dsp', to: 'ge_groq', label: 'WAV 16k' },
      { from: 'ge_local', to: 'ge_canvas', label: 'Timed Words' },
      { from: 'ge_groq', to: 'ge_canvas', label: 'Roman+Sync' },
      { from: 'ge_canvas', to: 'ge_exp', label: 'Composite' },
    ],
  },

  SlideForge: {
    subtitle: 'Browser Presentation Engine, Presenter View & Native .PPTX OOXML Codec',
    layerTitles: ['Deck Source', 'OOXML Parser', 'Canvas & State', 'Native Export'],
    engineeringNote:
      'Runs fully client-side with zero sign-in: converts PowerPoint EMUs (9,525 EMU/px) into editable vector slide elements, supports fullscreen Presenter View with live laser/pen annotation, and exports real .pptx files via PptxGenJS.',
    specBadges: [
      { label: 'Import', value: 'JSZip + XML (9525 EMU/px)' },
      { label: 'Export', value: 'PptxGenJS + jsPDF' },
      { label: 'AI Helpers', value: 'api/index.ts (Optional)' },
    ],
    nodes: [
      {
        id: 'sf_in',
        label: 'Blank / .PPTX Upload',
        sublabel: 'Office 365 Layouts',
        layer: 0,
        protocol: 'ArrayBuffer / JSON',
        detail: 'Starts from a widescreen 16:9 or 4:3 blank deck, curated sample, or any local Microsoft PowerPoint .pptx archive.',
      },
      {
        id: 'sf_parse',
        label: 'pptxParser.ts',
        sublabel: 'Slide XML & Rels Reader',
        layer: 1,
        protocol: 'JSZip + DOMParser',
        detail: 'Parses slide dimensions, shapes, text runs, images, tables, backgrounds, and speaker notes from p:sldSz and notesSlide XML.',
        sourceFile: 'src/services/pptxParser.ts',
        isCritical: true,
      },
      {
        id: 'sf_ribbon',
        label: 'Office Ribbon & Themes',
        sublabel: '20+ Themes · 30+ Trans.',
        layer: 1,
        protocol: 'Ribbon.tsx',
        detail: 'Exposes familiar Home, Insert, Design, Transitions, Animations, Slide Show, Review, and View tabs with undo/redo stacks.',
        sourceFile: 'src/components/ribbon/Ribbon.tsx',
      },
      {
        id: 'sf_canvas',
        label: 'Interactive SlideCanvas',
        sublabel: 'Drag · 8-Handle · Rotate',
        layer: 2,
        protocol: 'CanvasElement.tsx',
        detail: 'Freeform manipulation with snap guides, arrow-key nudging, in-place text editing, z-order stacking, and slide sorter reordering.',
        sourceFile: 'src/components/canvas/CanvasElement.tsx',
      },
      {
        id: 'sf_present',
        label: 'Presenter View Stage',
        sublabel: 'Laser · Pen · Timer',
        layer: 2,
        protocol: 'PresenterModal.tsx',
        detail: 'Fullscreen playback showing live pointer/pen annotations, next-slide preview, elapsed timer, and speaker notes.',
        sourceFile: 'src/components/slideshow/PresenterModal.tsx',
      },
      {
        id: 'sf_out',
        label: '.PPTX & PDF Export',
        sublabel: 'PptxGenJS · html2canvas',
        layer: 3,
        protocol: 'Native OOXML Archive',
        detail: 'Serializes shapes, typography, tables, and presenter notes back into portable .pptx decks or multi-page PDF handouts.',
        sourceFile: 'src/services/pptxExporter.ts',
        isCritical: true,
      },
    ],
    edges: [
      { from: 'sf_in', to: 'sf_parse', label: 'Import' },
      { from: 'sf_parse', to: 'sf_canvas', label: 'Slide Tree' },
      { from: 'sf_ribbon', to: 'sf_canvas', label: 'Format' },
      { from: 'sf_canvas', to: 'sf_present', label: 'F5' },
      { from: 'sf_canvas', to: 'sf_out', label: 'Serialize' },
    ],
  },

  DocForge: {
    subtitle: 'True-Page Browser Word Processor & Multi-Format Export Engine',
    layerTitles: ['File Intake', 'DOM / OOXML Parse', 'Page Canvas & Rulers', 'Export Pipeline'],
    engineeringNote:
      'Models real 96-DPI paper pages (A4, Letter, Legal, A5) with synchronized horizontal/vertical rulers, editable headers/footers, OOXML .docx import/export via JSZip, and Alt+J inline writing assistance.',
    specBadges: [
      { label: 'Pagination', value: '96-DPI Paper Canvas' },
      { label: 'Formats', value: 'DOCX · PDF · MD · HTML' },
      { label: 'Shortcut', value: 'Alt+J Inline Writer' },
    ],
    nodes: [
      {
        id: 'df_in',
        label: 'Templates / .DOCX File',
        sublabel: 'Backstage File Modal',
        layer: 0,
        protocol: 'Local Persistence / IDB',
        detail: 'Opens existing .docx files via drag-and-drop or launches executive report, resume, and academic templates.',
      },
      {
        id: 'df_parse',
        label: 'docxService.ts',
        sublabel: 'XML & Media Relationships',
        layer: 1,
        protocol: 'JSZip + DOMParser',
        detail: 'Reconstructs headings, styled runs, lists, tables, embedded base64 media, and explicit page breaks from word/document.xml.',
        sourceFile: 'src/services/docxService.ts',
        isCritical: true,
      },
      {
        id: 'df_canvas',
        label: 'DocumentCanvas + Rulers',
        sublabel: 'A4 / Letter / Legal / A5',
        layer: 2,
        protocol: '96-DPI Layout Engine',
        detail: 'Renders crisp paper pages with margin guides, watermarks, borders, threaded comments, StylesPane, and live word-count tracking.',
        sourceFile: 'src/components/canvas/DocumentCanvas.tsx',
        isCritical: true,
      },
      {
        id: 'df_ai',
        label: 'Inline Writer (Alt+J)',
        sublabel: 'api/gemini.ts + Groq',
        layer: 2,
        protocol: 'Draft / Tone / Grammar',
        detail: 'Context-aware drafting, rewriting, summarization, and translation routes anchored right beside the active cursor.',
        sourceFile: 'src/components/canvas/InlineAiWriter.tsx',
      },
      {
        id: 'df_exp',
        label: 'DOCX / PDF / MD / HTML',
        sublabel: 'exportService.ts',
        layer: 3,
        protocol: 'Lossless Serialization',
        detail: 'Exports valid Office XML (.docx), print-stylesheet PDF, clean Markdown, standalone HTML, plain text, or JSON project snapshots.',
        sourceFile: 'src/services/exportService.ts',
      },
    ],
    edges: [
      { from: 'df_in', to: 'df_parse' },
      { from: 'df_parse', to: 'df_canvas', label: 'Pages HTML' },
      { from: 'df_canvas', to: 'df_ai', label: 'Context' },
      { from: 'df_ai', to: 'df_canvas', label: 'Insert' },
      { from: 'df_canvas', to: 'df_exp', label: 'Export' },
    ],
  },

  'Women Safety AI': {
    subtitle: 'Low-Friction Android SOS Dispatch & Live GPS Telegram Pipeline',
    layerTitles: ['Trigger Inputs', 'Android Client', 'Dispatch Services', 'Recipients'],
    engineeringNote:
      'Packaged as an Android APK built from a React frontend with minimal tap distance for emergency SOS triggering, live coordinate capture, and resilient Telegram alert dispatch.',
    specBadges: [
      { label: 'Platform', value: 'Android APK (React)' },
      { label: 'Transport', value: 'Telegram Bot API' },
      { label: 'Payload', value: 'Live GPS Coordinates' },
    ],
    nodes: [
      {
        id: 'ws_tap',
        label: 'One-Tap SOS Trigger',
        sublabel: 'Stress-Safe Action',
        layer: 0,
        protocol: 'High-Priority Event',
        detail: 'Dedicated emergency activation control reachable immediately on launch with zero nested navigation.',
        isCritical: true,
      },
      {
        id: 'ws_gps',
        label: 'Location Provider',
        sublabel: 'GPS + Network Fix',
        layer: 0,
        protocol: 'Geolocation API',
        detail: 'Captures latitude, longitude, and accuracy radius to append a clickable map reference to outgoing messages.',
      },
      {
        id: 'ws_ctrl',
        label: 'Safety State Loop',
        sublabel: 'Compose & Retry Logic',
        layer: 1,
        protocol: 'React Component State',
        detail: 'Formats emergency dispatch payloads with timestamps and retries cleanly on unstable cellular networks.',
      },
      {
        id: 'ws_tg',
        label: 'Telegram Bot Dispatch',
        sublabel: 'Lightweight HTTPS POST',
        layer: 2,
        protocol: 'Bot API sendMessage',
        detail: 'Transmits alert text and pinned coordinates over low-bandwidth HTTP payloads directly to emergency chat IDs.',
        isCritical: true,
      },
      {
        id: 'ws_out',
        label: 'Trusted Contacts',
        sublabel: 'Alert + Live Confirm',
        layer: 3,
        protocol: 'Instant Notification',
        detail: 'Delivers actionable coordinates to pre-configured contacts while confirming dispatch state on the sender device.',
        isCritical: true,
      },
    ],
    edges: [
      { from: 'ws_tap', to: 'ws_ctrl', label: 'SOS' },
      { from: 'ws_gps', to: 'ws_ctrl', label: 'Lat / Lng' },
      { from: 'ws_ctrl', to: 'ws_tg', label: 'HTTPS' },
      { from: 'ws_tg', to: 'ws_out', label: 'Alert' },
    ],
  },

  CareSaathi: {
    subtitle: 'Mobile-First Elderly Companion, Routine Scheduler & SOS Hub',
    layerTitles: ['Patient Entry', 'Home Shell', 'Care Modules', 'Daily & Safety Out'],
    engineeringNote:
      'Accessible mobile-first companion opening directly into the Home dashboard with language choice, calming audio playback, meditation scheduling, supportive chat, and rapid SOS.',
    specBadges: [
      { label: 'Audience', value: 'Elderly Patient Care' },
      { label: 'Layout', value: 'Mobile-First Web App' },
      { label: 'Emergency', value: 'Direct SOS Path' },
    ],
    nodes: [
      { id: 'cs_home', label: 'Home & Language Tab', sublabel: 'Direct Entry UI', layer: 0, protocol: 'Touch-First', detail: 'Opens straight into clear large controls tailored to senior accessibility.' },
      { id: 'cs_sos', label: 'Emergency SOS', sublabel: 'Always Accessible', layer: 0, protocol: 'Priority Route', detail: 'Isolated emergency action ensuring help requests are never buried.', isCritical: true },
      { id: 'cs_state', label: 'Companion Session', sublabel: 'Unified Care State', layer: 1, protocol: 'React + TypeScript', detail: 'Synchronizes playback queues, reminders, chat history, and language preference.' },
      { id: 'cs_music', label: 'Calming Music Hub', sublabel: 'Streaming Controls', layer: 2, protocol: 'Audio Session', detail: 'Plays soothing music playlists with simple, readable controls.' },
      { id: 'cs_med', label: 'Meditation & Chat', sublabel: 'Routine Reminders', layer: 2, protocol: 'Scheduler + Thread', detail: 'Pairs timed mindfulness prompts with gentle daily conversation.' },
      { id: 'cs_out', label: 'Calm Routine & Alert', sublabel: 'Caregiver Escalation', layer: 3, protocol: 'Daily + SOS Out', detail: 'Unifies companionship and safety escalation inside a single mobile app.', isCritical: true },
    ],
    edges: [
      { from: 'cs_home', to: 'cs_state' },
      { from: 'cs_state', to: 'cs_music' },
      { from: 'cs_state', to: 'cs_med' },
      { from: 'cs_music', to: 'cs_out' },
      { from: 'cs_med', to: 'cs_out' },
      { from: 'cs_sos', to: 'cs_out', label: 'Direct' },
    ],
  },

  'Roopantar Image Styling': {
    subtitle: 'Identity-Locked Diffusion Styling Graph (InstantID / Replicate)',
    layerTitles: ['Portrait Input', 'Identity Lock', 'Style Inference', 'Output'],
    engineeringNote:
      'Decouples facial geometry embeddings from aesthetic style prompts using Replicate InstantID across 5 curated looks (Professional, Cinematic, Traditional, Anime, Funny) with bilingual EN/HI UI.',
    specBadges: [
      { label: 'Model', value: 'Replicate InstantID' },
      { label: 'Languages', value: 'Bilingual EN / HI' },
      { label: 'Backend', value: 'React + Supabase' },
    ],
    nodes: [
      { id: 'rp_img', label: 'Source Portrait', sublabel: 'Reference Face', layer: 0, protocol: 'Image Upload', detail: 'User portrait defining baseline facial structure and proportions.' },
      { id: 'rp_sty', label: 'Style Preset (EN/HI)', sublabel: '5 Art Directions', layer: 0, protocol: 'Prompt Template', detail: 'Professional, Cinematic, Traditional, Anime, and Funny presets.' },
      { id: 'rp_id', label: 'InstantID Lock', sublabel: 'Face Embeddings', layer: 1, protocol: 'Landmark Conditioning', detail: 'Extracts invariant facial keypoints so style transfer preserves likeness.', isCritical: true },
      { id: 'rp_rep', label: 'Replicate Pipeline', sublabel: 'Conditioned Diffusion', layer: 2, protocol: 'HTTPS Job API', detail: 'Blends identity conditioning with chosen style prompt to synthesize the final render.', isCritical: true },
      { id: 'rp_out', label: 'Styled Portrait', sublabel: 'Supabase History', layer: 3, protocol: 'Download / Gallery', detail: 'Delivers high-resolution styled portrait keeping the face consistent.' },
    ],
    edges: [
      { from: 'rp_img', to: 'rp_id', label: 'Face' },
      { from: 'rp_id', to: 'rp_rep', label: 'Embeds' },
      { from: 'rp_sty', to: 'rp_rep', label: 'Prompt' },
      { from: 'rp_rep', to: 'rp_out', label: 'Render' },
    ],
  },

  'Harish Tunes': {
    subtitle: 'Mobile-First Music Streaming, Ringtone Trimmer & Travel Queue',
    layerTitles: ['Discovery', 'Audio Engine', 'Creator Tools', 'Listening'],
    engineeringNote:
      'Brings full-song streaming, sing-along lyrics, custom ringtone/reel trimming, personal library management, and sleep-timer travel queues into a single mobile-first workspace.',
    specBadges: [
      { label: 'Playback', value: 'Full Streaming + Queue' },
      { label: 'Editing', value: 'Ringtone & Reel Trim' },
      { label: 'Utility', value: 'Sleep Alarm Timer' },
    ],
    nodes: [
      { id: 'ht_s', label: 'Song Search', sublabel: 'Instant Lookup', layer: 0, protocol: 'Query Flow', detail: 'Searches tracks cleanly from a thumb-friendly mobile header.' },
      { id: 'ht_p', label: 'Audio Playback Core', sublabel: 'Sync & Lyrics', layer: 1, protocol: 'Media Queue', detail: 'Manages streaming playback, seeking, and sing-along presentation.', isCritical: true },
      { id: 'ht_t', label: 'Ringtone & Reel Trim', sublabel: 'Clip Windowing', layer: 2, protocol: 'Start/End Cut', detail: 'Extracts highlight snippets directly for custom ringtones and reels.' },
      { id: 'ht_l', label: 'Library & Sleep Timer', sublabel: 'Travel Queues', layer: 2, protocol: 'Local Store + Timer', detail: 'Stores favorite lists with scheduled fade-out / sleep stop.' },
      { id: 'ht_o', label: 'Unified Music Hub', sublabel: 'Play · Trim · Save', layer: 3, protocol: 'Mobile Web View', detail: 'Replaces separate streaming and audio-cutter apps with one fluid studio.' },
    ],
    edges: [
      { from: 'ht_s', to: 'ht_p' },
      { from: 'ht_p', to: 'ht_t', label: 'Clip' },
      { from: 'ht_p', to: 'ht_l', label: 'Save' },
      { from: 'ht_t', to: 'ht_o' },
      { from: 'ht_l', to: 'ht_o' },
    ],
  },
};

export function getArchitectureForProject(project: Project): ProjectArchitecture {
  const curated = PROJECT_ARCHITECTURES[project.title];
  if (curated) return curated;

  // Smart accurate generator for archive projects based on real repo data
  const titleLower = project.title.toLowerCase();

  if (titleLower.includes('pearl') || titleLower.includes('narrow-cast') || titleLower.includes('rice')) {
    return {
      subtitle: 'Lossless NodeMCU → WiFi UDP → ESP32 Predictive Rice Codec',
      layerTitles: ['TX (NodeMCU)', 'Rice Encoding', 'WiFi UDP Link', 'RX (ESP32)'],
      engineeringNote:
        'Generates 96-sample harmonic signals, computes second-order linear prediction residuals (2·x[i-1] − x[i-2]), zigzag + Golomb-Rice encodes (k=3) into a 10-byte framed UDP packet (0xAA 0x55), and verifies bit-exact XOR checksum reconstruction.',
      specBadges: [
        { label: 'Codec', value: 'Predictor + Rice (k=3)' },
        { label: 'Channel', value: 'WiFi UDP Port 4210' },
        { label: 'Integrity', value: 'XOR Checksum (MATCH)' },
      ],
      nodes: [
        { id: 'pr_gen', label: 'Signal & Quantizer', sublabel: '96 Samples · 8-bit', layer: 0, protocol: '5 Harmonics + Noise', detail: 'Quantizes [-2.5, 2.5] floats to 0–255 ground-truth bytes.' },
        { id: 'pr_pred', label: '2nd-Order Predictor', sublabel: 'r = x[i] − (2x[i-1]−x[i-2])', layer: 1, protocol: 'Zigzag Signed Map', detail: 'Shrinks correlated samples into tiny residuals clustered near zero.' },
        { id: 'pr_rice', label: 'Rice Encoder (k=3)', sublabel: 'Unary q + k Rem Bits', layer: 1, protocol: 'rice_encoder.h', detail: 'Bit-packs residuals behind a 10-byte header with seed samples and checksum.', isCritical: true },
        { id: 'pr_udp', label: 'WiFi UDP Broadcast', sublabel: '255.255.255.255:4210', layer: 2, protocol: '0xAA 0x55 Frame', detail: 'Air link between NodeMCU ESP8266 and ESP32 with zero interconnecting wire.' },
        { id: 'pr_rx', label: 'ESP32 Rice Decoder', sublabel: 'Rebuild + XOR Check', layer: 3, protocol: 'STATUS,MATCH', detail: 'Reconstructs every byte bit-for-bit and streams INPUT/CHANNEL/OUTPUT to Python matplotlib.', isCritical: true },
      ],
      edges: [
        { from: 'pr_gen', to: 'pr_pred' },
        { from: 'pr_pred', to: 'pr_rice' },
        { from: 'pr_rice', to: 'pr_udp', label: '~45% smaller' },
        { from: 'pr_udp', to: 'pr_rx', label: 'UDP' },
      ],
    };
  }

  if (titleLower.includes('sd card') || titleLower.includes('recovery') || titleLower.includes('evidence')) {
    return {
      subtitle: 'CRC32 Write-Time Checksums, XOR Parity & Forensic Recovery',
      layerTitles: ['Source Evidence', 'Block Protection', 'Fault Check / AI', 'Recovered Audit'],
      engineeringNote:
        'Splits files into 16-byte blocks with IEEE 802.3 CRC32 write-time checksums and 4:1 XOR parity groups on ESP32, paired with SHA-256 chain-of-custody verification and admissibility tagging in Evidence Guardian.',
      specBadges: [
        { label: 'Checksum', value: 'CRC32 (0xEDB88320)' },
        { label: 'Parity', value: '4:1 XOR Group Recovery' },
        { label: 'Custody', value: 'SHA-256 Hash Chain' },
      ],
      nodes: [
        { id: 'dr_in', label: 'File Upload (≤4 KB)', sublabel: '16-Byte Block Split', layer: 0, protocol: 'USB Serial 115200', detail: 'Zero-pads trailing block and streams raw bytes into ESP32 memory.' },
        { id: 'dr_crc', label: 'CRC32 Stamp', sublabel: 'Write-Time Baseline', layer: 1, protocol: 'IEEE 802.3 Poly', detail: 'Stores immutable software CRC32 checksums per block upon upload.', isCritical: true },
        { id: 'dr_xor', label: 'XOR Parity Block', sublabel: 'Group of 4 Data Blocks', layer: 1, protocol: 'Parity Matrix', detail: 'Computes bitwise XOR parity across each group for deterministic recovery.' },
        { id: 'dr_chk', label: 'CHECK / RECOVER', sublabel: 'Bad-Block Isolation', layer: 2, protocol: 'esp32_recovery_1.ino', detail: 'Detects corrupted blocks via CRC mismatch and rebuilds exact bytes mathematically.', isCritical: true },
        { id: 'dr_out', label: 'Recovered File & Log', sublabel: 'Admissibility Report', layer: 3, protocol: 'SHA-256 Custody', detail: 'Exports reconstructed evidence noting exact verifiable vs AI-inferred regions.' },
      ],
      edges: [
        { from: 'dr_in', to: 'dr_crc' },
        { from: 'dr_in', to: 'dr_xor' },
        { from: 'dr_crc', to: 'dr_chk', label: 'Mismatch' },
        { from: 'dr_xor', to: 'dr_chk', label: 'XOR' },
        { from: 'dr_chk', to: 'dr_out', label: 'Verified' },
      ],
    };
  }

  // Additional custom architectures for standout archive apps
  const EXTRA_ARCHS: Record<string, ProjectArchitecture> = {
    'Shahi Shamiyana Booking': {
      subtitle: 'Event Tent Showcase, Date Booking & Owner Orders Console',
      layerTitles: ['Customer View', 'Booking Form', 'Database & Auth', 'Owner Console'],
      engineeringNote: 'Lets customers browse event tent setups, request dates, and sync directly into an owner orders dashboard backed by relational SQL schema views.',
      specBadges: [
        { label: 'Frontend', value: 'React + TypeScript' },
        { label: 'Modules', value: 'Customer + Admin Views' },
        { label: 'Live Links', value: '2 Deployments' },
      ],
      nodes: [
        { id: 'ss_h', label: 'Hero & Design Catalog', sublabel: 'Hero.tsx · Navbar.tsx', layer: 0, protocol: 'Gallery Browse', detail: 'Showcases event shamiyana setups and marquee packages cleanly on mobile.', sourceFile: 'src/components/customer/Hero.tsx' },
        { id: 'ss_b', label: 'Booking & Date Flow', sublabel: 'Slot Selection', layer: 1, protocol: 'Validated Request', detail: 'Captures event dates, venue details, and selected tent design.' },
        { id: 'ss_d', label: 'SQL Schema & Store', sublabel: 'SqlModal.tsx', layer: 2, protocol: 'Structured Orders', detail: 'Persists booking inquiries and exposes clean schema inspection.', sourceFile: 'src/components/common/SqlModal.tsx', isCritical: true },
        { id: 'ss_a', label: 'Admin Login Gate', sublabel: 'AdminLogin.tsx', layer: 2, protocol: 'Owner Session', detail: 'Separates public browsing from owner booking management.', sourceFile: 'src/components/admin/AdminLogin.tsx' },
        { id: 'ss_o', label: 'Orders Dashboard', sublabel: 'OrdersView.tsx', layer: 3, protocol: 'Live Dispatch', detail: 'Lets the business owner review, approve, and manage upcoming bookings.', sourceFile: 'src/components/admin/OrdersView.tsx', isCritical: true },
      ],
      edges: [
        { from: 'ss_h', to: 'ss_b', label: 'Select' },
        { from: 'ss_b', to: 'ss_d', label: 'Create' },
        { from: 'ss_d', to: 'ss_o', label: 'Sync' },
        { from: 'ss_a', to: 'ss_o', label: 'Auth' },
      ],
    },
    'Xerox Print Shop': {
      subtitle: 'Online Print Queue with Native PDF Canvas & DOCX Previews',
      layerTitles: ['File Upload', 'In-Browser Viewers', 'Order Routing', 'Print Desk'],
      engineeringNote: 'Allows students to upload documents remotely, preview exact PDF/DOCX pages right inside the browser, and queue jobs to the shop dashboard without USB drives.',
      specBadges: [
        { label: 'Viewers', value: 'PDF Canvas + DOCX' },
        { label: 'Flow', value: 'Upload → Shop Queue' },
        { label: 'Standee', value: 'PrintStandee.tsx' },
      ],
      nodes: [
        { id: 'xp_u', label: 'Customer Upload', sublabel: 'CustomerPage.tsx', layer: 0, protocol: 'PDF / DOCX', detail: 'Select files, page counts, color mode, and binding preferences.', sourceFile: 'src/components/CustomerPage.tsx' },
        { id: 'xp_p', label: 'PdfCanvasViewer', sublabel: 'Page Render Engine', layer: 1, protocol: 'Canvas Preview', detail: 'Renders PDF pages directly inside the browser before printing.', sourceFile: 'src/components/PdfCanvasViewer.tsx', isCritical: true },
        { id: 'xp_w', label: 'WordDocViewer', sublabel: 'DOCX Layout Check', layer: 1, protocol: 'In-Browser Read', detail: 'Previews Word documents so formatting issues are caught early.', sourceFile: 'src/components/WordDocViewer.tsx' },
        { id: 'xp_q', label: 'Shop Dashboard', sublabel: 'ShopDashboard.tsx', layer: 2, protocol: 'Live Queue', detail: 'Organizes incoming customer jobs by priority and print settings.', sourceFile: 'src/components/ShopDashboard.tsx', isCritical: true },
        { id: 'xp_out', label: 'Print & Standee QR', sublabel: 'PrintStandee.tsx', layer: 3, protocol: 'Counter Ready', detail: 'Generates counter QR standees and confirms print pickup.', sourceFile: 'src/components/PrintStandee.tsx' },
      ],
      edges: [
        { from: 'xp_u', to: 'xp_p', label: 'PDF' },
        { from: 'xp_u', to: 'xp_w', label: 'DOCX' },
        { from: 'xp_p', to: 'xp_q', label: 'Preview OK' },
        { from: 'xp_w', to: 'xp_q' },
        { from: 'xp_q', to: 'xp_out', label: 'Print' },
      ],
    },
    'Paid Folder Store': {
      subtitle: 'Automated Payment Screenshot OCR Verification & Folder Unlock',
      layerTitles: ['Payment Proof', 'OCR Verifier API', 'Admin Review', 'Unlocked Access'],
      engineeringNote: 'Automates selling digital folders by reading uploaded payment screenshots with OCR, running server-side verification checks, and surfacing flagged orders in an admin review queue.',
      specBadges: [
        { label: 'Backend', value: 'server.ts + api/*' },
        { label: 'Check', value: 'OCR + Verifier' },
        { label: 'Review', value: 'Manual Escalation' },
      ],
      nodes: [
        { id: 'pf_in', label: 'Screenshot Upload', sublabel: 'UPI / Proof Image', layer: 0, protocol: 'Multipart POST', detail: 'Customer uploads payment confirmation image tied to a target folder.' },
        { id: 'pf_cfg', label: 'Pricing & Rules', sublabel: 'api/config.ts', layer: 0, protocol: 'Folder Catalog', detail: 'Serves expected amounts, payee identifiers, and folder links.', sourceFile: 'api/config.ts' },
        { id: 'pf_ver', label: 'OCR Verifier Engine', sublabel: 'api/verify.ts', layer: 1, protocol: '_lib/verifier.ts', detail: 'Extracts transaction ID and amount fields to validate proof automatically.', sourceFile: 'api/verify.ts', isCritical: true },
        { id: 'pf_st', label: 'Storage & Audit Log', sublabel: '_lib/storage.ts', layer: 2, protocol: 'Review State', detail: 'Records pending, approved, and flagged verification attempts.', sourceFile: 'api/_lib/storage.ts' },
        { id: 'pf_adm', label: 'Admin Portal', sublabel: 'api/admin.ts', layer: 2, protocol: 'Override Gate', detail: 'Lets owners review edge-case screenshots and toggle status.', sourceFile: 'api/admin.ts' },
        { id: 'pf_out', label: 'Folder Access Grant', sublabel: 'api/review-status.ts', layer: 3, protocol: 'Unlock Link', detail: 'Releases the digital folder link immediately once verified.', sourceFile: 'api/review-status.ts', isCritical: true },
      ],
      edges: [
        { from: 'pf_in', to: 'pf_ver', label: 'Image' },
        { from: 'pf_cfg', to: 'pf_ver', label: 'Expected' },
        { from: 'pf_ver', to: 'pf_st', label: 'OCR Result' },
        { from: 'pf_st', to: 'pf_adm', label: 'Flagged' },
        { from: 'pf_st', to: 'pf_out', label: 'Matched' },
        { from: 'pf_adm', to: 'pf_out', label: 'Approve' },
      ],
    },
    'Prescription to Bill': {
      subtitle: 'Handwritten Prescription Capture → OCR Medicine Mapping → Bill',
      layerTitles: ['Capture', 'AI Extraction', 'Item Matching', 'Pharmacy Bill'],
      engineeringNote: 'Transforms photographed medical prescriptions into itemized medicine lists and ready-to-print pharmacy bills across three deployed variations.',
      specBadges: [
        { label: 'Input', value: 'Prescription Photo' },
        { label: 'Pipeline', value: 'Vision OCR → Line Items' },
        { label: 'Deployments', value: '3 Live Versions' },
      ],
      nodes: [
        { id: 'pb_img', label: 'Prescription Photo', sublabel: 'Camera / Upload', layer: 0, protocol: 'Image Frame', detail: 'Captures paper prescriptions directly from phone camera or gallery.' },
        { id: 'pb_ocr', label: 'AI Reading Layer', sublabel: 'Handwriting Parse', layer: 1, protocol: 'Vision Extraction', detail: 'Extracts medicine names, dosage frequencies, and quantities.', isCritical: true },
        { id: 'pb_map', label: 'Medicine List Check', sublabel: 'Editable Table', layer: 2, protocol: 'Human-in-the-Loop', detail: 'Lets pharmacists verify uncertain reads and adjust unit quantities.' },
        { id: 'pb_tax', label: 'Rate & Total Engine', sublabel: 'Subtotals & Tax', layer: 2, protocol: 'Arithmetic Engine', detail: 'Computes per-line prices, discounts, and final payable amount.' },
        { id: 'pb_out', label: 'Printable Bill', sublabel: 'Receipt Export', layer: 3, protocol: 'Thermal / PDF', detail: 'Produces a clean pharmacy invoice ready for customer checkout.', isCritical: true },
      ],
      edges: [
        { from: 'pb_img', to: 'pb_ocr', label: 'Photo' },
        { from: 'pb_ocr', to: 'pb_map', label: 'Medicines' },
        { from: 'pb_map', to: 'pb_tax', label: 'Confirmed' },
        { from: 'pb_tax', to: 'pb_out', label: 'Invoice' },
      ],
    },
    'ISRO Infrared Colorization': {
      subtitle: 'Satellite Thermal/IR Frame Processing & False-Color Visualization',
      layerTitles: ['IR Imagery', 'Preprocessing', 'Colorization Engine', 'Analysis View'],
      engineeringNote: 'Built for hackathon space-imaging exploration (Bharatiya Antariksh Hackathon context): maps monochrome infrared satellite bands into interpretable RGB visualizations.',
      specBadges: [
        { label: 'Domain', value: 'Satellite IR Imaging' },
        { label: 'Type', value: 'Hackathon Prototype' },
        { label: 'Stack', value: 'TypeScript + Canvas' },
      ],
      nodes: [
        { id: 'ir_in', label: 'Infrared Input Band', sublabel: 'Grayscale Thermal', layer: 0, protocol: 'Pixel Matrix', detail: 'Ingests raw infrared satellite frames with normalized intensity ranges.' },
        { id: 'ir_pre', label: 'Contrast & Normalize', sublabel: 'Histogram Stretch', layer: 1, protocol: 'Image Filtering', detail: 'Enhances faint surface edges and reduces sensor noise before mapping.' },
        { id: 'ir_map', label: 'Colorization Model', sublabel: 'Spectral Transfer', layer: 2, protocol: 'RGB Synthesis', detail: 'Maps thermal gradients into human-readable terrain and cloud hues.', isCritical: true },
        { id: 'ir_cmp', label: 'Side-by-Side Split', sublabel: 'IR vs Colorized', layer: 3, protocol: 'Interactive View', detail: 'Compares original infrared intensity alongside the colorized output.', isCritical: true },
      ],
      edges: [
        { from: 'ir_in', to: 'ir_pre', label: 'Raw Band' },
        { from: 'ir_pre', to: 'ir_map', label: 'Enhanced' },
        { from: 'ir_map', to: 'ir_cmp', label: 'RGB Out' },
      ],
    },
    'SENTINEL Security Camera': {
      subtitle: 'Real-Time MediaPipe Vision Detection & Telegram Intrusion Alerts',
      layerTitles: ['Camera Stream', 'MediaPipe Vision', 'Alert Rules', 'Telegram Dispatch'],
      engineeringNote: 'Turns a webcam feed into a smart perimeter monitor using in-browser MediaPipe inference with automated Telegram alerts when motion/person rules trigger.',
      specBadges: [
        { label: 'Vision', value: 'MediaPipe Real-Time' },
        { label: 'Alerting', value: 'Telegram Bot API' },
        { label: 'Mode', value: 'Browser Edge Monitor' },
      ],
      nodes: [
        { id: 'sn_cam', label: 'Live Webcam Feed', sublabel: 'WebRTC Stream', layer: 0, protocol: 'Video Frames', detail: 'Reads local camera frames continuously without streaming idle video.' },
        { id: 'sn_mp', label: 'MediaPipe Detector', sublabel: 'Pose / Person ML', layer: 1, protocol: 'In-Browser Inference', detail: 'Detects human presence and bounding regions directly at the edge.', isCritical: true },
        { id: 'sn_rule', label: 'Cooldown & Zone Logic', sublabel: 'Debounce Trigger', layer: 2, protocol: 'Anti-Spam Guard', detail: 'Prevents alert storms using zone checks and cooldown intervals.' },
        { id: 'sn_tg', label: 'Telegram Alert Out', sublabel: 'Snapshot + Timestamp', layer: 3, protocol: 'HTTPS Bot POST', detail: 'Pushes instant notification to the owner chat when intrusion occurs.', isCritical: true },
      ],
      edges: [
        { from: 'sn_cam', to: 'sn_mp', label: 'Frames' },
        { from: 'sn_mp', to: 'sn_rule', label: 'Detections' },
        { from: 'sn_rule', to: 'sn_tg', label: 'INTRUSION' },
      ],
    },
    'CipherFrame': {
      subtitle: 'AES Payload Encryption Embedded via Image Steganography',
      layerTitles: ['Secret Message', 'Encryption Layer', 'Pixel Embedder', 'Carrier Image'],
      engineeringNote: 'Two-stage confidentiality pipeline: first encrypts plaintext with cryptographic keys, then hides ciphertext inside carrier photo pixels so the message looks like a normal image.',
      specBadges: [
        { label: 'Security', value: 'Encrypt + Stego' },
        { label: 'Carrier', value: 'Lossless Photo Pixels' },
        { label: 'Stack', value: 'Client-Side Crypto' },
      ],
      nodes: [
        { id: 'cf_msg', label: 'Plaintext Message', sublabel: 'Secret + Passphrase', layer: 0, protocol: 'UTF-8 Input', detail: 'Collects sensitive text and user-supplied encryption key.' },
        { id: 'cf_img', label: 'Carrier Photo', sublabel: 'Canvas RGBA Buffer', layer: 0, protocol: 'Image File', detail: 'Loads host photograph pixels into an editable canvas buffer.' },
        { id: 'cf_enc', label: 'Cipher Engine', sublabel: 'Authenticated Encrypt', layer: 1, protocol: 'Web Crypto', detail: 'Transforms message bytes into unreadable ciphertext before hiding.', isCritical: true },
        { id: 'cf_lsb', label: 'Pixel Bit Embedder', sublabel: 'LSB Channel Pack', layer: 2, protocol: 'Steganography', detail: 'Packs header length and ciphertext bits across RGB least-significant bits.', isCritical: true },
        { id: 'cf_out', label: 'Shareable PNG', sublabel: 'Decode Verified', layer: 3, protocol: 'Lossless Export', detail: 'Exports indistinguishable PNG carrier; recipients decrypt with the key.' },
      ],
      edges: [
        { from: 'cf_msg', to: 'cf_enc', label: 'Text' },
        { from: 'cf_enc', to: 'cf_lsb', label: 'Cipher' },
        { from: 'cf_img', to: 'cf_lsb', label: 'RGBA' },
        { from: 'cf_lsb', to: 'cf_out', label: 'PNG' },
      ],
    },
    'PEEK Mechanism Designer': {
      subtitle: 'Parametric CAD Dimensions, 3D Interference Check & STL Export',
      layerTitles: ['Dimensions', 'Parametric 3D', 'Interference Check', 'STL Export'],
      engineeringNote: 'Generates parametric mechanical part geometries in-browser, checks moving clearances for interference, and exports print-ready STL meshes across 4 live deployments.',
      specBadges: [
        { label: 'Output', value: '3D-Printable STL' },
        { label: 'Validation', value: 'Interference Check' },
        { label: 'Live Links', value: '4 Deployments' },
      ],
      nodes: [
        { id: 'pk_d', label: 'Parametric Inputs', sublabel: 'Bore · Pitch · Gap', layer: 0, protocol: 'Constraints UI', detail: 'Adjusts mechanical part tolerances and dimensions interactively.' },
        { id: 'pk_m', label: '3D Geometry Builder', sublabel: 'Part Assemblies', layer: 1, protocol: 'Mesh Synthesis', detail: 'Constructs linked mechanical solids straight from numeric parameters.', isCritical: true },
        { id: 'pk_i', label: 'Interference Check', sublabel: 'Clearance Sweep', layer: 2, protocol: 'Collision Guard', detail: 'Flags overlapping geometry or binding linkages before fabrication.', isCritical: true },
        { id: 'pk_s', label: 'STL Mesh Export', sublabel: 'Slicer Ready', layer: 3, protocol: 'Binary STL', detail: 'Exports watertight STL files for immediate 3D printing.' },
      ],
      edges: [
        { from: 'pk_d', to: 'pk_m', label: 'Params' },
        { from: 'pk_m', to: 'pk_i', label: 'Meshes' },
        { from: 'pk_i', to: 'pk_s', label: 'Clear' },
      ],
    },
    'Air Drive': {
      subtitle: 'Webcam Hand-Tracking Gesture Controller for Browser Racing Game',
      layerTitles: ['Webcam Feed', 'Hand Landmarks', 'Steering Mapper', 'Game Physics'],
      engineeringNote: 'Replaces keyboard keys with real-time hand landmark tracking: tilt angle and finger gestures steer, accelerate, and brake inside the browser racing engine.',
      specBadges: [
        { label: 'Control', value: 'Webcam Gestures' },
        { label: 'Mode', value: 'Real-Time Play' },
        { label: 'Live Links', value: '2 Deployments' },
      ],
      nodes: [
        { id: 'ad_cam', label: 'Webcam Video', sublabel: 'Low-Latency Frame', layer: 0, protocol: 'MediaDevices', detail: 'Captures live player hands without requiring external hardware.' },
        { id: 'ad_lm', label: 'Hand Tracker', sublabel: '21 Keypoint Pose', layer: 1, protocol: 'Landmark Inference', detail: 'Extracts palm orientation, tilt angle, and open/closed gestures.', isCritical: true },
        { id: 'ad_map', label: 'Control Signal Map', sublabel: 'Steer · Gas · Brake', layer: 2, protocol: 'Smoothing Filter', detail: 'Translates noisy hand positions into responsive virtual steering inputs.' },
        { id: 'ad_gm', label: 'Arcade Car Physics', sublabel: 'Canvas Loop', layer: 3, protocol: '60 fps Render', detail: 'Drives vehicle velocity, road obstacles, and score HUD in real time.', isCritical: true },
      ],
      edges: [
        { from: 'ad_cam', to: 'ad_lm', label: 'Frames' },
        { from: 'ad_lm', to: 'ad_map', label: 'Pose' },
        { from: 'ad_map', to: 'ad_gm', label: 'Inputs' },
      ],
    },
    'PathFinder DSA Lab': {
      subtitle: 'Interactive Grid Maze & Shortest-Path Algorithm Visualizer',
      layerTitles: ['Grid & Walls', 'Algorithm Picker', 'Frontier Stepper', 'Shortest Path'],
      engineeringNote: 'Visualizes graph traversal algorithms step-by-step on custom drawn obstacle grids so students actually see visited frontiers and final reconstructed paths.',
      specBadges: [
        { label: 'Algorithms', value: 'Dijkstra · BFS · DFS' },
        { label: 'Format', value: 'Single-File HTML' },
        { label: 'Mode', value: 'Animated Stepper' },
      ],
      nodes: [
        { id: 'pf_g', label: 'Interactive Grid', sublabel: 'Draw Walls & Pins', layer: 0, protocol: '2D Matrix State', detail: 'Click-and-drag obstacles, start, and goal cells directly on the board.' },
        { id: 'pf_a', label: 'Algorithm Engine', sublabel: 'Queue / Min-Heap', layer: 1, protocol: 'Graph Search', detail: 'Executes selected shortest-path search and captures traversal order.', isCritical: true },
        { id: 'pf_s', label: 'Wavefront Animator', sublabel: 'Visited Cells', layer: 2, protocol: 'Timed Playback', detail: 'Animates explored nodes outward to make heuristic behavior visible.' },
        { id: 'pf_p', label: 'Optimal Path Trace', sublabel: 'Backtrack Chain', layer: 3, protocol: 'Parent Pointers', detail: 'Highlights the shortest recovered route with step metrics.', isCritical: true },
      ],
      edges: [
        { from: 'pf_g', to: 'pf_a', label: 'Graph' },
        { from: 'pf_a', to: 'pf_s', label: 'Order' },
        { from: 'pf_s', to: 'pf_p', label: 'Target Hit' },
      ],
    },
    'GitHub Vault': {
      subtitle: 'OAuth-Authenticated Repository Browser & Secure Vault Server',
      layerTitles: ['OAuth Login', 'Express Backend', 'GitHub REST API', 'Vault UI'],
      engineeringNote: 'Connects securely via server-side OAuth helpers to list, inspect, and organize user repositories inside a unified vault workspace.',
      specBadges: [
        { label: 'Server', value: 'Express + api/index.ts' },
        { label: 'Auth', value: 'oauthHelpers.ts' },
        { label: 'UI', value: 'Sidebar + RepoList' },
      ],
      nodes: [
        { id: 'gv_oa', label: 'OAuth Handshake', sublabel: 'oauthHelpers.ts', layer: 0, protocol: 'GitHub OAuth', detail: 'Exchanges authorization codes securely on the backend.', sourceFile: 'server/oauthHelpers.ts' },
        { id: 'gv_sr', label: 'Vault API Server', sublabel: 'server/app.ts', layer: 1, protocol: 'Express Routes', detail: 'Proxies GitHub REST calls while keeping tokens off the browser.', sourceFile: 'server/app.ts', isCritical: true },
        { id: 'gv_gh', label: 'GitHub API Layer', sublabel: 'Repos · Trees · Meta', layer: 2, protocol: 'REST JSON', detail: 'Fetches repositories, metadata, and file hierarchies on demand.' },
        { id: 'gv_ui', label: 'Vault Explorer UI', sublabel: 'Sidebar · RepoList', layer: 3, protocol: 'React SPA', detail: 'Searchable multi-repo console for browsing code archives quickly.', sourceFile: 'src/components/RepoList.tsx', isCritical: true },
      ],
      edges: [
        { from: 'gv_oa', to: 'gv_sr', label: 'Session' },
        { from: 'gv_sr', to: 'gv_gh', label: 'Bearer' },
        { from: 'gv_gh', to: 'gv_ui', label: 'Repos' },
      ],
    },
    'CodeToExe': {
      subtitle: 'Queued Script-to-Executable Conversion Service with Auto-Cleanup',
      layerTitles: ['Code Submit', 'Job Queue DB', 'Status Tracker', 'TTL Cleanup'],
      engineeringNote: 'Models asynchronous build jobs with Supabase tracking, live status badges, and an automated cleanup hook that expires temporary artifacts.',
      specBadges: [
        { label: 'Pattern', value: 'Async Job Queue' },
        { label: 'Cleanup', value: 'cleanup-expired.ts' },
        { label: 'Backend', value: 'Supabase + Server' },
      ],
      nodes: [
        { id: 'ce_in', label: 'Source Submission', sublabel: 'Target Config', layer: 0, protocol: 'Upload Form', detail: 'Collects script source and packaging target options.' },
        { id: 'ce_db', label: 'Job Queue Store', sublabel: 'Supabase Table', layer: 1, protocol: 'Pending → Done', detail: 'Tracks job lifecycle, artifact references, and expiration timestamps.', isCritical: true },
        { id: 'ce_ui', label: 'JobList & Badges', sublabel: 'StatusBadge.tsx', layer: 2, protocol: 'Live Polling', detail: 'Displays real-time queue progress and downloadable outputs.', sourceFile: 'src/components/JobList.tsx' },
        { id: 'ce_cl', label: 'Expiry Hook', sublabel: 'cleanup-expired.ts', layer: 3, protocol: 'Retention TTL', detail: 'Automatically purges expired build bundles to keep storage lean.', sourceFile: 'src/routes/api/public/hooks/cleanup-expired.ts', isCritical: true },
      ],
      edges: [
        { from: 'ce_in', to: 'ce_db', label: 'Enqueue' },
        { from: 'ce_db', to: 'ce_ui', label: 'State' },
        { from: 'ce_db', to: 'ce_cl', label: 'TTL' },
      ],
    },
  };

  if (EXTRA_ARCHS[project.title]) {
    return EXTRA_ARCHS[project.title];
  }

  // Rich 6-node, 4-layer branching neural graph built dynamically from each project's real data
  const langPrimary = project.languages?.[0] || 'TypeScript';
  const langSecondary = project.languages?.[1] || project.category;
  const kf = project.key_files || [];
  const flowSteps = project.flow && project.flow.length >= 2 ? project.flow : null;
  const hl = project.highlights || [];
  const hasLive = project.live_links.length > 0;
  const hasRepo = Boolean(project.code_url);

  const layer0A = flowSteps?.[0] || `${project.category} Input`;
  const layer0B = hl[0] ? `${hl[0]} Spec` : `${langPrimary} Config`;
  const layer1A = flowSteps?.[1] || hl[0] || 'Parser & State';
  const layer1B = kf[0] ? kf[0].split('/').pop() || 'Core Module' : (hl[1] || 'Validation Logic');
  const layer2A = flowSteps?.[2] || `${project.category} Engine`;
  const layer3A = flowSteps?.[3] || (hasLive ? 'Live Web App' : 'Shipped Build');
  const layer3B = hasRepo ? 'GitHub Source' : (hasLive ? `${project.live_links.length} Live URL${project.live_links.length > 1 ? 's' : ''}` : 'Archive Output');

  const nodes: ArchNode[] = [
    {
      id: 'n_in_a',
      label: layer0A,
      sublabel: 'Primary Signal / Input',
      layer: 0,
      protocol: langPrimary,
      detail: project.problem,
      sourceFile: kf[0],
    },
    {
      id: 'n_in_b',
      label: layer0B,
      sublabel: project.topics?.[0] || project.category,
      layer: 0,
      protocol: langSecondary,
      detail: `Parameters, rules, and constraints guiding ${project.title}.`,
      sourceFile: kf[1],
    },
    {
      id: 'n_mid_a',
      label: layer1A,
      sublabel: 'Stage 02 · Processing',
      layer: 1,
      protocol: langPrimary,
      detail: hl[0] ? `Core capability: ${hl[0]}. ${project.solution}` : project.solution,
      sourceFile: kf[2],
      isCritical: true,
    },
    {
      id: 'n_mid_b',
      label: layer1B,
      sublabel: 'Module / Validation',
      layer: 1,
      protocol: kf[0] ? 'Indexed Module' : 'Logic Layer',
      detail: hl[1] ? `Supporting capability: ${hl[1]}.` : `Handles state coordination and reliable formatting across views.`,
      sourceFile: kf[3],
    },
    {
      id: 'n_core',
      label: layer2A,
      sublabel: project.file_count ? `${project.file_count} files indexed` : 'Core Architecture',
      layer: 2,
      protocol: project.category,
      detail: project.solution,
      sourceFile: kf[4] || kf[0],
      isCritical: true,
    },
    {
      id: 'n_out_a',
      label: layer3A,
      sublabel: hasLive ? 'Live Deployment' : 'Verified Artifact',
      layer: 3,
      protocol: hasLive ? 'HTTPS Live' : 'Local / Repo',
      detail: hasLive
        ? `Deployed live at ${project.live_links[0].url}.`
        : `${project.title} delivers the completed engineering workflow ready to run.`,
      isCritical: true,
    },
    {
      id: 'n_out_b',
      label: layer3B,
      sublabel: hasRepo ? 'Public Codebase' : 'Project Bundle',
      layer: 3,
      protocol: hasRepo ? 'GitHub' : project.category,
      detail: hasRepo
        ? `Source code available directly on GitHub (${project.repo || project.title}).`
        : `Consolidated from ${project.merged_repos.length || 1} repository record(s).`,
    },
  ];

  const edges: ArchEdge[] = [
    { from: 'n_in_a', to: 'n_mid_a', label: 'Data' },
    { from: 'n_in_a', to: 'n_mid_b' },
    { from: 'n_in_b', to: 'n_mid_b', label: 'Config' },
    { from: 'n_mid_a', to: 'n_core', label: 'Signal' },
    { from: 'n_mid_b', to: 'n_core' },
    { from: 'n_core', to: 'n_out_a', label: hasLive ? 'Deploy' : 'Output' },
    { from: 'n_core', to: 'n_out_b' },
  ];

  return {
    subtitle: `${project.category} · Multi-Layer System Topology`,
    layerTitles: ['Intake & Spec', 'Processing', 'Core Engine', 'Delivery'],
    engineeringNote: project.solution,
    specBadges: [
      { label: 'Category', value: project.category },
      { label: 'Language', value: langPrimary },
      {
        label: 'Scope',
        value: hasLive
          ? `${project.live_links.length} Live Link${project.live_links.length > 1 ? 's' : ''}`
          : project.file_count
            ? `${project.file_count} files`
            : 'Curated',
      },
    ],
    nodes,
    edges,
  };
}
