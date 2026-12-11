# Mijn nieuws — persoonlijke eerste versie

Dit project maakt een persoonlijke nieuwswebsite voor België, Europa, de Verenigde Staten en Wereld. De code is voorbereid voor Netlify Functions. De nieuwsfeed wordt pas opgehaald wanneer de pagina wordt geopend of ververst; er staat geen automatische taak op de achtergrond.

## Bronnen in deze proef

- **De Standaard** — de officiële RSS-feed `https://www.standaard.be/rss/`. De feed wordt als nieuwslezerbron gebruikt; de site toont alleen kop, publicatietijd, bron en artikel-link.
- **NPR** — RSS-feed voor persoonlijk, niet-commercieel gebruik, met bronvermelding en link terug naar NPR. Er wordt geen AI gebruikt op NPR-inhoud.
- **The Guardian** — RSS-feeds voor Europa, VS en Wereld; de uitgever noemt persoonlijk, niet-commercieel RSS-gebruik.
- **NOS** — de officiële NOS RSS-feeds voor Politiek en Buitenland. Alleen de ongewijzigde koppen, publicatietijden, bronvermelding en links worden getoond. NOS staat gebruik van zijn officiële feeds toe voor persoonlijk, niet-commercieel gebruik, mits de kop letterlijk blijft en duidelijk aan NOS wordt toegeschreven; er worden geen feedomschrijvingen overgenomen.
- **tagesschau.de** — de officiële RSS-feed voor Ausland (buitenland). Alleen ongewijzigde koppen, publicatietijden, bronvermelding en links worden getoond. De feedvoorwaarden beperken het gebruik tot privé, niet-commercieel gebruik en verbieden publicatie; dit project blijft daarom een privéwebsite voor persoonlijk gebruik.
- **Euronews** — officiële MRSS-feeds voor Europa en Wereld. Alleen titel, publicatietijd, bron, herkomst en artikel-link worden getoond.
- **POLITICO Europe en POLITICO US** — RSS-feeds voor de Europese en Amerikaanse editie. Alleen titel, publicatietijd, bron, herkomst en artikel-link worden getoond.
- **VRT NWS** — RSS-feed. Alleen titel, publicatietijd, bron, herkomst en artikel-link worden getoond.
- **CNN** — de gecontroleerde RSS-feeds lijken verouderd en leveren geen actuele koppen. CNN blijft daarom voorlopig als rechtstreekse link beschikbaar. Voeg pas een actuele officiële feed toe als CNN die aanlevert.

De site toont geen artikelteksten, afbeeldingen of betaalmuurinhoud. Alleen NPR en The Guardian leveren een korte RSS-omschrijving in deze proef; die blijft als uitgeversfeedtekst herkenbaar en wordt begrensd tot maximaal 280 tekens. Ze wordt niet door AI herschreven of samengevat. Voor de nieuwe bronnen wordt volgens de gebruiker toestemming gebruikt voor RSS-koppen, datums en links; de toestemming en eventuele aanvullende voorwaarden zijn niet opgenomen in de openbare code. De feeds hieronder leveren uitsluitend die velden aan deze site.

## Selectie en beperkingen

De regio gaat over het onderwerp van een artikel; de vestigingsplaats van de redactie staat daarnaast apart. Herkenbare woorden uit de kop en toegestane feedomschrijving bepalen de regio. De feedrubriek of het URL-pad vormt een terugval wanneer er geen duidelijke plaats genoemd wordt. Binnen Europa zijn er filters voor Nederland, Duitsland, Verenigd Koninkrijk, Europese Unie en andere Europese landen. Een eenvoudige trefwoordcontrole bepaalt deze subregio; landen hebben voorrang op EU-termen en koppen zonder herkende plek vallen terug op de feedrubriek (bij NOS Politiek: Nederland). Daardoor kunnen brede Europese onderwerpen ook bij “Andere Europese landen” belanden. Gelijke artikellinks worden ontdubbeld; eenvoudige woordovereenkomst groepeert verwante koppen. Dat kan verhalen missen of gebeurtenissen ten onrechte samenvoegen. Meer onafhankelijke bronnen en actualiteit wegen mee in de volgorde; een trefwoord markeert mogelijke politiek.

## Netlify en toegang

Netlify bouwt de publieke websitebestanden en voert `netlify/functions/news.mjs` uit voor het ophalen van feeds. Zet de Netlify-projectzichtbaarheid op **Private**. De gratis zichtbaarheid is volgens Netlify alleen toegankelijk voor de eigenaar van het team. Het GitHub-project bevat alleen broncode; zet daar nooit wachtwoorden, API-geheimen of privéberichten in.

