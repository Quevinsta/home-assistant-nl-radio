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

## Radio 538, Radio 10 en Sky Radio (bèta 4)

De officiële catalogi op https://www.538.nl/zenders, https://www.radio10.nl/zenders en https://www.skyradio.nl/zenders en de openbare `/api/audio/<slug>`-routes van deze websites koppelen kanalen aan StreamTheWorld-mounts. De catalogus in `const.py` bevat 30 unieke mounts. Sky Non-Stop@Work en Non-Stop verwijzen naar dezelfde mount en zijn daarom één keer opgenomen. Radio 10 Love Songs had geen geldige zelfstandige audioverwijzing (HTTP 404). Alle 30 unieke opgenomen stream-URL's verwezen via HTTP 302 naar een audiostream; daadwerkelijke afspeeltests zijn niet uitgevoerd.

Metadata: `https://np.tritondigital.com/public/nowplaying?mountName=<mount>&numberToFetch=2&eventType=track`. XML bevat artist, titel, start en speelduur in milliseconden; albumart ontbreekt. 29 mounts leverden trackrecords; 538 Ochtendshow leverde een geldige maar lege playlist. Deze zender blijft selecteerbaar voor de stream. Zie https://help.tritondigital.com/ voor Triton-documentatie. Geen API-sleutel vereist bij controle.

## Qmusic (bèta 4)

De officiële openbare catalogus `https://api.qmusic.nl/2.0/channels` gaf tien kanalen met MP3-bronnen op audio-streaming.qmusic.nl. Alle tien streams gaven HTTP 200 audio/mpeg via HEAD. `https://api.qmusic.nl/2.0/tracks/plays?limit=2&_station_id=<station>` gaf voor alle tien JSON-playlists met artiest, titel, starttijd met tijdzone, duur in seconden en thumbnail. Relatieve thumbnails worden gekoppeld aan de CDN-host van de officiële website (cdn-radio.dpgmedia.net). Qmusic Thema is een wisselend seizoenskanaal (Christmas tijdens verificatie); de ID blijft gelijk. De interface is niet contractueel gegarandeerd voor derden.

## Aanvullende zenders (bèta 5)

- **JOE**: officiële catalogus `https://api.joe.nl/2.0/channels` geeft twee stations, JOE en JOE Non-Stop, met MP3-bronnen op audio-streaming.joe.nl. Playlist: `https://api.joe.nl/2.0/tracks/plays?limit=2&_station_id=joe_nl` en `https://api-nonstop.joe.nl/2.0/tracks/plays?limit=2&_station_id=joe_nl_nonstop`; schema gelijk aan Qmusic, inclusief duur en artwork. Beide HEAD-verzoeken HTTP 200 audio/mpeg.
- **Sublime**: Mediahuis themeChannel-catalogus met brand sublime bevat vijf stations: sublime, web21, web20, web22, web23. Metadata via bestaande nowplaying/multiple-interface; alle vijf leverden artwork en speelduur. Streams: hoofdstation SUBLIME bij StreamTheWorld en vier themakanalen op `https://stream.sublime.nl/<key>_mp3`. Zie ook het webradioregister van het Commissariaat voor de Media: https://www.cvdm.nl/registers/register-commerci%C3%ABle-media-instellingen-webradio/. Alle vijf redirecten naar StreamTheWorld.
- **KINK**: officiële website https://kink.nl/ en zenderinformatie; mounts KINK, KINK_DNA (80s), KINK_90S, KINK_DISTORTION. Vier MP3-redirects geverifieerd; Triton nowplaying-feed levert muziekmetadata. KINK vermeldt dat de streams niet-commercieel gebruikt mogen worden.
- **Radio Noordzee**: https://www.radionoordzee.nl/radio-luisteren publiceert de MP3-stream TLPSTR17. Streamredirect en Triton-trackrecords geverifieerd.
- **BNR**: BNR_NIEUWSRADIO en BNR_BUSINESS_BEATS geverifieerd via StreamTheWorld MP3-redirects en Triton-feed. De hoofdwebsite was niet toegankelijk voor de testclient; stream-ID's werden ook in openbare radiolijsten gevonden. Nieuwsradio gaf een lege trackfeed; Business Beats geeft artiest/titel/start maar geen duur. Geen fictieve speelduur of actuele muziekstatus. Beide kunnen als stream worden geselecteerd.

