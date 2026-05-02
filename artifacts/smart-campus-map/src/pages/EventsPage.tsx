import { EventCard } from "@/components/EventCard";
import { SearchBar } from "@/components/SearchBar";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { useState, useMemo } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventCardSkeleton } from "@/components/skeletons/EventCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Event, FavoriteEvent } from "@/types/schema";

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [navigationDestination, setNavigationDestination] = useState<{ name: string; type: string } | null>(null);

  const { data: events = [], isLoading } = useQuery<Event[]>({ queryKey: ["/api/events"] });
  const { data: favoriteEvents = [] } = useQuery<FavoriteEvent[]>({ queryKey: ["/api/favorites/events"], retry: false });
  const favoriteEventIds = useMemo(() => new Set(favoriteEvents.map((e) => e.eventId)), [favoriteEvents]);

  const categories = useMemo(() => {
    const cats = new Set(events.map((e) => e.category));
    return Array.from(cats);
  }, [events]);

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
    <div className="h-full flex flex-col">
      <div className="p-3 space-y-2 border-b bg-background">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-serif font-bold whitespace-nowrap">Events</h1>
          <div className="flex-1 min-w-0">
            <SearchBar onSearch={setSearchQuery} placeholder="Search events..." />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-8 flex w-max gap-1">
              <TabsTrigger value="all" className="text-xs px-3 py-1" data-testid="tab-all-events">All</TabsTrigger>
              {categories.slice(0, 5).map((cat) => (
                <TabsTrigger key={cat} value={cat} className="text-xs px-3 py-1">{cat}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-20">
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
