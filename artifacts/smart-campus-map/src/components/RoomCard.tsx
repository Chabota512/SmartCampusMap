import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Navigation, Star, Volume2, Users, Lightbulb, Heart, DoorOpen } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuthModal } from "@/contexts/AuthContext";
import { isUnauthorizedError } from "@/lib/authUtils";

export interface RoomCardProps {
  id: string;
  roomNumber: string;
  building: string;
  status: "free" | "occupied" | "unknown";
  ratings?: { quietness: number; groupFriendly: number; lighting: number };
  distance?: string;
  isFavorited?: boolean;
  onNavigate?: () => void;
  onRate?: () => void;
}

const statusConfig = {
  free: { label: "Free now", bg: "bg-emerald-500", badgeBg: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700", stripe: "bg-emerald-400" },
  occupied: { label: "In use", bg: "bg-red-500", badgeBg: "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-700", stripe: "bg-red-400" },
  unknown: { label: "Unknown", bg: "bg-gray-400", badgeBg: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700", stripe: "bg-gray-300" },
};

export function RoomCard({ id, roomNumber, building, status, ratings, distance, isFavorited = false, onNavigate, onRate }: RoomCardProps) {
  const { toast } = useToast();
  const { openAuthModal } = useAuthModal();

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) await apiRequest("DELETE", `/api/favorites/rooms/${id}`);
      else await apiRequest("POST", `/api/favorites/rooms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/rooms"] });
      toast({ title: isFavorited ? "Removed from saved" : "Room saved!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) openAuthModal();
      else toast({ title: "Error", description: "Couldn't update favorites", variant: "destructive" });
    },
  });

  const cfg = statusConfig[status];

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm" data-testid={`card-room-${roomNumber}`}>
      <div className="flex">
        <div className={`w-1 flex-shrink-0 ${cfg.stripe}`} />
        <div className="flex items-start gap-3 p-3 flex-1 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-primary/8 flex items-center justify-center flex-shrink-0">
            <DoorOpen className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-sm font-bold font-mono" data-testid={`text-room-number-${roomNumber}`}>{roomNumber}</h3>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${cfg.badgeBg}`} data-testid={`badge-status-${roomNumber}`}>
                <span className={`inline-block h-1.5 w-1.5 rounded-full mr-1.5 ${cfg.bg} align-middle`} />
                {cfg.label}
              </span>
            </div>
            <p className="text-xs text-muted-foreground truncate">{building}{distance ? ` · ${distance}` : ""}</p>
            {ratings && (
              <div className="flex items-center gap-3 mt-2">
                {[
                  { icon: Volume2, val: ratings.quietness, tip: "Quiet" },
                  { icon: Users, val: ratings.groupFriendly, tip: "Group" },
                  { icon: Lightbulb, val: ratings.lighting, tip: "Light" },
                ].map(({ icon: Icon, val, tip }) => (
                  <div key={tip} className="flex items-center gap-1">
                    <Icon className="h-3 w-3 text-muted-foreground/60" />
                    <div className="h-1.5 w-10 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary/60 rounded-full" style={{ width: `${val * 10}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <button onClick={(e) => { e.stopPropagation(); toggleFavoriteMutation.mutate(); }} disabled={toggleFavoriteMutation.isPending} className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors" data-testid={`button-favorite-${id}`}>
              <Heart className={`h-4 w-4 ${isFavorited ? "fill-rose-500 text-rose-500" : "text-muted-foreground"}`} />
            </button>
            {onRate && (
              <button onClick={(e) => { e.stopPropagation(); onRate(); }} className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors" data-testid={`button-rate-${id}`}>
                <Star className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
            {onNavigate && (
              <button onClick={onNavigate} className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors" data-testid={`button-navigate-${roomNumber}`}>
                <Navigation className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
