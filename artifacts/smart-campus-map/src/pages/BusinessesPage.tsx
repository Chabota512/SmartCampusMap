import { BusinessCard } from "@/components/BusinessCard";
import { SearchBar } from "@/components/SearchBar";
import { BusinessContactDialog } from "@/components/BusinessContactDialog";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { BusinessCardSkeleton } from "@/components/skeletons/BusinessCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Store } from "lucide-react";
import type { Business, FavoriteBusiness } from "@/types/schema";
import { cn } from "@/lib/utils";

const ALL_CATEGORIES = ["All", "Food", "Drinks", "Stationary", "Tech", "Fashion", "Services"];

export default function BusinessesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [navigationDestination, setNavigationDestination] = useState<{ name: string; type: string } | null>(null);

  const { data: businesses = [], isLoading } = useQuery<Business[]>({ queryKey: ["/api/businesses"] });
  const { data: favoriteBusinesses } = useQuery<FavoriteBusiness[]>({ queryKey: ["/api/favorites/businesses"], retry: false });
  const favoriteBusinessIds = useMemo(() => new Set((favoriteBusinesses ?? []).map((b) => b.businessId)), [favoriteBusinesses]);

  const liveBusinesses = businesses.filter((b) => b.status === "live");
  const filteredBusinesses = liveBusinesses.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.description?.toLowerCase() ?? "").includes(searchQuery.toLowerCase());
    const matchesCat = activeCategory === "All" || b.category.toLowerCase().includes(activeCategory.toLowerCase());
    return matchesSearch && matchesCat;
  });

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: liveBusinesses.length };
    for (const cat of ALL_CATEGORIES.slice(1)) {
      counts[cat] = liveBusinesses.filter(b => b.category.toLowerCase().includes(cat.toLowerCase())).length;
    }
    return counts;
  }, [liveBusinesses]);

  const handleChat = (business: Business) => {
    setSelectedBusiness(business);
    setContactDialogOpen(true);
  };

  const handleNavigate = (business: Business) => {
    setNavigationDestination({ name: business.name, type: "business" });
    setDirectionsOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Hero */}
      <div
        className="relative overflow-hidden px-4 pt-5 pb-4 flex-shrink-0"
        style={{ background: "linear-gradient(145deg, hsl(158 64% 28%) 0%, hsl(158 64% 18%) 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute rounded-full pointer-events-none" style={{ width: 240, height: 240, top: -80, right: -70, background: "rgba(255,255,255,0.05)" }} />
        <div className="absolute rounded-full pointer-events-none" style={{ width: 100, height: 100, bottom: -30, left: -20, background: "rgba(255,255,255,0.04)" }} />

        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-white/60 text-[11px] font-medium uppercase tracking-widest mb-0.5">Copperbelt University</p>
            <h1 className="text-2xl font-extrabold text-white leading-tight">Campus Shops</h1>
            <p className="text-white/55 text-xs mt-1">Cafes, services & more on campus</p>
          </div>
          {/* Live count badge */}
          <div className="flex-shrink-0 rounded-xl px-3 py-2 text-center bg-white/10 mt-1">
            {isLoading ? (
              <div className="h-6 w-8 rounded bg-white/20 animate-pulse mx-auto mb-1" />
            ) : (
              <div className="text-2xl font-black text-white leading-none">{liveBusinesses.length}</div>
            )}
            <div className="text-[10px] text-white/60 font-medium mt-0.5">Open now</div>
          </div>
        </div>
      </div>

      {/* Search + filters */}
      <div className="px-4 pt-3 pb-2 border-b border-border bg-background flex-shrink-0">
        <SearchBar onSearch={setSearchQuery} placeholder="Search businesses..." />
        <div className="flex gap-1.5 mt-2.5 overflow-x-auto no-scrollbar pb-0.5">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "flex items-center gap-1 px-3 h-8 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors",
                activeCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {cat}
              {categoryCounts[cat] !== undefined && (
                <span className={cn("text-[10px]", activeCategory === cat ? "text-primary-foreground/70" : "text-muted-foreground/60")}>
                  {categoryCounts[cat]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 pb-20">
        {isLoading ? (
          [...Array(5)].map((_, i) => <BusinessCardSkeleton key={i} />)
        ) : filteredBusinesses.length > 0 ? (
          filteredBusinesses.map((business) => (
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
              onNavigate={() => handleNavigate(business)}
              onChat={() => handleChat(business)}
            />
          ))
        ) : (
          <EmptyState icon={Store} title="No Businesses Found" description="Try different search terms or category" action={{ label: "View All", onClick: () => { setSearchQuery(""); setActiveCategory("All"); } }} />
        )}
      </div>

      {selectedBusiness && (
        <BusinessContactDialog open={contactDialogOpen} onOpenChange={setContactDialogOpen} business={selectedBusiness} />
      )}
      <DirectionsPanel open={directionsOpen} onOpenChange={setDirectionsOpen} destination={navigationDestination} />
    </div>
  );
}
