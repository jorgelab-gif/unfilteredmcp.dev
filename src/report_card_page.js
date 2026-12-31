// Static MCP Report Card renderer. Data is bundled; this route does not query D1.
import REPORT from "./report_card_data.js";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const VERT_LABEL = {
  "adult-commerce": { en: "Adult Commerce", es: "Comercio Adulto" },
  "adult-hardware": { en: "Adult Hardware", es: "Hardware Adulto" },
  "adult-media": { en: "Adult Media", es: "Contenido Adulto" },
  igaming: { en: "iGaming", es: "iGaming" },
  cannabis: { en: "Cannabis", es: "Cannabis" },
  "unfiltered-ai": { en: "Unfiltered AI", es: "IA sin filtros" },
  "top-remote": { en: "Top Remote", es: "Top remoto" },
};

const CRIT_ORDER = ["health", "protocol", "auth", "maintenance", "docs"];

const EXTRA_CSS = `
.rc-ticker{border-bottom:1px solid var(--border);background:var(--surface);font-size:.86rem}
.rc-ticker-track{display:flex;gap:10px 22px;flex-wrap:wrap;padding:8px 20px;max-width:1160px;margin:0 auto}
.rc-ticker span{color:var(--muted)}
.rc-ticker strong{color:var(--text)}
@keyframes rcscroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.rc-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:8px 0 16px}
.rc-kpi{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px}
.rc-kpi .n{font-size:1.7rem;font-weight:800;letter-spacing:-0.03em}
.rc-kpi .l{color:var(--muted);font-size:.84rem}
.rc-formula{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;color:var(--muted);font-size:.9rem;margin-bottom:16px}
.rc-formula strong{color:var(--text)}
.rc-tabs,.rc-quick{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.rc-tabs button,.rc-quick button{padding:6px 12px;border-radius:999px;background:var(--surface);border:1px solid var(--border);color:var(--muted);font-size:.85rem;font-weight:600;cursor:pointer}
.rc-tabs button.on,.rc-quick button.on{border-color:var(--accent2);color:var(--text);background:var(--surface2)}
.rc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px;padding-bottom:24px}
.rc-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:16px;display:flex;flex-direction:column;gap:10px}
.rc-card.lead{border-color:var(--nsfw)}
.rc-top{display:flex;gap:14px;align-items:flex-start}
.rc-grade{font-size:2.3rem;font-weight:850;letter-spacing:-0.04em;line-height:1;min-width:64px}
.rc-grade.gA{color:var(--accent)}
.rc-grade.gB{color:var(--accent2)}
.rc-grade.gC{color:var(--warn)}
.rc-grade.gD,.rc-grade.gF{color:var(--nsfw)}
.rc-name{font-weight:750;font-size:1.02rem;word-break:break-word}
.rc-score{color:var(--muted);font-size:.86rem}
.rc-bar{display:grid;grid-template-columns:1fr 72px 36px;gap:8px;align-items:center;font-size:.78rem;color:var(--muted)}
.rc-track{height:7px;background:var(--surface2);border-radius:99px;overflow:hidden}
.rc-fill{height:100%;background:var(--accent2);border-radius:99px}
.rc-gap{background:color-mix(in srgb,var(--warn) 12%,var(--surface));border:1px solid color-mix(in srgb,var(--warn) 35%,transparent);border-radius:8px;padding:8px 10px;font-size:.84rem}
.rc-gap b{color:var(--warn)}
.rc-badge1{display:inline-block;background:var(--nsfw);color:#fff;border-radius:999px;padding:2px 8px;font-size:.74rem;font-weight:700}
.rc-meta{display:flex;gap:6px;flex-wrap:wrap}
.rc-embed{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.72rem;color:var(--muted);word-break:break-all}
.rc-count{color:var(--muted);font-size:.86rem;margin:4px 0 10px}
@media(max-width:800px){.rc-kpis{grid-template-columns:repeat(2,1fr)}}
`;

function gradeClass(g) {
  if (!g) return "gF";
  if (g[0] === "A") return "gA";
  if (g[0] === "B") return "gB";
  if (g[0] === "C") return "gC";
  if (g[0] === "D") return "gD";
  return "gF";
}

