"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoArea, geoBounds, geoCentroid, geoNaturalEarth1, geoPath } from "d3-geo";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, zoomIdentity } from "d3-zoom";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Topology } from "topojson-specification";
import { Maximize2, MapPinned } from "lucide-react";
import type { ChronomapRound } from "@/lib/game";

type TerritoryProperties = { NAME?: string };
type TerritoryFeature = Feature<Geometry, TerritoryProperties>;
type Props = {
  round: ChronomapRound;
  clueUsed: boolean;
  onRevealClue: () => void;
};

const WIDTH = 960;
const HEIGHT = 460;

function correctPolygonWinding(rings: number[][][]): number[][][] {
  const polygon = { type: "Polygon" as const, coordinates: rings };
  return geoArea(polygon) > 2 * Math.PI
    ? rings.map((ring) => [...ring].reverse())
    : rings;
}

function normalizeD3Winding(collection: FeatureCollection<Geometry, TerritoryProperties>) {
  return {
    ...collection,
    features: collection.features.map((item) => {
      const geometry = item.geometry;
      if (!geometry) return item;
      if (geometry.type === "Polygon") {
        return { ...item, geometry: { ...geometry, coordinates: correctPolygonWinding(geometry.coordinates as number[][][]) } };
      }
      if (geometry.type === "MultiPolygon") {
        return {
          ...item,
          geometry: {
            ...geometry,
            coordinates: geometry.coordinates.map((rings) => correctPolygonWinding(rings as number[][][])),
          },
        };
      }
      return item;
    }),
  } as FeatureCollection<Geometry, TerritoryProperties>;
}

