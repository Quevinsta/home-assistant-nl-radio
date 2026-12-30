"""Public station fixtures: no external audio or website requests in tests."""
from datetime import datetime, timezone, timedelta
import unittest

from test_api import STATIONS
from nl_radio_client_test.api import MetadataError
from nl_radio_client_test.local_metadata import parse_local, station_art
from nl_radio_client_test.cover_image import safe_image_url
from nl_radio_client_test.station_logos import station_logo, safe_logo_url
from nl_radio_client_test.programmes import parse_schedule, current_and_next

NOW = datetime(2026,12,30,0,45,tzinfo=timezone.utc)
ART = "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/example/300x300bb.jpg"
CARD = f'<section data-live-rail><img data-np-cover src="{ART}"><p data-np-title>Example Song</p><p data-np-artist>Example Artist</p><p class="track__time">01:42</p></section>'


class LocalStationTests(unittest.TestCase):
    def test_metadata_observation(self):
        track = parse_local(CARD,NOW,NOW)
        self.assertTrue(track.is_current(NOW))
        self.assertEqual((track.artist,track.title,track.artwork),("Example Artist","Example Song",ART))
        self.assertIsNone(track.duration)
        self.assertIsNone(track.started_at)
        self.assertFalse(track.is_current(NOW+timedelta(seconds=96)))
        self.assertIsNone(parse_local(CARD.replace("01:42","01:00"),NOW,NOW).artist)
        with self.assertRaises(MetadataError):
            parse_local(CARD,NOW,NOW-timedelta(hours=1))

    def test_tukker_card_artwork_and_marker(self):
        body=f'<section data-live-rail><span data-np-cover><img src="/logo.png"><img class="cover__art" src="{ART}"></span><strong data-np-title>Example</strong><span data-np-artist>Artist</span><span class="recent__time">01:37</span></section>'
        self.assertEqual(parse_local(body,NOW,NOW).artwork,ART)
        track=parse_local(body.replace(">Example<",">Nieuws<").replace(">Artist<","><"),NOW,NOW)
        self.assertEqual(track.current_broadcast(NOW),"news")
        self.assertIsNone(track.artist)

    def test_safe_artwork_and_logos(self):
        self.assertEqual(safe_image_url(ART),ART)
        for url in (ART.replace("is1-ssl.mzstatic.com","is1-ssl.mzstatic.com.evil.example"),ART.replace("https:","http:"),ART+"?q=1"):
            self.assertIsNone(station_art(url))
            self.assertIsNone(safe_image_url(url))
        stations={s.id:s for s in STATIONS}
        for key in ("regional_tukker","regional_radionl","regional_drechtstad","regional_1achterhoek","npo_sterrennl"):
            logo=station_logo(stations[key])
            self.assertTrue(logo.startswith("https://"))
            self.assertEqual(safe_logo_url(logo),logo)

    def test_drechtstad_inclusive_end_and_day(self):
        body='<div id="block803"><div class="mc-guide-dates-date active" data-mcp-g-filter-startdate="2026-12-30T00:00:00"></div><div class="mc-guide-item"><p class="mc-guide-item-info-name">Nacht</p><p class="mc-guide-item-info-time">00:00 - 06:59</p></div></div>'
        rows=parse_schedule("drechtstad",body,NOW)
        self.assertEqual(rows[0].end.hour,6)
        self.assertEqual(rows[0].end.minute,0)
        with self.assertRaises(MetadataError):
            parse_schedule("drechtstad",body,NOW+timedelta(days=1))

    def test_achterhoek_weekday_midnight(self):
        body='<div class="wp-block-column"><h3>Maandag t/m donderdag</h3><p>00:00 – 07:00 &gt; Nacht<br>18:00 – 00:00 &gt; Avond</p></div>'
        rows=parse_schedule("achterhoek",body,NOW)
        self.assertEqual(current_and_next(rows,NOW)[0].title,"Nacht")
        self.assertIsNone(rows[0].dj)
        self.assertEqual(rows[-1].end.hour,23)
        with self.assertRaises(MetadataError):
            parse_schedule("achterhoek",body,NOW+timedelta(days=2))

    def test_radionl_schedule(self):
        body='<aside aria-labelledby="onairTitle"><li class="onair__item"><p class="onair__time">01:00 - 03:00</p><p class="onair__show">Show</p><p class="onair__host">Presenter</p></li></aside>'
        self.assertEqual(parse_schedule("radionl",body,NOW,response_date=NOW)[0].dj,"Presenter")
        with self.assertRaises(MetadataError):
            parse_schedule("radionl",body,NOW,response_date=NOW-timedelta(days=1))

    def test_sterrennl_guides_date_and_midnight(self):
        body='<a href="/sterrennl/uitzendingen/show/123/2026-12-30-show"><p>19:00 - 07:00</p><h3>Non-stop</h3><p></p></a>'
        rows=parse_schedule("sterrennl",body,NOW)
        self.assertEqual(rows[0].title,"Non-stop")
        self.assertEqual(rows[0].end.hour,6)
        self.assertEqual(rows[0].end.day,31)
        with self.assertRaises(MetadataError):
            parse_schedule("sterrennl",body,NOW+timedelta(days=1))
