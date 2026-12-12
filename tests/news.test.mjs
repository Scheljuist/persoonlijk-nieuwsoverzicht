import test from "node:test";
import assert from "node:assert/strict";
import worker, {SOURCES, checkedArticleUrl, classifyRegions, classifyRegionsSafely, classifyEuropeSection, classifyTopics, extractArticleText, groupStories, groupsForRegion, parseFeed} from "../worker/index.js";
import {extractArticleDocument} from "../worker/article-content.js";
import {mapPublisherLabels} from "../worker/publisher-categories.js";

const source = {id:"feed-a", name:"Redactie A", origin:"België", region:"world", url:"https://example.test/rss", feedUse:"description"};

test("RSS items expose safe title, link, date, and allowed feed description", () => {
  const xml = `<?xml version="1.0"?><rss><channel><item><title><![CDATA[EU leaders agree on budget &amp; climate]]></title><link>https://news.example/story</link><pubDate>Wed, 10 Dec 2026 10:00:00 GMT</pubDate><description><![CDATA[The European Commission presented a new plan.]]></description></item></channel></rss>`;
  const [article] = parseFeed(xml, source);
  assert.equal(article.title, "EU leaders agree on budget & climate");
  assert.equal(article.link, "https://news.example/story");
  assert.equal(article.summary, "The European Commission presented a new plan.");
  assert.ok(article.regions.includes("europe"));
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

test("content based classification covers actual article examples and uncertainty", () => {
  const cases = [
    {title:"Trump kondigt na gesprek met Poetin staakt-het-vuren aan tijdens jaarwisseling", want:["northAmerica","europe"]},
    {title:"Trump kondigt tijdelijk bestand in Oekraïne aan", want:["northAmerica","europe"]},
    {title:"Belgium's king rejects prime minister's resignation, tells coalition to resume budget talks", intro:"The European Commission has forecast Belgium's debt to rise to 110% of its gross domestic product this year.", want:["belgium"]},
    {title:"EU unveils ‘buy European’ public procurement rules to counter China", intro:"The European Commission's regulation would give public sector buyers legal certainty; the rules respond to industrial policies from Washington and Beijing.", want:["europe","asia"]},
    {title:"Trams 81,51 begin partial return on 19 December", intro:"Brussels trams 81 and 51 will partly resume their usual routes from Saturday 19 December, public transport operator STIB announced on Wednesday.", want:["belgium"]},
    {title:"Belgian asylum rules challenged under EU law", intro:"Belgian authorities defend their migration rules; the court considers European Union law.", want:["europe","belgium"]},
    {title:"A minister mentions Canada during a speech about local schools", want:[]},
    {title:"Global climate accord signed by leaders from Europe, Asia and Africa", want:["europe","asia","africa","world"]},
  ];
  for (const example of cases) assert.deepEqual(classifyRegions(example).regions,example.want,example.title);
  assert.equal(classifyRegions(cases[0]).uncertain,true);
  assert.equal(classifyRegions(cases[2]).uncertain,false);
  assert.equal(classifyRegions(cases[6]).uncertain,true);
});

test("feed provenance is separate and weak headlines are not forced to the publisher region", () => {
  const xml = `<rss><item><title>A minister mentions Canada during a speech about local schools</title><link>https://hln.be/story</link><description>Do not display</description><category>Local</category></item></rss>`;
  const article = parseFeed(xml, {...source, name:"HLN", origin:"België", region:"belgium", feedUse:"title-only"})[0];
  assert.deepEqual(article.regions,[]);
  assert.equal(article.origin,"België");
  assert.equal(article.uncertain,true);
});

test("feed-level region hints do not classify every article from a regional feed", () => {
  const genericXml = `<rss><item><title>Budget talks begin after election</title><link>https://example.test/story</link></item></rss>`;
  const scoped = parseFeed(genericXml, {...source, id:"guardian-us", origin:"Verenigd Koninkrijk", region:"northAmerica", feedUse:"title-only"})[0];
  assert.deepEqual(scoped.regions,[]);
  assert.equal(scoped.uncertain,true);

  const taggedXml = `<rss><item><title>Milwaukee mosque shooting leaves two dead</title><link>https://example.test/milwaukee</link><category>United States</category></item></rss>`;
  const tagged = parseFeed(taggedXml, {...source, id:"guardian-us", origin:"Verenigd Koninkrijk", region:"northAmerica", feedUse:"title-only"})[0];
  assert.deepEqual(tagged.regions,["northAmerica"]);
  assert.equal(tagged.northAmericaSection,"usa");
  assert.equal(tagged.uncertain,false);

  const BelgianHomepage = parseFeed(genericXml, {...source, id:"hln-be", origin:"België", region:"belgium", feedUse:"title-only"})[0];
  assert.deepEqual(BelgianHomepage.regions,[]);
  assert.equal(BelgianHomepage.uncertain,true);

  const genericWorldFeed = parseFeed(genericXml, {...source, id:"euronews-world", origin:"Frankrijk", region:"world", feedUse:"title-only"})[0];
  assert.deepEqual(genericWorldFeed.regions,[]);
});
test("multi-region story is one card in each relevant view and deduplicated once", () => {
  const item = (link, regions, title="Trump and Putin negotiate a Ukraine ceasefire") => ({title,link,regions,source:"A",domain:"a.test",published:"2026-12-10T10:00:00.000Z",topics:[],europeSection:"ukraine",northAmericaSection:"usa"});
  const grouped = groupStories([item("https://a.test/story",["europe","northAmerica"]),item("https://a.test/story?utm_source=x",["europe"])]);
  assert.equal(grouped.length,1);
  assert.deepEqual(grouped[0].regions,["europe","northAmerica"]);
  assert.equal(grouped.filter(group=>group.regions.includes("europe")).length,1);
  assert.equal(grouped.filter(group=>group.regions.includes("northAmerica")).length,1);
  assert.equal(groupsForRegion(grouped,"europe").length,1);
  assert.equal(groupsForRegion(grouped,"northAmerica").length,1);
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
  assert.equal(classifyEuropeSection("Dutch cabinet", "netherlands"), "other");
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
  assert.ok(linked.regions.includes("europe"));
  assert.equal(linked.topics.includes("Politiek"), false);
  assert.equal(groups.some(group => group.articles.length > 1 && group.regions.includes("usa")), false);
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
  assert.match(html, /function groupsForRegion\(groups, region\)/);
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


test("Brussels EU policy and local Brussels transit use different regions", () => {
  const euPolicy = classifyRegions({title:"EU policy agreed in Brussels after talks with China",categories:["EU policy"]});
  assert.ok(euPolicy.regions.includes("europe"));
  assert.ok(euPolicy.regions.includes("asia"));
  assert.equal(euPolicy.regions.includes("belgium"), false);
  const local = classifyRegions({title:"Brussel breidt tramdienst uit na beslissing gemeenteraad"});
  assert.deepEqual(local.regions, ["belgium"]);
});

test("classification exceptions keep the article visible as uncertain", () => {
  const failed = classifyRegionsSafely({title:"Unfamiliar story"}, () => { throw new Error("classifier failure"); });
  assert.deepEqual(failed.regions, []);
  assert.equal(failed.uncertain, true);
  assert.match(failed.classificationBasis, /blijft zichtbaar/);
  const groups = groupStories([{title:"Unfamiliar story",link:"https://example.test/a",regions:failed.regions,uncertain:failed.uncertain,source:"Example",domain:"example.test",topics:[]}]);
  assert.equal(groupsForRegion(groups,"all").length, 1);
  assert.equal(groupsForRegion(groups,"unclassified").length, 1);
});

test("legacy single-region article records remain visible during migration", () => {
  const legacy = {region:"belgium",articles:[{title:"Old record",link:"https://example.test/old"}],topics:[]};
  assert.equal(groupsForRegion([legacy],"belgium").length, 1);
  assert.equal(groupsForRegion([legacy],"all").length, 1);
  assert.equal(groupsForRegion([legacy],"europe").length, 0);
});

test("publisher-origin world fallback does not become a content region", () => {
  const xml = "<rss><item><title>A minister mentions Canada during a speech about local schools</title><link>https://news.example/story</link></item></rss>";
  const [article] = parseFeed(xml, {...source, origin:"Frankrijk", region:"world", feedUse:"title-only"});
  assert.deepEqual(article.regions, []);
  assert.equal(article.uncertain, true);
  assert.equal(article.origin,"Frankrijk");
});

test("publisher taxonomy signals map to regions while publisher origin stays separate", () => {
  const xml = `<rss><channel><item><title>Dead and injured after shooting at Milwaukee mosque</title><link>https://hln.be/story</link><category>Verenigde Staten</category><category>Politiek</category></item></channel></rss>`;
  const article = parseFeed(xml, {...source,id:"hln-be",origin:"België",region:"belgium",feedUse:"title-only"})[0];
  assert.deepEqual(article.regions,["northAmerica"]);
  assert.equal(article.northAmericaSection,"usa");
  assert.equal(article.origin,"België");
  assert.deepEqual(article.topics,["Politiek"]);
  assert.match(article.classificationBasis,/Uitgeverslabel/);
  assert.deepEqual(article.publisherLabels,["Verenigde Staten","Politiek"]);
  assert.equal(article.publisherCategoryMappings[0].region,"northAmerica");
});

test("Atom, Media RSS, DC subject, and news keywords category formats are read", () => {
  const xml = `<feed><entry><title>EU and US sign a trade agreement</title><link href="https://example.test/story"/><category term="EU"/><media:category>United States</media:category><dc:subject><![CDATA[Politics]]></dc:subject><news:keywords>Business, North America</news:keywords></entry></feed>`;
  const article = parseFeed(xml, {...source,id:"feed-metadata",feedUse:"title-only"})[0];
  assert.deepEqual(article.categories,["EU","United States","Politics","Business","North America"]);
  assert.ok(article.regions.includes("europe"));
  assert.ok(article.regions.includes("northAmerica"));
  assert.equal(article.europeSection,"eu");
  assert.equal(article.northAmericaSection,"usa");
  assert.deepEqual(article.topics,["Politiek","Economie"]);
});

test("broad publisher sections do not force geography; subject labels stay separate", () => {
  const xml = `<rss><item><title>Unfamiliar public debate continues</title><link>https://example.test/story</link><category>Buitenland</category><category>Politics</category></item></rss>`;
  const article = parseFeed(xml, {...source,id:"hln-be",region:"belgium",origin:"België",feedUse:"title-only"})[0];
  assert.deepEqual(article.regions,[]);
  assert.equal(article.uncertain,true);
  assert.deepEqual(article.topics,["Politiek"]);
  assert.equal(article.origin,"België");
});

test("category paths can add more than one explicit dimension without collapsing topics into regions", () => {
  const mapped = mapPublisherLabels("guardian-us",["world/usa/politics","international"]);
  assert.deepEqual(mapped.regions,["northAmerica"]);
  assert.deepEqual(mapped.topics,["Politiek"]);
  assert.equal(mapped.northAmericaSection,"usa");
  const article = parseFeed(`<rss><item><title>Brussels mayor meets U.S. officials on trade</title><link>https://example.test/story</link><category>Verenigde Staten</category><category>Binnenland</category></item></rss>`, {...source,feedUse:"title-only"})[0];
  assert.ok(article.regions.includes("northAmerica"));
  assert.ok(article.regions.includes("belgium"));
});

test("missing and contradictory publisher labels keep the article visible with transparent evidence", () => {
  const noLabel = parseFeed(`<rss><item><title>A minister mentions Canada during a local schools speech</title><link>https://example.test/no-label</link></item></rss>`, {...source,feedUse:"title-only"})[0];
  assert.ok(noLabel);
  assert.deepEqual(noLabel.regions,[]);
  assert.equal(noLabel.uncertain,true);

  const conflict = parseFeed(`<rss><item><title>Belgian cabinet rejects US tariff proposal</title><link>https://example.test/conflict</link><category>United States</category></item></rss>`, {...source,feedUse:"title-only"})[0];
  assert.ok(conflict.regions.includes("northAmerica"));
  assert.ok(conflict.regions.includes("belgium"));
  assert.match(conflict.classificationBasis,/Uitgeverslabel/);
  assert.match(conflict.classificationBasis,/Belgische actor/);
});

test("publisher labels in supported languages map to the existing regional sections", () => {
  for (const label of ["Estados Unidos","États-Unis","Vereinigte Staaten","US","USA"]) {
    const mapped=mapPublisherLabels("hln-be",[label]);
    assert.deepEqual(mapped.regions,["northAmerica"],label);
    assert.equal(mapped.northAmericaSection,"usa",label);
  }
  for (const label of ["España","Espagne","Spanien"]) {
    const mapped=mapPublisherLabels("elpais-spain",[label]);
    assert.deepEqual(mapped.regions,["europe"],label);
    assert.equal(mapped.europeSection,"spain",label);
  }
  assert.deepEqual(mapPublisherLabels("nos-abroad",["Buitenland"]).regions,[]);
});

test("category-like markup in descriptions is not mistaken for item metadata", () => {
  const xml=`<rss><item><title>A report with a recommendation</title><link>https://example.test/body-category</link><description><![CDATA[<article><p>Related article</p><category>Verenigde Staten</category></article>]]></description></item></rss>`;
  const article=parseFeed(xml,{...source,feedUse:"description"})[0];
  assert.deepEqual(article.categories,[]);
  assert.deepEqual(article.regions,[]);
});

test("publisher geography labels require support in article text", () => {
  const unrelated=parseFeed(`<rss><item><title>Indonesia's supreme court opens a corruption inquiry</title><link>https://example.test/unrelated</link><category>United States</category></item></rss>`, {...source,feedUse:"title-only"})[0];
  assert.deepEqual(unrelated.regions,[]);
  assert.equal(unrelated.uncertain,true);
  assert.equal(unrelated.publisherCategoryMappings[0].used,false);

  const Milwaukee=parseFeed(`<rss><item><title>Dead and injured after shooting at Milwaukee mosque</title><link>https://hln.be/milwaukee</link><category>Verenigde Staten</category></item></rss>`, {...source,id:"hln-be",origin:"België",region:"belgium",feedUse:"title-only"})[0];
  assert.deepEqual(Milwaukee.regions,["northAmerica"]);
  assert.equal(Milwaukee.northAmericaSection,"usa");
  assert.equal(Milwaukee.regions.includes("belgium"),false);
  assert.equal(Milwaukee.publisherCategoryMappings[0].used,true);
});
