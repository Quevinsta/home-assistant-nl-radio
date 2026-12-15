# Veilige overstap van Veronica naar NL Radio

1. Maak een volledige HA-back-up. De oude GitHub-repository wordt uitgefaseerd; bewaar een lokale kopie van Radio Veronica voor een eventuele rollback.
2. Installeer NL Radio naast Radio Veronica. Behoud de oude configuratie tot de test klaar is. Gebruik de standaard Veronica-selectie om te vergelijken.
3. Zoek de nieuwe entiteiten per apparaat op via Instellingen → Apparaten & diensten → NL Radio. Controleer artiest, titel, stream-URL, albumhoes en metadata.
4. Controleer welke dashboards, scripts, notificaties en automations nog naar de oude integratie verwijzen. Gebruik de werkelijke nieuwe entiteiten; vertalingen en bestaande registraties beïnvloeden de ID's.
5. Maak de NL Radio-AWTRIX-, favorieten- en wekkerautomatiseringen via de nieuwe blueprints. Schakel de oude uit voordat je nieuwe aanzet. AWTRIX gebruikt een nieuw topic, `<prefix>/custom/nl_radio`; eventuele oude custom-apps verdwijnen volgens hun lifetime. Verwijder een oude AWTRIX-app alleen als je zeker weet dat die niet elders wordt gebruikt.
6. Controleer alles gedurende ten minste meerdere nummerwisselingen. Verwijder pas daarna de oude integratie en eventueel het HACS-pakket. Oude entiteitsgeschiedenis wordt niet automatisch overgezet. Je kunt de nieuwe ID's na het verwijderen van de oude hernoemen als dat nodig is; controleer koppelingen opnieuw.
7. Terugrollen: schakel NL Radio-automatiseringen uit, laat de oude integratie actief of installeer de oude versie opnieuw vanuit een lokale back-up, herstel de oude automatiseringen/entiteitsverwijzingen of gebruik de HA-back-up.

| Oude unieke station-sleutel | Nieuwe unieke station-ID |
|---|---|
| veronica | veronica_veronica |
| dab02 | veronica_dab02 |
| dab01 | veronica_dab01 |
| web07 | veronica_web07 |
| web06 | veronica_web06 |

Dit zijn interne station-ID's, geen Home Assistant entity-ID's. De acht entiteitstypen zijn behouden.
