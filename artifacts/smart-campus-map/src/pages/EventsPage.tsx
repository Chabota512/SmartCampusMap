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

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="px-4 pt-5 pb-3 border-b border-border bg-background">
        <h1 className="text-xl font-bold mb-3">Events</h1>
        <SearchBar onSearch={setSearchQuery} placeholder="Search events..." />
        <div className="flex gap-1.5 mt-3 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "px-3 h-8 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors",
              activeTab === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
            data-testid="tab-all-events"
          >
            All events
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
