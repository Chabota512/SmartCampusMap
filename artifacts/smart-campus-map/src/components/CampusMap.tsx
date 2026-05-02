import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
if (MAPBOX_TOKEN) mapboxgl.accessToken = MAPBOX_TOKEN;

export interface MapLocation {
  id: string;
  name: string;
  type: "building" | "room" | "business";
  coordinates: [number, number];
  status?: "free" | "occupied" | "unknown";
  description?: string;
  details?: string;
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  maneuver: { type: string; modifier?: string };
}

export interface RouteData {
  distance: number;
  duration: number;
  geometry: any;
  steps: RouteStep[];
}

export interface CampusMapHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  centerOnUser: () => void;
  switchLayer: () => void;
  getDirections: (from: [number, number], to: [number, number]) => void;
  clearDirections: () => void;
  addLocationByClick: (callback: (coordinates: [number, number]) => void) => void;
  dropPin: (coordinates: [number, number]) => void;
}

interface CampusMapProps {
  locations: MapLocation[];
  center: [number, number];
  zoom?: number;
  userLocation?: [number, number];
  onLocationUpdate?: (location: [number, number]) => void;
  onLocationClick?: (location: MapLocation) => void;
  adminMode?: boolean;
  onMapClick?: (coordinates: [number, number]) => void;
  onPinClick?: (coordinates: [number, number]) => void;
}

type MapStyle = "streets" | "satellite" | "outdoors";

const MAP_STYLES: Record<MapStyle, string> = {
  streets: "mapbox://styles/mapbox/streets-v12",
  satellite: "mapbox://styles/mapbox/satellite-streets-v12",
  outdoors: "mapbox://styles/mapbox/outdoors-v12",
};

const markerColor = (loc: MapLocation): string => {
  if (loc.type === "business") return "#a855f7";
  if (loc.status === "free") return "#10b981";
  if (loc.status === "occupied") return "#ef4444";
  return "#9ca3af";
};

