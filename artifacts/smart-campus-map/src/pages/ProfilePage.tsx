import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Heart, Settings, LogOut, DoorOpen, Store, Calendar, BarChart2, Bell, History, Shield, Briefcase, CalendarClock } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { RoomCard } from "@/components/RoomCard";
import { BusinessCard } from "@/components/BusinessCard";
import { EventCard } from "@/components/EventCard";
import { RoomCardSkeleton } from "@/components/skeletons/RoomCardSkeleton";
import { BusinessCardSkeleton } from "@/components/skeletons/BusinessCardSkeleton";
import { EventCardSkeleton } from "@/components/skeletons/EventCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import type { Room, Business, Event, User as UserType, FavoriteRoom, FavoriteBusiness, FavoriteEvent } from "@/types/schema";
import { useMemo, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ProfilePageProps {
  onBack?: () => void;
  onNavigateToAdmin?: () => void;
  onNavigateToMyBusiness?: () => void;
  onNavigateToMyEvents?: () => void;
  onNavigateToHistory?: () => void;
  onNavigateToSettings?: () => void;
}

export default function ProfilePage({ onBack, onNavigateToAdmin, onNavigateToMyBusiness, onNavigateToMyEvents, onNavigateToHistory, onNavigateToSettings }: ProfilePageProps) {
  const { toast } = useToast();
  const roomsRef = useRef<HTMLDivElement>(null);
  const businessesRef = useRef<HTMLDivElement>(null);
  const eventsRef = useRef<HTMLDivElement>(null);

  const { data: user } = useQuery<UserType | null>({ queryKey: ["/api/auth/user"] });
  const { data: favoriteRooms, isLoading: loadingRooms } = useQuery<FavoriteRoom[]>({ queryKey: ["/api/favorites/rooms"], retry: false });
  const { data: favoriteBusinesses, isLoading: loadingBusinesses } = useQuery<FavoriteBusiness[]>({ queryKey: ["/api/favorites/businesses"], retry: false });
  const { data: favoriteEvents, isLoading: loadingEvents } = useQuery<FavoriteEvent[]>({ queryKey: ["/api/favorites/events"], retry: false });
  const { data: rooms = [] } = useQuery<Room[]>({ queryKey: ["/api/rooms"] });
  const { data: businesses = [] } = useQuery<Business[]>({ queryKey: ["/api/businesses"] });
  const { data: events = [] } = useQuery<Event[]>({ queryKey: ["/api/events"] });

  const safeRooms = favoriteRooms ?? [];
  const safeBusinesses = favoriteBusinesses ?? [];
  const safeEvents = favoriteEvents ?? [];

  const favoriteRoomDetails = useMemo(() => safeRooms.map((f) => rooms.find((r) => r.id === f.roomId)).filter(Boolean) as Room[], [safeRooms, rooms]);
  const favoriteBusinessDetails = useMemo(() => safeBusinesses.map((f) => businesses.find((b) => b.id === f.businessId)).filter(Boolean) as Business[], [safeBusinesses, businesses]);
  const favoriteEventDetails = useMemo(() => safeEvents.map((f) => events.find((e) => e.id === f.eventId)).filter(Boolean) as Event[], [safeEvents, events]);

  const favoriteRoomIds = useMemo(() => new Set(safeRooms.map((r) => r.roomId)), [safeRooms]);
  const favoriteBusinessIds = useMemo(() => new Set(safeBusinesses.map((b) => b.businessId)), [safeBusinesses]);
  const favoriteEventIds = useMemo(() => new Set(safeEvents.map((e) => e.eventId)), [safeEvents]);

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/auth/logout"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Logged out successfully" });
      onBack?.();
    },
  });

  if (!user) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-4 p-8 text-center">
        <User className="h-16 w-16 text-muted-foreground/30" />
        <h2 className="text-lg font-bold">Sign in to view your profile</h2>
        <p className="text-sm text-muted-foreground">Create an account or sign in to save favorites, track history, and more.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20 bg-muted/30">
      <div className="p-4 space-y-4">
        <Card className="p-4 border-none shadow-sm bg-gradient-to-br from-primary/5 to-secondary/5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-background shadow-sm">
              {user.profileImageUrl && <AvatarImage src={user.profileImageUrl} alt={user.firstName || "User"} />}
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">{user.firstName?.[0]}{user.lastName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold truncate" data-testid="text-username">{user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : "CBU Student"}</h2>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              <Badge variant="outline" className="mt-1 text-[10px] capitalize">{user.role.replace("_", " ")}</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-3 border-none shadow-sm">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="cursor-pointer hover:bg-muted/50 p-1.5 rounded-lg transition-colors" onClick={() => roomsRef.current?.scrollIntoView({ behavior: "smooth" })} data-testid="stat-favorite-rooms">
              <div className="text-lg font-bold text-primary" data-testid="text-favorite-rooms-count">{safeRooms.length}</div>
              <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Rooms</div>
            </div>
            <div className="cursor-pointer hover:bg-muted/50 p-1.5 rounded-lg transition-colors" onClick={() => businessesRef.current?.scrollIntoView({ behavior: "smooth" })} data-testid="stat-favorite-businesses">
              <div className="text-lg font-bold text-primary" data-testid="text-favorite-businesses-count">{safeBusinesses.length}</div>
              <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Shops</div>
            </div>
            <div className="cursor-pointer hover:bg-muted/50 p-1.5 rounded-lg transition-colors" onClick={() => eventsRef.current?.scrollIntoView({ behavior: "smooth" })} data-testid="stat-favorite-events">
              <div className="text-lg font-bold text-primary" data-testid="text-favorite-events-count">{safeEvents.length}</div>
              <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Events</div>
            </div>
          </div>
        </Card>

        <Card className="border-none shadow-sm divide-y">
          {user.role === "admin" && onNavigateToAdmin && (
            <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors" onClick={onNavigateToAdmin} data-testid="button-admin-panel">
              <Shield className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Admin Panel</span>
            </button>
          )}
          {user.role === "business_owner" && onNavigateToMyBusiness && (
            <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors" onClick={onNavigateToMyBusiness} data-testid="button-my-business">
              <Briefcase className="h-4 w-4 text-primary" /><span className="text-sm font-medium">My Business</span>
            </button>
          )}
          {user.role === "event_organizer" && onNavigateToMyEvents && (
            <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors" onClick={onNavigateToMyEvents} data-testid="button-my-events">
              <CalendarClock className="h-4 w-4 text-primary" /><span className="text-sm font-medium">My Events</span>
            </button>
          )}
          {onNavigateToHistory && (
            <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors" onClick={onNavigateToHistory} data-testid="button-history">
              <History className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Activity History</span>
            </button>
          )}
          {onNavigateToSettings && (
            <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors" onClick={onNavigateToSettings} data-testid="button-settings">
              <Settings className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Settings</span>
            </button>
          )}
          <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors text-destructive" onClick={() => logoutMutation.mutate()} data-testid="button-logout">
            <LogOut className="h-4 w-4" /><span className="text-sm font-medium">Log Out</span>
          </button>
        </Card>

        <div className="space-y-6">
          <div ref={roomsRef} className="scroll-mt-4">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5"><DoorOpen className="h-3.5 w-3.5 text-primary" />Favorite Rooms</h3>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{safeRooms.length}</span>
            </div>
            {loadingRooms ? <RoomCardSkeleton /> : favoriteRoomDetails.length > 0 ? (
              <div className="space-y-2" data-testid="list-favorite-rooms">
                {favoriteRoomDetails.map((room) => (
                  <RoomCard key={room.id} id={room.id} roomNumber={room.roomNumber} building={room.building} status={room.status} ratings={{ quietness: room.quietness, groupFriendly: room.groupFriendly, lighting: room.lighting }} distance={room.distance ?? undefined} isFavorited={favoriteRoomIds.has(room.id)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No Favorites" description="Add rooms to your favorites" />
            )}
          </div>

          <div ref={businessesRef} className="scroll-mt-4">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5"><Store className="h-3.5 w-3.5 text-primary" />Favorite Shops</h3>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{safeBusinesses.length}</span>
            </div>
            {loadingBusinesses ? <BusinessCardSkeleton /> : favoriteBusinessDetails.length > 0 ? (
              <div className="space-y-2" data-testid="list-favorite-businesses">
                {favoriteBusinessDetails.map((b) => (
                  <BusinessCard key={b.id} id={b.id} name={b.name} category={b.category} hours={b.hours} logo={b.logo ?? undefined} distance={b.distance ?? undefined} description={b.description ?? undefined} isFavorited={favoriteBusinessIds.has(b.id)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No Favorites" description="Add businesses to your favorites" />
            )}
          </div>

          <div ref={eventsRef} className="scroll-mt-4">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-primary" />Favorite Events</h3>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{safeEvents.length}</span>
            </div>
            {loadingEvents ? <EventCardSkeleton /> : favoriteEventDetails.length > 0 ? (
              <div className="space-y-2" data-testid="list-favorite-events">
                {favoriteEventDetails.map((e) => (
                  <EventCard key={e.id} id={e.id} title={e.title} organizer={e.organizer} date={e.date} time={e.time} location={e.location} attendees={e.attendees} category={e.category} image={e.image ?? undefined} isFavorited={favoriteEventIds.has(e.id)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No Favorites" description="Add events to your favorites" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