Alle 14 metadata-interfaces leverden een response via de adapters; 12 hadden actuele muziekmetadata. Geen audio opgenomen. Geen artwork uit Triton.

## Regionale uitbreiding (bèta 9)

| Station | Directe stream | Metadata |
|---|---|---|
| Omroep Brabant Radio | `https://av.omroepbrabant.nl/icecast/omroepbrabant/mp3` | Stream-only |
| Radio M Utrecht | `https://media.rtvutrecht.nl/radiomutrecht-bb-mp3` | Stream-only |
| Omroep Flevoland Radio | `https://stream.omroepflevoland.nl/icecast/omroepflevoland/stream1` | Stream-only |

Deze drie publieke audiostreams zijn tijdens de ontwikkeling gecontroleerd op een geldige audiorespons. Er wordt geen muziek- of programmametadata voor deze regionale kanalen afgeleid uit andere stations.

### Regionale uitbreiding bèta 10

Op 19 december 2026 geverifieerd met begrensde GET (HTTP 200 audio/mpeg) of HEAD voor NH Radio. Bronlijst: https://mediamagazine.nl/live-links-nederland/livestreams-regionale-radiozenders/ en https://webradiostreams.nl/. NH Radio volgt een dynamische redirect; de initiële HTTPS-URL wordt opgeslagen.

- L1 Radio: `https://d34pj260kw1xmk.cloudfront.net/icecast/l1/radio-bb-mp3`
- Omroep Zeeland Radio: `https://d3isaxd2t6q8zm.cloudfront.net/icecast/omroepzeeland/omroepzeeland_radio`
- Omrop Fryslân Radio: `https://d3pvma9xb2775h.cloudfront.net/icecast/omropfryslan/radio.mp3`
- Radio Drenthe: `https://cdn.rtvdrenthe.nl/icecast/rtvdrenthe/rtvradio`
- Radio Gelderland: `https://d2od87akyl46nm.cloudfront.net/icecast/omroepgelderland/radiogelderland`
- Radio Noord: `https://media.rtvnoord.nl/icecast/rtvnoord/radio`
- NH Radio: `https://api.nh-at5.nl/feed/audio/radio`
- Radio Rijnmond: `https://d2e9xgjjdd9cr5.cloudfront.net/icecast/rijnmond/radio-mp3`
- Radio West: `https://d3jhv0ayn0z3fg.cloudfront.net/icecast/omroepwest/radio`
- Radio Oost: `https://streams.rtvoost.nl/audio/oost/mp3`

## Regionale metadata (20 december 2026)

- De officiële streams van Brabant, Zeeland, Fryslân, Gelderland en Rijnmond (URL’s in `const.py`) leveren ICY `StreamTitle` als artiest – titel. Twee live meetrondes bevestigden verschillende nummers per zender. ICY geeft geen exacte start, duur of artwork; de bestaande coverlookup werkt op artiest/titel. De eigen stream wordt maximaal eenmaal per minuut kort geopend; audio wordt niet opgeslagen. Andere streams gaven lege labels, stationstekst of een wisselend programma-/titel-formaat (NH). Deze worden niet als muziekbron toegevoegd.
- Programmaschema’s: zie `docs/PROGRAMMES.md` en de vaste officiële URLs in `programmes.py`.

## Zenderafbeeldingen 100% NL (21 december 2026)

De officiële website https://www.100p.nl/ toont vijf afzonderlijke 1200×1200-zenderafbeeldingen via api.mediahuisradio.nl. De openbare WebP-URL’s zijn teruggevonden en geopend; alleen de URL’s worden gebruikt, er worden geen afbeeldingen meegeleverd. Zie CHANNEL_LOGOS in station_logos.py. De afbeeldingsentiteit haalt ze op via de bestaande begrensde downloader; de albumhoes-allowlist blijft ongewijzigd.

