const SOURCES = [
  {
    id: "standaard-be",
    name: "De Standaard",
    origin: "België",
    region: "belgium",
    url: "https://www.standaard.be/rss/",
    feedUse: "title-only",
  },
  {
    id: "npr-us",
    name: "NPR News",
    origin: "Verenigde Staten",
    region: "usa",
    url: "https://feeds.npr.org/1001/rss.xml",
    feedUse: "description",
  },
  {
    id: "guardian-europe",
    name: "The Guardian · Europe",
    origin: "Verenigd Koninkrijk",
    region: "europe",
    url: "https://www.theguardian.com/world/europe-news/rss",
    feedUse: "description",
  },
  {
    id: "guardian-us",
    name: "The Guardian · US",
    origin: "Verenigd Koninkrijk",
    region: "usa",
    url: "https://www.theguardian.com/us-news/rss",
    feedUse: "description",
  },
  {
    id: "guardian-world",
    name: "The Guardian · World",
    origin: "Verenigd Koninkrijk",
    region: "world",
    url: "https://www.theguardian.com/world/rss",
    feedUse: "description",
  },
  {
    id: "nos-politics",
    name: "NOS · Politiek",
    origin: "Nederland",
    region: "europe",
    url: "https://feeds.nos.nl/nosnieuwspolitiek",
    feedUse: "title-only",
    europeSectionFallback: "netherlands",
  },
  {
    id: "nos-abroad",
    name: "NOS · Buitenland",
    origin: "Nederland",
    region: "world",
    url: "https://feeds.nos.nl/nosnieuwsbuitenland",
    feedUse: "title-only",
  },
  {
    id: "tagesschau-abroad",
    name: "tagesschau.de · Ausland",
    origin: "Duitsland",
    region: "world",
    url: "https://www.tagesschau.de/ausland/index~rss2.xml",
    feedUse: "title-only",
  },
  {
    id: "euronews-europe",
    name: "Euronews · EU-nieuws",
    origin: "Frankrijk",
    region: "europe",
    url: "https://www.euronews.com/rss?format=mrss&level=theme&name=european-union",
    feedUse: "title-only",
  },
  {
    id: "euronews-world",
    name: "Euronews · Wereld",
    origin: "Frankrijk",
    region: "world",
    url: "https://www.euronews.com/rss?format=mrss&level=theme&name=news",
    feedUse: "title-only",
  },
  {
    id: "politico-europe",
    name: "POLITICO Europe",
    origin: "België",
    region: "europe",
    url: "https://www.politico.eu/feed/",
    feedUse: "title-only",
  },
  {
    id: "politico-us",
    name: "POLITICO US",
    origin: "Verenigde Staten",
    region: "usa",
    url: "https://rss.politico.com/politics-news.xml",
    feedUse: "title-only",
  },
  {
    id: "vrt-nws",
    name: "VRT NWS",
    origin: "België",
    region: "belgium",
    url: "https://www.vrt.be/vrtnws/nl.rss.articles.xml",
    feedUse: "title-only",
  },
];

