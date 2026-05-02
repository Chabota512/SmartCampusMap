import { Heart, Clock, MapPin, Users, CheckCircle, Calendar } from "lucide-react";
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

const categoryColors: Record<string, { bg: string; text: string }> = {
  academic: { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-400" },
  social: { bg: "bg-pink-100 dark:bg-pink-900/30", text: "text-pink-700 dark:text-pink-400" },
  sports: { bg: "bg-orange-100 dark:bg-orange-900/30", text: "text-orange-700 dark:text-orange-400" },
  tech: { bg: "bg-indigo-100 dark:bg-indigo-900/30", text: "text-indigo-700 dark:text-indigo-400" },
  arts: { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-400" },
  career: { bg: "bg-teal-100 dark:bg-teal-900/30", text: "text-teal-700 dark:text-teal-400" },
};

function getCatColor(category: string) {
  const key = category.toLowerCase();
  for (const [k, v] of Object.entries(categoryColors)) {
    if (key.includes(k)) return v;
  }
  return { bg: "bg-secondary/20", text: "text-secondary-foreground" };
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
      toast({ title: isFavorited ? "Removed from saved" : "Event saved!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: "Couldn't update favorites", variant: "destructive" });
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
      toast({ title: isRegistered ? "Unregistered" : "You're going! 🎉" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const catColor = getCatColor(category);
  const [dateMonth, ...dateRest] = date.split(" ");

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm" data-testid={`card-event-${title}`}>
      {image && (
        <div className="h-28 overflow-hidden relative">
          <img src={image} alt={title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <span className={`absolute top-2 left-2 text-[11px] font-semibold px-2 py-0.5 rounded-full ${catColor.bg} ${catColor.text}`}>{category}</span>
        </div>
      )}
      <div className="flex gap-3 p-3">
        <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-center">
          <span className="text-[10px] font-bold text-primary/70 uppercase leading-none">{dateMonth || date.slice(0, 3)}</span>
          <span className="text-lg font-black text-primary leading-tight">{dateRest[0] ? dateRest[0].replace(",", "") : "—"}</span>
        </div>
        <div className="flex-1 min-w-0">
          {!image && <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full mb-1.5 ${catColor.bg} ${catColor.text}`}>{category}</span>}
          <h3 className="text-sm font-bold leading-snug" data-testid={`text-event-title-${title}`}>{title}</h3>
          <p className="text-xs text-muted-foreground mb-2">{organizer}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" />{time}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="truncate max-w-[90px]">{location}</span>
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Users className="h-3 w-3" />{attendees} going
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
          <button onClick={(e) => { e.stopPropagation(); toggleFavoriteMutation.mutate(); }} disabled={toggleFavoriteMutation.isPending} className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors" data-testid={`button-favorite-${id}`}>
            <Heart className={`h-4 w-4 ${isFavorited ? "fill-rose-500 text-rose-500" : "text-muted-foreground"}`} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); toggleRegistrationMutation.mutate(); }} disabled={toggleRegistrationMutation.isPending} className={`h-8 w-8 flex items-center justify-center rounded-xl transition-colors ${isRegistered ? "bg-primary/10" : "hover:bg-muted"}`} data-testid={`button-register-${id}`}>
            <CheckCircle className={`h-4 w-4 ${isRegistered ? "fill-primary/20 text-primary" : "text-muted-foreground"}`} />
          </button>
        </div>
      </div>
      {isRegistered && (
        <div className="mx-3 mb-3 flex items-center gap-2 p-2 rounded-xl bg-primary/8 text-primary text-xs font-medium">
          <CheckCircle className="h-3.5 w-3.5" />You're registered for this event
        </div>
      )}
    </div>
  );
}
