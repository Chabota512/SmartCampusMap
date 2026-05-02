import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navigation, MapPin, ArrowRight, Clock, X } from "lucide-react";
import { useState } from "react";
import type { RouteData } from "@/components/CampusMap";

interface DirectionsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  destination: { name: string; type?: string } | null;
  routeData?: RouteData;
  onNavigatingChange?: (isNavigating: boolean) => void;
  userLocation?: [number, number];
  walkingSpeed?: number;
}

function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
}

function formatDistance(meters: number) {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function DirectionsPanel({ open, onOpenChange, destination, routeData, onNavigatingChange, userLocation, walkingSpeed }: DirectionsPanelProps) {
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const handleStartNavigation = () => {
    setIsNavigating(true);
    onNavigatingChange?.(true);
  };

  const handleStopNavigation = () => {
    setIsNavigating(false);
    setCurrentStepIndex(0);
    onNavigatingChange?.(false);
    onOpenChange(false);
  };

  if (!open || !destination) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 z-[2000] pb-20"
        data-testid="panel-directions"
      >
        <Card className="rounded-t-2xl rounded-b-none border-b-0 shadow-2xl overflow-hidden">
          <div className="bg-primary text-primary-foreground p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Navigation className="h-5 w-5" />
                <h3 className="font-bold text-base">Directions</h3>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-primary-foreground hover:text-primary-foreground/80 hover:bg-primary-foreground/10" onClick={() => onOpenChange(false)} data-testid="button-close-directions">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 opacity-80" />
              <span className="font-medium text-sm truncate">{destination.name}</span>
            </div>
            {routeData && (
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 opacity-80" />
                  <span className="text-sm font-medium">{formatDuration(routeData.duration)}</span>
                </div>
                <div className="text-sm opacity-80">{formatDistance(routeData.distance)}</div>
              </div>
            )}
          </div>

          {routeData?.steps && routeData.steps.length > 0 ? (
            <div className="max-h-48 overflow-y-auto bg-background">
              {isNavigating ? (
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-primary mb-3">
                    <ArrowRight className="h-4 w-4" />
                    <span className="text-sm font-medium">Step {currentStepIndex + 1} of {routeData.steps.length}</span>
                  </div>
                  <p className="font-medium text-sm">{routeData.steps[currentStepIndex]?.instruction}</p>
                  <p className="text-xs text-muted-foreground">{formatDistance(routeData.steps[currentStepIndex]?.distance || 0)}</p>
                  <div className="flex gap-2 pt-2">
                    {currentStepIndex > 0 && <Button variant="outline" size="sm" onClick={() => setCurrentStepIndex((i) => i - 1)}>Previous</Button>}
                    {currentStepIndex < routeData.steps.length - 1 ? (
                      <Button size="sm" onClick={() => setCurrentStepIndex((i) => i + 1)}>Next Step</Button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={handleStopNavigation}>Arrived!</Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  {routeData.steps.slice(0, 5).map((step, i) => (
                    <div key={i} className={`p-3 flex items-start gap-3 ${i === 0 ? "bg-primary/5" : ""}`}>
                      <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">{i + 1}</div>
                      <div>
                        <p className="text-sm">{step.instruction}</p>
                        <p className="text-xs text-muted-foreground">{formatDistance(step.distance)}</p>
                      </div>
                    </div>
                  ))}
                  {routeData.steps.length > 5 && <div className="p-3 text-center text-xs text-muted-foreground">+{routeData.steps.length - 5} more steps</div>}
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground">Calculating route...</div>
          )}

          {!isNavigating && routeData && (
            <div className="p-3 border-t">
              <Button className="w-full gap-2" onClick={handleStartNavigation} data-testid="button-start-navigation">
                <Navigation className="h-4 w-4" />Start Navigation
              </Button>
            </div>
          )}
          {isNavigating && (
            <div className="p-3 border-t">
              <Button variant="destructive" className="w-full" onClick={handleStopNavigation} data-testid="button-stop-navigation">Stop Navigation</Button>
            </div>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
