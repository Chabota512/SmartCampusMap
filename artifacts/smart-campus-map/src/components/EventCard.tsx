import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Navigation, Heart, Calendar, Clock, MapPin, Users, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuthModal } from "@/contexts/AuthContext";
import { isUnauthorizedError } from "@/lib/authUtils";

export interface EventCardProps {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  category: string;
  image?: string;
  isFavorited?: boolean;
  isRegistered?: boolean;
  onNavigate?: () => void;
  onViewDetails?: () => void;
}

export function EventCard({ id, title, organizer, date, time, location, attendees, category, image, isFavorited = false, isRegistered = false, onNavigate, onViewDetails }: EventCardProps) {
  const { toast } = useToast();
  const { openAuthModal } = useAuthModal();

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) await apiRequest("DELETE", `/api/favorites/events/${id}`);
      else await apiRequest("POST", `/api/favorites/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/events"] });
      toast({ title: isFavorited ? "Removed from favorites" : "Added to favorites" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: "Failed to update favorites", variant: "destructive" });
    },
  });

  const toggleRegistrationMutation = useMutation({
    mutationFn: async () => {
      if (isRegistered) await apiRequest("DELETE", `/api/events/${id}/register`);
      else await apiRequest("POST", `/api/events/${id}/register`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/events"] });
      toast({ title: isRegistered ? "Unregistered" : "Registered for event!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Card className="overflow-hidden shadow-sm hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-event-${title}`}>
      {image && (
        <div className="h-24 w-full overflow-hidden">
          <img src={image} alt={title} className="h-full w-full object-cover" />
        </div>
      )}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary" className="rounded-full text-[10px]">{category}</Badge>
              {isRegistered && <Badge className="rounded-full text-[10px] bg-primary/10 text-primary"><CheckCircle className="h-2.5 w-2.5 mr-1" />Registered</Badge>}
            </div>
            <h3 className="text-sm font-semibold leading-tight mb-1" data-testid={`text-event-title-${title}`}>{title}</h3>
            <p className="text-xs text-muted-foreground mb-1.5">{organizer}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <div className="flex items-center gap-0.5"><Calendar className="h-3 w-3 text-muted-foreground" /><span className="text-[11px] text-muted-foreground">{date}</span></div>
              <div className="flex items-center gap-0.5"><Clock className="h-3 w-3 text-muted-foreground" /><span className="text-[11px] text-muted-foreground">{time}</span></div>
              <div className="flex items-center gap-0.5"><MapPin className="h-3 w-3 text-muted-foreground" /><span className="text-[11px] text-muted-foreground truncate max-w-[100px]">{location}</span></div>
              <div className="flex items-center gap-0.5"><Users className="h-3 w-3 text-muted-foreground" /><span className="text-[11px] text-muted-foreground">{attendees}</span></div>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); toggleFavoriteMutation.mutate(); }} disabled={toggleFavoriteMutation.isPending} data-testid={`button-favorite-${id}`}>
              <Heart className={`h-3.5 w-3.5 ${isFavorited ? "fill-destructive text-destructive" : ""}`} />
            </Button>
            <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); toggleRegistrationMutation.mutate(); }} disabled={toggleRegistrationMutation.isPending} data-testid={`button-register-${id}`}>
              <CheckCircle className={`h-3.5 w-3.5 ${isRegistered ? "fill-primary text-primary" : ""}`} />
            </Button>
            {onNavigate && (
              <Button size="icon" variant="ghost" onClick={onNavigate} data-testid={`button-navigate-${id}`}><Navigation className="h-3.5 w-3.5" /></Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
