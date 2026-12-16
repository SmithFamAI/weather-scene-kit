# Weather Scene Kit

Try [Twelve skies](cities/README.md), the optional offline city picker with eight city scenes and four equestrian landscapes.

**[Build my local weather site — copy the full prompt and fictional example](BUILD_YOUR_WEATHER_SITE.md)**

A small browser landscape driven by a weather source of your choice. Canvas 2D, an original faceted SVG skyline, and a pinned SunCalc subset. The demo uses a fictional lake and illustrative wildlife. No accounts, runtime CDN, tracking or package installation.

## First run
Use Python 3.10+ with a recent web browser. In this folder run

    python3 -B build.py
    python3 -B demo.py

If port 8765 is occupied use python3 -B demo.py --port 0 and open the printed address instead. Otherwise open http://127.0.0.1:8765/ and use Replay. Stop with Ctrl+C. No internet or sensor needed. The Play day control replays a synthetic 24-hour arc in 16 seconds. The slider selects any frame without autoplay. day.json contains [frame index, display time, °F, light phase, precipitation type, surface coverage] for 384 frames. Wind and cloud exposure use the deterministic settings in app.js. The region is a demonstration only.

Fixture 04 accelerates snow accumulation. Fixture 05 demonstrates retained snow. Fixture 07 is unavailable. To see the optional lights, choose fixture 09 and enable the Holiday pack checkbox. It ships off. The demo is for local experimentation only. Do not expose this test server publicly.

## Connect an adapter
Start only one command below, then select Configured adapter. All live modes require explicit consent. The server binds to loopback and serves a fixed allowlist. Never store station files, credentials or exact addresses inside this source tree.

