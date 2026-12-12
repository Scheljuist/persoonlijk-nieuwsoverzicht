import {extractArticleDocument, isEditorialCartoon} from "./article-content.js";
const SOURCES = [
  {
    id: "globalnews-canada",
    name: "Global News · Canada",
    origin: "Canada",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "canada",
    northAmericaSectionFallback: "canada",
    url: "https://globalnews.ca/canada/feed/",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "lajornada-mexico",
    name: "La Jornada · Política",
    origin: "Mexico",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "mexico",
    northAmericaSectionFallback: "mexico",
    url: "https://www.jornada.com.mx/services/feeds/rss/politica",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "merco-press-southamerica",
    name: "MercoPress · Latin America",
    origin: "Uruguay",
    region: "southAmerica",
    filterRegion: "southAmerica",
    url: "https://en.mercopress.com/rss/latin-america",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "lemonde-france",
    name: "Le Monde · Politique",
    origin: "Frankrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "france",
    europeSectionFallback: "france",
    url: "https://www.lemonde.fr/politique/rss_full.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "lemonde-asia",
    name: "Le Monde · Asie-Pacifique",
    origin: "Frankrijk",
    region: "asia",
    filterRegion: "asia",
    url: "https://www.lemonde.fr/asie-pacifique/rss_full.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "lemonde-middle-east",
    name: "Le Monde · Proche-Orient",
    origin: "Frankrijk",
    region: "middleEast",
    filterRegion: "middleEast",
    url: "https://www.lemonde.fr/proche-orient/rss_full.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "elpais-spain",
    name: "EL PAÍS · España",
    origin: "Spanje",
    region: "europe",
    filterRegion: "europe",
    filterSection: "spain",
    europeSectionFallback: "spain",
    url: "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "elpais-mexico",
    name: "EL PAÍS · México",
    origin: "Spanje",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "mexico",
    northAmericaSectionFallback: "mexico",
    url: "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/mexico/portada",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "rainews-italy",
    name: "Rai News · Italia",
    origin: "Italië",
    region: "europe",
    filterRegion: "europe",
    filterSection: "italy",
    europeSectionFallback: "italy",
    url: "https://www.rainews.it/rss/ultimora",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "standaard-be",
    name: "De Standaard",
    origin: "België",
    region: "belgium",
    filterRegion: "belgium",
    url: "https://www.standaard.be/rss/",
    feedUse: "title-only",
  },
  {
    id: "npr-us",
    name: "NPR News",
    origin: "Verenigde Staten",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "usa",
    northAmericaSectionFallback: "usa",
    url: "https://feeds.npr.org/1001/rss.xml",
    feedUse: "description",
  },
  {
    id: "guardian-europe",
    name: "The Guardian · Europe",
    origin: "Verenigd Koninkrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "eu",
    url: "https://www.theguardian.com/world/europe-news/rss",
    feedUse: "description",
  },
  {
    id: "guardian-us",
    name: "The Guardian · US",
    origin: "Verenigd Koninkrijk",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "usa",
    northAmericaSectionFallback: "usa",
    url: "https://www.theguardian.com/us-news/rss",
    feedUse: "description",
  },
  {
    id: "guardian-world",
    name: "The Guardian · World",
    origin: "Verenigd Koninkrijk",
    region: "world",
    filterRegion: "europe",
    filterSection: "uk",
    url: "https://www.theguardian.com/world/rss",
    feedUse: "description",
  },
  {
    id: "nos-politics",
    name: "NOS · Politiek",
    origin: "Nederland",
    region: "europe",
    filterRegion: "europe",
    filterSection: "netherlands",
    url: "https://feeds.nos.nl/nosnieuwspolitiek",
    feedUse: "title-only",
    europeSectionFallback: "netherlands",
  },
  {
    id: "nos-abroad",
    name: "NOS · Buitenland",
    origin: "Nederland",
    region: "world",
    filterRegion: "europe",
    filterSection: "netherlands",
    url: "https://feeds.nos.nl/nosnieuwsbuitenland",
    feedUse: "title-only",
  },
  {
    id: "tagesschau-abroad",
    name: "tagesschau.de · Ausland",
    origin: "Duitsland",
    region: "world",
    filterRegion: "europe",
    filterSection: "germany",
    url: "https://www.tagesschau.de/ausland/index~rss2.xml",
    feedUse: "title-only",
  },
  {
    id: "euronews-europe",
    name: "Euronews · EU-nieuws",
    origin: "Frankrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "eu",
    url: "https://www.euronews.com/rss?format=mrss&level=theme&name=european-union",
    feedUse: "title-only",
  },
  {
    id: "euronews-world",
    name: "Euronews · Wereld",
    origin: "Frankrijk",
    region: "world",
    filterRegion: "europe",
    filterSection: "eu",
    url: "https://www.euronews.com/rss?format=mrss&level=theme&name=news",
    feedUse: "title-only",
  },
  {
    id: "politico-europe",
    name: "POLITICO Europe",
    origin: "België",
    region: "europe",
    filterRegion: "europe",
    filterSection: "eu",
    url: "https://www.politico.eu/feed/",
    feedUse: "title-only",
  },
  {
    id: "politico-us",
    name: "POLITICO US",
    origin: "Verenigde Staten",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "usa",
    northAmericaSectionFallback: "usa",
    url: "https://rss.politico.com/politics-news.xml",
    feedUse: "title-only",
  },
  {
    id: "hln-be",
    name: "HLN",
    origin: "België",
    region: "belgium",
    filterRegion: "belgium",
    url: "https://www.hln.be/home/rss.xml",
    feedUse: "title-only",
  },
  {
    id: "nieuwsblad-be",
    name: "Het Nieuwsblad",
    origin: "België",
    region: "belgium",
    filterRegion: "belgium",
    url: "https://www.nieuwsblad.be/Nieuws/feed.xml",
    feedUse: "title-only",
  },
  {
    id: "demorgen-be",
    name: "De Morgen",
    origin: "België",
    region: "belgium",
    filterRegion: "belgium",
    url: "https://www.demorgen.be/rss.xml",
    feedUse: "title-only",
  },
  {
    id: "africanews-africa",
    name: "Africanews",
    origin: "Frankrijk",
    region: "africa",
    filterRegion: "africa",
    url: "https://www.africanews.com/feed/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "allafrica-africa",
    name: "AllAfrica · Africa",
    origin: "Meerdere Afrikaanse landen",
    region: "africa",
    filterRegion: "africa",
    url: "https://allafrica.com/tools/headlines/rdf/africa/headlines.rdf",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "bbc-africa",
    name: "BBC News · Africa",
    origin: "Verenigd Koninkrijk",
    region: "africa",
    filterRegion: "africa",
    url: "https://feeds.bbci.co.uk/news/world/africa/rss.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "news24-africa",
    name: "News24 · Africa",
    origin: "Zuid-Afrika",
    region: "africa",
    filterRegion: "africa",
    url: "https://www.news24.com/news24RSSFeed/0%2C%2C11%2C00.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "lemonde-africa",
    name: "Le Monde · Africa",
    origin: "Frankrijk",
    region: "africa",
    filterRegion: "africa",
    url: "https://www.lemonde.fr/en/le-monde-africa/rss_full.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "sbs-australia",
    name: "SBS News · Australia",
    origin: "Australië",
    region: "oceania",
    filterRegion: "oceania",
    filterSection: "australia",
    url: "https://www.sbs.com.au/news/topic/australia/feed",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "guardian-australia",
    name: "The Guardian · Australia",
    origin: "Australië",
    region: "oceania",
    filterRegion: "oceania",
    filterSection: "australia",
    url: "https://www.theguardian.com/australia-news/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "conversation-australia",
    name: "The Conversation · Australia",
    origin: "Australië",
    region: "oceania",
    filterRegion: "oceania",
    filterSection: "australia",
    url: "https://theconversation.com/au/articles.atom",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "conversation-new-zealand",
    name: "The Conversation · New Zealand",
    origin: "Nieuw-Zeeland",
    region: "oceania",
    filterRegion: "oceania",
    filterSection: "newZealand",
    url: "https://theconversation.com/nz/articles.atom",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "vrt-nws",
    name: "VRT NWS",
    origin: "België",
    region: "belgium",
    filterRegion: "belgium",
    url: "https://www.vrt.be/vrtnws/nl.rss.articles.xml",
    feedUse: "title-only",
  },
  {
    id: "france24-france",
    name: "France24 · France",
    origin: "Frankrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "france",
    url: "https://www.france24.com/fr/france/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "france24-europe",
    name: "France24 · Europe",
    origin: "Frankrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "eu",
    url: "https://www.france24.com/fr/europe/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "france24-middle-east",
    name: "France24 · Moyen-Orient",
    origin: "Frankrijk",
    region: "middleEast",
    filterRegion: "middleEast",
    url: "https://www.france24.com/fr/moyen-orient/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "aljazeera-middle-east",
    name: "Al Jazeera · Midden-Oosten",
    origin: "Qatar",
    region: "middleEast",
    filterRegion: "middleEast",
    url: "https://www.aljazeera.com/middle-east/",
    format: "html-section",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "france24-africa",
    name: "France24 · Afrique",
    origin: "Frankrijk",
    region: "africa",
    filterRegion: "africa",
    url: "https://www.france24.com/fr/afrique/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "france24-americas",
    name: "France24 · Amériques",
    origin: "Frankrijk",
    region: "northAmerica",
    filterRegion: "northAmerica",
    url: "https://www.france24.com/fr/ameriques/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "france24-asia",
    name: "France24 · Asie-Pacifique",
    origin: "Frankrijk",
    region: "asia",
    filterRegion: "asia",
    url: "https://www.france24.com/fr/asie-pacifique/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "lemonde-english",
    name: "Le Monde · English",
    origin: "Frankrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "france",
    url: "https://www.lemonde.fr/en/international/rss_full.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "rtbf-be",
    name: "RTBF",
    origin: "België",
    region: "belgium",
    filterRegion: "belgium",
    url: "https://rss.rtbf.be/article/rss/rtbfinfo_homepage.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "cbc-canada",
    name: "CBC News · Canada",
    origin: "Canada",
    region: "northAmerica",
    filterRegion: "northAmerica",
    filterSection: "canada",
    url: "https://rss.cbc.ca/lineup/canada.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "spiegel-de",
    name: "Der Spiegel",
    origin: "Duitsland",
    region: "europe",
    filterRegion: "europe",
    filterSection: "germany",
    url: "https://www.spiegel.de/schlagzeilen/index.rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "zdf-de",
    name: "ZDFheute",
    origin: "Duitsland",
    region: "europe",
    filterRegion: "europe",
    filterSection: "germany",
    url: "https://www.zdf.de/rss/zdf/nachrichten",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "welt-de",
    name: "WELT",
    origin: "Duitsland",
    region: "europe",
    filterRegion: "europe",
    filterSection: "germany",
    url: "https://www.welt.de/feeds/latest.rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "sky-uk",
    name: "Sky News · UK",
    origin: "Verenigd Koninkrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "uk",
    url: "https://feeds.skynews.com/feeds/rss/uk.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "guardian-uk",
    name: "The Guardian · UK",
    origin: "Verenigd Koninkrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "uk",
    url: "https://www.theguardian.com/uk/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "telegraph-uk",
    name: "The Telegraph",
    origin: "Verenigd Koninkrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "uk",
    url: "https://www.telegraph.co.uk/rss.xml",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "independent-uk",
    name: "The Independent",
    origin: "Verenigd Koninkrijk",
    region: "europe",
    filterRegion: "europe",
    filterSection: "uk",
    url: "https://www.independent.co.uk/rss",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "nu-nl",
    name: "NU.nl",
    origin: "Nederland",
    region: "europe",
    filterRegion: "europe",
    filterSection: "netherlands",
    url: "https://www.nu.nl/rss/Algemeen",
    feedUse: "title-only",
    images: false,
  },
  {
    id: "plenglish-southamerica",
    name: "Prensa Latina · English",
    origin: "Cuba",
    region: "southAmerica",
    filterRegion: "southAmerica",
    url: "https://www.plenglish.com/feed/",
    feedUse: "title-only",
    images: false,
  },
];

