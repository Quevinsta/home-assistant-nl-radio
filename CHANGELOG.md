# Changelog

## 1.3.4-beta.3

- Simplify Multiroom with compact grouped speaker rows, shared playback controls and direct, named join buttons instead of a transient dropdown selection. Support grouping idle players, retain individual volume and unjoin controls, and keep advanced routing collapsed. Reject unavailable speakers and preserve verified group topology. Added regression coverage for joining an existing group after a metadata update.

## 1.3.4-beta.2

- Recognize Music Assistant artwork via Home Assistant's local media image proxy even when the main image attribute is a remote URL. Keep artwork identity stable across token rotation and broadcaster timing updates to avoid repeated downloads and display flicker. Verified in catalogue-wide regression tests; actual display hardware still needs validation.

## 1.3.4-beta.1

- Bridge recently observed Music Assistant radio metadata immediately, preserving explicit broadcast breaks and verified source timing. Prefer matching local media images with safe catalogue fallback and publish completed artwork lookups without waiting for the next poll.
- Simplify Multiroom around actual playback groups, group/individual volume and safe add/remove speaker controls. Keep advanced playback destination and batch controls in disclosures.
- Add live metadata entities for stream-only stations, with no fabricated tracks when metadata is unavailable. Real hardware and live stream timing still require validation.

## 1.3.3

- Recognize Music Assistant built-in radio URIs containing exact configured stream URLs, even when the station label differs or is stale. Verified against all 100 catalogue stations and the reported Radio Veronica → 100% NL transition used by the Control Center, AWTRIX and Apollo M1.
- Prioritize album artwork for actively playing radio stations; search Deezer before MusicBrainz for tracks without an ISRC (including NPO Blend), match typographic apostrophes and dashes without accepting different recordings, and retry temporary failures on the next poll. Keep strict independent cover verification for Mediahuis stations such as Radio Veronica and 100% NL.

## 1.3.2

- Minor UI improvements and bug fixes.

## 1.3.1

- Normalize fully uppercase artist names on all JOE and Qmusic stations, including stored history and radio-player metadata fallback. Preserve supplied song titles, mixed-case artists and recognizable artist stylizations.

- Add station-logo artwork URLs for Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL and NPO Sterren NL.
- Enable NPO Sterren NL through its verified NPO track feed. Add bounded public now-playing page adapters for Tukker FM and RADIONL with native cover artwork when supplied, observed timestamps and normal cover fallback.
- Add programme-source adapters for Drechtstad FM, 1Achterhoek, RADIONL and NPO Sterren NL. RADIONL's current-day page lists only a subset of its schedule; do not invent missing slots. Drechtstad FM and 1Achterhoek still lack a confirmed direct track metadata feed; audio playback on real devices remains untested.

## 1.3.0

- Add Drechtstad FM, 1Achterhoek, Tukker FM, RADIONL and NPO Sterren NL as stream-only stations, pending dedicated metadata-source validation.

- Normalize fully uppercase artist names from all Radio 538 channels and Joy Radio, including stored history and radio-player metadata fallback. Preserve mixed-case names and common artist stylizations.

## 1.2.3

- Show “Radioprogramma” (Radio programme) when a radio metadata source is available but has no current track. Distinguish source outages and leave Spotify track information unchanged.
- Recognize explicit, current news, advertising and jingle markers in supported metadata feeds. Keep them out of music history, favorites and cover lookups. Do not infer break types from missing music.
- Show those same statuses in the AWTRIX Now Playing blueprint for automatic and fixed stations; explicit events override Music Assistant track fallback. Re-import the blueprint after updating.

## 1.2.2

- Fix Control Center flicker when pressing the plus/minus volume buttons. Volume-only service calls and state updates refresh volume controls without toggling global playback busy state or rebuilding unrelated cards. Retain the slider and per-user preference.

## 1.2.1

- Add optional large plus/minus volume buttons in Radio, Spotify, Multiroom, Sonos and embedded playback widgets, with one percentage point per press and bounds at 0–100%. The slider remains the default; the preference is saved locally per user and browser.

## 1.2.0

- Stable release introducing Spotify via Music Assistant, a dedicated Multiroom page, centralized playback destinations, playlist and queue controls, and customizable navigation, appearance and playback bar.
- Includes mobile station selection and scrolling improvements, opt-in mouse-wheel volume, playback overview entities, group actions and Multiroom alarm blueprint.
- Document Music Assistant as required for full functionality and Spotify; preserve existing radio-only functionality and settings.

## 1.2.0-beta.20

