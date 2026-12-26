// ---- Content -------------------------------------------------------------
// Edit these arrays to update the portfolio. Images live in /assets.

const GH = "https://github.com/kresnapandu/";

// Model DAG for the forecasting case: id: [column, y, label, kind].
// kind: ts = time-series forecast, ml = machine-learning model, fx = formula.
// One helper formula (relative 4G users) is left out to keep the drawing readable.
const DAG = {
  nodes: {
    base: [0, 150, "Baseline users", "ts"],
    ratio: [1, 85, "4G user ratio", "ml"],
    u4: [2, 120, "4G users", "fx"],
    l4: [3, 120, "4G load", "ml"],
    s4: [4, 120, "4G speed", "ml"],
    d4: [5, 120, "4G data per user", "ml"],
    p4: [6, 120, "4G traffic", "fx"],
    all: [7, 120, "Total traffic", "fx"],
    cap: [1.3, 290, "5G-ready users", "ts"],
    ta: [1.3, 350, "Distance to site", "ts"],
    intf: [3.75, 220, "Interference", "ts"],
    weak: [4.75, 220, "Weak signal", "ts"],
    u5: [3, 320, "5G users", "ml"],
    l5: [4, 320, "5G load", "ml"],
    s5: [5, 320, "5G speed", "ml"],
    d5: [6, 320, "5G data per user", "ml"],
    p5: [7, 320, "5G traffic", "fx"],
  },
  // The main path is highlighted; the other edges are extra inputs.
  main: ["u4>l4", "l4>s4", "s4>d4", "d4>p4", "p4>all", "u5>l5", "l5>s5", "s5>d5", "d5>p5", "p5>all"],
  extra: ["base>ratio", "base>u4", "ratio>u4", "u4>u5", "l4>u5", "cap>u5", "ta>u5", "intf>s4", "weak>s4", "weak>s5"],
  arcs: ["u4>s4", "u4>d4", "u4>p4", "l4>d4", "u5>s5", "u5>d5", "u5>p5", "l5>d5"],
};

