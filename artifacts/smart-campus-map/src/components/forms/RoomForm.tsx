import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Room } from "@/types/schema";

const formSchema = z.object({
  roomNumber: z.string().min(1, "Room number required"),
  building: z.string().min(1, "Building required"),
  status: z.enum(["free", "occupied", "unknown"]),
  distance: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface RoomFormProps { room?: Room; onSuccess?: () => void; onCancel?: () => void; }

export function RoomForm({ room, onSuccess, onCancel }: RoomFormProps) {
  const { toast } = useToast();
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { roomNumber: room?.roomNumber ?? "", building: room?.building ?? "", status: room?.status ?? "unknown", distance: room?.distance ?? "" },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (room) { const res = await apiRequest("PUT", `/api/rooms/${room.id}`, data); return res.json(); }
      else { const res = await apiRequest("POST", "/api/rooms", data); return res.json(); }
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/rooms"] }); toast({ title: room ? "Room updated" : "Room created" }); onSuccess?.(); },
    onError: (error: Error) => { toast({ title: "Error", description: error.message, variant: "destructive" }); },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <FormField control={form.control} name="roomNumber" render={({ field }) => (
          <FormItem><FormLabel>Room Number</FormLabel><FormControl><Input placeholder="e.g. 101" {...field} data-testid="input-room-number" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="building" render={({ field }) => (
          <FormItem><FormLabel>Building</FormLabel><FormControl><Input placeholder="e.g. Engineering Block" {...field} data-testid="input-building" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="status" render={({ field }) => (
          <FormItem><FormLabel>Status</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
              <SelectContent>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="occupied">Occupied</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="distance" render={({ field }) => (
          <FormItem><FormLabel>Distance (optional)</FormLabel><FormControl><Input placeholder="e.g. 5 min walk" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="flex gap-2 pt-2">
          {onCancel && <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>}
          <Button type="submit" className="flex-1" disabled={mutation.isPending} data-testid="button-submit-room">
            {mutation.isPending ? "Saving..." : room ? "Update Room" : "Add Room"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
