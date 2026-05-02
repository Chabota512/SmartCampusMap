import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, DoorOpen, Store, Calendar, Navigation, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { RoomCard } from "@/components/RoomCard";
import { BusinessCard } from "@/components/BusinessCard";
import { EventCard } from "@/components/EventCard";
import { RoomCardSkeleton } from "@/components/skeletons/RoomCardSkeleton";
import { BusinessCardSkeleton } from "@/components/skeletons/BusinessCardSkeleton";
import { EventCardSkeleton } from "@/components/skeletons/EventCardSkeleton";
import { StatsCardSkeleton } from "@/components/skeletons/StatsCardSkeleton";
import type { Room, Business, Event, User, DashboardStats, FavoriteRoom, FavoriteBusiness, FavoriteEvent } from "@/types/schema";
import { useMemo } from "react";

interface DashboardPageProps {
  onNavigateToMap: () => void;
  onNavigateToRooms: () => void;
  onNavigateToBusinesses: () => void;
  onNavigateToEvents: () => void;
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

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20">
      <div className="p-3 bg-gradient-to-br from-primary/10 via-background to-secondary/5">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-lg font-serif font-bold">
              {user ? `Welcome back, ${user.firstName || user.email.split("@")[0]}!` : "Welcome to CBU Navigator"}
            </h1>
            <p className="text-xs text-muted-foreground">Copperbelt University</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onNavigateToMap} className="gap-1 text-primary">
            <MapPin className="h-4 w-4" />
            <span className="text-xs">Map</span>
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {statsLoading ? (
            <>
              <StatsCardSkeleton />
              <StatsCardSkeleton />
              <StatsCardSkeleton />
            </>
          ) : (
            <>
              <Card className="aspect-square flex flex-col items-center justify-center p-1 text-center shadow-sm cursor-pointer hover-elevate active-elevate-2" onClick={onNavigateToRooms} data-testid="stat-available-rooms">
                <div className="text-xl font-bold text-primary leading-none">{stats?.freeRooms ?? 0}</div>
                <div className="text-[10px] text-muted-foreground mt-1 leading-tight px-1">Available Rooms</div>
              </Card>
              <Card className="aspect-square flex flex-col items-center justify-center p-1 text-center shadow-sm cursor-pointer hover-elevate active-elevate-2" onClick={onNavigateToBusinesses} data-testid="stat-businesses">
                <div className="text-xl font-bold text-secondary leading-none">{stats?.liveBusinesses ?? 0}</div>
                <div className="text-[10px] text-muted-foreground mt-1 leading-tight px-1">Nearby Businesses</div>
              </Card>
              <Card className="aspect-square flex flex-col items-center justify-center p-1 text-center shadow-sm cursor-pointer hover-elevate active-elevate-2" onClick={onNavigateToEvents} data-testid="stat-events">
                <div className="text-xl font-bold text-chart-3 leading-none">{stats?.liveEvents ?? 0}</div>
                <div className="text-[10px] text-muted-foreground mt-1 leading-tight px-1">Upcoming Events</div>
              </Card>
            </>
          )}
        </div>
      </div>

      <div className="p-3 space-y-4">
        <section>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <DoorOpen className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold">Available Rooms</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onNavigateToRooms} className="text-xs text-primary h-7 gap-0.5">
              See all <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {roomsLoading ? (
              <>
                <RoomCardSkeleton />
                <RoomCardSkeleton />
              </>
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
              <p className="text-xs text-muted-foreground italic">No free rooms currently.</p>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-secondary" />
              <h2 className="text-sm font-bold">Campus Businesses</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onNavigateToBusinesses} className="text-xs text-primary h-7 gap-0.5">
              See all <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {businessesLoading ? (
              <>
                <BusinessCardSkeleton />
                <BusinessCardSkeleton />
              </>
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
              <p className="text-xs text-muted-foreground italic">No businesses listed yet.</p>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-chart-3" />
              <h2 className="text-sm font-bold">Upcoming Events</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onNavigateToEvents} className="text-xs text-primary h-7 gap-0.5">
              See all <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {eventsLoading ? (
              <>
                <EventCardSkeleton />
                <EventCardSkeleton />
              </>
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
              <p className="text-xs text-muted-foreground italic">No upcoming events.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
