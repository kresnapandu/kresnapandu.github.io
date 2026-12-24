// Data-analyst flavour: faint decorative plots in the background scene for the glass
// to blur, plus the skill-card illustrations. All data here is generated (seeded, so
// it looks the same on every visit) and purely decorative.

(() => {
  const NS = "http://www.w3.org/2000/svg";

  // Seeded PRNG + normal samples, so the charts are stable between visits.
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const normal = (r) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());

  // Ordinary least squares: intercept a and slope b.
  function ols(pts) {
    const n = pts.length;
    const mx = pts.reduce((a, p) => a + p.x, 0) / n;
    const my = pts.reduce((a, p) => a + p.y, 0) / n;
    let sxx = 0, sxy = 0;
    for (const p of pts) {
      sxx += (p.x - mx) ** 2;
      sxy += (p.x - mx) * (p.y - my);
    }
    const b = sxy / sxx;
    return { a: my - b * mx, b };
  }

  const svg = (w, h, cls) => {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", `0 0 ${w} ${h}`);
    if (cls) el.setAttribute("class", cls);
    return el;
  };
  const add = (parent, tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.append(el);
    return el;
  };
  const path = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");

  // ---- Background: faint plots for the glass to blur -------------------------

  function backgroundPlots() {
    const scene = document.querySelector(".scene");
    if (!scene) return;

    // 1. scatter + regression
    {
      const r = rng(7), el = svg(320, 220, "viz v1");
      const pts = Array.from({ length: 46 }, () => {
        const x = r() * 10;
        return { x, y: 1 + 0.7 * x + normal(r) * 1.1 };
      });
      const f = ols(pts), X = (x) => 20 + x * 28, Y = (y) => 200 - y * 20;
      add(el, "path", { d: "M20 10 V200 H300", class: "axis" });
      pts.forEach((p) => add(el, "circle", { cx: X(p.x), cy: Y(p.y), r: 3.4, class: "pt" }));
      add(el, "line", { x1: X(0), y1: Y(f.a), x2: X(10), y2: Y(f.a + f.b * 10), class: "ln", pathLength: 1 });
      scene.append(el);
    }

    // 2. histogram + KDE curve
    {
      const r = rng(11), el = svg(320, 200, "viz v2");
      const xsN = Array.from({ length: 400 }, () => normal(r) * 1.1 + (r() < 0.3 ? 2.2 : 0));
      const bins = 18, lo = -3.5, hi = 5, w = (hi - lo) / bins, counts = Array(bins).fill(0);
      xsN.forEach((v) => {
        const i = Math.floor((v - lo) / w);
        if (i >= 0 && i < bins) counts[i]++;
      });
      const max = Math.max(...counts), bw = 280 / bins;
      add(el, "path", { d: "M20 180 H300", class: "axis" });
      counts.forEach((c, i) => {
        const h = (c / max) * 150;
        add(el, "rect", { x: 20 + i * bw + 1, y: 180 - h, width: bw - 2, height: h, rx: 2, class: "bar" });
      });
      const kde = Array.from({ length: 60 }, (_, i) => {
        const x = lo + (i / 59) * (hi - lo);
        const d = xsN.reduce((a, v) => a + Math.exp(-0.5 * ((x - v) / 0.45) ** 2), 0);
        return [20 + ((x - lo) / (hi - lo)) * 280, d];
      });
      const dmax = Math.max(...kde.map((k) => k[1]));
      add(el, "path", { d: path(kde.map(([x, d]) => [x, 180 - (d / dmax) * 158])), class: "ln", pathLength: 1 });
      scene.append(el);
    }

    // 3. clusters (DBSCAN-style) with a noise point or two
    {
      const r = rng(3), el = svg(300, 220, "viz v3");
      const centres = [[80, 70, "c1"], [210, 90, "c2"], [140, 170, "c3"]];
      centres.forEach(([cx, cy, cls]) => {
        add(el, "circle", { cx, cy, r: 46, class: "hull" });
        for (let i = 0; i < 22; i++) add(el, "circle", { cx: cx + normal(r) * 17, cy: cy + normal(r) * 17, r: 3, class: "pt " + cls });
      });
      [[30, 200], [270, 30], [260, 200]].forEach(([x, y]) => add(el, "circle", { cx: x, cy: y, r: 3, class: "pt noise" }));
      scene.append(el);
    }

    // 4. sparklines
    {
      const r = rng(19), el = svg(260, 150, "viz v4");
      for (let k = 0; k < 3; k++) {
        let v = 0.5;
        const line = Array.from({ length: 40 }, (_, i) => {
          v = Math.min(1, Math.max(0, v + normal(r) * 0.08 + 0.006));
          return [10 + i * 6, 20 + k * 45 + (1 - v) * 34];
        });
        add(el, "path", { d: path(line), class: "ln", pathLength: 1 });
        add(el, "circle", { cx: line[39][0], cy: line[39][1], r: 3.2, class: "pt" });
      }
      scene.append(el);
    }
  }

  // ---- Neural network: layers of neurons, signals flowing along edges -------

  function neuralNet(W, H, layers, seed, cls) {
    const r = rng(seed), el = svg(W, H, cls);
    const pad = 22, gap = (W - pad * 2) / (layers.length - 1);
    const pos = layers.map((n, li) =>
      Array.from({ length: n }, (_, i) => [pad + li * gap, H / 2 + (i - (n - 1) / 2) * Math.min(26, (H - 30) / n)])
    );
    const edges = add(el, "g", { class: "nn-edges" });
    const flows = add(el, "g", { class: "nn-flows" });
    for (let li = 0; li < pos.length - 1; li++)
      for (const a of pos[li])
        for (const b of pos[li + 1]) {
          add(edges, "line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
          if (r() < 0.16) {
            const f = add(flows, "line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], pathLength: 10 });
            f.style.animationDelay = (li * 0.45 + r() * 0.6).toFixed(2) + "s";
          }
        }
    pos.forEach((layer, li) =>
      layer.forEach(([x, y]) => {
        const n = add(el, "circle", { cx: x, cy: y, r: li === 0 || li === pos.length - 1 ? 6 : 7, class: "nn-node l" + (li === 0 ? "in" : li === pos.length - 1 ? "out" : "hid") });
        n.style.animationDelay = (li * 0.45 + r() * 0.4).toFixed(2) + "s";
      })
    );
    return el;
  }

  // ---- Decision tree: splits, yes/no branches, a lit path to one leaf -------

  function decisionTree(W, H, cls, labels = true) {
    const el = svg(W, H, cls);
    // node: [x, y, text, kind]; kind: split | churn | stay
    const N = {
      root: [W / 2, 26, "payload > 3.2 GB", "split"],
      a: [W * 0.27, 88, "users ≥ 1.2k", "split"],
      b: [W * 0.73, 88, "tenure < 6 mo", "split"],
      a1: [W * 0.12, 150, "stay", "stay"],
      a2: [W * 0.4, 150, "churn", "churn"],
      b1: [W * 0.6, 150, "churn", "churn"],
      b2: [W * 0.88, 150, "stay", "stay"],
    };
    const E = [["root", "a", "yes"], ["root", "b", "no"], ["a", "a1", "yes"], ["a", "a2", "no"], ["b", "b1", "yes"], ["b", "b2", "no"]];
    const lit = new Set(["root>b", "b>b1"]);
    E.forEach(([p, q, t]) => {
      const [x1, y1] = N[p], [x2, y2] = N[q];
      const on = lit.has(p + ">" + q);
      add(el, "path", { d: `M${x1} ${y1 + 11} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2 - 11}`, class: "dt-edge" + (on ? " lit" : ""), pathLength: 1 });
      if (labels) {
        const tx = add(el, "text", { x: (x1 + x2) / 2 + (x2 < x1 ? -6 : 6), y: (y1 + y2) / 2 + 2, class: "dt-yn", "text-anchor": x2 < x1 ? "end" : "start" });
        tx.textContent = t;
      }
    });
    Object.entries(N).forEach(([k, [x, y, text, kind]]) => {
      const w = kind === "split" ? (labels ? 104 : 46) : labels ? 52 : 26;
      const on = k === "root" || k === "b" || k === "b1";
      add(el, "rect", { x: x - w / 2, y: y - 11, width: w, height: 22, rx: kind === "split" ? 6 : 11, class: `dt-node ${kind}${on ? " lit" : ""}` });
      if (labels) {
        const t = add(el, "text", { x, y: y + 4, class: "dt-txt " + kind, "text-anchor": "middle" });
        t.textContent = text;
      }
    });
    return el;
  }

  // ---- Histogram + KDE, small version for the skill card ---------------------

  function histKde(W, H, seed, cls) {
    const r = rng(seed), el = svg(W, H, cls);
    const v = Array.from({ length: 500 }, () => normal(r) * 1.0 + (r() < 0.35 ? 2.4 : 0));
    const lo = -3, hi = 5.5, bins = 16, w = (hi - lo) / bins, cnt = Array(bins).fill(0);
    v.forEach((x) => { const i = Math.floor((x - lo) / w); if (i >= 0 && i < bins) cnt[i]++; });
    const max = Math.max(...cnt), bw = (W - 20) / bins, base = H - 14;
    add(el, "line", { x1: 10, x2: W - 10, y1: base, y2: base, class: "h-axis" });
    cnt.forEach((c, i) => {
      const h = (c / max) * (H - 34);
      const b = add(el, "rect", { x: 10 + i * bw + 1, y: base - h, width: bw - 2, height: h, rx: 2, class: "h-bar" });
      b.style.animationDelay = i * 40 + "ms";
    });
    const k = Array.from({ length: 50 }, (_, i) => {
      const x = lo + (i / 49) * (hi - lo);
      return [10 + ((x - lo) / (hi - lo)) * (W - 20), v.reduce((a, s) => a + Math.exp(-0.5 * ((x - s) / 0.5) ** 2), 0)];
    });
    const km = Math.max(...k.map((p) => p[1]));
    add(el, "path", { d: path(k.map(([x, d]) => [x, base - (d / km) * (H - 30)])), class: "h-kde", pathLength: 1 });
    return el;
  }

  function skillArt() {
    document.querySelectorAll(".skill-art").forEach((host) => {
      const kind = host.dataset.art;
      if (kind === "nn") host.append(neuralNet(260, 150, [3, 5, 5, 2], 5, "art-nn"));
      if (kind === "tree") host.append(decisionTree(300, 170, "art-tree"));
      if (kind === "hist") host.append(histKde(260, 140, 23, "art-hist"));
    });
  }

  function backgroundModels() {
    const scene = document.querySelector(".scene");
    if (!scene) return;
    const nn = neuralNet(340, 220, [4, 6, 6, 3], 9, "viz v5");
    const dt = decisionTree(320, 180, "viz v6", false);
    scene.append(nn, dt);
  }

  backgroundPlots();
  backgroundModels();
  skillArt();
})();
