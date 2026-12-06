#!/usr/bin/env python3
"""Fetch and compact ChronoMap historical boundary snapshots.

Source: https://github.com/aourednik/historical-basemaps (GPL-3.0).
Names are retained only for the explicit territory-clue interaction; the client
never draws map labels by default. Run with Python 3.13 and requirements.txt.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import requests
import topojson
from shapely import force_2d, make_valid
from shapely.geometry import MultiPolygon, Polygon, box, mapping, shape
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parents[1]
ROUNDS_PATH = ROOT / "src" / "data" / "chronomapRounds.json"
OUTPUT_DIR = ROOT / "public" / "maps"
SOURCE = "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_{year}.geojson"
MAX_BYTES = 100_000
INITIAL_TOLERANCE = 0.05


def compact_collection(
    source: dict[str, Any], tolerance: float, bounds: tuple[float, float, float, float]
) -> dict[str, Any]:
    features = []
    focus = box(*bounds)
    for feature in source.get("features", []):
        geometry = feature.get("geometry")
        if not geometry:
            continue
        source_geometry = force_2d(make_valid(shape(geometry)))
        if not source_geometry.intersects(focus):
            continue
        clipped = source_geometry.intersection(focus)
        simplified = clipped.simplify(tolerance, preserve_topology=True)
        if simplified.is_empty:
            continue
        polygons = _polygon_parts(simplified)
        if not polygons:
            continue
        oriented = [orient(polygon, sign=-1.0) for polygon in polygons]
        simplified = oriented[0] if len(oriented) == 1 else MultiPolygon(oriented)
        name = feature.get("properties", {}).get("NAME")
        properties = {"NAME": str(name).strip()} if name else {}
        features.append({"type": "Feature", "properties": properties, "geometry": mapping(simplified)})
    return {"type": "FeatureCollection", "features": features}


def _polygon_parts(geometry: Any) -> list[Polygon]:
    if isinstance(geometry, Polygon):
        return [geometry]
    if isinstance(geometry, MultiPolygon):
        return list(geometry.geoms)
    if hasattr(geometry, "geoms"):
        return [polygon for part in geometry.geoms for polygon in _polygon_parts(part)]
    return []


def to_topology(collection: dict[str, Any]) -> dict[str, Any]:
    topology = topojson.Topology(
        collection,
        object_name="world",
        prequantize=100_000,
        topology=True,
    )
    result = json.loads(topology.to_json())
    result["objects"] = {"world": result["objects"]["world"]}
    return result


def fetch_year(year: int, session: requests.Session) -> dict[str, Any]:
    response = session.get(SOURCE.format(year=year), timeout=45)
    response.raise_for_status()
    return response.json()


def export_map(year: int, bounds: tuple[float, float, float, float], session: requests.Session) -> None:
    source = fetch_year(year, session)
    tolerance = INITIAL_TOLERANCE
    while True:
        topology = to_topology(compact_collection(source, tolerance, bounds))
        payload = json.dumps(topology, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        if len(payload) <= MAX_BYTES:
            break
        if tolerance >= 0.5:
            raise RuntimeError(f"world_{year}.json remains larger than 100KB at tolerance {tolerance}")
        tolerance = round(tolerance + 0.05, 2)

    output = OUTPUT_DIR / f"world_{year}.json"
    output.write_bytes(payload)
    print(f"{output.relative_to(ROOT)}: {len(payload):,} bytes, tolerance={tolerance:.2f}")


def main() -> None:
    rounds = json.loads(ROUNDS_PATH.read_text(encoding="utf-8"))
    maps = {
        int(Path(item["mapFile"]).stem.removeprefix("world_")): tuple(item["regionFocus"]["bbox"])
        for item in rounds
    }
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with requests.Session() as session:
        session.headers.update({"User-Agent": "ChronoMap-Archival-Edition/0.1"})
        for year, bounds in sorted(maps.items()):
            export_map(year, bounds, session)


if __name__ == "__main__":
    main()
