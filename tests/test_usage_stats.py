import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("usage_stats", Path(__file__).resolve().parents[1] / "scripts" / "usage_stats.py")
usage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(usage)


class UsageStatsTests(unittest.TestCase):
    def test_only_own_domain_and_missing(self):
        self.assertEqual(usage.analytics({"other": {"total": 999}}), (None, {}))
        self.assertEqual(usage.analytics({"nl_radio": {"total": 5, "versions": {"1.0.0": 3, "1.1.0-beta.2": 2}}}), (5, {"1.0.0": 3, "1.1.0-beta.2": 2}))
        self.assertEqual(usage.analytics({"nl_radio": {"total": 0}}), (0, {}))
        self.assertEqual(usage.count(True), None)
        self.assertEqual(usage.count(-1), None)

    def test_asset_counts_and_missing_archives(self):
        releases = [
            {"id": 1, "tag_name": "v1.0.0", "assets": []},
            {"id": 2, "tag_name": "v1.1.0-beta.2", "assets": [{"name": "a.zip", "download_count": 8}, {"name": "b.zip", "download_count": 2}]},
            {"id": 3, "tag_name": "v2", "draft": True, "assets": [{"name": "a.zip", "download_count": 50}]},
        ]
        rows = usage.release_counts(releases + [releases[1]])
        self.assertIsNone(rows["v1.0.0"]["downloads"])
        self.assertEqual(rows["v1.1.0-beta.2"]["downloads"], 10)
        self.assertNotIn("v2", rows)
        report = usage.report(5, {"1.0.0": 5}, rows)
        self.assertIn("| 1.0.0 | 5 | — |", report)
        self.assertIn("| 1.1.0-beta.2 | — | 10 |", report)

    def test_pagination(self):
        page_one = [{"id": i, "tag_name": f"v{i}", "assets": []} for i in range(100)]
        page_two = [{"id": 100, "tag_name": "v100", "assets": []}]
        with patch.object(usage, "get_json", side_effect=[page_one, page_two]) as fetch:
            self.assertEqual(len(usage.fetch_releases()), 101)
            self.assertIn("page=2", fetch.call_args.args[0])

    def test_unknown_not_zero(self):
        report = usage.report(None, {}, {}, errors=["no data"])
        self.assertIn("installations (opt-in): **—**", report)
        self.assertIn("downloads: **—**", report)
        self.assertIn("no data", report)

    def test_version_normalization(self):
        report = usage.report(2, {"v1.0.0": 2}, {"v1.0.0": {"downloads": 0}})
        self.assertIn("| 1.0.0 | 2 | 0 |", report)


if __name__ == "__main__":
    unittest.main()
