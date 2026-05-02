import { Button } from "@/components/ui/button";
import { Navigation, MessageCircle, Heart, Clock, MapPin, Store } from "lucide-react";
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

const categoryColors: Record<string, string> = {
  "food": "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400",
  "drinks": "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400",
  "food & drinks": "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400",
  "stationary": "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
  "tech": "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400",
  "fashion": "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400",
  "services": "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400",
};

function getCategoryColor(category: string) {
  const key = category.toLowerCase();
  for (const [k, v] of Object.entries(categoryColors)) {
    if (key.includes(k)) return v;
  }
  return "bg-secondary/20 text-secondary-foreground";
}

export function BusinessCard({ id, name, category, hours, logo, distance, description, isFavorited = false, onNavigate, onChat }: BusinessCardProps) {
  const { toast } = useToast();
  const { openAuthModal } = useAuthModal();

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) await apiRequest("DELETE", `/api/favorites/businesses/${id}`);
      else await apiRequest("POST", `/api/favorites/businesses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/businesses"] });
      toast({ title: isFavorited ? "Removed from saved" : "Business saved!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: "Couldn't update favorites", variant: "destructive" });
    },
  });

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-sm" data-testid={`card-business-${name}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          {logo ? (
            <img src={logo} alt={name} className="h-12 w-12 rounded-xl object-cover border border-border" />
          ) : (
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-bold text-primary">{name[0]}</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate leading-tight" data-testid={`text-business-name-${name}`}>{name}</h3>
              <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full mt-1 ${getCategoryColor(category)}`}>{category}</span>
            </div>
            <button onClick={(e) => { e.stopPropagation(); toggleFavoriteMutation.mutate(); }} disabled={toggleFavoriteMutation.isPending} className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors flex-shrink-0 mt-0.5" data-testid={`button-favorite-${id}`}>
              <Heart className={`h-4 w-4 ${isFavorited ? "fill-rose-500 text-rose-500" : "text-muted-foreground"}`} />
            </button>
          </div>
          {description && <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">{description}</p>}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span className="text-[11px]">{hours}</span>
            </div>
            {distance && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="text-[11px]">{distance}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      {(onChat || onNavigate) && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-border/60">
          {onChat && (
            <button onClick={(e) => { e.stopPropagation(); onChat(); }} className="flex-1 h-8 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors" data-testid={`button-chat-${id}`}>
              <MessageCircle className="h-3.5 w-3.5" />WhatsApp
            </button>
          )}
          {onNavigate && (
            <button onClick={onNavigate} className="flex-1 h-8 flex items-center justify-center gap-1.5 rounded-xl bg-primary/8 text-primary text-xs font-medium hover:bg-primary/15 transition-colors" data-testid={`button-navigate-${id}`}>
              <Navigation className="h-3.5 w-3.5" />Directions
            </button>
          )}
        </div>
      )}
    </div>
  );
}
