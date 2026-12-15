# Testverslag v0.1.0-beta.1 — 15 december 2026

- 25 unit- en verpakkingstests geslaagd.
- Python compileall geslaagd.
- 3 live openbare catalogi en metadataresponses met in totaal 20 zenders geverifieerd; alle 20 streamredirects gezien.
- Home Assistant Core 2025.12.5 (Python 3.13.18, geïsoleerde configuratie, fictieve muziekmetadata): config flow, foutmelding, 40 Veronica-entiteiten, duplicate guard, reconfigure naar 160 entiteiten, deeluitval SLAM (70 metadata-entiteiten unavailable, overige actief), totale uitval (140 metadata-entiteiten unavailable, 20 stream-URL's beschikbaar), herstel en unload geslaagd.
- Alle 3 blueprints gevalideerd tegen Home Assistant's blueprint- en automation-schema met fictieve input.

Herhalen:
```bash
python -m pip install aiohttp PyYAML
python -m unittest discover -s tests -v
python -m compileall -q custom_components
```

Core-tests in aparte Python 3.13-omgeving:
```bash
python -m pip install homeassistant==2025.12.5
python tests/smoke_ha.py
python tests/check_blueprints_ha.py
```

Nog niet volledig getest: echte Home Assistant OS-installatie, langlopende live polling, HACS-download, concrete audio via Sonos/Music Assistant, AWTRIX-hardware, notificaties en daadwerkelijke migratie van bestaande dashboards. De oude integratie is niet gewijzigd of verwijderd.