const PAGE = `<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#f6f7f5">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="Nieuwsbrief">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <title>Nieuwsbrief — jouw nieuws in context</title>
  <style>
    :root {
      color-scheme: light;
      --paper: #f6f7f5;
      --white: #fff;
      --ink: #17212b;
      --muted: #64707b;
      --line: #e2e7e5;
      --green: #2f6556;
      --green-light: #e8f0ed;
      --amber: #9c5e17;
      --amber-light: #fff4e3;
      font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    html { background: var(--paper); scroll-behavior: smooth; }
    body { margin: 0; color: var(--ink); background: var(--paper); -webkit-font-smoothing: antialiased; }
    button, a { font: inherit; }
    button { color: inherit; }
    .shell { max-width: 1180px; margin: 0 auto; padding: 28px 28px 72px; }
    .masthead { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; padding: 3px 0 24px; border-bottom: 1px solid var(--line); }
    .brand { display: flex; gap: 13px; align-items: center; }
    .brand-mark { width: 42px; height: 42px; display: grid; place-items: center; color: white; background: var(--green); border-radius: 14px; font-family: Georgia, serif; font-weight: 700; font-size: 20px; }
    .eyebrow { margin: 0 0 3px; color: var(--green); font-size: 12px; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; }
    h1 { margin: 0; font-family: Georgia, "Times New Roman", serif; font-weight: 600; font-size: clamp(25px, 4vw, 36px); letter-spacing: -.025em; line-height: 1.12; }
    .private-note { display: flex; align-items: center; gap: 7px; color: var(--muted); font-size: 13px; white-space: nowrap; }
    .lock { width: 8px; height: 8px; border-radius: 50%; background: #4a806f; box-shadow: 0 0 0 3px #e4efea; }
    .intro { display: flex; align-items: end; justify-content: space-between; gap: 24px; padding: 24px 0 19px; }
    .intro p { max-width: 650px; margin: 0; color: #4d5962; font-size: 15px; }
    .update-box { display: flex; align-items: center; gap: 12px; }
    .update-time { min-width: 130px; text-align: right; color: var(--muted); font-size: 12px; }
    .update-time strong { display: block; color: var(--ink); font-size: 13px; font-weight: 650; }
    .refresh { border: 1px solid #cdd8d3; border-radius: 10px; background: var(--white); padding: 9px 13px; cursor: pointer; font-size: 14px; font-weight: 650; }
    .refresh:hover { border-color: var(--green); color: var(--green); }
    .refresh:disabled { opacity: .58; cursor: wait; }
    .region-nav { display: flex; gap: 8px; overflow-x: auto; padding: 3px 0 18px; scrollbar-width: none; }
    .region-nav::-webkit-scrollbar { display: none; }
    .region-tab { flex: 0 0 auto; border: 1px solid var(--line); border-radius: 999px; background: transparent; padding: 9px 16px; cursor: pointer; color: #53606a; font-size: 14px; font-weight: 650; }
    .region-tab[aria-selected="true"] { color: white; border-color: var(--green); background: var(--green); }
    .europe-nav { display: flex; gap: 7px; overflow-x: auto; margin: -7px 0 16px; padding: 2px 0 7px; scrollbar-width: thin; }
    .europe-tab { flex: 0 0 auto; border: 1px solid var(--line); border-radius: 999px; background: var(--white); padding: 7px 11px; cursor: pointer; color: #53605a; font-size: 12px; font-weight: 650; }
    .europe-tab[aria-pressed="true"] { border-color: #9bb9ad; color: #285447; background: var(--green-light); }
    .state-line { min-height: 35px; display: flex; align-items: center; gap: 8px; margin: 0 0 13px; color: var(--muted); font-size: 13px; }
    .state-dot { width: 7px; height: 7px; flex: 0 0 auto; border-radius: 50%; background: #4c846f; }
    .state-line.warning .state-dot { background: #c47b25; }
    .state-line.error .state-dot { background: #a83b31; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 274px; align-items: start; gap: 24px; }
    .section-heading { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin: 0 0 13px; }
    .section-heading h2 { margin: 0; font: 600 23px/1.2 Georgia, "Times New Roman", serif; }
    .count { color: var(--muted); font-size: 13px; }
    .stories { display: grid; gap: 12px; }
    .story { overflow: hidden; border: 1px solid var(--line); border-radius: 16px; background: var(--white); }
    .story-top { padding: 18px 20px 14px; }
    .story-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; margin-bottom: 10px; }
    .tag { display: inline-flex; align-items: center; border-radius: 999px; background: #f0f3f2; padding: 3px 9px; color: #46534e; font-size: 12px; font-weight: 650; }
    .tag.politics { background: var(--green-light); color: #285447; }
    .tag.multiple { background: var(--amber-light); color: #875014; }
    .story h3 { margin: 0; font-size: 18px; line-height: 1.33; font-weight: 700; letter-spacing: -.012em; }
    .story h3 a { color: var(--ink); text-decoration: none; }
    .story h3 a:hover { color: var(--green); text-decoration: underline; text-underline-offset: 3px; }
    .summary-wrap { margin-top: 11px; }
    .summary-label { margin: 0 0 3px; color: var(--green); font-size: 11px; font-weight: 750; letter-spacing: .08em; text-transform: uppercase; }
    .summary { margin: 0; color: #49555e; font-size: 14px; line-height: 1.5; }
    .summary-source { display: inline-block; margin-top: 4px; color: var(--muted); font-size: 12px; }
    .story h3 .summary-trigger { display: inline; border: 0; padding: 0; color: var(--ink); background: transparent; text-align: left; font: inherit; font-weight: inherit; line-height: inherit; cursor: pointer; }
    .story h3 .summary-trigger:hover { color: var(--green); text-decoration: underline; text-underline-offset: 3px; }
    .story h3 .summary-trigger:focus-visible { outline: 2px solid var(--green); outline-offset: 3px; border-radius: 2px; }
    .original-link { display: inline-block; margin-top: 6px; color: #2f5c50; font-size: 12px; font-weight: 650; text-decoration: none; }
    .original-link:hover { text-decoration: underline; text-underline-offset: 3px; }
    .article-summary { margin-top: 12px; border-left: 3px solid var(--green); border-radius: 0 9px 9px 0; background: #f3f7f5; padding: 11px 13px; }
    .article-summary[hidden] { display: none; }
    .article-summary p { margin: 0; }
    .article-summary .summary-label { margin-bottom: 5px; }
    .article-summary .summary-copy { color: #35433d; font-size: 14px; line-height: 1.55; white-space: pre-line; }
    .article-summary .summary-origin { margin-top: 7px; color: var(--muted); font-size: 12px; }
    .article-summary .summary-error { color: #8b352d; font-size: 13px; }
    .summary-disclosure { margin-top: 8px; color: var(--muted); font-size: 11px; line-height: 1.45; }
    .no-summary { margin: 10px 0 0; color: #75808a; font-size: 13px; }
    .article-list { border-top: 1px solid var(--line); padding: 4px 20px; }
    .article-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 12px; padding: 10px 0; }
    .article-row + .article-row { border-top: 1px solid #edf0ef; }
    .source-link { color: #2f5c50; font-size: 14px; font-weight: 700; text-decoration: none; }
    .source-link:hover { text-decoration: underline; text-underline-offset: 3px; }
    .source-meta { display: block; margin-top: 1px; color: var(--muted); font-size: 12px; font-weight: 450; }
    time { color: var(--muted); font-size: 12px; white-space: nowrap; }
    .empty { border: 1px dashed #cfd8d4; border-radius: 16px; padding: 36px 22px; background: #fbfcfb; color: var(--muted); text-align: center; }
    .empty strong { display: block; margin-bottom: 4px; color: var(--ink); font-size: 16px; }
    .side-card { margin-bottom: 14px; border: 1px solid var(--line); border-radius: 15px; background: var(--white); padding: 17px; }
    .side-card h2 { margin: 0 0 9px; font-size: 15px; letter-spacing: -.01em; }
    .side-card p { margin: 0; color: #59656e; font-size: 13px; line-height: 1.55; }
    .source-health { margin: 0; padding: 0; list-style: none; }
    .source-health li { display: grid; grid-template-columns: 8px 1fr auto; align-items: baseline; gap: 8px; padding: 6px 0; color: #4e5a63; font-size: 12px; }
    .source-links { margin: 0; padding: 0; list-style: none; }
    .source-links li + li { margin-top: 7px; }
    .source-links a { color: #2f5c50; font-size: 13px; font-weight: 650; text-decoration: none; }
    .source-links a:hover { text-decoration: underline; text-underline-offset: 3px; }
    .health-dot { width: 7px; height: 7px; display: inline-block; border-radius: 50%; background: #4b806c; }
    .health-dot.off { background: #c0792a; }
    .health-state { color: var(--muted); }
    .method { margin-top: 18px; border-top: 1px solid var(--line); padding-top: 16px; color: var(--muted); font-size: 12px; }
    .method summary { cursor: pointer; color: #3c5149; font-size: 13px; font-weight: 700; }
    .method p { max-width: 850px; margin: 9px 0 0; line-height: 1.55; }
    .footer { margin-top: 24px; color: #7a858d; font-size: 11px; line-height: 1.5; }
    @media (max-width: 800px) {
      .shell { padding: 18px 17px calc(38px + env(safe-area-inset-bottom)); }
      .masthead { padding-bottom: 19px; }
      .private-note { font-size: 0; }
      .private-note .lock { margin-top: 6px; }
      .intro { display: block; padding: 19px 0 15px; }
      .intro p { font-size: 14px; }
      .update-box { justify-content: space-between; margin-top: 15px; }
      .update-time { text-align: left; }
      .layout { grid-template-columns: 1fr; gap: 21px; }
      .side { display: grid; grid-template-columns: 1fr; }
      .region-nav { margin-right: -17px; padding-right: 17px; }
      .story-top { padding: 16px 16px 12px; }
      .story h3 { font-size: 17px; }
      .article-list { padding: 4px 16px; }
      .article-row { grid-template-columns: minmax(0, 1fr); gap: 2px; }
      time { font-size: 11px; }
    }
    @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } * { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
  </style>
</head>
<body>
  <main class="shell">
    <header class="masthead">
      <div class="brand"><div class="brand-mark" aria-hidden="true">N</div><div><p class="eyebrow">Jouw persoonlijke overzicht</p><h1>Nieuwsbrief</h1></div></div>
      <div class="private-note"><span class="lock" aria-hidden="true"></span>Alleen toegankelijk met jouw account</div>
    </header>
    <section class="intro" aria-label="Overzicht">
      <p>Belangrijke verhalen uit verschillende redacties, gerangschikt per regio. Tik op een kop voor een korte samenvatting; open de bron voor het volledige artikel en de context.</p>
      <div class="update-box"><div class="update-time" id="updated">Nog niet bijgewerkt<strong>—</strong></div><button class="refresh" id="refresh" type="button">Ververs nieuws</button></div>
    </section>
    <nav class="region-nav" aria-label="Nieuwsregio">
      <button class="region-tab" data-region="belgium" aria-selected="true">België</button>
      <button class="region-tab" data-region="europe" aria-selected="false">Europa</button>
      <button class="region-tab" data-region="usa" aria-selected="false">Verenigde Staten</button>
      <button class="region-tab" data-region="world" aria-selected="false">Wereld</button>
    </nav>
    <nav class="europe-nav" id="europe-nav" aria-label="Onderverdeling van Europees nieuws" hidden>
      <button class="europe-tab" data-europe-section="all" aria-pressed="true">Alle Europa</button>
      <button class="europe-tab" data-europe-section="netherlands" aria-pressed="false">Nederland</button>
      <button class="europe-tab" data-europe-section="germany" aria-pressed="false">Duitsland</button>
      <button class="europe-tab" data-europe-section="uk" aria-pressed="false">Verenigd Koninkrijk</button>
      <button class="europe-tab" data-europe-section="eu" aria-pressed="false">Europese Unie</button>
      <button class="europe-tab" data-europe-section="other" aria-pressed="false">Andere Europese landen</button>
    </nav>
    <p class="state-line" id="status" role="status" aria-live="polite"><span class="state-dot"></span><span>Nieuws wordt opgehaald…</span></p>
    <div class="layout">
      <section aria-labelledby="region-title">
        <div class="section-heading"><h2 id="region-title">België</h2><span class="count" id="story-count"></span></div>
        <div class="stories" id="stories"><div class="empty"><strong>Even geduld</strong>De eerste nieuwsfeeds worden opgehaald.</div></div>
      </section>
      <aside class="side">
        <section class="side-card"><h2>Samenvattingen</h2><p>Op jouw verzoek haalt de site de toegankelijke artikeltekst op en stuurt die naar Google Gemini. Bij gratis gebruik kan Google de inhoud gebruiken om producten te verbeteren. Betaal- en inlogmuren worden niet omzeild.</p></section>
        <section class="side-card"><h2>Bronnenstatus</h2><ul class="source-health" id="sources"><li>De feedstatus verschijnt na de eerste update.</li></ul></section>
        <section class="side-card"><h2>Uitgeverswebsites</h2><p>Open een uitgever om het volledige artikel en de context te lezen.</p><ul class="source-links" style="margin-top:10px"><li><a href="https://www.euronews.com/" target="_blank" rel="noopener noreferrer">Euronews</a></li><li><a href="https://www.politico.eu/" target="_blank" rel="noopener noreferrer">POLITICO Europe</a></li><li><a href="https://www.politico.com/" target="_blank" rel="noopener noreferrer">POLITICO US</a></li><li><a href="https://edition.cnn.com/" target="_blank" rel="noopener noreferrer">CNN · momenteel alleen als link</a></li><li><a href="https://www.vrt.be/vrtnws/nl/" target="_blank" rel="noopener noreferrer">VRT NWS</a></li></ul><p style="margin-top:9px">De koppen, publicatietijden en links van Euronews, POLITICO en VRT komen uit de RSS-feeds. CNN heeft momenteel geen actuele officiële RSS-feed die nieuwsberichten aanlevert.</p></section>
        <section class="side-card"><h2>Hoe de selectie werkt</h2><p>Meerdere bronnen over een vergelijkbare kop komen samen. Verhalen met meer verschillende bronnen en recentere publicaties staan eerder. Politiek wordt met herkenbare trefwoorden gemarkeerd; dat is geen oordeel over de kwaliteit of het belang.</p></section>
      </aside>
    </div>
    <details class="method"><summary>Regio, groepering en samenvattingen</summary><p>De regio gaat over het onderwerp van het bericht. De herkomst van de redactie staat er apart bij. We bepalen de regio met herkenbare woorden in de kop en, als de feed die mag tonen, de meegestuurde omschrijving. Een feedrubriek of URL-pad is de terugval als er geen duidelijke plek genoemd wordt. Binnen Europa delen herkenbare plaats- en instellingnamen berichten in bij Nederland, Duitsland, het Verenigd Koninkrijk, de Europese Unie of Andere Europese landen. Als een kop geen van die plekken noemt, kan ze bij de laatste groep terechtkomen. Dit is een eenvoudige woordcontrole en kan soms verkeerd uitpakken. Gelijke artikellinks worden ontdubbeld; verwante koppen van verschillende berichten worden met woordovereenkomst gegroepeerd. Dat kan verhalen missen of gebeurtenissen ten onrechte samenvoegen. Een samenvatting wordt pas gemaakt als je op een kop klikt. De site leest daarvoor de toegankelijke artikeltekst en stuurt die naar Gemini; bij gratis gebruik kan Google inhoud gebruiken om producten te verbeteren. Artikelen achter een betaalmuur of login worden niet geopend. Deze proef toont van Euronews, POLITICO, VRT NWS, NOS en tagesschau alleen de kop, publicatietijd, bron en link. CNN wordt rechtstreeks gelinkt zolang er geen actuele officiële RSS-feed beschikbaar is.</p></details>
    <p class="footer">De nieuwsfeeds verversen wanneer je deze pagina opent en daarna ongeveer elke 10 minuten zolang de pagina open is. De app ververst niet op de achtergrond wanneer je ze sluit. Artikels en eventuele betaalmuren blijven bij de oorspronkelijke uitgever.</p>
  </main>
  <script>
    const regionNames = {belgium: "België", europe: "Europa", usa: "Verenigde Staten", world: "Wereld"};
    const europeSectionNames = {all:"Alle Europa", netherlands:"Nederland", germany:"Duitsland", uk:"Verenigd Koninkrijk", eu:"Europese Unie", other:"Andere Europese landen"};
    let activeRegion = "belgium";
    let activeEuropeSection = "all";
    let latest = null;
    let updating = false;
    const summaryCache = new Map();
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const dateLabel = (iso) => { if (!iso) return "Tijdstip onbekend"; const d = new Date(iso); return Number.isNaN(+d) ? "Tijdstip onbekend" : new Intl.DateTimeFormat("nl-BE", {dateStyle:"medium", timeStyle:"short"}).format(d); };
    function render() {
      document.querySelectorAll(".region-tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.region === activeRegion)));
      document.getElementById("region-title").textContent = regionNames[activeRegion];
      const europeNav = document.getElementById("europe-nav");
      europeNav.hidden = activeRegion !== "europe";
      if (!latest) return;
      const regionGroups = latest.groups.filter(g => g.region === activeRegion);
      europeNav.querySelectorAll(".europe-tab").forEach(button => {
        const key = button.dataset.europeSection;
        const count = key === "all" ? regionGroups.length : regionGroups.filter(g => g.europeSection === key).length;
        button.textContent = europeSectionNames[key] + " · " + count;
        button.setAttribute("aria-pressed", String(key === activeEuropeSection));
      });
      const groups = activeRegion === "europe" && activeEuropeSection !== "all"
        ? regionGroups.filter(g => g.europeSection === activeEuropeSection)
        : regionGroups;
      document.getElementById("story-count").textContent = groups.length ? groups.length + " " + (groups.length === 1 ? "verhaal" : "verhalen") : "";
      const container = document.getElementById("stories");
      if (!groups.length) {
        container.innerHTML = '<div class="empty"><strong>Geen berichten gevonden</strong>De beschikbare feeds hebben op dit moment geen berichten in deze rubriek.</div>';
        return;
      }
      container.innerHTML = groups.map(group => {
        const primary = group.articles[0];
        const sources = [...new Set(group.articles.map(a => a.source))];
        const political = group.topics.includes("Politiek");
        const summaryLines = group.articles.filter(a => a.summary).slice(0, 2);
        const summaries = summaryLines.map(a => '<div class="summary-wrap"><p class="summary-label">Feedomschrijving · ' + esc(a.source) + '</p><p class="summary">' + esc(a.summary) + '</p></div>').join("");
        const articles = group.articles.map(a => '<div class="article-row"><div><a class="source-link" href="' + esc(a.link) + '" target="_blank" rel="noopener noreferrer">' + esc(a.source) + ': ' + esc(a.title) + '</a><span class="source-meta">Bron gevestigd in ' + esc(a.origin) + ' · regio uit kop, feedomschrijving, URL of feedrubriek</span></div><time datetime="' + esc(a.published || "") + '">' + esc(dateLabel(a.published)) + '</time></div>').join("");
        const multi = sources.length > 1 ? '<span class="tag multiple">' + sources.length + ' bronnen</span>' : "";
        const sectionTag = group.region === "europe" ? '<span class="tag">' + esc(europeSectionNames[group.europeSection] || europeSectionNames.other) + '</span>' : "";
        const tags = '<span class="tag">' + esc(regionNames[group.region]) + '</span>' + sectionTag + (political ? '<span class="tag politics">Politiek</span>' : "") + multi;
        const summaryFallback = summaryLines.length ? "" : '<p class="no-summary">Geen toegankelijke bronomschrijving — open een van de oorspronkelijke artikels.</p>';
        return '<article class="story"><div class="story-top"><div class="story-tags">' + tags + '</div><h3><button class="summary-trigger" type="button" aria-expanded="false" data-summary-url="' + esc(primary.link) + '" data-summary-source="' + esc(primary.source) + '" data-summary-title="' + esc(primary.title) + '" title="Klik voor een korte samenvatting">' + esc(primary.title) + '</button></h3><a class="original-link" href="' + esc(primary.link) + '" target="_blank" rel="noopener noreferrer">Open oorspronkelijk artikel bij ' + esc(primary.source) + ' ↗</a><div class="article-summary" hidden aria-live="polite"></div>' + summaries + summaryFallback + '</div><div class="article-list">' + articles + '</div></article>';
      }).join("");
    }
    function setStatus(text, kind="ok") {
      const el = document.getElementById("status"); el.className = "state-line" + (kind === "ok" ? "" : " " + kind);
      el.innerHTML = '<span class="state-dot"></span><span>' + esc(text) + '</span>';
    }
    function updateSourceHealth(sources) {
      document.getElementById("sources").innerHTML = sources.map(s => '<li><span class="health-dot' + (s.ok ? "" : " off") + '"></span><span>' + esc(s.name) + '</span><span class="health-state">' + (s.ok ? s.items + " berichten" : "tijdelijk niet beschikbaar") + '</span></li>').join("");
    }
    async function refreshNews() {
      if (updating) return;
      updating = true; const button = document.getElementById("refresh"); button.disabled = true; button.textContent = "Bezig…";
      setStatus("Nieuwsfeeds worden bijgewerkt…");
      try {
        const response = await fetch("/api/news", {headers:{"Accept":"application/json"}, cache:"no-store"});
        if (!response.ok) throw new Error("De nieuwsdienst antwoordde niet.");
        latest = await response.json();
        render(); updateSourceHealth(latest.sources);
        const failed = latest.sources.filter(s => !s.ok);
        if (latest.updatedAt) {
          const checked = new Date(latest.updatedAt);
          document.getElementById("updated").innerHTML = 'Laatst bijgewerkt<strong>' + esc(new Intl.DateTimeFormat("nl-BE", {timeStyle:"short"}).format(checked)) + '</strong>';
        } else if (!document.getElementById("updated").querySelector("strong")?.textContent || document.getElementById("updated").querySelector("strong")?.textContent === "—") {
          document.getElementById("updated").innerHTML = "Nog geen geslaagde update<strong>—</strong>";
        }
        if (failed.length) setStatus((latest.sources.length - failed.length) + " van " + latest.sources.length + " bronnen bijgewerkt. " + failed.length + " " + (failed.length === 1 ? "bron werkt" : "bronnen werken") + " tijdelijk niet.", "warning");
        else setStatus(latest.groups.length + " gegroepeerde verhalen uit " + latest.sources.length + " beschikbare feeds.", "ok");
      } catch (error) {
        setStatus("De nieuwsfeeds zijn nu niet bereikbaar. Controleer je internetverbinding en probeer opnieuw.", "error");
        if (latest) updateSourceHealth(latest.sources);
      } finally { updating = false; button.disabled = false; button.textContent = "Ververs nieuws"; }
    }
    document.querySelectorAll(".region-tab").forEach(button => button.addEventListener("click", () => {activeRegion = button.dataset.region; render();}));
    document.querySelectorAll(".europe-tab").forEach(button => button.addEventListener("click", () => {activeEuropeSection = button.dataset.europeSection; render();}));
    document.getElementById("stories").addEventListener("click", async event => {
      const button = event.target.closest(".summary-trigger");
      if (!button) return;
      const panel = button.closest(".story").querySelector(".article-summary");
      if (!panel.hidden) {
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");
        return;
      }
      panel.hidden = false;
      button.setAttribute("aria-expanded", "true");
      const articleUrl = button.dataset.summaryUrl;
      const cached = summaryCache.get(articleUrl);
      if (cached) {
        panel.innerHTML = '<p class="summary-label">Automatische samenvatting · ' + esc(button.dataset.summarySource) + '</p><p class="summary-copy">' + esc(cached) + '</p><p class="summary-origin">Gebaseerd op de toegankelijke artikeltekst. <a href="' + esc(articleUrl) + '" target="_blank" rel="noopener noreferrer">Controleer het oorspronkelijke artikel ↗</a></p>';
        return;
      }
      button.disabled = true;
      panel.innerHTML = '<p class="summary-copy">Artikeltekst ophalen en samenvatting maken…</p>';
      try {
        const response = await fetch("/api/summary?url=" + encodeURIComponent(articleUrl), {headers:{"Accept":"application/json"}, cache:"no-store"});
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "De samenvatting is nu niet beschikbaar.");
        const summary = String(data.summary || "").trim();
        if (!summary) throw new Error("Gemini gaf geen samenvatting terug.");
        summaryCache.set(articleUrl, summary);
        panel.innerHTML = '<p class="summary-label">Automatische samenvatting · ' + esc(button.dataset.summarySource) + '</p><p class="summary-copy">' + esc(summary) + '</p><p class="summary-origin">Gebaseerd op de toegankelijke artikeltekst. <a href="' + esc(articleUrl) + '" target="_blank" rel="noopener noreferrer">Controleer het oorspronkelijke artikel ↗</a></p>';
      } catch (error) {
        panel.innerHTML = '<p class="summary-error">' + esc(error.message || "De samenvatting is nu niet beschikbaar.") + '</p><p class="summary-origin"><a href="' + esc(articleUrl) + '" target="_blank" rel="noopener noreferrer">Open het oorspronkelijke artikel ↗</a></p>';
      } finally {
        button.disabled = false;
      }
    });
    document.getElementById("refresh").addEventListener("click", refreshNews);
    refreshNews();
    window.setInterval(() => { if (document.visibilityState === "visible") refreshNews(); }, 10 * 60 * 1000);
  </script>
</body>
</html>`;