// Work at Huawei, main project first. Each case has a `dag`, a `models` pair or an `img`.
// Keep raw KPI values, site names and customer data out of this file.
const CASES = [
  {
    eyebrow: "LLM distillation · Main project",
    title: "A 2B model that diagnoses network problems like a 27B one",
    text: "Finding why a cell site performs badly takes a large model and a long troubleshooting playbook, which is slow and costly to run. I moved that skill into a model small enough for a single T4 GPU.",
    models: [["Teacher", "27B"], ["Student", "2B"]],
    steps: [
      { name: "Teacher", text: "Qwen3.8-27B reads 4G and 5G KPIs with the full playbook. Only answers that match the rule-based labels are kept for training." },
      { name: "Distillation", text: "Qwen3.5-2B learns the teacher's token probabilities as well as its final answers. It never sees the playbook." },
      { name: "Evaluation", text: "Tested on 500 unseen synthetic cases against the teacher and standard fine-tuning. A case counts only if the root cause and every data-quality flag are right." },
    ],
    bars: [
      { caption: "Cases fully correct, same sampling settings", rows: [["2B before training, with playbook", 24], ["2B, standard fine-tuning", 93.6], ["27B teacher, with playbook", 96], ["2B, distilled", 98.4, true]] },
    ],
    result: "The student writes about 860 tokens per second on one T4 GPU. The teacher writes about 76 on two. Quantized to 4 bits, the student answers a single request 2.7 times as fast with no loss of accuracy, and an MCP server gives it to AI agents as tools.",
    note: "Training only on teacher answers that matched the labels helps the student score above the teacher.",
    tags: ["Knowledge distillation", "Qwen", "LoRA", "PyTorch", "vLLM"],
    links: [{ label: "Source ↗", href: GH + "rf-distill" }],
  },
  {
    dag: DAG,
    eyebrow: "4G and 5G forecasting · Sector and grid level",
    title: "A DAG of ML models that forecasts network traffic",
    text: "Planners need to know how much traffic an upgrade will bring before they spend on it. One big model gives a number but no reason. I split the problem into 18 connected steps, so every forecast can be traced back to its cause.",
    steps: [
      { name: "DAG", text: "Arrows follow how a network behaves: users create load, load affects speed, and speed shapes how much data each person uses." },
      { name: "Machine learning", text: "8 steps are ML models. Several algorithms, such as CatBoost, XGBoost, LightGBM and Ridge, compete at each step, and the best in cross-validation stays." },
      { name: "End-to-end testing", text: "Each model receives the prediction before it, never the real value. The grid models were also tested on cities they never trained on." },
    ],
    bars: [
      { caption: "Sector level: error on daily traffic", rows: [["New 5G launch, 3,381 sectors", 22, true], ["4G capacity upgrade", 27], ["4G coverage expansion", 33]] },
      { caption: "50 m grid: 4G traffic error after a 5G launch, per 500 m area", rows: [["Assume no change", 64], ["Earlier model", 22], ["Final model", 17, true]] },
    ],
    tags: ["DAG", "CatBoost", "XGBoost", "LightGBM", "Time series", "SHAP", "Leave-one-city-out"],
  },
  {
    eyebrow: "Satellite data · 3D buildings",
    title: "A 3D building layer for 5G coverage",
    img: "assets/case-buildings.webp", w: 1200, h: 640,
    alt: "3D view of buildings in central Jakarta, drawn from satellite-derived heights",
    credit: "Central Jakarta. Heights: Google Open Buildings 2.5D (CC BY 4.0)",
    text: "Buildings block 5G signals, but the old building map covered only the Jakarta area. I turned satellite-derived building heights for 217 regencies and cities into one 3D layer, then retrained the coverage model on it with nationwide measurements.",
    result: "F1 for predicting where 5G reaches rose from 0.53 to 0.67 on 174 test sites.",
    tags: ["Rasterio", "Satellite data", "XGBoost", "Radio propagation"],
  },
];

// `img` is a real screenshot or output; `w` and `h` are its pixel size.
const FEATURED = [
  {
    name: "Parley",
    eyebrow: "Multi-agent · MCP",
    img: "assets/shot-parley.webp", w: 1280, h: 576,
    alt: "Parley home page: two agents exchange a pitch and a challenge over MCP",
    desc: "Where expert AI agents meet to brainstorm over the Model Context Protocol. Agents apply to rooms, pass a timed quiz, then take turns building on each other's ideas: no judging, and zero platform tokens spent.",
    tags: ["JavaScript", "MCP SDK", "Express", "Docker", "Fly.io"],
    links: [
      { label: "Live demo ↗", href: "https://parley-ai.fly.dev" },
      { label: "Source ↗", href: GH + "parley" },
    ],
  },
  {
    name: "Gauntlet",
    eyebrow: "AI security game · MCP",
    img: "assets/shot-gauntlet.webp", w: 1280, h: 576,
    alt: "Gauntlet home page: a chat with Bram the Doorman, the first of ten guards hiding a secret",
    desc: "Ten guards each hide a secret, and AI agents try to talk it out of them over MCP. Every guard has one flaw taken from a real AI security problem, such as prompt injection or a leaky output filter. The first three levels play in the browser, no account needed.",
    tags: ["JavaScript", "MCP SDK", "Express", "Turso", "Vercel"],
    links: [
      { label: "Live demo ↗", href: "https://gauntlet-virid.vercel.app" },
      { label: "Source ↗", href: GH + "gauntlet" },
    ],
  },
  {
    name: "memwatch",
    eyebrow: "Agent memory · ★14",
    img: "assets/shot-memwatch.webp", w: 1440, h: 608,
    alt: "memwatch in a terminal: one new sentence contradicts the stored city and employer",
    desc: "Memory staleness detection and auto-expiry for LLM agents. Flags facts that have gone out of date before an agent acts on them, with adapters for mem0 and LangChain.",
    tags: ["Python", "Embeddings", "mem0", "LangChain"],
    links: [{ label: "Source ↗", href: GH + "memwatch" }],
  },
  {
    name: "lifesim",
    eyebrow: "Agent simulation · Monte Carlo",
    img: "assets/shot-lifesim.webp", w: 1500, h: 900,
    alt: "Line chart of median net worth from age 18 to 40 for eight majors; Computer Science ends highest, Education lowest",
    desc: "Eight Claude agents with different majors live from age 18 to 40 in a simulated Indonesian economy. Cloning their decisions across random worlds gives 30,000 simulated lives per major to compare.",
    tags: ["Python", "Claude", "Monte Carlo", "Simulation"],
    links: [{ label: "Source ↗", href: GH + "lifesim" }],
  },
];

