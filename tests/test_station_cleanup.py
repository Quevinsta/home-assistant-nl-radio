"""Regression tests for removed custom stations and registry ownership."""
import unittest
from types import SimpleNamespace
from test_api import STATIONS
from nl_radio_client_test.const import DOMAIN, custom_stations
from nl_radio_client_test.station_cleanup import removed_custom_registry_entries


class CustomRegistryCleanupTest(unittest.TestCase):
    def setUp(self):
        self.old, self.keep = custom_stations({"custom_stations":
            "Old | https://example.org/old.mp3\nKeep | https://example.org/keep.mp3"})
        self.entry_id = "entry"

    def entity(self, station_id, suffix="stream_url", *, device="old", entry="entry",
               platform=DOMAIN, domain=None, name=None):
        domain = domain or ("image" if suffix == "station_logo" else "sensor")
        return SimpleNamespace(entity_id=name or f"{domain}.{station_id}_{suffix}",
            unique_id=f"{station_id}_{suffix}", config_entry_id=entry,
            platform=platform, domain=domain, device_id=device)

    def device(self, station_id, *, name="old", entries=None, domain=DOMAIN,
               extra=(), connections=()):
        return SimpleNamespace(id=name, config_entries=set(entries or ["entry"]),
            identifiers={(domain, station_id), *extra}, connections=set(connections))

    def plan(self, entities, devices):
        return removed_custom_registry_entries(self.entry_id, [self.keep.id],
            entities, devices, lambda id: [e for e in entities if e.device_id == id])

    def test_removed_station_both_entities_and_device(self):
        stream = self.entity(self.old.id, name="sensor.renamed_by_user")
        logo = self.entity(self.old.id, "station_logo")
        kept = self.entity(self.keep.id, device="keep")
        regular = self.entity(STATIONS[0].id, device="regular")
        self.assertEqual(self.plan([stream, logo, kept, regular],
            [self.device(self.old.id), self.device(self.keep.id, name="keep"),
             self.device(STATIONS[0].id, name="regular")]),
            ([stream.entity_id, logo.entity_id], ["old"]))

    def test_stale_empty_device_and_detached_entity(self):
        stale = self.entity(self.old.id, device=None)
        self.assertEqual(self.plan([stale], [self.device(self.old.id)]),
                         ([stale.entity_id], ["old"]))

    def test_shared_device_and_unrelated_entity_are_preserved(self):
        ours = self.entity(self.old.id)
        other = self.entity(self.old.id, "foreign", entry="different", platform="other")
        self.assertEqual(self.plan([ours, other], [self.device(self.old.id)]),
                         ([ours.entity_id], []))
        self.assertEqual(self.plan([ours], [self.device(self.old.id, entries=["entry", "another"])]),
                         ([ours.entity_id], []))

    def test_exact_identity_and_ownership_required(self):
        entities = [self.entity("custom_bad"), self.entity(self.old.id, "other"),
                    self.entity(self.old.id, entry="another"),
                    self.entity(self.old.id, platform="other"),
                    self.entity(self.old.id, domain="binary_sensor")]
        devices = [self.device("custom_bad"),
                   self.device(self.old.id, name="other", domain="other"),
                   self.device(self.old.id, name="shared", extra=(("other", "x"),)),
                   self.device(self.old.id, name="connected", connections=(("mac", "fixture"),))]
        self.assertEqual(self.plan(entities, devices), ([], []))

    def test_noop_when_station_renamed_but_identity_retained(self):
        stream = self.entity(self.keep.id, device="keep")
        self.assertEqual(self.plan([stream], [self.device(self.keep.id, name="keep")]), ([], []))
