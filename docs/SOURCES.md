# Gevalideerde openbare databronnen (15 december 2026)

De bronarchitectuur van Radio Veronica is opnieuw gecontroleerd en uitgebreid via dezelfde openbare Mediahuis-interface. Alle drie catalogusaanvragen gaven JSON met 20 zenders.

Catalogus: `https://api.mediahuisradio.nl/umbraco/delivery/api/v2/content?filter=contentType%3AthemeChannel&sort=sortOrder%3Aasc&brand=<brand>`. Gebruikte brands: veronica, 100nl, slam.

Metadata: `https://api.mediahuisradio.nl/api/nowplaying/multiple?stations=<kommagescheiden-keys>&brand=<brand>`. Drie succesvolle actuele JSON-responses, met stationKey, artist, title, duration, createdAt, albumArt. Alle 20 zenders kwamen terug met artiest, titel en speelduur.

| Brand | Officiële website | Stationkeys | Streambasis |
|---|---|---|---|
| veronica | https://www.radioveronica.nl/ | veronica,dab02,dab01,web07,web06 | https://stream.radioveronica.nl/ |
| 100nl | https://www.100p.nl/ | 100pnl,web02,web01,web03,web04 | https://stream.100p.nl/ |
| slam | https://www.slam.nl/ | slam,web10,web16,web13,web08,web15,web14,web12,web11,web09 | https://stream.slam.nl/ |

Iedere stream-URL (20) gaf op een HEAD-verzoek HTTP 302 naar de StreamTheWorld-provider. Er zijn geen audiobestanden opgenomen/downloaded. Volledige afspeelbaarheid op de daadwerkelijke mediaspeler niet getest.

Officiële uitleg: https://www.100p.nl/over/100-nl-themakanalen en https://www.slam.nl/over/frequenties. Stationcatalogus uit de openbare webinterface, niet uit een private/authenticated bron.

De metadata-interface is niet officieel gedocumenteerd voor externe ontwikkelaars. Niet vastgesteld dat hergebruik is toegestaan; controleer voorwaarden bij verdere verspreiding. Geen assets, muziek, login of persoonsgegevens worden meegeleverd. Bronwijzigingen kunnen de integratie beïnvloeden. Albumhoes-URL wordt alleen geaccepteerd van cdn-metadata.mediahuisradio.nl.
