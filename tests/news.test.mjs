import test from "node:test";
import assert from "node:assert/strict";
import worker, {SOURCES, checkedArticleUrl, classifyRegion, classifyEuropeSection, classifyTopics, extractArticleText, groupStories, parseFeed, parseAlJazeeraCategoryPage} from "../worker/index.js";
import {extractArticleDocument} from "../worker/article-content.js";

const source = {id:"feed-a", name:"Redactie A", origin:"België", region:"world", filterRegion:"europe", filterSection:"eu", url:"https://example.test/rss", feedUse:"description"};

test("Al Jazeera Middle East category page yields only dated Al Jazeera story links", () => {
  const configured = SOURCES.find(item => item.id === "aljazeera-middle-east");
  assert.ok(configured);
  assert.equal(configured.url, "https://www.aljazeera.com/middle-east/");
  assert.equal(configured.filterRegion, "middleEast");
  assert.equal(configured.origin, "Qatar");
  assert.ok(checkedArticleUrl("https://www.aljazeera.com/news/2026/12/12/example-story").href.startsWith("https://www.aljazeera.com/"));

  const html = `<main>
    <a href="/news/2026/12/12/iran-example"><span>Iran announces new regional talks</span></a>
    <a href="/news/2026/12/12/iran-example" aria-label="Iran announces new regional talks"><img alt=""></a>
    <a href="/video/newsfeed/2026/12/12/hezbollah-example">Explainer on Lebanon tensions</a>
    <a href="https://other.example/news/2026/12/12/not-aljazeera">Outside story</a>
    <a href="/middle-east/">Middle East home</a>
  </main>`;
  const items = parseAlJazeeraCategoryPage(html, configured);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, "Iran announces new regional talks");
  assert.equal(items[0].region, "middleEast");
  assert.equal(items[0].categories[0], "Middle East");
  assert.equal(items[0].published, "2026-12-12T12:00:00.000Z");
  assert.equal(items[1].title, "Explainer on Lebanon tensions");
  assert.equal(items[1].published, "2026-12-12T12:00:00.000Z");
});

test("RSS items expose safe title, link, date, and allowed feed description", () => {
  const xml = `<?xml version="1.0"?><rss><channel><item><title><![CDATA[EU leaders agree on budget &amp; climate]]></title><link>https://news.example/story</link><pubDate>Wed, 10 Dec 2026 10:00:00 GMT</pubDate><description><![CDATA[The European Commission presented a new plan.]]></description></item></channel></rss>`;
  const [article] = parseFeed(xml, source);
  assert.equal(article.title, "EU leaders agree on budget & climate");
  assert.equal(article.link, "https://news.example/story");
  assert.equal(article.summary, "The European Commission presented a new plan.");
  assert.equal(article.region, "europe");
  assert.equal(article.europeSection, "eu");
  assert.equal(article.published, "2026-12-10T10:00:00.000Z");
});

test("Atom entries with link attributes are parsed", () => {
  const atom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><entry><title>EU leaders meet in Brussels</title><link rel="self" href="https://news.example/api/item"/><link rel="alternate" href="https://news.example/story"/><published>2026-12-10T10:00:00Z</published><summary>Do not display</summary></entry></feed>`;
  const [article] = parseFeed(atom, {...source, feedUse:"title-only"});
  assert.equal(article.title, "EU leaders meet in Brussels");
  assert.equal(article.link, "https://news.example/story");
  assert.equal(article.published, "2026-12-10T10:00:00.000Z");
  assert.equal(article.summary, "");
});

test("RSS parser drops unsafe links and suppresses descriptions for title-only feeds", () => {
  const xml = `<rss><item><title>Politics item</title><link>javascript:alert(1)</link><description>Do not display</description></item></rss>`;
  assert.deepEqual(parseFeed(xml, source), []);
  const safe = `<rss><item><title>Politics item</title><link>https://example.test/p</link><description>Do not display</description></item></rss>`;
  assert.equal(parseFeed(safe, {...source, feedUse:"title-only"})[0].summary, "");
});

