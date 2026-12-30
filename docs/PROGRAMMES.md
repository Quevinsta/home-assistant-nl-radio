# Programmabronnen (bèta 7, 16 december 2026)

De volgende openbare, niet-geauthenticeerde bronnen zijn gecontroleerd op structuur en actuele tijdsloten. Er worden uitsluitend titels, publiek vermelde presentatornamen en tijden verwerkt, geen contactgegevens, beschrijvingen of afbeeldingen.

| Familie | Hoofdzenders | Bron |
|---|---|---|
| Mediahuis | Radio Veronica, 100% NL, SLAM!, Sublime | De officiële site `/api/epg.json` per merk; lokale tijdsloten, `show.name`, `users[].full_name` |
| NPO | Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX | Publieke programmagids; SSR `__NEXT_DATA__` met expliciete datum, kanaal, tijdsloten, titel en presentatoren |
| Talpa | Radio 538, Radio 10, Radio Noordzee | Publieke programmeringspagina; SSR `initialSchedule` met gedateerde tijdsloten en titels, zonder aparte presentatoren |
| DPG | Qmusic, JOE | Openbare `/2.0/broadcasts` van api.qmusic.nl en api.joe.nl, met datum en station-ID; ISO-tijdstippen en presentatoren |
| KINK | KINK | Publieke programmapagina; JSON-tijdsloten in Next.js-paginadata, inclusief eventuele vervangende DJ |

Alle 16 bronnen leverden leesbare programmaslots. Radio 5 had tijdens de nachtcontrole geen gepland huidig programma, terecht onbekend. Sky Radio leverde een lege agenda; BNR had geen toegankelijk programmagegeven via de gecontroleerde pagina. NPO Blend en de overige themakanalen zijn niet opgenomen zonder bevestigde specifieke bron. Er wordt geen hoofdzenderprogramma gekopieerd naar themakanalen.

De bronpagina's en endpoints zijn niet noodzakelijk gedocumenteerde API's voor derden; wijzigingen kunnen een adapter breken. Geen authenticatie, omzeiling van toegangsbeperkingen, scriptuitvoering of omroepaccount nodig. Bij ongeldige, verlopen of tegenstrijdige tijden wordt geen actueel programma getoond. Lokale tijden gebruiken Europe/Amsterdam, inclusief zomer-/wintertijd; dubbelzinnige tijden in een lokale agenda worden niet geraden. Actualiteit van vervangende presentatoren is afhankelijk van de omroep. Sinds bèta 9 worden bekende officiële Talpa-programmatitels gekoppeld aan geverifieerde geplande presentatoren; niet-herkende titels en non-stopshows krijgen geen presentator.

De integratie vraagt alleen de bronnen van geselecteerde ondersteunde zenders op, maximaal één verzoek per vijf minuten per station, begrensd tot vier gelijktijdige verzoeken. De status wordt per minuut bijgewerkt. Dit is onafhankelijk van de muziekcoördinator; een storing in één programmabron verwijdert enkel de betreffende programma-informatie.

### Bèta 10

