import { EventCard } from "@/components/EventCard";
import { SearchBar } from "@/components/SearchBar";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { useState, useMemo } from "react";
import { EventCardSkeleton } from "@/components/skeletons/EventCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Event, FavoriteEvent } from "@/types/schema";
import { cn } from "@/lib/utils";

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [navigationDestination, setNavigationDestination] = useState<{ name: string; type: string } | null>(null);

  const { data: events = [], isLoading } = useQuery<Event[]>({ queryKey: ["/api/events"] });
  const { data: favoriteEvents } = useQuery<FavoriteEvent[]>({ queryKey: ["/api/favorites/events"], retry: false });
  const favoriteEventIds = useMemo(() => new Set((favoriteEvents ?? []).map((e) => e.eventId)), [favoriteEvents]);

  const categories = useMemo(() => Array.from(new Set(events.map((e) => e.category))), [events]);
  const liveEvents = events.filter((e) => e.status === "live");

  const filteredEvents = liveEvents.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || event.category === activeTab;
    return matchesSearch && matchesTab;
  });

  const handleNavigate = (event: Event) => {
    setNavigationDestination({ name: event.location, type: "event" });
    setDirectionsOpen(true);
  };

  // Next upcoming event date for hero subtitle
  const nextEvent = liveEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
  const nextDateLabel = nextEvent
    ? new Date(nextEvent.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
    : null;

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Hero */}
      <div
        className="relative overflow-hidden px-4 pt-5 pb-4 flex-shrink-0"
        style={{ background: "linear-gradient(145deg, hsl(158 64% 28%) 0%, hsl(158 64% 18%) 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute rounded-full pointer-events-none" style={{ width: 220, height: 220, top: -70, right: -50, background: "rgba(255,255,255,0.05)" }} />
        <div className="absolute rounded-full pointer-events-none" style={{ width: 110, height: 110, bottom: -40, left: -25, background: "rgba(255,255,255,0.04)" }} />

        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-white/60 text-[11px] font-medium uppercase tracking-widest mb-0.5">Copperbelt University</p>
            <h1 className="text-2xl font-extrabold text-white leading-tight">Events</h1>
            <p className="text-white/55 text-xs mt-1">
              {nextDateLabel ? `Next event: ${nextDateLabel}` : "Workshops, talks & competitions"}
            </p>
          </div>
          {/* Upcoming count badge */}
          <div className="flex-shrink-0 rounded-xl px-3 py-2 text-center bg-white/10 mt-1">
            {isLoading ? (
              <div className="h-6 w-8 rounded bg-white/20 animate-pulse mx-auto mb-1" />
            ) : (
              <div className="text-2xl font-black text-white leading-none">{liveEvents.length}</div>
            )}
            <div className="text-[10px] text-white/60 font-medium mt-0.5">Upcoming</div>
          </div>
        </div>
      </div>

      {/* Search + filters */}
      <div className="px-4 pt-3 pb-2 border-b border-border bg-background flex-shrink-0">
        <SearchBar onSearch={setSearchQuery} placeholder="Search events..." />
        <div className="flex gap-1.5 mt-2.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "flex items-center gap-1 px-3 h-8 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors",
              activeTab === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
            data-testid="tab-all-events"
          >
            All events
            <span className={cn("text-[10px]", activeTab === "all" ? "text-primary-foreground/70" : "text-muted-foreground/60")}>
              {liveEvents.length}
            </span>
          </button>
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={cn(
                "px-3 h-8 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors capitalize",
                activeTab === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 pb-20">
        {isLoading ? (
          [...Array(4)].map((_, i) => <EventCardSkeleton key={i} />)
        ) : filteredEvents.length > 0 ? (
          filteredEvents.map((event) => (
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
              onNavigate={() => handleNavigate(event)}
            />
          ))
        ) : (
          <EmptyState icon={Calendar} title="No Events Found" description="Try adjusting your search or check back later" action={{ label: "Clear Search", onClick: () => { setSearchQuery(""); setActiveTab("all"); } }} />
        )}
      </div>

      <DirectionsPanel open={directionsOpen} onOpenChange={setDirectionsOpen} destination={navigationDestination} />
    </div>
  );
}