De nieuwsfeed en automatische indeling blijven onafhankelijk van Supabase. Alleen de persoonlijke regiocorrecties gebruiken Supabase als duurzame opslag.

## Lokaal bouwen en controleren

```sh
npm run build
npm test
npm run validate
```

De lokale tests controleren de RSS-parser, regioherkenning, groepering en PWA-bestanden. Live ophalen van feeds en toegangsbeveiliging moeten na een private Netlify-deploy worden gecontroleerd.

## Officiële voorwaarden

- [VRT-gebruiksvoorwaarden, met RSS en hergebruik](https://www.vrt.be/nl/info/gebruiksvoorwaarden)
- [De Standaard: hoe RSS werkt](https://www.standaard.be/nieuws/hoe-werkt-rss/42829032.html)
- [NPR Terms of Use](https://www.npr.org/about-npr/179876898/terms-of-use)
- [The Guardian RSS-feeds](https://www.theguardian.com/help/feeds)
- [NOS RSS-feeds](https://nos.nl/feeds)
- [NOS Algemene voorwaarden, inclusief RSS-voorwaarden](https://over.nos.nl/wp-content/uploads/2025/10/NOS-Algemene-Voorwaarden-2025.pdf)
- [tagesschau RSS-feeds en gebruiksvoorwaarden](https://www.tagesschau.de/infoservices/rssfeeds)
- [Euronews RSS-feeds](https://www.euronews.com/widgets)
- [Euronews voorwaarden](https://www.euronews.com/terms-and-conditions)
- [POLITICO Europe voorwaarden](https://www.politico.eu/terms-conditions/)
- [CNN voorwaarden](https://www.cnn.com/terms)
- [Netlify project visibility](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/)


## Handmatige regiocorrecties met Supabase

De beheerweergave is bereikbaar via **Indelen** in de bovenste navigatie. Ze gebruikt alleen een Supabase publishable key en een aangemelde Supabase Auth-gebruiker. Er staat geen geheime sleutel in de browsercode. De feed zelf blijft werken wanneer Supabase niet bereikbaar is of nog niet is ingesteld.

### Eenmalige projectinstelling

1. Open **Supabase → SQL Editor** en voer het bestand `supabase/migrations/202612110001_region_corrections.sql` uit. De tabel bewaart per artikel de genormaliseerde URL, titel, bron, datum, korte feedtekst, regiolabels en eigenaar. De volledige artikeltekst wordt niet opgeslagen.
2. Maak in **Project Settings → API Keys** een publishable key aan en zet die als `SUPABASE_PUBLISHABLE_KEY` in de clientinstellingen bovenaan `worker/index.js`. De project-URL staat daar al ingevuld. De publishable key mag in de browser staan; RLS is de beveiligingslaag.
3. Maak één Auth-gebruiker aan voor de beheerder en schakel publieke registratie uit via **Authentication → Settings → User Signups**. Gebruik daarna alleen aanmelden in de beheerweergave. Supabase-login is los van je Netlify-login.
4. Publiceer eerst alleen de Netlify Deploy Preview en controleer aanmelden, indelen, verversen, exporteren en herstellen voordat je live publicatie overweegt.

### Gedrag en herstel

- Elke correctie overschrijft automatisch voorspelde regio’s voor dat artikel. Meerdere regiolabels zijn toegestaan; een lege keuze bewaart het artikel expliciet als onzeker.
- De artikel-URL zonder `www`, querystring of fragment is de unieke sleutel. De bron blijft metadata en bepaalt de regio niet.
- **Herstel automatische indeling** verwijdert alleen de correctie voor dat artikel. De export bevat de opgeslagen correcties als JSON en kan later opnieuw worden geïmporteerd.
- RLS is ingeschakeld; een gebruiker kan alleen correcties lezen en wijzigen waarvan diezelfde gebruiker eigenaar is.
- De correctiegegevens staan in Supabase en blijven bestaan bij nieuwe websitepublicaties en op andere apparaten na aanmelden. Browsercache is geen opslagbron voor correcties.
- Zet publieke registratie uit zodat alleen de door jou aangemaakte beheeraccount correcties kan opslaan. Deel geen databasewachtwoord of Supabase secret key.
- Als Supabase niet beschikbaar is, worden automatisch geclassificeerde artikelen getoond; één ontbrekende correctie kan de feed niet blokkeren.

De huidige versie van de Supabase-UI kan nog eenmalige handmatige setup nodig hebben: een publiceerbare sleutel koppelen en een beheeraccount aanmaken. Voer de SQL-migratie alleen in het Supabase-project `scheljuist-news-regions` uit.
