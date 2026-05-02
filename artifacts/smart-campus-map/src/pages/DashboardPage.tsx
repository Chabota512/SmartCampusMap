import { Button } from "@/components/ui/button";
import { MapPin, DoorOpen, Store, Calendar, ChevronRight, Compass, Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { RoomCard } from "@/components/RoomCard";
import { BusinessCard } from "@/components/BusinessCard";
import { EventCard } from "@/components/EventCard";
import { RoomCardSkeleton } from "@/components/skeletons/RoomCardSkeleton";
import { BusinessCardSkeleton } from "@/components/skeletons/BusinessCardSkeleton";
import { EventCardSkeleton } from "@/components/skeletons/EventCardSkeleton";
import type { Room, Business, Event, User, DashboardStats, FavoriteRoom, FavoriteBusiness, FavoriteEvent } from "@/types/schema";
import { useMemo } from "react";

interface DashboardPageProps {
  onNavigateToMap: () => void;
  onNavigateToRooms: () => void;
  onNavigateToBusinesses: () => void;
  onNavigateToEvents: () => void;
}

function StatTile({ value, label, color, onClick }: { value: number; label: string; color: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex-1 rounded-2xl p-3 text-left bg-card border border-border active:scale-[0.97] transition-transform shadow-sm">
      <div className={`text-2xl font-black mb-0.5 ${color}`}>{value}</div>
      <div className="text-[11px] text-muted-foreground font-medium leading-tight">{label}</div>
    </button>
  );
}

function SectionHeader({ icon: Icon, iconColor, title, onSeeAll }: { icon: typeof DoorOpen; iconColor: string; title: string; onSeeAll: () => void }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <div className={`h-7 w-7 rounded-lg flex items-center justify-center ${iconColor}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <h2 className="text-sm font-bold">{title}</h2>
      </div>
      <button onClick={onSeeAll} className="flex items-center gap-0.5 text-xs text-primary font-semibold">
        See all <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function DashboardPage({ onNavigateToMap, onNavigateToRooms, onNavigateToBusinesses, onNavigateToEvents }: DashboardPageProps) {
  const { data: user } = useQuery<User | null>({ queryKey: ["/api/auth/user"] });
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({ queryKey: ["/api/dashboard/stats"] });
  const { data: rooms = [], isLoading: roomsLoading } = useQuery<Room[]>({ queryKey: ["/api/rooms"] });
  const { data: businesses = [], isLoading: businessesLoading } = useQuery<Business[]>({ queryKey: ["/api/businesses"] });
  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({ queryKey: ["/api/events"] });
  const { data: favoriteRooms = [] } = useQuery<FavoriteRoom[]>({ queryKey: ["/api/favorites/rooms"], retry: false });
  const { data: favoriteBusinesses = [] } = useQuery<FavoriteBusiness[]>({ queryKey: ["/api/favorites/businesses"], retry: false });
  const { data: favoriteEvents = [] } = useQuery<FavoriteEvent[]>({ queryKey: ["/api/favorites/events"], retry: false });

  const favoriteRoomIds = useMemo(() => new Set(favoriteRooms.map((r) => r.roomId)), [favoriteRooms]);
  const favoriteBusinessIds = useMemo(() => new Set(favoriteBusinesses.map((b) => b.businessId)), [favoriteBusinesses]);
  const favoriteEventIds = useMemo(() => new Set(favoriteEvents.map((e) => e.eventId)), [favoriteEvents]);

  const freeRooms = rooms.filter((r) => r.status === "free").slice(0, 3);
  const liveBusinesses = businesses.filter((b) => b.status === "live").slice(0, 3);
  const upcomingEvents = events.filter((e) => e.status === "live").slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user ? (user.firstName || user.email.split("@")[0]) : null;

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20 bg-background">
      <div className="bg-gradient-to-br from-primary via-primary/95 to-[hsl(158_64%_25%)] px-4 pt-10 pb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 -translate-y-12 translate-x-8" />
        <div className="relative z-10 flex items-start justify-between mb-5">
          <div>
            <p className="text-white/70 text-xs mb-0.5">{greeting} 👋</p>
            <h1 className="text-xl font-bold text-white">
              {firstName ? `Hey, ${firstName}!` : "Welcome to CBU"}
            </h1>
            <p className="text-white/60 text-xs mt-0.5">Copperbelt University</p>
          </div>
          <button onClick={onNavigateToMap} className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
            <Compass className="h-5 w-5 text-white" />
          </button>
        </div>

        <div className="flex gap-2">
          {statsLoading ? (
            <>
              <div className="flex-1 h-16 rounded-2xl bg-white/10 animate-pulse" />
              <div className="flex-1 h-16 rounded-2xl bg-white/10 animate-pulse" />
              <div className="flex-1 h-16 rounded-2xl bg-white/10 animate-pulse" />
            </>
          ) : (
            <>
              <StatTile value={stats?.freeRooms ?? 0} label="Free rooms" color="text-emerald-600" onClick={onNavigateToRooms} />
              <StatTile value={stats?.liveBusinesses ?? 0} label="Businesses" color="text-amber-500" onClick={onNavigateToBusinesses} />
              <StatTile value={stats?.liveEvents ?? 0} label="Events" color="text-violet-600" onClick={onNavigateToEvents} />
            </>
          )}
        </div>
      </div>

      <div className="p-4 space-y-6">
        <section>
          <SectionHeader icon={DoorOpen} iconColor="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" title="Available Rooms" onSeeAll={onNavigateToRooms} />
          <div className="space-y-2">
            {roomsLoading ? (
              <><RoomCardSkeleton /><RoomCardSkeleton /></>
            ) : freeRooms.length > 0 ? (
              freeRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  id={room.id}
                  roomNumber={room.roomNumber}
                  building={room.building}
                  status={room.status}
                  ratings={{ quietness: room.quietness, groupFriendly: room.groupFriendly, lighting: room.lighting }}
                  distance={room.distance ?? undefined}
                  isFavorited={favoriteRoomIds.has(room.id)}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center rounded-2xl border border-dashed border-border bg-muted/30">
                <DoorOpen className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">No free rooms right now</p>
                <p className="text-xs text-muted-foreground/60 mt-0.5">Check back later or browse all rooms</p>
              </div>
            )}
          </div>
        </section>

        <section>
          <SectionHeader icon={Store} iconColor="bg-amber-100 dark:bg-amber-900/30 text-amber-600" title="Campus Businesses" onSeeAll={onNavigateToBusinesses} />
          <div className="space-y-2">
            {businessesLoading ? (
              <><BusinessCardSkeleton /><BusinessCardSkeleton /></>
            ) : liveBusinesses.length > 0 ? (
              liveBusinesses.map((business) => (
                <BusinessCard
                  key={business.id}
                  id={business.id}
                  name={business.name}
                  category={business.category}
                  hours={business.hours}
                  logo={business.logo ?? undefined}
                  distance={business.distance ?? undefined}
                  description={business.description ?? undefined}
                  isFavorited={favoriteBusinessIds.has(business.id)}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center rounded-2xl border border-dashed border-border bg-muted/30">
                <Store className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">No businesses listed yet</p>
              </div>
            )}
          </div>
        </section>

        <section>
          <SectionHeader icon={Calendar} iconColor="bg-violet-100 dark:bg-violet-900/30 text-violet-600" title="Upcoming Events" onSeeAll={onNavigateToEvents} />
          <div className="space-y-2">
            {eventsLoading ? (
              <><EventCardSkeleton /><EventCardSkeleton /></>
            ) : upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <EventCard
                  key={event.id}
                  id={event.id}
                  title={event.title}
                  organizer={event.organizer}
                  date={event.date}
                  time={event.time}
                  location={event.location}
                  attendees={event.attendees}
                  category={event.category}
                  image={event.image ?? undefined}
                  isFavorited={favoriteEventIds.has(event.id)}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center rounded-2xl border border-dashed border-border bg-muted/30">
                <Calendar className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">No events coming up</p>
                <p className="text-xs text-muted-foreground/60 mt-0.5">Check back or browse all events</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
