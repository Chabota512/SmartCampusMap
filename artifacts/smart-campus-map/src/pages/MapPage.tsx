import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CampusMap, type MapLocation, type CampusMapHandle, type RouteData } from "@/components/CampusMap";
import { SearchBar } from "@/components/SearchBar";
import { MapControls } from "@/components/MapControls";
import { LocationDetailSheet } from "@/components/LocationDetailSheet";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { RoomRatingDialog } from "@/components/RoomRatingDialog";
import { AddLocationDialog } from "@/components/AddLocationDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Building2, DoorOpen, Store, MapPin, Info } from "lucide-react";
import type { Location } from "@/types/schema";
import { useAuth } from "@/hooks/useAuth";

const CBU_CENTER: [number, number] = [12.8024, 28.2132];

export default function MapPage() {
  const mapRef = useRef<CampusMapHandle>(null);
  const { user } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [addLocationDialogOpen, setAddLocationDialogOpen] = useState(false);
  const [clickedCoordinates, setClickedCoordinates] = useState<[number, number] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState<[number, number] | undefined>(undefined);
  const [mapCenter, setMapCenter] = useState<[number, number]>(CBU_CENTER);
  const [isGettingLocation, setIsGettingLocation] = useState(true);
  const [selectedTypes, setSelectedTypes] = useState(new Set<"building" | "room" | "business">(["building", "room", "business"]));
  const [showDirections, setShowDirections] = useState(false);
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [hasInitialCentered, setHasInitialCentered] = useState(false);

  const { data: locations = [], isLoading } = useQuery<Location[]>({
    queryKey: ["/api/locations"],
    refetchInterval: 30000,
  });

  useEffect(() => {
    const saved = localStorage.getItem("mapCenter");
    if (saved) {
      try { setMapCenter(JSON.parse(saved)); } catch { /* ignore */ }
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setUserLocation([pos.coords.latitude, pos.coords.longitude]); setIsGettingLocation(false); },
        () => setIsGettingLocation(false),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      );
    } else {
      setIsGettingLocation(false);
    }
  }, []);

  useEffect(() => {
    if (userLocation && mapRef.current && !hasInitialCentered) {
      mapRef.current.centerOnUser();
      setHasInitialCentered(true);
      setMapCenter(userLocation);
    }
  }, [userLocation, hasInitialCentered]);

  useEffect(() => {
    if (mapCenter) localStorage.setItem("mapCenter", JSON.stringify(mapCenter));
  }, [mapCenter]);

  const mapLocations: MapLocation[] = locations.map((loc) => ({
    id: loc.id,
    name: loc.name,
    type: loc.type,
    coordinates: [parseFloat(loc.latitude), parseFloat(loc.longitude)],
    status: loc.status ?? undefined,
    description: loc.description ?? undefined,
    details: loc.details ?? undefined,
  }));

  const filteredLocations = mapLocations.filter((loc) => {
    if (!selectedTypes.has(loc.type)) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return loc.name.toLowerCase().includes(q) || (loc.description?.toLowerCase() ?? "").includes(q);
  });

  const handleLocationClick = (location: MapLocation) => {
    setSelectedLocation(location);
    setSheetOpen(true);
    setShowDirections(false);
    setRouteData(null);
    mapRef.current?.clearDirections();
  };

  const handleGetDirections = async () => {
    if (!selectedLocation || !mapRef.current) return;
    const data = (await (mapRef.current.getDirections(userLocation ?? mapCenter, selectedLocation.coordinates) as unknown)) as RouteData | null;
    if (data) { setRouteData(data); setShowDirections(true); setSheetOpen(false); }
  };

  const toggleType = (type: "building" | "room" | "business") => {
    const next = new Set(selectedTypes);
    if (next.has(type)) next.delete(type); else next.add(type);
    setSelectedTypes(next);
  };

  return (
    <div className="h-full w-full relative pb-20">
      {(isLoading || isGettingLocation) ? (
        <div className="h-full w-full flex items-center justify-center bg-muted/20">
          <div className="text-center space-y-4">
            <Skeleton className="h-16 w-16 rounded-full mx-auto" data-testid="skeleton-map-loader" />
            <p className="text-sm text-muted-foreground">{isGettingLocation ? "Getting your location..." : "Loading map..."}</p>
          </div>
        </div>
      ) : (
        <>
          {!sheetOpen && !showDirections && (
            <div className="absolute top-4 left-4 right-20 z-[1000] space-y-2 max-w-md">
              <SearchBar onSearch={setSearchQuery} />
              <div className="flex gap-1.5 flex-wrap items-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="secondary" size="sm" className="h-5 rounded-md shadow-sm bg-background/95 backdrop-blur-sm text-[10px] px-2 border border-primary/10"><Info className="h-3 w-3 mr-1 text-primary" />Legend</Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-2 rounded-xl">
                    <div className="space-y-2">
                      <h4 className="font-bold text-xs border-b pb-1">Map Legend</h4>
                      {[["#10b981", "Free / Available"], ["#ef4444", "Occupied / Busy"], ["#a855f7", "Business / Store"], ["#9ca3af", "Unknown / Closed"]].map(([color, label]) => (
                        <div key={label} className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full" style={{ background: color }} /><span className="text-[10px] font-medium">{label}</span></div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
                {(["building", "room", "business"] as const).map((type) => (
                  <Badge key={type} variant={selectedTypes.has(type) ? "default" : "outline"} className="toggle-elevate cursor-pointer text-[9px] h-5 rounded-md border-primary/10" onClick={() => toggleType(type)} data-testid={`filter-${type}`}>
                    {type === "building" ? <Building2 className="w-2.5 h-2.5 mr-1" /> : type === "room" ? <DoorOpen className="w-2.5 h-2.5 mr-1" /> : <Store className="w-2.5 h-2.5 mr-1" />}
                    {type.charAt(0).toUpperCase() + type.slice(1)}s
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {searchQuery && filteredLocations.length > 0 && !sheetOpen && !showDirections && (
            <div className="absolute top-4 left-4 right-20 z-[1000] max-w-md mt-20">
              <div className="bg-background/95 backdrop-blur-sm rounded-lg border shadow-lg overflow-hidden">
                <div className="bg-muted/50 px-4 py-2 border-b flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <p className="text-muted-foreground font-medium text-sm">{filteredLocations.length} location(s) found</p>
                </div>
                <div className="max-h-56 overflow-y-auto p-2 space-y-1">
                  {filteredLocations.slice(0, 5).map((loc) => (
                    <button key={loc.id} onClick={() => handleLocationClick(loc)} className="w-full text-left p-3 rounded-md hover:bg-muted/80 transition-colors" data-testid={`result-location-${loc.id}`}>
                      <div className="font-semibold text-sm">{loc.name}</div>
                      {loc.description && <div className="text-xs text-muted-foreground truncate">{loc.description}</div>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {!sheetOpen && !showDirections && (
            <div className="absolute top-24 right-4 z-[1000]">
              <MapControls onZoomIn={() => mapRef.current?.zoomIn()} onZoomOut={() => mapRef.current?.zoomOut()} onLocate={() => mapRef.current?.centerOnUser()} onLayerSwitch={() => mapRef.current?.switchLayer()} />
            </div>
          )}
          <CampusMap ref={mapRef} locations={filteredLocations} center={mapCenter} userLocation={userLocation} onLocationUpdate={setUserLocation} onLocationClick={handleLocationClick} adminMode={user?.role === "admin"} onMapClick={user?.role === "admin" ? (coords) => { setClickedCoordinates(coords); setAddLocationDialogOpen(true); } : undefined} />
        </>
      )}
      <LocationDetailSheet open={sheetOpen} onOpenChange={setSheetOpen} location={selectedLocation} onNavigate={handleGetDirections} onRate={selectedLocation?.type === "room" ? () => { setSheetOpen(false); setRatingDialogOpen(true); } : undefined} />
      <DirectionsPanel open={showDirections} onOpenChange={(open) => { setShowDirections(open); if (!open) { setRouteData(null); mapRef.current?.clearDirections(); } }} destination={selectedLocation} routeData={routeData ?? undefined} userLocation={userLocation} />
      {selectedLocation?.type === "room" && (
        <RoomRatingDialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen} roomId={selectedLocation.id} roomNumber={selectedLocation.name} building={selectedLocation.description ?? ""} />
      )}
      {user?.role === "admin" && (
        <AddLocationDialog open={addLocationDialogOpen} onOpenChange={setAddLocationDialogOpen} coordinates={clickedCoordinates} />
      )}
    </div>
  );
}