const MANIFEST = JSON.stringify({
  name: "Nieuwsbrief — jouw nieuws in context",
  short_name: "Nieuwsbrief",
  description: "Een persoonlijk overzicht van nieuws per regio.",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#f6f7f5",
  theme_color: "#f6f7f5",
  icons: [{src:"/icon.svg", sizes:"any", type:"image/svg+xml", purpose:"any maskable"}],
});

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="34" fill="#2f6556"/><path d="M37 29h54v12H50v18h36v12H50v27H37z" fill="#fff"/><circle cx="91" cy="92" r="9" fill="#d5b77d"/></svg>`;

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === "/api/news") {
      if (request.method !== "GET") return new Response("Method not allowed", {status:405});
      return Response.json(await getNews(), {headers:{"cache-control":"no-store"}});
    }
    if (url.pathname === "/api/summary") return summaryResponse(request, env.GEMINI_API_KEY);
    if (url.pathname === "/manifest.webmanifest") return new Response(MANIFEST, {headers:{"content-type":"application/manifest+json; charset=utf-8", "cache-control":"public, max-age=3600"}});
    if (url.pathname === "/icon.svg") return new Response(ICON, {headers:{"content-type":"image/svg+xml; charset=utf-8", "cache-control":"public, max-age=86400"}});
    if (url.pathname === "/" || url.pathname === "/index.html") return new Response(PAGE, {headers:{"content-type":"text/html; charset=utf-8", "cache-control":"no-store"}});
    return new Response("Niet gevonden", {status:404, headers:{"content-type":"text/plain; charset=utf-8"}});
  },
};

async function getNews() {
  const results = await Promise.all(SOURCES.map(async source => {
    try {
      const response = await fetch(source.url, {
        headers: {"accept":"application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5", "user-agent":"PersoonlijkNieuwsoverzicht/1.0 (+https://github.com/Scheljuist/persoonlijk-nieuwsoverzicht)"},
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const items = parseFeed(xml, source);
      if (!items.length) throw new Error("De feed bevat geen herkenbare RSS-artikels.");
      return {source, items, status:{id:source.id, name:source.name, ok:true, items:items.length}};
    } catch (error) {
      return {source, items:[], status:{id:source.id, name:source.name, ok:false, items:0, reason:safeReason(error)}};
    }
  }));
  const items = results.flatMap(result => result.items);
  return {
    updatedAt: results.some(result => result.status.ok) ? new Date().toISOString() : null,
    sources: results.map(result => result.status),
    groups: groupStories(items),
  };
}

function safeReason(error) {
  const message = String(error?.message ?? "");
  if (/HTTP \d+/.test(message)) return message;
  if (/timeout|abort/i.test(message)) return "Time-out bij het ophalen.";
  return "Feed niet bereikbaar of onverwacht formaat.";
}

function parseFeed(xml, source) {
  if (typeof xml !== "string" || !/<(?:rss|feed)\b/i.test(xml)) return [];
  const blocks = [
    ...[...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item\s*>/gi)],
    ...[...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry\s*>/gi)],
  ].sort((a,b) => a.index - b.index).map(match => match[1]);
  return blocks.map(block => {
    const title = getTag(block, "title");
    const link = getFeedLink(block);
    const published = getTag(block, "pubDate") || getTag(block, "published") || getTag(block, "updated");
    const description = getTag(block, "description") || getTag(block, "summary");
    if (!title || !safeHttpUrl(link)) return null;
    const text = stripMarkup(decodeXml(description));
    const summary = source.feedUse === "description" && text ? publisherExcerpt(text) : "";
    const date = published ? new Date(published) : null;
    const normalizedDate = date && !Number.isNaN(+date) ? date.toISOString() : "";
    return {
      title: stripMarkup(decodeXml(title)).trim(),
      link: safeHttpUrl(link),
      published: normalizedDate,
      summary,
      source: source.name,
      sourceId: source.id,
      origin: source.origin,
      region: classifyRegion(`${title} ${summary} ${link}`, source.region),
      europeSection: classifyEuropeSection(`${title} ${summary} ${link}`, source.europeSectionFallback || "other"),
      topics: classifyTopics(title),
      domain: new URL(safeHttpUrl(link)).hostname.replace(/^www\./, ""),
    };
  }).filter(Boolean).filter(item => item.title).slice(0, 30);
}

function getFeedLink(block) {
  const textLink = getTag(block, "link");
  if (textLink) return textLink;
  const links = [...block.matchAll(/<link\b([^>]*)\/?\s*>/gi)].map(match => {
    const attrs = match[1];
    const href = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] || "";
    const rel = attrs.match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1] || "alternate";
    return {href, rel};
  });
  return links.find(link => link.rel.toLowerCase() !== "self" && link.href)?.href || links[0]?.href || "";
}

function getTag(xml, name) {
  const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}\\s*>`, "i"));
  return match ? match[1].replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1").trim() : "";
}