export const CampusMap = forwardRef<CampusMapHandle, CampusMapProps>(
  ({ locations, center, zoom = 16, userLocation, onLocationUpdate, onLocationClick, adminMode = false, onMapClick }, ref) => {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<mapboxgl.Map | null>(null);
    const userMarker = useRef<mapboxgl.Marker | null>(null);
    const markersRef = useRef<mapboxgl.Marker[]>([]);
    const [currentStyle, setCurrentStyle] = useState<MapStyle>("streets");
    const { toast } = useToast();

    const updateLocationMutation = useMutation({
      mutationFn: async ({ id, data }: { id: string; data: any }) => {
        return await apiRequest("PUT", `/api/locations/${id}`, data);
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/locations"] });
      },
    });

    useImperativeHandle(ref, () => ({
      zoomIn: () => map.current?.zoomIn(),
      zoomOut: () => map.current?.zoomOut(),
      centerOnUser: () => {
        if (userLocation && map.current) {
          map.current.flyTo({ center: [userLocation[1], userLocation[0]], zoom: 17, duration: 1000 });
        }
      },
      switchLayer: () => {
        const styles: MapStyle[] = ["streets", "satellite", "outdoors"];
        const next = styles[(styles.indexOf(currentStyle) + 1) % styles.length];
        setCurrentStyle(next);
        map.current?.setStyle(MAP_STYLES[next]);
      },
      getDirections: async (from: [number, number], to: [number, number]) => {
        if (!MAPBOX_TOKEN) { toast({ title: "Map token required", description: "Set VITE_MAPBOX_TOKEN to use directions", variant: "destructive" }); return; }
        try {
          const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${from[1]},${from[0]};${to[1]},${to[0]}?steps=true&geometries=geojson&access_token=${MAPBOX_TOKEN}`;
          const res = await fetch(url);
          const data = await res.json();
          if (!data.routes?.[0]) return null;
          const route = data.routes[0];
          const routeData: RouteData = {
            distance: route.distance,
            duration: route.duration,
            geometry: route.geometry,
            steps: route.legs[0]?.steps?.map((s: any) => ({
              instruction: s.maneuver.instruction,
              distance: s.distance,
              duration: s.duration,
              maneuver: { type: s.maneuver.type, modifier: s.maneuver.modifier },
            })) ?? [],
          };
          if (map.current && route.geometry) {
            const m = map.current;
            if (m.getSource("directions-route")) {
              (m.getSource("directions-route") as mapboxgl.GeoJSONSource).setData(route.geometry);
            } else {
              m.addSource("directions-route", { type: "geojson", data: route.geometry });
              m.addLayer({ id: "directions-route", type: "line", source: "directions-route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "hsl(158 64% 35%)", "line-width": 4, "line-opacity": 0.8 } });
            }
            const coords = route.geometry.coordinates;
            const bounds = coords.reduce((b: mapboxgl.LngLatBounds, c: number[]) => b.extend(c as any), new mapboxgl.LngLatBounds(coords[0], coords[0]));
            m.fitBounds(bounds, { padding: 60, duration: 1000 });
          }
          return routeData;
        } catch {
          toast({ title: "Failed to get directions", variant: "destructive" });
          return null;
        }
      },
      clearDirections: () => {
        const m = map.current;
        if (!m) return;
        if (m.getLayer("directions-route")) m.removeLayer("directions-route");
        if (m.getSource("directions-route")) m.removeSource("directions-route");
      },
      addLocationByClick: (callback) => {
        if (!map.current) return;
        map.current.once("click", (e) => { callback([e.lngLat.lat, e.lngLat.lng]); });
      },
      dropPin: (coordinates) => {
        if (!map.current) return;
        new mapboxgl.Marker({ color: "#f59e0b" }).setLngLat([coordinates[1], coordinates[0]]).addTo(map.current);
      },
    }));

    useEffect(() => {
      if (!mapContainer.current || !MAPBOX_TOKEN) return;
      if (map.current) return;

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: MAP_STYLES[currentStyle],
        center: [center[1], center[0]],
        zoom,
      });

      if (adminMode && onMapClick) {
        map.current.on("click", (e) => {
          onMapClick([e.lngLat.lat, e.lngLat.lng]);
        });
      }

      return () => {
        map.current?.remove();
        map.current = null;
      };
    }, []);

    useEffect(() => {
      if (!map.current) return;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      locations.forEach((loc) => {
        const el = document.createElement("div");
        el.style.cssText = `width:28px;height:28px;border-radius:50%;background:${markerColor(loc)};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer;display:flex;align-items:center;justify-content:center;`;
        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([loc.coordinates[1], loc.coordinates[0]])
          .addTo(map.current!);
        el.addEventListener("click", (e) => { e.stopPropagation(); onLocationClick?.(loc); });
        if (adminMode) {
          marker.setDraggable(true);
          marker.on("dragend", () => {
            const lngLat = marker.getLngLat();
            updateLocationMutation.mutate({ id: loc.id, data: { latitude: lngLat.lat.toString(), longitude: lngLat.lng.toString() } });
          });
        }
        markersRef.current.push(marker);
      });
    }, [locations, adminMode]);

    useEffect(() => {
      if (!map.current) return;
      if (userLocation) {
        if (!userMarker.current) {
          const el = document.createElement("div");
          el.style.cssText = `width:20px;height:20px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 2px 8px rgba(59,130,246,.5);`;
          userMarker.current = new mapboxgl.Marker({ element: el }).setLngLat([userLocation[1], userLocation[0]]).addTo(map.current);
        } else {
          userMarker.current.setLngLat([userLocation[1], userLocation[0]]);
        }
      }
    }, [userLocation]);

    if (!MAPBOX_TOKEN) {
      return (
        <div className="h-full w-full flex items-center justify-center bg-muted/20" data-testid="map-no-token">
          <div className="text-center p-8 max-w-sm">
            <div className="h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🗺️</span>
            </div>
            <h3 className="font-bold mb-2">Map Token Required</h3>
            <p className="text-sm text-muted-foreground">Set the <code className="bg-muted px-1 rounded">VITE_MAPBOX_TOKEN</code> environment variable to enable the interactive campus map.</p>
          </div>
        </div>
      );
    }

    return <div ref={mapContainer} className="h-full w-full" data-testid="campus-map" />;
  },
);

CampusMap.displayName = "CampusMap";