## Zenderlogo’s (bèta 14)

Zie [de volledige logo-audit](LOGOS.md) voor de gecontroleerde pixelafmetingen en bronbeperkingen.

## Onafhankelijke albumhoezen (bèta 20)

Voor Mediahuis: publieke Deezer-zoekinterface `https://api.deezer.com/search/track` en albumdetails `https://api.deezer.com/album/{id}`, voor samenwerkingen ook `https://api.deezer.com/track/{id}`; uitsluitend openbare artiest/titel als zoekterm. Alleen exacte primaire artiest en titel, daarna afzonderlijk bevestigde albumartiest; afbeeldingen uitsluitend via de toegestane HTTPS-cover-CDN. De zoekresultaten voor Stevie Wonder – What Christmas Means To Me bevatten eerst John Legend, daarna Stevie Wonder; de verzamelplaat van diverse artiesten wordt geweerd. De geverifieerde cover is van The Complete Stevie Wonder. Fallback via MusicBrainz opnamezoekopdracht, release-group-artiestcontrole en Cover Art Archive. Geen sleutel, account of persoonlijke afspeeldata; beschikbaarheid en gebruik blijven afhankelijk van de catalogusvoorwaarden.

## Albumhoesbronnen en belasting (bèta 22)

Deezer en MusicBrainz/Cover Art Archive blijven de onafhankelijke bronnen. Bij een track zonder ISRC (zoals bij NPO Blend) zoekt de resolver eerst via Deezer, daarna via MusicBrainz/Cover Art Archive, met dezelfde strenge artiest-, titel- en albumartiestcontrole. Actief beluisterde zenders krijgen voorrang in de achtergrondwachtrij. Typografische apostroffen en streepjes worden gelijkgetrokken; andere versies van een nummer worden niet gelijkgesteld. Tijdelijke bronstoringen worden na 30 seconden opnieuw geprobeerd, met behoud van de bronlimieten. Bèta 21-titelmatching voor Veronica blijft intact. De URL-cache bewaart geverifieerde links maximaal 24 uur, ook na herstart, met een gehashte sleutel in plaats van de leesbare artiest/titel. Geen afbeeldingen op schijf. De iTunes Search API is niet toegevoegd: de [Apple-documentatie](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/) beperkt gebruik van promotioneel beeldmateriaal. Dit is geen bevestiging van gebruiksrechten van andere providers.

## v1.3.1 — nieuwe zenders

- **NPO Sterren NL:** openbare JSON-feed `https://www.nporadio5.nl/sterrennl/api/tracks` retourneerde op 30 december 2026 actuele artiest, titel, begin- en eindtijd en waar beschikbaar albumhoezen. De bestaande NPO-adapter verwerkt dit formaat.
- **RADIONL** en **Tukker FM:** openbare [RADIONL-programmering](https://radionl.fm/programmering) en [Tukker FM-playlist](https://tukker.fm/playlist) tonen een actuele trackkaart en recente tijden. De nieuwe HTML-adapter leest uitsluitend deze zichtbare velden, zonder audio of scripts uit te voeren. Bij ongeldige of verouderde waarnemingen wordt geen actuele track getoond. Albumhoezen worden alleen van het toegestane afbeeldingspad geaccepteerd; bestaande coverfallback blijft werken.
- **Drechtstad FM** en **1Achterhoek:** nog geen bevestigde rechtstreeks uitleesbare eigen trackmetadatafeed. De streams en onafhankelijke programmagids blijven beschikbaar.

De nieuwe adapters zijn offline getest; daadwerkelijk afspelen op hardware is niet gevalideerd. Volledig in hoofdletters aangeleverde artiestennamen van JOE en Qmusic worden leesbaar gemaakt zonder de songtitel aan te passen.
