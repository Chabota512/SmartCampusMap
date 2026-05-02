import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function BusinessCardSkeleton() {
  return (
    <Card className="p-3">
      <div className="flex items-start gap-3">
        <Skeleton className="h-10 w-10 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-16 rounded-full" />
          <Skeleton className="h-3 w-48" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </div>
    </Card>
  );
}
