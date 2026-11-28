import { geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
import * as topojson from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import landAtlas from "world-atlas/land-110m.json";
import { DEG_TO_RAD } from "@/lib/science/constants";

let cachedLandGeoJson: FeatureCollection<Geometry> | null = null;

/**
 * Returns Natural Earth 110m landmass GeoJSON decoded from local TopoJSON.
 */
export function getLandGeoJson(): FeatureCollection<Geometry> {
  if (cachedLandGeoJson) return cachedLandGeoJson;
  const topology = landAtlas as unknown as Topology<{
    land: GeometryCollection;
  }>;
  const converted = topojson.feature(topology, topology.objects.land);
  const collection: FeatureCollection<Geometry> =
    converted.type === "FeatureCollection"
      ? (converted as FeatureCollection<Geometry>)
      : {
          type: "FeatureCollection",
          features: [converted as unknown as FeatureCollection<Geometry>["features"][number]],
        };
  cachedLandGeoJson = collection;
  return collection;
}

/**
 * Converts geographic (latDeg, lonDeg) into Three.js SphereGeometry coordinates
 * aligned with standard equirectangular UV mapping (u = (lon + 180) / 360).
 */
export function latLonToThreeCoords(
  latDeg: number,
  lonDeg: number,
  radius = 1
): [number, number, number] {
  const lat = latDeg * DEG_TO_RAD;
  const lon = lonDeg * DEG_TO_RAD;
  const cosLat = Math.cos(lat);
  return [
    radius * cosLat * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * cosLat * Math.sin(lon),
  ];
}

export interface EarthTextureOptions {
  width?: number;
  height?: number;
  showGraticule?: boolean;
  oceanColor?: string;
  landColor?: string;
  coastlineColor?: string;
}

/**
 * Renders an accurate equirectangular planetary texture onto an offscreen canvas
 * using Natural Earth vector land boundaries so continents align exactly with lat/lon.
 */
export function createEarthTextureCanvas(
  options: EarthTextureOptions = {}
): HTMLCanvasElement {
  const width = options.width ?? 1536;
  const height = options.height ?? 768;
  const oceanColor = options.oceanColor ?? "#2866AD";
  const landColor = options.landColor ?? "#74A68C";
  const coastlineColor = options.coastlineColor ?? "#55856B";

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Deep ocean gradient subtly darker near poles for visual depth
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#1E4F88");
  grad.addColorStop(0.5, oceanColor);
  grad.addColorStop(1, "#1E4F88");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);

  const path = geoPath(projection, ctx);

  if (options.showGraticule) {
    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = Math.max(0.75, width / 1500);
    ctx.stroke();
  }

  const land = getLandGeoJson();
  ctx.beginPath();
  path(land);
  ctx.fillStyle = landColor;
  ctx.fill();
  ctx.strokeStyle = coastlineColor;
  ctx.lineWidth = Math.max(0.8, width / 1200);
  ctx.stroke();

  // Polar ice caps hint (subtle latitude bands > 78 deg S)
  ctx.fillStyle = "rgba(235, 242, 245, 0.45)";
  ctx.fillRect(0, height * 0.93, width, height * 0.07);

  return canvas;
}
