import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  name: z.string().min(1, "Name required"),
  type: z.enum(["building", "room", "business"]),
  latitude: z.string().min(1, "Latitude required"),
  longitude: z.string().min(1, "Longitude required"),
  status: z.enum(["free", "occupied", "unknown"]).optional(),
  description: z.string().optional(),
  details: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface LocationFormProps {
  initialData?: Partial<FormData>;
  onSubmit: (data: FormData) => void;
  onCancel?: () => void;
  isPending?: boolean;
}

export function LocationForm({ initialData, onSubmit, onCancel, isPending }: LocationFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", type: "building", latitude: "", longitude: "", description: "", details: "", ...initialData },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="Location name" {...field} data-testid="input-location-name" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="type" render={({ field }) => (
          <FormItem><FormLabel>Type</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
              <SelectContent><SelectItem value="building">Building</SelectItem><SelectItem value="room">Room</SelectItem><SelectItem value="business">Business</SelectItem></SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="latitude" render={({ field }) => (
            <FormItem><FormLabel>Latitude</FormLabel><FormControl><Input placeholder="12.8024" {...field} data-testid="input-latitude" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="longitude" render={({ field }) => (
            <FormItem><FormLabel>Longitude</FormLabel><FormControl><Input placeholder="28.2132" {...field} data-testid="input-longitude" /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Input placeholder="Short description" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="flex gap-2 pt-2">
          {onCancel && <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>}
          <Button type="submit" className="flex-1" disabled={isPending} data-testid="button-submit-location">
            {isPending ? "Saving..." : "Save Location"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
