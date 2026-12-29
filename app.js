const COLORS = {
  forest: "#2B5441",
  ochre: "#B07A2E",
  terracotta: "#A64B2A",
  slate: "#647075",
  ink: "#1F2421",
  rule: "#DDD7CB",
};

let appData = null;
let riskChart = null;

async function init() {
  const [dataRes, creditsRes, sqlRes] = await Promise.all([
    fetch("./data/summary_metrics.json"),
    fetch("./assets/credits.json"),
    fetch("./analysis.sql"),
  ]);
  appData = await dataRes.json();
  const credits = await creditsRes.json();
  const sqlText = await sqlRes.text();

  document.getElementById("sqlCode").textContent = sqlText;
  renderCredits(credits);
  renderRiskCategoryChart("All");
  renderUkadChart();
  renderAasChart();
  renderSubstanceTable();
  renderCreatorTable("All");
  renderTimeline();
  bindControls();
}

function renderRiskCategoryChart(selectedCat) {
  const rows = appData.substance_risk_matrix.filter(
    (r) => selectedCat === "All" || r.category === selectedCat
  );
  document.getElementById("matrixCount").textContent = String(rows.length);

  const cats = ["Softmaxxing", "Extreme Non-Drug", "Unregulated / Off-Label Drugs"];
  const activeCats = selectedCat === "All" ? cats : [selectedCat];
  const avgs = activeCats.map((c) => {
    const sub = rows.filter((r) => r.category === c);
    return sub.length
      ? Number((sub.reduce((s, x) => s + x.risk_tier, 0) / sub.length).toFixed(2))
      : 0;
  });
  const bg = activeCats.map((c) =>
    c === "Softmaxxing"
      ? COLORS.forest
      : c === "Extreme Non-Drug"
      ? COLORS.ochre
      : COLORS.terracotta
  );

  const ctx = document.getElementById("riskCategoryChart").getContext("2d");
  if (riskChart) riskChart.destroy();
  riskChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: activeCats,
      datasets: [
        {
          label: "Average Risk Tier (1–5)",
          data: avgs,
          backgroundColor: bg,
          barThickness: 38,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 0, max: 5, ticks: { stepSize: 1 } },
        x: { grid: { display: false } },
      },
    },
  });
}

function renderUkadChart() {
  const ctx = document.getElementById("ukadChart").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: [
        "Lifetime purchase (All)",
        "Lifetime purchase (Male)",
        "Lifetime purchase (Female)",
        "Past-year purchase",
        "Past-month purchase",
        "Weekly+ ad exposure",
        "Unaware of health risks",
        "Parents: no confidence",
      ],
      datasets: [
        {
          label: "% of respondents",
          data: [33.0, 39.0, 29.0, 20.0, 6.7, 29.0, 25.0, 43.0],
          backgroundColor: [
            COLORS.terracotta,
            COLORS.terracotta,
            COLORS.ochre,
            COLORS.terracotta,
            COLORS.ochre,
            COLORS.slate,
            COLORS.slate,
            COLORS.ink,
          ],
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { min: 0, max: 50, ticks: { callback: (v) => v + "%" } },
        y: { grid: { display: false } },
      },
    },
  });
}

function renderAasChart() {
  const ctx = document.getElementById("aasChart").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: [
        "Global (Sagoe 2014)",
        "US YRBS (PMC9762502)",
        "Canada (PMC10571510)",
      ],
      datasets: [
        {
          label: "All",
          data: [3.3, 2.98, 1.6],
          backgroundColor: COLORS.slate,
        },
        {
          label: "Male / Boys",
          data: [6.4, 3.46, null],
          backgroundColor: COLORS.terracotta,
        },
        {
          label: "Female / Girls",
          data: [1.6, 2.41, null],
          backgroundColor: COLORS.ochre,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: {
        y: { min: 0, max: 7.5, ticks: { callback: (v) => v + "%" } },
        x: { grid: { display: false } },
      },
    },
  });
}