- Personalize main navigation, initial page, optional playback bar, keyboard shortcuts and compact Multiroom cards. Keep mouse-wheel volume opt-in.
- Extend Spotify with playlist filtering, pinning, creating playlists where supported, observed recent tracks, queue browsing/editing, enqueue and repeat controls, optional album-art accents and compact player. Queue writes require appropriate Music Assistant support and administrator access.
- Save speaker selections, stop visible speakers, display current source/artwork and transfer Music Assistant queues where supported.
- Add conservative playback overview sensors, group playback/stop actions, an alarm blueprint and diagnostics capabilities.
- Playlist deletion/reordering on the Spotify account and real added-at dates are not assumed when the provider does not expose them.

## 1.2.0-beta.19

- Make mouse-wheel volume adjustment optional and off by default. Keep the preference locally per browser and Home Assistant user; apply it to Radio, Spotify, Multiroom, Sonos and embedded playback controls. Normal page scrolling remains available when disabled.

## 1.2.0-beta.18

- Simplify Multiroom with a single source selector, compact playback destination choices, a speaker overview with individual volume and contextual transport controls. Move independent station choice, shared playback and grouping, and visibility/order to expandable controls. Preserve separate Radio and Spotify destinations and safe grouping.

## 1.2.0-beta.17

- Add confirmed Spotify search tracks to editable Spotify library playlists via Music Assistant. Require an explicit destination and administrator permissions; report submission rather than assuming asynchronous provider writes have completed.

- Place Multiroom between Radio and Spotify in the Control Center navigation, including on mobile.
- Centralize Radio and Spotify playback destinations in Multiroom, retaining independent selections, radio auto-grouping and direct per-speaker controls. Replace inline additional-player and volume menus with compact links; preserve opt-in multi-player dashboard cards.

## 1.2.0-beta.16

