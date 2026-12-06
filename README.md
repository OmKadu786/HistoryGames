# ChronoMap — Archival Edition

A Next.js App Router MVP for Mode 01: Chronomap (Date the Borders) and the Daily 5-Era Gauntlet. The lobby and round shell follow the supplied Stitch exports and design tokens.

## Run

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Active rounds use a locked `100dvh` layout. Daily puzzles are seeded from the current UTC date; streak and best score are stored in browser `localStorage`.

## Historical map data

Map files are generated from the [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps) GeoJSON archive. That dataset is licensed under GPL-3.0 and should be verified against other sources for research use. This MVP includes its attribution here; the source itself notes that historical boundaries can be disputed. Map labels remain hidden until a territory clue is explicitly requested.

Install Python dependencies and generate the optimized TopoJSON snapshots:

```sh
python3 -m pip install -r requirements.txt
python3 scripts/fetch_maps.py
```

The exporter starts at a `0.05` degree Shapely simplification tolerance, removes non-name properties, quantizes TopoJSON, and raises tolerance only as needed to meet the 100KB per-file limit. Python 3.13 is the intended runtime.
