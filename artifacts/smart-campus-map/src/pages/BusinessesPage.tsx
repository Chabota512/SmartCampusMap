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

export default function BusinessesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [navigationDestination, setNavigationDestination] = useState<{ name: string; type: string } | null>(null);

  const { data: businesses = [], isLoading } = useQuery<Business[]>({ queryKey: ["/api/businesses"] });
  const { data: favoriteBusinesses = [] } = useQuery<FavoriteBusiness[]>({ queryKey: ["/api/favorites/businesses"], retry: false });
  const favoriteBusinessIds = useMemo(() => new Set(favoriteBusinesses.map((b) => b.businessId)), [favoriteBusinesses]);

  const liveBusinesses = businesses.filter((b) => b.status === "live");
  const filteredBusinesses = liveBusinesses.filter((b) =>
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.description?.toLowerCase() ?? "").includes(searchQuery.toLowerCase()),
  );

  const handleChat = (business: Business) => {
    setSelectedBusiness(business);
    setContactDialogOpen(true);
  };

  const handleNavigate = (business: Business) => {
    setNavigationDestination({ name: business.name, type: "business" });
    setDirectionsOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b bg-background">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-serif font-bold whitespace-nowrap">Businesses</h1>
          <div className="flex-1 min-w-0">
            <SearchBar onSearch={setSearchQuery} placeholder="Search businesses..." />
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-20">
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
          <EmptyState icon={Store} title="No Businesses Found" description="Try different search terms" action={{ label: "View All", onClick: () => setSearchQuery("") }} />
        )}
      </div>
      {selectedBusiness && (
        <BusinessContactDialog open={contactDialogOpen} onOpenChange={setContactDialogOpen} business={selectedBusiness} />
      )}
      <DirectionsPanel open={directionsOpen} onOpenChange={setDirectionsOpen} destination={navigationDestination} />
    </div>
  );
}
