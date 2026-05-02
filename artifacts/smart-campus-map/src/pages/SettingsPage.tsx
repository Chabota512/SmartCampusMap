import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bell, Shield, Smartphone, Globe, ArrowLeft, Trash2, AlertCircle, Camera, Loader2 } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User as UserType } from "@/types/schema";
import { useRef, useState } from "react";

export default function SettingsPage({ onBack }: { onBack: () => void }) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: user } = useQuery<UserType | null>({ queryKey: ["/api/auth/user"] });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: Partial<UserType>) => {
      return await apiRequest("PATCH", "/api/auth/user", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    },
  });

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        let base64String = reader.result as string;
        if (base64String.length > 1000000) {
          const img = new Image();
          img.src = base64String;
          await new Promise((resolve) => (img.onload = resolve));
          const canvas = document.createElement("canvas");
          let width = img.width, height = img.height;
          const MAX = 1200;
          if (width > height && width > MAX) { height *= MAX / width; width = MAX; }
          else if (height > MAX) { width *= MAX / height; height = MAX; }
          canvas.width = width; canvas.height = height;
          canvas.getContext("2d")?.drawImage(img, 0, 0, width, height);
          base64String = canvas.toDataURL("image/jpeg", 0.8);
        }
        await updateProfileMutation.mutateAsync({ profileImageUrl: base64String } as any);
      } catch {
        toast({ title: "Failed to process image", variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const deleteAccountMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", "/api/auth/user"),
    onSuccess: () => {
      toast({ title: "Account deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onBack();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      deleteAccountMutation.mutate();
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-20">
      <div className="p-4 border-b bg-background flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back"><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-serif font-bold">Settings</h1>
      </div>
      <div className="flex-1 p-4 space-y-6">
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Profile Information</h2>
          <Card className="p-6">
            <div className="flex items-center gap-6">
              <div className="relative group">
                <Avatar className="h-24 w-24 border-2 border-primary/10">
                  {user?.profileImageUrl && <AvatarImage src={user.profileImageUrl} alt={user.firstName || "User"} />}
                  <AvatarFallback className="bg-primary text-primary-foreground text-3xl">{user?.firstName?.[0]}{user?.lastName?.[0]}</AvatarFallback>
                </Avatar>
                <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:cursor-not-allowed">
                  {isUploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Camera className="h-6 w-6" />}
                </button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "CBU Student"}</h3>
                <p className="text-sm text-muted-foreground mb-3">{user?.email}</p>
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>Change Photo</Button>
              </div>
            </div>
          </Card>
        </section>
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Notifications</h2>
          <Card className="divide-y">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3"><Bell className="h-5 w-5 text-primary" /><div><p className="font-medium">Push Notifications</p><p className="text-sm text-muted-foreground">Receive alerts about campus events</p></div></div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3"><Bell className="h-5 w-5 text-primary" /><div><p className="font-medium">Email Notifications</p><p className="text-sm text-muted-foreground">Get updates in your inbox</p></div></div>
              <Switch defaultChecked />
            </div>
          </Card>
        </section>
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Privacy & Security</h2>
          <Card className="divide-y">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3"><Shield className="h-5 w-5 text-primary" /><div><p className="font-medium">Public Profile</p><p className="text-sm text-muted-foreground">Allow others to see your activities</p></div></div>
              <Switch />
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3"><Smartphone className="h-5 w-5 text-primary" /><div><p className="font-medium">Device Tracking</p><p className="text-sm text-muted-foreground">Improve location accuracy on campus</p></div></div>
              <Switch defaultChecked />
            </div>
          </Card>
        </section>
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Danger Zone</h2>
          <Alert variant="destructive" data-testid="alert-delete-warning">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-semibold">Permanently Delete Account</div>
              <div className="text-sm mt-1">This action cannot be undone. All your data will be lost.</div>
            </AlertDescription>
          </Alert>
          <Card className="p-6 mt-4">
            <Button variant="destructive" onClick={handleDeleteAccount} disabled={deleteAccountMutation.isPending} className="w-full" data-testid="button-delete-account">
              <Trash2 className="h-4 w-4 mr-2" />
              {deleteAccountMutation.isPending ? "Deleting..." : "Delete Account"}
            </Button>
          </Card>
        </section>
        <p className="text-center text-xs text-muted-foreground pt-4">Smart CampusMap v1.0.0</p>
      </div>
    </div>
  );
}
