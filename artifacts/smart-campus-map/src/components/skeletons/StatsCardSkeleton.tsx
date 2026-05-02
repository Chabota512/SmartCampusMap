import { Skeleton } from "@/components/ui/skeleton";

export function StatsCardSkeleton() {
  return (
    <div className="aspect-square flex flex-col items-center justify-center p-2 rounded-lg border bg-card">
      <Skeleton className="h-7 w-10 mb-2" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}
