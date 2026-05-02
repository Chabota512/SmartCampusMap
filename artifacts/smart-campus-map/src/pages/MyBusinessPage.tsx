import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Pencil, Clock, Store, CheckCircle, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import { BusinessForm } from "@/components/forms/BusinessForm";
import type { Business } from "@/types/schema";

interface MyBusinessPageProps {
  onBack?: () => void;
  onNavigateToProfile?: () => void;
  onNavigateToSetup?: () => void;
}

export default function MyBusinessPage({ onBack, onNavigateToProfile, onNavigateToSetup }: MyBusinessPageProps) {
  const { toast } = useToast();
  const [editDialog, setEditDialog] = useState(false);

  const { data: business, isLoading } = useQuery<Business | null>({
    queryKey: ["/api/my-business"],
    retry: false,
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: async () => {
      if (!business) return;
      const res = await apiRequest("PATCH", `/api/businesses/${business.id}`, { isVisible: !business.isVisible });
      return res.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/my-business"] }); toast({ title: "Visibility updated" }); },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const statusInfo = {
    draft: { color: "bg-muted text-muted-foreground", icon: Clock, label: "Draft" },
    pending: { color: "bg-amber-100 text-amber-600", icon: Clock, label: "Pending Review" },
    live: { color: "bg-primary/10 text-primary", icon: CheckCircle, label: "Live" },
    rejected: { color: "bg-destructive/10 text-destructive", icon: AlertCircle, label: "Rejected" },
    banned: { color: "bg-destructive/10 text-destructive", icon: AlertCircle, label: "Banned" },
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20">
      <header className="p-4 border-b bg-background flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back"><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-lg font-bold">My Business</h1>
      </header>

      <div className="p-4">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-32 bg-muted rounded-xl" />
            <div className="h-20 bg-muted rounded-xl" />
          </div>
        ) : business ? (
          <div className="space-y-4">
            <Card className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                {business.logo ? (
                  <img src={business.logo} alt={business.name} className="h-16 w-16 rounded-xl object-cover border" />
                ) : (
                  <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Store className="h-8 w-8 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-bold" data-testid="text-my-business-name">{business.name}</h2>
                  <p className="text-sm text-muted-foreground">{business.category}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {business.status && statusInfo[business.status] && (
                      <Badge className={`rounded-full text-[10px] ${statusInfo[business.status].color}`} data-testid="badge-business-status">
                        {business.status === "pending" && <Clock className="h-2.5 w-2.5 mr-1" />}
                        {business.status === "live" && <CheckCircle className="h-2.5 w-2.5 mr-1" />}
                        {(business.status === "rejected" || business.status === "banned") && <AlertCircle className="h-2.5 w-2.5 mr-1" />}
                        {statusInfo[business.status].label}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              {business.description && <p className="text-sm text-muted-foreground">{business.description}</p>}
            </Card>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 gap-2" onClick={() => setEditDialog(true)} data-testid="button-edit-business">
                <Pencil className="h-4 w-4" />Edit Business
              </Button>
              {business.status === "live" && (
                <Button variant="outline" className="flex-1 gap-2" onClick={() => toggleVisibilityMutation.mutate()} disabled={toggleVisibilityMutation.isPending} data-testid="button-toggle-visibility">
                  {business.isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {business.isVisible ? "Hide" : "Show"}
                </Button>
              )}
            </div>

            {business.status === "pending" && (
              <Card className="p-4 bg-amber-50/50 dark:bg-amber-900/10 border-amber-200">
                <p className="text-sm text-amber-700 dark:text-amber-400 flex items-center gap-2">
                  <Clock className="h-4 w-4 flex-shrink-0" />
                  Your business is under review. We'll notify you once it's approved.
                </p>
              </Card>
            )}
            {business.status === "rejected" && (
              <Card className="p-4 bg-destructive/5 border-destructive/20">
                <p className="text-sm text-destructive flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  Your business was rejected. Please update your information and resubmit.
                </p>
                <Button className="mt-3 w-full" onClick={() => setEditDialog(true)}>Update & Resubmit</Button>
              </Card>
            )}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Store className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">No Business Yet</h2>
            <p className="text-sm text-muted-foreground mb-6">Register your campus business and reach thousands of students.</p>
            <Button className="gap-2" onClick={onNavigateToSetup ?? (() => setEditDialog(true))} data-testid="button-setup-business">
              <Plus className="h-4 w-4" />Register Your Business
            </Button>
          </div>
        )}
      </div>

      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{business ? "Edit Business" : "Register Business"}</DialogTitle></DialogHeader>
          <BusinessForm business={business ?? undefined} onSuccess={() => { setEditDialog(false); queryClient.invalidateQueries({ queryKey: ["/api/my-business"] }); }} onCancel={() => setEditDialog(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