* Tempest local relay. Have your existing trusted receiver atomically replace a file outside the project with its latest obs_st datagram. Start with `python3 -B demo.py --tempest /path/to/current.json --consent`. No secondary UDP listener, cloud key or public sharing is needed. [UDP specification](https://weatherflow.github.io/Tempest/api/udp/v171/). Input fields at offsets 0, 7, 2, 8, 3 and 12 are Unix seconds, Celsius, mean m/s, percent, gust m/s and last-minute mm. Other fields stay server-side. Use only data you are permitted to share.
* Generic HTTP. After checking provider terms, use an HTTPS endpoint under your control that supplies a single current object matching `example.json`, with a current integer Unix timestamp. Start with `python3 -B demo.py --generic https://example.org/current.json --consent` after replacing the example URL. No embedded credentials, bearer keys, local admin interfaces or untrusted URLs. This makes a request from your computer at most every 30 seconds when selected. The supplied timestamp 0 deliberately fails freshness.
* Regional model. For noncommercial use within [Open-Meteo terms](https://open-meteo.com/en/terms), run `python3 -B demo.py --city 40 -105 --consent` using a public town centroid. The two rounded coordinates and request IP go to Open-Meteo. Retain attribution and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for adapted data. A 15-minute cache limits calls. The output is a modeled estimate, including interval precipitation. This adapter does not retrieve or present a future forecast as a current observation. Select a compatible licensed provider for other uses. Adjust zone and broad region in manifest.json to match the sky and rebuild.

## Dashboard and optional forecast

The dashboard works offline with illustrative conditions, an independent fictional forecast, a sample briefing and fictional post summaries. Changing Replay affects the scene and current reading only. The four mint links move to a right-hand rail when the row scrolls away on desktop. Narrow screens use a menu button. Reduced motion switches layouts instantly. Try the persisted units switch, the hourly measure buttons, daily disclosure, trend slider and author filters. Reduced motion follows the device preference.

To replace the sample forecast, set the IANA zone and broad region in `manifest.json`, rebuild and run `python3 -B demo.py --forecast 40 -105 --consent` using your chosen public town centroid. Use Python with IANA timezone data. This option can accompany one current adapter, for example `--tempest /path/to/current.json`. Choose Configured adapter for current values. Without that choice the scene stays in replay. No station data is sent to the forecast service. The same noncommercial Open-Meteo service terms, coordinate disclosure and adapted-data attribution above apply. Forecast retrieval is cached separately for 15 minutes. Its update time is retrieval time. On failure the forecast is unavailable. Missing numbers stay unknown. The forecast uses 24 future hours and ten local dates. Missing days display as unavailable.

Edit `edition.js` as trusted source code only. Replace the entire sample object with your own authorized content. Set sample to false, issued and expires to ISO timestamps with offsets, today to a sentence, week to up to three strings and posts to an array. Each post needs author, published (ISO), your own summary and link (https://x.com/HANDLE/status/NUMERIC_ID). The briefing must be issued today in the configured zone and unexpired. Posts are filtered independently to the previous seven days. Reload after edits. For no content set `const edition = {};`. There is no API key, paid ingestion, widget, write route or scheduler. If adding a provider, check publication rights, restrict authors, enforce spending and request caps outside the browser and keep secrets server-side.

The kit includes starter social title and description tags. The [build prompt](BUILD_YOUR_WEATHER_SITE.md) explains how to create optional site-specific icons, a poster, a video and deployment metadata. Supply only approved public URLs. The demo server serves an explicit file allowlist.

## Choose the local season

Set `seasonCalendar` in `manifest.json` and run `python3 -B build.py`. The scene reads the month in the site's IANA `zone`, including during replay. Set the calendar explicitly for your region. Changing coordinates or the viewer's timezone does not select a preset.

- `"northern"` is the default even if omitted. Winter starts in December, spring in March, summer in June and fall in September.
- `"southern"` shifts the cycle six months. For Melbourne, use `"zone": "Australia/Melbourne"` and `"seasonCalendar": "southern"`. See the [Australian Bureau of Meteorology's guide](https://www.bom.gov.au/news-and-media/solstices-equinoxes-and-the-seasons).
- For a wet/dry climate, supply exactly twelve palette names in January–December order. This illustrative wet summer and dry middle of the year uses lush spring green, deeper summer green and golden fall grass. Adapt the months and colors to the place.

```
"seasonCalendar": ["summer","summer","spring","spring","fall","fall","fall","fall","fall","spring","spring","summer"]
```

Use only `winter`, `spring`, `summer` and `fall`. The existing `seasons` palette sets grass colors. Winter also suppresses warm-weather wildlife, and fall and winter favor elk at dusk. The bear window is June–September in the north, December–March in the south and months labeled summer for custom calendars. Other wildlife checks still apply. These are illustrative choices. Observations, unit preferences, rain, snowfall and snow cover remain independent. Check local species before adapting the artwork.

## Extend
Implement a server-side adapter returning normalize(d,'station',now) or normalize(d,'model',now), never forwarding the input object. Keep validation and errors local. For modeled input add code (WMO integer) and cloud (percentage). Test negative ages, missing fields, unexpected extra keys and unavailable responses. Enable only trusted hosts. If a provider needs credentials, implement secret handling on a separate trusted server. Do not put secrets in URLs or frontend files.

The version 2 boundary contains source and a numeric row [epoch milliseconds, °F, wind mph, RH %, gust mph, precipitation inches]. The optional seventh boolean is the derived regional snow hint. Station TTL 180 seconds. Model TTL 2700 seconds. sceneState separates observed, modeled, expiry, kind and depth. No temperature-only snow. When blending sources prioritize fresh observed rain. Stale states suppress weather-driven effects. Surface snow is session memory and illustrative, never a measured snow depth. The website hosting this sample controls its own deployment policies.

The manifest lists layers in painter order, habitat anchors, material day/night pairs, seasonal variants, assets and credits. The bank and ridge functions define footholds and occlusion. Add original shapes in kit.js, define habitat and layer before registration and rebuild. The optional holiday.js plug-in is loaded separately at build time and is activated only for listed month/day values in the configured timezone. For another pack, register its key and dates, update build.py’s allowed keys, and expose its optional control in app.js. No network calls in effect callbacks.

## Verification
Run `python3 -B test.py`. Node 20+ is optional for `node unit.cjs`. Use that command in the default disabled configuration. Check keyboard selection, narrow view, reduced motion, no station and stale data before adapting. The included scene.js is generated by build.py.


## Reuse

[MIT](LICENSE) covers the original code and effect implementation. Credit SmithFamAI for the [CC BY 4.0 sample artwork](ARTWORK.md). Keep the [SunCalc BSD notice](SUN-CALC-LICENSE.txt) with redistributed code. See [source and service notices](NOTICES.md) for third-party terms.