const PAGE = `<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0b4bea">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="Scheljuist">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="apple-touch-icon" sizes="180x180" href="/.netlify/functions/apple-icon">
  <link rel="icon" href="/scheljuist-icon-2026.svg" type="image/svg+xml">
  <title>Scheljuist Media Inc — persoonlijk nieuws</title>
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

    :root {
      --paper:#f3f5f7; --white:#fff; --ink:#14283d; --muted:#607184;
      --line:#dce3e9; --green:#102b46; --green-light:#e9f0f7;
      --amber:#b95543; --amber-light:#fff0eb;
    }
    html,body { background:var(--paper); }
    .shell { max-width:1160px; padding:24px 24px 64px; }
    .masthead { align-items:center; padding:5px 0 20px; border-bottom:3px solid #e06b56; }
    .brand { gap:14px; }
    .brand-mark { width:46px; height:46px; border-radius:11px; background:var(--green); box-shadow:inset 0 -4px 0 rgba(0,0,0,.12); }
    .eyebrow { color:#b95543; letter-spacing:.14em; }
    h1 { color:var(--ink); }
    .private-note { color:#566779; font-size:12px; }
    .lock { background:#4a806f; box-shadow:0 0 0 4px #e6efe9; }
    .intro { padding:22px 0 18px; }
    .intro p { color:#4d5e6e; line-height:1.65; }
    .refresh { border-color:#cbd6df; border-radius:9px; color:var(--green); font-weight:700; transition:background .16s ease,border-color .16s ease; }
    .refresh:hover { color:var(--green); border-color:var(--green); background:#eef3f7; }
    .region-nav { gap:9px; padding-bottom:16px; }
    .region-tab { border-color:#d6dfe6; background:#fff; color:#40566a; }
    .region-tab[aria-selected="true"] { color:#fff; background:var(--green); border-color:var(--green); box-shadow:0 2px 6px rgba(16,43,70,.15); }
    .europe-tab[aria-pressed="true"] { border-color:#b9c9d8; color:var(--green); background:#e9f0f7; }
    .state-line { min-height:32px; color:#526478; }
    .state-line .state-dot { background:#3c8068; }
    .state-line.warning .state-dot { background:#ba7527; }
    .state-line.error .state-dot { background:#a83b31; }
    .layout { grid-template-columns:minmax(0,1fr) 286px; gap:26px; }
    .section-heading { padding-bottom:9px; border-bottom:1px solid #d5dee6; margin-bottom:15px; }
    .section-heading h2 { color:var(--ink); font-size:26px; }
    .count { color:#6b7b8b; }
    .stories { gap:15px; }
    .story { border:1px solid #dbe3e9; border-radius:12px; box-shadow:0 3px 12px rgba(22,45,68,.045); transition:box-shadow .16s ease,transform .16s ease; }
    .story:hover { box-shadow:0 7px 20px rgba(22,45,68,.09); }
    .story:first-child { border-top:4px solid #e06b56; }
    .story-image { max-height:340px; aspect-ratio:16/8; object-fit:cover; background:#e9edf0; }
    .story-top { padding:18px 20px 16px; }
    .story h3 { font-family:Georgia,"Times New Roman",serif; font-size:21px; line-height:1.28; letter-spacing:-.018em; }
    .story h3 .reader-trigger { color:#14283d; }
    .story h3 .reader-trigger:hover { color:#b95543; text-decoration-thickness:1px; }
    .story-meta,.classification-note { color:#65778a; font-size:12px; line-height:1.5; }
    .tag { background:#edf1f4; color:#425568; }
    .tag.politics { background:#e8eff6; color:#1e4568; }
    .tag.multiple { background:#fff0eb; color:#9c4a3b; }
    .summary-wrap { border-left:3px solid #d9e3eb; padding-left:11px; }
    .summary-label { color:#b95543; }
    .summary { color:#46586a; line-height:1.6; }
    .summary-trigger { color:#a94737; }
    .article-summary { border-left-color:#e06b56; background:#f7f9fb; }
    .article-list { background:#fbfcfd; border-top-color:#e4e9ed; padding:4px 20px; }
    .article-list > summary { color:#294a68; font-size:13px; font-weight:700; }
    .article-list li a,.source-link,.source-links a { color:#214d73; }
    .article-row + .article-row,.article-list li { border-top-color:#e8edf1; }
    .source-meta,.source-health li,.side-card p { color:#5b6d7f; }
    .side-card { border-radius:11px; border-color:#dce4ea; box-shadow:0 2px 9px rgba(22,45,68,.035); }
    .side-card h2 { color:#1a3854; }
    .health-dot { background:#4b806c; }
    .health-dot.off { background:#c0792a; }
    .method { border-top-color:#dce4ea; }
    .method summary { color:#254a69; }
    .footer { color:#738292; }
    #reader { width:min(880px,100%); height:min(94dvh,1080px); border-radius:13px; box-shadow:0 20px 60px rgba(4,18,32,.25); }
    #reader::backdrop { background:rgba(9,24,39,.7); }
    .reader-head { padding:13px 20px; background:#fff; }
    .reader-head strong { color:#244866; font-size:14px; letter-spacing:.01em; }
    .reader-close { width:40px; height:40px; color:#29465e; background:#f5f7f9; }
    .reader-content { max-width:790px; margin:0 auto; padding:clamp(24px,5vw,58px); }
    .reader-content h2 { color:#14283d; font-size:clamp(30px,5.4vw,46px); letter-spacing:-.025em; }
    .reader-byline { color:#5d7082; line-height:1.65; }
    .reader-original { color:#a94737; border-bottom:1px solid #ecc4ba; padding-bottom:2px; }
    .reader-photo { max-height:70vh; object-fit:contain; }
    .reader-credit { color:#738292; }
    .reader-body { color:#283b4e; font-size:19px; line-height:1.78; }
    .reader-body p { margin:0 0 1.15em; }
    .reader-body h2,.reader-body h3,.reader-body h4 { margin:1.5em 0 .65em; color:#173955; font-family:Georgia,"Times New Roman",serif; }
    .reader-body blockquote { border-left-color:#e06b56; color:#43566a; }
    .reader-body figure { margin:1.4em 0; }
    .reader-body figcaption { color:#65778a; font-size:13px; line-height:1.5; }
    .reader-body img { max-height:78vh; object-fit:contain; }
    .reader-error { border-color:#efd1c8; background:#fff8f5; color:#563b36; }
    button:focus-visible,a:focus-visible,summary:focus-visible { outline:3px solid #e06b56; outline-offset:3px; }
    @media (max-width:800px) {
      .shell { padding:17px 16px calc(42px + env(safe-area-inset-bottom)); }
      .layout { grid-template-columns:1fr; gap:21px; }
      .side { display:grid; grid-template-columns:1fr; }
      .masthead { padding-bottom:15px; }
      .brand-mark { width:42px; height:42px; }
      .intro { padding:17px 0 14px; }
      .story { border-radius:11px; }
      .story-image { max-height:260px; aspect-ratio:16/9; }
      .story-top { padding:15px 16px 13px; }
      .story h3 { font-size:19px; }
      .article-list { padding:4px 16px; }
      .article-row { grid-template-columns:minmax(0,1fr); gap:2px; }
      #reader { width:100%; height:100dvh; border-radius:0; }
      .reader-content { padding:24px 20px 40px; }
      .reader-content h2 { font-size:31px; }
      .reader-body { font-size:18px; line-height:1.72; }
    }
    @media (max-width:420px) {
      .private-note { font-size:0; }
      .private-note .lock { margin-top:5px; }
      .update-box { gap:9px; }
      .update-time { min-width:0; }
      .refresh { padding:9px 10px; }
      .region-tab { padding:8px 13px; font-size:13px; }
    }
    .brand { align-items:center; }
    .brand-logo { display:block; width:min(360px,100%); height:auto; max-height:88px; object-fit:contain; object-position:left center; }
    .visually-hidden { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
    @media (max-width:800px) { .brand-logo { width:min(330px,72vw); max-height:78px; } }
    @media (max-width:420px) { .brand-logo { width:min(286px,70vw); max-height:68px; } }
      /* Approved Scheljuist responsive editorial design */

:root{--paper:#f2f5f9;--white:#fff;--ink:#102b46;--muted:#607184;--line:#d8e1eb;--green:#0757e8;--green-light:#e9f1ff;--amber:#e06b56;--amber-light:#fff0eb;color-scheme:light}
html,body{background:var(--paper);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
.shell{max-width:none;padding:0 0 42px}.masthead{min-height:84px;padding:10px max(20px,calc((100vw - 1400px)/2));display:flex;align-items:center;gap:28px;color:white;background:#071f43;border:0}
.brand{flex:0 0 auto}.brand-logo{width:min(255px,28vw);max-height:70px}.top-nav{display:flex;align-self:stretch;align-items:center;gap:26px}
.top-nav a{height:100%;display:flex;align-items:center;color:#e7efff;text-decoration:none;font-size:15px}.top-nav a[aria-current=page]{color:#fff;border-bottom:3px solid #35a9ff}
.header-actions{display:flex;align-items:center;gap:18px;margin-left:auto}.private-note{color:#d5e0f0;font-size:12px}.lock{background:#44c28f;box-shadow:0 0 0 3px #153d5b}
.update-box{display:flex;align-items:center;gap:12px}.update-time{min-width:120px;color:#b8c8dc;text-align:left;font-size:12px}.update-time strong{color:#fff;font-size:13px}
.refresh{border:1px solid #315179;border-radius:11px;background:#173760;color:white;padding:7px 12px;font-size:22px;line-height:1}.refresh:hover{color:white;border-color:#5a8bd2;background:#204a7c}
.intro{display:none}.region-nav,.europe-nav,.state-line,.layout,.method,.footer{width:min(1400px,100%);margin-left:auto;margin-right:auto;padding-left:24px;padding-right:24px}
.region-nav{padding-top:18px;padding-bottom:13px;gap:10px}.region-tab{padding:10px 19px;border-color:#cbd7e5;color:#344e6a;background:#fff}.region-tab[aria-selected=true]{color:white;background:#0757e8;border-color:#0757e8}
.europe-nav{display:flex;margin-top:-3px;margin-bottom:12px;padding-top:0;gap:8px}.europe-nav[hidden]{display:none!important}.europe-tab{padding:8px 13px;background:white;color:#324c68}.europe-tab[aria-pressed=true]{border-color:#abc6ee;color:#0847b8;background:#e9f1ff}
.state-line{min-height:32px;margin-bottom:12px;color:#64778c}.state-dot{background:#32a476}.state-line.warning .state-dot{background:#d9912b}
.layout{display:grid;grid-template-columns:minmax(0,1fr);gap:26px}.section-heading{margin-bottom:14px;border-bottom:1px solid var(--line);padding-bottom:9px}.section-heading h2{font:700 29px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.03em}
.stories{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px}.story{border:1px solid #dfe6ee;border-radius:14px;box-shadow:0 2px 8px #102b460b}
.story:first-child{grid-column:span 2;display:grid;grid-template-columns:1.04fr .96fr;border-top:0}.story:first-child .story-image{grid-column:1;grid-row:1;height:100%;min-height:320px;max-height:none;aspect-ratio:auto;object-fit:cover}
.story:first-child .story-top{grid-column:2;grid-row:1;align-self:center;padding:24px}.story:first-child .story-top h3{font-size:clamp(23px,2.4vw,34px);line-height:1.16}.story:first-child .article-list{grid-column:1/-1}
.story-image{display:block;width:100%;max-height:220px;aspect-ratio:16/9;object-fit:cover;background:#e9edf0}.story-top{padding:16px 17px 13px}.story h3{font-size:18px;line-height:1.3;letter-spacing:-.02em}
.story h3 .reader-trigger{color:#102b46}.story h3 .reader-trigger:hover{color:#0757e8}.tag{background:#edf2f8;color:#38536e}.tag.politics{background:#e9f1ff;color:#0645b5}.tag.multiple{background:#fff0eb;color:#a74233}
.story-meta,.classification-note{color:#607184}.article-list{background:#fbfcfe}.article-list summary{color:#1b4777;font-weight:700}.source-link,.source-links a{color:#0757e8}
.side{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.side-card{margin:0;border-color:#dfe6ee;border-radius:14px;box-shadow:0 2px 8px #102b4608}.side-card h2{color:#102b46}
.method{margin-top:24px;border-color:#d8e1eb}.method summary{color:#164e91}.footer{margin-top:14px;color:#718197}
#reader{border-radius:16px}.reader-head{background:#071f43;color:white}.reader-head strong{color:white}.reader-original{color:#0757e8}.reader-body h2,.reader-body h3,.reader-body h4{color:#102b46;font-family:inherit}.reader-body blockquote{border-left-color:#0757e8}
button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #3ca9ff;outline-offset:3px}
@media(max-width:900px){.masthead{min-height:76px;padding:9px 18px;gap:16px}.brand-logo{width:min(215px,32vw)}.stories{grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.story:first-child{grid-column:1/-1}.region-nav,.europe-nav,.state-line,.layout,.method,.footer{padding-left:18px;padding-right:18px}}
@media(max-width:640px){.shell{padding:0 0 calc(30px + env(safe-area-inset-bottom))}.masthead{min-height:68px;padding:8px 13px;gap:7px;flex-wrap:wrap}.brand-logo{width:min(180px,41vw);max-height:53px}.top-nav{order:3;width:100%;height:34px;gap:23px}.top-nav a{font-size:13px}.header-actions{gap:7px}.private-note{display:none}.update-box{gap:6px}.update-time{min-width:0;font-size:10px}.update-time strong{font-size:12px}.refresh{padding:7px 9px;font-size:19px}
.region-nav,.europe-nav,.state-line,.layout,.method,.footer{padding-left:13px;padding-right:13px}.region-nav{padding-top:13px;gap:6px}.region-tab{padding:8px 11px;font-size:12px}.europe-nav{margin-bottom:9px;gap:5px}.europe-tab{padding:7px 9px;font-size:11px}.state-line{min-height:29px;font-size:11px}.section-heading h2{font-size:24px}
.stories{grid-template-columns:minmax(0,1fr);gap:12px}.story:first-child{grid-column:auto;display:block}.story:first-child .story-image{height:auto;min-height:0;max-height:270px;aspect-ratio:16/9}.story:first-child .story-top{padding:14px 15px 12px}.story:first-child .story-top h3{font-size:23px}.story-image{max-height:220px}.story-top{padding:13px 14px 11px}.story h3{font-size:18px}.article-list{padding:4px 14px}.side{grid-template-columns:1fr;gap:9px}
#reader{width:100%;height:100dvh;border-radius:0}.reader-content{padding:23px 19px 40px}.reader-content h2{font-size:31px}.reader-body{font-size:18px;line-height:1.72}}

  
/* Fine tuning to match the approved mobile-first mockup */
.masthead{border-bottom:0;border-bottom:3px solid #0b2d62;box-shadow:0 2px 8px rgba(8,31,67,.08)}
.brand-logo{filter:none}
.brand-logo text:first-of-type{fill:#fff}
.brand-logo text:last-of-type{fill:#56b7ff}
.header-actions{gap:14px}
.refresh{width:44px;height:42px;display:grid;place-items:center;padding:0;font-size:23px}
.story h3 .reader-trigger{display:block;width:100%;margin:0;padding:0;border:0;border-radius:0;background:transparent;text-align:left;color:var(--ink);font:inherit;line-height:inherit;cursor:pointer;appearance:none}
.story h3 .reader-trigger:hover{color:#0757e8;text-decoration:underline;text-underline-offset:3px}
.story h3{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
.story:first-child .story-top h3{font-size:clamp(23px,2.4vw,34px)}
.stories{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
.story:first-child{grid-column:span 2;grid-row:span 3}
.story:nth-child(2),.story:nth-child(3),.story:nth-child(4){grid-column:3;display:grid;grid-template-columns:96px minmax(0,1fr);align-content:start;border-radius:10px}
.story:nth-child(2) .story-image,.story:nth-child(3) .story-image,.story:nth-child(4) .story-image{grid-column:1;grid-row:1;width:96px;height:100%;min-height:96px;max-height:120px;aspect-ratio:1/1;object-fit:cover}
.story:nth-child(2) .story-top,.story:nth-child(3) .story-top,.story:nth-child(4) .story-top{grid-column:2;grid-row:1;padding:10px 11px}
.story:nth-child(2) h3,.story:nth-child(3) h3,.story:nth-child(4) h3{font-size:15px;line-height:1.26}
.story:nth-child(2) .story-meta,.story:nth-child(3) .story-meta,.story:nth-child(4) .story-meta{font-size:11px}
.story:nth-child(2) .article-list,.story:nth-child(3) .article-list,.story:nth-child(4) .article-list{grid-column:1/-1}
@media(max-width:900px) and (min-width:641px){
 .stories{grid-template-columns:repeat(2,minmax(0,1fr))}
 .story:first-child{grid-column:1/-1;grid-row:auto}
 .story:nth-child(2),.story:nth-child(3),.story:nth-child(4){grid-column:auto}
}
@media(max-width:640px){
 .masthead{min-height:76px;padding:8px 14px;display:flex;flex-wrap:nowrap;align-items:center;gap:8px}
 .brand-logo{width:min(220px,62vw);max-height:56px}
 .top-nav{display:none}
 .header-actions{margin-left:auto;gap:0}
 .update-box{display:flex;align-items:center;gap:8px}
 .update-time{font-size:11px;line-height:1.25}
 .update-time strong{font-size:13px}
 .refresh{width:40px;height:40px;padding:0;font-size:21px}
 .stories{grid-template-columns:minmax(0,1fr)}
 .story:first-child{grid-column:auto;grid-row:auto;display:block}
 .story:nth-child(2),.story:nth-child(3),.story:nth-child(4){grid-column:auto;display:block}
 .story:first-child .story-image,.story:nth-child(2) .story-image,.story:nth-child(3) .story-image,.story:nth-child(4) .story-image{display:block;width:100%;height:auto;min-height:0;max-height:270px;aspect-ratio:16/9;object-fit:cover}
 .story:first-child .story-top,.story:nth-child(2) .story-top,.story:nth-child(3) .story-top,.story:nth-child(4) .story-top{padding:14px 15px 12px}
 .story:first-child .story-top h3{font-size:22px}
 .story:nth-child(2) h3,.story:nth-child(3) h3,.story:nth-child(4) h3{font-size:18px}
 .story:nth-child(2) .story-meta,.story:nth-child(3) .story-meta,.story:nth-child(4) .story-meta{font-size:12px}
 .story h3 .reader-trigger{background:transparent}
}

  </style>
</head>
<body>
  <main class="shell">
    <header class="masthead">
      <div class="brand"><img class="brand-logo" src="/brand.svg" alt="Scheljuist Media Inc"><h1 class="visually-hidden">Scheljuist Media Inc</h1></div>
      <nav class="top-nav" aria-label="Hoofdnavigatie"><a href="#news-section" aria-current="page">Nieuws</a><a href="#sources">Bronnen</a></nav>
      <div class="header-actions"><div class="update-box"><button class="refresh" id="refresh" type="button" aria-label="Ververs nieuws">⟳</button><div class="update-time" id="updated">Nog niet bijgewerkt<strong>—</strong></div></div><div class="private-note"><span class="lock" aria-hidden="true"></span>Privé</div></div>
    </header>
    <nav class="region-nav" aria-label="Nieuwsregio"><button class="region-tab" data-region="all" aria-selected="true">Alle nieuws</button><button class="region-tab" data-region="belgium">België</button><button class="region-tab" data-region="europe">Europa</button><button class="region-tab" data-region="northAmerica">Noord-Amerika</button><button class="region-tab" data-region="southAmerica">Zuid-Amerika</button><button class="region-tab" data-region="asia">Azië</button><button class="region-tab" data-region="middleEast">Midden-Oosten</button><button class="region-tab" data-region="africa">Afrika</button><button class="region-tab" data-region="oceania">Oceanië</button></nav>
<nav class="europe-nav" id="europe-nav" aria-label="Onderverdeling van Europees nieuws" hidden style="display:none!important"><button class="europe-tab" data-europe-section="all">Alle Europa</button><button class="europe-tab" data-europe-section="netherlands">Nederland</button><button class="europe-tab" data-europe-section="germany">Duitsland</button><button class="europe-tab" data-europe-section="uk">Verenigd Koninkrijk</button><button class="europe-tab" data-europe-section="france">Frankrijk</button><button class="europe-tab" data-europe-section="spain">Spanje</button><button class="europe-tab" data-europe-section="italy">Italië</button><button class="europe-tab" data-europe-section="eu">Europese Unie</button><button class="europe-tab" data-europe-section="other">Andere Europese landen</button></nav>
<nav class="europe-nav" id="northamerica-nav" aria-label="Onderverdeling van Noord-Amerika" hidden style="display:none!important"><button class="europe-tab" data-northamerica-section="all">Alle Noord-Amerika</button><button class="europe-tab" data-northamerica-section="canada">Canada</button><button class="europe-tab" data-northamerica-section="usa">Verenigde Staten</button><button class="europe-tab" data-northamerica-section="mexico">Mexico</button></nav>
<nav class="europe-nav" id="oceania-nav" aria-label="Onderverdeling van Oceanië" hidden style="display:none!important"><button class="europe-tab" data-oceania-section="all">Alle Oceanië</button><button class="europe-tab" data-oceania-section="australia">Australië</button><button class="europe-tab" data-oceania-section="newZealand">Nieuw-Zeeland</button></nav>
<p class="state-line" id="status" role="status" aria-live="polite"><span class="state-dot"></span><span>Nieuws wordt opgehaald…</span></p>
    <div class="layout">
      <section id="news-section" aria-labelledby="region-title">
        <div class="section-heading"><h2 id="region-title">Alle nieuws</h2><span class="count" id="story-count"></span></div>
        <div class="stories" id="stories"><div class="empty"><strong>Even geduld</strong>De eerste nieuwsfeeds worden opgehaald.</div></div>
      </section>
      <aside class="side">
        
        <section class="side-card" id="sources"><h2>Bronnenstatus</h2><ul class="source-health" id="sources"><li>De feedstatus verschijnt na de eerste update.</li></ul></section>
        <section class="side-card"><h2>Uitgeverswebsites</h2><p>Open een uitgever om het volledige artikel en de context te lezen.</p><ul class="source-links" style="margin-top:10px"><li><a href="https://www.euronews.com/" target="_blank" rel="noopener noreferrer">Euronews</a></li><li><a href="https://www.politico.eu/" target="_blank" rel="noopener noreferrer">POLITICO Europe</a></li><li><a href="https://www.politico.com/" target="_blank" rel="noopener noreferrer">POLITICO US</a></li><li><a href="https://edition.cnn.com/" target="_blank" rel="noopener noreferrer">CNN · momenteel alleen als link</a></li><li><a href="https://www.vrt.be/vrtnws/nl/" target="_blank" rel="noopener noreferrer">VRT NWS</a></li><li><a href="https://allafrica.com/africa/" target="_blank" rel="noopener noreferrer">AllAfrica · feedcategorie Afrika</a></li></ul><p style="margin-top:9px">De koppen, publicatietijden en links van Euronews, POLITICO en VRT komen uit de RSS-feeds. CNN heeft momenteel geen actuele officiële RSS-feed die nieuwsberichten aanlevert.</p></section>
        <section class="side-card"><h2>Hoe de selectie werkt</h2><p>Meerdere bronnen over een vergelijkbare kop komen samen. Verhalen met meer verschillende bronnen en recentere publicaties staan eerder. Politiek wordt met herkenbare trefwoorden gemarkeerd; dat is geen oordeel over de kwaliteit of het belang.</p></section>
      </aside>
    </div>
    <details class="method"><summary>Regio, groepering en artikelen</summary><p>De regiofilters volgen de vaste indeling van de nieuwsfeed, niet de inhoud van het artikel. De bronherkomst blijft als aparte informatie zichtbaar. Brussel alleen is geen bewijs dat een verhaal over de EU gaat: lokale signalen leiden naar België, duidelijke EU-instellingen of beleid naar Europa. Onduidelijke gevallen volgen de bronrubriek en tonen de gebruikte indelingsgrond. Spotprenten worden herkend aan inhoudstype, categorie of een duidelijke titel zoals “cartoon van de dag”; een gewone nieuwsvermelding over cartoons blijft staan. Verwante koppen worden automatisch gegroepeerd met overeenkomsten tussen titelwoorden. Dat kan verschillende gebeurtenissen soms samenvoegen of een verhaal missen. Tik op een kop voor de artikeltekst wanneer een toegankelijke uitgeverspagina die aanbiedt. De leesweergave toont alleen inhoud die publiek beschikbaar is; login- en betaalmuren worden niet omzeild. Alinea’s, tussenkoppen, lijsten, citaten, afbeeldingen en bijschriften worden waar de bron ze aanbiedt overgenomen. Ontbreekt voldoende artikeltekst, dan zie je een melding met de link naar de uitgever. Er wordt geen samenvatting getoond; de volledige leesweergave wordt alleen gebruikt wanneer de uitgever voldoende artikeltekst publiek aanbiedt.</p></details>
    <p class="footer">De nieuwsfeeds verversen wanneer je deze pagina opent en daarna ongeveer elke 10 minuten zolang de pagina open is. De app ververst niet op de achtergrond wanneer je ze sluit. Artikels en eventuele betaalmuren blijven bij de oorspronkelijke uitgever.</p>
  </main>
  <dialog id="reader" aria-label="Artikel lezen"><div class="reader-head"><strong>Scheljuist Media Inc · artikel</strong><button class="reader-close" type="button" aria-label="Sluiten">×</button></div><div id="reader-body" class="reader-content"><p>Artikel wordt geladen…</p></div></dialog>
  <script>
    const regionNames = {all:"Alle nieuws",belgium:"België",europe:"Europa",northAmerica:"Noord-Amerika",asia:"Azië",southAmerica:"Zuid-Amerika",middleEast:"Midden-Oosten",africa:"Afrika",oceania:"Oceanië",unassigned:"Nog niet ingedeeld"};
    const europeSectionNames = {all:"Alle Europa", netherlands:"Nederland", germany:"Duitsland", uk:"Verenigd Koninkrijk", france:"Frankrijk", spain:"Spanje", italy:"Italië", eu:"Europese Unie", other:"Andere Europese landen"};
    const northAmericaSectionNames = {all:"Alle Noord-Amerika", canada:"Canada", usa:"Verenigde Staten", mexico:"Mexico"};
    const oceaniaSectionNames = {all:"Alle Oceanië", australia:"Australië", newZealand:"Nieuw-Zeeland"};
    let activeRegion = "all";
    let activeEuropeSection = "all";
    let activeNorthAmericaSection = "all";
    let activeOceaniaSection = "all";
    let latest = null;
    let updating = false;
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const dateLabel = (iso) => { if (!iso) return "Tijdstip onbekend"; const d = new Date(iso); return Number.isNaN(+d) ? "Tijdstip onbekend" : new Intl.DateTimeFormat("nl-BE", {dateStyle:"medium", timeStyle:"short"}).format(d); };
    function isDpgArticle(link) {
      try {
        const host = new URL(link).hostname.toLowerCase();
        return ["hln.be","nieuwsblad.be","demorgen.be","standaard.be"]
          .some(domain => host === domain || host.endsWith("." + domain));
      } catch { return false; }
    }
    function render() {
      document.querySelectorAll(".region-tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.region === activeRegion)));
      document.getElementById("region-title").textContent = regionNames[activeRegion];
      const europeNav = document.getElementById("europe-nav"); const showEuropeNav = activeRegion === "europe"; europeNav.hidden = !showEuropeNav; europeNav.setAttribute("aria-hidden", String(!showEuropeNav)); europeNav.style.setProperty("display", showEuropeNav ? "flex" : "none", "important");
      const northAmericaNav = document.getElementById("northamerica-nav"); const showNorthAmericaNav = activeRegion === "northAmerica"; northAmericaNav.hidden = !showNorthAmericaNav; northAmericaNav.setAttribute("aria-hidden", String(!showNorthAmericaNav)); northAmericaNav.style.setProperty("display", showNorthAmericaNav ? "flex" : "none", "important");
      if (!latest) return;
      const regionGroups = activeRegion === "all" ? latest.groups : latest.groups.filter(g => g.region === activeRegion);
      europeNav.querySelectorAll(".europe-tab").forEach(button => {
        const key=button.dataset.europeSection, count=key==="all"?regionGroups.length:regionGroups.filter(g=>g.europeSection===key).length;
        button.textContent=europeSectionNames[key]+" · "+count; button.setAttribute("aria-pressed",String(key===activeEuropeSection));
      });
      northAmericaNav.querySelectorAll(".europe-tab").forEach(button => {
        const key=button.dataset.northamericaSection, count=key==="all"?regionGroups.length:regionGroups.filter(g=>g.northAmericaSection===key).length;
        button.textContent=northAmericaSectionNames[key]+" · "+count; button.setAttribute("aria-pressed",String(key===activeNorthAmericaSection));
      });

      northAmericaNav.querySelectorAll(".europe-tab").forEach(button => {
        const key=button.dataset.northamericaSection, count=key==="all"?regionGroups.length:regionGroups.filter(g=>g.northAmericaSection===key).length;
        button.textContent=northAmericaSectionNames[key]+" · "+count; button.setAttribute("aria-pressed",String(key===activeNorthAmericaSection));
      });
      const oceaniaNav=document.getElementById("oceania-nav"),showOceaniaNav=activeRegion==="oceania";oceaniaNav.hidden=!showOceaniaNav;oceaniaNav.setAttribute("aria-hidden",String(!showOceaniaNav));oceaniaNav.style.setProperty("display",showOceaniaNav?"flex":"none","important");oceaniaNav.querySelectorAll(".europe-tab").forEach(button=>{const key=button.dataset.oceaniaSection,count=key==="all"?regionGroups.length:regionGroups.filter(g=>g.oceaniaSection===key).length;button.textContent=oceaniaSectionNames[key]+" · "+count;button.setAttribute("aria-pressed",String(key===activeOceaniaSection));});
      const groups=activeRegion==="europe"&&activeEuropeSection!=="all"?regionGroups.filter(g=>g.europeSection===activeEuropeSection):activeRegion==="northAmerica"&&activeNorthAmericaSection!=="all"?regionGroups.filter(g=>g.northAmericaSection===activeNorthAmericaSection):activeRegion==="oceania"&&activeOceaniaSection!=="all"?regionGroups.filter(g=>g.oceaniaSection===activeOceaniaSection):regionGroups;
      document.getElementById("story-count").textContent=groups.length?groups.length+" "+(groups.length===1?"verhaal":"verhalen"):"";
      const container=document.getElementById("stories");
      if(!groups.length){container.innerHTML='<div class="empty"><strong>Geen berichten gevonden</strong>De beschikbare feeds hebben op dit moment geen berichten in deze rubriek.</div>';return;}
      container.innerHTML=groups.map(group=>{
        const primary=group.articles[0], sources=[...new Set(group.articles.map(a=>a.source))], political=group.topics.includes("Politiek");
        const tags='<span class="tag">'+esc(regionNames[group.region]||"Nog niet ingedeeld")+'</span>'+(group.region==="europe"?'<span class="tag">'+esc(europeSectionNames[group.europeSection]||europeSectionNames.other)+'</span>':group.region==="northAmerica"?'<span class="tag">'+esc(northAmericaSectionNames[group.northAmericaSection]||"Noord-Amerika")+'</span>':group.region==="oceania"?'<span class="tag">'+esc(oceaniaSectionNames[group.oceaniaSection]||"Oceanië")+'</span>':"")+(political?'<span class="tag politics">Politiek</span>':"")+(sources.length>1?'<span class="tag multiple">'+sources.length+' bronnen</span>':"");
        const image=primary.image?'<img class="story-image" src="'+esc(primary.image)+'" alt="'+esc(primary.imageAlt||primary.title)+'" loading="lazy">':"";
        const sourceRows=group.articles.map(a=>'<li><a href="'+esc(a.link)+'" target="_blank" rel="noopener noreferrer">'+esc(a.source)+': '+esc(a.title)+' ↗</a><span>Bron gevestigd in '+esc(a.origin)+' · '+esc(dateLabel(a.published))+'</span></li>').join("");
        const feedSummary=primary.summary?'<p class="summary">'+esc(primary.summary)+'</p>':"";
        const rationale=primary.classificationBasis?'<p class="classification-note">Regio ingedeeld op basis van '+esc(primary.classificationBasis)+'.</p>':"";
        const headline=isDpgArticle(primary.link)
          ? '<a class="reader-trigger" data-reader-mode="publisher" href="'+esc(primary.link)+'" target="_blank" rel="noopener noreferrer">'+esc(primary.title)+' <span aria-label="Open bij uitgever">↗</span></a>'
          : '<button class="reader-trigger" type="button" data-reader-url="'+esc(primary.link)+'" data-reader-title="'+esc(primary.title)+'" data-reader-source="'+esc(primary.source)+'" data-reader-origin="'+esc(primary.origin)+'" data-reader-date="'+esc(primary.published||"")+'">'+esc(primary.title)+'</button>';
        return '<article class="story">'+image+'<div class="story-top"><div class="story-tags">'+tags+'</div><p class="story-meta">'+esc(primary.source)+' · bron gevestigd in '+esc(primary.origin)+' · '+esc(dateLabel(primary.published))+'</p><h3>'+headline+'</h3>'+rationale+'</div><details class="article-list"><summary>'+group.articles.length+' oorspronkelijke '+(group.articles.length===1?'bron':'bronnen')+'</summary><ul>'+sourceRows+'</ul></details></article>';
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
      } finally { updating = false; button.disabled = false; button.textContent = "⟳"; }
    }
    document.querySelectorAll(".region-tab").forEach(button => button.addEventListener("click", () => {activeRegion = button.dataset.region; render();}));
    document.querySelectorAll("#europe-nav .europe-tab").forEach(button => button.addEventListener("click", () => {activeEuropeSection = button.dataset.europeSection; render();}));
    document.querySelectorAll("#northamerica-nav .europe-tab").forEach(button => button.addEventListener("click", () => {activeNorthAmericaSection = button.dataset.northamericaSection; render();}));
    document.querySelectorAll("#oceania-nav .europe-tab").forEach(button => button.addEventListener("click", () => {activeOceaniaSection = button.dataset.oceaniaSection; render();}));
    const readerDialog=document.getElementById("reader"), readerBody=document.getElementById("reader-body"), readerCache=new Map();
    document.querySelector(".reader-close").addEventListener("click",()=>readerDialog.close());
    readerDialog.addEventListener("click",event=>{if(event.target===readerDialog)readerDialog.close();});
    document.getElementById("stories").addEventListener("click",async event=>{
      const trigger=event.target.closest(".reader-trigger");if(!trigger||trigger.dataset.readerMode==="publisher")return;
      const articleUrl=trigger.dataset.readerUrl;readerDialog.showModal();
      const cached=readerCache.get(articleUrl);if(cached){readerBody.innerHTML=cached;return;}
      readerBody.innerHTML='<p>Artikel wordt opgehaald bij '+esc(trigger.dataset.readerSource)+'…</p>';
      try{
        const query=new URLSearchParams({url:articleUrl,title:trigger.dataset.readerTitle,published:trigger.dataset.readerDate});
        const response=await fetch('/api/article?'+query.toString(),{headers:{'Accept':'application/json'},cache:'no-store'});
        const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Artikel is niet beschikbaar.');
        const published=data.published?dateLabel(data.published):dateLabel(trigger.dataset.readerDate),author=data.author?' · '+esc(data.author):'';
        const image=data.image&&!String(data.bodyHtml||"").includes("<img")?'<img class="reader-photo" src="'+esc(data.image)+'" alt="'+esc(data.imageAlt||data.title)+'">'+(data.imageCredit?'<p class="reader-credit">Foto: '+esc(data.imageCredit)+'</p>':''):'';
        const html='<h2>'+esc(data.title||trigger.dataset.readerTitle)+'</h2><p class="reader-byline">'+esc(trigger.dataset.readerSource)+' · bron gevestigd in '+esc(trigger.dataset.readerOrigin)+' · '+esc(published)+author+'</p><a class="reader-original" href="'+esc(articleUrl)+'" target="_blank" rel="noopener noreferrer">Naar het oorspronkelijke artikel ↗</a>'+image+'<div class="reader-body">'+data.bodyHtml+'</div>';
        readerCache.set(articleUrl,html);readerBody.innerHTML=html;
      }catch(error){readerBody.innerHTML='<h2>'+esc(trigger.dataset.readerTitle)+'</h2><div class="reader-error"><p>'+esc(error.message||'De volledige artikeltekst is nu niet toegankelijk.')+'</p><a class="reader-original" href="'+esc(articleUrl)+'" target="_blank" rel="noopener noreferrer">Open het oorspronkelijke artikel bij '+esc(trigger.dataset.readerSource)+' ↗</a></div>';}
    });
    document.getElementById("refresh").addEventListener("click", refreshNews);
    refreshNews();
    window.setInterval(() => { if (document.visibilityState === "visible") refreshNews(); }, 10 * 60 * 1000);
  </script>
</body>
</html>`;

