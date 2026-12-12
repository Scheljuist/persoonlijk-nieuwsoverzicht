const GEO = new Map();
const addGeo=(region,section,...labels)=>labels.forEach(label=>GEO.set(key(label),{region,section:section||"other"}));

addGeo("northAmerica","usa","Verenigde Staten","United States","United States of America","USA","U.S.","US","Estados Unidos","États-Unis","Etats Unis","Vereinigte Staaten","Stati Uniti");
addGeo("northAmerica","other","North America","Noord-Amerika","Amérique du Nord","America del Norte","Norteamérica");
addGeo("northAmerica","canada","Canada","Canadá");
addGeo("northAmerica","mexico","Mexico","México");
addGeo("europe","eu","Europese Unie","European Union","EU","EU institutions","EU-beleid","EU policy","Union européenne","Unión Europea","Unione Europea","Europäische Union");
addGeo("europe","netherlands","Nederland","Netherlands","The Netherlands","Dutch","Pays-Bas","Países Bajos","Niederlande");
addGeo("europe","germany","Duitsland","Germany","Deutschland","Allemagne","Alemania","Germania");
addGeo("europe","uk","Verenigd Koninkrijk","United Kingdom","UK","Britain","Great Britain","Royaume-Uni","Reino Unido","Vereinigtes Königreich");
addGeo("europe","france","Frankrijk","France","Francia","Frankreich");
addGeo("europe","spain","Spanje","Spain","España","Espagne","Spanien");
addGeo("europe","italy","Italië","Italy","Italia","Italie","Italien");
addGeo("europe","other","Europa","Europe","Europees nieuws","European news");
addGeo("belgium","other","België","Belgium","Belgian","Belgique","Belgien");
addGeo("asia","other","Azië","Asia","Asie","Ásia","China","Japan","India","Taiwan","South Korea","North Korea","Vietnam","Indonesia");
addGeo("middleEast","other","Midden-Oosten","Middle East","Proche-Orient","Moyen-Orient","Oriente Medio","Israel","Israël","Palestine","Palestina","Iran","Iraq","Syria","Gaza");
addGeo("africa","other","Afrika","Africa","Afrique","África","South Africa","Nigeria","Kenya","Ethiopia","Sudan","Congo");
addGeo("southAmerica","other","Zuid-Amerika","South America","Amérique du Sud","América del Sur","Latin America","Amérique latine","América Latina","Brazil","Argentinië","Argentina","Colombia","Chile");
addGeo("oceania","other","Oceanië","Oceania","Océanie","Australia","Australië","New Zealand","Nieuw-Zeeland");

const TOPICS = new Map();
const addTopic=(topic,...labels)=>labels.forEach(label=>TOPICS.set(key(label),topic));
addTopic("Politiek","Politiek","Politics","Political","Politique","Politik","Política","Politica","Verkiezingen","Elections","Elecciones","Elecciones Generales","Élections","Campañas electorales","Votaciones","Wahlen","Élection","Élections générales");
addTopic("Economie","Economie","Economy","Business","Finance","Financiën","Markets","Markten","Économie","Economía","Economia","Wirtschaft");
addTopic("Sport","Sport","Sports","Football","Soccer","Voetbal","Deportes","Sportif");
addTopic("Technologie","Technologie","Technology","Tech","Digital","Tecnología","Tecnologia");
addTopic("Gezondheid","Gezondheid","Health","Healthcare","Geneeskunde");
addTopic("Cultuur","Cultuur","Culture","Arts","Entertainment","Cultura");

const GENERIC = new Set([
  "buitenland","foreign","international","internationaal","wereld","world","news","nieuws",
  "home","homepage","latest","general","algemeen","other","overig","headlines","top stories"
]);

function key(value) {
  return String(value??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
}

function mapPublisherLabels(sourceId="", labels=[]) {
  const regions=new Set(), topics=new Set(), matched=[];
  for(const raw of Array.isArray(labels)?labels:[]) {
    const label=String(raw??"").trim();
    if(!label) continue;
    const candidates=[label];
    // Publisher taxonomies often encode a path such as world/usa or eu/politics.
    if(/[/>|]/.test(label)) candidates.push(...label.split(/[/>|]+/).map(part=>part.trim()).filter(Boolean));
    const unique=[...new Set(candidates.map(candidate=>[candidate,key(candidate)]).filter(([,normalized])=>normalized))];
    for(const [candidate,normalized] of unique) {
      const geo=GEO.get(normalized);
      if(geo) {
        regions.add(geo.region);
        if(!matched.some(item=>item.label===label&&item.region===geo.region&&item.section===geo.section))
          matched.push({label,matchedAs:candidate,region:geo.region,section:geo.section,sourceId});
      }
      const topic=TOPICS.get(normalized);
      if(topic) {
        topics.add(topic);
        if(!matched.some(item=>item.label===label&&item.topic===topic))
          matched.push({label,matchedAs:candidate,topic,sourceId});
      }
    }
  }
  const geoMatches=matched.filter(item=>item.region);
  return {
    regions:[...regions],
    europeSection:geoMatches.find(item=>item.region==="europe"&&item.section!=="other")?.section||"other",
    northAmericaSection:geoMatches.find(item=>item.region==="northAmerica"&&item.section!=="other")?.section||"other",
    topics:[...topics],
    matched,
  };
}

export {mapPublisherLabels, GENERIC};