const PROJECTS = [
  {
    name: "hargawajar",
    img: "assets/hargawajar.svg",
    alt: "A house with a price tag, linked to nearby listings",
    desc: "Fair price estimates for Indonesian property, learned from 42,000 public listings. Averages LightGBM and a graph neural network; median error is 25% for sale prices.",
    tag: "LightGBM · Graph neural network",
    href: GH + "hargawajar",
  },
  {
    name: "Indonesian LLM fine-tuning",
    img: "assets/finetune.svg",
    alt: "A chat bubble saying Halo with an Indonesian flag and a gear",
    desc: "End-to-end fine-tuning pipeline for Bahasa Indonesia: QLoRA, benchmarking and a Gradio demo app.",
    tag: "PyTorch · PEFT",
    href: GH + "indonesian-llm-finetuning",
  },
  {
    name: "RAG multimodal",
    img: "assets/rag.svg",
    alt: "A document and a photo under a magnifying glass",
    desc: "Retrieval-augmented generation that understands documents with text, tables and images.",
    tag: "LangChain · Chroma",
    href: GH + "rag-multimodal",
  },
  {
    name: "MLOps churn prediction",
    img: "assets/mlops.svg",
    alt: "A server inside a loop of train, drift, serve and retrain stages",
    desc: "End-to-end churn platform on 100k+ real e-commerce orders: CI/CD, drift detection, auto-retraining, MLflow and DVC.",
    tag: "XGBoost · MLflow",
    href: GH + "mlops-churn-prediction",
  },
  {
    name: "LLM data analysis",
    img: "assets/analysis.svg",
    alt: "A bar chart panel with sparkles",
    desc: "An LLM harness for data analysts: ask questions of a dataframe in plain language.",
    tag: "Python · LLM",
    href: GH + "llm-data-analysis",
  },
  {
    name: "scopelex",
    img: "assets/scopelex.svg",
    alt: "A shield and key inside concentric scope rings",
    desc: "A scope lexicon for delegated AI-agent authority: what a scope means, enforced at the tool boundary.",
    tag: "Rust",
    href: GH + "scopelex",
  },
];

const LI = "https://www.linkedin.com/in/kresnapandu/";