const MANIFEST = JSON.stringify({
  name: "Nieuwsvenster",
  short_name: "Nieuwsvenster",
  description: "Een persoonlijk overzicht van nieuws per regio.",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#f4f6f8",
  theme_color: "#102b46",
  icons: [{src:"/icon.svg", sizes:"any", type:"image/svg+xml", purpose:"any maskable"}],
});

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="34" fill="#102b46"/><path d="M37 29h54v12H50v18h36v12H50v27H37z" fill="#fff"/><circle cx="91" cy="92" r="9" fill="#e06b56"/></svg>`;

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === "/api/news") {
      if (request.method !== "GET") return new Response("Method not allowed", {status:405});
      return Response.json(await getNews(), {headers:{"cache-control":"no-store"}});
    }
    if (url.pathname === "/api/summary") return summaryResponse(request, env.GEMINI_API_KEY);
    if (url.pathname === "/api/article") return articleResponse(request);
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
      const items = source.format === "html-section" ? parseAlJazeeraCategoryPage(xml, source) : parseFeed(xml, source);
      if (!items.length) throw new Error("De bron bevat geen herkenbare artikels.");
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

function parseAlJazeeraCategoryPage(html, source) {
  if (typeof html !== "string" || !html.trim()) return [];
  const articles = new Map();
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
    const hrefMatch = match[1].match(/\bhref\s*=\s*(["'])(.*?)\1/i);
    if (!hrefMatch) continue;
    let url;
    try { url = new URL(decodeHtmlEntities(hrefMatch[2]), "https://www.aljazeera.com"); } catch { continue; }
    if (url.protocol !== "https:" || !["www.aljazeera.com", "aljazeera.com"].includes(url.hostname.toLowerCase())) continue;
    if (!/^\/(?:(?:news|features|opinions|opinion|economy|program|sports)\/|news\/liveblog\/|video\/newsfeed\/)\d{4}\/\d{1,2}\/\d{1,2}\//i.test(url.pathname)) continue;
    const titleAttribute = match[1].match(/\b(?:aria-label|title)\s*=\s*(["'])(.*?)\1/i)?.[2] || "";
    const title = htmlToPlainText(match[2]) || htmlToPlainText(titleAttribute);
    if (title.length < 8 || title.length > 240) continue;
    const link = "https://www.aljazeera.com" + url.pathname + url.search;
    const key = canonicalLink(link);
    if (!key || articles.has(key) || isSportsArticle({title, link}) || isEditorialCartoon({title, link})) continue;
    const dateMatch = url.pathname.match(/\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//);
    const published = dateMatch ? new Date(Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]), 12)).toISOString() : "";
    articles.set(key, {
      title, link, image:"", imageAlt:title, categories:["Middle East"], mediaType:"", published, summary:"",
      source:source.name, sourceId:source.id, origin:source.origin, region:source.filterRegion || "unassigned",
      europeSection:"other", northAmericaSection:"other", oceaniaSection:"other",
      classificationBasis:source.filterRegion ? "vaste bronindeling" : "geen broncategorie ingesteld",
      topics:classifyTopics(title), domain:url.hostname.replace(/^www\./, ""),
    });
  }
  return [...articles.values()].slice(0, 30);
}

function parseFeed(xml, source) {
  if (typeof xml !== "string" || !/<(?:rss|feed|rdf:RDF)\b/i.test(xml)) return [];
  const blocks = [
    ...[...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item\s*>/gi)],
    ...[...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry\s*>/gi)],
  ].sort((a,b) => a.index - b.index).map(match => match[1]);
  return blocks.map(block => {
    const title = getTag(block, "title");
    const link = getFeedLink(block);
    const published = getTag(block, "pubDate") || getTag(block, "published") || getTag(block, "updated") || getTag(block, "dc:date");
    const description = getTag(block, "description") || getTag(block, "summary") || getTag(block, "content:encoded");
    if (!title || !safeHttpUrl(link)) return null;
    const categories = [...block.matchAll(/<category\b([^>]*)>([\s\S]*?)<\/category\s*>/gi)].map(match => stripMarkup(decodeXml(match[2] || match[1])).trim()).filter(Boolean);
    const mediaUrl = block.match(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*\burl=["']([^"']+)["'][^>]*>/i)?.[1] || block.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1] || "";
    const image = source.images === false ? "" : safeHttpUrl(mediaUrl);
    const mediaType = block.match(/<(?:media:content|enclosure)\b[^>]*\btype=["']([^"']+)["']/i)?.[1] || "";
    const text = stripMarkup(decodeXml(description));
    const cleanTitle = stripMarkup(decodeXml(title)).trim();
    if (isEditorialCartoon({title:cleanTitle,link,categories,mediaType}) || isSportsArticle({title:cleanTitle,categories,link,mediaType})) return null;
    const summary = source.feedUse === "description" && text ? publisherExcerpt(text) : "";
    const date = published ? new Date(published) : null;
    const normalizedDate = date && !Number.isNaN(+date) ? date.toISOString() : "";
    return {
      title: cleanTitle,
      link: safeHttpUrl(link),
      image,
      imageAlt: cleanTitle,
      categories,
      mediaType,
      published: normalizedDate,
      summary,
      source: source.name,
      sourceId: source.id,
      origin: source.origin,
      region: source.filterRegion || "unassigned",
      europeSection: source.filterRegion === "europe" ? source.filterSection || "other" : "other",
      northAmericaSection: source.filterRegion === "northAmerica" ? source.filterSection || "other" : "other",
      oceaniaSection: source.filterRegion === "oceania" ? source.filterSection || "other" : "other",
      classificationBasis: source.filterRegion ? "vaste bronindeling" : "geen broncategorie ingesteld",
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

function classifyRegion(text, fallback="world") {
 const v=stripMarkup(decodeXml(text)).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const local=/\b(brussels|bruxelles|brussel)\b/.test(v)&&/\b(mayor|burgemeester|city council|commune|municipal|straat|street|wijk|neighborhood|tram|metro|brussels city|stad brussel)\b/.test(v);
 const eu=/\b(european union|europese unie|european commission|european parliament|european council|eu policy|eu rules|eu law|eu regulation|eu ministers|eu leaders|europese commissie|europees parlement|europese raad)\b/.test(v);
 if(local)return "belgium";
 if(eu)return "europe";
 if(/\b(israel\w*|israele\w*|israeli\w*|netanyahu|eisenkot|gaza|palestin\w*|west bank|hamas|hezbollah|iran\w*|iraq\w*|syria\w*|lebanon\w*|jordan|yemen|saudi arabia|qatar|bahrain|kuwait|oman|united arab emirates|uae|emirati|emirates|middle east|mideast|persian gulf)\b/.test(v))return "middleEast";
 if(/\b(canada|canadian|canadien\w*|mexico|mexican|mexicana|mexicano\w*|united states|estados unidos|etats unis|verenigde staten|vs|u\.?s\.?|usa|white house|congress|senate|california|texas|new york|supreme court|north america)\b/.test(v))return "northAmerica";
 if(/\b(chile|colombia|peru|peruvian|brazil|brazilian|argentina|argentine|uruguay|paraguay|bolivia|ecuador|venezuela|guyana|suriname|south america|latin america)\b/.test(v))return "southAmerica";
 if(/\b(china|taiwan|japan|india|pakistan|afghanistan|south korea|north korea|korea|asia|asian|thailand|vietnam|indonesia|philippines|singapore|malaysia|bangladesh|sri lanka|myanmar|nepal|mongolia|cambodia)\b/.test(v))return "asia";
 if(/\b(africa|african|afrique|africain|africains|south africa|south african|kenya|kenyan|nigeria|nigerian|ghana|uganda|tanzania|ethiopia|ethiopian|senegal|rwanda|somalia|sudan|congo|zimbabwe|zambia|namibia|botswana|mozambique|angola|cameroon|ivory coast|cote d ivoire|mali|niger|burkina faso|libya|algeria|morocco|tunisia|african union)\b/.test(v))return "africa";
 if(/\b(oceania|oceanie|australia|australian|new zealand|aotearoa|pacific islands|pacific islander|pacific region|fiji|fijian|samoa|samoan|tonga|tongan|vanuatu|solomon islands|papua new guinea|kiribati|tuvalu|micronesia|palau|marshall islands|nauru|new caledonia|french polynesia)\b/.test(v))return "oceania";
 if(/\b(buitenland|abroad)\b/.test(v))return "world";
 if(/\b(europe|european|europa|france|frankrijk|germany|german|deutschland|deutsch|duitsland|duits|duitse|saksen|sachsen|berlin|poland|polen|ukraine|russia|rusland|moscow|moskou|kremlin|britain|british|united kingdom|uk|u\.?k\.?|england|scotland|wales|ireland|netherlands|nederland|italy|italie|spain|spanje|sweden|zweden|norway|noorwegen)\b/.test(v))return "europe";
 if(/\b(belgium|belgian|belgie|belgisch|flanders|wallonia|antwerp|ghent|vlaanderen)\b/.test(v))return "belgium";
 return fallback;
}

function classifyEuropeSection(text, fallback="other") {
  const value = stripMarkup(decodeXml(text)).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(european union|europese unie|european commission|european parliament|european council|eu\b|eu-|europese commissie|europees parlement|europese raad)\b/.test(value)) return "eu";
  if (/\b(netherlands|dutch|nederland|nederlands|nederlandse|holland|hague|den haag|amsterdam)\b/.test(value)) return "netherlands";
  if (/\b(germany|german|deutschland|deutsch|deutsche|duitsland|duits|duitse|berlin|bundestag|bundeskanzler|saxony-anhalt|sachsen-anhalt)\b/.test(value)) return "germany";
  if (/\b(united kingdom|great britain|grossbritannien|großbritannien|britain|british|briton|britons|brits|britse|britische|u\.?k\b|england|english|scotland|scottish|wales|welsh|northern ireland|london|westminster|house of commons|tories)\b/.test(value)) return "uk";
  if (/\b(france|french|frankrijk|frans|franse|paris|elysee|macron)\b/.test(value)) return "france";
  if (/\b(spain|spanish|espana|espanol|spanje|spaans|madrid|moncloa|sanchez)\b/.test(value)) return "spain";
  if (/\b(italy|italian|italia|italiano|italie|italiaans|roma|rome|meloni)\b/.test(value)) return "italy";
  if (/\b(portugal|portuguese|portugees|poland|polish|polen|poolse|ukraine|ukrainian|oekraïne|oekraïens|russia|russian|rusland|russisch|russische|norway|norwegian|noorwegen|zweden|sweden|swedish|finland|finnish|denmark|danish|denemarken|ireland|irish|ierland|austria|austrian|oostenrijk|switzerland|swiss|zwitserland|hungary|hungarian|hongarije|romania|romanian|roemenie|czechia|czech|tsjechie|slovakia|slovak|slowakije|slovenia|slovenian|slovenie|croatia|croatian|kroatie|greece|greek|griekenland|cyprus|malta|estonia|latvia|lithuania|albania|serbia|bosnia|moldova|belarus|luxembourg|luxemburg|iceland|turkey|turkish|turkije)\b/.test(value)) return "other";
  return fallback;
}

function classifyNorthAmericaSection(text, fallback="other") {
  const value = stripMarkup(decodeXml(text)).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(canada|canadian|ottawa|toronto|montreal|vancouver)\b/.test(value)) return "canada";
  if (/\b(mexico|mexican|mexico city|ciudad de mexico)\b/.test(value)) return "mexico";
  if (/\b(united states|estados unidos|etats unis|verenigde staten|u\.?s\.?|usa|white house|congress|senate|california|texas|new york|supreme court)\b/.test(value)) return "usa";
  return fallback;
}

function classifyTopics(text) {
  const value = stripMarkup(decodeXml(text)).toLowerCase();
  const topics = [];
  if (/\b(politics?|political|politica|politique|politiche|government|gobierno|governo|gouvernement|election|eleccion(?:es)?|elezione|elezioni|election|parliament|parlamento|parlement|minister|ministro|president|presidente|verkiez|regering|kabinet|stemmen|congress|senate|white house)\b/.test(value)) topics.push("Politiek");
  return topics;
}

function isSportsArticle({title="", categories=[], link="", mediaType=""}={}) {
  const categoryText = [...(Array.isArray(categories) ? categories : []), mediaType].join(" ").toLowerCase();
  const normalizedTitle = stripMarkup(decodeXml(title)).toLowerCase();
  const sportCategory = /\b(sport|sports|football|soccer|basketbal|basketball|tennis|rugby|cricket|golf|wielrennen|cycling|motorsport|formula\s*1|f1|olympics?|atletiek|athletics|hockey|baseball|boxing|mma)\b/i.test(categoryText);
  let path = "";
  try { path = new URL(link).pathname.toLowerCase(); } catch {}
  const sportPath = /\/(sport|sports|voetbal|football|soccer|basketbal|tennis|wielrennen|cycling|f1|motorsport)(?:\/|$)/i.test(path);
  const sportTitle = /\b(football|soccer|voetbal|basketbal|basketball|tennis|rugby|cricket|golf|wielrennen|wielrenner|ciclismo|formula\s*1|f1|motogp|olympische spelen|olympics?|atletiek|athletics|hockey|baseball|boksen|boxing|mma|trainer|coach|champions league|europa league|conference league|premier league|jupiler pro league|eredivisie|bundesliga|la liga|serie a|wimbledon|grand slam|tour de france|ronde van vlaanderen|play-offs|transfermarkt|doelpunt|scoort|matchverslag|wedstrijdverslag|wedstrijd|match|nederlaag|geblesseerd|blessure|rode duivel)\b/i.test(normalizedTitle);
  const footballEntity = /\b(anderlecht|club brugge|ajax|genk|union|union sg|stvv|sint-truiden|oh leuven|ohl|besiktas|trossard|timmy simons)\b/i.test(normalizedTitle);
  const footballContext = /\b(coach|trainer|ploeg|score|nederlaag|winst|wint|verliest|afgang|doelpunt|goal|geblesseerd|blessure|transfer|wedstrijd|match|competitie|kampioen|ex-club|komst van (?:de )?(?:ex-)?club)\b/i.test(normalizedTitle);
  return sportCategory || sportPath || sportTitle || (footballEntity && footballContext);
}
function groupStories(items) {
  const groups = [];
  const seenLinks = new Set();
  const sorted = [...items].filter(article => {
    if (isEditorialCartoon({title:article.title,link:article.link,categories:article.categories,mediaType:article.mediaType})) return false;
    if (isSportsArticle(article)) return false;
    const key = canonicalLink(article.link);
    if (!key || seenLinks.has(key)) return false;
    seenLinks.add(key);
    return true;
  }).sort((a,b) => timeValue(b.published) - timeValue(a.published));
  for (const article of sorted) {
    const words = titleWords(article.title);
    let target = groups.find(group => group.region === article.region && (article.region !== "europe" || group.europeSection === (article.europeSection || "other")) && (article.region !== "northAmerica" || group.northAmericaSection === (article.northAmericaSection || "other")) && (article.region !== "oceania" || group.oceaniaSection === (article.oceaniaSection || "other")) && !group.articles.some(a => a.link === article.link) && isRelated(words, group.words));
    if (!target) {
      target = {region:article.region, europeSection:article.europeSection || "other", northAmericaSection:article.northAmericaSection || "other", oceaniaSection:article.oceaniaSection || "other", articles:[], words, topics:[]}; groups.push(target);
    }
    target.articles.push(article);
    target.topics = [...new Set([...target.topics, ...article.topics])];
  }
  for (const group of groups) {
    group.articles.sort((a,b) => timeValue(b.published)-timeValue(a.published));
    if (group.region === "europe") group.europeSection = mostCommonEuropeSection(group.articles);
    if (group.region === "northAmerica") group.northAmericaSection = mostCommonNorthAmericaSection(group.articles);
    if (group.region === "oceania") group.oceaniaSection = mostCommonSection(group.articles, "oceaniaSection");
  }
  groups.sort((a,b) => distinctSources(b)-distinctSources(a) || politScore(b)-politScore(a) || timeValue(b.articles[0]?.published)-timeValue(a.articles[0]?.published));
  return groups;
}

function mostCommonSection(articles, field) { const counts=new Map(); for (const article of articles) { const key=article[field]||"other"; counts.set(key,(counts.get(key)||0)+1); } return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]||"other"; }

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
  const order = ["eu", "netherlands", "germany", "uk", "france", "spain", "italy", "other"];
  return [...counts].sort((a,b) => b[1]-a[1] || order.indexOf(a[0])-order.indexOf(b[0]))[0]?.[0] || "other";
}
function mostCommonNorthAmericaSection(articles) {
  const counts = new Map();
  for (const article of articles) { const section = article.northAmericaSection || "other"; counts.set(section, (counts.get(section) || 0) + 1); }
  const order = ["canada", "usa", "mexico", "other"];
  return [...counts].sort((a,b) => b[1]-a[1] || order.indexOf(a[0])-order.indexOf(b[0]))[0]?.[0] || "other";
}
function politScore(group) { return group.topics.includes("Politiek") ? 1 : 0; }
function timeValue(value) { const result = Date.parse(value || ""); return Number.isNaN(result) ? 0 : result; }
function canonicalLink(value) {
  try { const url = new URL(value); url.hostname = url.hostname.replace(/^www\./i, ""); url.hash = ""; url.search = ""; return url.href.replace(/\/$/, ""); }
  catch { return ""; }
}


// Explicit publisher domains supported by the article reader. Redirect destinations are checked too.
const ARTICLE_HOSTS = [
  "standaard.be", "hln.be", "nieuwsblad.be", "demorgen.be",
  "npr.org", "theguardian.com", "nos.nl", "tagesschau.de", "euronews.com",
  "politico.eu", "politico.com", "vrt.be", "vrtnws.be", "cnn.com",
  "globalnews.ca", "jornada.com.mx", "mercopress.com", "lemonde.fr",
  "elpais.com", "rainews.it", "africanews.com", "allafrica.com",
  "bbc.com", "bbc.co.uk", "bbci.co.uk", "news24.com", "sbs.com.au", "theconversation.com", "aljazeera.com",
];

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
  if (!hostAllowed) throw new SummaryError(400, "Deze uitgever is niet ingesteld voor volledige artikelweergave.");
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
      try {
        current = checkedArticleUrl(redirected.href);
      } catch (error) {
        if (error instanceof SummaryError && error.status === 400) {
          throw new SummaryError(403, "De uitgever verwees naar een niet-ondersteunde of afgeschermde pagina. Open het originele artikel bij de uitgever.");
        }
        throw error;
      }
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
    if (/subscribe to continue reading|subscribe to unlock|only subscribers can read|sign in to continue reading|log in to read|alleen voor abonnees|abonneer om verder te lezen|only in the app|must read this article in the app|artikel alleen in de app|alleen in de app lezen|student digitaal-abonnement/i.test(html)) {
      throw new SummaryError(403, "Dit artikel lijkt toegang via abonnement of login te vragen. De site omzeilt die toegang niet.");
    }
    return {html, finalUrl:current.href};
  }
  throw new SummaryError(502, "De artikelpagina verwijst te vaak door.");
}

async function articleResponse(request) {
  if (request.method !== "GET") return Response.json({error:"Gebruik GET voor deze aanvraag."}, {status:405});
  const url = new URL(request.url);
  try {
    const {html, finalUrl} = await fetchArticleHtml(url.searchParams.get("url") || "");
    const doc = extractArticleDocument(html, finalUrl, {title:url.searchParams.get("title") || "", published:url.searchParams.get("published") || ""});
    if (!doc) throw new SummaryError(422, "Er is onvoldoende volledige, openbaar toegankelijke artikeltekst gevonden. Open het oorspronkelijke artikel bij de uitgever.");
    return Response.json(doc, {headers:{"cache-control":"no-store"}});
  } catch (error) {
    const status = error instanceof SummaryError ? error.status : 502;
    const message = error instanceof SummaryError ? error.publicMessage : "Het artikel kan nu niet worden weergegeven.";
    return Response.json({error:message}, {status,headers:{"cache-control":"no-store"}});
  }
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

export {SOURCES, getNews, parseFeed, parseAlJazeeraCategoryPage, classifyRegion, classifyEuropeSection, classifyTopics, groupStories, isSportsArticle, checkedArticleUrl, extractArticleText, summarizeArticle, articleResponse, summaryResponse};
