# Build my local weather site

Copy the block below into your coding assistant. The [quickstart](README.md#first-run) runs a local demonstration. The icons, custom art, social files, production hosting and any publishing pipeline are projects for your assistant to build. They are not included services.

```text
Build my local weather site with https://github.com/SmithFamAI/weather-scene-kit.

First ask me for these decisions in one short message if I haven't supplied them.
1. Broad town or region and IANA timezone. Never ask for my home address, GPS pin, credentials, tokens or private station identifier.
2. Recognizable skyline, terrain, water, trees, native wildlife and their habitats. Which seasons, local weather events and visual style should define the place?
3. Language, site title and any explicit unit override. Should the page stay private?
4. Data choice. Fictional only, a Tempest local relay, another station via a trusted feed, regional forecast, or a combination? Which ordinary readings, if any, may be public? Who owns the data and artwork?

Use my explicit preference first. Otherwise infer defaults from the site's broad location and its local weather reporting convention, independent of the build agent, visitor IP, device location and browser language. Ask about units only for genuine ambiguity. US sites generally use °F, mph and inches. Most other locations use °C with locally conventional wind and precipitation units. Support mixed conventions such as UK °C, mph and mm. The starter has two presets. Extend its formatters and preference control as needed for a mixed locale. Persist visitor overrides across reloads, keep canonical numbers unchanged and apply conversions once across current readings, all cards, charts, accessible labels and share text. Keep a shared public poster consistent with the site's default units.

Use the town or postal area by default. If I volunteer an address, obtain explicit consent before using it privately and identify any geocoder or weather provider receiving a request and what it receives. Never publish or commit a precise address or exact coordinates. Display only the broad locality.

If I have no personal station, verify the national meteorological service's coverage and access terms first (for example NWS in the US). Seek nearby, recent observations separately from a location-matched forecast and official alerts. Compare a maintained fallback such as Open-Meteo. Weigh freshness, local coverage, elevation and geography, reliability, data quality, licensing, attribution and lawful access. Document your choices, refresh intervals, stale cutoffs and failure handling. Distinguish nearby observations, forecasts and estimates visibly. Missing alerts mean unknown coverage. Never claim an all-clear on provider failure. Extend the kit with authorized adapters where necessary.

Start locally on a clean checkout. Read README.md, LICENSE, ARTWORK.md and NOTICES.md. Run python3 -B build.py, python3 -B test.py and, with Node 20+, node unit.cjs. Run python3 -B demo.py --port 0 and open the printed loopback URL. Work with fictional fixtures first. Do not expose the development server.

Choose seasonCalendar in manifest.json with the site’s IANA zone. The default northern calendar also applies when omitted. Use southern for reversed temperate seasons, or a January-to-December array of exactly twelve winter, spring, summer or fall palette names for local wet/dry cycles. Match grass and wildlife to the place. Keep precipitation, snow cover, temperatures and unit settings independent of the palette. Test January, July and a local month boundary in a browser set to another timezone.

Adapt the sample skyline and scene in index.html, manifest.json and kit.js. Set the timezone and a broad regional centroid only. Rebuild scene.js after edits. Use one horizon, palette and light direction across the illustration, forecast symbols and share art. Ground local species on appropriate paths with scale, shadows and occlusion. Respect habitat, seasons, daylight and storms. Light the scene using local sun and moon, vary wind, water, rain, cloud and snow from valid inputs, and distinguish accumulated surface snow from falling snow. Do not invent live wildlife detections or infer snowfall from temperature alone. Keep optional effects independent and off by default.

Retain readable current conditions, a local briefing, the next 24 actual hours and seven local days, an optional expert stream and the four section links. Keep the mobile collapse, wide sticky bar, persisted units, keyboard focus, visible anchor targets, text equivalents, contrast, reduced motion and a static fallback. Separate observations from estimates. Show source, local time, uncertainty and unavailable or stale states. Label sample temperatures and fictional summaries everywhere. Never claim a demo value is current.

Explain how to connect an approved input after the offline tests. Use the README relay and forecast options with explicit consent. Keep raw input outside the repository. Project only approved scalars on a trusted server. Never put a secret, raw payload, exact location, station details or private endpoint in browser code, logs or a commit. Keep X access and paid services off. Verify usage rights and rates. Do not publish telemetry without specific permission.

As a separate extension, build an original 1200×630 still and a short silent H.264 fast-start MP4. Use the same scene and a labeled synthetic sunrise-to-sunrise sequence with daylight warming, overnight cooling, native wildlife and a characteristic weather moment. Use day.json and Play day as a starting point. Render frames and encode them separately. Use the still as fallback because inline playback depends on the platform. Supply a legible favicon, 180×180 Apple touch icon and linked web manifest with 192×192 and 512×512 icons. Include maskable variants whose essential shapes fit inside the central safe circle of diameter 80%. Check the icon at 16px.

Once a public host is approved, use absolute HTTPS deploy URLs in initial HTML for canonical, og:url, og:image and direct og:video. Include og:title, og:description, og:image:alt, correct dimensions and video MIME, plus a large-image social fallback. Never expose private resources to preview crawlers. Use original or compatible licensed art. Keep credits, attribution, license links and permissions, label adaptations and preserve upstream notices.

Test small phones, desktop, touch, keyboard, deep links, DST, stale and missing data, unit conversions, reduced motion, no-script fallback, and social metadata and poster in a local test. Give me the commands, checks and limitations. Obtain my approval of the host, access, new location and exact data disclosures before deployment. Only after approval, verify the deployed mobile and desktop site, share preview, media MIME and byte ranges, and distinguish simulated checks from real device results. Do not send a message or post on my behalf.
```

## Filled example

Append this block to the prompt above for a fully fictional first project.

```text
Build Silver Reed Weather for fictional Silver Reed Sound, a northern Pacific inlet, in America/Vancouver. Use a broad coastal reference for solar light only. Draw overlapping blue ridges, a cedar forest, kelp beds and an amber ferry shelter in a quiet cut-paper style. Place herons in the shallows at dawn, seals in the channel and owls in the trees after dusk. Use rainy autumns, snowy high ridges in winter and bright summer evenings. For the film, let a morning fog bank lift, warm from 8°C to 17°C and cool back to 8°C through a passing shower. Label it Sample. Use English and metric units. Fictional fixtures only. No live station, remote requests, external accounts or publication. Keep all assets local and show me where approved URLs would go later.
```

## Station-free example

Append this alternative to the main prompt.

> Use fictional Gannet Bay on the English coast, Europe/London, English, with chalk cliffs, gulls and winter squalls. No personal station and no unit override. Start offline. Compare the UK Met Office with an appropriate maintained fallback for a nearby public coastal town. Check whether a current observation site matches the shore's elevation and exposure. Identify official warnings separately. Explain rights, cadence and privacy before enabling any source. Keep all tests synthetic and local until approved.

## Acceptance checks for your customized site

These checks apply after extending the starter. Its shipped presets are Imperial and Metric.

- [ ] A US town defaults to 32°F, 10 mph and 1 in for the reference fixture even in a UK browser.
- [ ] A metric town using km/h shows 0°C, about 16 km/h and 25.4 mm for the same fixture.
- [ ] A UK town shows 0°C, 10 mph and 25.4 mm even in a US browser.
- [ ] Owner preference wins, a visitor override survives reload and blocked storage leaves a usable page. Check all text, cards, charts, accessible labels and share copy, including negative temperatures, zero, missing data and unchanged probabilities.
- [ ] With the station removed, a nearby observation has a named source and time. Simulate a stale reading and a forecast outage. Verify honest fallback labels, separate alerts and no private location in published files or browser requests.
