import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { LocationForm } from "@/components/forms/LocationForm";

interface AddLocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coordinates: [number, number] | null;
}

export function AddLocationDialog({ open, onOpenChange, coordinates }: AddLocationDialogProps) {
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: any) => { const res = await apiRequest("POST", "/api/locations", data); return res.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/locations"] });
      toast({ title: "Location added!" });
      onOpenChange(false);
    },
    onError: (error: Error) => { toast({ title: "Failed to add location", description: error.message, variant: "destructive" }); },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Add Location</DialogTitle></DialogHeader>
        <LocationForm
          initialData={coordinates ? { latitude: coordinates[0].toString(), longitude: coordinates[1].toString() } : undefined}
          onSubmit={(data) => createMutation.mutate(data)}
          onCancel={() => onOpenChange(false)}
          isPending={createMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
