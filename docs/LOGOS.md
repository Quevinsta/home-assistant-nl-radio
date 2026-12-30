# Zenderlogo-audit — v0.1.0-beta.14

Op 21 december 2026 zijn de werkelijk geselecteerde logo-URL's van alle 94 stations uit de catalogus opgehaald en met een afbeeldingsdecoder op formaat gecontroleerd. De 62 unieke bronafbeeldingen waren bereikbaar en decodeerbaar. Pixelafmetingen zijn de originele afmetingen, niet de CSS-weergavegrootte.

| Zenderfamilie | Stations | Afmetingen (px) | Bron |
|---|---:|---|---|
| Radio Veronica | 5 | 1080 × 1080–1081 | Officiële individuele Mediahuis-kanaalafbeeldingen |
| 100% NL | 5 | 1200 × 1200 | Officiële individuele Mediahuis-kanaalafbeeldingen |
| SLAM! | 10 | 2000 × 2000 | Officiële individuele Mediahuis-kanaalafbeeldingen |
| Sublime | 5 | 2001 × 2001 | Officiële individuele Mediahuis-kanaalafbeeldingen |
| Radio 538, Radio 10, Radio Noordzee | 21 | 512–1200 vierkant | Talpa-kanaalafbeeldingen |
| Sky Radio | 10 | 512 × 512 | Talpa-kanaalafbeeldingen |
| Qmusic | 10 | 264 × 264 | Officieel Qmusic-appicoon via DPG |
| JOE | 2 | 264 × 264 | Officieel JOE-appicoon via DPG |
| BNR | 2 | 300 × 300 | FD Mediagroep |
| KINK | 4 | 180 × 180 | Officiële website |
| NPO | 7 | 180 × 180 | Officiële websites |
| Regionaal | 13 | 180–512 vierkant | Omroepwebsites; Omroep Brabant via het officiële appicoon (512 × 512) |

57 stations hebben een bronafbeelding van minimaal 512 pixels aan de kortste zijde. De overige 37 hebben een bronafbeelding van 180–300 pixels. Geen enkel station gebruikt meer een bron onder 128 pixels. Sommige themakanalen gebruiken nog hetzelfde familie- of appicoon als de hoofdzender; dit zijn geen afzonderlijke themalogo's. Voor de kleinere logo's is geen grotere geverifieerde afbeelding geselecteerd; er worden geen kunstmatig opgeschaalde afbeeldingen aangeboden.

Bij ontbreken van een albumhoes behoudt het logo in het Control Center (inclusief fullscreen) en de dashboardkaart zijn maximale oorspronkelijke afbeeldingsgrootte via CSS `object-fit: scale-down`. Albumhoezen behouden hun normale weergave. Bij latere bronstoringen is het lokale NL-logo de fallback. De resultaten zijn een momentopname: externe afbeeldingen kunnen wijzigen of verdwijnen.

**Aanvulling v1.1.2:** Joy Radio gebruikt het officiële vierkante logo (1080 × 1080), opgehaald en gedecodeerd op 22 december 2026. De oorspronkelijke audit hierboven blijft een historische momentopname van 94 stations.

## v1.3.1 — vijf aanvullende zenderlogo’s

Voor 1Achterhoek, Tukker FM, RADIONL en NPO Sterren NL zijn logo-URL’s van de eigen websites geselecteerd. Voor Drechtstad FM wordt de publieke zenderafbeelding uit de Tuninga Radio-catalogus gebruikt. De logo’s worden extern opgehaald, niet meegeleverd; de lokale NL Radio-afbeelding blijft fallback bij bronproblemen. De nieuwe URL’s zijn opgenomen in de allowlist en met lokale tests gecontroleerd; een nieuwe volledige afbeeldingsdecoder-audit is niet uitgevoerd.
