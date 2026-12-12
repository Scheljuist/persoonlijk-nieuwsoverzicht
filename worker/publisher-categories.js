const GEO = new Map();
const addGeo=(region,section,...labels)=>labels.forEach(label=>GEO.set(key(label),{region,section:section||"other"}));

addGeo("northAmerica","usa","Verenigde Staten","United States","United States of America","USA","U.S.","US");
addGeo("northAmerica","canada","Canada");
addGeo("northAmerica","mexico","Mexico","México");
addGeo("europe","eu","Europese Unie","European Union","EU","EU institutions","EU-beleid","EU policy");
addGeo("europe","netherlands","Nederland","Netherlands","The Netherlands","Dutch");
addGeo("europe","germany","Duitsland","Germany","Deutschland");
addGeo("europe","uk","Verenigd Koninkrijk","United Kingdom","UK","Britain","Great Britain");
addGeo("europe","france","Frankrijk","France");
addGeo("europe","spain","Spanje","Spain","España");
addGeo("europe","italy","Italië","Italy","Italia");
addGeo("europe","other","Europa","Europe","Europees nieuws","European news");
addGeo("belgium","other","België","Belgium","Belgian");
addGeo("asia","other","Azië","Asia","China","Japan","India","Taiwan","South Korea","North Korea","Vietnam","Indonesia");
addGeo("middleEast","other","Midden-Oosten","Middle East","Israel","Israël","Palestine","Palestina","Iran","Iraq","Syria","Gaza");
addGeo("africa","other","Afrika","Africa","South Africa","Nigeria","Kenya","Ethiopia","Sudan","Congo");
addGeo("southAmerica","other","Zuid-Amerika","South America","Latin America","Brazil","Argentinië","Argentina","Colombia","Chile");
addGeo("oceania","other","Oceanië","Oceania","Australia","Australië","New Zealand","Nieuw-Zeeland");

const TOPICS = new Map();
const addTopic=(topic,...labels)=>labels.forEach(label=>TOPICS.set(key(label),topic));
addTopic("Politiek","Politiek","Politics","Political","Politique","Politik","Política","Politica","Verkiezingen","Elections");
addTopic("Economie","Economie","Economy","Business","Finance","Financiën","Markets","Markten");
addTopic("Sport","Sport","Sports","Football","Soccer","Voetbal");
addTopic("Technologie","Technologie","Technology","Tech","Digital");
addTopic("Gezondheid","Gezondheid","Health","Healthcare","Geneeskunde");
addTopic("Cultuur","Cultuur","Culture","Arts","Entertainment");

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