test("NOS and tagesschau feeds are configured to display headlines only", () => {
  for (const id of ["nos-politics", "nos-abroad", "tagesschau-abroad"]) {
    const configured = SOURCES.find(item => item.id === id);
    assert.ok(configured, `${id} feed is configured`);
    assert.equal(configured.feedUse, "title-only");
  }
  const xml = `<rss><item><title>Politics item</title><link>https://example.test/p</link><description>Do not display</description></item></rss>`;
  for (const id of ["nos-politics", "nos-abroad", "tagesschau-abroad"]) {
    assert.equal(parseFeed(xml, SOURCES.find(item => item.id === id))[0].summary, "");
  }
});

test("new publisher feeds display only headlines, dates and links", () => {
  const expected = new Map([
    ["euronews-europe", "Euronews · EU-nieuws"],
    ["euronews-world", "Euronews · Wereld"],
    ["politico-europe", "POLITICO Europe"],
    ["politico-us", "POLITICO US"],
    ["vrt-nws", "VRT NWS"],
  ]);
  for (const [id, name] of expected) {
    const configured = SOURCES.find(item => item.id === id);
    assert.ok(configured, `${id} feed is configured`);
    assert.equal(configured.name, name);
    assert.equal(configured.feedUse, "title-only");
  }
  const xml = `<rss><item><title>Politics item</title><link>https://example.test/p</link><pubDate>Wed, 10 Dec 2026 10:00:00 GMT</pubDate><description>Do not display</description></item></rss>`;
  for (const id of expected.keys()) {
    const [article] = parseFeed(xml, SOURCES.find(item => item.id === id));
    assert.equal(article.summary, "");
    assert.equal(article.title, "Politics item");
    assert.equal(article.published, "2026-12-10T10:00:00.000Z");
  }
  assert.equal(SOURCES.some(item => item.id === "cnn"), false);
});

test("region uses story geography before the publisher feed fallback", () => {
  assert.equal(classifyRegion("Belgian cabinet faces confidence vote", "world"), "belgium");
  assert.equal(classifyRegion("U.S. Senate begins vote", "world"), "northAmerica");
  assert.equal(classifyRegion("European Commission proposes new policy", "world"), "europe");
  assert.equal(classifyRegion("Israel's parliament votes on a new government; NPR reports", "usa"), "middleEast");
  assert.equal(classifyRegion("Putin discusses Ukraine in a televised conference", "world"), "europe");
  assert.equal(classifyRegion("UK government announces a new policy", "world"), "europe");
  assert.equal(classifyRegion("In de VS veroorzaakt AI-assistent Muse hinder", "world"), "northAmerica");
  assert.equal(classifyRegion("FBI-directeur bracht in het geheim bezoek aan Moskou", "world"), "europe");
  assert.equal(classifyRegion("Duitse deelstaat Saksen-Anhalt", "world"), "europe");
  assert.equal(classifyRegion("Weaponisation of hunger in Sudan war is an affront to humanity, says UK minister", "world"), "africa");
  assert.equal(classifyRegion("Duitsland krijgt nieuwe donorwet", "world"), "europe");
  assert.equal(classifyRegion("Nieuws uit het buitenland", "belgium"), "world");
  assert.equal(classifyRegion("Aid convoy reaches remote town", "world"), "world");
});

test("European stories are split by country and EU topic", () => {
  assert.equal(classifyEuropeSection("Dutch cabinet announces a policy", "other"), "netherlands");
  assert.equal(classifyEuropeSection("German Bundestag votes on a new law", "other"), "germany");
  assert.equal(classifyEuropeSection("Duitsland krijgt nieuwe donorwet", "other"), "germany");
  assert.equal(classifyEuropeSection("UK government announces a policy", "other"), "uk");
  assert.equal(classifyEuropeSection("Großbritannien plant ein Social-Verbot", "other"), "uk");
  assert.equal(classifyEuropeSection("European Commission proposes new policy", "other"), "eu");
  assert.equal(classifyEuropeSection("Swiss government announces a policy", "other"), "other");
  assert.equal(classifyEuropeSection("A Europe story without a named place", "other"), "other");
  assert.equal(classifyEuropeSection("Dutch cabinet", "netherlands"), "netherlands");
});

