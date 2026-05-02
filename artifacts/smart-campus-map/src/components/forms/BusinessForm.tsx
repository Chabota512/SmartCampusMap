import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Business } from "@/types/schema";

const formSchema = z.object({
  name: z.string().min(1, "Name required"),
  category: z.string().min(1, "Category required"),
  hours: z.string().min(1, "Hours required"),
  description: z.string().optional(),
  extendedDescription: z.string().optional(),
  locationName: z.string().optional(),
  whatsapp: z.string().optional(),
  phone: z.string().optional(),
  logo: z.string().optional(),
  coverImage: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface BusinessFormProps { business?: Business; onSuccess?: () => void; onCancel?: () => void; }

export function BusinessForm({ business, onSuccess, onCancel }: BusinessFormProps) {
  const { toast } = useToast();
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: business?.name ?? "", category: business?.category ?? "", hours: business?.hours ?? "",
      description: business?.description ?? "", extendedDescription: business?.extendedDescription ?? "",
      locationName: business?.locationName ?? "", whatsapp: business?.whatsapp ?? "", phone: business?.phone ?? "",
      logo: business?.logo ?? "", coverImage: business?.coverImage ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (business) { const res = await apiRequest("PUT", `/api/businesses/${business.id}`, data); return res.json(); }
      else { const res = await apiRequest("POST", "/api/businesses", data); return res.json(); }
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/businesses"] }); queryClient.invalidateQueries({ queryKey: ["/api/my-business"] }); toast({ title: business ? "Business updated" : "Business submitted for review!" }); onSuccess?.(); },
    onError: (error: Error) => { toast({ title: "Error", description: error.message, variant: "destructive" }); },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem><FormLabel>Business Name</FormLabel><FormControl><Input placeholder="e.g. Campus Coffee" {...field} data-testid="input-business-name" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="category" render={({ field }) => (
          <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="e.g. Food & Drinks" {...field} data-testid="input-category" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="hours" render={({ field }) => (
          <FormItem><FormLabel>Operating Hours</FormLabel><FormControl><Input placeholder="e.g. 8AM - 6PM" {...field} data-testid="input-hours" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Short Description</FormLabel><FormControl><Textarea placeholder="Brief description of your business" rows={2} {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="locationName" render={({ field }) => (
          <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g. Near Engineering Block" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="whatsapp" render={({ field }) => (
            <FormItem><FormLabel>WhatsApp</FormLabel><FormControl><Input placeholder="+260 97 1234567" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="phone" render={({ field }) => (
            <FormItem><FormLabel>Phone</FormLabel><FormControl><Input placeholder="+260 97 1234567" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <div className="flex gap-2 pt-2">
          {onCancel && <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>}
          <Button type="submit" className="flex-1" disabled={mutation.isPending} data-testid="button-submit-business">
            {mutation.isPending ? "Saving..." : business ? "Update Business" : "Submit for Review"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
