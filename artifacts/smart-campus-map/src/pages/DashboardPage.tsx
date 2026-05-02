import { DoorOpen, Store, Calendar, ChevronRight, Compass, Navigation2, Zap } from "lucide-react";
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

function QuickStatCard({
  value,
  label,
  icon: Icon,
  iconColor,
  iconBg,
  onClick,
}: {
  value: number;
  label: string;
  icon: typeof DoorOpen;
  iconColor: string;
  iconBg: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 rounded-2xl p-3.5 text-left bg-card border border-border active:scale-[0.97] transition-transform"
    >
      <div
        className="h-8 w-8 rounded-xl flex items-center justify-center mb-2"
        style={{ background: iconBg }}
      >
        <Icon className="h-4 w-4" style={{ color: iconColor }} />
      </div>
      <div className="text-2xl font-black leading-none mb-0.5">{value}</div>
      <div className="text-[11px] text-muted-foreground font-medium">{label}</div>
    </button>
  );
}

function SectionHeader({
  icon: Icon,
  iconColor,
  iconBg,
  title,
  onSeeAll,
}: {
  icon: typeof DoorOpen;
  iconColor: string;
  iconBg: string;
  title: string;
  onSeeAll: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2.5">
        <div
          className="h-8 w-8 rounded-xl flex items-center justify-center"
          style={{ background: iconBg }}
        >
          <Icon className="h-4 w-4" style={{ color: iconColor }} />
        </div>
        <h2 className="text-sm font-bold">{title}</h2>
      </div>
      <button
        onClick={onSeeAll}
        className="flex items-center gap-0.5 text-xs text-primary font-semibold"
      >
        See all <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function EmptySection({ icon: Icon, text }: { icon: typeof DoorOpen; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-7 text-center rounded-2xl border border-dashed border-border bg-muted/20">
      <Icon className="h-7 w-7 text-muted-foreground/30 mb-2" />
      <p className="text-xs text-muted-foreground">{text}</p>
    </div>
  );
}

export default function DashboardPage({
  onNavigateToMap,
  onNavigateToRooms,
  onNavigateToBusinesses,
  onNavigateToEvents,
}: DashboardPageProps) {
  const { data: user } = useQuery<User | null>({ queryKey: ["/api/auth/user"] });
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });
  const { data: rooms = [], isLoading: roomsLoading } = useQuery<Room[]>({
    queryKey: ["/api/rooms"],
  });
  const { data: businesses = [], isLoading: businessesLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });
  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });
  const { data: favoriteRooms } = useQuery<FavoriteRoom[]>({
    queryKey: ["/api/favorites/rooms"],
    retry: false,
  });
  const { data: favoriteBusinesses } = useQuery<FavoriteBusiness[]>({
    queryKey: ["/api/favorites/businesses"],
    retry: false,
  });
  const { data: favoriteEvents } = useQuery<FavoriteEvent[]>({
    queryKey: ["/api/favorites/events"],
    retry: false,
  });

  const favoriteRoomIds = useMemo(
    () => new Set((favoriteRooms ?? []).map((r) => r.roomId)),
    [favoriteRooms]
  );
  const favoriteBusinessIds = useMemo(
    () => new Set((favoriteBusinesses ?? []).map((b) => b.businessId)),
    [favoriteBusinesses]
  );
  const favoriteEventIds = useMemo(
    () => new Set((favoriteEvents ?? []).map((e) => e.eventId)),
    [favoriteEvents]
  );

  const freeRooms = rooms.filter((r) => r.status === "free").slice(0, 3);
  const liveBusinesses = businesses.filter((b) => b.status === "live").slice(0, 3);
  const upcomingEvents = events.filter((e) => e.status === "live").slice(0, 3);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user ? user.firstName || user.email.split("@")[0] : null;

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24 bg-background">
      {/* Hero header */}
      <div
        className="relative overflow-hidden px-5 pt-10 pb-6"
        style={{
          background:
            "linear-gradient(145deg, hsl(158 64% 28%) 0%, hsl(158 64% 18%) 100%)",
        }}
      >
        {/* Decorative bubbles */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: 220,
            height: 220,
            top: -60,
            right: -60,
            background: "rgba(255,255,255,0.05)",
          }}
        />
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: 120,
            height: 120,
            bottom: -30,
            left: -20,
            background: "rgba(255,255,255,0.04)",
          }}
        />

        {/* Greeting row */}
        <div className="relative z-10 flex items-start justify-between mb-5">
          <div>
            <p className="text-white/60 text-xs mb-0.5">{greeting} 👋</p>
            <h1 className="text-xl font-extrabold text-white leading-tight">
              {firstName ? `Hey, ${firstName}!` : "Welcome to CBU"}
            </h1>
            <p className="text-white/50 text-xs mt-0.5">Copperbelt University</p>
          </div>
          <button
            onClick={onNavigateToMap}
            className="h-10 w-10 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.13)" }}
          >
            <Compass className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Quick-action row */}
        <div className="relative z-10 flex gap-2 mb-5">
          <button
            onClick={onNavigateToMap}
            className="flex-1 flex items-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold text-white"
            style={{ background: "rgba(255,255,255,0.12)" }}
          >
            <Navigation2 className="h-4 w-4 opacity-80" />
            Open map
          </button>
          <button
            onClick={onNavigateToEvents}
            className="flex-1 flex items-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold text-white"
            style={{ background: "rgba(255,255,255,0.12)" }}
          >
            <Zap className="h-4 w-4 opacity-80" />
            Today's events
          </button>
        </div>

        {/* Stat tiles */}
        <div className="relative z-10 flex gap-2">
          {statsLoading ? (
            <>
              <div className="flex-1 h-20 rounded-2xl bg-white/10 animate-pulse" />
              <div className="flex-1 h-20 rounded-2xl bg-white/10 animate-pulse" />
              <div className="flex-1 h-20 rounded-2xl bg-white/10 animate-pulse" />
            </>
          ) : (
            <>
              <QuickStatCard
                value={stats?.freeRooms ?? 0}
                label="Free rooms"
                icon={DoorOpen}
                iconColor="#10b981"
                iconBg="rgba(16,185,129,0.15)"
                onClick={onNavigateToRooms}
              />
              <QuickStatCard
                value={stats?.liveBusinesses ?? 0}
                label="Businesses"
                icon={Store}
                iconColor="#f59e0b"
                iconBg="rgba(245,158,11,0.15)"
                onClick={onNavigateToBusinesses}
              />
              <QuickStatCard
                value={stats?.liveEvents ?? 0}
                label="Events"
                icon={Calendar}
                iconColor="#8b5cf6"
                iconBg="rgba(139,92,246,0.15)"
                onClick={onNavigateToEvents}
              />
            </>
          )}
        </div>
      </div>

      {/* Content sections */}
      <div className="px-4 pt-5 space-y-7">
        {/* Rooms */}
        <section>
          <SectionHeader
            icon={DoorOpen}
            iconColor="#10b981"
            iconBg="rgba(16,185,129,0.12)"
            title="Available Rooms"
            onSeeAll={onNavigateToRooms}
          />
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
                  ratings={{
                    quietness: room.quietness,
                    groupFriendly: room.groupFriendly,
                    lighting: room.lighting,
                  }}
                  distance={room.distance ?? undefined}
                  isFavorited={favoriteRoomIds.has(room.id)}
                />
              ))
            ) : (
              <EmptySection icon={DoorOpen} text="No free rooms right now — check back later" />
            )}
          </div>
        </section>

        {/* Businesses */}
        <section>
          <SectionHeader
            icon={Store}
            iconColor="#f59e0b"
            iconBg="rgba(245,158,11,0.12)"
            title="Campus Businesses"
            onSeeAll={onNavigateToBusinesses}
          />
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
              <EmptySection icon={Store} text="No businesses listed yet" />
            )}
          </div>
        </section>

        {/* Events */}
        <section>
          <SectionHeader
            icon={Calendar}
            iconColor="#8b5cf6"
            iconBg="rgba(139,92,246,0.12)"
            title="Upcoming Events"
            onSeeAll={onNavigateToEvents}
          />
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
              <EmptySection icon={Calendar} text="No events coming up — check back soon" />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
