import { RoomCard } from "@/components/RoomCard";
import { SearchBar } from "@/components/SearchBar";
import { RoomRatingDialog } from "@/components/RoomRatingDialog";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { useState, useMemo } from "react";
import { RoomCardSkeleton } from "@/components/skeletons/RoomCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { DoorOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Room, FavoriteRoom } from "@/types/schema";
import { cn } from "@/lib/utils";

export default function RoomsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<{ id: string; roomNumber: string; building: string } | null>(null);
  const [navigationDestination, setNavigationDestination] = useState<{ name: string; type: string } | null>(null);

  const { data: rooms = [], isLoading } = useQuery<Room[]>({ queryKey: ["/api/rooms"] });
  const { data: favoriteRooms } = useQuery<FavoriteRoom[]>({ queryKey: ["/api/favorites/rooms"], retry: false });
  const favoriteRoomIds = useMemo(() => new Set((favoriteRooms ?? []).map((r) => r.roomId)), [favoriteRooms]);

  const recordVisit = async (roomId: string) => {
    try { await apiRequest("POST", "/api/history", { itemType: "room", itemId: roomId }); } catch { /* silent */ }
  };

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = room.roomNumber.toLowerCase().includes(searchQuery.toLowerCase()) || room.building.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || room.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const counts = useMemo(() => ({
    all: rooms.length,
    free: rooms.filter(r => r.status === "free").length,
    occupied: rooms.filter(r => r.status === "occupied").length,
    unknown: rooms.filter(r => r.status === "unknown").length,
  }), [rooms]);

  const handleRateRoom = (room: Room) => {
    setSelectedRoom({ id: room.id, roomNumber: room.roomNumber, building: room.building });
    setRatingDialogOpen(true);
    recordVisit(room.id);
  };

  const handleNavigate = (room: Room) => {
    setNavigationDestination({ name: `${room.roomNumber} - ${room.building}`, type: "room" });
    setDirectionsOpen(true);
    recordVisit(room.id);
  };

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "free", label: "Free", count: counts.free, dotColor: "bg-emerald-500" },
    { id: "occupied", label: "In Use", count: counts.occupied, dotColor: "bg-red-500" },
    { id: "unknown", label: "Unknown", count: counts.unknown, dotColor: "bg-gray-400" },
  ];

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="px-4 pt-5 pb-3 border-b border-border bg-background">
        <h1 className="text-xl font-bold mb-3">Study Rooms</h1>
        <SearchBar onSearch={setSearchQuery} placeholder="Search by room or building..." />
        <div className="flex gap-1.5 mt-3 overflow-x-auto no-scrollbar pb-0.5">
          {tabs.map(({ id, label, count, dotColor }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                "flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors",
                activeTab === id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
              data-testid={`tab-${id}-rooms`}
            >
              {dotColor && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
              {label}
              <span className={cn("text-[10px]", activeTab === id ? "text-primary-foreground/70" : "text-muted-foreground/60")}>
                {count}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 pb-20">
        {isLoading ? (
          [...Array(6)].map((_, i) => <RoomCardSkeleton key={i} />)
        ) : filteredRooms.length > 0 ? (
          filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              id={room.id}
              roomNumber={room.roomNumber}
              building={room.building}
              status={room.status}
              ratings={{ quietness: room.quietness, groupFriendly: room.groupFriendly, lighting: room.lighting }}
              distance={room.distance ?? undefined}
              isFavorited={favoriteRoomIds.has(room.id)}
              onNavigate={() => handleNavigate(room)}
              onRate={() => handleRateRoom(room)}
            />
          ))
        ) : (
          <EmptyState icon={DoorOpen} title="No Rooms Found" description="Try adjusting your filters or search term" action={{ label: "Clear Filters", onClick: () => { setSearchQuery(""); setActiveTab("all"); } }} />
        )}
      </div>
      {selectedRoom && (
        <RoomRatingDialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen} roomId={selectedRoom.id} roomNumber={selectedRoom.roomNumber} building={selectedRoom.building} />
      )}
      <DirectionsPanel open={directionsOpen} onOpenChange={setDirectionsOpen} destination={navigationDestination} />
    </div>
  );
}
