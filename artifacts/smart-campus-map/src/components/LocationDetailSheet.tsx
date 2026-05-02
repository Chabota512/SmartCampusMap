import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navigation, Star, Building2, DoorOpen, Store, MapPin } from "lucide-react";
import type { MapLocation } from "@/components/CampusMap";

interface LocationDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: MapLocation | null;
  onNavigate?: () => void;
  onRate?: () => void;
}

const typeIcons = { building: Building2, room: DoorOpen, business: Store };
const statusColors = { free: "bg-primary/10 text-primary", occupied: "bg-destructive/10 text-destructive", unknown: "bg-muted text-muted-foreground" };

export function LocationDetailSheet({ open, onOpenChange, location, onNavigate, onRate }: LocationDetailSheetProps) {
  if (!location) return null;
  const Icon = typeIcons[location.type];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh]" data-testid="sheet-location-detail">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-primary" />
            {location.name}
          </SheetTitle>
        </SheetHeader>
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="capitalize">{location.type}</Badge>
            {location.status && (
              <Badge className={`capitalize ${statusColors[location.status]}`}>
                <div className={`w-1.5 h-1.5 rounded-full mr-1 ${location.status === "free" ? "bg-primary" : location.status === "occupied" ? "bg-destructive" : "bg-muted-foreground"}`} />
                {location.status}
              </Badge>
            )}
          </div>
          {location.description && <p className="text-sm text-muted-foreground">{location.description}</p>}
          {location.details && <p className="text-sm">{location.details}</p>}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {location.coordinates[0].toFixed(6)}, {location.coordinates[1].toFixed(6)}
          </div>
          <div className="flex gap-2 pt-2">
            {onNavigate && (
              <Button className="flex-1 gap-2" onClick={onNavigate} data-testid="button-get-directions">
                <Navigation className="h-4 w-4" />Get Directions
              </Button>
            )}
            {onRate && (
              <Button variant="outline" className="gap-2" onClick={onRate} data-testid="button-rate-location">
                <Star className="h-4 w-4" />Rate
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
