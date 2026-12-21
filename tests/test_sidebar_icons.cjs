const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../custom_components/nl_radio/frontend/sidebar-icons.js"), "utf8");
(async () => {
  for (const window of [{}, {customIcons: {top2000: {getIcon: () => "existing"}}, customIconsets: {top2000: () => "existing"}}]) {
    const existing = window.customIcons?.top2000;
    const existingLegacy = window.customIconsets?.top2000;
    vm.runInNewContext(source, {window});
    const {getIcon, getIconList} = window.customIcons.nlradio;
    const icon = await getIcon("logo");
    assert.equal(icon.viewBox, "0 -1 26 26");
    assert.equal(icon.path.match(/M/g).length, 4); // N, L and two waves.
    assert.equal((await window.customIconsets.nlradio("logo")).path, icon.path);
    assert.equal((await getIcon("unknown")).path, "");
    assert.equal((await getIconList())[0].name, "logo");
    vm.runInNewContext(source, {window}); // reloading preserves other integrations
    assert.equal(window.customIcons.top2000, existing);
    assert.equal(window.customIconsets.top2000, existingLegacy);
  }
  console.log("Sidebar icons: modern/legacy registration and namespace isolation passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
