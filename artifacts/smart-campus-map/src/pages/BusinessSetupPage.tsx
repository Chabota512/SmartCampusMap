import { Button } from "@/components/ui/button";
import { ArrowLeft, Store } from "lucide-react";
import { BusinessForm } from "@/components/forms/BusinessForm";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface BusinessSetupPageProps { onBack?: () => void; }

export default function BusinessSetupPage({ onBack }: BusinessSetupPageProps) {
  const { toast } = useToast();

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6 p-4 bg-primary/5 rounded-xl">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Store className="h-6 w-6 text-primary" /></div>
          <div>
            <h2 className="font-semibold text-sm">List Your Business on CBU Navigator</h2>
            <p className="text-xs text-muted-foreground">Reach thousands of students on campus. Your listing will be reviewed before going live.</p>
          </div>
        </div>
        <BusinessForm
          onSuccess={() => { queryClient.invalidateQueries({ queryKey: ["/api/my-business"] }); toast({ title: "Business submitted for review!" }); onBack?.(); }}
          onCancel={onBack}
        />
      </div>
    </div>
  );
}
