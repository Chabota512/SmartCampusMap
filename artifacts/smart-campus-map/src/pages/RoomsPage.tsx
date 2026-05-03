import { RoomCard } from "@/components/RoomCard";
import { SearchBar } from "@/components/SearchBar";
import { RoomRatingDialog } from "@/components/RoomRatingDialog";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { useState, useMemo } from "react";
import { RoomCardSkeleton } from "@/components/skeletons/RoomCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { DoorOpen, CheckCircle2, XCircle, HelpCircle } from "lucide-react";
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
    { id: "free", label: "Free", count: counts.free, dotColor: "bg-emerald-400" },
    { id: "occupied", label: "In Use", count: counts.occupied, dotColor: "bg-red-400" },
    { id: "unknown", label: "Unknown", count: counts.unknown, dotColor: "bg-gray-400" },
  ];

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Hero */}
      <div
        className="relative overflow-hidden px-4 pt-5 pb-4 flex-shrink-0"
        style={{ background: "linear-gradient(145deg, hsl(158 64% 28%) 0%, hsl(158 64% 18%) 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute rounded-full pointer-events-none" style={{ width: 220, height: 220, top: -70, right: -60, background: "rgba(255,255,255,0.05)" }} />
        <div className="absolute rounded-full pointer-events-none" style={{ width: 120, height: 120, bottom: -40, left: -30, background: "rgba(255,255,255,0.04)" }} />

        {/* Title */}
        <div className="relative z-10 mb-4">
          <p className="text-white/60 text-[11px] font-medium uppercase tracking-widest mb-0.5">Copperbelt University</p>
          <h1 className="text-2xl font-extrabold text-white leading-tight">
            Study Rooms
          </h1>
          <p className="text-white/55 text-xs mt-1">Find and rate available study spaces</p>
        </div>

        {/* Stat tiles */}
        <div className="relative z-10 flex gap-2">
          {isLoading ? (
            <>
              <div className="flex-1 h-16 rounded-xl bg-white/10 animate-pulse" />
              <div className="flex-1 h-16 rounded-xl bg-white/10 animate-pulse" />
              <div className="flex-1 h-16 rounded-xl bg-white/10 animate-pulse" />
            </>
          ) : (
            <>
              {/* Free */}
              <button
                onClick={() => setActiveTab("free")}
                className="flex-1 rounded-xl p-2.5 text-left bg-white/10 active:bg-white/15 transition-colors"
              >
                <div className="h-6 w-6 rounded-lg flex items-center justify-center mb-1.5" style={{ background: "rgba(16,185,129,0.25)" }}>
                  <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#34d399" }} />
                </div>
                <div className="text-xl font-black text-white leading-none mb-0.5">{counts.free}</div>
                <div className="text-[10px] text-white/60 font-medium">Free</div>
              </button>
              {/* In Use */}
              <button
                onClick={() => setActiveTab("occupied")}
                className="flex-1 rounded-xl p-2.5 text-left bg-white/10 active:bg-white/15 transition-colors"
              >
                <div className="h-6 w-6 rounded-lg flex items-center justify-center mb-1.5" style={{ background: "rgba(239,68,68,0.25)" }}>
                  <XCircle className="h-3.5 w-3.5" style={{ color: "#f87171" }} />
                </div>
                <div className="text-xl font-black text-white leading-none mb-0.5">{counts.occupied}</div>
                <div className="text-[10px] text-white/60 font-medium">In Use</div>
              </button>
              {/* Unknown */}
              <button
                onClick={() => setActiveTab("unknown")}
                className="flex-1 rounded-xl p-2.5 text-left bg-white/10 active:bg-white/15 transition-colors"
              >
                <div className="h-6 w-6 rounded-lg flex items-center justify-center mb-1.5" style={{ background: "rgba(156,163,175,0.25)" }}>
                  <HelpCircle className="h-3.5 w-3.5" style={{ color: "#d1d5db" }} />
                </div>
                <div className="text-xl font-black text-white leading-none mb-0.5">{counts.unknown}</div>
                <div className="text-[10px] text-white/60 font-medium">Unknown</div>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search + filters */}
      <div className="px-4 pt-3 pb-2 border-b border-border bg-background flex-shrink-0">
        <SearchBar onSearch={setSearchQuery} placeholder="Search by room or building..." />
        <div className="flex gap-1.5 mt-2.5 overflow-x-auto no-scrollbar pb-0.5">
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

      {/* List */}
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