function renderSubstanceTable() {
  const q = document.getElementById("substanceSearch").value.trim().toLowerCase();
  const sort = document.getElementById("substanceSort").value;
  let rows = [...appData.substance_risk_matrix];

  if (q) {
    rows = rows.filter((r) =>
      [r.practice, r.category, r.evidence_status, r.primary_documented_risks, r.organ_system, r.source]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }
  if (sort === "tier_desc") rows.sort((a, b) => b.risk_tier - a.risk_tier || a.practice.localeCompare(b.practice));
  else if (sort === "tier_asc") rows.sort((a, b) => a.risk_tier - b.risk_tier || a.practice.localeCompare(b.practice));
  else rows.sort((a, b) => a.practice.localeCompare(b.practice));

  const tbody = document.getElementById("substanceTbody");
  tbody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.practice)}</strong></td>
        <td>${escapeHtml(r.category)}</td>
        <td>${escapeHtml(r.evidence_status)}<br><small style="color:#58605B">${escapeHtml(r.legal_status_summary)}</small></td>
        <td>${escapeHtml(r.primary_documented_risks)}</td>
        <td class="num"><span class="tier-pill tier-${r.risk_tier}">Tier ${r.risk_tier}</span></td>
        <td>${escapeHtml(r.source)}</td>
      </tr>`
    )
    .join("");
}

function renderCreatorTable(filter) {
  let rows = [...appData.creator_ecosystem];
  if (filter === "Global") rows = rows.filter((r) => r.region.includes("Global"));
  else if (filter === "India") rows = rows.filter((r) => r.region === "India");
  else if (filter === "Course Funnel") rows = rows.filter((r) => r.primary_tier === "Course Funnel");

  document.getElementById("creatorTbody").innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><a href="${escapeHtml(r.reference_url)}" target="_blank" rel="noopener"><strong>${escapeHtml(r.creator)}</strong></a></td>
        <td>${escapeHtml(r.handle_or_alias)}</td>
        <td>${escapeHtml(r.region)}</td>
        <td>${escapeHtml(r.primary_tier)}</td>
        <td>${escapeHtml(r.monetization_model)}</td>
        <td>${escapeHtml(r.content_focus)}<br><small style="color:#58605B">${escapeHtml(r.notable_context)}</small></td>
      </tr>`
    )
    .join("");
}

function renderTimeline() {
  const verified = appData.documented_incidents_2026.filter((i) => i.status === "verified");
  document.getElementById("timelineList").innerHTML = verified
    .map(
      (i) => `
      <div class="timeline-row">
        <div class="timeline-date">${escapeHtml(i.event_date)}</div>
        <div class="timeline-body">
          <strong>${escapeHtml(i.entity)}</strong>
          <p>${escapeHtml(i.summary)}</p>
          <div class="timeline-meta">${escapeHtml(i.category)} · ${escapeHtml(i.source_note)}</div>
        </div>
      </div>`
    )
    .join("");
}

function renderCredits(credits) {
  const el = document.getElementById("creditsList");
  el.innerHTML =
    "<ul>" +
    credits
      .map(
        (c) =>
          `<li><a href="${escapeHtml(c.source_url)}" target="_blank" rel="noopener">${escapeHtml(c.title)}</a> — ${escapeHtml(c.author)} (${escapeHtml(c.license)}, ${c.size_kb} KB)</li>`
      )
      .join("") +
    "</ul>";
}

function bindControls() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderRiskCategoryChart(btn.dataset.cat);
    });
  });

  document.querySelectorAll(".creator-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".creator-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCreatorTable(btn.dataset.region);
    });
  });

  document.getElementById("substanceSearch").addEventListener("input", renderSubstanceTable);
  document.getElementById("substanceSort").addEventListener("change", renderSubstanceTable);

  document.getElementById("copySqlBtn").addEventListener("click", async () => {
    const sql = document.getElementById("sqlCode").textContent;
    await navigator.clipboard.writeText(sql);
    const btn = document.getElementById("copySqlBtn");
    btn.textContent = "Copied";
    setTimeout(() => (btn.textContent = "Copy SQL"), 1600);
  });
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

document.addEventListener("DOMContentLoaded", init);