- Add a dedicated Multiroom page (issue #11) with independent station selection, playback status, transport and volume per player, and shared playback and volume for selected players. Respect the configured player visibility, with additional per-user card visibility and order. Explicit grouping uses validated Sonos/Music Assistant topology; grouped members retain independent volume.
- Include the stable v1.1.6 mobile station finder improvements and retain the v1.1.5 dashboard-card options.

## 1.2.0-beta.15

- Preserve Spotify scroll positions in mobile HA containers, including shadow-root ancestors and document scrolling. Keep the temporary height through the completed render, allowing short results to clamp naturally without leaving empty space. Retain the current position if the user scrolls during loading.
- Use the actual scroll container when opening or returning from a collection and switching views; add touch/mobile regressions.

## 1.2.0-beta.14

- Separate Spotify playback/queue state from browsing and search. Library tabs, collection opening, sorting and search remain available during queue loading and cancellation; navigation does not cancel or alter the captured playlist order.
- Show playback progress in the player independently of library results; prevent conflicting new playback and speaker changes until the previous queue operation finishes.
- Limit ordered playback batches to 25 tracks per target (previously 100) to reduce pending work on cancellation. Distinguish an acknowledged stop from the final outstanding request.

## 1.2.0-beta.13

- Keep Spotify transport independent of pending playlist and library requests. Stop immediately, cancel future batches and stop again after an already in-flight write returns. Available speakers remain controllable if another selected speaker is unavailable.
- Scope temporary scroll height to active library transitions and release it before playback or on navigation.

## 1.2.0-beta.12

- Keep Spotify transport, volume and seek controls available while a sorted playlist is appended to the queue after the initial playback request. Show queue progress separately; stopping cancels remaining batches before stopping the selected players.
- Release temporary Spotify scroll height once navigation finishes, preserving the scroll position where possible without leaving blank space below short result lists.

## 1.2.0-beta.11

- Queue sorted playlist tracks in bounded ordered batches, using the supported shuffle control instead of an unsupported play_media option on older installations. Report partial queue failures.
- Store the selected sort per playlist and player locally, separately from navigation state; reopening or returning to a playlist keeps its previous selection without editing the original playlist.

## 1.2.0-beta.10

- Preserve the Spotify scroll position when switching library categories and playlist sources, including when a shorter or empty category is returned.
- Remember the open collection and playlist sorting locally per browser and Home Assistant user; re-resolve the collection from Music Assistant on return without starting playback.

## 1.2.0-beta.9

- Fix empty Spotify-only playlists by checking the unfiltered Music Assistant library and canonical provider mappings, and retrying through the library when the provider folder is empty. Preserve confirmed Spotify entries if attribution fails; clarify the empty state without silently enabling all playlists.
- Retrieve playlist track metadata page by page (up to 10,000 positions), preserving duplicates and original order. Reverse and alphabetical sorting apply to the complete retrieved playlist; disable sorting when incomplete. Playing a sorted playlist or a track from it queues the playable tracks in that order (shuffle off) without editing the playlist; explicit shuffle playback still overrides sorting. Date-added sorting remains unavailable.
- Share the Radio holiday calendar, manual preview and animation preferences with Spotify, including fullscreen. Retain independent Spotify colors and day/night/system mode. Align the four settings tabs in one row on wide screens (two by two on mobile); clarify base colors versus temporary theme overrides.

## 1.2.0-beta.8

- Fix Spotify-only library browsing on older Home Assistant versions using the existing Music Assistant client to match provider-confirmed playlist IDs. No additional login or dependency; the All playlists option remains available.
- Add a dedicated Spotify fullscreen now-playing view with large artwork, title and artist; return to the same Spotify view and scroll position on exit.
- Independent Spotify appearance preferences with day/night/system mode, custom background and accent colors, optional holiday themes and reset. Settings affect only the active page and are stored per browser and user.

## 1.2.0-beta.7

- Sort playlist tracks by original or reverse order, title or artist (A–Z / Z–A). This changes the displayed order only, preserving the original remote playlist and playback order. The date added is unavailable from the Music Assistant media browser.

- Default to Spotify-only playlists, with an optional, remembered All playlists view. Browse the linked Spotify provider directly for its playlists, including imported library IDs; show a clear message if Music Assistant does not expose its Spotify playlist folder. Other library categories are unchanged.

- Show My library first and load the selected library category when Spotify opens. Remember the last library/search tab and category per browser/user, including after reload. No automatic playback or search.

## 1.2.0-beta.6

- Personalize the playlist library order with move-to-top, up/down and reset controls. Remember stable playlist IDs per browser/user, keep new playlists at the end and leave the Music Assistant library and playlist contents unchanged.

- Open playlists, albums and artists by clicking/tapping the cover or title; retains the folder button, keyboard access and explicit playback controls.

## 1.2.0-beta.5

- Redesign playlists, albums and artists as responsive cover grids, and tracks as compact rows with accessible icon actions. Group mixed search results by media type.
- Preserve the music page scroll position during playback, shuffle, refresh and other rerenders; restore the previous collection position and loaded page size when navigating back.

## 1.2.0-beta.4

- Add shuffle controls to the music player and playlist cards/details using the Music Assistant player queue.
- Select additional visible Music Assistant players in the music player, remember them independently of radio, and avoid duplicate transport calls to existing groups. Independent players are not automatically synchronized.

## 1.2.0-beta.3

- Separate layout and tab settings: main card visibility, order and width are managed only in Layout, while detail tabs are managed only in Tabs, with independent resets.

- Dedicated Spotify music player with live metadata, cover, transport, seek and volume controls where supported. Restore the last Radio/Spotify page and Spotify speaker per browser/user. Keep station colors confined to the radio view, with independent green music accents and stable global navigation/settings.

- Browse Spotify playlists and albums, drill into artist albums, and open the Music Assistant library by playlists, albums, artists or tracks. Preserve playlist order and show unavailable items without silently substituting tracks.
- Preserve the exact Music Assistant library URI when a Spotify provider mapping is present; offer an explicit same-item Spotify-link retry on playback errors. No automatic retry or fuzzy playback.

## 1.2.0-beta.2

- Add a dedicated tab customization page and shortcut on the tab bar for visibility, order and resetting tab order independently of other layout settings.

- Replace the Spotify detail tab with a standalone Radio / Spotify page; preserve station selection and provide multi-category search, artwork, and player controls.
- Accept Spotify instance-specific URIs and clearly labeled Music Assistant library items, since Home Assistant can omit provider mappings in its search response. The radio track shortcut searches immediately, never plays automatically.

## 1.2.0-beta.1

- Add an optional Spotify tab using the existing Music Assistant search and playback actions. Search tracks, artists, albums and playlists; show only explicitly identified Spotify catalog results and play exact URIs on a chosen visible Music Assistant speaker. No Spotify credentials or new dependency.
- Find radio tracks from the now-playing, history and favorite-track views. Spotify playback is explicit and does not change station selection or count as radio listening. The tab is hidden without compatible Music Assistant services and players. Playlist editing and separate music statistics are deferred.

## 1.1.5

- Add optional compact playback dashboard controls: hide the sleep timer, station search and player status, automatically select and hide a single available player, and show transport buttons based on playback state.
- Add opt-in immediate station playback and single-player selection/hiding to the general radio dashboard card; its existing show-controls option can hide buttons while retaining immediate playback.
- Keep existing card behavior by default. Thanks to Rob Geerts for the feedback.

## 1.1.4

- Add mouse-wheel volume adjustment (one percentage point per event) on active shared, individual and Sonos volume sliders, including the standalone playback widget (#8). Keep normal page scrolling, keyboard/drag behavior and existing playback guards.

- Add a searchable station selector and shared favorite shortcuts to the standalone playback card, with opt-in immediate playback, active station following and multiple speakers. Keep fixed-station and fixed-player configurations compatible.

## 1.1.3

- Fix native Sonos playback of known extensionless MP3 radio streams (including SLAM!, Sublime Jazz and 100% NL) through `nl_radio.play_station` (#6). Use the Sonos radio URI prefix only for the native Sonos platform; preserve other players, custom/unknown-format streams and working .mp3 URLs.
- Recognize both Sonos radio URI forms in local listening statistics and active radio detection.

## 1.1.2

- Remember the Favorites / All stations filter locally per Home Assistant user when reopening the Control Center (#3).
- Add Joy Radio to the regional catalogue (95 stations) with its official HTTPS MP3 stream, verified ICY artist/title metadata and a 1080px official logo (#4). Existing users can select it under integration options.

## 1.1.1

- Fix holiday header decorations: Christmas hat anchored to the logo; separate, clipped snowflakes, sparkling stars and confetti instead of the animated tricolor bar. Preserve the sticky header, mobile layout and motion preferences.

- Publish all future releases with a verified `nl_radio.zip` HACS asset and automatic per-version download counts, stable/prerelease totals and 1/7/30-day changes when snapshots exist. Retain the separate Home Assistant Analytics report; no integration telemetry. Older source-only releases remain unmeasured.

## 1.1.0

- Stable release combining the published beta 1 and prepared beta 2. No separate beta 2 release.

- Public opt-in Home Assistant Analytics installation badge and daily read-only GitHub usage report with per-version installation and release-asset download counts. No integration telemetry or changes to HACS installation packaging.

- Preview Christmas, New Year's Eve or New Year on any date via the new Appearance theme selector. Automatic and Normal appearance are also available. The choice persists and works in all Control Center layouts. Legacy holiday on/off preferences migrate automatically; animation, own colors, day/night mode, sync and backups remain supported.


- Includes multi-speaker playback, shared and individual volume, presets and optional safe grouping from beta 1.

## 1.1.0-beta.1

- Control Center: select a primary media player and up to 20 additional visible media players for shared transport and volume commands; independent volume per selected speaker and persistent multi-player presets. Existing single-speaker presets migrate without changes.
- Optional automatic grouping for same-platform Sonos or Music Assistant players with reliable group membership and grouping support; incompatible or unsafe topology blocks playback in automatic-group mode. No automatic unjoin. Independent streams are not guaranteed to be synchronized. Sleep timer and automatic station following remain tied to the primary player.
- Optional automatic Christmas (24–26 December), New Year's Eve (31 December) and New Year (1 January) themes in Amsterdam time, with reduced-motion support and separate animation toggle. Original colors, day/night/system mode and station-color preference are preserved. Dashboard cards remain HA-themed.

## 1.0.0

- First stable release: promote v1.0.0-rc.1 after the maintainer confirmed it works in their installation. No functional changes from RC 1; version metadata, documentation and tests updated for the stable release.
- Includes all previously released radio, Control Center, playback, automation, artwork, programme, statistics and personalization features and the custom-station cleanup. Wrapped remains deferred.

## 1.0.0-rc.1

- First release candidate for v1.0.0, incorporating the features and fixes through beta 28 and the prepared custom-station cleanup. No separate beta 29 release. Wrapped remains deferred. Automated checks passed; real HA, browser and hardware verification remains pending before stable v1.0.0.

- Automatically remove obsolete custom-station stream and logo entity registrations and unshared station devices after a successful integration setup or reload, including records left by previous versions. Selected custom stations, built-in stations, shared devices and unrelated entities are preserved. Listening history and recorder history are not explicitly deleted.

## 0.1.0-beta.28

- Show the installed integration version beside the Control Center title, using the Home Assistant integration manifest. On compact screens the label sits on a second line; it follows the chosen theme.
- Add a collapsible Quick selection containing up to 30 station/player presets, recent recognized radio stations and listening-based suggestions from radio families. Presets initiate playback only when explicitly clicked; unavailable or excluded targets are blocked.
- Show a live indicator for the selected player's recognized station. Optionally follow radio playback from Music Assistant or direct streams without sending audio commands; manual browsing stays put until playback changes.
- Add custom favorite ordering and optional station-inspired accent colors, preserving the existing custom palette. Both preferences can be account-synchronized; presets and automatic following remain browser-local.
- Export/import personal preferences as versioned JSON, with validation and explicit apply step. No stream URLs, credentials or history; preset media-player IDs are included. Keep the current station/player selection, listening statistics and integration configuration intact.
- Add independent Sonos volume sliders for supported visible speakers; update slider values without recreating the grouping interface on volume-only refreshes.
- Improve the radio alarm blueprint with optional gradual volume from configurable start to end level. Existing automations keep ordinary playback by default. The ramp requires a single explicit entity and confirmation of the original stream; it stops on playback or significant volume changes.
- Wrapped is deferred; existing statistics remain unchanged.

## 0.1.0-beta.27

- Fix the options form rejecting submissions without custom stations. Custom stations and visible media players are both optional, with saved values suggested rather than enforced as defaults; clearing either field now works even if the frontend omits it from the submitted form.
- Clarify in Dutch and English that custom stations can be left empty.

## 0.1.0-beta.26

- Optional installation-wide visible media player selection via NL Radio integration options. Empty selection shows all players, preserving existing behavior.
- The Control Center, mini player, Sonos/MA grouping and dashboard card selectors respect the selection; a previously saved but excluded player is not silently replaced or controlled. Sonos topology still accounts for hidden speakers. Playback services, automations, timers and listening statistics are unchanged.

## 0.1.0-beta.25

- Keep the selected station visible above the station list, with a larger station name in the now-playing and fullscreen view. Highlight the selected row with a check mark and scroll it into view on return or station change. Locate the selection on demand even when excluded by filters, without changing playback or fighting manual scrolling during metadata updates.

- Add up to 30 custom direct HTTP(S) radio streams via integration options. Stable URL-derived station IDs, validation, Media Browser, playback, listening recognition and the automatic AWTRIX blueprint work without fetching unknown metadata endpoints. Custom stations are audio-only except for recognized Music Assistant player track text.
- Add a compact mini-player with station/title, cover and playback controls, independent of the existing layout and fullscreen view.
- Add optional account-scoped preference synchronization via the HA frontend user store: favorites, saved tracks, colors and layout. The selected station and player remain browser-local; defaults are never uploaded automatically.
- Add listening periods (today, 7/30/365 days), ranked stations, 100 recent sessions, and CSV export of period totals or session history. Preserve lifetime totals; collect new calendar history from this beta onward, in Amsterdam time. Keep statistics local and exclude bulky attributes from Recorder.
- Remaining release-candidate work: real Home Assistant installation, upgrade/reconfigure, browser/mobile, Sonos/MA and AWTRIX hardware verification and regression fixes.

## 0.1.0-beta.24

- Add a Sonos tab to Control Center for live speaker grouping and ungrouping using Home Assistant media player actions. Show the tab only for recognized Sonos hardware, including Sonos devices exposed through Music Assistant. Keep the two grouping backends separate, follow the selected playback player by default, and guard against unavailable speakers, unsupported actions and moving an existing group leader. The selected radio station remains unchanged.

- Rename the station picker option to All stations (Alle stations). Restore the selected station when returning to the Control Center; preserve it through incomplete HA state updates and fall back to in-memory preferences when browser storage is blocked. Recognize selected NL Radio media-source IDs in addition to direct streams and validated Music Assistant radio URIs.
- Expose optional Music Assistant player track text separately from the broadcaster feed, refresh it with player state and suppress an unchanged track pair immediately after switching stations. AWTRIX can opt in to this fallback; feed metadata retains priority. All TC002 station headings can scroll when necessary.
- Add `nl_radio_playback_changed` events on recognized playback start, station change and stop/pause, not on track/volume updates. Guard sleep timers against changes to the radio label or active queue even if the media URI is unchanged.
- Add an optional AWTRIX Radio / Time blueprint to switch the existing app switches according to recognized playback, with an annual Top 2000 hold and idempotent switch actions.

## 0.1.0-beta.23

- Add a brand filter and results count to the station picker; combine with accent-insensitive search and favorites. A recognized playing station on the selected media player can be viewed without restarting playback.
- Adapt Control Center and cards to available container width, simplify mobile playback controls and keep the sleep timer collapsed with its active end time in the summary. History favorite actions sit beside tracks.
- Add standalone listening statistics and source status cards and visual configuration for applicable standalone cards. Pinned unavailable stations cannot silently play a different station.
- Add compact layout and optional artwork, programme and playback controls to the original dashboard card, grouped station editor, native station logo preference and Amsterdam display times. Keep all existing card types, settings and backend metadata behavior.

## 0.1.0-beta.22 — 2026-12-21

- Persist up to 1024 independently verified artwork URLs for up to 24 hours across Home Assistant restarts. Store hashed lookup identities and URLs only, never downloaded cover files. Rejected links and expired entries are not reused. Keep beta 21 Veronica matching intact.
- Add strict Deezer fallback for missing artwork on non-Mediahuis tracks without an ISRC when MusicBrainz cannot provide a reliable cover. Verify album artist on non-ISRC MusicBrainz matches; temporary catalog errors remain retryable.
- Share a 16 MiB image-byte LRU cache and bound parallel image downloads to four. Cap parallel music-metadata requests across providers at 12 and delay repeatedly failing brand groups with bounded automatic backoff. Add a 30/45/60-second metadata refresh option (30 seconds remains default).
- Show translated artwork source and status in Control Center and entity attributes; include cache size, queue length and provider cooldown in privacy-conscious diagnostics. New v22 panel module avoids stale frontend code. Add Jinja2 and state/DOM smoke tests to CI.

## 0.1.0-beta.21 — 2026-12-21

- Fix missing artwork on all five Radio Veronica channels by accepting limited broadcast title transcription differences while retaining exact artist and verified album credits. Recognize an omitted leading definite article, comma differences and typographic apostrophes; reject unrelated artists and version suffixes. Other providers retain their existing title matching policy.
- Keep current queued artwork requests ahead of new arrivals, and retry transient Veronica catalog errors after 30 seconds instead of caching them as missing artwork. Shared API rate limits remain in force.

## 0.1.0-beta.20 — 2026-12-21

- Fix repeated Mediahuis cover-version mixups by using an independent Deezer catalog match for all 25 channels. Require exact recording artist/title and independently check the album artist; reject John Legend covers for Stevie Wonder and other unrelated releases. MusicBrainz/Cover Art Archive fallback also verifies album artist. Keep native artwork for other providers.
- Remove older unverified Mediahuis artwork from saved playlists while preserving tracks. Prefer a station logo to an unverified cover during catalog failure. Prioritize main stations and keep bounded background caching.
- Personalize the Control Center with Day, Night or Follow system mode, three adjustable colors (background tint and two accents), live preview and default-color reset. Theme-aware palette with readable text, separate Appearance and Layout settings tabs, per-user/browser persistence, and consistent fullscreen/mobile colors. Standalone dashboard cards remain HA-theme-native.

## 0.1.0-beta.19 — 2026-12-21

- Replace the generic radio sidebar icon with the NL Radio monogram and broadcast waves using Home Assistant’s native, theme-aware custom icon API. Keep the full-colour logo in the Control Center and Marketplace.

## 0.1.0-beta.18 — 2026-12-21

- Restore native album artwork immediately for all 25 Mediahuis stations; independent lookup is only used for missing, inaccessible, known mismatched or suspicious reused artwork. A bounded cache detects the same Mediahuis cover across different artists, while allowing songs by the same artist to share artwork.
- Preserve beta 17 track-identity protection against stale images. Restore valid native cover links in playlist history while excluding confirmed incorrect combinations.

## 0.1.0-beta.17 — 2026-12-21

- Independently resolve artwork for all 25 Mediahuis stations by exact recording artist/title instead of trusting unrelated native images. Reject explicitly unrelated release artists and compilation release groups. Use station logos when no trustworthy cover is found. Preserve historical tracks while excluding old unverified Mediahuis artwork.
- Bind the native album image to the current track identity and invalidate cached downloads on recording changes; prevent stale artwork in the Control Center, fullscreen and Lovelace card. New versioned panel module.
- AWTRIX NG TC002 retains the full Radio Veronica name in the heading, static when it fits and scrolling only when needed. Both automatic and fixed modes respect the selected case.
- Fix automatic AWTRIX station recognition when Music Assistant labels Veronica 80s as Radio Veronica De Beste 80s or its previous name. Accept explicit MA radio URLs and exact channel labels without loosening ordinary track recognition.

## 0.1.0-beta.16 — 2026-12-21

- Consistent main-station-first sorting within station families, explicit NPO channel order, and alphabetic theme/region ordering in the Control Center, cards, configuration and media browser.

- Fix all six dated NPO programme guides after Dutch midnight; retain previous-day overnight slots when appropriate. Add NPO Blend weekday guide and BNR Nieuwsradio published schedule via Oorboekje. Hide the Control Center programme tab for stations without a supported guide; retain tab during source failures. Use a distinct v16 panel module to avoid stale frontend registration.

- Automatic station-inspired RGB heading colors for all radio stations on AWTRIX NG TC002. Independent track color defaults to white; optional manual heading color override.

- Add transient per-player active radio station and current track information to the shared listening-time sensor, reusing exact stream and Music Assistant recognition without changing statistics.
- New automatic AWTRIX mode follows one selected media player across all configured stations, clears on stop/pause/non-radio/unknown playback and uses LIVE RADIO when track metadata is missing. Preserve existing fixed-station automations and firmware layouts.

## 0.1.0-beta.15 — 2026-12-21

- Use a new panel module path and version-specific custom element to prevent stale frontend code from winning Home Assistant’s custom-element registration.
- Exit native fullscreen using the successful request state even when ownership is retargeted; support browser escape and CSS fallback. Remove misaligned artwork borders/backgrounds and keep a square centered artwork area.
- Add a TC002 two-line AWTRIX NG layout (6-pixel station heading and 10-pixel scrolling artist/title), independent text colors, custom station label and track font. Preserve one-line mode for legacy and smaller devices.
- Fix AWTRIX NG blueprint support with an explicit firmware selector, NG MQTT pushed-app topic and firmware-specific payload (milliseconds, text color and nested scroll). Keep existing AWTRIX 3 automations compatible by default.

## 0.1.0-beta.14 — 2026-12-21

- Serve the current NL monogram through a distinct high-resolution local path; normalize legacy brand URLs instead of rejecting version parameters and falling back to an old cached icon.
- Audit all 94 station logos; use individual official high-resolution channel artwork for all 25 Mediahuis channels, higher-resolution Qmusic/JOE app logos, and corrected regional logos. Scale station artwork down rather than up in Control Center, fullscreen and dashboard cards.
- Exit native fullscreen correctly when Home Assistant nests the panel in a shadow root; synchronize layout on browser-initiated exits and preserve the CSS fallback.
- Request the explicit Europe/Amsterdam calendar date from all four Mediahuis programme guides, avoiding yesterday’s schedule after midnight. Hide duplicated programme/presenter labels in the Control Center.

## 0.1.0-beta.13 — 2026-12-20

- Fix Control Center desktop cards alternating between compact and wide on Home Assistant state updates before fullscreen has been used. Keep explicit layout preferences and fullscreen behavior.
- Give the full Control Center a distinct NL Radio studio palette: blue gradient surfaces, Dutch tricolor header, larger artwork, higher contrast controls and highlighted active tabs that remain visible under pure-black HA themes. Standalone cards remain theme-native.
- Add repeated state-update regression assertions, browser geometry and theme-inheritance checks; bump frontend cache keys.

## 0.1.0-beta.12 — 2026-12-20

- New original Dutch NL monogram branding in all four HACS PNG sizes and the Control Center.
- Compact responsive Control Center with side-by-side primary cards, independently scrolling station finder and single active information tab; mobile station picker, fullscreen and eight standalone widgets retained.
- Listening-statistics summary and relative per-station bars; preserve existing listening data, favorites and selections. Migrate the former default width preferences to compact without resetting custom primary-card widths.
- Cache-busted frontend and header logo; updated NL/EN documentation and layout test coverage.

## 0.1.0-beta.11 — 2026-12-20

- Restore Mediahuis station logo images (Radio Veronica, 100% NL, SLAM! and Sublime) when official ICO endpoints omit Content-Type. Validate the bounded ICO directory and payload before serving with the correct image MIME type; album artwork restrictions remain unchanged.
- Regional radio: verified ICY artist/title from five broadcasters, observed-time local history and artwork fallback; 11 official daily radio guides with independent programme polling. No invented durations or presenters.

- Include Music Assistant radio playback in local listening statistics using radio queue URIs and unambiguous station names; deduplicate shared queues and identifiable mirrored players, preserve existing totals, and exclude paused and unrecognized playback.

## 0.1.0-beta.10 — 2026-12-19

- Normalize fully uppercase Radio 538 song titles across the 538 family, including existing stored playlist history. Preserve mixed-case titles, common abbreviations and artist names. Other radio families remain unchanged.
- Configurable Control Center with hide/reorder/compact/wide, fullscreen and locally saved favorite tracks.
- Eight standalone dashboard cards; shared browser selection and existing card compatibility.
- Native station logo image entities for all stations (generic fallback where needed).
- Multi-day programme guide (up to source availability), verified new Talpa presenter associations and failed artwork fallback.
- Local listening statistics for recognizable direct streams and guarded server-side sleep timer.
- Ten additional verified regional audio streams (94 total, 13 regional), across all Dutch provinces.
- DJ/programme, favorite track list and NFC blueprints; AWTRIX settings expanded.
- Control Center source status and Home Assistant diagnostics.

## 0.1.0-beta.9 — 2026-12-18

- New optional native NL Radio Control Center: station groups, search, favorites (browser-local), native album cover entities, daily schedules, history and existing media-player playback/volume controls.
- Add image entities for existing 81 music stations while keeping URL sensors; local image cache and bounded downloads.
- Add 3 verified regional stream-only stations: Omroep Brabant, Radio M Utrecht and Omroep Flevoland (84 total).
- Public broadcaster logos or website icons, with family logos for some theme stations.
- Fix missing Talpa DJ names: station-specific verified title/slug matches for Radio 538, Radio 10 (including Top 4000) and Radio Noordzee.
- Preserve unknown status for unidentified shows and non-stop broadcasts; scheduled presenters are not live-confirmed.

## 0.1.0-beta.8 — 2026-12-16

- Official Talpa artwork via verified recording IDs, with a MusicBrainz / Cover Art Archive fallback for missing artwork across providers.
- Background lookups, bounded local cache and conservative matching; no extra entities.
- Station image fallback on the dashboard card; fill artwork in previously recorded current-track history.

## 0.1.0-beta.7 — 2026-12-16

- Nieuwe automatisch geladen NL Radio-dashboardkaart met zenderkeuze per radiofamilie, huidige track en albumhoes, afspelen/stoppen op bestaande mediaspelers en recente playlist.
- Visuele kaarteditor met titel, standaardzender, standaardmediaspeler en instelbaar aantal recente nummers (0–25).
- Nederlandstalige en Engelstalige kaart, responsieve indeling, afspelen bij ontbrekende metadata; geen nieuwe entiteiten of bronverzoeken.
- Stabiele sensorattributen voor kaartdetectie, ook bij hernoemde entiteiten. Alle bestaande 81 zenders en 729 basisentiteiten blijven behouden.
- Programma's en DJ's/presentatoren voor 16 geverifieerde hoofdzenders; huidig/volgend programma, begin- en eindtijd en presentatoren indien beschikbaar. Twee extra sensoren per ondersteunde zender, maximaal 761 entiteiten.
- De dashboardkaart toont programma-informatie onafhankelijk van de huidige muziektrack. Programmabronnen elke vijf minuten vernieuwd, met afzonderlijke foutisolatie.

## 0.1.0-beta.6 — 2026-12-15

- Inklapbare secties gebruiken nu de echte zendernamen, ook bij ontbrekende vertalingen; geen technische `group_*`-labels meer.
- Lokale playlistgeschiedenis van maximaal 25 recent waargenomen nummers per zender, met behoud bij herstart en tijdelijke metadata-uitval.
- Nieuwe sensor Recent afgespeelde nummers met gestructureerd `tracks`-attribuut, zonder extra netwerkverzoeken.
- 81 zenders, maximaal 729 entiteiten; bestaande instellingen en entiteits-ID’s blijven behouden.

## 0.1.0-beta.5 — 2026-12-15

- 14 extra zenders: JOE (2), KINK (4), Sublime (5), Radio Noordzee (1), BNR (2). Totaal 81 zenders en maximaal 648 entiteiten.
- Native Media Browser per radiofamilie; uitsluitend geselecteerde stations.
- Actie `nl_radio.play_station` voor bestaande mediaspelers, zonder audioserver.

- Dertien standaard ingeklapte radiofamilies bij installatie en opnieuw configureren; per groep afzonderlijke selectievakjes.
- Schakelaar voor alle zenders blijft bovenaan. Bestaande stationselecties, configuratieformaat en entiteits-ID’s blijven behouden.
- Nederlandstalige en Engelstalige groepslabels en selectie-instructies.

## 0.1.0-beta.4 — 2026-12-15

- 40 zenders toegevoegd: Radio 538 (12), Radio 10 (8), Sky Radio (10) en Qmusic (10), inclusief themakanalen.
- Openbare Triton XML- en Qmusic JSON-adapters met begrensde gelijktijdigheid en foutisolatie per station.
- 67 stations, maximaal 536 entiteiten. Bestaande selectie en entiteits-ID's behouden.
- Talpa biedt via deze bron geen albumhoes; 538 Ochtendshow heeft bij de broncontrole geen nummerinformatie geleverd.

- Eigen HA NL Radio-logo en pictogram op de Nederlandse driekleur, inclusief hoge-resolutiebestanden voor Home Assistant 2026.3+.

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

