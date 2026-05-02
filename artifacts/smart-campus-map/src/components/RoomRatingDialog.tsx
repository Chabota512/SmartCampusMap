import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Volume2, Users, Lightbulb } from "lucide-react";

interface RoomRatingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roomId: string;
  roomNumber: string;
  building: string;
}

export function RoomRatingDialog({ open, onOpenChange, roomId, roomNumber, building }: RoomRatingDialogProps) {
  const { toast } = useToast();
  const [ratings, setRatings] = useState({ quietness: 5, groupFriendly: 5, lighting: 5 });

  const ratingMutation = useMutation({
    mutationFn: async () => { const res = await apiRequest("POST", `/api/rooms/${roomId}/ratings`, ratings); return res.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      toast({ title: "Rating submitted!", description: `Thank you for rating ${roomNumber}` });
      onOpenChange(false);
    },
    onError: (error: Error) => { toast({ title: "Failed to submit rating", description: error.message, variant: "destructive" }); },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-rate-room">
        <DialogHeader>
          <DialogTitle>Rate {roomNumber}</DialogTitle>
          <DialogDescription>{building}</DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-2">
          {[
            { key: "quietness" as const, label: "Quietness", icon: Volume2, desc: "How quiet is the room?" },
            { key: "groupFriendly" as const, label: "Group Friendly", icon: Users, desc: "Good for group work?" },
            { key: "lighting" as const, label: "Lighting", icon: Lightbulb, desc: "How well-lit is it?" },
          ].map(({ key, label, icon: Icon, desc }) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2"><Icon className="h-4 w-4 text-primary" />{label}</Label>
                <span className="text-sm font-bold text-primary">{ratings[key]}/10</span>
              </div>
              <p className="text-xs text-muted-foreground">{desc}</p>
              <Slider min={1} max={10} step={1} value={[ratings[key]]} onValueChange={([v]) => setRatings((prev) => ({ ...prev, [key]: v }))} className="w-full" data-testid={`slider-${key}`} />
            </div>
          ))}
        </div>
        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="flex-1" onClick={() => ratingMutation.mutate()} disabled={ratingMutation.isPending} data-testid="button-submit-rating">
            {ratingMutation.isPending ? "Submitting..." : "Submit Rating"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
