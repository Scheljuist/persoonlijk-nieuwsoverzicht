const BLOCK_TAGS = new Set(["p","h2","h3","h4","blockquote","ul","ol","li","figure","figcaption","section","div"]);
const INLINE_TAGS = new Set(["strong","b","em","i","u","s","sup","sub","a","br","img"]);
const VOID_TAGS = new Set(["br","img"]);
const SKIP_TAGS = new Set(["script","style","svg","nav","footer","aside","button","form","noscript","iframe","video","audio","canvas","template"]);

const esc = value => String(value ?? "").replace(/[&<>\"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;","'":"&#39;"}[char]));

function entities(value) {
  const named = {amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"’",lsquo:"‘",rdquo:"”",ldquo:"“",ndash:"–",mdash:"—",hellip:"…"};
  return String(value ?? "").replace(/&(#x[\da-f]+|#\d+|[a-z][a-z0-9]+);/gi, (whole, entity) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()] ?? whole;
    const number = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    try { return Number.isFinite(number) ? String.fromCodePoint(number) : whole; } catch { return whole; }
  });
}

function attrsOf(tag) {
  const attrs = {};
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    attrs[match[1].toLowerCase()] = entities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

function balancedElementInner(html, openingIndex, tagName) {
  const openEnd = html.indexOf(">", openingIndex);
  if (openEnd < 0) return "";
  const tokenPattern = new RegExp("</?" + tagName + "\\b[^>]*>", "gi");
  tokenPattern.lastIndex = openEnd + 1;
  let depth = 1;
  let match;
  while ((match = tokenPattern.exec(html))) {
    if (/^<\//.test(match[0])) depth--;
    else if (!/\/\s*>$/.test(match[0])) depth++;
    if (depth === 0) return html.slice(openEnd + 1, match.index);
  }
  return "";
}

const PUBLISHER_BODY_MARKERS = {
  // DPG publishers use article__content/article__body and article-body variants.
  "dpg.be": /article__?(?:body|content|text|paragraphs)|article-body|article-content|articlebody|story__?(?:body|content|text)|story-content|longread__?content|c-article-content/i,
  "default": /(?:article|story|news|post)[_-]?(?:body|content|text|paragraphs)|(?:body|content|text)[_-]?(?:article|story|news|post)|articlebody|c-article-content/i,
};

function elementCandidates(html, tags, marker) {
  const candidates = [];
  const opening = new RegExp("<(" + tags + ")\\b([^>]*)>", "gi");
  for (const match of html.matchAll(opening)) {
    if (!marker.test(match[2] || "")) continue;
    const inner = balancedElementInner(html, match.index, match[1]);
    if (inner.length > 200) candidates.push(inner);
  }
  return candidates.sort((a,b) => b.length-a.length);
}

function articleRoot(html, hostname="") {
  const bodyItemprops = elementCandidates(html, "article|div|section", /\bitemprop\s*=\s*["'][^"']*articleBody/i);
  if (bodyItemprops.length) return bodyItemprops[0];

  const host = String(hostname).toLowerCase().replace(/^www\./, "");
  const dpgHost = ["hln.be","nieuwsblad.be","demorgen.be","standaard.be"].includes(host);
  const marker = dpgHost ? PUBLISHER_BODY_MARKERS["dpg.be"] : PUBLISHER_BODY_MARKERS.default;
  const sourceRoots = elementCandidates(html, "article|div|section|main", marker);
  if (sourceRoots.length) return sourceRoots[0];

  // Some pages place recommendation cards before the main article element.
  // Choose the richest semantic article candidate instead of the first <article>.
  const articleRoots = elementCandidates(html, "article", /(?:^|$)/);
  if (articleRoots.length) return articleRoots[0];

  const mainRoots = elementCandidates(html, "main", /(?:^|$)/);
  return mainRoots[0] || "";
}
function skipLikelyFurniture(html) {
  return html
    .replace(/<!-- [\s\S]*? -->/g, " ")
    .replace(/<(script|style|svg|nav|footer|aside|button|form|noscript|iframe|video|audio|canvas|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<(div|section|figure)\b(?=[^>]*(?:class|id)\s*=\s*["'][^"']*(?:advert|ad-slot|related|recommended|most-read|trending|teaser|subscribe|newsletter|paywall|cookie|social-share|author-bio|breadcrumbs|more-stories)[^"']*["'])[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
}

function safeUrl(value, baseUrl) {
  try {
    const url = new URL(value, baseUrl);
    return url.protocol === "https:" ? url.href : "";
  } catch { return ""; }
}

function sanitizeArticleMarkup(raw, baseUrl) {
  const input = skipLikelyFurniture(raw);
  const tokens = input.match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+|</g) || [];
  const result = [];
  const stack = [];
  let suppressedTag = "";
  let suppressedDepth = 0;
  for (const token of tokens) {
    const tagMatch = token.match(/^<(\/)?([a-zA-Z][\w:-]*)\b([^>]*)>$/s);
    if (!tagMatch) {
      if (!suppressedTag && !token.startsWith("<!--") && !token.startsWith("<!")) result.push(esc(entities(token)));
      continue;
    }
    const closing = Boolean(tagMatch[1]);
    const name = tagMatch[2].toLowerCase();
    const attrs = attrsOf(tagMatch[3]);
    if (suppressedTag) {
      if (name === suppressedTag) suppressedDepth += closing ? -1 : 1;
      if (suppressedDepth <= 0) { suppressedTag = ""; suppressedDepth = 0; }
      continue;
    }
    const classId = `${attrs.class || ""} ${attrs.id || ""}`.toLowerCase();
    if (!closing && (SKIP_TAGS.has(name) || /(?:^|[-_ ])(?:ad|advert|sponsor|social-share|recommended|related-stories|paywall|newsletter)(?:$|[-_ ])/.test(classId))) {
      if (!VOID_TAGS.has(name)) { suppressedTag = name; suppressedDepth = 1; }
      continue;
    }
    if (name === "img" && !closing) {
      const src = safeUrl(attrs.src || attrs["data-src"] || attrs["data-original"], baseUrl);
      const width = Number(attrs.width || attrs["data-width"] || 0);
      const alt = attrs.alt || attrs.title || "";
      if (src && (!width || width >= 180)) result.push(`<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`);
      continue;
    }
    if (name === "a" && !closing) {
      const href = safeUrl(attrs.href, baseUrl);
      if (href) { result.push(`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">`); stack.push("a"); }
      continue;
    }
    if (name === "a" && closing) {
      if (stack.at(-1) === "a") { stack.pop(); result.push("</a>"); }
      continue;
    }
    if (BLOCK_TAGS.has(name) || INLINE_TAGS.has(name)) {
      if (VOID_TAGS.has(name)) { result.push(`<${name}>`); continue; }
      if (closing) {
        const index = stack.lastIndexOf(name);
        if (index >= 0) {
          for (let cursor = stack.length - 1; cursor >= index; cursor--) result.push(`</${stack[cursor]}>`);
          stack.length = index;
        }
      } else {
        result.push(`<${name}>`); stack.push(name);
      }
    }
  }
  while (stack.length) result.push(`</${stack.pop()}>`);
  return result.join("");
}

function textFromSafeMarkup(markup) {
  return entities(String(markup || "")
    .replace(/<img\b[^>]*>/gi, " ")
    .replace(/<br\s*>/gi, "\n")
    .replace(/<\/(?:p|h[2-4]|blockquote|li|figcaption|figure|div|section)>/gi, "\n\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[\t\f\v ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function jsonLdObjects(html) {
  const objects = [];
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    try { objects.push(JSON.parse(match[1])); } catch {}
  }
  return objects;
}

function flattenObjects(value, output=[]) {
  if (Array.isArray(value)) for (const item of value) flattenObjects(item, output);
  else if (value && typeof value === "object") {
    output.push(value);
    for (const child of Object.values(value)) if (child && typeof child === "object") flattenObjects(child, output);
  }
  return output;
}

function textValue(value) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(", ");
  if (value && typeof value === "object") return textValue(value.name || value.alternateName || value.url || "");
  return "";
}

function metaValue(html, key, attr="property") {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attr}\\s*=\\s*["']${escapedKey}["'])[^>]*>`, "i");
  const tag = html.match(pattern)?.[0] || "";
  return attrsOf(tag).content || "";
}

function firstMeta(html, keys) {
  for (const [key, attr] of keys) { const value = metaValue(html,key,attr); if (value) return value; }
  return "";
}

export function extractArticleDocument(html, articleUrl, fallback={}) {
  if (typeof html !== "string" || !html.trim()) return null;
  const objects = jsonLdObjects(html).flatMap(object => flattenObjects(object));
  const articleObject = objects.find(object => /article|news/i.test(textValue(object["@type"]))) || {};
  let host = "";
  try { host = new URL(articleUrl).hostname; } catch {}
  const rawRoot = articleRoot(html, host);
  const structuredBody = typeof articleObject.articleBody === "string" ? articleObject.articleBody.trim() : "";
  const structuredMarkup = structuredBody
    ? structuredBody.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean).map(paragraph => "<p>" + esc(paragraph) + "</p>").join("")
    : "";
  if (!rawRoot && !structuredMarkup) return null;
  const bodyMarkup = rawRoot ? sanitizeArticleMarkup(rawRoot, articleUrl) : structuredMarkup;
  const bodyText = textFromSafeMarkup(bodyMarkup);
  if (bodyText.length < 250) return null;
  const imageFromMarkup = bodyMarkup.match(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/i)?.[1] || "";
  const jsonImage = textValue(articleObject.image);
  const image = imageFromMarkup || safeUrl(jsonImage, articleUrl) || firstMeta(html, [["og:image","property"],["twitter:image","name"]]);
  const author = textValue(articleObject.author) || firstMeta(html, [["author","name"],["article:author","property"]]);
  const published = textValue(articleObject.datePublished) || firstMeta(html, [["article:published_time","property"],["date","name"]]) || fallback.published || "";
  const modified = textValue(articleObject.dateModified) || firstMeta(html, [["article:modified_time","property"]]);
  const title = textValue(articleObject.headline || articleObject.name) || firstMeta(html, [["og:title","property"],["twitter:title","name"]]) || fallback.title || "Artikel";
  const caption = firstMeta(html, [["og:image:alt","property"],["twitter:image:alt","name"]]);
  const credit = firstMeta(html, [["image:credit","property"],["photo:author","name"]]);
  return {title, author, published, modified, image, imageAlt:caption || title, imageCredit:credit, bodyHtml:bodyMarkup, bodyText, sourceUrl:articleUrl, format:"structured"};
}

export function isEditorialCartoon({title="", link="", categories=[], mediaType=""}={}) {
  const normalizedTitle = String(title).toLowerCase();
  const categoryText = (Array.isArray(categories) ? categories : [categories]).join(" ").toLowerCase();
  const path = (() => { try { return new URL(link).pathname.toLowerCase(); } catch { return ""; } })();
  const type = String(mediaType).toLowerCase();
  if (/\b(?:editorial|political|daily|opinion|cartoon of the day|cartoon van de dag|cartoon du jour|cartoon des tages|spotprent|spotprenten|karikatuur|karikatur|caricature)\s+cartoon\b|\bcartoon of the day|cartoon van de dag|cartoon du jour|cartoon des tages\b|\b(?:spotprent|spotprenten|karikatuur|karikaturen|caricature)\b/i.test(normalizedTitle)) return true;
  if (/\b(?:cartoon|editorial cartoon|political cartoon|spotprent|karikatuur|caricature)s?\b/i.test(categoryText)) return true;
  if (/(?:^|\/)(?:cartoons?|spotprenten?|karikaturen?)(?:\/|$)/i.test(path)) return true;
  if (/^(?:image\/)?(?:editorial-)?cartoon(?:s)?$/i.test(type)) return true;
  return false;
}
