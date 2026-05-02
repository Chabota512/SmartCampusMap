import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, DoorOpen, Store, MapPin, Calendar, Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { RoomForm } from "@/components/forms/RoomForm";
import { BusinessForm } from "@/components/forms/BusinessForm";
import { EventForm } from "@/components/forms/EventForm";
import { LocationForm } from "@/components/forms/LocationForm";
import type { Room, Business, Event, Location } from "@/types/schema";

interface AdminPageProps { onBack?: () => void; }

export default function AdminPage({ onBack }: AdminPageProps) {
  const { toast } = useToast();
  const [addDialog, setAddDialog] = useState<"room" | "business" | "event" | "location" | null>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [editType, setEditType] = useState<"room" | "business" | "event" | "location" | null>(null);

  const { data: rooms = [], isLoading: roomsLoading } = useQuery<Room[]>({ queryKey: ["/api/rooms"] });
  const { data: businesses = [], isLoading: businessesLoading } = useQuery<Business[]>({ queryKey: ["/api/businesses"] });
  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({ queryKey: ["/api/events"] });
  const { data: locations = [], isLoading: locationsLoading } = useQuery<Location[]>({ queryKey: ["/api/locations"] });

  const deleteMutation = useMutation({
    mutationFn: async ({ type, id }: { type: string; id: string }) => {
      await apiRequest("DELETE", `/api/${type}/${id}`);
    },
    onSuccess: (_, { type }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/${type}`] });
      toast({ title: "Deleted successfully" });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const approveBusinessMutation = useMutation({
    mutationFn: async (id: string) => { const res = await apiRequest("PATCH", `/api/businesses/${id}/approve`); return res.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/businesses"] }); toast({ title: "Business approved" }); },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const rejectBusinessMutation = useMutation({
    mutationFn: async (id: string) => { const res = await apiRequest("PATCH", `/api/businesses/${id}/reject`); return res.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/businesses"] }); toast({ title: "Business rejected" }); },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const approveEventMutation = useMutation({
    mutationFn: async (id: string) => { const res = await apiRequest("PATCH", `/api/events/${id}/approve`); return res.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/events"] }); toast({ title: "Event approved" }); },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const rejectEventMutation = useMutation({
    mutationFn: async (id: string) => { const res = await apiRequest("PATCH", `/api/events/${id}/reject`); return res.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/events"] }); toast({ title: "Event rejected" }); },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const pendingBusinesses = businesses.filter((b) => b.status === "pending");
  const pendingEvents = events.filter((e) => e.status === "pending");

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b bg-background flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back"><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-lg font-bold">Admin Panel</h1>
        {(pendingBusinesses.length + pendingEvents.length) > 0 && (
          <Badge variant="destructive" className="ml-1">{pendingBusinesses.length + pendingEvents.length}</Badge>
        )}
      </header>

      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="rooms" className="h-full flex flex-col">
          <div className="border-b px-4">
            <TabsList className="h-10 bg-transparent gap-1">
              {[
                { value: "rooms", icon: DoorOpen, label: "Rooms" },
                { value: "businesses", icon: Store, label: "Businesses", count: pendingBusinesses.length },
                { value: "events", icon: Calendar, label: "Events", count: pendingEvents.length },
                { value: "locations", icon: MapPin, label: "Locations" },
              ].map(({ value, icon: Icon, label, count }) => (
                <TabsTrigger key={value} value={value} className="gap-1 text-xs" data-testid={`tab-admin-${value}`}>
                  <Icon className="h-3.5 w-3.5" />{label}
                  {count ? <Badge variant="destructive" className="h-4 w-4 p-0 text-[9px] flex items-center justify-center">{count}</Badge> : null}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto">
            <TabsContent value="rooms" className="mt-0 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">All Rooms ({rooms.length})</h2>
                <Button size="sm" onClick={() => setAddDialog("room")} data-testid="button-add-room"><Plus className="h-3.5 w-3.5 mr-1" />Add Room</Button>
              </div>
              {rooms.map((room) => (
                <Card key={room.id} className="p-3 flex items-center justify-between" data-testid={`admin-room-${room.id}`}>
                  <div>
                    <div className="font-mono font-semibold text-sm">{room.roomNumber}</div>
                    <div className="text-xs text-muted-foreground">{room.building}</div>
                    <Badge className={`mt-1 text-[10px] rounded-full ${room.status === "free" ? "bg-primary/10 text-primary" : room.status === "occupied" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{room.status}</Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => { setEditItem(room); setEditType("room"); }} data-testid={`button-edit-room-${room.id}`}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate({ type: "rooms", id: room.id })} data-testid={`button-delete-room-${room.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="businesses" className="mt-0 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">All Businesses ({businesses.length})</h2>
                <Button size="sm" onClick={() => setAddDialog("business")} data-testid="button-add-business"><Plus className="h-3.5 w-3.5 mr-1" />Add Business</Button>
              </div>
              {pendingBusinesses.length > 0 && (
                <div className="mb-2">
                  <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">Pending Approval</h3>
                  {pendingBusinesses.map((biz) => (
                    <Card key={biz.id} className="p-3 flex items-center justify-between border-amber-200 bg-amber-50/50 dark:bg-amber-900/10 mb-2" data-testid={`admin-pending-business-${biz.id}`}>
                      <div>
                        <div className="font-semibold text-sm">{biz.name}</div>
                        <div className="text-xs text-muted-foreground">{biz.category}</div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" className="h-7 gap-1 text-xs bg-primary" onClick={() => approveBusinessMutation.mutate(biz.id)} disabled={approveBusinessMutation.isPending} data-testid={`button-approve-business-${biz.id}`}><Check className="h-3 w-3" />Approve</Button>
                        <Button size="sm" variant="destructive" className="h-7 gap-1 text-xs" onClick={() => rejectBusinessMutation.mutate(biz.id)} disabled={rejectBusinessMutation.isPending} data-testid={`button-reject-business-${biz.id}`}><X className="h-3 w-3" />Reject</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              {businesses.filter((b) => b.status !== "pending").map((biz) => (
                <Card key={biz.id} className="p-3 flex items-center justify-between" data-testid={`admin-business-${biz.id}`}>
                  <div>
                    <div className="font-semibold text-sm">{biz.name}</div>
                    <div className="text-xs text-muted-foreground">{biz.category}</div>
                    <Badge className={`mt-1 text-[10px] rounded-full ${biz.status === "live" ? "bg-primary/10 text-primary" : biz.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{biz.status}</Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => { setEditItem(biz); setEditType("business"); }}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate({ type: "businesses", id: biz.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="events" className="mt-0 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">All Events ({events.length})</h2>
                <Button size="sm" onClick={() => setAddDialog("event")} data-testid="button-add-event"><Plus className="h-3.5 w-3.5 mr-1" />Add Event</Button>
              </div>
              {pendingEvents.length > 0 && (
                <div className="mb-2">
                  <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">Pending Approval</h3>
                  {pendingEvents.map((evt) => (
                    <Card key={evt.id} className="p-3 flex items-center justify-between border-amber-200 bg-amber-50/50 dark:bg-amber-900/10 mb-2" data-testid={`admin-pending-event-${evt.id}`}>
                      <div>
                        <div className="font-semibold text-sm">{evt.title}</div>
                        <div className="text-xs text-muted-foreground">{evt.date} · {evt.organizer}</div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" className="h-7 gap-1 text-xs bg-primary" onClick={() => approveEventMutation.mutate(evt.id)} disabled={approveEventMutation.isPending} data-testid={`button-approve-event-${evt.id}`}><Check className="h-3 w-3" />Approve</Button>
                        <Button size="sm" variant="destructive" className="h-7 gap-1 text-xs" onClick={() => rejectEventMutation.mutate(evt.id)} disabled={rejectEventMutation.isPending} data-testid={`button-reject-event-${evt.id}`}><X className="h-3 w-3" />Reject</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              {events.filter((e) => e.status !== "pending").map((evt) => (
                <Card key={evt.id} className="p-3 flex items-center justify-between" data-testid={`admin-event-${evt.id}`}>
                  <div>
                    <div className="font-semibold text-sm">{evt.title}</div>
                    <div className="text-xs text-muted-foreground">{evt.date} · {evt.category}</div>
                    <Badge className={`mt-1 text-[10px] rounded-full ${evt.status === "live" ? "bg-primary/10 text-primary" : evt.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{evt.status}</Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => { setEditItem(evt); setEditType("event"); }}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate({ type: "events", id: evt.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="locations" className="mt-0 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">All Locations ({locations.length})</h2>
                <Button size="sm" onClick={() => setAddDialog("location")} data-testid="button-add-location"><Plus className="h-3.5 w-3.5 mr-1" />Add Location</Button>
              </div>
              {locations.map((loc) => (
                <Card key={loc.id} className="p-3 flex items-center justify-between" data-testid={`admin-location-${loc.id}`}>
                  <div>
                    <div className="font-semibold text-sm">{loc.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{loc.type} · {loc.latitude}, {loc.longitude}</div>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => { setEditItem(loc); setEditType("location"); }}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate({ type: "locations", id: loc.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </Card>
              ))}
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <Dialog open={!!addDialog} onOpenChange={(open) => !open && setAddDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add {addDialog}</DialogTitle></DialogHeader>
          {addDialog === "room" && <RoomForm onSuccess={() => setAddDialog(null)} onCancel={() => setAddDialog(null)} />}
          {addDialog === "business" && <BusinessForm onSuccess={() => setAddDialog(null)} onCancel={() => setAddDialog(null)} />}
          {addDialog === "event" && <EventForm onSuccess={() => setAddDialog(null)} onCancel={() => setAddDialog(null)} />}
          {addDialog === "location" && <LocationForm onSubmit={async (data) => { const res = await apiRequest("POST", "/api/locations", data); queryClient.invalidateQueries({ queryKey: ["/api/locations"] }); setAddDialog(null); }} onCancel={() => setAddDialog(null)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editItem} onOpenChange={(open) => !open && setEditItem(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Edit {editType}</DialogTitle></DialogHeader>
          {editType === "room" && <RoomForm room={editItem} onSuccess={() => setEditItem(null)} onCancel={() => setEditItem(null)} />}
          {editType === "business" && <BusinessForm business={editItem} onSuccess={() => setEditItem(null)} onCancel={() => setEditItem(null)} />}
          {editType === "event" && <EventForm event={editItem} onSuccess={() => setEditItem(null)} onCancel={() => setEditItem(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
