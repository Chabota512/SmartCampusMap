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
      <div className="px-4 pt-5 pb-3 border-b border-border bg-background">
        <h1 className="text-xl font-bold mb-3">Campus Businesses</h1>
        <SearchBar onSearch={setSearchQuery} placeholder="Search businesses..." />
        <div className="flex gap-1.5 mt-3 overflow-x-auto no-scrollbar pb-0.5">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-3 h-8 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors",
                activeCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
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