Qmusic en JOE retourneren bij een aanvraag voor zeven dagen meerdere gepubliceerde programmadagen; de gids toont alleen daadwerkelijk aangeleverde tijdsloten (geen garantie op zeven volledige dagen). Andere bronnen blijven op hun eigen beschikbare bereik. De Talpa-agenda is op 19 december opnieuw bekeken; Lindo, Weekendmix (https://www.538.nl/shows/538-weekendmix), Wouter Kooiman (https://www.radio10.nl/djs/wouter-kooiman) en Noordzee Top 30 (https://www.radionoordzee.nl/shows/de-noordzee-top-30) kregen aanvullende matches. Herhalingen en programma’s zonder expliciet bevestigde presentator blijven oningevuld.

## Regionale gidsen (bèta 11, 20 december)

Tien Regiogroei-radiopagina’s (Utrecht, L1, Zeeland, Fryslân, Drenthe, Gelderland, Noord, Rijnmond, West, Oost) leveren een ingebedde daggids met expliciete UTC-start- en eindtijden. Alleen de dataliteralen van het geselecteerde radiokanaal worden gelezen; geen JavaScript uitgevoerd. De gevraagde lokale datum en kanaal-ID moeten overeenkomen. Omroep Brabant publiceert een JSON-gids in `/radio/gids`; de volgende starttijd bepaalt het einde, een laatste blok zonder volgende start wordt overgeslagen. Aaneengesloten slots met dezelfde titel worden samengevoegd. Geen betrouwbaar gestructureerd presentatorenveld gevonden; geen namen uit vrije tekst afgeleid. NH en Flevoland hebben geen geverifieerde dagelijkse radiogids op hun onderzochte openbare pagina’s.

## Bèta 14 — Nederlandse kalenderdatum

Op 21 december 2026 rond 00:07 CET gaven de ongedateerde Mediahuis-EPG’s voor alle vier merken nog de zondag terug. Amerikaanse/UTC-datumgrenzen mogen niet bepalend zijn voor de Nederlandse programmering. De integratie vraagt nu expliciet `/api/epg.json?date=YYYY-MM-DD` op met de huidige datum in Europe/Amsterdam en `Cache-Control: no-cache`. De vier bronnen retourneerden de juiste maandag; bij Veronica verschoof het eerstvolgende programma van zondagse Lisanne Bronkhorst naar Ekdom in de Morgen om 06:00. De adapter vertrouwt nog steeds alleen recente responses en berekent de datum bij iedere kalenderdag opnieuw. Programma’s worden niet hard gecodeerd.

## Bèta 16 — NPO, BNR en conditionele gids

Op 21 december 2026 retourneerden de zes ongedateerde NPO-pagina’s nog 20 december. De expliciete routes `/YYYY/MM/DD` retourneerden bij alle zes de juiste datum en kanaal-ID. Voor 3FM, Radio 5 en FunX (waar de uitzenddag na middernacht begint) wordt zo nodig de overlappende nachtuitsending van de vorige dag toegevoegd. Identieke programma's met tegenstrijdige DJ-lijsten tonen geen gegokte presentator. NPO Blend heeft een publieke weekdaggids op https://www.npoblend.nl/programmering/maandag; dit is de gepubliceerde weekplanning, niet een bevestiging van een specifieke kalenderdatum.

De officiële BNR-site retourneerde HTTP 403 bij directe aanvragen. De onafhankelijke radiogids https://www.oorboekje.nl/radiogids/21-12-2026/spraak levert gedateerde BNR Nieuwsradio-blokken van 06:00 tot de volgende ochtend. De adapter valideert datum en zender, combineert de twee benodigde uitzenddagen, gebruikt uitsluitend titel, tijd en expliciet vermelde presentator; geen beschrijvingen. Een succesvolle dag wordt 12 uur gecachet (fouten 30 minuten), om de bron zo weinig mogelijk te belasten. De gids is geen bevestiging van de live presentator. BNR Business Beats krijgt geen gekopieerde gids. De programmabron wordt vermeld in de BNR-tab.

De streamsensor markeert `programme_supported` per zender. Het Control Center verbergt de Programmagids-tab bij zenders zonder ondersteunde bron, maar laat de tab staan als een ondersteunde bron tijdelijk faalt. De losse gidskaart blijft expliciet configureerbaar.

## v1.3.1 — vier extra programmagidsen

- **Drechtstad FM:** [officiële radiopagina](https://www.rtvdordrecht.nl/radio), geselecteerde kalenderdatum en programmatitels/tijdsloten; de eindminuut :59 is inclusief. Geen betrouwbare apart vermelde dj.
- **1Achterhoek:** [officiële weekgids](https://1achterhoek.nl/radio/), de gepubliceerde weekdag en tijdsloten. Een naam in een programmaregel wordt niet automatisch als dj beschouwd.
- **RADIONL:** [officiële programmeringspagina](https://radionl.fm/programmering), alleen de beschikbare blokken van vandaag met eventuele presentator; geen garantie op een volledige dag.
- **Sterren NL:** [officiële programmering](https://www.nporadio5.nl/sterrennl/programmering), gedateerde programmaverwijzingen met tijden en titel. De vorige dag kan een nachtprogramma aanvullen.

De adapters zijn met lokale fixtures getest. Tukker FM heeft nog geen ondersteunde programmagids. Het totale aantal ondersteunde programmagidsbronnen is 33.
