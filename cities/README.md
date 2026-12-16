## Optional city scenes

Open [Twelve skies](index.html) directly from a local checkout in a browser. The example uses local files and fictional names, with synthetic weather and coarse illustrative solar coordinates. It requires no account, server or API. Pick a city, then switch between clear, rainy, snowy and foggy examples. The URL fragment selects the scene. The default lake app and its adapters are separate and unchanged.

Reuse `cityScene(container, key)` once per page, after setting the palette custom properties and solar altitude shown in the example. Call the returned painter with `{at, code, cloud, conditions: {wind_speed_10m}}` or null on failure. Use epoch seconds, WMO codes, percent cloud and mph. Reject unrelated cities before rendering. The example demonstrates location-based default units and local clocks. For live use, map each allowed city to its own approved provider, time zone, source attribution and cache. Keep station readings and local editorial content scoped to the correct site. Handle unit overrides and invalid responses in the calling dashboard.

Original city scene artwork © 2026 SmithFamAI under [CC BY 4.0](../ARTWORK.md). Original implementation and demo under [MIT](../LICENSE). The demo uses the existing [SunCalc subset](../SUN-CALC-LICENSE.txt) without modification. No third-party art.

## Optional nearest-city selection

The offline example stays manual and never asks for location. [nearest.js](nearest.js) is a standalone distance helper. Run `node cities/nearest.test.cjs` from the repository root. No network, accounts or browser permissions are needed for these tests.

Load the helper as a local classic script and pass an allowlist of public town centers only. Keep venues in the manual selector. The result is a city key or `null` when no valid choice exists. Equal distances favor the first entry. There is no distance cutoff, so label the result “Nearest available city” even when a visitor is far away.

```js
const towns = [['west', 20, -1], ['east', 20, 1]];
const choice = nearestCity(20, 0.9, towns); // 'east' in this fictional example
```

For an HTTPS dashboard, add an accessible “Use my location” button to the picker and explain that Auto uses a device location to select a public city. Only request permission after a click. Use a single [getCurrentPosition](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition) call with low accuracy, bounded cache age and timeout. Also bound the permission wait and ignore late results. Never log, store or transmit visitor coordinates. Navigate using only the chosen public city key. Browser or OS location services may have their own privacy policies.

Remember only an Auto preference after success. On subsequent unqualified root loads, check [permission state](https://developer.mozilla.org/en-US/docs/Web/API/Permissions/query) and refresh once only if already granted. If the query fails, is unsupported, or reports prompt or denied, leave the default visible and offer a click to retry. Preserve explicit links, including an explicit default-city share link. Manual selection and Turn off Auto should cancel pending callbacks without changing OS permissions.

Before deployment use synthetic browser inputs to test first visit, denial, unsupported permissions, timeouts, missing storage, manual overrides during a pending request and explicit venue links. Check requests, URL, history and storage for coordinate leakage. Test narrow screens, keyboard navigation and standalone mode separately.