test("grouped European stories use the most common article subregion", () => {
  const article = (title, domain, europeSection) => ({title, domain, region:"europe", europeSection, source:domain, origin:"Nederland", link:`https://${domain}/story`, published:"2026-12-10T10:00:00.000Z", topics:[], summary:""});
  const [group] = groupStories([
    article("Dutch cabinet announces new policy", "nos.test", "netherlands"),
    article("Dutch government announces new policy", "guardian.test", "netherlands"),
  ]);
  assert.equal(group.europeSection, "netherlands");
});

test("political marker and cross-source story grouping are deterministic", () => {
  const article = (title, domain, region="europe") => ({title, domain, region, source:domain, origin:"Verenigd Koninkrijk", link:`https://${domain}/story`, published:"2026-12-10T10:00:00.000Z", topics:classifyTopics(title), summary:""});
  const groups = groupStories([
    article("European Commission announces new climate rules", "news-one.test"),
    article("EU Commission outlines new climate rules", "news-two.test"),
    article("New smartphone launched by technology firm", "news-three.test"),
    article("European Commission election debate", "news-four.test", "usa"),
  ]);
  const linked = groups.find(group => group.articles.some(item => item.title.includes("climate")));
  assert.equal(linked.articles.length, 2);
  assert.equal(linked.region, "europe");
  assert.equal(linked.topics.includes("Politiek"), false);
  assert.equal(groups.some(group => group.articles.length > 1 && group.articles.some(item => item.region === "usa")), false);
});

test("identical article links imported from multiple feeds appear once", () => {
  const article = (link, domain) => ({title:"Putin discusses Ukraine", domain, region:"europe", source:domain, link, published:"2026-12-10T10:00:00.000Z", topics:[], summary:""});
  const groups = groupStories([
    article("https://theguardian.com/story?utm_source=feed", "theguardian.com"),
    article("https://www.theguardian.com/story#latest", "theguardian.com"),
  ]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].articles.length, 1);
});


test("article extraction prefers the publisher article body over an earlier teaser and preserves structure", () => {
  const paragraph = "The government has published details of a policy after several weeks of negotiations. ";
  const fullText = paragraph.repeat(6);
  const html = `<html><article class="related-story"><p>Short recommendation.</p></article>
    <div class="article__content"><figure><img src="https://demorgen.be/photo.jpg" width="900" alt="Parliament">
      <figcaption>Photo News · Photographer Name</figcaption></figure>
      <p>${fullText}</p><h2>Next steps</h2><blockquote><p>We will continue the talks.</p></blockquote></div></html>`;
  const article = extractArticleDocument(html,"https://www.demorgen.be/story",{title:"Test story"});
  assert.match(article.bodyText,/government has published details/);
  assert.doesNotMatch(article.bodyText,/Short recommendation/);
  assert.match(article.bodyHtml,/<h2>Next steps<\/h2>/);
  assert.match(article.bodyHtml,/Photo News/);
  assert.match(article.bodyHtml,/https:\/\/demorgen\.be\/photo\.jpg/);
});
test("article text extraction uses article paragraphs and ignores page furniture", () => {
  const first = "The government announced a new policy after months of negotiations. ".repeat(7);
  const second = "Officials said the proposal will now go to parliament for debate. ".repeat(7);
  const html = "<html><nav>Navigation and cookie settings</nav><article><h1>Headline only</h1><p>" + first + "</p><p>" + second + "</p></article><aside>Related stories</aside></html>";
  const text = extractArticleText(html);
  assert.ok(text.length > 500);
  assert.match(text, /months of negotiations/);
  assert.doesNotMatch(text, /Navigation|Related stories|Headline only/);
});

