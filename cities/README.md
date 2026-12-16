## Optional city scenes

Open [Twelve skies](index.html) directly from a local checkout in a browser. The example uses local files and fictional names, with synthetic weather and coarse illustrative solar coordinates. It requires no account, server or API. Pick a city, then switch between clear, rainy, snowy and foggy examples. The URL fragment selects the scene. The default lake app and its adapters are separate and unchanged.

Reuse `cityScene(container, key)` once per page, after setting the palette custom properties and solar altitude shown in the example. Call the returned painter with `{at, code, cloud, conditions: {wind_speed_10m}}` or null on failure. Use epoch seconds, WMO codes, percent cloud and mph. Reject unrelated cities before rendering. The example demonstrates location-based default units and local clocks. For live use, map each allowed city to its own approved provider, time zone, source attribution and cache. Keep station readings and local editorial content scoped to the correct site. Handle unit overrides and invalid responses in the calling dashboard.

Original city scene artwork © 2026 SmithFamAI under [CC BY 4.0](../ARTWORK.md). Original implementation and demo under [MIT](../LICENSE). The demo uses the existing [SunCalc subset](../SUN-CALC-LICENSE.txt) without modification. No third-party art.