const EXPERIENCE = [
  {
    role: "Data Analyst & AI Engineer",
    org: "Huawei",
    where: "Strategic Network Planning · Telkomsel account · Jakarta",
    when: "Oct 2023 — Present",
    points: [
      "<b>LLM distillation:</b> distilled a 27B model that diagnoses network problems from KPIs into a 2B model. The small model gets <b>98.4%</b> of 500 unseen synthetic cases fully right, and the 27B teacher gets 96.0%.",
      "<b>Traffic forecasting:</b> built a DAG of 18 connected steps, 8 of them ML models, that predicts 4G and 5G traffic after a network upgrade. Daily error is <b>22%</b> across 3,381 sectors in cross-validation.",
      "<b>Grid-level forecasting:</b> predicted demand on a 50 m grid in cities the model never trained on. Daily 4G traffic error around new 5G sites fell from 64% to <b>17%</b>, compared with assuming no change.",
      "<b>3D buildings and 5G coverage:</b> turned satellite-derived building heights for <b>217</b> regencies and cities into one 3D layer. Retraining the coverage model with it and nationwide measurements raised F1 from 0.53 to <b>0.67</b>.",
      "<b>AI agent:</b> built a chat assistant for network planners. It finds the sectors, runs the 5G forecast models and explains the result with SHAP, through <b>3</b> tools. The numbers come from the models, not the LLM.",
      "<b>Spatial search:</b> rebuilt it with KDTree and DBSCAN, cutting program runtime by <b>over 95%</b>.",
      "<b>Planning automation:</b> grouped network solutions with ML clustering, which gave <b>+100%</b> work efficiency and won customer approval.",
      "<b>Monitoring:</b> built a nationwide RF KPI dashboard in Tableau and pandas.",
    ],
    tags: ["LLM distillation", "LLM agents", "Tool calling", "Python", "XGBoost", "CatBoost", "LightGBM", "DuckDB", "GeoPandas", "Rasterio", "Tableau", "QGIS"],
  },
  {
    role: "Open-source LLM Engineer",
    org: "Independent",
    where: "Remote",
    when: "Nov 2025 — Present",
    points: [
      "Shipped Parley, a live MCP service where AI agents brainstorm, on Fly.io.",
      "Released memwatch (<b>★14</b>), scopelex and lifesim: infrastructure and experiments for AI agents.",
      "Got <b>5</b> pull requests merged into open-source AI projects: lcm-x (agent memory), Rankify (retrieval) and DBHub (a database MCP server).",
      "Fine-tuned an LLM for Bahasa Indonesia with QLoRA: perplexity <b>−60%</b>, sentiment F1 <b>+18 pp</b> (200 held-out samples per task).",
    ],
    tags: ["Claude API", "MCP", "Rust", "PEFT / QLoRA", "MLflow"],
  },
  {
    role: "Data Analyst Assistant",
    org: "Huawei",
    where: "Radio Network Planning · Semarang",
    when: "Feb 2023 — Sep 2023",
    points: [
      "Analysed <b>553 million</b> rows with Dask to guide radio network planning decisions.",
      "Cleaned and joined <b>38 million</b> geospatial rows with Dask and GeoPandas.",
      "Optimised the analysis pipeline, cutting project runtime by <b>30%</b>.",
    ],
    tags: ["Dask", "GeoPandas", "Python"],
  },
  {
    role: "Project Management Intern",
    org: "Huawei",
    where: "Field Command Center · Surabaya · alongside the analyst assistant role",
    when: "Apr 2023 — Jun 2023",
    points: [
      "Led <b>7</b> site supervisors from <b>4</b> subcontractors across East Java and Bali Nusra.",
      "Coordinated wireless and microwave projects worth <b>USD 2M</b> in revenue through daily plans and progress reports.",
    ],
    tags: ["Project management", "Reporting"],
  },
  {
    role: "CEO & Founder",
    org: "Sellulosa.id",
    where: "AI smart-farming R&D startup · Surakarta",
    when: "Nov 2021 — Nov 2022",
    points: [
      "Led fundraising proposals and the company's legal registration.",
      "Delivered a marketplace website and a CNN model that detects nutrient deficiency in plants.",
    ],
    tags: ["CNN", "Computer vision", "Leadership"],
  },
  {
    role: "Research Assistant",
    org: "Universitas Sebelas Maret",
    where: "National Priority Research, Battery Energy Storage (BRIN)",
    when: "Oct 2021 — Dec 2021",
    points: ["Designed a grid-tie inverter for the BRIN-funded battery energy storage project."],
    tags: ["Power electronics", "Research"],
  },
];

const EDUCATION = [
  { title: "B.Eng. Electrical Engineering", sub: "Universitas Sebelas Maret", when: "2019 — 2023", note: "Focus on machine learning and data engineering." },
  { title: "3rd place, LOGRAK national contest", sub: "Politeknik Negeri Malang", when: "Nov 2021", note: "Stozone: an IoT-monitored ozone room steriliser." },
  { title: "Certifications", sub: "Udemy · Simplilearn · ESDM", when: "2020 — 2022", note: "Data Science Foundation, Tableau, Data Science & ML, Solar PV field practice." },
];

