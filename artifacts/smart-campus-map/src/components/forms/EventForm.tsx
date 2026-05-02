import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Event } from "@/types/schema";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  organizer: z.string().min(1, "Organizer required"),
  date: z.string().min(1, "Date required"),
  time: z.string().min(1, "Time required"),
  location: z.string().min(1, "Location required"),
  category: z.string().min(1, "Category required"),
  image: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface EventFormProps { event?: Event; onSuccess?: () => void; onCancel?: () => void; }

export function EventForm({ event, onSuccess, onCancel }: EventFormProps) {
  const { toast } = useToast();
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: event?.title ?? "", organizer: event?.organizer ?? "", date: event?.date ?? "",
      time: event?.time ?? "", location: event?.location ?? "", category: event?.category ?? "", image: event?.image ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (event) { const res = await apiRequest("PUT", `/api/events/${event.id}`, data); return res.json(); }
      else { const res = await apiRequest("POST", "/api/events", data); return res.json(); }
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/events"] }); queryClient.invalidateQueries({ queryKey: ["/api/my-events"] }); toast({ title: event ? "Event updated" : "Event submitted for review!" }); onSuccess?.(); },
    onError: (error: Error) => { toast({ title: "Error", description: error.message, variant: "destructive" }); },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem><FormLabel>Event Title</FormLabel><FormControl><Input placeholder="e.g. Campus Startup Pitch" {...field} data-testid="input-event-title" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="organizer" render={({ field }) => (
          <FormItem><FormLabel>Organizer</FormLabel><FormControl><Input placeholder="e.g. CBU Innovation Hub" {...field} data-testid="input-organizer" /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="date" render={({ field }) => (
            <FormItem><FormLabel>Date</FormLabel><FormControl><Input placeholder="e.g. Jan 15, 2026" {...field} data-testid="input-date" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="time" render={({ field }) => (
            <FormItem><FormLabel>Time</FormLabel><FormControl><Input placeholder="e.g. 10:00 AM" {...field} data-testid="input-time" /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <FormField control={form.control} name="location" render={({ field }) => (
          <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g. Main Hall" {...field} data-testid="input-location" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="category" render={({ field }) => (
          <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="e.g. Academic" {...field} data-testid="input-event-category" /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="flex gap-2 pt-2">
          {onCancel && <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>}
          <Button type="submit" className="flex-1" disabled={mutation.isPending} data-testid="button-submit-event">
            {mutation.isPending ? "Saving..." : event ? "Update Event" : "Submit for Review"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
