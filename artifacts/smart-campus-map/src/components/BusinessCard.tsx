import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Navigation, MessageCircle, Heart, Clock, MapPin } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuthModal } from "@/contexts/AuthContext";
import { isUnauthorizedError } from "@/lib/authUtils";

export interface BusinessCardProps {
  id: string;
  name: string;
  category: string;
  hours: string;
  logo?: string;
  distance?: string;
  description?: string;
  isFavorited?: boolean;
  onNavigate?: () => void;
  onChat?: () => void;
}

export function BusinessCard({ id, name, category, hours, logo, distance, description, isFavorited = false, onNavigate, onChat }: BusinessCardProps) {
  const { toast } = useToast();
  const { openAuthModal } = useAuthModal();

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        await apiRequest("DELETE", `/api/favorites/businesses/${id}`);
      } else {
        await apiRequest("POST", `/api/favorites/businesses/${id}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/businesses"] });
      toast({ title: isFavorited ? "Removed from favorites" : "Added to favorites" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: "Failed to update favorites", variant: "destructive" });
    },
  });

  return (
    <Card className="p-3 shadow-sm hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-business-${name}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {logo ? (
            <img src={logo} alt={name} className="h-10 w-10 rounded-lg object-cover flex-shrink-0 border" />
          ) : (
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-primary">{name[0]}</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold truncate" data-testid={`text-business-name-${name}`}>{name}</h3>
            <Badge variant="secondary" className="rounded-full text-[10px] mb-1">{category}</Badge>
            {description && <p className="text-xs text-muted-foreground line-clamp-1">{description}</p>}
            <div className="flex items-center gap-2 mt-1">
              {distance && <div className="flex items-center gap-0.5"><MapPin className="h-3 w-3 text-muted-foreground" /><span className="text-[11px] text-muted-foreground">{distance}</span></div>}
              <div className="flex items-center gap-0.5"><Clock className="h-3 w-3 text-muted-foreground" /><span className="text-[11px] text-muted-foreground">{hours}</span></div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); toggleFavoriteMutation.mutate(); }} disabled={toggleFavoriteMutation.isPending} data-testid={`button-favorite-${id}`}>
            <Heart className={`h-3.5 w-3.5 ${isFavorited ? "fill-destructive text-destructive" : ""}`} />
          </Button>
          {onChat && (
            <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); onChat(); }} data-testid={`button-chat-${id}`}><MessageCircle className="h-3.5 w-3.5" /></Button>
          )}
          {onNavigate && (
            <Button size="icon" variant="ghost" onClick={onNavigate} data-testid={`button-navigate-${id}`}><Navigation className="h-3.5 w-3.5" /></Button>
          )}
        </div>
      </div>
    </Card>
  );
}