export default function HistoricalMap({ round, clueUsed, onRevealClue }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const zoomBehavior = useRef<ReturnType<typeof zoom<SVGSVGElement, unknown>> | null>(null);
  const [collection, setCollection] = useState<FeatureCollection<Geometry, TerritoryProperties> | null>(null);
  const [selected, setSelected] = useState<TerritoryFeature | null>(null);
  const [hovered, setHovered] = useState<TerritoryFeature | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setCollection(null);
    setSelected(null);
    setError(false);
    fetch(round.mapFile, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Map data unavailable");
        return response.json() as Promise<Topology>;
      })
      .then((topology) => {
        const mapObject = topology.objects.world ?? Object.values(topology.objects)[0];
        const decoded = feature(topology, mapObject);
        if (decoded.type !== "FeatureCollection") throw new Error("Expected a map collection");
        setCollection(normalizeD3Winding(decoded as FeatureCollection<Geometry, TerritoryProperties>));
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(true);
      });
    return () => controller.abort();
  }, [round.mapFile]);

  const visibleFeatures = useMemo(() => {
    if (!collection) return [];
    const [west, south, east, north] = round.regionFocus.bbox;
    return collection.features.filter((item) => {
      const [[featureWest, featureSouth], [featureEast, featureNorth]] = geoBounds(item);
      return featureEast >= west && featureWest <= east && featureNorth >= south && featureSouth <= north;
    }) as TerritoryFeature[];
  }, [collection, round.regionFocus.bbox]);

  const projection = useMemo(() => {
    if (visibleFeatures.length === 0) return null;
    return geoNaturalEarth1().fitExtent(
      [[32, 24], [WIDTH - 32, HEIGHT - 24]],
      { type: "FeatureCollection", features: visibleFeatures },
    );
  }, [visibleFeatures]);
  const path = useMemo(() => projection ? geoPath(projection) : null, [projection]);

  useEffect(() => {
    const svg = svgRef.current;
    const group = groupRef.current;
    if (!svg || !group) return;
    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 7])
      .extent([[0, 0], [WIDTH, HEIGHT]])
      .on("zoom", (event) => select(group).attr("transform", event.transform.toString()));
    zoomBehavior.current = behavior;
    select(svg).call(behavior);
    return () => {
      select(svg).on(".zoom", null);
      zoomBehavior.current = null;
    };
  }, [collection, round.id]);

  function resetView() {
    if (svgRef.current && zoomBehavior.current) {
      select(svgRef.current).transition().duration(280).call(zoomBehavior.current.transform, zoomIdentity);
    }
  }

  const selectedCentroid = selected && projection ? projection(geoCentroid(selected)) : null;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#FCF9F4]">
      <div className="absolute inset-0 map-graticule" aria-hidden="true" />
      <div className="relative z-10 flex items-center justify-between border-b border-rule/40 bg-vellum/90 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/65 sm:px-5">
        <span>{round.regionFocus.center[1].toFixed(2)}° N · {round.regionFocus.center[0].toFixed(2)}° E</span>
        <span>{round.eraTag}</span>
        <button type="button" onClick={resetView} className="inline-flex items-center gap-1.5 hover:text-vermilion" aria-label="Reset map view">
          <Maximize2 size={13} strokeWidth={1.6} />
          <span className="hidden sm:inline">Reset View</span>
        </button>
      </div>
      <div className="relative min-h-0 flex-1 touch-none">
        <svg ref={svgRef} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 h-full w-full" role="img" aria-label={`Unlabelled historical border map, ${round.eraTag}`}>
          <defs>
            <pattern id="map-hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#81551B" strokeOpacity=".15" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="transparent" />
          <g ref={groupRef}>
            {path && visibleFeatures.map((territory, index) => {
              const isSelected = selected === territory;
              const isHovered = hovered === territory;
              const label = clueUsed && isSelected ? territory.properties?.NAME : null;
              return (
                <g key={`${territory.properties?.NAME ?? "territory"}-${index}`}>
                  <path
                    d={path(territory) ?? ""}
                    fill={isSelected ? "#E6D7BC" : index % 7 === 0 ? "url(#map-hatch)" : "#F0EDE9"}
                    stroke={isSelected ? "#971F0C" : isHovered ? "#81551B" : "#8D716B"}
                    strokeWidth={isSelected || isHovered ? 1.8 : 1}
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer transition-colors duration-100 hover:fill-[#E6D7BC]"
                    onPointerEnter={() => setHovered(territory)}
                    onPointerLeave={() => setHovered(null)}
                    onClick={() => setSelected(territory)}
                    aria-label={label ? `Territory clue: ${label}` : "Unlabelled territory"}
                  />
                  {label && selectedCentroid && (
                    <text x={selectedCentroid[0]} y={selectedCentroid[1]} textAnchor="middle" className="pointer-events-none fill-vermilion font-mono text-[11px] font-bold uppercase" paintOrder="stroke" stroke="#FCF9F4" strokeWidth="4">
                      {label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
        {(!collection || error) && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="max-w-sm border border-rule/50 bg-paper/95 px-6 py-5">
              <MapPinned className="mx-auto mb-2 text-brass" size={22} strokeWidth={1.4} />
              <p className="font-display text-2xl">{error ? "Map folio unavailable" : "Unfolding the archive…"}</p>
              {error && <p className="mt-2 text-xs text-ink/65">Run the historical map fetch script to generate this round’s TopoJSON.</p>}
            </div>
          </div>
        )}
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-end justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
          <p aria-live="polite" className="border border-rule/40 bg-paper/90 px-2.5 py-1.5 font-mono text-[10px] uppercase text-ink/60">
            {selected ? "Territory selected" : "Unlabelled political borders"}
          </p>
          <button
            type="button"
            disabled={!selected || clueUsed}
            onClick={onRevealClue}
            className="border border-brass bg-paper px-3 py-2 text-left font-sans text-[11px] font-semibold text-brass transition-colors hover:bg-brass hover:text-white disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 sm:text-xs"
          >
            {clueUsed ? "Territory clue revealed" : "Reveal 1 Territory Clue (-150 pts)"}
          </button>
        </div>
      </div>
    </div>
  );
}
