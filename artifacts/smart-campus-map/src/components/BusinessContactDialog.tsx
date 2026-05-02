import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone } from "lucide-react";
import type { Business } from "@/types/schema";

interface BusinessContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  business: Business;
}

export function BusinessContactDialog({ open, onOpenChange, business }: BusinessContactDialogProps) {
  const handleWhatsApp = () => {
    if (business.whatsapp) {
      window.open(`https://wa.me/${business.whatsapp.replace(/[^0-9]/g, "")}`, "_blank");
    }
  };

  const handlePhone = () => {
    if (business.phone) {
      window.location.href = `tel:${business.phone}`;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm" data-testid="dialog-contact-business">
        <DialogHeader>
          <DialogTitle>Contact {business.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          {business.whatsapp && (
            <Button variant="outline" className="w-full gap-2 justify-start" onClick={handleWhatsApp} data-testid="button-whatsapp">
              <MessageCircle className="h-4 w-4 text-green-500" />
              WhatsApp: {business.whatsapp}
            </Button>
          )}
          {business.phone && (
            <Button variant="outline" className="w-full gap-2 justify-start" onClick={handlePhone} data-testid="button-phone">
              <Phone className="h-4 w-4 text-primary" />
              Call: {business.phone}
            </Button>
          )}
          {!business.whatsapp && !business.phone && (
            <p className="text-sm text-muted-foreground text-center py-4">No contact information available for this business.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
