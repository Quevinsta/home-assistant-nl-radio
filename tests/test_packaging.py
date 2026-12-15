from pathlib import Path
import json
import struct
import unittest
import yaml

ROOT = Path(__file__).resolve().parents[1]
COMP = ROOT / "custom_components/nl_radio"

class InputLoader(yaml.SafeLoader):
    pass

InputLoader.add_constructor("!input", lambda loader, node: ("input", loader.construct_scalar(node)))

class Packaging(unittest.TestCase):
    def test_manifest(self):
        m = json.loads((COMP/"manifest.json").read_text())
        self.assertEqual(m["domain"], COMP.name)
        self.assertEqual(m["version"], "0.1.0-beta.5")
        self.assertTrue(m["config_flow"])
        self.assertEqual(json.loads((ROOT/"hacs.json").read_text())["name"], m["name"])
    def test_brand_images(self):
        for name, dimensions in {
            "icon.png": (256, 256), "icon@2x.png": (512, 512),
            "logo.png": (384, 256), "logo@2x.png": (768, 512),
        }.items():
            data = (COMP / "brand" / name).read_bytes()
            self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n")
            self.assertEqual(data[12:16], b"IHDR")
            self.assertEqual(struct.unpack(">II", data[16:24]), dimensions)
            self.assertLess(len(data), 256 * 1024)

    def test_translations(self):
        strings = json.loads((COMP/"strings.json").read_text())
        for lang in ("nl","en"):
            tr = json.loads((COMP/"translations"/f"{lang}.json").read_text())
            self.assertEqual(tr["entity"]["sensor"].keys(), strings["entity"]["sensor"].keys())
            self.assertEqual(tr["entity"]["binary_sensor"].keys(), strings["entity"]["binary_sensor"].keys())
            self.assertEqual(tr["config"]["error"].keys(), strings["config"]["error"].keys())
            for step in ("user", "reconfigure"):
                self.assertEqual(set(tr["config"]["step"][step]["data"]), {"all_stations"})
                sections = tr["config"]["step"][step]["sections"]
                self.assertEqual(set(sections), {"group_100nl", "group_npo", "group_qmusic", "group_538",
                                                  "group_radio10", "group_veronica", "group_sky", "group_slam",
                                                  "group_joe", "group_kink", "group_sublime", "group_noordzee", "group_bnr"})
                for group in sections.values():
                    self.assertTrue(group["name"])
                    self.assertEqual(set(group["data"]), {"stations"})
    def test_service_catalogue(self):
        from test_api import STATIONS
        service = yaml.safe_load((COMP/"services.yaml").read_text())["play_station"]
        options = service["fields"]["station"]["selector"]["select"]["options"]
        self.assertEqual({o["value"] for o in options}, {s.id for s in STATIONS})
        self.assertEqual(len(options), len(STATIONS))
    def test_blueprint_references(self):
        def refs(obj):
            if isinstance(obj, tuple) and obj[0] == "input":
                yield obj[1]
            elif isinstance(obj, dict):
                for v in obj.values(): yield from refs(v)
            elif isinstance(obj, list):
                for v in obj: yield from refs(v)
        paths = list((ROOT/"blueprints").rglob("*.yaml"))
        self.assertEqual(len(paths), 3)
        for path in paths:
            doc = yaml.load(path.read_text(), Loader=InputLoader)
            self.assertEqual(doc["blueprint"]["domain"], "automation")
            self.assertTrue(set(refs(doc)) <= set(doc["blueprint"]["input"]))
            self.assertIn("triggers", doc)
            self.assertIn("actions", doc)