test("article summary fetch allows only HTTPS publisher domains", () => {
  assert.equal(checkedArticleUrl("https://www.politico.com/news/story").hostname, "www.politico.com");
  assert.throws(() => checkedArticleUrl("http://www.cnn.com/story"), /beveiligde artikellinks/);
  assert.throws(() => checkedArticleUrl("https://example.test/story"), /uitgever is niet ingesteld/);
});

test("article reader allowlist covers every connected publisher family", () => {
  const domains = [
    "standaard.be", "hln.be", "nieuwsblad.be", "demorgen.be",
    "npr.org", "theguardian.com", "nos.nl", "tagesschau.de", "euronews.com",
    "politico.eu", "politico.com", "vrt.be", "vrtnws.be", "cnn.com",
    "globalnews.ca", "jornada.com.mx", "mercopress.com", "lemonde.fr",
    "elpais.com", "rainews.it", "africanews.com", "allafrica.com",
    "bbc.com", "bbc.co.uk", "bbci.co.uk", "news24.com", "sbs.com.au", "theconversation.com",
  ];
  for (const domain of domains) {
    assert.equal(checkedArticleUrl(`https://${domain}/story`).hostname, domain);
  }
  assert.throws(() => checkedArticleUrl("https://globalnews.ca.attacker.test/story"), /uitgever is niet ingesteld/);
});

test("summary endpoint clearly reports missing private Gemini configuration", async () => {
  const response = await worker.fetch(new Request("https://local.test/api/summary?url=https%3A%2F%2Fwww.politico.com%2Fnews%2Fstory"));
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /Gemini-sleutel/);
});

test("worker serves the PWA shell, manifest, and a clear not-found response", async () => {
  const home = await worker.fetch(new Request("https://local.test/"));
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /Scheljuist Media Inc/);
  assert.match(html, /function isDpgArticle/);
  assert.match(html, /data-reader-mode="publisher"/);
  assert.match(html, /Euronews/);
  assert.match(html, /POLITICO Europe/);
  assert.match(html, /POLITICO US/);
  assert.match(html, /CNN/);
  assert.match(html, /CNN · momenteel alleen als link/);
  assert.match(html, /Nederland/);
  assert.match(html, /Duitsland/);
  assert.match(html, /Verenigd Koninkrijk/);
  assert.match(html, /Europese Unie/);
  assert.match(html, /Andere Europese landen/);
  const manifest = await worker.fetch(new Request("https://local.test/manifest.webmanifest"));
  assert.equal(manifest.status, 200);
  assert.equal((await manifest.json()).display, "standalone");
  const missing = await worker.fetch(new Request("https://local.test/missing"));
  assert.equal(missing.status, 404);
});


test("All connected feeds have fixed filter categories that ignore article text", () => {
  assert.equal(SOURCES.length, 53);
  assert.ok(SOURCES.every(item => item.filterRegion), "every configured feed has a fixed category");
  const canada = SOURCES.find(item => item.id === "cbc-canada");
  assert.equal(canada.filterRegion, "northAmerica");
  assert.equal(canada.filterSection, "canada");
  const xml = `<rss><item><title>US president visits Ottawa</title><link>https://cbc.example/story</link></item></rss>`;
  const [article] = parseFeed(xml, canada);
  assert.equal(article.region, "northAmerica");
  assert.equal(article.northAmericaSection, "canada");
  const unknown = parseFeed(xml, {...source, filterRegion:undefined});
  assert.equal(unknown[0].region, "unassigned");
});

test("Europe, North America and Oceania source subsections come from fixed feed mappings", () => {
  for (const [id, region, section] of [
    ["guardian-world","europe","uk"], ["euronews-world","europe","eu"],
    ["lemonde-asia","asia",undefined], ["conversation-new-zealand","oceania","newZealand"],
    ["globalnews-canada","northAmerica","canada"], ["france24-americas","northAmerica",undefined]
  ]) {
    const item = SOURCES.find(source => source.id === id);
    assert.ok(item, `${id} is connected`);
    assert.equal(item.filterRegion, region);
    assert.equal(item.filterSection, section);
  }
});