function decodeXml(text) {
  return String(text ?? "").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (whole, entity) => {
    const named = {amp:"&", lt:"<", gt:">", quot:'"', apos:"'"};
    if (entity[0] !== "#") return named[entity.toLowerCase()] ?? whole;
    const number = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return Number.isFinite(number) ? String.fromCodePoint(Math.min(number, 0x10ffff)) : whole;
  });
}

function stripMarkup(text) {
  return String(text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function shortFeedExcerpt(text) {
  const sentences = String(text).match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [];
  let excerpt = "";
  for (const sentence of sentences) {
    const next = (excerpt + " " + sentence.trim()).trim();
    if (next.length > 360) break;
    excerpt = next;
  }
  return excerpt;
}

function publisherExcerpt(text) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= 280) return clean;
  const limit = clean.slice(0, 280);
  const sentenceEnd = Math.max(limit.lastIndexOf(". "), limit.lastIndexOf("? "), limit.lastIndexOf("! "));
  if (sentenceEnd >= 140) return limit.slice(0, sentenceEnd + 1);
  return limit.replace(/\s+\S*$/, "") + "…";
}

function safeHttpUrl(value) {
  try { const url = new URL(decodeXml(value)); return ["http:", "https:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
}

function classifyRegion(text, fallback) {
  const value = stripMarkup(decodeXml(text)).toLowerCase();
  if (/\b(belgium|belgian|belgië|belgisch|belgische|brussels|bruxelles|flanders|flemish|wallonia|antwerp|ghent|vlaanderen|vlaamse|waals|waalse)\b/.test(value)) return "belgium";
  if (/\b(united states|verenigde staten|u\.?s\.?|vs\.?|american|amerikaans|washington|white house|congress|senate|trump|biden|california|texas|new york|supreme court)\b/.test(value)) return "usa";
  const worldPlace = /\b(israel|israeli|gaza|palestine|palestinian|iran|iranian|iraq|iraqi|sudan|sudanese|uae|united arab emirates|saudi arabia|houthi|china|chinese|taiwan|japan|japanese|india|indian|pakistan|afghanistan|afghan|kenya|nairobi|nigeria|ethiopia|africa|asia|australia|australian|new zealand|chile|chilean|colombia|colombian|haiti|haitian|brazil|brazilian|mexico|mexican|canada|canadian|fiji|papua new guinea)\b/.exec(value);
  const europePlace = /\b(europe|european|eu\b|european union|europese unie|europa|europese|france|french|frankrijk|frans|franse|germany|german|duitsland|duits|duitse|deutschland|deutsch|berlin|saksen-anhalt|poland|polish|polen|poolse|ukraine|ukrainian|oekraïne|oekraïens|russia|russian|rusland|russisch|russische|moscow|moskou|putin|poetin|britain|british|briton|britons|brits|britse|united kingdom|great britain|grossbritannien|großbritannien|\buk\b|england|english|scotland|wales|ireland|irish|netherlands|dutch|nederland|nederlandse|italy|italian|italië|italiaans|italiaanse|spain|spanish|spanje|spaans|spaanse|sweden|swedish|zweden|norway|norwegian|noorwegen|european parliament|european commission)\b/.exec(value);
  if (worldPlace && (!europePlace || worldPlace.index < europePlace.index)) return "world";
  if (/\b(europe|european|eu\b|european union|europese unie|europa|europese|france|french|frankrijk|frans|franse|germany|german|duitsland|duits|duitse|saksen-anhalt|poland|polish|polen|poolse|ukraine|ukrainian|oekraïne|oekraïens|russia|russian|rusland|russisch|russische|moscow|moskou|putin|poetin|britain|british|briton|britons|brits|britse|united kingdom|\buk\b|england|english|scotland|wales|ireland|irish|netherlands|dutch|nederland|nederlandse|italy|italian|italië|italiaans|italiaanse|spain|spanish|spanje|spaans|spaanse|sweden|swedish|zweden|norway|norwegian|noorwegen|european parliament|european commission)\b/.test(value)) return "europe";
  if (/\b(israel|israeli|gaza|palestine|palestinian|iran|iranian|iraq|iraqi|sudan|sudanese|uae|united arab emirates|saudi arabia|houthi|china|chinese|taiwan|japan|japanese|india|indian|pakistan|afghanistan|afghan|kenya|nairobi|nigeria|ethiopia|africa|asia|australia|australian|new zealand|chile|chilean|colombia|colombian|haiti|haitian|brazil|brazilian|mexico|mexican|canada|canadian|fiji|papua new guinea|buitenland|internationaal|global)\b/.test(value)) return "world";
  return fallback;
}

function classifyEuropeSection(text, fallback="other") {
  const value = stripMarkup(decodeXml(text)).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(netherlands|dutch|nederland|nederlands|nederlandse|holland|hague|den haag|amsterdam)\b/.test(value)) return "netherlands";
  if (/\b(germany|german|deutschland|deutsch|deutsche|duitsland|duits|duitse|berlin|bundestag|bundeskanzler|saxony-anhalt|sachsen-anhalt)\b/.test(value)) return "germany";
  if (/\b(united kingdom|great britain|grossbritannien|großbritannien|britain|british|briton|britons|brits|britse|britische|u\.?k\b|england|english|scotland|scottish|wales|welsh|northern ireland|london|westminster|house of commons|tories)\b/.test(value)) return "uk";
  if (/\b(european union|europese unie|european commission|european parliament|european council|eu\b|eu-|europese commissie|europees parlement|europese raad|brussels|bruxelles|brussel)\b/.test(value)) return "eu";
  if (/\b(france|french|frankrijk|frans|franse|italy|italian|italie|italiaans|italiaanse|spain|spanish|spanje|spaans|spaanse|portugal|portuguese|portugees|poland|polish|polen|poolse|ukraine|ukrainian|oekraïne|oekraïens|russia|russian|rusland|russisch|russische|norway|norwegian|noorwegen|zweden|sweden|swedish|finland|finnish|finland|denmark|danish|denemarken|ireland|irish|ierland|austria|austrian|oostenrijk|switzerland|swiss|zwitserland|hungary|hungarian|hongarije|romania|romanian|roemenie|czechia|czech|tsjechie|slovakia|slovak|slowakije|slovenia|slovenian|slovenie|croatia|croatian|kroatie|greece|greek|griekenland|cyprus|malta|estonia|latvia|lithuania|albania|serbia|bosnia|moldova|belarus|luxembourg|luxemburg|iceland|turkey|turkish|turkije)\b/.test(value)) return "other";
  return fallback;
}

function classifyTopics(text) {
  const value = stripMarkup(decodeXml(text)).toLowerCase();
  const topics = [];
  if (/\b(politics?|political|government|election|parliament|minister|president|verkiez|regering|parlement|politiek|kabinet|stemmen|congress|senate|white house)\b/.test(value)) topics.push("Politiek");
  return topics;
}

function groupStories(items) {
  const groups = [];
  const seenLinks = new Set();
  const sorted = [...items].filter(article => {
    const key = canonicalLink(article.link);
    if (!key || seenLinks.has(key)) return false;
    seenLinks.add(key);
    return true;
  }).sort((a,b) => timeValue(b.published) - timeValue(a.published));
  for (const article of sorted) {
    const words = titleWords(article.title);
    let target = groups.find(group => group.region === article.region && !group.articles.some(a => a.link === article.link) && isRelated(words, group.words));
    if (!target) {
      target = {region:article.region, europeSection:article.europeSection || "other", articles:[], words, topics:[]}; groups.push(target);
    }
    target.articles.push(article);
    target.topics = [...new Set([...target.topics, ...article.topics])];
  }
  for (const group of groups) {
    group.articles.sort((a,b) => timeValue(b.published)-timeValue(a.published));
    if (group.region === "europe") group.europeSection = mostCommonEuropeSection(group.articles);
  }
  groups.sort((a,b) => distinctSources(b)-distinctSources(a) || politScore(b)-politScore(a) || timeValue(b.articles[0]?.published)-timeValue(a.articles[0]?.published));
  return groups;
}

function titleWords(text) {
  const stop = new Set("the and for with from that this have has after before over under says said into about what when where how why a an at by in of on to as is are was were be been will its their his her its our out up down into they them it he she we you i not or but if more most least new live update updates latest politics news world europe us u.s. usa american belgium belgian belgische belgië europa europeans".split(" "));
  return new Set(String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(word => word.length > 3 && !stop.has(word)));
}

function isRelated(words, existing) {
  let shared = 0;
  for (const word of words) if (existing.has(word)) shared++;
  const union = words.size + existing.size - shared;
  return shared >= 2 && union > 0 && shared / union >= 0.3;
}

function distinctSources(group) { return new Set(group.articles.map(article => article.domain)).size; }
function mostCommonEuropeSection(articles) {
  const counts = new Map();
  for (const article of articles) {
    const section = article.europeSection || "other";
    counts.set(section, (counts.get(section) || 0) + 1);
  }
  const order = ["netherlands", "germany", "uk", "eu", "other"];
  return [...counts].sort((a,b) => b[1]-a[1] || order.indexOf(a[0])-order.indexOf(b[0]))[0]?.[0] || "other";
}
function politScore(group) { return group.topics.includes("Politiek") ? 1 : 0; }
function timeValue(value) { const result = Date.parse(value || ""); return Number.isNaN(result) ? 0 : result; }
function canonicalLink(value) {
  try { const url = new URL(value); url.hostname = url.hostname.replace(/^www\./i, ""); url.hash = ""; url.search = ""; return url.href.replace(/\/$/, ""); }
  catch { return ""; }
}


const ARTICLE_HOSTS = ["standaard.be", "npr.org", "theguardian.com", "nos.nl", "tagesschau.de", "euronews.com", "politico.eu", "politico.com", "vrt.be", "cnn.com"];

class SummaryError extends Error {
  constructor(status, publicMessage) {
    super(publicMessage);
    this.status = status;
    this.publicMessage = publicMessage;
  }
}

function checkedArticleUrl(value) {
  const link = safeHttpUrl(value);
  if (!link) throw new SummaryError(400, "De artikellink is ongeldig.");
  const url = new URL(link);
  if (url.protocol !== "https:") throw new SummaryError(400, "Alleen beveiligde artikellinks kunnen worden geopend.");
  if (url.username || url.password) throw new SummaryError(400, "Deze artikellink kan niet worden geopend.");
  const hostAllowed = ARTICLE_HOSTS.some(domain => url.hostname === domain || url.hostname.endsWith("." + domain));
  if (!hostAllowed) throw new SummaryError(400, "Deze nieuwsbron is niet ingesteld voor samenvattingen.");
  return url;
}

function decodeHtmlEntities(value) {
  const named = {amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ", rsquo:"’", lsquo:"‘", rdquo:"”", ldquo:"“", ndash:"–", mdash:"—", hellip:"…"};
  return String(value ?? "").replace(/&(#x[\da-f]+|#\d+|[a-z][a-z0-9]+);/gi, (whole, entity) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()] ?? whole;
    const number = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    try { return Number.isFinite(number) ? String.fromCodePoint(number) : whole; } catch { return whole; }
  });
}

function htmlToPlainText(value) {
  return decodeHtmlEntities(String(value ?? "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6])\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function findArticleBodies(value, results=[]) {
  if (Array.isArray(value)) {
    for (const item of value) findArticleBodies(item, results);
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key.toLowerCase() === "articlebody" && typeof child === "string") results.push(child);
      else if (child && typeof child === "object") findArticleBodies(child, results);
    }
  }
  return results;
}

function extractArticleText(html) {
  if (typeof html !== "string" || !html.trim()) return "";
  const jsonLdBodies = [];
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    try { jsonLdBodies.push(...findArticleBodies(JSON.parse(match[1]))); } catch {}
  }
  const jsonLdText = jsonLdBodies.map(htmlToPlainText).filter(text => text.length > 500).sort((a,b) => b.length-a.length)[0] || "";
  if (jsonLdText) return jsonLdText;

  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article\s*>/i);
  const scope = articleMatch ? articleMatch[1] : html;
  const cleaned = scope.replace(/<(script|style|svg|nav|header|footer|aside|button|form|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
  const paragraphs = [...cleaned.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p\s*>/gi)]
    .map(match => htmlToPlainText(match[1]))
    .filter(text => text.length >= 45)
    .filter(text => !/^(read more|related|advertisement|subscribe|sign in|meer lezen|lees ook|abonneer|meld je aan)\b/i.test(text))
    .filter((text,index,list) => list.indexOf(text) === index);
  return paragraphs.join("\n\n");
}

async function fetchArticleHtml(articleUrl) {
  let current = checkedArticleUrl(articleUrl);
  for (let attempt=0; attempt<4; attempt++) {
    let response;
    try {
      response = await fetch(current.href, {
        method:"GET",
        redirect:"manual",
        headers:{"accept":"text/html,application/xhtml+xml;q=0.9", "user-agent":"PersoonlijkNieuwsoverzicht/1.0 (+https://github.com/Scheljuist/persoonlijk-nieuwsoverzicht)"},
        signal:AbortSignal.timeout(12000),
      });
    } catch {
      throw new SummaryError(502, "De artikelpagina is tijdelijk niet bereikbaar.");
    }
    if ([301,302,303,307,308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new SummaryError(502, "De artikelpagina verwees naar een ongeldige bestemming.");
      let redirected;
      try { redirected = new URL(location, current); } catch { throw new SummaryError(502, "De artikelpagina verwees naar een ongeldige bestemming."); }
      current = checkedArticleUrl(redirected.href);
      continue;
    }
    if (response.status === 401 || response.status === 403 || response.status === 402) {
      throw new SummaryError(403, "De bron vraagt toegang of weigert automatisch ophalen. Open het artikel bij de uitgever.");
    }
    if (response.status === 429) throw new SummaryError(503, "De nieuwsbron beperkt tijdelijk automatisch ophalen. Probeer later opnieuw.");
    if (!response.ok) throw new SummaryError(502, "De artikelpagina kon niet worden opgehaald.");
    const contentType = response.headers.get("content-type") || "";
    if (!/html|xhtml/i.test(contentType)) throw new SummaryError(415, "De nieuwsbron leverde geen leesbare artikelpagina.");
    const html = await response.text();
    if (html.length > 2_000_000) throw new SummaryError(413, "De artikelpagina is te groot om veilig te verwerken.");
    if (/subscribe to continue reading|subscribe to unlock|only subscribers can read|sign in to continue reading|log in to read|alleen voor abonnees|abonneer om verder te lezen/i.test(html)) {
      throw new SummaryError(403, "Dit artikel lijkt toegang via abonnement of login te vragen. De site omzeilt die toegang niet.");
    }
    return {html, finalUrl:current.href};
  }
  throw new SummaryError(502, "De artikelpagina verwijst te vaak door.");
}

async function summarizeArticle(articleUrl, apiKey) {
  if (!apiKey) throw new SummaryError(503, "Samenvattingen zijn nog niet ingesteld. Er ontbreekt een geheime Gemini-sleutel in Netlify.");
  const {html, finalUrl} = await fetchArticleHtml(articleUrl);
  const articleText = extractArticleText(html);
  if (articleText.length < 500) throw new SummaryError(422, "Er is onvoldoende toegankelijke artikeltekst gevonden. De site vat geen kop alleen samen.");
  if (articleText.length > 80000) throw new SummaryError(413, "Dit artikel is te lang om in één gratis samenvattingsverzoek te verwerken.");
  const prompt = "Vat het volledige artikel hieronder samen in het Nederlands, in 3 tot 5 korte zinnen en maximaal 100 woorden. Herschrijf in eigen woorden. Gebruik uitsluitend informatie uit de aangeleverde artikeltekst. Voeg geen externe feiten of citaten toe. Als het artikel onzekerheid, beschuldigingen of een reactie bevat, behoud die nuance. Maak duidelijk als de tekst zelf iets niet vaststelt. Geef alleen de samenvatting, zonder titel of inleiding.\n\nARTIKELTEKST:\n" + articleText;
  let response;
  try {
    response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent", {
      method:"POST",
      headers:{"content-type":"application/json", "x-goog-api-key":apiKey},
      body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:0.2,maxOutputTokens:220}}),
      signal:AbortSignal.timeout(30000),
    });
  } catch {
    throw new SummaryError(502, "Google Gemini is tijdelijk niet bereikbaar.");
  }
  if (response.status === 429) throw new SummaryError(429, "De gratis Gemini-limiet is bereikt. Probeer later opnieuw.");
  if (response.status === 401 || response.status === 403 || response.status === 400 || response.status === 404) {
    throw new SummaryError(503, "Gemini kon de samenvatting niet maken. Controleer of de API-sleutel en het gratis model goed zijn ingesteld.");
  }
  if (!response.ok) throw new SummaryError(502, "Google Gemini kon de samenvatting niet maken.");
  let data;
  try { data = await response.json(); } catch { throw new SummaryError(502, "Google Gemini gaf geen leesbaar antwoord terug."); }
  const summary = (data.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("").trim();
  if (!summary) throw new SummaryError(502, "Google Gemini gaf geen samenvatting terug.");
  return {summary, sourceUrl:finalUrl, sourceTextCharacters:articleText.length};
}

async function summaryResponse(request, apiKey) {
  if (request.method !== "GET") return Response.json({error:"Gebruik GET voor deze aanvraag."}, {status:405});
  const url = new URL(request.url);
  try {
    const data = await summarizeArticle(url.searchParams.get("url") || "", apiKey);
    return Response.json(data, {headers:{"cache-control":"no-store"}});
  } catch (error) {
    const status = error instanceof SummaryError ? error.status : 502;
    const message = error instanceof SummaryError ? error.publicMessage : "De samenvatting is nu niet beschikbaar.";
    return Response.json({error:message}, {status,headers:{"cache-control":"no-store"}});
  }
}

export {SOURCES, getNews, parseFeed, classifyRegion, classifyEuropeSection, classifyTopics, groupStories, checkedArticleUrl, extractArticleText, summarizeArticle, summaryResponse};