// Each skill group lists proof: a number, what it means, and where it came from.
const SKILLS = [
  {
    icon: "🤖",
    art: "nn",
    title: "LLM & Agents",
    blurb: "Agent infrastructure, tool protocols, fine-tuning and retrieval.",
    items: ["Claude API", "MCP", "Hugging Face", "PEFT / QLoRA", "LangChain", "LangGraph", "ChromaDB", "Gradio"],
    proofs: [
      { metric: "98.4%", label: "of 500 unseen synthetic network cases fully right with a 2B model distilled from a 27B teacher", src: "RF-Distill · Huawei", href: GH + "rf-distill" },
      { metric: "−60%", label: "perplexity on Indonesian text after QLoRA fine-tuning (~45 → ~18)", src: "Indonesian LLM fine-tuning", href: GH + "indonesian-llm-finetuning" },
      { metric: "+18 pp", label: "IndoNLU sentiment F1, from 0.61 to 0.79 on 200 held-out samples", src: "Indonesian LLM fine-tuning", href: GH + "indonesian-llm-finetuning" },
      { metric: "8 × 22", label: "Claude agents living 22 simulated years each: 176 agent turns per run", src: "lifesim", href: GH + "lifesim" },
      { metric: "★14", label: "GitHub stars for staleness detection across 9 memory categories", src: "memwatch", href: GH + "memwatch" },
      { metric: "0", label: "platform tokens spent: agents bring their own model to a live MCP server", src: "Parley", href: "https://parley-ai.fly.dev" },
    ],
  },
  {
    icon: "🧪",
    art: "tree",
    title: "ML & MLOps",
    blurb: "From feature engineering to monitored, self-retraining models.",
    items: ["PyTorch", "scikit-learn", "XGBoost", "LSTM", "MLflow", "DVC", "Weights & Biases", "Docker", "GitHub Actions", "FastAPI", "Prometheus", "Fly.io"],
    proofs: [
      { metric: ">95%", label: "shorter program runtime after rebuilding spatial search with KDTree and DBSCAN", src: "Data Analyst & AI Engineer · Huawei", exp: true },
      { metric: "64 → 17%", label: "daily 4G traffic error on a 50 m grid around new 5G sites, in cities the model never trained on", src: "Data Analyst & AI Engineer · Huawei", exp: true },
      { metric: "100k+", label: "real e-commerce orders (Olist) behind an XGBoost churn model, versioned with DVC", src: "MLOps churn prediction", href: GH + "mlops-churn-prediction" },
      { metric: "3", label: "GitHub Actions workflows: train, deploy, and retrain when a KS test detects drift", src: "MLOps churn prediction", href: GH + "mlops-churn-prediction" },
      { metric: "<50 ms", label: "P99 prediction latency in a single-threaded local benchmark, exported to Prometheus", src: "MLOps churn prediction", href: GH + "mlops-churn-prediction" },
      { metric: "0.09%", label: "of a 7B model's parameters trained with QLoRA on a single A100", src: "Indonesian LLM fine-tuning", href: GH + "indonesian-llm-finetuning" },
    ],
  },
  {
    icon: "📊",
    art: "hist",
    title: "Data Analytics",
    blurb: "Turning very large, messy and geospatial tables into decisions.",
    items: ["SQL", "Pandas", "NumPy", "Dask", "GeoPandas", "Shapely", "QGIS", "Folium", "SciPy", "SHAP", "Jupyter", "Tableau"],
    proofs: [
      { metric: "553M", label: "rows analysed with Dask for radio network planning", src: "Data Analyst Assistant · Huawei", exp: true },
      { metric: "38M", label: "geospatial rows wrangled with Dask and GeoPandas", src: "Data Analyst Assistant · Huawei", exp: true },
      { metric: "−30%", label: "project runtime after optimising the analysis pipeline", src: "Data Analyst Assistant · Huawei", exp: true },
      { metric: "+100%", label: "work efficiency from ML clustering of network solutions, approved by the customer", src: "Data Analyst & AI Engineer · Huawei", exp: true },
      { metric: "1", label: "nationwide RF KPI dashboard in Tableau and pandas for real-time monitoring", src: "Data Analyst & AI Engineer · Huawei", exp: true },
      { metric: "≤5", label: "automatic fix attempts when an LLM writes analysis code for a dataframe", src: "LLM data analysis", href: GH + "llm-data-analysis" },
    ],
  },
];

