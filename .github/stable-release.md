# v1.3.3

**Zenderherkenning en albumhoezen / Station detection and album artwork**

## Nederlands

- Verbeterde zenderherkenning voor alle 100 zenders, ook bij Music Assistant-streamadressen met afwijkende of verouderde zendernamen.
- De Control Center-status, AWTRIX en Apollo M1 volgen zenderwissels via de centrale herkenning, waaronder Radio Veronica naar 100% NL.
- Verbeterde albumhoesverwerking voor onder andere 100% NL, Radio Veronica en NPO Blend.
- Actief beluisterde zenders krijgen voorrang in de achtergrondwachtrij.
- Bij ontbrekende albumhoezen zonder ISRC wordt eerst Deezer geraadpleegd, daarna MusicBrainz/Cover Art Archive.
- Typografische verschillen in artiestennamen en titels worden beter herkend, zonder afwijkende opnamen gelijk te stellen.
- Tijdelijke zoekfouten komen na 30 seconden opnieuw in aanmerking voor een poging; de bronlimieten en strenge albumhoescontrole blijven gehandhaafd.

De zenderherkenning is automatisch getest voor de volledige catalogus; fysieke schermen en live streams zijn nog niet afzonderlijk gevalideerd. Albumhoezen blijven afhankelijk van externe bronnen. De verbetering tijdens live-uitzendingen moet nog in de praktijk worden gevalideerd. Music Assistant is vereist voor de volledige functionaliteit, waaronder Spotify.

## English

- Improved station detection for all 100 stations, including Music Assistant stream URIs with different or stale station labels.
- Control Center status, AWTRIX and Apollo M1 use the corrected central station detection when switching stations, including Radio Veronica to 100% NL.
- Improved album artwork fallback for stations including 100% NL, Radio Veronica and NPO Blend.
- Prioritize actively playing stations in the background queue.
- Search Deezer before MusicBrainz/Cover Art Archive when the track has no ISRC.
- Recognize typographic artist and title differences without matching different recordings.
- Retry temporary lookup failures after 30 seconds while preserving source rate limits and strict artwork verification.

Station recognition was tested against the full catalogue; physical displays and live streams have not been individually validated. Artwork availability still depends on external sources; live broadcast improvements need real-world validation. Music Assistant is required for full functionality, including Spotify.

[Volledig wijzigingsoverzicht / Full changelog](https://github.com/Quevinsta/home-assistant-nl-radio/blob/main/CHANGELOG.md)
