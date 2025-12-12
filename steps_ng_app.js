# File: steps_ng_app.js
(() => {
  "use strict";

  const FILES = {
    content: "steps_ng_content.json",
    epi: "steps_ng_data_epi.json",
    cost: "steps_ng_data_cost.json"
  };

  const state = {
    content: null,
    epi: null,
    cost: null,
    last: null,
    theme: "light"
  };

  const el = {};
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const $ = (id) => document.getElementById(id);

  function fmtNum(x, d = 0) {
    if (!Number.isFinite(x)) return "—";
    return x.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function clamp(x, a, b) {
    const v = Number(x);
    if (!Number.isFinite(v)) return a;
    return Math.max(a, Math.min(b, v));
  }

  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    window.clearTimeout(toast._t);
    toast._t = window.setTimeout(() => el.toast.classList.remove("show"), 2600);
  }

  async function loadJson(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load ${path} (HTTP ${res.status})`);
    return await res.json();
  }

  function setStatus(text, kind = "soft") {
    el.dataStatusBadge.textContent = text;
    el.dataStatusBadge.classList.remove("badge-primary", "badge-soft", "badge-outline");
    if (kind === "primary") el.dataStatusBadge.classList.add("badge-primary");
    else if (kind === "outline") el.dataStatusBadge.classList.add("badge-outline");
    else el.dataStatusBadge.classList.add("badge-soft");
  }

  function buildTabs() {
    el.tabbar.innerHTML = "";
    const tabs = state.content.tabs || [];
    for (const t of tabs) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tabbtn";
      b.textContent = t.label;
      b.dataset.tab = t.id;
      b.addEventListener("click", () => openTab(t.id, b));
      el.tabbar.appendChild(b);
    }
    const first = el.tabbar.querySelector(".tabbtn");
    if (first) openTab(first.dataset.tab, first);
  }

  function openTab(tabId, btn) {
    $$(".tabcontent").forEach(s => s.classList.remove("active"));
    $$(".tabbtn").forEach(b => b.classList.remove("active"));
    const panel = $(tabId);
    if (panel) panel.classList.add("active");
    if (btn) btn.classList.add("active");
  }

  function applyContent() {
    const c = state.content;

    el.subtitleText.textContent = c.header?.subtitle || "FETP India Decision Aid";
    el.headerLine1.textContent = c.header?.line1 || "";
    el.headerLine2.textContent = c.header?.line2 || "";

    const tips = c.tooltips || {};
    const tipIds = [
      "aboutTip","headlineTip","videoTip","attrTip","settingsTip","sourcesTip","configTip",
      "assumpTip","resultsTip","costingTip","exportTip","sensTip","copilotTip","techTip"
    ];
    for (const id of tipIds) {
      const node = $(id);
      if (node) node.setAttribute("data-tooltip", tips[id] || "");
    }

    el.aboutTitle.textContent = c.sections?.about?.title || "Purpose";
    el.aboutBody.innerHTML = c.sections?.about?.html || "";

    el.attrTitle.textContent = c.sections?.attributes?.title || "Attributes and levels";
    el.attrIntro.innerHTML = c.sections?.attributes?.introHtml || "";

    el.settingsTitle.textContent = c.sections?.settings?.title || "Settings";
    el.currencyHint.textContent = c.sections?.settings?.currencyHint || "";
    el.fxHint.textContent = c.sections?.settings?.fxHint || "";
    el.discHint.textContent = c.sections?.settings?.discHint || "";
    el.discOutHint.textContent = c.sections?.settings?.discOutHint || "";

    el.configTitle.textContent = c.sections?.config?.title || "Configuration";
    el.configIntro.innerHTML = c.sections?.config?.introHtml || "";
    el.respHint.textContent = c.sections?.config?.respHint || "";
    el.econHint.textContent = c.sections?.config?.econHint || "";
    el.saveHint.textContent = c.sections?.config?.saveHint || "";

    el.resultsTitle.textContent = c.sections?.results?.title || "Results";
    el.resultsIntro.innerHTML = c.sections?.results?.introHtml || "";
    el.chartTitle.textContent = c.sections?.results?.chartTitle || "Costs and benefits";
    el.chartHint.textContent = c.sections?.results?.chartHint || "";
    el.briefTitle.textContent = c.sections?.results?.briefTitle || "Briefing text";

    el.costingTitle.textContent = c.sections?.costing?.title || "Costing";
    el.costingIntro.innerHTML = c.sections?.costing?.introHtml || "";
    el.exportTitle.textContent = c.sections?.costing?.exportTitle || "Export";

    el.sensTitle.textContent = c.sections?.sensitivity?.title || "Sensitivity";
    el.sensIntro.innerHTML = c.sections?.sensitivity?.introHtml || "";
    el.sensVHint.textContent = c.sections?.sensitivity?.sensVHint || "";
    el.sensGHint.textContent = c.sections?.sensitivity?.sensGHint || "";
    el.sensFHint.textContent = c.sections?.sensitivity?.sensFHint || "";
    el.sensRunHint.textContent = c.sections?.sensitivity?.sensRunHint || "";

    el.copilotTitle.textContent = c.sections?.copilot?.title || "Copilot";
    el.copilotIntro.innerHTML = c.sections?.copilot?.introHtml || "";
    el.copilotHint.textContent = c.sections?.copilot?.hint || "";

    el.techTitle.textContent = c.sections?.technical?.title || "Technical appendix";
    el.techBody.innerHTML = c.sections?.technical?.html || "";

    const videoSrc = c.sections?.about?.videoUrl;
    if (videoSrc) el.videoFrame.src = videoSrc;
  }

  function buildAttrTable() {
    const rows = state.content.sections?.attributes?.rows || [];
    const header = `
      <div class="attr-head">
        <div class="attr-col">Attribute</div>
        <div class="attr-col">Levels</div>
        <div class="attr-col">Notes</div>
      </div>
    `;
    const body = rows.map(r => `
      <div class="attr-row">
        <div class="attr-a">${escapeHtml(r.attribute || "")}</div>
        <div class="attr-l">${escapeHtml(r.levels || "")}</div>
        <div class="attr-n">${escapeHtml(r.notes || "")}</div>
      </div>
    `).join("");

    el.attrTable.innerHTML = header + body;
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll("\"","&quot;")
      .replaceAll("'","&#039;");
  }

  function fillSelect(node, options, selected) {
    node.innerHTML = "";
    for (const o of options) {
      const opt = document.createElement("option");
      opt.value = String(o.value);
      opt.textContent = o.label;
      if (String(selected) === String(o.value)) opt.selected = true;
      node.appendChild(opt);
    }
  }

  function setDefaultsToUI() {
    const d = state.epi.defaults;

    fillSelect(el.displayCurrency, [
      { value: "INR", label: "INR" },
      { value: "USD", label: "USD" }
    ], d.displayCurrency || "INR");

    el.inrPerUsd.value = String(d.inrPerUsd ?? 83);
    el.discountRate.value = String(d.discountRate ?? 0.03);
    el.discountOutbreak.value = String(!!d.discountOutbreak);

    fillSelect(el.tierSelect,
      Object.entries(state.epi.tiers).map(([k,v]) => ({ value: k, label: v.label || k })),
      d.tier || "frontline"
    );

    el.traineesPerCohort.value = String(d.traineesPerCohort ?? 25);
    el.numCohorts.value = String(d.numCohorts ?? 6);
    el.planningYears.value = String(d.planningYears ?? 5);

    fillSelect(el.responseDays, [
      { value: 30, label: "30" },
      { value: 15, label: "15" },
      { value: 7, label: "7" }
    ], 7);
    Array.from(el.responseDays.options).forEach(o => { if (o.value !== "7") o.disabled = true; });

    el.economicCost.value = String(!!d.economicCost);

    updateSettingsLog();
  }

  function updateSettingsLog() {
    const lines = [];
    lines.push(`Content: ${FILES.content}`);
    lines.push(`Epi: ${FILES.epi}`);
    lines.push(`Cost: ${FILES.cost}`);
    lines.push("");
    lines.push(`Display currency: ${el.displayCurrency.value}`);
    lines.push(`INR per USD: ${el.inrPerUsd.value}`);
    lines.push(`Discount rate: ${el.discountRate.value}`);
    lines.push(`Discount outbreak benefits: ${el.discountOutbreak.value}`);
    el.settingsLog.textContent = lines.join("\n");
    el.sourcesBox.textContent = lines.slice(0, 4).join("\n");
  }

  function money(xInr) {
    const c = el.displayCurrency.value;
    if (c === "INR") return `INR ${fmtNum(xInr, 0)}`;
    const fx = Number(el.inrPerUsd.value);
    if (!Number.isFinite(fx) || fx <= 0) return "USD —";
    return `USD ${fmtNum(xInr / fx, 0)}`;
  }

  function discSum(T, r) {
    let s = 0;
    for (let t = 1; t <= T; t++) s += 1 / Math.pow(1 + r, t);
    return s;
  }

  function compute(overrides = null) {
    const tierKey = overrides?.tier ?? el.tierSelect.value;
    const tier = state.epi.tiers[tierKey];
    const tierCost = state.cost.tiers[tierKey];

    if (!tier || !tierCost) return { ok: false, error: "Tier configuration is missing in JSON files." };

    const traineesPerCohort = Number(overrides?.traineesPerCohort ?? el.traineesPerCohort.value);
    const numCohorts = Number(overrides?.numCohorts ?? el.numCohorts.value);
    const planningYears = Number(overrides?.planningYears ?? el.planningYears.value);
    const economicCost = String(overrides?.economicCost ?? el.economicCost.value) === "true";

    const gradRate = Number(overrides?.gradRate ?? tier.gradRate);
    const outbreaksPerYear = Number(overrides?.outbreaksPerYear ?? tier.outbreaksPerCohortPerYear);
    const valuePerGrad = Number(overrides?.valuePerGradInr ?? tier.valuePerGraduateInr);
    const valuePerOutbreak = Number(overrides?.valuePerOutbreakInr ?? tier.valuePerOutbreakInr);

    const responseDays = 7;
    const mult = Number(state.epi.responseMultipliers?.["7"] ?? 1);

    const comps = Array.isArray(tierCost.components) ? tierCost.components : [];
    const scaled = comps.map(c => ({
      ...c,
      amountScenario: Number(c.amountTotal || 0) * numCohorts
    }));

    const direct = scaled
      .filter(c => String(c.major || "").toLowerCase().includes("direct"))
      .reduce((a,c) => a + (Number.isFinite(c.amountScenario) ? c.amountScenario : 0), 0);

    const opp = scaled
      .filter(c => !!c.isOpportunityCost)
      .reduce((a,c) => a + (Number.isFinite(c.amountScenario) ? c.amountScenario : 0), 0);

    const totalCost = economicCost ? (direct + opp) : direct;

    const grads = traineesPerCohort * numCohorts * gradRate;
    const gradBenefit = grads * valuePerGrad;

    const r = clamp(Number(el.discountRate.value), 0, 0.2);
    const discOut = el.discountOutbreak.value === "true";
    const outbreakBase = numCohorts * outbreaksPerYear * valuePerOutbreak * mult;

    const outbreakBenefit = discOut
      ? outbreakBase * discSum(planningYears, r)
      : outbreakBase * planningYears;

    const totalBenefit = gradBenefit + outbreakBenefit;
    const netBenefit = totalBenefit - totalCost;
    const bcr = totalCost > 0 ? (totalBenefit / totalCost) : NaN;

    const traineesTotal = Math.max(1, traineesPerCohort * numCohorts);

    return {
      ok: true,
      tierKey,
      traineesPerCohort,
      numCohorts,
      planningYears,
      responseDays,
      economicCost,
      gradRate,
      outbreaksPerYear,
      valuePerGrad,
      valuePerOutbreak,
      mult,
      scaledComponents: scaled,
      totals: {
        direct,
        opp,
        totalCost,
        gradBenefit,
        outbreakBenefit,
        totalBenefit,
        netBenefit,
        bcr,
        costPerTrainee: totalCost / traineesTotal,
        benefitPerTrainee: totalBenefit / traineesTotal
      }
    };
  }

  function renderSnapshot(s) {
    const rows = [
      ["Tier", state.epi.tiers[s.tierKey]?.label || s.tierKey],
      ["Trainees per cohort", fmtNum(s.traineesPerCohort, 0)],
      ["Number of cohorts", fmtNum(s.numCohorts, 0)],
      ["Planning horizon (years)", fmtNum(s.planningYears, 0)],
      ["Outbreak response time (days)", "7"],
      ["Economic cost", s.economicCost ? "On" : "Off"],
      ["Display currency", el.displayCurrency.value]
    ];
    el.snapshotBox.innerHTML = rows.map(([k,v]) => `
      <div class="snap-row"><div class="snap-k">${escapeHtml(k)}</div><div class="snap-v">${escapeHtml(v)}</div></div>
    `).join("");
  }

  function setHeadline(s) {
    const bcr = s.totals.bcr;

    el.headlinePill.classList.remove("status-neutral","status-good","status-warn","status-bad");

    if (!Number.isFinite(bcr)) {
      el.headlinePill.classList.add("status-neutral");
      el.headlinePill.textContent = "Not calculated";
      el.headlineText.textContent = "Configure the programme and select Recalculate.";
      return;
    }

    let cls = "status-bad";
    let label = "Unfavourable";
    if (bcr >= 1.2) { cls = "status-good"; label = "Favourable"; }
    else if (bcr >= 1.0) { cls = "status-warn"; label = "Borderline"; }

    el.headlinePill.classList.add(cls);
    el.headlinePill.textContent = label;

    el.headlineText.textContent =
      `Total benefits are ${money(s.totals.totalBenefit)} and total costs are ${money(s.totals.totalCost)}. The benefit cost ratio is ${fmtNum(bcr, 2)} and net benefit is ${money(s.totals.netBenefit)}.`;
  }

  function renderKpis(s) {
    const items = [
      { k: "Total cost", v: money(s.totals.totalCost), n: s.economicCost ? "Includes opportunity cost" : "Direct costs only" },
      { k: "Total benefit", v: money(s.totals.totalBenefit), n: "Outbreak + graduate channels" },
      { k: "Net benefit", v: money(s.totals.netBenefit), n: "Benefit minus cost" },
      { k: "BCR", v: Number.isFinite(s.totals.bcr) ? fmtNum(s.totals.bcr, 2) : "—", n: "Total benefit divided by total cost" },
      { k: "Cost per trainee", v: money(s.totals.costPerTrainee), n: "Total cost divided by total trainees" },
      { k: "Benefit per trainee", v: money(s.totals.benefitPerTrainee), n: "Total benefit divided by total trainees" }
    ];
    el.kpiGrid.innerHTML = items.map(x => `
      <div class="kpi"><div class="k">${escapeHtml(x.k)}</div><div class="v">${escapeHtml(x.v)}</div><div class="n">${escapeHtml(x.n)}</div></div>
    `).join("");
  }

  function renderBriefing(s) {
    el.briefBody.innerHTML =
      `<p>Scenario: ${escapeHtml(state.epi.tiers[s.tierKey]?.label || s.tierKey)}, ${escapeHtml(fmtNum(s.numCohorts,0))} cohorts with ${escapeHtml(fmtNum(s.traineesPerCohort,0))} trainees per cohort over ${escapeHtml(fmtNum(s.planningYears,0))} years. Outbreak response time is fixed at 7 days.</p>
       <p>Total cost is ${escapeHtml(money(s.totals.totalCost))} and total benefit is ${escapeHtml(money(s.totals.totalBenefit))}. Net benefit is ${escapeHtml(money(s.totals.netBenefit))} and BCR is ${escapeHtml(Number.isFinite(s.totals.bcr) ? fmtNum(s.totals.bcr, 2) : "—")}.</p>`;
  }

  function renderCosting(s) {
    const tbody = el.costTable.querySelector("tbody");
    tbody.innerHTML = s.scaledComponents.map(c => `
      <tr>
        <td>${escapeHtml(c.major || "")}</td>
        <td>${escapeHtml(c.category || "")}</td>
        <td>${escapeHtml(c.subCategory || "")}</td>
        <td class="num">${escapeHtml(money(Number(c.amountScenario || 0)))}</td>
        <td>${c.isOpportunityCost ? "Yes" : "No"}</td>
      </tr>
    `).join("");

    el.costSummary.innerHTML = `
      <div class="mini"><div class="k">Direct costs</div><div class="v">${escapeHtml(money(s.totals.direct))}</div></div>
      <div class="mini"><div class="k">Opportunity cost components</div><div class="v">${escapeHtml(money(s.totals.opp))}</div></div>
      <div class="mini"><div class="k">Total cost used</div><div class="v">${escapeHtml(money(s.totals.totalCost))}</div></div>
    `;

    el.exportBox.textContent =
      `Tier: ${state.epi.tiers[s.tierKey]?.label || s.tierKey}\n` +
      `Cohorts: ${s.numCohorts}\n` +
      `Trainees per cohort: ${s.traineesPerCohort}\n` +
      `Planning years: ${s.planningYears}\n` +
      `Response days: 7\n` +
      `Economic cost: ${s.economicCost ? "On" : "Off"}\n\n` +
      `Total cost: ${money(s.totals.totalCost)}\n` +
      `Total benefit: ${money(s.totals.totalBenefit)}\n` +
      `Net benefit: ${money(s.totals.netBenefit)}\n` +
      `BCR: ${Number.isFinite(s.totals.bcr) ? fmtNum(s.totals.bcr, 2) : "—"}`;
  }

  function renderAssumptions(s, trigger) {
    const lines = [];
    lines.push(`Run: ${new Date().toISOString()}`);
    lines.push(`Trigger: ${trigger}`);
    lines.push(`Tier: ${s.tierKey}`);
    lines.push(`Trainees per cohort: ${s.traineesPerCohort}`);
    lines.push(`Cohorts: ${s.numCohorts}`);
    lines.push(`Planning years: ${s.planningYears}`);
    lines.push(`Response days: 7 (fixed)`);
    lines.push(`Economic cost: ${s.economicCost ? "On" : "Off"}`);
    lines.push(`Discount rate: ${el.discountRate.value}`);
    lines.push(`Discount outbreak benefits: ${el.discountOutbreak.value}`);
    lines.push(`Outbreaks per cohort per year: ${fmtNum(s.outbreaksPerYear, 2)}`);
    lines.push(`Value per outbreak (INR): ${fmtNum(s.valuePerOutbreak, 0)}`);
    lines.push(`Value per graduate (INR): ${fmtNum(s.valuePerGrad, 0)}`);
    el.assumpBox.textContent = lines.join("\n");
  }

  function drawChart(cost, benefit) {
    const canvas = el.cbChart;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    const w = canvas.clientWidth * dpr;
    const h = 140 * dpr;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    const pad = 18 * dpr;
    const barW = (w - pad * 3) / 2;
    const maxV = Math.max(cost, benefit, 1);
    const scale = (h - pad * 3) / maxV;

    const bars = [
      { x: pad, v: cost, label: "Cost" },
      { x: pad * 2 + barW, v: benefit, label: "Benefit" }
    ];

    ctx.fillStyle = "rgba(29,79,145,0.85)";
    ctx.strokeStyle = "rgba(15,23,42,0.35)";
    ctx.lineWidth = 1 * dpr;

    for (const b of bars) {
      const bh = Math.max(2, b.v * scale);
      const x = b.x;
      const y = h - pad - bh;

      ctx.fillRect(x, y, barW, bh);
      ctx.strokeRect(x, y, barW, bh);

      ctx.fillStyle = "rgba(17,24,39,0.85)";
      ctx.font = `${12 * dpr}px ${getComputedStyle(document.body).fontFamily}`;
      ctx.fillText(b.label, x, h - pad / 2);

      ctx.fillStyle = "rgba(29,79,145,0.85)";
    }
  }

  function run(trigger) {
    const s = compute();
    if (!s.ok) {
      setStatus("Data not loaded", "outline");
      el.costErr.textContent = s.error || "Error";
      el.costErr.classList.remove("hidden");
      toast(s.error || "Error");
      return;
    }

    el.costErr.classList.add("hidden");

    state.last = s;

    renderSnapshot(s);
    setHeadline(s);
    renderKpis(s);
    renderBriefing(s);
    renderCosting(s);
    renderAssumptions(s, trigger);

    drawChart(s.totals.totalCost, s.totals.totalBenefit);

    setStatus("Data loaded", "primary");
  }

  function buildSensitivity() {
    const base = state.last || compute();
    if (!base.ok) return;

    const v = Number(el.sensOutbreakValue.value);
    const g = Number(el.sensGradRate.value);
    const f = Number(el.sensOutbreakFreq.value);

    const ov = {
      valuePerOutbreakInr: Number.isFinite(v) ? v : base.valuePerOutbreak,
      gradRate: Number.isFinite(g) ? g : base.gradRate,
      outbreaksPerYear: Number.isFinite(f) ? f : base.outbreaksPerYear
    };

    const cases = [
      { name: "Base", mod: {} },
      { name: "Lower outbreak value", mod: { valuePerOutbreakInr: ov.valuePerOutbreakInr * 0.75 } },
      { name: "Higher outbreak value", mod: { valuePerOutbreakInr: ov.valuePerOutbreakInr * 1.25 } },
      { name: "Lower graduation rate", mod: { gradRate: clamp(ov.gradRate - 0.10, 0, 1) } },
      { name: "Higher outbreak frequency", mod: { outbreaksPerYear: ov.outbreaksPerYear * 1.25 } }
    ];

    const tbody = el.sensTable.querySelector("tbody");
    tbody.innerHTML = cases.map(c => {
      const s = compute({ ...ov, ...c.mod });
      if (!s.ok) return "";
      return `
        <tr>
          <td>${escapeHtml(c.name)}</td>
          <td class="num">${escapeHtml(money(s.totals.totalCost))}</td>
          <td class="num">${escapeHtml(money(s.totals.totalBenefit))}</td>
          <td class="num">${escapeHtml(money(s.totals.netBenefit))}</td>
          <td class="num">${escapeHtml(Number.isFinite(s.totals.bcr) ? fmtNum(s.totals.bcr, 2) : "—")}</td>
        </tr>
      `;
    }).join("");

    el.sensCaption.textContent = "Sensitivity varies outbreak value, graduation rate, and outbreak frequency around the current configuration. Response time is fixed at 7 days.";
  }

  function buildCopilotPackage() {
    const s = state.last || compute();
    if (!s.ok) return "";

    const fx = Number(el.inrPerUsd.value);
    const pkg = {
      meta: {
        tool: "STEPS FETP India Decision Aid",
        generatedAt: new Date().toISOString(),
        responseDaysFixed: 7
      },
      configuration: {
        tier: s.tierKey,
        traineesPerCohort: s.traineesPerCohort,
        numCohorts: s.numCohorts,
        planningYears: s.planningYears,
        economicCost: s.economicCost,
        displayCurrency: el.displayCurrency.value,
        inrPerUsd: Number.isFinite(fx) ? fx : null,
        discountRate: Number(el.discountRate.value),
        discountOutbreak: el.discountOutbreak.value === "true"
      },
      results: {
        totalCostInr: s.totals.totalCost,
        totalBenefitInr: s.totals.totalBenefit,
        netBenefitInr: s.totals.netBenefit,
        bcr: s.totals.bcr,
        channels: {
          directCostInr: s.totals.direct,
          opportunityCostInr: s.totals.opp,
          outbreakBenefitInr: s.totals.outbreakBenefit,
          graduateBenefitInr: s.totals.gradBenefit
        }
      }
    };

    const prompt = state.content.copilotPrompt?.text || "";
    return `${prompt}\n\nJSON:\n${JSON.stringify(pkg, null, 2)}`;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }
  }

  function saveScenario() {
    const s = compute();
    if (!s.ok) return;
    const payload = {
      tier: el.tierSelect.value,
      traineesPerCohort: Number(el.traineesPerCohort.value),
      numCohorts: Number(el.numCohorts.value),
      planningYears: Number(el.planningYears.value),
      economicCost: el.economicCost.value === "true",
      displayCurrency: el.displayCurrency.value,
      inrPerUsd: Number(el.inrPerUsd.value),
      discountRate: Number(el.discountRate.value),
      discountOutbreak: el.discountOutbreak.value === "true"
    };
    localStorage.setItem("steps_ng_saved", JSON.stringify(payload));
    toast("Scenario saved.");
  }

  function loadScenario() {
    const raw = localStorage.getItem("steps_ng_saved");
    if (!raw) { toast("No saved scenario found."); return; }
    try {
      const p = JSON.parse(raw);
      el.tierSelect.value = p.tier || el.tierSelect.value;
      el.traineesPerCohort.value = String(p.traineesPerCohort ?? el.traineesPerCohort.value);
      el.numCohorts.value = String(p.numCohorts ?? el.numCohorts.value);
      el.planningYears.value = String(p.planningYears ?? el.planningYears.value);
      el.economicCost.value = String(!!p.economicCost);

      el.displayCurrency.value = p.displayCurrency || el.displayCurrency.value;
      el.inrPerUsd.value = String(p.inrPerUsd ?? el.inrPerUsd.value);
      el.discountRate.value = String(p.discountRate ?? el.discountRate.value);
      el.discountOutbreak.value = String(!!p.discountOutbreak);

      updateSettingsLog();
      toast("Scenario loaded.");
      run("Load scenario");
      buildSensitivity();
    } catch {
      toast("Failed to load scenario.");
    }
  }

  function setupTooltips() {
    const tip = document.createElement("div");
    tip.className = "tooltip hidden";
    document.body.appendChild(tip);

    function hide() { tip.classList.add("hidden"); }
    function show(target, text) {
      if (!text) return;
      tip.textContent = text;
      tip.classList.remove("hidden");

      const r = target.getBoundingClientRect();
      const tr = tip.getBoundingClientRect();

      const below = (window.innerHeight - r.bottom) > 120;
      const top = below ? (r.bottom + 10) : (r.top - tr.height - 10);
      const left = Math.min(Math.max(12, r.left), window.innerWidth - tr.width - 12);

      tip.style.top = `${Math.max(12, top)}px`;
      tip.style.left = `${left}px`;
    }

    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      const txt = t.getAttribute("data-tooltip");
      if (txt) {
        e.preventDefault();
        e.stopPropagation();
        show(t, txt);
      } else {
        hide();
      }
    });
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  }

  function setupTour() {
    const steps = [
      { tab: "aboutTab", title: "About", body: "Scenario snapshot and headline indicator." },
      { tab: "configTab", title: "Configuration", body: "Configure tier, cohorts, horizon. Response time is fixed at 7 days." },
      { tab: "resultsTab", title: "Results", body: "Review costs, benefits, net benefit, and BCR." },
      { tab: "costingTab", title: "Costing", body: "Inspect the cost component breakdown." },
      { tab: "copilotTab", title: "Copilot", body: "Generate a package to paste into your Copilot environment." }
    ];
    let i = 0;

    function locateBtn(tabId) {
      return el.tabbar.querySelector(`.tabbtn[data-tab="${tabId}"]`);
    }

    function openStep() {
      const s = steps[i];
      const btn = locateBtn(s.tab);
      if (btn) btn.click();

      el.tourTitle.textContent = s.title;
      el.tourBody.textContent = s.body;
      el.tourStep.textContent = `Step ${i + 1} of ${steps.length}`;

      el.tourOverlay.classList.remove("hidden");
      el.tourPop.classList.remove("hidden");

      const r = (btn || el.tabbar).getBoundingClientRect();
      const pop = el.tourPop.getBoundingClientRect();

      const left = Math.min(Math.max(12, r.left), window.innerWidth - pop.width - 12);
      const top = Math.min(Math.max(12, r.bottom + 10), window.innerHeight - pop.height - 12);

      el.tourPop.style.left = `${left}px`;
      el.tourPop.style.top = `${top}px`;
    }

    function close() {
      el.tourOverlay.classList.add("hidden");
      el.tourPop.classList.add("hidden");
    }

    el.tourBtn.addEventListener("click", () => { i = 0; openStep(); });
    el.tourClose.addEventListener("click", close);
    el.tourOverlay.addEventListener("click", close);

    el.tourPrev.addEventListener("click", () => { i = Math.max(0, i - 1); openStep(); });
    el.tourNext.addEventListener("click", () => { i = Math.min(steps.length - 1, i + 1); openStep(); });
  }

  function wire() {
    el.subtitleText = $("subtitleText");
    el.headerLine1 = $("headerLine1");
    el.headerLine2 = $("headerLine2");

    el.dataStatusBadge = $("dataStatusBadge");
    el.toast = $("toast");

    el.tabbar = $("tabbar");

    el.aboutTitle = $("aboutTitle");
    el.aboutBody = $("aboutBody");

    el.attrTitle = $("attrTitle");
    el.attrIntro = $("attrIntro");
    el.attrTable = $("attrTable");

    el.settingsTitle = $("settingsTitle");
    el.displayCurrency = $("displayCurrency");
    el.inrPerUsd = $("inrPerUsd");
    el.discountRate = $("discountRate");
    el.discountOutbreak = $("discountOutbreak");
    el.currencyHint = $("currencyHint");
    el.fxHint = $("fxHint");
    el.discHint = $("discHint");
    el.discOutHint = $("discOutHint");
    el.settingsLog = $("settingsLog");
    el.sourcesBox = $("sourcesBox");

    el.configTitle = $("configTitle");
    el.configIntro = $("configIntro");
    el.tierSelect = $("tierSelect");
    el.traineesPerCohort = $("traineesPerCohort");
    el.numCohorts = $("numCohorts");
    el.planningYears = $("planningYears");
    el.responseDays = $("responseDays");
    el.economicCost = $("economicCost");
    el.respHint = $("respHint");
    el.econHint = $("econHint");
    el.saveHint = $("saveHint");

    el.snapshotBox = $("snapshotBox");
    el.headlinePill = $("headlinePill");
    el.headlineText = $("headlineText");

    el.resultsTitle = $("resultsTitle");
    el.resultsIntro = $("resultsIntro");
    el.kpiGrid = $("kpiGrid");
    el.chartTitle = $("chartTitle");
    el.cbChart = $("cbChart");
    el.chartHint = $("chartHint");
    el.briefTitle = $("briefTitle");
    el.briefBody = $("briefBody");

    el.costingTitle = $("costingTitle");
    el.costingIntro = $("costingIntro");
    el.costSummary = $("costSummary");
    el.costTable = $("costTable");
    el.costErr = $("costErr");
    el.exportTitle = $("exportTitle");
    el.exportBox = $("exportBox");

    el.sensTitle = $("sensTitle");
    el.sensIntro = $("sensIntro");
    el.sensOutbreakValue = $("sensOutbreakValue");
    el.sensGradRate = $("sensGradRate");
    el.sensOutbreakFreq = $("sensOutbreakFreq");
    el.sensTable = $("sensTable");
    el.sensCaption = $("sensCaption");
    el.sensVHint = $("sensVHint");
    el.sensGHint = $("sensGHint");
    el.sensFHint = $("sensFHint");
    el.sensRunHint = $("sensRunHint");

    el.copilotTitle = $("copilotTitle");
    el.copilotIntro = $("copilotIntro");
    el.copilotHint = $("copilotHint");
    el.copilotBox = $("copilotBox");
    el.copilotStatusText = $("copilotStatusText");
    el.copilotStatusPill = $("copilotStatusPill");

    el.techTitle = $("techTitle");
    el.techBody = $("techBody");

    el.assumpBox = $("assumpBox");

    el.recalcBtn = $("recalcBtn");
    el.resetBtn = $("resetBtn");
    el.applyBtn = $("applyBtn");
    el.saveBtn = $("saveBtn");
    el.loadBtn = $("loadBtn");
    el.printBtn = $("printBtn");
    el.copySummaryBtn = $("copySummaryBtn");
    el.sensRunBtn = $("sensRunBtn");
    el.copilotGenBtn = $("copilotGenBtn");
    el.copilotCopyBtn = $("copilotCopyBtn");
    el.copilotCopyBtn2 = $("copilotCopyBtn2");
    el.copyCopilotTopBtn = $("copyCopilotTopBtn");
    el.themeToggleBtn = $("themeToggleBtn");

    el.tourBtn = $("tourBtn");
    el.tourOverlay = $("tourOverlay");
    el.tourPop = $("tourPop");
    el.tourTitle = $("tourTitle");
    el.tourBody = $("tourBody");
    el.tourStep = $("tourStep");
    el.tourClose = $("tourClose");
    el.tourPrev = $("tourPrev");
    el.tourNext = $("tourNext");

    el.recalcBtn.addEventListener("click", () => { run("Recalculate"); buildSensitivity(); });
    el.applyBtn.addEventListener("click", () => { run("Apply configuration"); buildSensitivity(); });

    el.resetBtn.addEventListener("click", () => {
      setDefaultsToUI();
      run("Reset to defaults");
      buildSensitivity();
      toast("Defaults applied.");
    });

    el.displayCurrency.addEventListener("change", () => { updateSettingsLog(); run("Currency changed"); buildSensitivity(); });
    el.inrPerUsd.addEventListener("change", () => { updateSettingsLog(); run("FX changed"); buildSensitivity(); });
    el.discountRate.addEventListener("change", () => { updateSettingsLog(); run("Discount rate changed"); buildSensitivity(); });
    el.discountOutbreak.addEventListener("change", () => { updateSettingsLog(); run("Discount outbreak changed"); buildSensitivity(); });

    el.saveBtn.addEventListener("click", saveScenario);
    el.loadBtn.addEventListener("click", loadScenario);

    el.printBtn.addEventListener("click", () => window.print());

    el.copySummaryBtn.addEventListener("click", async () => {
      const s = state.last || compute();
      if (!s.ok) return;
      const txt =
        `Tier: ${state.epi.tiers[s.tierKey]?.label || s.tierKey}\n` +
        `Cohorts: ${s.numCohorts}\n` +
        `Trainees per cohort: ${s.traineesPerCohort}\n` +
        `Planning years: ${s.planningYears}\n` +
        `Total cost: ${money(s.totals.totalCost)}\n` +
        `Total benefit: ${money(s.totals.totalBenefit)}\n` +
        `Net benefit: ${money(s.totals.netBenefit)}\n` +
        `BCR: ${Number.isFinite(s.totals.bcr) ? fmtNum(s.totals.bcr, 2) : "—"}`;
      const ok = await copyText(txt);
      toast(ok ? "Summary copied." : "Copy failed.");
    });

    el.sensRunBtn.addEventListener("click", () => { buildSensitivity(); toast("Sensitivity updated."); });

    function genCopilot() {
      const pkg = buildCopilotPackage();
      el.copilotBox.value = pkg;
      el.copilotStatusText.textContent = pkg ? "Package generated." : "Not generated.";
      el.copilotStatusPill.textContent = pkg ? "Ready" : "Idle";
    }

    el.copilotGenBtn.addEventListener("click", () => { genCopilot(); toast("Copilot package generated."); });

    async function copyCopilot() {
      if (!el.copilotBox.value) genCopilot();
      const ok = await copyText(el.copilotBox.value || "");
      toast(ok ? "Package copied." : "Copy failed.");
    }

    el.copilotCopyBtn.addEventListener("click", copyCopilot);
    el.copilotCopyBtn2.addEventListener("click", copyCopilot);
    el.copyCopilotTopBtn.addEventListener("click", copyCopilot);

    el.themeToggleBtn.addEventListener("click", () => {
      const isDark = document.body.getAttribute("data-theme") === "dark";
      if (isDark) document.body.removeAttribute("data-theme");
      else document.body.setAttribute("data-theme", "dark");
    });

    window.addEventListener("resize", () => {
      const s = state.last;
      if (s?.ok) drawChart(s.totals.totalCost, s.totals.totalBenefit);
    });
  }

  async function init() {
    wire();
    setupTooltips();

    try {
      setStatus("Loading data", "soft");
      state.content = await loadJson(FILES.content);
      state.epi = await loadJson(FILES.epi);
      state.cost = await loadJson(FILES.cost);

      buildTabs();
      applyContent();
      buildAttrTable();
      setDefaultsToUI();

      setStatus("Data loaded", "primary");
      toast("Data loaded.");

      run("Initial load");
      buildSensitivity();
      setupTour();
    } catch (e) {
      setStatus("Data not loaded", "outline");
      el.assumpBox.textContent =
        `Data load failed.\n\n${String(e?.message || e)}\n\n` +
        `Check that these files exist in the same folder as index.html:\n` +
        `${FILES.content}\n${FILES.epi}\n${FILES.cost}\n\n` +
        `If you opened index.html directly as a file, use a local server or GitHub Pages so fetch() works.`;
      toast("Failed to load JSON.");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
