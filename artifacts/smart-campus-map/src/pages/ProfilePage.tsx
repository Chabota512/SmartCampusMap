import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Heart, Settings, LogOut, DoorOpen, Store, Calendar, Bell, History, Shield, Briefcase, CalendarClock, ChevronRight } from "lucide-react";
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
        <div
          className="h-20 w-20 rounded-full flex items-center justify-center"
          style={{ background: "rgba(16,185,129,0.1)" }}
        >
          <User className="h-10 w-10" style={{ color: "hsl(158 64% 35%)" }} />
        </div>
        <div>
          <h2 className="text-lg font-bold mb-1">Sign in to view your profile</h2>
          <p className="text-sm text-muted-foreground">Create an account or sign in to save favorites, track history, and more.</p>
        </div>
      </div>
    );
  }

  const displayName = user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : "CBU Student";
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}` || "CB";
  const roleLabel = user.role.replace("_", " ");

  const menuItems = [
    ...(user.role === "admin" && onNavigateToAdmin ? [{ icon: Shield, label: "Admin Panel", onClick: onNavigateToAdmin, testId: "button-admin-panel", color: "text-primary" }] : []),
    ...(user.role === "business_owner" && onNavigateToMyBusiness ? [{ icon: Briefcase, label: "My Business", onClick: onNavigateToMyBusiness, testId: "button-my-business", color: "text-primary" }] : []),
    ...(user.role === "event_organizer" && onNavigateToMyEvents ? [{ icon: CalendarClock, label: "My Events", onClick: onNavigateToMyEvents, testId: "button-my-events", color: "text-primary" }] : []),
    ...(onNavigateToHistory ? [{ icon: History, label: "Activity History", onClick: onNavigateToHistory, testId: "button-history", color: "text-primary" }] : []),
    ...(onNavigateToSettings ? [{ icon: Settings, label: "Settings", onClick: onNavigateToSettings, testId: "button-settings", color: "text-primary" }] : []),
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20 bg-background">
      {/* Hero */}
      <div
        className="relative overflow-hidden px-4 pt-6 pb-5 flex-shrink-0"
        style={{ background: "linear-gradient(145deg, hsl(158 64% 28%) 0%, hsl(158 64% 18%) 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute rounded-full pointer-events-none" style={{ width: 260, height: 260, top: -90, right: -80, background: "rgba(255,255,255,0.05)" }} />
        <div className="absolute rounded-full pointer-events-none" style={{ width: 130, height: 130, bottom: -50, left: -35, background: "rgba(255,255,255,0.04)" }} />

        {/* Avatar + name */}
        <div className="relative z-10 flex items-center gap-4 mb-5">
          <Avatar className="h-16 w-16 border-2 shadow-lg" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
            {user.profileImageUrl && <AvatarImage src={user.profileImageUrl} alt={displayName} />}
            <AvatarFallback className="text-xl font-bold" style={{ background: "rgba(255,255,255,0.2)", color: "white" }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-extrabold text-white truncate" data-testid="text-username">{displayName}</h2>
            <p className="text-white/60 text-xs truncate mt-0.5">{user.email}</p>
            <div
              className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize"
              style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)" }}
            >
              {roleLabel}
            </div>
          </div>
        </div>

        {/* Favorites stat tiles */}
        <div className="relative z-10 flex gap-2">
          <button
            className="flex-1 rounded-xl p-2.5 text-center bg-white/10 active:bg-white/15 transition-colors"
            onClick={() => roomsRef.current?.scrollIntoView({ behavior: "smooth" })}
            data-testid="stat-favorite-rooms"
          >
            <div className="h-6 w-6 rounded-lg flex items-center justify-center mb-1.5 mx-auto" style={{ background: "rgba(16,185,129,0.25)" }}>
              <DoorOpen className="h-3.5 w-3.5" style={{ color: "#34d399" }} />
            </div>
            <div className="text-xl font-black text-white leading-none" data-testid="text-favorite-rooms-count">{safeRooms.length}</div>
            <div className="text-[10px] text-white/60 font-medium mt-0.5">Rooms</div>
          </button>
          <button
            className="flex-1 rounded-xl p-2.5 text-center bg-white/10 active:bg-white/15 transition-colors"
            onClick={() => businessesRef.current?.scrollIntoView({ behavior: "smooth" })}
            data-testid="stat-favorite-businesses"
          >
            <div className="h-6 w-6 rounded-lg flex items-center justify-center mb-1.5 mx-auto" style={{ background: "rgba(245,158,11,0.25)" }}>
              <Store className="h-3.5 w-3.5" style={{ color: "#fbbf24" }} />
            </div>
            <div className="text-xl font-black text-white leading-none" data-testid="text-favorite-businesses-count">{safeBusinesses.length}</div>
            <div className="text-[10px] text-white/60 font-medium mt-0.5">Shops</div>
          </button>
          <button
            className="flex-1 rounded-xl p-2.5 text-center bg-white/10 active:bg-white/15 transition-colors"
            onClick={() => eventsRef.current?.scrollIntoView({ behavior: "smooth" })}
            data-testid="stat-favorite-events"
          >
            <div className="h-6 w-6 rounded-lg flex items-center justify-center mb-1.5 mx-auto" style={{ background: "rgba(139,92,246,0.25)" }}>
              <Calendar className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} />
            </div>
            <div className="text-xl font-black text-white leading-none" data-testid="text-favorite-events-count">{safeEvents.length}</div>
            <div className="text-[10px] text-white/60 font-medium mt-0.5">Events</div>
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Menu */}
        {menuItems.length > 0 && (
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            {menuItems.map(({ icon: Icon, label, onClick, testId, color }, idx) => (
              <button
                key={label}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/50 transition-colors ${idx > 0 ? "border-t border-border" : ""}`}
                onClick={onClick}
                data-testid={testId}
              >
                <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-primary/8 flex-shrink-0">
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <span className="text-sm font-medium flex-1">{label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
              </button>
            ))}
          </div>
        )}

        {/* Sign out */}
        <div className="rounded-2xl bg-card border border-border overflow-hidden">
          <button
            className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/50 transition-colors text-destructive"
            onClick={() => logoutMutation.mutate()}
            data-testid="button-logout"
          >
            <div className="h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(239,68,68,0.08)" }}>
              <LogOut className="h-4 w-4 text-destructive" />
            </div>
            <span className="text-sm font-medium flex-1">Log Out</span>
          </button>
        </div>

        {/* Favourites sections */}
        <div className="space-y-5 pb-4">
          {/* Favourite Rooms */}
          <div ref={roomsRef} className="scroll-mt-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(16,185,129,0.12)" }}>
                  <DoorOpen className="h-4 w-4" style={{ color: "#10b981" }} />
                </div>
                <h3 className="text-sm font-bold">Favourite Rooms</h3>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{safeRooms.length}</span>
            </div>
            {loadingRooms ? <RoomCardSkeleton /> : favoriteRoomDetails.length > 0 ? (
              <div className="space-y-2" data-testid="list-favorite-rooms">
                {favoriteRoomDetails.map((room) => (
                  <RoomCard key={room.id} id={room.id} roomNumber={room.roomNumber} building={room.building} status={room.status} ratings={{ quietness: room.quietness, groupFriendly: room.groupFriendly, lighting: room.lighting }} distance={room.distance ?? undefined} isFavorited={favoriteRoomIds.has(room.id)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No Favourite Rooms" description="Tap the heart on any room to save it here" />
            )}
          </div>

          {/* Favourite Shops */}
          <div ref={businessesRef} className="scroll-mt-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(245,158,11,0.12)" }}>
                  <Store className="h-4 w-4" style={{ color: "#f59e0b" }} />
                </div>
                <h3 className="text-sm font-bold">Favourite Shops</h3>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{safeBusinesses.length}</span>
            </div>
            {loadingBusinesses ? <BusinessCardSkeleton /> : favoriteBusinessDetails.length > 0 ? (
              <div className="space-y-2" data-testid="list-favorite-businesses">
                {favoriteBusinessDetails.map((b) => (
                  <BusinessCard key={b.id} id={b.id} name={b.name} category={b.category} hours={b.hours} logo={b.logo ?? undefined} distance={b.distance ?? undefined} description={b.description ?? undefined} isFavorited={favoriteBusinessIds.has(b.id)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No Favourite Shops" description="Tap the heart on any business to save it here" />
            )}
          </div>

          {/* Favourite Events */}
          <div ref={eventsRef} className="scroll-mt-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,0.12)" }}>
                  <Calendar className="h-4 w-4" style={{ color: "#8b5cf6" }} />
                </div>
                <h3 className="text-sm font-bold">Favourite Events</h3>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{safeEvents.length}</span>
            </div>
            {loadingEvents ? <EventCardSkeleton /> : favoriteEventDetails.length > 0 ? (
              <div className="space-y-2" data-testid="list-favorite-events">
                {favoriteEventDetails.map((e) => (
                  <EventCard key={e.id} id={e.id} title={e.title} organizer={e.organizer} date={e.date} time={e.time} location={e.location} attendees={e.attendees} category={e.category} image={e.image ?? undefined} isFavorited={favoriteEventIds.has(e.id)} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Heart} title="No Favourite Events" description="Tap the heart on any event to save it here" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
