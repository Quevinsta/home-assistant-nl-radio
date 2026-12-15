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

## NPO (bèta 3)

Gecontroleerd op 15 december 2026: zes NPO-websites leveren openbare JSON-playlists via `/api/tracks`, met artiest, titel, start- en eindtijd en soms artwork. NPO Blend heeft een aparte openbare playlist-interface met exacte tijden, maar de JSON-trackrecords bevatten geen albumhoes. De website gebruikt diezelfde route voor het verversen van de playlist.

| Zender | Website | HTTPS-stream (icecast.omroep.nl) |
|---|---|---|
| NPO Radio 1 | https://www.nporadio1.nl/ | /radio1-bb-mp3 |
| NPO Radio 2 | https://www.nporadio2.nl/ | /radio2-bb-mp3 |
| NPO 3FM | https://www.npo3fm.nl/ | /3fm-bb-mp3 |
| NPO Klassiek | https://www.npoklassiek.nl/ | /radio4-bb-mp3 |
| NPO Radio 5 | https://www.nporadio5.nl/ | /radio5-bb-mp3 |
| NPO FunX | https://www.funx.nl/ | /funx-bb-mp3 |
| NPO Blend | https://www.npoblend.nl/ | /npoblend-bb-mp3 |

Alle zeven streams gaven HTTP 200 met audio/mpeg op HEAD; geen audiobestanden opgenomen. Alle zeven metadata-interfaces leverden een bruikbare response via de geïntegreerde NPO-provider; zes hadden actuele muziekinformatie tijdens de laatste controle. Radio 1 had oudere playlistinformatie (spraakprogramma mogelijk). Ontbrekende of verlopen nummers worden niet als actueel beschouwd.

NPO Blend: `https://www.npoblend.nl/api/blendPlaylist/retrieve/3/withoutTimeslots/<HHMMSS>-0` met een Nederlandse tijdslot-cachekey; JSON bevat `tracks` met `song`, `artist`, `from`, `until`. De zes andere stations gebruiken artist/title/startdatetime/enddatetime. Tijden zonder UTC-offset worden geïnterpreteerd als Europe/Amsterdam. Dubbelzinnige of onbestaande lokale tijden rond de zomertijdwisseling worden conservatief geweigerd. Cover-URL's beperken we tot vertrouwde HTTPS-hosts uit de NPO-bron.

NPO Soul & Jazz is sinds 1 september 2026 gestopt: https://www.npoblend.nl/soul-jazz. Daarom is NPO Blend opgenomen in plaats van de gesloten zender. Officiële NPO-radio-informatie: https://npo.nl/service/npo-luister-en-radio. Ook de NPO-metadata-interfaces zijn niet gedocumenteerd als ontwikkelaars-API; ze kunnen wijzigen.
