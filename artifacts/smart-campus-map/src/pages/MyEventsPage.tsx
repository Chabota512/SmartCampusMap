import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Pencil, Trash2, Clock, CheckCircle, AlertCircle, Calendar } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { EventForm } from "@/components/forms/EventForm";
import type { Event } from "@/types/schema";

interface MyEventsPageProps { onBack?: () => void; }

export default function MyEventsPage({ onBack }: MyEventsPageProps) {
  const { toast } = useToast();
  const [addDialog, setAddDialog] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);

  const { data: events = [], isLoading } = useQuery<Event[]>({ queryKey: ["/api/my-events"], retry: false });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/events/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/my-events"] }); toast({ title: "Event deleted" }); },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const statusColors = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-amber-100 text-amber-600",
    live: "bg-primary/10 text-primary",
    rejected: "bg-destructive/10 text-destructive",
    cancelled: "bg-muted text-muted-foreground",
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20">
      <header className="p-4 border-b bg-background flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back"><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-lg font-bold">My Events</h1>
        <Button size="sm" className="ml-auto gap-1" onClick={() => setAddDialog(true)} data-testid="button-create-event"><Plus className="h-3.5 w-3.5" />Create Event</Button>
      </header>

      <div className="p-4 space-y-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)
        ) : events.length > 0 ? (
          events.map((event) => (
            <Card key={event.id} className="p-3" data-testid={`card-my-event-${event.id}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm" data-testid={`text-my-event-title-${event.id}`}>{event.title}</h3>
                  <p className="text-xs text-muted-foreground">{event.date} · {event.location}</p>
                  <Badge className={`mt-1 text-[10px] rounded-full ${statusColors[event.status ?? "draft"]}`}>{event.status}</Badge>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => setEditEvent(event)} data-testid={`button-edit-event-${event.id}`}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate(event.id)} disabled={deleteMutation.isPending} data-testid={`button-delete-event-${event.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              {event.status === "pending" && (
                <p className="text-xs text-amber-600 mt-2 flex items-center gap-1"><Clock className="h-3 w-3" />Pending review by admin</p>
              )}
              {event.status === "rejected" && (
                <p className="text-xs text-destructive mt-2 flex items-center gap-1"><AlertCircle className="h-3 w-3" />Rejected — please update and resubmit</p>
              )}
            </Card>
          ))
        ) : (
          <div className="text-center py-16">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">No Events Yet</h2>
            <p className="text-sm text-muted-foreground mb-6">Create campus events and invite students.</p>
            <Button className="gap-2" onClick={() => setAddDialog(true)} data-testid="button-create-first-event"><Plus className="h-4 w-4" />Create Your First Event</Button>
          </div>
        )}
      </div>

      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Create Event</DialogTitle></DialogHeader>
          <EventForm onSuccess={() => { setAddDialog(false); queryClient.invalidateQueries({ queryKey: ["/api/my-events"] }); }} onCancel={() => setAddDialog(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editEvent} onOpenChange={(open) => !open && setEditEvent(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Event</DialogTitle></DialogHeader>
          {editEvent && <EventForm event={editEvent} onSuccess={() => { setEditEvent(null); queryClient.invalidateQueries({ queryKey: ["/api/my-events"] }); }} onCancel={() => setEditEvent(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
