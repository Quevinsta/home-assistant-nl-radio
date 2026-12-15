# Changelog

## 0.1.0-beta.3 — 2026-12-15

- Zeven NPO-stations toegevoegd: Radio 1, Radio 2, 3FM, Klassiek, Radio 5, FunX en Blend.
- Afzonderlijke NPO-provider met openbare playlists, lokale tijdconversie en isolatie van storingen per station.
- Bij ontbrekende actuele muziekinformatie wordt geen oud nummer als actueel weergegeven. NPO Blend levert nog geen albumhoes.
- 27 stations, maximaal 216 entiteiten; bestaande ID’s en configuratie blijven intact.

## 0.1.0-beta.2 — 2026-12-15

- Directe selectievakjes voor alle zenders bij installatie en opnieuw configureren.
- Schakelaar om alle beschikbare zenders in één keer toe te voegen.
- Bestaande selectie en entiteits-ID’s blijven behouden; geen automatische activering van nieuwe stations.
- Nederlandse en Engelse README opgeschoond.

## 0.1.0-beta.1 — 2026-12-15 (eerste publieke bèta)

- Zelfstandige opvolger van Radio Veronica, domein nl_radio.
- 20 geverifieerde stations: Veronica (5), 100% NL (5), SLAM! (10).
- Configureerbare selectie, één device en acht entiteiten per geselecteerde zender.
- Provider-adapters, namespaced station-ID's, gebundelde polling met isolatie per brand.
- AWTRIX, favoriete artiest/nummer en radiowekker-blueprints behouden en aangepast.
- NL/EN vertalingen; migratiehandleiding, HACS-structuur.
- 25 offline tests, 3 blueprintvalidaties en Core-smoketest.
