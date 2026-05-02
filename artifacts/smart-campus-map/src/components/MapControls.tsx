import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Locate, Layers } from "lucide-react";

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
  onLayerSwitch: () => void;
}

export function MapControls({ onZoomIn, onZoomOut, onLocate, onLayerSwitch }: MapControlsProps) {
  return (
    <div className="flex flex-col gap-1 bg-background/95 backdrop-blur-sm rounded-lg border shadow-md p-1">
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onZoomIn} data-testid="button-zoom-in"><ZoomIn className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onZoomOut} data-testid="button-zoom-out"><ZoomOut className="h-4 w-4" /></Button>
      <div className="h-px bg-border mx-1" />
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onLocate} data-testid="button-locate"><Locate className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onLayerSwitch} data-testid="button-layer-switch"><Layers className="h-4 w-4" /></Button>
    </div>
  );
}