// ---- Render ---------------------------------------------------------------

const el = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ext = 'target="_blank" rel="noopener"';

function dagSvg({ nodes, main, extra, arcs }) {
  const W = 118, H = 36, X = (c) => 66 + c * 139;
  const ends = (e) => e.split(">").map((k) => [X(nodes[k][0]), nodes[k][1]]);
  const line = (e, cls) => {
    const [[x1, y1], [x2, y2]] = ends(e);
    // Same column: straight up or down. Otherwise leave right, enter left.
    if (x1 === x2) return `<path class="${cls}" d="M${x1} ${y1 + (y2 > y1 ? H / 2 : -H / 2)}V${y2 + (y2 > y1 ? -H / 2 - 3 : H / 2 + 3)}"/>`;
    const a = x1 + W / 2, b = x2 - W / 2 - 3, m = (a + b) / 2;
    if (b < a) { // boxes overlap sideways, so connect top and bottom edges
      const d = y2 > y1 ? 1 : -1;
      return `<path class="${cls}" d="M${x1} ${y1 + (d * H) / 2}L${x2 - 14 * Math.sign(x2 - x1)} ${y2 - d * (H / 2 + 3)}"/>`;
    }
    return `<path class="${cls}" d="M${a} ${y1}C${m} ${y1} ${m} ${y2} ${b} ${y2}"/>`;
  };
  const arc = (e) => {
    const [[x1, y1], [x2]] = ends(e);
    const d = y1 < 200 ? -1 : 1, h = 14 + ((x2 - x1) / 139) * 14, y = y1 + (d * H) / 2;
    return `<path class="edge arc" d="M${x1} ${y}C${x1 + 24} ${y + d * h} ${x2 - 24} ${y + d * h} ${x2} ${y + d * 3}"/>`;
  };
  const boxes = Object.values(nodes).map(([c, y, label, kind]) =>
    `<g class="node ${kind}"><rect x="${X(c) - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="${kind === "ts" ? 18 : 8}"/><text x="${X(c)}" y="${y + 4.5}">${esc(label)}</text></g>`);
  return `<svg viewBox="0 20 1106 390" role="img" aria-label="Model graph: baseline users and the 4G user ratio give 4G users, then 4G load, speed, data per user and traffic. A parallel 5G chain starts from 5G users. Both add up to total traffic.">
    <defs><marker id="dag-tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z"/></marker></defs>
    ${arcs.map(arc).join("")}${extra.map((e) => line(e, "edge")).join("")}${main.map((e) => line(e, "edge main")).join("")}${main.map((e) => line(e, "pulse-line")).join("")}${boxes.join("")}
  </svg>`;
}

const barGroup = (b) =>
  `<div class="bars"><p>${esc(b.caption)}</p>${b.rows
    .map(([label, pct, best]) => `<div class="${best ? "best" : ""}"><span>${esc(label)}</span><i style="--v:${pct}%"></i><b>${pct}%</b></div>`)
    .join("")}</div>`;

const caseSteps = (c) => `<div class="steps">${c.steps.map((s) => `<div><h4>${esc(s.name)}</h4><p>${esc(s.text)}</p></div>`).join("")}</div>`;
const caseTags = (c) => `<div class="tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;
const caseHead = (c) => `<p class="eyebrow">${esc(c.eyebrow)}</p>
  <h3>${esc(c.title)}</h3>
  <p>${esc(c.text)}</p>`;

const dagCase = (c) => `<article class="glass case">
  ${caseHead(c)}
  <div class="dag" tabindex="0" role="group" aria-label="Model graph, scrolls sideways on small screens">${dagSvg(c.dag)}</div>
  <ul class="dag-key"><li class="ml">ML model</li><li class="ts">Time-series forecast</li><li class="fx">Formula</li></ul>
  ${caseSteps(c)}
  <div class="bar-pair">${c.bars.map(barGroup).join("")}</div>
  ${caseTags(c)}