function cardHtml(s, lang) {
  const es = lang === "es";
  const vert = VERT_LABEL[s.vertical] ? VERT_LABEL[s.vertical][es ? "es" : "en"] : s.vertical;
  const badge = es ? s.badge_es : s.badge;
  const gap = es ? s.biggest_gap_es : s.biggest_gap_en;
  const bars = CRIT_ORDER.map((k) => {
    const c = s.criteria[k];
    const label = es ? c.label_es : c.label_en;
    const pct = Math.max(0, Math.min(100, (c.score_10 / 10) * 100));
    return `<div class="rc-bar"><span>${esc(label)}</span><span class="rc-track"><span class="rc-fill" style="width:${pct}%"></span></span><span>${esc(c.score_10)}/10</span></div>`;
  }).join("");
  const href = s.directory_published ? (es ? s.directory_url_es : s.directory_url) : (s.repo_url || s.remote_url || "");
  const linkLabel = s.directory_published
    ? (es ? "Ver ficha" : "View listing")
    : (es ? "Fuente original" : "Original source");
  const probe = s.probe || {};
  const bits = [];
  if (probe.http_status != null) bits.push("HTTP " + probe.http_status);
  if (probe.latency_ms != null) bits.push(probe.latency_ms + " ms");
  if (probe.tools_count != null) bits.push((es ? "tools " : "tools ") + probe.tools_count);
  if (s.stars) bits.push(s.stars + "★");
  const embed = (s.grade === "A" || s.grade === "A+")
    ? `<div class="rc-embed">${esc(es ? "Insignia: " : "Badge: ")}UnfilteredMCP Report Card · ${esc(s.name)} · ${esc(s.grade)} ${esc(s.score)}/100</div>`
    : "";
  return `<article class="rc-card${badge ? " lead" : ""}" data-vertical="${esc(s.vertical)}" data-cohort="${esc(s.cohort)}" data-streamable="${s.flags.streamable_http ? 1 : 0}" data-oauth="${s.flags.oauth_or_none ? 1 : 0}" data-ann="${s.flags.tool_annotations ? 1 : 0}" data-alive="${s.flags.alive ? 1 : 0}">
    <div class="rc-top">
      <div class="rc-grade ${gradeClass(s.grade)}">${esc(s.grade)}</div>
      <div>
        <div class="rc-name">${esc(s.name)}</div>
        <div class="rc-score">${esc(s.score)}/100 · ${esc(vert)}</div>
        ${badge ? `<div style="margin-top:6px"><span class="rc-badge1">${esc(badge)}</span></div>` : ""}
      </div>
    </div>
    <div>${bars}</div>
    <div class="rc-gap"><b>${es ? "Mayor punto flojo" : "Biggest gap"}:</b> ${esc(gap)}</div>
    <div class="rc-meta">${bits.map((b) => `<span class="badge">${esc(b)}</span>`).join("")}</div>
    ${s.remote_url ? `<div class="rc-embed">${esc(s.remote_url)}</div>` : ""}
    ${href ? `<a href="${esc(href)}"${s.directory_published ? "" : ' target="_blank" rel="noopener"' }>${esc(linkLabel)} →</a>` : ""}
    ${embed}
  </article>`;
}

function tickerHtml(lang) {
  const es = lang === "es";
  const leaders = REPORT.summary.leaders || {};
  const picks = [];
  const sexc = (REPORT.servers || []).find((s) => s.slug === "sexcalofrios");
  if (sexc) picks.push(`${sexc.name} ${sexc.grade} ${sexc.score}/100`);
  const sweet = (REPORT.servers || []).find((s) => (s.name || "").toLowerCase() === "sweet potato guide" && s.cohort === "nsfw");
  if (sweet) picks.push(`${sweet.name} ${sweet.grade} ${sweet.score}/100`);
  for (const key of ["adult-commerce", "adult-hardware", "adult-media", "igaming", "cannabis", "unfiltered-ai", "top-remote"]) {
    const L = leaders[key];
    if (!L) continue;
    const badge = es ? L.badge_es : L.badge;
    picks.push(`${badge}: ${L.name} ${L.grade}`);
  }
  const seq = picks.map((p) => `<span><strong>${esc(p)}</strong></span>`).join("");
  return `<div class="rc-ticker"><div class="rc-ticker-track">${seq}</div></div>`;
}

