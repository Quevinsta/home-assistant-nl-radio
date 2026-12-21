/* Local NL Radio brand glyph, using the native HA monochrome icon API. */
(() => {
  // The NL monogram and two broadcast waves from the full-colour brand.
  // Enlarged to make the letters readable at the sidebar's 24px size.
  const path = [
    "M1 7H4.4L11 14V7H14.2V19H11L4.2 11.8V19H1Z",
    "M16 7H19.2V15.8H23V19H16Z",
    "M18 1.5A6.5 6.5 0 0 1 24.5 8H23.1A5.1 5.1 0 0 0 18 2.9Z",
    "M18 4A4 4 0 0 1 22 8H20.6A2.6 2.6 0 0 0 18 5.4Z",
  ].join(" ");
  const getIcon = async (name) => ({
    path: name === "logo" ? path : "",
    viewBox: "0 -1 26 26",
  });
  // Support both current and legacy HA APIs, without replacing other sets.
  window.customIcons = window.customIcons || {};
  window.customIcons.nlradio = {
    getIcon,
    getIconList: async () => [{name: "logo", keywords: ["nl radio", "radio", "control center"]}],
  };
  window.customIconsets = window.customIconsets || {};
  window.customIconsets.nlradio = getIcon;
})();
