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