export function renderReportCardBody(lang) {
  const es = lang === "es";
  const sum = REPORT.summary;
  const tabs = [
    ["all", es ? "Todos" : "All"],
    ["adult-commerce", es ? "Comercio Adulto" : "Adult Commerce"],
    ["adult-hardware", es ? "Hardware Adulto" : "Adult Hardware"],
    ["adult-media", es ? "Contenido Adulto" : "Adult Media"],
    ["igaming", "iGaming"],
    ["cannabis", "Cannabis"],
    ["unfiltered-ai", es ? "IA sin filtros" : "Unfiltered AI"],
    ["top-remote", es ? "Top remoto" : "Top Remote"],
  ];
  const quick = [
    ["streamable", "Streamable HTTP"],
    ["oauth", es ? "OAuth / Sin auth" : "OAuth / No auth"],
    ["ann", "Tool Annotations"],
    ["alive", es ? "Solo vivos" : "Alive only"],
  ];
  const cards = (REPORT.servers || []).map((s) => cardHtml(s, lang)).join("\n");
  return `${tickerHtml(lang)}
<section class="hero">
  <h1>${es ? "MCP Report Card" : "MCP Report Card"}</h1>
  <p class="lead">${es
    ? "Notas de A+ a F para verticales NSFW y el top remoto, según cinco criterios objetivos. <a href='#metodologia'>Cómo se mide</a>."
    : "A+ to F grades for NSFW verticals and the top remote servers, based on five objective criteria. <a href='#methodology'>How it is measured</a>."}</p>
  <div class="rc-kpis">
    <div class="rc-kpi"><div class="n">${esc(sum.total_evaluated)}</div><div class="l">${es ? "Evaluados" : "Evaluated"}</div></div>
    <div class="rc-kpi"><div class="n">${esc(sum.average_score)}</div><div class="l">${es ? "Nota media /100" : "Average /100"}</div></div>
    <div class="rc-kpi"><div class="n">${esc(sum.count_a_or_aplus)}</div><div class="l">${es ? "Notas A / A+" : "A / A+ grades"}</div></div>
    <div class="rc-kpi"><div class="n">${esc(sum.count_c_to_f)}</div><div class="l">${es ? "Notas C+ a F" : "C+ to F grades"}</div></div>
  </div>
  <div class="rc-formula" id="${es ? "metodologia" : "methodology"}"><strong>${es ? "Metodología." : "Methodology."}</strong> ${es
    ? "Cada servidor se puntúa de 0 a 100 con cinco criterios objetivos de 20 puntos: <b>Salud y latencia</b> (si el endpoint responde y en cuánto tiempo), <b>Protocolo MCP</b> (transporte moderno, initialize y tools/list válidos, herramientas etiquetadas), <b>Auth y seguridad</b> (HTTPS, autenticación declarada u observada, fuente verificable), <b>Mantenimiento y adopción</b> (actividad reciente, estrellas, fuentes, repositorio) y <b>Documentación y descubrimiento</b> (descripciones, enlaces y metadatos). Notas: A+ ≥ 92, A 85–91, A- 80–84, B+ 75–79, B 70–74, B- 65–69, C+ 60–64, C 50–59, D 40–49, F &lt; 40. Las barras se muestran sobre 10. El «mayor punto flojo» es el criterio con menos puntos."
    : "Each server is scored from 0 to 100 across five objective criteria worth 20 points each: <b>Health &amp; latency</b> (whether the endpoint responds, and how fast), <b>MCP protocol</b> (modern transport, valid initialize and tools/list, labeled tools), <b>Auth &amp; security</b> (HTTPS, declared or observed authentication, verifiable source), <b>Maintenance &amp; adoption</b> (recent activity, stars, sources, repository) and <b>Docs &amp; discovery</b> (descriptions, links and metadata). Grades: A+ ≥ 92, A 85–91, A- 80–84, B+ 75–79, B 70–74, B- 65–69, C+ 60–64, C 50–59, D 40–49, F &lt; 40. Bars are shown out of 10. The “biggest gap” is the lowest-scoring criterion."}</div>
  <div class="rc-tabs" role="tablist">
    ${tabs.map(([id, label], i) => `<button type="button" data-tab="${id}" class="${i === 0 ? "on" : ""}">${esc(label)}</button>`).join("")}
  </div>
  <div class="rc-quick">
    ${quick.map(([id, label]) => `<button type="button" data-quick="${id}">${esc(label)}</button>`).join("")}
  </div>
  <div class="rc-count" id="rc-count"></div>
  <div class="rc-grid" id="rc-grid">${cards}</div>
</section>
<script>
(function(){
  var tab="all";
  var quick={streamable:false,oauth:false,ann:false,alive:false};
  var cards=[].slice.call(document.querySelectorAll("#rc-grid .rc-card"));
  function apply(){
    var n=0;
    cards.forEach(function(c){
      var ok=true;
      var v=c.getAttribute("data-vertical");
      var cohort=c.getAttribute("data-cohort");
      if(tab==="top-remote") ok = cohort==="top-remote";
      else if(tab!=="all") ok = cohort==="nsfw" && v===tab;
      if(quick.streamable && c.getAttribute("data-streamable")!=="1") ok=false;
      if(quick.oauth && c.getAttribute("data-oauth")!=="1") ok=false;
      if(quick.ann && c.getAttribute("data-ann")!=="1") ok=false;
      if(quick.alive && c.getAttribute("data-alive")!=="1") ok=false;
      c.style.display = ok ? "" : "none";
      if(ok) n++;
    });
    var el=document.getElementById("rc-count");
    if(el) el.textContent = n + (document.documentElement.lang==="es" ? " servidores" : " servers");
  }
  document.querySelectorAll("[data-tab]").forEach(function(b){
    b.addEventListener("click", function(){
      tab=b.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach(function(x){ x.classList.toggle("on", x===b); });
      apply();
    });
  });
  document.querySelectorAll("[data-quick]").forEach(function(b){
    b.addEventListener("click", function(){
      var k=b.getAttribute("data-quick");
      quick[k]=!quick[k];
      b.classList.toggle("on", quick[k]);
      apply();
    });
  });
  apply();
})();
</script>`;
}

export function reportCardExtraCss() {
  return EXTRA_CSS;
}

export function reportCardMeta(lang) {
  const es = lang === "es";
  return {
    title: es ? "MCP Report Card — UnfilteredMCP" : "MCP Report Card — UnfilteredMCP",
    description: es
      ? "Notas deterministas A+ a F de servidores MCP en verticales NSFW y top remoto."
      : "Deterministic A+ to F grades for MCP servers in NSFW verticals and the top remote set.",
    pathEn: "/report-card/",
    pathEs: "/es/report-card/",
  };
}