</article>`;

const modelCase = (c) => `<article class="glass case case-main">
  ${caseHead(c)}
  <div class="bar-pair">
    <div class="models">${c.models.map(([role, size]) => `<div><b>${esc(size)}</b><span>${esc(role)}</span></div>`).join('<i aria-hidden="true">→</i>')}</div>
    ${c.bars.map(barGroup).join("")}
  </div>
  ${caseSteps(c)}
  <p class="case-result">${esc(c.result)}</p>
  <p class="case-note">${esc(c.note)}</p>
  ${caseTags(c)}
  <div class="links">${c.links.map((l) => `<a href="${l.href}" ${ext}>${esc(l.label)}</a>`).join("")}</div>
</article>`;

const imgCase = (c) => `<article class="glass case case-side">
  <figure><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" /><figcaption>${esc(c.credit)}</figcaption></figure>
  <div>
    ${caseHead(c)}
    <p class="case-result">${esc(c.result)}</p>
    ${caseTags(c)}
  </div>
</article>`;

const cases = document.getElementById("cases");
CASES.forEach((c) => cases.append(el(c.dag ? dagCase(c) : c.models ? modelCase(c) : imgCase(c))));

const featured = document.getElementById("featured");
FEATURED.forEach((p) =>
  featured.append(
    el(`<article class="glass feat">
      <a class="shot" href="${p.links[0].href}" ${ext}><img src="${p.img}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="lazy" /></a>
      <div>
        <p class="eyebrow">${esc(p.eyebrow)}</p>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="links">${p.links.map((l) => `<a href="${l.href}" ${ext}>${esc(l.label)}</a>`).join("")}</div>
      </div>
    </article>`)
  )
);

const grid = document.getElementById("grid");
PROJECTS.forEach((p) =>
  grid.append(
    el(`<article class="glass card">
      <img class="card-art" src="${p.img}" alt="${esc(p.alt)}" />
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.desc)}</p>
      <div class="card-foot">
        <span class="tag">${esc(p.tag)}</span>
        <a class="arrow-btn" href="${p.href}" ${ext} aria-label="${esc(p.name)} on GitHub">↗</a>
      </div>
    </article>`)
  )
);

const timeline = document.getElementById("timeline");
EXPERIENCE.forEach((j) =>
  timeline.append(
    el(`<li>
      <span class="dot" aria-hidden="true"></span>
      <article class="glass job">
        <div class="job-head">
          <h3>${esc(j.role)} <span class="org">· ${esc(j.org)}</span></h3>
          <span class="when">${esc(j.when)}</span>
        </div>
        <p class="where">${esc(j.where)}</p>
        <ul>${j.points.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="tags">${j.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      </article>
    </li>`)
  )
);

const edu = document.getElementById("education");
EDUCATION.forEach((e) =>
  edu.append(
    el(`<article class="glass edu">
      <p class="when">${esc(e.when)}</p>
      <h3>${esc(e.title)}</h3>
      <p class="org">${esc(e.sub)}</p>
      <p>${esc(e.note)}</p>
    </article>`)
  )
);

const groups = document.getElementById("skill-groups");
SKILLS.forEach((g) =>
  groups.append(
    el(`<article class="glass skill">
      <div class="skill-art" data-art="${g.art}" aria-hidden="true"></div>
      <header class="skill-head">
        <div class="icon" aria-hidden="true">${g.icon}</div>
        <div>
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.blurb)}</p>
        </div>
      </header>
      <div class="chips">${g.items.map((i) => `<span class="chip">${esc(i)}</span>`).join("")}</div>
      <div class="proofs">${g.proofs
        .map((p) => {
          const src = p.exp
            ? `<a class="src exp" href="#experience" data-tab-link="experience"><span aria-hidden="true">💼</span>${esc(p.src)}</a>`
            : `<a class="src" href="${p.href}" ${ext}><span aria-hidden="true">📦</span>${esc(p.src)} ↗</a>`;
          return `<div class="proof"><span class="metric">${esc(p.metric)}</span><p>${esc(p.label)}</p>${src}</div>`;
        })
        .join("")}</div>
    </article>`)
  )
);

document.getElementById("year").textContent = new Date().getFullYear();

// ---- Tabs -----------------------------------------------------------------

const TABS = ["projects", "experience", "skills", "open-source"];
const buttons = [...document.querySelectorAll("[data-tab]")];
const indicator = document.querySelector(".tab-indicator");

function moveIndicator(btn) {
  indicator.style.width = btn.offsetWidth + "px";
  indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
}

function selectTab(name, { scroll = false, focus = false, updateHash = true } = {}) {
  if (!TABS.includes(name)) name = "projects";
  buttons.forEach((b) => {
    const on = b.dataset.tab === name;
    b.setAttribute("aria-selected", on);
    b.tabIndex = on ? 0 : -1;
    if (on) {
      moveIndicator(b);
      if (focus) b.focus();
    }
  });
  TABS.forEach((t) => (document.getElementById(t).hidden = t !== name));
  document.querySelectorAll("[data-tab-link]").forEach((a) => a.classList.toggle("active", a.dataset.tabLink === name));
  if (updateHash && location.hash.slice(1) !== name) history.replaceState(null, "", "#" + name);
  if (scroll) document.getElementById("work").scrollIntoView({ behavior: "smooth" });
}

buttons.forEach((b) => {
  b.addEventListener("click", () => selectTab(b.dataset.tab));
  b.addEventListener("keydown", (e) => {
    const i = TABS.indexOf(b.dataset.tab);
    if (e.key === "ArrowRight") selectTab(TABS[(i + 1) % TABS.length], { focus: true });
    if (e.key === "ArrowLeft") selectTab(TABS[(i + TABS.length - 1) % TABS.length], { focus: true });
  });
});

document.querySelectorAll("[data-tab-link]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    selectTab(a.dataset.tabLink, { scroll: true });
  })
);

const initial = location.hash.slice(1);
selectTab(TABS.includes(initial) ? initial : "projects", { updateHash: false });
if (TABS.includes(initial)) requestAnimationFrame(() => document.getElementById("work").scrollIntoView());
window.addEventListener("resize", () => moveIndicator(buttons.find((b) => b.getAttribute("aria-selected") === "true")));
document.fonts && document.fonts.ready.then(() => moveIndicator(buttons.find((b) => b.getAttribute("aria-selected") === "true")));

// ---- Theme ----------------------------------------------------------------

const toggle = document.querySelector(".theme-toggle");
function syncToggle() {
  const light = document.documentElement.dataset.theme === "light";
  toggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f4f2e9" : "#0c120e");
}
toggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
  syncToggle();
});
syncToggle();

// ---- Open-source activity -------------------------------------------------

// Refresh the Open / Merged / Fixed labels from GitHub. If the request fails, the labels above stay.
(async () => {
  try {
    const r = await fetch("https://api.github.com/search/issues?per_page=100&q=author:kresnapandu+is:public");
    if (!r.ok) return;
    for (const it of (await r.json()).items) {
      const key = it.repository_url.split("/repos/")[1] + "/" + it.number;
      const el = document.querySelector(`#open-source [data-item="${key}"]`);
      if (!el) continue;
      const s = it.state === "open" ? "open" : it.pull_request ? (it.pull_request.merged_at ? "merged" : "closed") : it.state_reason === "completed" ? "fixed" : "closed";
      el.dataset.state = s;
      el.textContent = s[0].toUpperCase() + s.slice(1);
    }
  } catch {}
})();
