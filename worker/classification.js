import {mapPublisherLabels} from "./publisher-categories.js";
const norm = value => String(value ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const event = /\b(announc\w*|agree\w*|approv\w*|attack\w*|counter\w*|ceasefire|clash\w*|decid\w*|elect\w*|extend\w*|add\w*|breidt|uitbreid\w*|voert|invoer\w*|wijzig\w*|begint|start\w*|verleng\w*|krijg\w*|receive\w*|gain\w*|fall|meet\w*|negotiat\w*|discuss\w*|resum\w*|restor\w*|return\w*|visit\w*|order\w*|pass\w*|plan\w*|propos\w*|protest\w*|challenge\w*|challeng\w*|reject\w*|say|said|sign\w*|strike\w*|talk\w*|vot\w*|war|aankondig\w*|akkoord|aanval|besluit|bespreek\w*|bots\w*|conflict|onderhandel\w*|ontmoet\w*|oorlog|protest\w*|regering|stemt|staakt|vuur|verkiez\w*|voorstel|wet|overleg|onderteken\w*|treft|sankti\w*|verwerpt|kondig\w*|summit|shoot\w*|gunfire)\b/i;
const publisherContext={
 northAmerica:/\b(united states|u s|us|usa|american|white house|us congress|us senate|us senator|washington|milwaukee|wisconsin|new york|california|texas|chicago|boston|los angeles|canada|canadian|mexico|mexican|mexico city|ciudad de mexico|ottawa|toronto|montreal|vancouver|sheinbaum|carney)\b/i,
 europe:/\b(europe|european|europa|europese unie|european union|european commission|europese commissie|france|french|frankrijk|francia|germany|german|duitsland|deutschland|aleman|berlin|poland|polen|ukraine|ukrainian|oekra|russia|russian|rusland|moscow|moskou|putin|poetin|kremlin|britain|british|united kingdom|reino unido|royaume uni|uk|england|scotland|wales|ireland|netherlands|nederland|italy|italia|italie|spain|espana|espagne|spanje|sweden|zweden|norway|noorwegen|kyiv|zelensky|macron|scholz|starmer|portugal|austria|oostenrijk|switzerland|zwitserland|greece|griekenland|denmark|finland|croatia|hungary|romania|serbia|bosnia|moldova|belarus|estonia|latvia|lithuania|iceland|turkey|turkije|cyprus|malta)\b/i,
 asia:/\b(asia|asian|azie|china|chinese|taiwan|japan|india|indian|pakistan|afghanistan|south korea|north korea|korea|thailand|vietnam|vietnamese|indonesia|philippines|singapore|malaysia|bangladesh|sri lanka|myanmar|nepal|mongolia|cambodia|beijing|xi jinping|modi|hanoi)\b/i,
 middleEast:/\b(israel|israeli|gaza|palestine|palestinian|west bank|hamas|hezbollah|iran|iraq|syria|lebanon|jordan|yemen|saudi arabia|qatar|bahrain|kuwait|oman|united arab emirates|uae|middle east|netanyahu)\b/i,
 africa:/\b(africa|african|afrika|south africa|kenya|nigeria|ghana|uganda|tanzania|ethiopia|senegal|rwanda|somalia|sudan|congo|zimbabwe|zambia|namibia|botswana|mozambique|angola|cameroon|ivory coast|mali|niger|burkina faso|libya|algeria|morocco|tunisia|african union)\b/i,
 southAmerica:/\b(south america|latin america|zuid amerika|chile|colombia|peru|brazil|brazilian|argentina|uruguay|paraguay|bolivia|ecuador|venezuela|guyana|suriname)\b/i,
 oceania:/\b(oceania|oceanie|australia|australian|new zealand|aotearoa|pacific islands|fiji|samoa|tonga|vanuatu|solomon islands|papua new guinea)\b/i
};

export function classifyRegions({title="",intro="",body="",categories=[],feedRegionHint="",sourceId=""}={}) {
 const publisherLabels=Array.isArray(categories)?categories.filter(value=>typeof value==="string"):[];
 const publisherMapping=mapPublisherLabels(sourceId,publisherLabels);
 const titleText=norm(title), cats="";
 const sentences=[intro,body].filter(Boolean).join(" ").split(/(?<=[.!?])\s+/).map(norm).filter(Boolean);
 const all=norm([title,intro,body].join(" "));
 const regions=new Set(),reasons=[];
 const add=(id,reason)=>{if(!regions.has(id)){regions.add(id);reasons.push(reason)}};
 const supportedMappings=publisherMapping.matched.filter(item=>item.region&&publisherContext[item.region]?.test(all));
 const unsupportedMappings=publisherMapping.matched.filter(item=>item.region&&!publisherContext[item.region]?.test(all));
 for(const item of supportedMappings) add(item.region,"Uitgeverslabel “"+item.label+"” → "+item.region);
 const mappedEuropeSection=supportedMappings.find(item=>item.region==="europe"&&item.section!=="other")?.section||"other";
 const mappedNorthAmericaSection=supportedMappings.find(item=>item.region==="northAmerica"&&item.section!=="other")?.section||"other";
 const match=(re,s=all)=>re.test(s);
 const crossRegion=/\b(between|met|samen met|in overleg met|na gesprek met|na overleg met|after talks with|following talks with|bilateral|agreement with|deal with|akkoord met|tegen|against|in reactie op|in response to|involving|gezamenlijk|joint|across|grensoverschrijdend|cross border)\b/i;
 const titleRegion=/\b(belgium|belgian|belgie|belgisch|belgische|brussels|bruxelles|brussel|europe|european|europa|united states|usa|american|trump|canada|mexico|milwaukee|wisconsin|asia|china|india|africa|south africa|middle east|israel|gaza|brazil|argentina|australia|new zealand|united nations|worldwide|global)\b/i.test(titleText);
 const relevant=re=>match(re,titleText)&&match(event,titleText)||sentences.some(sentence=>match(re,sentence)&&match(event,sentence)&&(!titleRegion||crossRegion.test(sentence)))||match(re,cats);
 const eu=/\b(eu|european union|european commission|european parliament|european council|eu policy|eu rules|eu law|eu regulation|eu ministers|eu leaders|europese unie|europese commissie|europees parlement|europese raad|eu beleid|eu regelgeving)\b/i;
 const brussels=/\b(brussels|bruxelles|brussel)\b/i;
 const euInstitutions=/\b(eu|european union|european commission|european parliament|european council|eu policy|eu rules|eu law|eu regulation|eu ministers|eu leaders|europese unie|europese commissie|europees parlement|europese raad|eu beleid|eu regelgeving)\b/i;
 const brusselsLocal=/\b(mayor|burgemeester|city council|municipal|commune|municipal council|tram\w*|metro\w*|stib|mivb|wijk|neighborhood|street|straat|saint gilles|molenbeek|anderlecht|ixelles|elsene|brussels city|stad brussel|brussels region|brussels capital region)\b/i;
 if(match(eu,titleText)||match(eu,cats)||sentences.some(s=>match(eu,s)&&match(event,s))) add("europe","EU-instelling of EU-beleid");
 if(match(brussels,titleText)&&match(euInstitutions,titleText)||sentences.some(s=>match(brussels,s)&&match(euInstitutions,s)&&match(event,s))) add("europe","Brussels als EU-instellingen");
 if(match(brussels,titleText)&&match(brusselsLocal,titleText)||sentences.some(s=>match(brussels,s)&&match(brusselsLocal,s)&&match(event,s))) add("belgium","Brusselse stad/regio of lokale dienstverlening");
 const be=/\b(belgium|belgian|belgie|belgisch|belgische|belgian government|belgische regering|federal government|federale regering|belgian parliament|belgisch parlement|de wever|bouchez|van bossuyt|flanders|flemish|wallonia|vlaanderen|wallonie|antwerp|antwerpen|ghent|gent|liege|luik|leuven|bruges|brugge)\b/i;
 if(relevant(be)) add("belgium","Belgische actor of gebeurtenis speelt inhoudelijke rol");
 const us=/\b(united states|u s|usa|vs|american|white house|congress|senate|supreme court|washington|milwaukee|wisconsin|trump|biden|harris|federal reserve|fbi|pentagon)\b/i;
 if(relevant(us)) add("northAmerica","Amerikaanse actor of besluitvorming");
 const caMx=/\b(canada|canadian|canadese|mexico|mexican|mexicaanse|ottawa|toronto|montreal|vancouver|mexico city|ciudad de mexico|sheinbaum|carney)\b/i;
 if(relevant(caMx)) add("northAmerica","Canadese of Mexicaanse actor/gebeurtenis");
 const europe=/\b(europe|european|europa|france|french|frankrijk|germany|german|duitsland|berlin|poland|polen|ukraine|ukrainian|oekra\w*|russia|russian|rusland|moscow|moskou|putin|poetin|kremlin|britain|british|grossbritannien|großbritannien|united kingdom|uk|england|scotland|wales|ireland|netherlands|nederland|italy|italie|spain|spanje|sweden|zweden|norway|noorwegen|kyiv|zelensky|macron|scholz|starmer|portugal|portuguese|portugees|austria|austrian|oostenrijk|switzerland|swiss|zwitserland|greece|greek|griekenland|czechia|czech|tsjechie|slovakia|slovenia|croatia|hungary|romania|bulgaria|serbia|bosnia|moldova|belarus|estonia|latvia|lithuania|iceland|turkey|turkish|turkije|cyprus|malta|albania|luxembourg|luxemburg|denmark|danish|denemarken|finland|finnish|norwegian|swedish|irish|dutch|french|spanish|italian|polish|ukrainian|russian|deutschland|deutsch|duitse|saksen|sachsen)\b/i;
 const conflictEurope=/\b(russia|russian|rusland|putin|poetin|ukraine|ukrainian|oekra|zelensky|kyiv|moscow|moskou|kremlin)\b/i;
 if(relevant(europe)) add("europe","Europese staat, actor of conflict");
 const patterns={
  asia:/\b(asia|asian|china|chinese|taiwan|japan|india|indian|pakistan|afghanistan|south korea|north korea|korea|thailand|vietnam|indonesia|philippines|singapore|malaysia|bangladesh|sri lanka|myanmar|nepal|mongolia|cambodia|beijing|xi jinping|modi)\b/i,
  middleEast:/\b(israel|israeli|gaza|palestine|palestinian|west bank|hamas|hezbollah|iran|iraq|syria|lebanon|jordan|yemen|saudi arabia|qatar|bahrain|kuwait|oman|united arab emirates|uae|middle east|netanyahu)\b/i,
  africa:/\b(africa|african|south africa|kenya|nigeria|ghana|uganda|tanzania|ethiopia|senegal|rwanda|somalia|sudan|congo|zimbabwe|zambia|namibia|botswana|mozambique|angola|cameroon|ivory coast|mali|niger|burkina faso|libya|algeria|morocco|tunisia|african union)\b/i,
  southAmerica:/\b(chile|colombia|peru|brazil|argentina|uruguay|paraguay|bolivia|ecuador|venezuela|guyana|suriname|south america|latin america)\b/i,
  oceania:/\b(oceania|australia|australian|new zealand|aotearoa|pacific islands|fiji|samoa|tonga|vanuatu|solomon islands|papua new guinea)\b/i
 };
 for(const [region,re] of Object.entries(patterns)) if(relevant(re)) add(region,"Regionale staat of actor speelt inhoudelijke rol");
 const global=/\b(global(?:ly)?|worldwide|around the world|global economy|global warming|global climate|global pandemic|world health organization|united nations|un security council|wereldwijd|wereldwijde|wereldgezondheidsorganisatie)\b/i;
 if(match(global,titleText)||match(global,cats)||sentences.some(s=>match(global,s)&&match(event,s))) add("world","Expliciet wereldwijd onderwerp of mondiale instelling");
 if(["belgium","europe","northAmerica","asia","southAmerica","middleEast","africa","oceania"].includes(feedRegionHint)) add(feedRegionHint,"Expliciete geografische RSS-rubriek");
 const result=[...regions], hasMoreThanTitle=Boolean(intro||body||cats);
 const europeSection=!result.includes("europe")?"other":mappedEuropeSection!=="other"?mappedEuropeSection:match(eu,titleText)||sentences.some(s=>match(eu,s)&&match(event,s))?"eu":
  relevant(/\b(netherlands|dutch|nederland|holland|hague|den haag|amsterdam)\b/i)?"netherlands":
  relevant(/\b(germany|german|duitsland|berlin|bundestag|bundeskanzler|deutschland|saksen|sachsen)\b/i)?"germany":
  relevant(/\b(united kingdom|uk|grossbritannien|großbritannien|britain|british|england|scotland|wales|ireland|london|westminster|starmer)\b/i)?"uk":
  relevant(/\b(france|french|frankrijk|paris|macron)\b/i)?"france":
  relevant(/\b(spain|spanish|spanje|madrid|sanchez)\b/i)?"spain":
  relevant(/\b(italy|italian|italie|rome|meloni)\b/i)?"italy":"other";
 const northAmericaSection=!result.includes("northAmerica")?"other":mappedNorthAmericaSection!=="other"?mappedNorthAmericaSection:
  relevant(/\b(canada|canadian|canadese|ottawa|toronto|montreal|vancouver|carney)\b/i)?"canada":
  relevant(/\b(mexico|mexican|mexicaanse|mexico city|ciudad de mexico|sheinbaum)\b/i)?"mexico":
  relevant(/\b(united states|u s|usa|vs|american|white house|congress|senate|supreme court|washington|trump|biden|harris|federal reserve|fbi|pentagon)\b/i)?"usa":"other";
 const notes=unsupportedMappings.map(item=>"Uitgeverslabel “"+item.label+"” niet bevestigd door artikelinhoud; niet als regio gebruikt");
 const basis=[...(result.length?reasons:["Onvoldoende inhoud of onderwerpmetadata; geen regio geforceerd"]),...notes].join("; ");
 return {regions:result,europeSection,northAmericaSection,uncertain:result.length===0||unsupportedMappings.length>0||(!hasMoreThanTitle&&result.length>1),classificationBasis:basis,publisherLabels,publisherCategoryMappings:publisherMapping.matched.map(item=>({...item,used:item.region?publisherContext[item.region]?.test(all)===true:true})),topics:publisherMapping.topics};
}